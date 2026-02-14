const fs = require('fs');
const path = require('path');
const db = require('./db');

const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, '..', 'data');

function projectDir(slug) {
  const dir = path.join(DATA_DIR, 'projects', slug);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  return dir;
}

function exportRequirements(projectId) {
  const project = db.prepare('SELECT * FROM projects WHERE id = ?').get(projectId);
  if (!project) return null;
  const reqs = db.prepare('SELECT * FROM requirements WHERE project_id = ? ORDER BY id').all(projectId);
  let md = `# Requirements — ${project.name}\n\n`;
  md += `> Auto-exported from Kanban DB\n\n`;
  md += `| ID | Title | Priority | Business Goal |\n|-----|-------|----------|---------------|\n`;
  for (const r of reqs) {
    md += `| ${r.id} | ${r.title} | ${r.priority} | ${r.business_goal || '—'} |\n`;
  }
  md += '\n---\n\n';
  for (const r of reqs) {
    md += `## ${r.id}: ${r.title}\n\n`;
    md += `**Priority:** ${r.priority}  \n`;
    if (r.business_goal) md += `**Business Goal:** ${r.business_goal}  \n`;
    if (r.constraints) md += `**Constraints:** ${r.constraints}  \n`;
    if (r.role_hints) md += `**Role Hints:** ${r.role_hints}  \n`;
    md += `\n### Description\n\n${r.description || 'TBD'}\n\n`;
    if (r.acceptance_criteria) md += `### Acceptance Criteria\n\n${r.acceptance_criteria}\n\n`;
    md += '---\n\n';
  }
  const dir = projectDir(project.slug);
  fs.writeFileSync(path.join(dir, 'REQUIREMENTS.md'), md);
  return md;
}

function exportBacklog(projectId) {
  const project = db.prepare('SELECT * FROM projects WHERE id = ?').get(projectId);
  if (!project) return null;
  const reqs = db.prepare(`
    SELECT r.*, t.stage FROM requirements r
    LEFT JOIN tickets t ON t.requirement_id = r.id
    WHERE r.project_id = ? ORDER BY r.id
  `).all(projectId);
  let md = `# Backlog — ${project.name}\n\n`;
  md += `> Auto-exported from Kanban DB\n\n`;
  for (const r of reqs) {
    md += `## ${r.id}: ${r.title}\n\n`;
    md += `**Stage:** ${r.stage || 'Backlog'} | **Priority:** ${r.priority}\n\n`;
    md += `${r.description || 'TBD'}\n\n`;
    if (r.acceptance_criteria) md += `**Acceptance Criteria:**\n${r.acceptance_criteria}\n\n`;
    md += '---\n\n';
  }
  const dir = projectDir(project.slug);
  fs.writeFileSync(path.join(dir, 'BACKLOG.md'), md);
  return md;
}

function exportDesign(projectId) {
  const project = db.prepare('SELECT * FROM projects WHERE id = ?').get(projectId);
  if (!project) return null;
  const reqs = db.prepare(`
    SELECT r.*, t.stage FROM requirements r
    LEFT JOIN tickets t ON t.requirement_id = r.id
    WHERE r.project_id = ? ORDER BY r.id
  `).all(projectId);
  let md = `# Design — ${project.name}\n\n`;
  md += `> Auto-exported. Design details to be filled by UI/UX agent.\n\n`;
  for (const r of reqs) {
    md += `## ${r.id}: ${r.title}\n\n`;
    md += `**Status:** Needs design\n\n---\n\n`;
  }
  const dir = projectDir(project.slug);
  fs.writeFileSync(path.join(dir, 'DESIGN.md'), md);
  return md;
}

function exportBoard(projectId) {
  const project = db.prepare('SELECT * FROM projects WHERE id = ?').get(projectId);
  if (!project) return null;
  const tickets = db.prepare(`
    SELECT t.*, r.title, r.priority FROM tickets t
    JOIN requirements r ON r.id = t.requirement_id
    WHERE t.project_id = ? ORDER BY t.last_update DESC
  `).all(projectId);
  const board = {
    project: { id: project.id, name: project.name, slug: project.slug },
    columns: ['Backlog','Ready','Design','In Progress','Review','Testing','Blocked','Done'],
    tickets: tickets.map(t => ({
      id: t.id,
      requirementId: t.requirement_id,
      title: t.title,
      priority: t.priority,
      stage: t.stage,
      status: t.status,
      assignedRoles: JSON.parse(t.assigned_roles || '[]'),
      assignedAgents: JSON.parse(t.assigned_agents || '[]'),
      blockers: JSON.parse(t.blockers || '[]'),
      branch: t.branch,
      prUrl: t.pr_url,
      progressNotes: t.progress_notes,
      lastUpdate: t.last_update,
    })),
    exportedAt: new Date().toISOString(),
  };
  const dir = projectDir(project.slug);
  fs.writeFileSync(path.join(dir, 'BOARD.json'), JSON.stringify(board, null, 2));
  return board;
}

function exportReports(projectId) {
  const project = db.prepare('SELECT * FROM projects WHERE id = ?').get(projectId);
  if (!project) return null;
  const tickets = db.prepare(`
    SELECT t.stage, COUNT(*) as count FROM tickets t
    WHERE t.project_id = ? GROUP BY t.stage
  `).all(projectId);
  const total = tickets.reduce((s, t) => s + t.count, 0);
  const done = tickets.find(t => t.stage === 'Done')?.count || 0;
  let md = `# Reports — ${project.name}\n\n`;
  md += `> Auto-generated ${new Date().toISOString()}\n\n`;
  md += `## Progress\n\n`;
  md += `- **Total tickets:** ${total}\n`;
  md += `- **Done:** ${done} (${total ? Math.round(done/total*100) : 0}%)\n\n`;
  md += `| Stage | Count |\n|-------|-------|\n`;
  for (const t of tickets) {
    md += `| ${t.stage} | ${t.count} |\n`;
  }
  md += '\n';
  const dir = projectDir(project.slug);
  fs.writeFileSync(path.join(dir, 'REPORTS.md'), md);
  return md;
}

function exportAll(projectId) {
  exportRequirements(projectId);
  exportBacklog(projectId);
  exportDesign(projectId);
  exportBoard(projectId);
  exportReports(projectId);
}

module.exports = { exportRequirements, exportBacklog, exportDesign, exportBoard, exportReports, exportAll };
