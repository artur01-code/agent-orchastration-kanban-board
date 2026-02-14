const express = require('express');
const router = express.Router();
const store = require('../store');

router.get('/projects/:projectId/requirements', (req, res) => {
  const reqs = store.getRequirements(req.params.projectId);
  if (reqs === null) return res.status(404).json({ error: 'Project not found' });
  res.json(reqs);
});

router.post('/projects/:projectId/requirements', (req, res) => {
  const req_ = store.createRequirement(req.params.projectId, req.body);
  if (!req_) return res.status(404).json({ error: 'Project not found' });
  res.status(201).json(req_);
});

router.put('/projects/:projectId/requirements/:reqId', (req, res) => {
  const result = store.updateRequirement(req.params.projectId, req.params.reqId, req.body);
  if (!result) return res.status(404).json({ error: 'Not found' });
  if (result.error) return res.status(400).json(result);
  res.json(result);
});

router.delete('/projects/:projectId/requirements/:reqId', (req, res) => {
  const deleted = store.deleteRequirement(req.params.projectId, req.params.reqId);
  if (!deleted) return res.status(404).json({ error: 'Not found' });
  res.status(204).send();
});

router.patch('/projects/:projectId/requirements/:reqId/move', (req, res) => {
  const { state } = req.body;
  if (!state) return res.status(400).json({ error: 'state is required' });
  const result = store.moveRequirement(req.params.projectId, req.params.reqId, state);
  if (!result) return res.status(404).json({ error: 'Not found' });
  if (result.error) return res.status(400).json(result);
  res.json(result);
});

module.exports = router;
