# Engineering Decision Document

## 1. System Architecture

The project is split into a small monorepo:

- `client`: React + Vite interface for operators, managers, and admins.
- `server`: Express REST API with middleware for auth, validation, error handling, and RBAC.
- `MongoDB`: stores users, tasks, embedded comments, notifications, and activity logs.

The browser sends a JWT in the `Authorization` header. Express validates the token, loads the user, applies role checks, executes task logic, and writes audit activity for important actions.

## 2. Database Design

### User

Stores identity and access control:

- `name`, `email`, `password`
- `role`: `admin`, `manager`, `user`
- `department`, `isActive`

### Task

Core operational entity:

- `title`, `description`, `status`, `priority`, `dueDate`
- `owner`, `assignee`, `watchers`
- `department`, `tags`
- embedded `comments`
- `completedAt`

### Activity

Audit and accountability record:

- `actor`
- `action`
- `entityType`, `entityId`
- `metadata`

Comments are embedded in tasks because they are usually read with the task. Activity is separate because it can grow independently and needs time-based querying.

### Notification

User-facing accountability alert:

- `recipient`, `actor`, `task`
- `type`, `message`, `readAt`

Notifications are separate from activity logs because activity is an audit trail, while notifications are per-user inbox state.

## 3. Key Decisions

### Task Management as the Core Module

The assignment allowed task, job, or project management. Task management was chosen because it directly solves the stated startup pain: visibility, assignment, accountability, and workflow tracking.

### JWT Auth

JWT keeps the API stateless and simple for a 5-6 hour assignment. It is easy to test with Postman and easy to attach from the React app.

### Role-Based Permissions

Permissions are intentionally practical:

- Admin controls the system.
- Manager controls team execution.
- User works only on visible assigned work.

This creates meaningful differences without introducing a heavy enterprise permission engine.

### Creative Feature: CSV Import/Export

Internal operations teams often inherit work from spreadsheets. CSV import/export lets a manager bulk-create tasks and share task snapshots without giving every stakeholder system access. This improves adoption and solves a real migration/reporting problem.

## 4. Trade-Offs

- No real-time collaboration: WebSockets were skipped to keep the build focused. Polling or manual refresh is enough for this version.
- No email notifications: in-app notifications are included, but email delivery needs infrastructure and templates.
- Comments are embedded: this is fast to build and read. If comment volume becomes high, comments should move to a separate collection.
- Minimal automated tests: the code is structured for testing, but this assignment version prioritizes complete product flow and documentation.

## 5. Scaling Strategy for 10,000+ Users

The first pressure points would be:

- Dashboard aggregation queries on large task/activity collections.
- Activity log growth.
- Text search quality and performance.
- Single MongoDB instance limits.

Improvements:

- Add compound indexes for common filters: `assignee + status`, `department + status`, `dueDate + status`.
- Move dashboard metrics to precomputed counters or scheduled rollups.
- Archive older activity logs to cheaper storage.
- Add pagination and cursor-based APIs.
- Use MongoDB Atlas replica set, backups, and read scaling.
- Add Redis caching for dashboard summaries.
- Use queue workers for imports and notifications.

## 6. Future Improvements With 2 More Days

- Add automated tests for auth, RBAC, and task workflows.
- Add notification preferences and in-app notification center.
- Add drag-and-drop task board.
- Add task detail drawer with full activity timeline.
- Add Swagger/OpenAPI docs generated from route definitions.
- Add CI workflow for lint/build/test.

## Scope Decision

Built:

- Auth and role-based access.
- Task workflow from creation to completion.
- Assignment, tracking, comments, notifications, search, filters, dashboard, activity logs.
- CSV import/export as a creative product feature.

Intentionally not built:

- Full project/job management hierarchy, because one strong core module is better than several shallow modules.
- Complex permission matrix, because three clear roles satisfy the assignment and keep UX understandable.
- Real-time updates, because the biggest value is accountability and workflow clarity, not live presence.
