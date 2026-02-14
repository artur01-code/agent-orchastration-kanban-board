import React from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';

const PRIORITY_COLORS = {
  critical: '#e94560',
  high: '#f4845f',
  medium: '#e9c46a',
  low: '#2d6a4f',
};

export default function Board({ requirements, stages, onMove, onCardClick }) {
  const byStage = {};
  stages.forEach(s => { byStage[s] = []; });
  requirements.forEach(r => {
    const stage = r.stage || 'Backlog';
    if (byStage[stage]) byStage[stage].push(r);
  });

  const handleDragEnd = (result) => {
    if (!result.destination) return;
    const { draggableId, destination } = result;
    const req = requirements.find(r => String(r.ticket_id) === draggableId);
    if (req && req.stage !== destination.droppableId) {
      onMove(req.ticket_id, destination.droppableId);
    }
  };

  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <div className="board">
        {stages.map(stage => (
          <Droppable droppableId={stage} key={stage}>
            {(provided, snapshot) => (
              <div className={`column ${snapshot.isDraggingOver ? 'drag-over' : ''}`}>
                <div className="column-header">
                  <span>{stage}</span>
                  <span className="column-count">{byStage[stage].length}</span>
                </div>
                <div className="column-body" ref={provided.innerRef} {...provided.droppableProps}>
                  {byStage[stage].map((r, index) => (
                    <Draggable draggableId={String(r.ticket_id)} index={index} key={r.ticket_id}>
                      {(prov, snap) => (
                        <div
                          className={`card ${snap.isDragging ? 'dragging' : ''}`}
                          ref={prov.innerRef}
                          {...prov.draggableProps}
                          {...prov.dragHandleProps}
                          onClick={() => onCardClick(r)}
                        >
                          <div className="card-id">{r.id}</div>
                          <div className="card-title">{r.title}</div>
                          <div className="card-meta">
                            <span className="badge" style={{ background: PRIORITY_COLORS[r.priority] || '#555' }}>
                              {r.priority}
                            </span>
                            {r.branch && <span className="card-branch">⎇ {r.branch}</span>}
                            {JSON.parse(r.blockers || '[]').length > 0 && <span className="card-blocked">⚠ blocked</span>}
                          </div>
                        </div>
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                </div>
              </div>
            )}
          </Droppable>
        ))}
      </div>
    </DragDropContext>
  );
}
