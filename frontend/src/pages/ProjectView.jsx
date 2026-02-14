import React, { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../api';
import Board from '../components/Board';
import RequirementModal from '../components/RequirementModal';
import TicketModal from '../components/TicketModal';

export default function ProjectView() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [requirements, setRequirements] = useState([]);
  const [search, setSearch] = useState('');
  const [stageFilter, setStageFilter] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [selectedReq, setSelectedReq] = useState(null);

  const load = useCallback(async () => {
    const [p, reqs] = await Promise.all([
      api.getProject(id),
      api.listRequirements(id, { ...(search && { q: search }), ...(stageFilter && { stage: stageFilter }) }),
    ]);
    setProject(p);
    setRequirements(reqs);
  }, [id, search, stageFilter]);

  useEffect(() => { load(); }, [load]);

  const onMove = async (ticketId, newStage) => {
    await api.moveTicket(ticketId, newStage);
    await load();
  };

  const onCreated = async () => { setShowCreate(false); await load(); };
  const onUpdated = async () => { setSelectedReq(null); await load(); };

  if (!project) return <div className="loading">Loading…</div>;

  const STAGES = ['Backlog','Ready','Design','In Progress','Review','Testing','Blocked','Done'];

  return (
    <div className="project-view">
      <div className="project-header">
        <div>
          <h1>{project.name}</h1>
          <p className="project-desc">{project.description}</p>
        </div>
        <div className="project-actions">
          <button className="btn-primary" onClick={() => setShowCreate(true)}>+ New Requirement</button>
          <button className="btn-secondary" onClick={() => api.exportAll(id).then(() => alert('Files exported!'))}>Export Files</button>
        </div>
      </div>

      <div className="filters-row">
        <input
          className="search-input" placeholder="Search by ID or title…"
          value={search} onChange={e => setSearch(e.target.value)}
        />
        <select value={stageFilter} onChange={e => setStageFilter(e.target.value)}>
          <option value="">All Stages</option>
          {STAGES.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      <Board
        requirements={requirements}
        stages={STAGES}
        onMove={onMove}
        onCardClick={setSelectedReq}
      />

      {showCreate && (
        <RequirementModal projectId={id} onClose={() => setShowCreate(false)} onSaved={onCreated} />
      )}
      {selectedReq && (
        <TicketModal req={selectedReq} onClose={() => setSelectedReq(null)} onSaved={onUpdated} />
      )}
    </div>
  );
}
