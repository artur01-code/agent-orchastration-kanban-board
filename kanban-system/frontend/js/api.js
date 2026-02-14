const API_BASE = 'http://localhost:3001/api';

async function apiFetch(path, opts = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...opts.headers },
    ...opts,
  });
  if (!res.ok) throw new Error(`API ${res.status}: ${await res.text()}`);
  return res.status === 204 ? null : res.json();
}

const API = {
  fetchProjects: () => apiFetch('/projects'),
  createProject: (data) => apiFetch('/projects', { method: 'POST', body: JSON.stringify(data) }),
  deleteProject: (id) => apiFetch(`/projects/${id}`, { method: 'DELETE' }),
  fetchRequirements: (pid) => apiFetch(`/projects/${pid}/requirements`),
  createRequirement: (pid, data) => apiFetch(`/projects/${pid}/requirements`, { method: 'POST', body: JSON.stringify(data) }),
  updateRequirement: (pid, rid, data) => apiFetch(`/projects/${pid}/requirements/${rid}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteRequirement: (pid, rid) => apiFetch(`/projects/${pid}/requirements/${rid}`, { method: 'DELETE' }),
  moveRequirement: (pid, rid, state) => apiFetch(`/projects/${pid}/requirements/${rid}`, { method: 'PUT', body: JSON.stringify({ state }) }),
};
