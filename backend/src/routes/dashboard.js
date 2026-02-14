const express = require('express');
const router = express.Router();
const db = require('../db');

router.get('/', (req, res) => {
  const projects = db.prepare(`
    SELECT p.*,
      (SELECT COUNT(*) FROM requirements r WHERE r.project_id = p.id) as req_count,
      (SELECT COUNT(*) FROM tickets t WHERE t.project_id = p.id) as ticket_count,
      (SELECT COUNT(*) FROM tickets t WHERE t.project_id = p.id AND t.stage = 'Done') as done_count,
      (SELECT COUNT(*) FROM tickets t WHERE t.project_id = p.id AND t.stage = 'Blocked') as blocked_count
    FROM projects p ORDER BY p.updated_at DESC
  `).all();
  const totalReqs = projects.reduce((s, p) => s + p.req_count, 0);
  const totalDone = projects.reduce((s, p) => s + p.done_count, 0);
  res.json({ projects, totals: { projects: projects.length, requirements: totalReqs, done: totalDone } });
});

module.exports = router;
