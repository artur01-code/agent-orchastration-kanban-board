import React, { useState, useEffect } from 'react';
import { api } from '../api';

export default function TicketModal({ req, onClose, onSaved }) {
  const [detail, setDetail] = useState(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({});

  useEffect(() => {
    api.getRequirement(req.id).then(d => {
      setDetail(d);
      setForm({
        title: d.title, description: d.description, business_goal: d.business_goal,
        constraints: d.constraints, priority: d.priority, role_hints: d.role_hints,
        acceptance_criteria: d.acceptance_criteria,
      });
    });
  }, [req.id]);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const save = async () => {
    await api.updateRequirement(req.id, form);
    onSaved();
  };

  const del = async () => {
    if (!confirm(`Delete ${req.id}?`)) return;
    await api.deleteRequirement(req.id);
    onSaved();
  };

  if (!detail) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal wide" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{detail.id}: {detail.title}</h2>
          <span className={`badge badge-${detail.priority}`}>{detail.priority}</span>
        </div>

        {!editing ? (
          <div className="ticket-detail">
            <div className="detail-grid">
              <div className="detail-section">
                <h4>Stage</h4>
                <p className="stage-badge">{detail.stage || 'Backlog'}</p>
              </div>
              <div className="detail-section">
                <h4>Branch</h4>
                <p>{detail.branch || '—'}</p>
              </div>
              <div className="detail-section">
                <h4>PR</h4>
                <p>{detail.pr_url ? <a href={detail.pr_url} target="_blank" rel="noreferrer">{detail.pr_url}</a> : '—'}</p>
              </div>
              <div className="detail-section">
                <h4>Assigned Roles</h4>
                <p>{JSON.parse(detail.assigned_roles || '[]').join(', ') || '—'}</p>
              </div>
            </div>

            <div className="detail-section">
              <h4>Description</h4>
              <p>{detail.description || 'No description'}</p>
            </div>
            <div className="detail-section">
              <h4>Business Goal</h4>
              <p>{detail.business_goal || '—'}</p>
            </div>
            <div className="detail-section">
              <h4>Acceptance Criteria</h4>
              <pre>{detail.acceptance_criteria || 'Not defined'}</pre>
            </div>
            <div className="detail-section">
              <h4>Constraints</h4>
              <p>{detail.constraints || '—'}</p>
            </div>
            <div className="detail-section">
              <h4>Blockers</h4>
              <p>{JSON.parse(detail.blockers || '[]').join(', ') || 'None'}</p>
            </div>
            <div className="detail-section">
              <h4>Progress Notes</h4>
              <pre>{detail.progress_notes || '—'}</pre>
            </div>
            <div className="detail-section">
              <h4>Timestamps</h4>
              <p>Created: {detail.created_at} | Updated: {detail.updated_at} | Last move: {detail.last_update}</p>
            </div>

            <div className="modal-actions">
              <button className="btn-primary" onClick={() => setEditing(true)}>Edit</button>
              <button className="btn-danger" onClick={del}>Delete</button>
              <button className="btn-secondary" onClick={onClose}>Close</button>
            </div>
          </div>
        ) : (
          <form className="edit-form" onSubmit={e => { e.preventDefault(); save(); }}>
            <label>Title<input value={form.title} onChange={set('title')} /></label>
            <label>Description<textarea value={form.description} onChange={set('description')} rows={3} /></label>
            <label>Business Goal<input value={form.business_goal} onChange={set('business_goal')} /></label>
            <label>Constraints<input value={form.constraints} onChange={set('constraints')} /></label>
            <label>Priority
              <select value={form.priority} onChange={set('priority')}>
                <option value="low">Low</option><option value="medium">Medium</option>
                <option value="high">High</option><option value="critical">Critical</option>
              </select>
            </label>
            <label>Role Hints<input value={form.role_hints} onChange={set('role_hints')} /></label>
            <label>Acceptance Criteria<textarea value={form.acceptance_criteria} onChange={set('acceptance_criteria')} rows={4} /></label>
            <div className="modal-actions">
              <button type="submit" className="btn-primary">Save</button>
              <button type="button" className="btn-secondary" onClick={() => setEditing(false)}>Cancel</button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
