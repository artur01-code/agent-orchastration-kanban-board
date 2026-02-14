# Requirements

## REQ-KANBAN-001: Multi-Project Kanban Management System

**Priority:** Critical  
**Status:** In Progress  
**Created:** 2026-02-14  

### Description

Build a web-based multi-project Kanban management system that serves as the central execution tool for all project delivery.

### Functional Requirements

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-001 | Create, read, update, delete projects | Must |
| FR-002 | Create, read, update, delete requirements per project | Must |
| FR-003 | Kanban board with configurable workflow columns | Must |
| FR-004 | Drag-and-drop requirement cards between columns | Must |
| FR-005 | Requirement detail view with description, acceptance criteria, assignee | Must |
| FR-006 | Filter/search across requirements | Should |
| FR-007 | Progress dashboard per project | Should |
| FR-008 | Activity log / audit trail | Could |

### Workflow States

Backlog → Ready → In Progress → Review → Done

### Acceptance Criteria

- [ ] User can create a project and see it listed
- [ ] User can add requirements to a project
- [ ] Requirements appear as cards on a Kanban board
- [ ] Cards can be moved between workflow columns
- [ ] Board state persists across sessions
- [ ] API supports all CRUD operations
- [ ] UI is functional and responsive

### Technical Constraints

- Backend: Node.js (Express or Fastify)
- Frontend: React or vanilla JS SPA
- Storage: JSON file or SQLite (lightweight, no external DB dependency)
- Deployable as a single service
