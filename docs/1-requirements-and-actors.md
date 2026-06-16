# Smart Incident & Service Management System (SISMS) - Requirements & Actors

## 1. Project Overview

[cite_start]A comprehensive web platform designed for enterprises to manage incident reports and service requests in an organized and smart manner[cite: 6]. [cite_start]The system acts as a central hub for users to report issues, track them in real-time, and utilize an AI-driven self-service Knowledge Base to resolve common problems instantly, reducing the technical team's workload[cite: 5, 6].

## 2. System Scope

- [cite_start]**Incident Management:** Digital documentation of incidents from creation to resolution, complete with a full timeline and history[cite: 8].
- [cite_start]**Knowledge Base (Self-Service Portal):** A repository of tutorials, images, and short videos for common technical issues[cite: 152].
- [cite_start]**AI-Powered Automation:** An AI layer to automatically classify incidents, determine priority, detect duplicates, and suggest initial solutions[cite: 9].
- [cite_start]**SLA & Time Management:** Tracking the resolution time for each incident with automatic escalation if deadlines are breached[cite: 128, 129].
- [cite_start]**Centralized Dashboard & Reporting:** Analytics for incident volumes, average resolution times, and employee performance[cite: 136, 137, 139].

## 3. Actors and Roles (Permissions)

[cite_start]The system features 4 distinct actors[cite: 11, 98]:

1. [cite_start]**User / Employee:** Can create new incidents (with location and attachments), track incident status in real-time, add comments, evaluate the solution after closure, and search the Knowledge Base for quick fixes[cite: 12, 13, 14, 29].
2. [cite_start]**Technician / Support Agent:** Receives assigned incidents, updates their status (New, In Progress, Needs Info, Resolved, Closed), adds technical notes, records resolution time, and can convert successful solutions into Knowledge Base articles[cite: 15, 16, 17, 40, 41, 49].
3. **Admin:** Manages the entire system. [cite_start]Can view all incidents, manually or automatically assign them, manage user roles, archive incidents, and monitor system/technician performance through analytical dashboards[cite: 18, 19, 50, 52].
4. [cite_start]**AI Module (System Actor):** An internal automated module responsible for analyzing incident text to classify it, determine priority (High, Medium, Low), link duplicate requests, and proactively suggest relevant Knowledge Base articles to the user[cite: 20, 21, 22, 23, 24, 25, 26].

## 4. Key Functional Requirements

- [cite_start]**Auth & Security System:** Secure authentication and authorization system with role-based access[cite: 67].
- [cite_start]**Real-Time Features:** Real-time updates [cite: 66][cite_start], in-ticket direct chat between users and technicians [cite: 147][cite_start], and instant notifications for status changes[cite: 142].
- [cite_start]**SLA Manager:** Background monitoring of incident deadlines with automatic trigger escalations[cite: 128, 169].
- [cite_start]**Audit Logging:** Comprehensive tracking of all operations and state changes for security and tracking purposes[cite: 70, 149].
