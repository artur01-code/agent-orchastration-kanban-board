const express = require('express');
const router = express.Router();
const store = require('../store');

router.get('/', (req, res) => {
  const projects = store.getProjects().map(({ requirements, ...p }) => p);
  res.json(projects);
});

router.post('/', (req, res) => {
  const project = store.createProject(req.body);
  res.status(201).json(project);
});

router.get('/:id', (req, res) => {
  const project = store.getProject(req.params.id);
  if (!project) return res.status(404).json({ error: 'Project not found' });
  res.json(project);
});

router.put('/:id', (req, res) => {
  const project = store.updateProject(req.params.id, req.body);
  if (!project) return res.status(404).json({ error: 'Project not found' });
  res.json(project);
});

router.delete('/:id', (req, res) => {
  const deleted = store.deleteProject(req.params.id);
  if (!deleted) return res.status(404).json({ error: 'Project not found' });
  res.status(204).send();
});

module.exports = router;
