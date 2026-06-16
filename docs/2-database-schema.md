# Database Schema Requirements (PostgreSQL via Prisma)

## Overview

[cite_start]The database is relational and consists of tables mapped exactly to the required SISMS entity relationships[cite: 190, 191]. It covers User Management, Incident Tracking, Knowledge Base, AI Analysis, and System Auditing.

## 1. User Management & Taxonomy

[cite_start]**Table: `users`** [cite: 192]

- `id`: Primary Key (UUID)
- `full_name`: String
- `email`: String (Unique)
- `password_hash`: String
- `role`: Enum (EMPLOYEE, TECHNICIAN, ADMIN)
- `department`: String
- `created_at`: Timestamp (Default: now)

[cite_start]**Table: `categories`** [cite: 193]

- `id`: Primary Key (Int)
- `name`: String
- `description`: Text

## 2. Incident & Service Management

[cite_start]**Table: `incidents`** [cite: 194]

- `id`: Primary Key (Int)
- `title`: String
- `description`: Text
- `location`: String
- `priority`: Enum (LOW, MEDIUM, HIGH)
- `status`: Enum (NEW, IN_PROGRESS, NEEDS_INFO, RESOLVED, CLOSED)
- `creator_id`: Foreign Key -> Links to `users`
- `technician_id`: Foreign Key (Nullable) -> Links to `users`
- `category_id`: Foreign Key -> Links to `categories`
- `created_at`: Timestamp (Default: now)
- `updated_at`: Timestamp
- `resolved_at`: Timestamp (Nullable)

[cite_start]**Table: `comments`** [cite: 196]

- `id`: Primary Key (Int)
- `incident_id`: Foreign Key -> Links to `incidents`
- `user_id`: Foreign Key -> Links to `users`
- `comment_text`: Text
- `created_at`: Timestamp (Default: now)

[cite_start]**Table: `attachments`** [cite: 197]

- `id`: Primary Key (Int)
- `incident_id`: Foreign Key -> Links to `incidents`
- `file_path`: String
- `file_type`: String
- `uploaded_at`: Timestamp (Default: now)

## 3. Knowledge Base

[cite_start]**Table: `knowledge_base`** [cite: 195]

- `id`: Primary Key (Int)
- `title`: String
- `content`: Text
- `attachments_url`: String (Nullable)
- `category_id`: Foreign Key -> Links to `categories`
- `author_id`: Foreign Key -> Links to `users` (Technician)
- `is_published`: Boolean (Default: false)
- `created_at`: Timestamp (Default: now)

## 4. Automation, SLA & AI Analysis

[cite_start]**Table: `sla_management`** [cite: 199]

- `id`: Primary Key (Int)
- `incident_id`: Foreign Key -> Links to `incidents`
- `due_date`: Timestamp
- `escalation_level`: Int
- `is_escalated`: Boolean (Default: false)

[cite_start]**Table: `ai_analysis`** [cite: 200]

- `id`: Primary Key (Int)
- `incident_id`: Foreign Key -> Links to `incidents`
- `predicted_category_id`: Foreign Key -> Links to `categories`
- `confidence_score`: Decimal
- `is_duplicate_of`: Int (Nullable, Links to `incidents.id`)
- `suggested_kb_id`: Foreign Key (Nullable) -> Links to `knowledge_base`

## 5. System Logs & Notifications

[cite_start]**Table: `audit_logs`** [cite: 198]

- `id`: Primary Key (Int)
- `incident_id`: Foreign Key -> Links to `incidents`
- `actor_id`: Foreign Key -> Links to `users`
- `action`: String (e.g., "STATUS_CHANGE", "ESCALATION")
- `old_value`: Text (Nullable)
- `new_value`: Text (Nullable)
- `created_at`: Timestamp (Default: now)

[cite_start]**Table: `notifications`** [cite: 201]

- `id`: Primary Key (Int)
- `user_id`: Foreign Key -> Links to `users`
- `incident_id`: Foreign Key (Nullable) -> Links to `incidents`
- `message`: Text
- `is_read`: Boolean (Default: false)
- `created_at`: Timestamp (Default: now)
- `type`: ENUM ( STATUS_CHANGED
  NEW_COMMENT
  ESCALATION
  ASSIGNED)
