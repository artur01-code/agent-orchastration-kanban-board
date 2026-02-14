const express = require('express');
const router = express.Router();
const db = require('../db');

const STAGES = ['Backlog','Ready','Design','In Progress','Review','Testing','Blocked','Done'];

/**
 * @openapi
 * /api/tickets/{id}/move:
 *   patch:
 *     summary: Move a ticket to a new stage
 *     tags: [Tickets]
 */
router.patch('/:id/move', (req, res) => {
  const { stage } = req.body;
  if (!stage || !STAGES.includes(stage)) {
    return res.status(400).json({ error: `Invalid stage. Valid: ${STAGES.join(', ')}` });
  }
  const ticket = db.prepare('SELECT * FROM tickets WHERE id = ?').get(req.params.id);
  if (!ticket) return res.status(404).json({ error: 'Ticket not found' });
  db.prepare(`UPDATE tickets SET stage = ?, last_update = datetime('now') WHERE id = ?`)
    .run(stage, req.params.id);
  // Enqueue export
  db.prepare(`INSERT INTO jobs (project_id, type, payload) VALUES (?, 'export', '{}')`)
    .run(ticket.project_id);
  res.json(db.prepare('SELECT * FROM tickets WHERE id = ?').get(req.params.id));
});

router.put('/:id', (req, res) => {
  const ticket = db.prepare('SELECT * FROM tickets WHERE id = ?').get(req.params.id);
  if (!ticket) return res.status(404).json({ error: 'Ticket not found' });
  const { assigned_roles, assigned_agents, blockers, branch, pr_url, progress_notes } = req.body;
  db.prepare(`UPDATE tickets SET
    assigned_roles = ?, assigned_agents = ?, blockers = ?,
    branch = ?, pr_url = ?, progress_notes = ?, last_update = datetime('now')
    WHERE id = ?`)
    .run(
      assigned_roles !== undefined ? JSON.stringify(assigned_roles) : ticket.assigned_roles,
      assigned_agents !== undefined ? JSON.stringify(assigned_agents) : ticket.assigned_agents,
      blockers !== undefined ? JSON.stringify(blockers) : ticket.blockers,
      branch ?? ticket.branch, pr_url ?? ticket.pr_url,
      progress_notes ?? ticket.progress_notes, req.params.id
    );
  res.json(db.prepare('SELECT * FROM tickets WHERE id = ?').get(req.params.id));
});

module.exports = router;
