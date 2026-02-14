const App = {
  currentProject: null,

  async init() {
    await this.loadProjects();
    document.getElementById('btn-create-project').addEventListener('click', () => this.createProject());
    document.getElementById('btn-add-req').addEventListener('click', () => this.openModal());
    document.getElementById('modal-cancel').addEventListener('click', () => this.closeModal());
    document.getElementById('modal-delete').addEventListener('click', () => this.deleteReq());
    document.getElementById('req-form').addEventListener('submit', e => { e.preventDefault(); this.saveReq(); });
  },

  async loadProjects() {
    try {
      const projects = await API.fetchProjects();
      const list = document.getElementById('project-list');
      list.innerHTML = '';
      projects.forEach(p => {
        const li = document.createElement('li');
        li.textContent = p.name;
        if (this.currentProject && this.currentProject.id === p.id) li.classList.add('active');
        li.addEventListener('click', () => this.selectProject(p));
        const del = document.createElement('button');
        del.className = 'del-proj';
        del.textContent = '×';
        del.addEventListener('click', async e => { e.stopPropagation(); await API.deleteProject(p.id); if (this.currentProject?.id === p.id) { this.currentProject = null; document.getElementById('board').innerHTML = ''; document.getElementById('current-project-name').textContent = 'Select a project'; document.getElementById('btn-add-req').style.display = 'none'; } await this.loadProjects(); });
        li.appendChild(del);
        list.appendChild(li);
      });
    } catch (err) { console.error('Failed to load projects', err); }
  },

  async selectProject(p) {
    this.currentProject = p;
    document.getElementById('current-project-name').textContent = p.name;
    document.getElementById('btn-add-req').style.display = '';
    await Board.load(p.id);
    await this.loadProjects(); // refresh active state
  },

  async createProject() {
    const name = document.getElementById('new-project-name').value.trim();
    if (!name) return;
    const desc = document.getElementById('new-project-desc').value.trim();
    await API.createProject({ name, description: desc });
    document.getElementById('new-project-name').value = '';
    document.getElementById('new-project-desc').value = '';
    await this.loadProjects();
  },

  openModal(req) {
    const overlay = document.getElementById('modal-overlay');
    overlay.classList.remove('hidden');
    document.getElementById('modal-title').textContent = req ? 'Edit Requirement' : 'New Requirement';
    document.getElementById('req-id').value = req ? req.id : '';
    document.getElementById('req-title').value = req ? req.title : '';
    document.getElementById('req-desc').value = req ? (req.description || '') : '';
    document.getElementById('req-priority').value = req ? (req.priority || 'medium') : 'medium';
    document.getElementById('req-assignee').value = req ? (req.assignee || '') : '';
    document.getElementById('req-state').value = req ? (req.state || 'backlog') : 'backlog';
    document.getElementById('modal-delete').classList.toggle('hidden', !req);
  },

  closeModal() { document.getElementById('modal-overlay').classList.add('hidden'); },

  async saveReq() {
    const pid = this.currentProject?.id;
    if (!pid) return;
    const data = {
      title: document.getElementById('req-title').value.trim(),
      description: document.getElementById('req-desc').value.trim(),
      priority: document.getElementById('req-priority').value,
      assignee: document.getElementById('req-assignee').value.trim(),
      state: document.getElementById('req-state').value,
    };
    const rid = document.getElementById('req-id').value;
    if (rid) await API.updateRequirement(pid, rid, data);
    else await API.createRequirement(pid, data);
    this.closeModal();
    await Board.load(pid);
  },

  async deleteReq() {
    const pid = this.currentProject?.id;
    const rid = document.getElementById('req-id').value;
    if (!pid || !rid) return;
    await API.deleteRequirement(pid, rid);
    this.closeModal();
    await Board.load(pid);
  },
};

document.addEventListener('DOMContentLoaded', () => App.init());
