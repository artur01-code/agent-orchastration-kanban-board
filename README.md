# Kanban Management System

Multi-project Kanban board with requirement tracking, agent orchestration pipeline, and file exporters.

## Quick Start

```bash
# 1. Clone and configure
cp .env.example .env
# Edit .env to set ADMIN_TOKEN (or leave empty for no auth)

# 2. Start
docker compose up -d --build

# 3. Access
# UI:      http://localhost:8080
# API:     http://localhost:3001/api
# Swagger: http://localhost:3001/api/docs
```

## Access

| Service | URL |
|---------|-----|
| **Web UI** | http://localhost:8080 |
| **REST API** | http://localhost:3001/api |
| **API Docs (Swagger)** | http://localhost:3001/api/docs |

## Authentication

Set `ADMIN_TOKEN` in `.env`. All API requests require `Authorization: Bearer <token>` header.
If `ADMIN_TOKEN` is empty, auth is disabled.

For the frontend, store the token in `localStorage` key `kanban_token`.

## Features

- **Multi-project support** with per-project Kanban boards
- **8 workflow columns:** Backlog → Ready → Design → In Progress → Review → Testing → Blocked → Done
- **Drag-and-drop** cards between columns
- **REQ-XXX IDs** with full traceability
- **Requirement creation** auto-generates: REQ ID, ticket, file exports, PO refinement job
- **Ticket detail drawer** with ACs, roles, branch/PR links, blockers, timestamps
- **Search & filter** by ID, title, stage, priority
- **File exporters:** REQUIREMENTS.md, BACKLOG.md, DESIGN.md, BOARD.json, REPORTS.md
- **Job queue** with background worker for orchestration
- **Global dashboard** with progress overview
- **Seed data** for demo projects

## Data Model

- **DB is source of truth** — SQLite, persisted via Docker volume
- **Files are exported snapshots** — regenerated on every mutation
- Exported to: `<data>/projects/<slug>/REQUIREMENTS.md` etc.

## Commands

```bash
# Start
docker compose up -d --build

# View logs
docker compose logs -f

# Stop
docker compose down

# Backup data
docker cp kanban-backend:/data ./backup

# Rebuild
docker compose up -d --build --force-recreate
```

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `ADMIN_TOKEN` | _(empty)_ | API auth token. Empty = no auth |
| `PORT` | `3001` | Backend port |
| `DATA_DIR` | `/data` | Data directory (SQLite + exports) |

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/health` | Health check |
| GET | `/api/dashboard` | Global overview |
| GET/POST | `/api/projects` | List/create projects |
| GET/PUT/DELETE | `/api/projects/:id` | Project CRUD |
| GET/POST | `/api/projects/:pid/requirements` | List/create requirements |
| GET/PUT/DELETE | `/api/requirements/:id` | Requirement CRUD |
| PATCH | `/api/tickets/:id/move` | Move ticket to stage |
| PUT | `/api/tickets/:id` | Update ticket (branch, PR, notes...) |
| GET/POST | `/api/projects/:pid/jobs` | List/create jobs |
| GET | `/api/projects/:pid/export/:type` | Export single file |
| POST | `/api/projects/:pid/export` | Export all files |

## Tech Stack

- **Backend:** Node.js, Express, better-sqlite3
- **Frontend:** React 18, Vite, @hello-pangea/dnd
- **Deployment:** Docker Compose (backend + nginx)
