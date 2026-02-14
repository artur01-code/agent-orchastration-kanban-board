const COLUMNS = [
  { key: 'backlog', label: 'Backlog' },
  { key: 'ready', label: 'Ready' },
  { key: 'in-progress', label: 'In Progress' },
  { key: 'review', label: 'Review' },
  { key: 'done', label: 'Done' },
];

const Board = {
  projectId: null,
  requirements: [],

  render() {
    const board = document.getElementById('board');
    board.innerHTML = '';
    COLUMNS.forEach(col => {
      const cards = this.requirements.filter(r => r.state === col.key);
      const colEl = document.createElement('div');
      colEl.className = 'column';
      colEl.innerHTML = `
        <div class="column-header">${col.label} <span class="count">${cards.length}</span></div>
        <div class="column-body" data-state="${col.key}"></div>`;
      const body = colEl.querySelector('.column-body');

      // Drop zone
      body.addEventListener('dragover', e => { e.preventDefault(); body.classList.add('drag-over'); });
      body.addEventListener('dragleave', () => body.classList.remove('drag-over'));
      body.addEventListener('drop', async e => {
        e.preventDefault();
        body.classList.remove('drag-over');
        const rid = e.dataTransfer.getData('text/plain');
        if (!rid) return;
        try {
          await API.moveRequirement(this.projectId, rid, col.key);
          await this.load(this.projectId);
        } catch (err) { console.error(err); }
      });

      cards.forEach(r => body.appendChild(this.createCard(r)));
      board.appendChild(colEl);
    });
  },

  createCard(r) {
    const el = document.createElement('div');
    el.className = 'card';
    el.draggable = true;
    el.dataset.id = r.id;
    el.innerHTML = `
      <div class="card-title">${esc(r.title)}</div>
      <div class="card-meta">
        <span class="badge badge-${r.priority || 'medium'}">${r.priority || 'medium'}</span>
        ${r.assignee ? `<span>${esc(r.assignee)}</span>` : ''}
      </div>`;
    el.addEventListener('dragstart', e => {
      e.dataTransfer.setData('text/plain', r.id);
      el.style.opacity = '0.4';
    });
    el.addEventListener('dragend', () => { el.style.opacity = '1'; });
    el.addEventListener('click', () => App.openModal(r));
    return el;
  },

  async load(projectId) {
    this.projectId = projectId;
    try {
      this.requirements = await API.fetchRequirements(projectId);
    } catch { this.requirements = []; }
    this.render();
  },
};

function esc(s) {
  const d = document.createElement('div');
  d.textContent = s || '';
  return d.innerHTML;
}
