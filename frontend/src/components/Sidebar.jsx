import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { api } from '../api';

export default function Sidebar() {
  const [projects, setProjects] = useState([]);
  const [name, setName] = useState('');
  const location = useLocation();
  const navigate = useNavigate();

  const load = () => api.listProjects().then(setProjects).catch(console.error);
  useEffect(() => { load(); }, [location.pathname]);

  const create = async () => {
    if (!name.trim()) return;
    const p = await api.createProject({ name: name.trim() });
    setName('');
    await load();
    navigate(`/projects/${p.id}`);
  };

  return (
    <aside className="sidebar">
      <Link to="/" className="sidebar-brand">
        <span className="brand-icon">◇</span> Kanban System
      </Link>
      <div className="sidebar-section">
        <h3>Projects</h3>
        <ul className="project-list">
          {projects.map(p => (
            <li key={p.id} className={location.pathname.includes(p.id) ? 'active' : ''}>
              <Link to={`/projects/${p.id}`}>
                <span className="project-name">{p.name}</span>
                <span className="project-count">{p.ticket_count || 0}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <div className="sidebar-create">
        <input
          value={name} onChange={e => setName(e.target.value)}
          placeholder="New project name…"
          onKeyDown={e => e.key === 'Enter' && create()}
        />
        <button onClick={create}>+</button>
      </div>
    </aside>
  );
}
