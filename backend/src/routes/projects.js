const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const db = require('../db');
const exporters = require('../exporters');

function slugify(name) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

/**
 * @openapi
 * /api/projects:
 *   get:
 *     summary: List all projects
 *     tags: [Projects]
 *     responses:
 *       200:
 *         description: Array of projects with ticket counts
 */
router.get('/', (req, res) => {
  const projects = db.prepare(`
    SELECT p.*,
      (SELECT COUNT(*) FROM tickets t WHERE t.project_id = p.id) as ticket_count,
      (SELECT COUNT(*) FROM tickets t WHERE t.project_id = p.id AND t.stage = 'Done') as done_count
    FROM projects p ORDER BY p.created_at DESC
  `).all();
  res.json(projects);
});

/**
 * @openapi
 * /api/projects:
 *   post:
 *     summary: Create a project
 *     tags: [Projects]
 */
router.post('/', (req, res) => {
  const { name, description } = req.body;
  if (!name?.trim()) return res.status(400).json({ error: 'name is required' });
  const id = uuidv4();
  let slug = slugify(name);
  // Ensure unique slug
  const existing = db.prepare('SELECT id FROM projects WHERE slug = ?').get(slug);
  if (existing) slug = `${slug}-${id.slice(0, 6)}`;
  db.prepare('INSERT INTO projects (id, name, slug, description) VALUES (?, ?, ?, ?)')
    .run(id, name.trim(), slug, (description || '').trim());
  const project = db.prepare('SELECT * FROM projects WHERE id = ?').get(id);
  res.status(201).json(project);
});

/**
 * @openapi
 * /api/projects/{id}:
 *   get:
 *     summary: Get project details with stats
 *     tags: [Projects]
 */
router.get('/:id', (req, res) => {
  const project = db.prepare('SELECT * FROM projects WHERE id = ?').get(req.params.id);
  if (!project) return res.status(404).json({ error: 'Not found' });
  const stages = db.prepare(`
    SELECT stage, COUNT(*) as count FROM tickets WHERE project_id = ? GROUP BY stage
  `).all(req.params.id);
  project.stages = {};
  stages.forEach(s => { project.stages[s.stage] = s.count; });
  res.json(project);
});

router.put('/:id', (req, res) => {
  const { name, description } = req.body;
  const existing = db.prepare('SELECT * FROM projects WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Not found' });
  db.prepare(`UPDATE projects SET name = ?, description = ?, updated_at = datetime('now') WHERE id = ?`)
    .run(name?.trim() || existing.name, description !== undefined ? description : existing.description, req.params.id);
  res.json(db.prepare('SELECT * FROM projects WHERE id = ?').get(req.params.id));
});

router.delete('/:id', (req, res) => {
  const r = db.prepare('DELETE FROM projects WHERE id = ?').run(req.params.id);
  if (r.changes === 0) return res.status(404).json({ error: 'Not found' });
  res.status(204).send();
});

// Export endpoints
router.get('/:id/export/:type', (req, res) => {
  const { id, type } = req.params;
  const fn = {
    requirements: exporters.exportRequirements,
    backlog: exporters.exportBacklog,
    design: exporters.exportDesign,
    board: exporters.exportBoard,
    reports: exporters.exportReports,
  }[type];
  if (!fn) return res.status(400).json({ error: 'Invalid type. Use: requirements|backlog|design|board|reports' });
  const result = fn(id);
  if (result === null) return res.status(404).json({ error: 'Project not found' });
  if (type === 'board') return res.json(result);
  res.type('text/markdown').send(result);
});

router.post('/:id/export', (req, res) => {
  const project = db.prepare('SELECT * FROM projects WHERE id = ?').get(req.params.id);
  if (!project) return res.status(404).json({ error: 'Not found' });
  exporters.exportAll(req.params.id);
  res.json({ message: 'All files exported', slug: project.slug });
});

module.exports = router;
