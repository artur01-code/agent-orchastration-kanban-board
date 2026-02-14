const express = require('express');
const router = express.Router();
const db = require('../db');
const exporters = require('../exporters');

const STAGES = ['Backlog','Ready','Design','In Progress','Review','Testing','Blocked','Done'];

function nextReqId() {
  const last = db.prepare(
    `SELECT id FROM requirements ORDER BY CAST(SUBSTR(id, 5) AS INTEGER) DESC LIMIT 1`
  ).get();
  if (!last) return 'REQ-001';
  const num = parseInt(last.id.replace('REQ-', ''), 10);
  return `REQ-${String(num + 1).padStart(3, '0')}`;
}

/**
 * @openapi
 * /api/projects/{pid}/requirements:
 *   get:
 *     summary: List requirements for a project (with tickets)
 *     tags: [Requirements]
 */
router.get('/projects/:pid/requirements', (req, res) => {
  const { q, stage, priority, role } = req.query;
  let sql = `
    SELECT r.*, t.id as ticket_id, t.stage, t.status as ticket_status,
           t.assigned_roles, t.assigned_agents, t.blockers, t.branch, t.pr_url,
           t.progress_notes, t.last_update
    FROM requirements r
    LEFT JOIN tickets t ON t.requirement_id = r.id
    WHERE r.project_id = ?
  `;
  const params = [req.params.pid];
  if (q) { sql += ` AND (r.title LIKE ? OR r.id LIKE ?)`; params.push(`%${q}%`, `%${q}%`); }
  if (stage) { sql += ` AND t.stage = ?`; params.push(stage); }
  if (priority) { sql += ` AND r.priority = ?`; params.push(priority); }
  if (role) { sql += ` AND t.assigned_roles LIKE ?`; params.push(`%${role}%`); }
  sql += ` ORDER BY r.id`;
  res.json(db.prepare(sql).all(...params));
});

/**
 * @openapi
 * /api/projects/{pid}/requirements:
 *   post:
 *     summary: Create a requirement (auto REQ-ID, auto ticket, auto export)
 *     tags: [Requirements]
 */
router.post('/projects/:pid/requirements', (req, res) => {
  const project = db.prepare('SELECT * FROM projects WHERE id = ?').get(req.params.pid);
  if (!project) return res.status(404).json({ error: 'Project not found' });

  const { title, description, business_goal, constraints, priority, role_hints, acceptance_criteria } = req.body;
  if (!title?.trim()) return res.status(400).json({ error: 'title is required' });

  const id = nextReqId();

  // Insert requirement
  db.prepare(`INSERT INTO requirements (id, project_id, title, description, business_goal, constraints, priority, role_hints, acceptance_criteria)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`)
    .run(id, req.params.pid, title.trim(), description || '', business_goal || '', constraints || '',
         priority || 'medium', role_hints || '', acceptance_criteria || '');

  // Auto-create ticket in Backlog
  db.prepare(`INSERT INTO tickets (requirement_id, project_id, stage) VALUES (?, ?, 'Backlog')`)
    .run(id, req.params.pid);

  // Enqueue PO refinement job
  db.prepare(`INSERT INTO jobs (project_id, type, payload) VALUES (?, 'po_refinement', ?)`)
    .run(req.params.pid, JSON.stringify({ requirementId: id }));

  // Enqueue export job
  db.prepare(`INSERT INTO jobs (project_id, type, payload) VALUES (?, 'export', '{}')`)
    .run(req.params.pid);

  // Return the full requirement + ticket
  const result = db.prepare(`
    SELECT r.*, t.id as ticket_id, t.stage, t.status as ticket_status,
           t.assigned_roles, t.assigned_agents, t.blockers, t.branch, t.pr_url,
           t.progress_notes, t.last_update
    FROM requirements r LEFT JOIN tickets t ON t.requirement_id = r.id WHERE r.id = ?
  `).get(id);

  res.status(201).json(result);
});

router.get('/requirements/:id', (req, res) => {
  const r = db.prepare(`
    SELECT r.*, t.id as ticket_id, t.stage, t.status as ticket_status,
           t.assigned_roles, t.assigned_agents, t.dependencies, t.blockers,
           t.branch, t.pr_url, t.progress_notes, t.last_update
    FROM requirements r LEFT JOIN tickets t ON t.requirement_id = r.id WHERE r.id = ?
  `).get(req.params.id);
  if (!r) return res.status(404).json({ error: 'Not found' });
  res.json(r);
});

router.put('/requirements/:id', (req, res) => {
  const existing = db.prepare('SELECT * FROM requirements WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Not found' });
  const { title, description, business_goal, constraints, priority, role_hints, acceptance_criteria } = req.body;
  db.prepare(`UPDATE requirements SET
    title = ?, description = ?, business_goal = ?, constraints = ?,
    priority = ?, role_hints = ?, acceptance_criteria = ?, updated_at = datetime('now')
    WHERE id = ?`)
    .run(
      title?.trim() || existing.title, description ?? existing.description,
      business_goal ?? existing.business_goal, constraints ?? existing.constraints,
      priority ?? existing.priority, role_hints ?? existing.role_hints,
      acceptance_criteria ?? existing.acceptance_criteria, req.params.id
    );
  // Export
  db.prepare(`INSERT INTO jobs (project_id, type, payload) VALUES (?, 'export', '{}')`)
    .run(existing.project_id);
  const r = db.prepare(`
    SELECT r.*, t.id as ticket_id, t.stage FROM requirements r
    LEFT JOIN tickets t ON t.requirement_id = r.id WHERE r.id = ?
  `).get(req.params.id);
  res.json(r);
});

router.delete('/requirements/:id', (req, res) => {
  const existing = db.prepare('SELECT * FROM requirements WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Not found' });
  db.prepare('DELETE FROM requirements WHERE id = ?').run(req.params.id);
  db.prepare(`INSERT INTO jobs (project_id, type, payload) VALUES (?, 'export', '{}')`)
    .run(existing.project_id);
  res.status(204).send();
});

module.exports = router;
