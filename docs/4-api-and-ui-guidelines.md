# 4. API Endpoints & UI/UX Guidelines (For Cursor AI)

## 1. Context

This document defines the RESTful API structure and the Frontend UI components required for the **Smart Incident & Service Management System (SISMS)**, building upon the database schema (Prisma) and MVCS architecture.

## 2. API Endpoints Structure (Backend - Express.js)

The backend MUST follow standard REST conventions. Controllers handle requests, but ALL business logic (e.g., AI classification triggers, SLA calculations, duplicate detection) MUST reside in the `Services` layer.

### A. Authentication & Users (`/api/auth` & `/api/users`)

- `POST /api/auth/register`: Registers a new user (Employee or Visitor). Admins can only create Technician accounts via the Admin UI.
- `POST /api/auth/login`: Authenticates user, returns JWT and user role (EMPLOYEE, TECHNICIAN, ADMIN).
- `GET /api/users/me`: Returns current user profile based on JWT.
- `GET /api/users/technicians`: (Admin) Lists technical staff for manual incident assignment.

### B. Incident Management (`/api/incidents`)

- `POST /api/incidents`: (Employee) Create a new incident. **Logic:** Must automatically trigger the AI Service for classification, priority assignment, and duplicate checking.
- `GET /api/incidents`: (Role-based) Employees see their own; Technicians see assigned to them; Admins see all. Supports filters `?status=`, `?priority=`, `?categoryId=`.
- `GET /api/incidents/:id`: Returns full incident details, including AI analysis results, SLA status, and timeline.
- `PATCH /api/incidents/:id/status`: (Technician/Admin) Update incident state (e.g., NEW -> IN_PROGRESS -> RESOLVED).
- `PATCH /api/incidents/:id/assign`: (Admin) Manually assign an incident to a specific `technician_id`.

### C. Incident Interactions (`/api/incidents/:id/interactions`)

- `GET /api/incidents/:id/comments`: Fetch all comments/chat for a specific incident.
- `POST /api/incidents/:id/comments`: Add a new comment (triggers notification to the other party).
- `POST /api/incidents/:id/attachments`: Upload file attachments (images/videos) to an incident.

### D. Knowledge Base (Self-Service) (`/api/knowledge-base`)

- `GET /api/knowledge-base/search`: (Employee/Visitor) Search published articles using smart text matching.
- `POST /api/knowledge-base/articles`: (Technician) Draft a new article, often populated from a resolved incident's technical notes.
- `PATCH /api/knowledge-base/articles/:id/publish`: (Admin) Review and publish a drafted article.

### E. Analytics, SLA & Notifications (`/api/system`)

- `GET /api/system/dashboard`: (Admin) Get KPIs: total incidents, average resolution time, SLA breach count, and technician performance.
- `GET /api/system/notifications`: (All Users) Get unread notifications for the logged-in user.
- `PATCH /api/system/notifications/:id/read`: Mark a notification as read.

---

## 3. Frontend UI/UX Structure (React + Tailwind)

### A. Routing & Layouts (React Router)

The frontend requires role-based layouts to ensure secure and clean navigation.

- **`EmployeeLayout`**: Sidebar containing (My Dashboard, Report Issue, My Incidents, Knowledge Base).
- **`TechnicianLayout`**: Sidebar containing (Tech Dashboard, Assigned Tickets, Needs Info, Draft KB Articles).
- **`AdminLayout`**: Sidebar containing (Analytics Overview, All Incidents, User Management, SLA Settings, KB Approval).

### B. State Management (Redux Toolkit & React Query)

- **Redux:** Use for global synchronous state (`authSlice` for user session & role, `uiSlice` for sidebar toggle and dark mode).
- **React Query:** Use for ALL asynchronous API calls. Implement custom hooks (e.g., `useGetIncidents()`, `useSubmitIncident()`, `useIncidentChat()`) for caching, real-time polling (for chat), and loading states.

### C. Core Reusable Components (`/components/common`)

Cursor AI should prioritize building these generic components first:

1. `DataTable`: A generic table component with pagination, sorting, and search (used for incidents list, users, KB articles).
2. `StatusBadge`: A pill-shaped UI component for incident states (e.g., `<StatusBadge status="IN_PROGRESS" />` -> renders a yellow/orange pill, `RESOLVED` -> green).
3. `PriorityIcon`: Visual indicator for SLA urgency (e.g., Red triangle for HIGH, Yellow circle for MEDIUM).
4. `TimelineView`: A vertical stepper component to show the incident lifecycle and audit logs (Created -> Classified by AI -> Assigned -> Resolved).
5. `RoleGuard`: A wrapper component that hides/shows UI elements based on the user's role.
   ```tsx
   <RoleGuard allowedRoles={["ADMIN"]}>
     <AssignToTechnicianModal />
   </RoleGuard>
   ```
