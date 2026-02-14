const express = require('express');
const router = express.Router();
const db = require('../db');

router.get('/projects/:pid/jobs', (req, res) => {
  const jobs = db.prepare('SELECT * FROM jobs WHERE project_id = ? ORDER BY created_at DESC LIMIT 50')
    .all(req.params.pid);
  res.json(jobs);
});

router.post('/', (req, res) => {
  const { project_id, type, payload } = req.body;
  if (!project_id || !type) return res.status(400).json({ error: 'project_id and type required' });
  const r = db.prepare('INSERT INTO jobs (project_id, type, payload) VALUES (?, ?, ?)')
    .run(project_id, type, JSON.stringify(payload || {}));
  res.status(201).json({ id: r.lastInsertRowid, status: 'pending' });
});

module.exports = router;
