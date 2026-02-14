const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, '..', 'data');
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

const db = new Database(path.join(DATA_DIR, 'kanban.db'));
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// Schema
db.exec(`
  CREATE TABLE IF NOT EXISTS projects (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    description TEXT DEFAULT '',
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS requirements (
    id TEXT PRIMARY KEY,
    project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT DEFAULT '',
    business_goal TEXT DEFAULT '',
    constraints TEXT DEFAULT '',
    priority TEXT DEFAULT 'medium',
    role_hints TEXT DEFAULT '',
    acceptance_criteria TEXT DEFAULT '',
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS tickets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    requirement_id TEXT UNIQUE NOT NULL REFERENCES requirements(id) ON DELETE CASCADE,
    project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    stage TEXT DEFAULT 'Backlog',
    status TEXT DEFAULT 'active',
    assigned_roles TEXT DEFAULT '[]',
    assigned_agents TEXT DEFAULT '[]',
    dependencies TEXT DEFAULT '[]',
    blockers TEXT DEFAULT '[]',
    branch TEXT DEFAULT '',
    pr_url TEXT DEFAULT '',
    progress_notes TEXT DEFAULT '',
    last_update TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS jobs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    type TEXT NOT NULL,
    payload TEXT DEFAULT '{}',
    status TEXT DEFAULT 'pending',
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now')),
    logs TEXT DEFAULT ''
  );

  CREATE INDEX IF NOT EXISTS idx_req_project ON requirements(project_id);
  CREATE INDEX IF NOT EXISTS idx_ticket_project ON tickets(project_id);
  CREATE INDEX IF NOT EXISTS idx_ticket_stage ON tickets(stage);
  CREATE INDEX IF NOT EXISTS idx_jobs_status ON jobs(status);
`);

module.exports = db;
