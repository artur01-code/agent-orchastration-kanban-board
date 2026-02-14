import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';

export default function Dashboard() {
  const [data, setData] = useState(null);
  useEffect(() => { api.dashboard().then(setData).catch(console.error); }, []);

  if (!data) return <div className="loading">Loading…</div>;

  return (
    <div className="dashboard">
      <h1>Dashboard</h1>
      <div className="stats-row">
        <div className="stat-card">
          <div className="stat-value">{data.totals.projects}</div>
          <div className="stat-label">Projects</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{data.totals.requirements}</div>
          <div className="stat-label">Requirements</div>
        </div>
        <div className="stat-card accent">
          <div className="stat-value">{data.totals.done}</div>
          <div className="stat-label">Completed</div>
        </div>
      </div>
      <h2>All Projects</h2>
      <div className="project-grid">
        {data.projects.map(p => (
          <Link to={`/projects/${p.id}`} key={p.id} className="project-card">
            <h3>{p.name}</h3>
            <p className="project-desc">{p.description || 'No description'}</p>
            <div className="project-stats">
              <span>{p.req_count} reqs</span>
              <span>{p.done_count}/{p.ticket_count} done</span>
              {p.blocked_count > 0 && <span className="blocked">{p.blocked_count} blocked</span>}
            </div>
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: p.ticket_count ? `${(p.done_count/p.ticket_count*100)}%` : '0%' }} />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
