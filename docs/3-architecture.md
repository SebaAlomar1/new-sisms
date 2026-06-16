# System Architecture & Tech Stack

## 1. Technology Stack

- [cite_start]**Frontend:** React.js, Tailwind CSS[cite: 215]. Must include **React Router** (routing), **React Query** (data fetching/caching), and **Redux Toolkit** (global state management),
  **Don't** Design Frontend By CSS Vanilla, Use Tailwind CSS Only for faster development and better maintainability[cite: 215], **React Hook Form** (form handling and validation)[cite: 216], **Axios** (HTTP client for API calls)[cite: 216].
- [cite_start]**Backend:** Node.js with Express.js[cite: 217].
- **Database:** PostgreSQL.
- **ORM:** Prisma.
- [cite_start]**Real-time Engine:** Socket.io (Recommended for the Chat and instant notification features)[cite: 142, 147].

## 2. Backend Architecture (MVCS Pattern)

The Express backend MUST strictly follow the **MVCS (Model-View-Controller-Service)** architecture and adhere to **SOLID principles** (Single Responsibility, Open-Closed, Liskov Substitution, Interface Segregation, Dependency Inversion), **Use the MVCS architecture correctly**.

- **Models / Types:** Defined by Prisma Schema.
- **Controllers (PL):** Handle incoming HTTP requests (e.g., creating an incident, posting a comment), validate input, and send HTTP responses. **No business logic here.**
- **Services (BL):** This is the core of the MVCS pattern. It contains all the complex business rules (e.g., triggering the AI Module for classification, SLA deadline calculation, auto-escalation logic). Services are called by Controllers.
- **Repositories (DAL):** The only layer that interacts directly with the database via Prisma Client. Called by Services.

## 3. Frontend Architecture

- **Component Structure:**
  - `components/` (Reusable UI components like Buttons, Cards, Status Badges).
  - `components/ui/` (Instead of using raw HTML, use reusable components , e.g., `Button`, `Input`, `Modal` to ensure design consistency across the app).
  - `pages/` (View components corresponding to routes using React Router, e.g., Incident Dashboard, KB Search).
  - `layouts/` (Sidebar, Navbar wrappers depending on Role: Employee vs Technician vs Admin).
  - `store/` (Redux slices for global state like Auth and Notifications).
  - `api/` (Axios instances and React Query hooks to interact with backend Services).
  - `hooks/` (Custom React hooks for shared logic, e.g., `useIncidentTimeline`).
  - `routes/` (Route definitions using React Router with RBAC protection).
  - `utils/` (Utility functions, constants, and date formatters).

## 4. Development Workflow Guidelines for AI (Cursor)

1. Always read `1-requirements-and-actors.md` before implementing a new feature to understand the context (e.g., AI classification or SLA escalations).
2. Rely strictly on `2-database-schema.md` when defining Prisma models.
3. When generating backend code, strictly enforce the MVCS pattern. Separate routes, controllers, services, and repositories into distinct files.
4. Ensure the `ai_analysis` and `sla_management` logic is heavily abstracted into the Service layer to maintain clean controllers.
5. Apply SOLID principles to keep functions pure, small, and testable.
6. [cite_start]For frontend, ensure components are responsive (Mobile/Desktop) as mandated by the requirements[cite: 69, 78], and use React Router for navigation and React Query for real-time data polling/fetching.
