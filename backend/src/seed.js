const { v4: uuidv4 } = require('uuid');
const db = require('./db');
const exporters = require('./exporters');

function seed() {
  const existing = db.prepare('SELECT COUNT(*) as c FROM projects').get();
  if (existing.c > 0) { console.log('[Seed] Data exists, skipping.'); return; }

  console.log('[Seed] Seeding demo data...');

  // Project 1
  const p1 = uuidv4();
  db.prepare('INSERT INTO projects (id, name, slug, description) VALUES (?, ?, ?, ?)')
    .run(p1, 'Agent Orchestration Platform', 'agent-orchestration-platform', 'Multi-agent delivery system with Kanban tracking');

  const reqs1 = [
    { id: 'REQ-001', title: 'Project CRUD', desc: 'Create, read, update, delete projects', priority: 'critical', stage: 'Done' },
    { id: 'REQ-002', title: 'Requirement CRUD', desc: 'Manage requirements per project', priority: 'critical', stage: 'Review' },
    { id: 'REQ-003', title: 'Kanban Board View', desc: 'Visualize tickets in workflow columns', priority: 'critical', stage: 'In Progress' },
    { id: 'REQ-004', title: 'Drag-and-Drop', desc: 'Move cards between columns via DnD', priority: 'critical', stage: 'In Progress' },
    { id: 'REQ-005', title: 'Requirement Detail View', desc: 'View and edit all requirement fields', priority: 'high', stage: 'Ready' },
    { id: 'REQ-006', title: 'Search & Filter', desc: 'Filter board by keyword, status, assignee', priority: 'medium', stage: 'Backlog' },
    { id: 'REQ-007', title: 'Progress Dashboard', desc: 'Overview stats per project', priority: 'medium', stage: 'Backlog' },
    { id: 'REQ-008', title: 'Activity Log', desc: 'Audit trail of all changes', priority: 'low', stage: 'Backlog' },
  ];

  for (const r of reqs1) {
    db.prepare(`INSERT INTO requirements (id, project_id, title, description, priority) VALUES (?, ?, ?, ?, ?)`)
      .run(r.id, p1, r.title, r.desc, r.priority);
    db.prepare(`INSERT INTO tickets (requirement_id, project_id, stage) VALUES (?, ?, ?)`)
      .run(r.id, p1, r.stage);
  }

  // Project 2
  const p2 = uuidv4();
  db.prepare('INSERT INTO projects (id, name, slug, description) VALUES (?, ?, ?, ?)')
    .run(p2, 'E-Commerce Checkout', 'e-commerce-checkout', 'Demo project: checkout flow redesign');

  const reqs2 = [
    { id: 'REQ-009', title: 'Cart Summary Page', desc: 'Show items, quantities, totals', priority: 'critical', stage: 'Design' },
    { id: 'REQ-010', title: 'Payment Integration', desc: 'Stripe payment flow', priority: 'critical', stage: 'Backlog' },
    { id: 'REQ-011', title: 'Order Confirmation', desc: 'Confirmation page + email', priority: 'high', stage: 'Backlog' },
  ];

  for (const r of reqs2) {
    db.prepare(`INSERT INTO requirements (id, project_id, title, description, priority) VALUES (?, ?, ?, ?, ?)`)
      .run(r.id, p2, r.title, r.desc, r.priority);
    db.prepare(`INSERT INTO tickets (requirement_id, project_id, stage) VALUES (?, ?, ?)`)
      .run(r.id, p2, r.stage);
  }

  // Export all
  exporters.exportAll(p1);
  exporters.exportAll(p2);
  console.log('[Seed] Done. Created 2 projects with', reqs1.length + reqs2.length, 'requirements.');
}

module.exports = { seed };
