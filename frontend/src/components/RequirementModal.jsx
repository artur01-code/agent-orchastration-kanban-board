import React, { useState } from 'react';
import { api } from '../api';

export default function RequirementModal({ projectId, onClose, onSaved }) {
  const [form, setForm] = useState({
    title: '', description: '', business_goal: '', constraints: '',
    priority: 'medium', role_hints: '', acceptance_criteria: '',
  });
  const [saving, setSaving] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    setSaving(true);
    try {
      await api.createRequirement(projectId, form);
      onSaved();
    } catch (err) { alert(err.message); }
    setSaving(false);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <h2>New Requirement</h2>
        <form onSubmit={save}>
          <label>Title *<input value={form.title} onChange={set('title')} required /></label>
          <label>Description<textarea value={form.description} onChange={set('description')} rows={3} /></label>
          <label>Business Goal<input value={form.business_goal} onChange={set('business_goal')} /></label>
          <label>Constraints<input value={form.constraints} onChange={set('constraints')} /></label>
          <label>Priority
            <select value={form.priority} onChange={set('priority')}>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="critical">Critical</option>
            </select>
          </label>
          <label>Role Hints<input value={form.role_hints} onChange={set('role_hints')} placeholder="e.g. PO, UI/UX, Backend" /></label>
          <label>Acceptance Criteria<textarea value={form.acceptance_criteria} onChange={set('acceptance_criteria')} rows={3} /></label>
          <div className="modal-actions">
            <button type="submit" className="btn-primary" disabled={saving}>{saving ? 'Creating…' : 'Create Requirement'}</button>
            <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}
