const BASE = '/api';

async function request(path, opts = {}) {
  const token = localStorage.getItem('kanban_token') || '';
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch(`${BASE}${path}`, { ...opts, headers: { ...headers, ...opts.headers } });
  if (res.status === 401) throw new Error('Unauthorized');
  if (!res.ok) throw new Error(`API ${res.status}: ${await res.text()}`);
  return res.status === 204 ? null : res.json();
}

export const api = {
  // Dashboard
  dashboard: () => request('/dashboard'),
  // Projects
  listProjects: () => request('/projects'),
  getProject: (id) => request(`/projects/${id}`),
  createProject: (data) => request('/projects', { method: 'POST', body: JSON.stringify(data) }),
  updateProject: (id, data) => request(`/projects/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteProject: (id) => request(`/projects/${id}`, { method: 'DELETE' }),
  exportAll: (id) => request(`/projects/${id}/export`, { method: 'POST' }),
  // Requirements
  listRequirements: (pid, params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/projects/${pid}/requirements${qs ? '?' + qs : ''}`);
  },
  getRequirement: (id) => request(`/requirements/${id}`),
  createRequirement: (pid, data) => request(`/projects/${pid}/requirements`, { method: 'POST', body: JSON.stringify(data) }),
  updateRequirement: (id, data) => request(`/requirements/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteRequirement: (id) => request(`/requirements/${id}`, { method: 'DELETE' }),
  // Tickets
  moveTicket: (id, stage) => request(`/tickets/${id}/move`, { method: 'PATCH', body: JSON.stringify({ stage }) }),
  updateTicket: (id, data) => request(`/tickets/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  // Jobs
  listJobs: (pid) => request(`/projects/${pid}/jobs`),
};
