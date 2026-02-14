const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const STORE_PATH = path.join(__dirname, '..', 'data', 'store.json');
const VALID_STATES = ['Backlog', 'Ready', 'In Progress', 'Review', 'Done'];

function loadStore() {
  const raw = fs.readFileSync(STORE_PATH, 'utf-8');
  return JSON.parse(raw);
}

function saveStore(store) {
  fs.writeFileSync(STORE_PATH, JSON.stringify(store, null, 2), 'utf-8');
}

function getProjects() {
  return loadStore().projects;
}

function getProject(id) {
  return loadStore().projects.find(p => p.id === id) || null;
}

function createProject(data) {
  const store = loadStore();
  const now = new Date().toISOString();
  const project = {
    id: uuidv4(),
    name: data.name || '',
    description: data.description || '',
    createdAt: now,
    updatedAt: now,
    requirements: []
  };
  store.projects.push(project);
  saveStore(store);
  return project;
}

function updateProject(id, data) {
  const store = loadStore();
  const idx = store.projects.findIndex(p => p.id === id);
  if (idx === -1) return null;
  const project = store.projects[idx];
  if (data.name !== undefined) project.name = data.name;
  if (data.description !== undefined) project.description = data.description;
  project.updatedAt = new Date().toISOString();
  store.projects[idx] = project;
  saveStore(store);
  return project;
}

function deleteProject(id) {
  const store = loadStore();
  const idx = store.projects.findIndex(p => p.id === id);
  if (idx === -1) return false;
  store.projects.splice(idx, 1);
  saveStore(store);
  return true;
}

function getRequirements(projectId) {
  const project = getProject(projectId);
  if (!project) return null;
  return project.requirements || [];
}

function createRequirement(projectId, data) {
  const store = loadStore();
  const project = store.projects.find(p => p.id === projectId);
  if (!project) return null;
  if (!project.requirements) project.requirements = [];
  const now = new Date().toISOString();
  const req = {
    id: uuidv4(),
    projectId,
    title: data.title || '',
    description: data.description || '',
    acceptanceCriteria: data.acceptanceCriteria || '',
    priority: data.priority || 'medium',
    state: 'Backlog',
    assignee: data.assignee || null,
    createdAt: now,
    updatedAt: now
  };
  project.requirements.push(req);
  saveStore(store);
  return req;
}

function updateRequirement(projectId, reqId, data) {
  const store = loadStore();
  const project = store.projects.find(p => p.id === projectId);
  if (!project) return null;
  const idx = (project.requirements || []).findIndex(r => r.id === reqId);
  if (idx === -1) return null;
  const req = project.requirements[idx];
  for (const key of ['title', 'description', 'acceptanceCriteria', 'priority', 'assignee']) {
    if (data[key] !== undefined) req[key] = data[key];
  }
  if (data.state !== undefined) {
    if (!VALID_STATES.includes(data.state)) return { error: 'Invalid state' };
    req.state = data.state;
  }
  req.updatedAt = new Date().toISOString();
  project.requirements[idx] = req;
  saveStore(store);
  return req;
}

function deleteRequirement(projectId, reqId) {
  const store = loadStore();
  const project = store.projects.find(p => p.id === projectId);
  if (!project) return false;
  const idx = (project.requirements || []).findIndex(r => r.id === reqId);
  if (idx === -1) return false;
  project.requirements.splice(idx, 1);
  saveStore(store);
  return true;
}

function moveRequirement(projectId, reqId, newState) {
  if (!VALID_STATES.includes(newState)) return { error: 'Invalid state' };
  return updateRequirement(projectId, reqId, { state: newState });
}

module.exports = {
  loadStore, saveStore, getProjects, getProject,
  createProject, updateProject, deleteProject,
  getRequirements, createRequirement, updateRequirement,
  deleteRequirement, moveRequirement, VALID_STATES
};
