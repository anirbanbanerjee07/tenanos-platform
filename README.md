 <div align="center">

# 🚀 TenantOS

### Multi-Tenant Project & Task Management Platform

A secure, organization-based workspace to manage teams, projects, and tasks — with tenant isolation and role-based access control at its core.

![React](https://img.shields.io/badge/Frontend-React%20%2B%20TypeScript-3178C6?style=for-the-badge&logo=react)
![Node.js](https://img.shields.io/badge/Backend-Node.js%20%2B%20Express-339933?style=for-the-badge&logo=nodedotjs)
![MariaDB](https://img.shields.io/badge/Database-MariaDB%20%2F%20MySQL-003545?style=for-the-badge&logo=mariadb)
![Status](https://img.shields.io/badge/Status-Development-orange?style=for-the-badge)

**One Platform. Multiple Organizations. Isolated Workspaces.**

</div>

---

## 📌 Table of Contents

- [About the Project](#-about-the-project)
- [Core Features](#-core-features)
- [Technology Stack](#-technology-stack)
- [System Architecture](#-system-architecture)
- [Roles & Permissions](#-roles--permissions)
- [Getting Started](#-getting-started)
- [Environment Configuration](#-environment-configuration)
- [Running the Application](#-running-the-application)
- [API Overview](#-api-overview)
- [Security & Tenant Isolation](#-security--tenant-isolation)
- [Project Structure](#-project-structure)
- [Verification](#-verification)
- [Future Roadmap](#-future-roadmap)
- [Troubleshooting](#-troubleshooting)
- [Contributing](#-contributing)

---

## 🚀 About the Project

**TenantOS** is a full-stack, multi-tenant project and task management application designed to help multiple organizations manage their work independently through a centralized platform.

Each organization operates within its own isolated workspace. Users can manage projects, collaborate with team members, assign tasks, track progress, and monitor organizational activities according to their assigned permissions.

The project focuses on three important engineering principles:

1. **Multi-Tenancy:** Each organization has its own isolated data and workspace.
2. **Role-Based Access Control (RBAC):** Permissions are determined by the user's organization role.
3. **Secure Architecture:** Authentication, authorization, and tenant-scoped database queries protect organizational resources.

> **Project Goal:** Build a scalable foundation for organization-based project management while maintaining strict separation between tenant data.

## ✨ Core Features

### 🔐 Authentication & Account Management

- User registration and login.
- Secure password hashing using bcrypt.
- JWT-based authentication.
- Access token and refresh token management.
- Refresh token hashing and database storage.
- Logout and token revocation.

### 🏢 Organization & Team Management

- Automatic organization creation during signup.
- Organization-specific membership management.
- View organization details.
- View organization members.
- Assign organizational roles.
- Tenant-based user access.

### 📁 Project Management

- Create new projects.
- View project details.
- Update existing projects.
- Delete projects.
- Manage project descriptions and statuses.
- Track project start dates and deadlines.
- Validate project date ranges.

### ✅ Task Management

- Create tasks under specific projects.
- Assign tasks to organization members.
- Update task details.
- Delete tasks.
- Manage task priorities and statuses.
- Track task deadlines.

**Task Statuses:**
- Todo
- In Progress
- Review
- Completed

**Task Priorities:**
- Low
- Medium
- High

### 📊 Dashboard

- Organization-specific dashboard.
- Total project count.
- Total task count.
- Task status distribution.
- Project progress overview.
- Recent projects.
- Recent activity information.

### 🛡️ Multi-Tenant Security

- Organization membership validation.
- Tenant-scoped database queries.
- Cross-tenant access prevention.
- Role-based route protection.
- Organization-specific resource validation.
- Secure access to projects and tasks.

---

## 🧰 Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite |
| Routing | React Router |
| Styling | Tailwind CSS |
| API Communication | Axios |
| Backend | Node.js, Express.js |
| Database Driver | mysql2/promise |
| Database | MariaDB / MySQL |
| Authentication | JWT |
| Password Security | bcryptjs |
| Development Tools | Git, GitHub, npm |

---

## 🏗️ System Architecture

TenantOS follows a layered client-server architecture.

```mermaid
flowchart TD
    A[User / Browser] --> B[React + TypeScript Frontend]
    B --> C[Axios API Layer]
    C --> D[Express REST API]
    D --> E[Authentication Middleware]
    E --> F[Organization Membership Check]
    F --> G[Role-Based Access Control]
    G --> H[Controllers]
    H --> I[Services]
    I --> J[Models / SQL Queries]
    J --> K[(MariaDB / MySQL)]
```

### Request Lifecycle

1. The user performs an action through the frontend.
2. React sends an API request using Axios.
3. Authentication middleware validates the JWT.
4. Organization middleware verifies tenant membership.
5. Role middleware checks user permissions.
6. Controllers process the incoming request.
7. Services execute application business logic.
8. Models interact with the database.
9. The API returns the response to the frontend.

---

## 👥 Roles & Permissions

TenantOS implements organization-level Role-Based Access Control.

| Permission | Admin | Member | Viewer |
|---|:---:|:---:|:---:|
| View Dashboard | ✅ | ✅ | ✅ |
| View Projects | ✅ | ✅ | ✅ |
| View Tasks | ✅ | ✅ | ✅ |
| Create Projects | ✅ | ✅ | ❌ |
| Edit Projects | ✅ | ✅ | ❌ |
| Delete Projects | ✅ | ✅ | ❌ |
| Create Tasks | ✅ | ✅ | ❌ |
| Edit Tasks | ✅ | ✅ | ❌ |
| Delete Tasks | ✅ | ✅ | ❌ |
| Manage Members | ✅ | — | — |

**Admin:** Manages organizational resources and members.

**Member:** Collaborates on projects and tasks.

**Viewer:** Has read-only access to organizational resources.

---

## ⚙️ Getting Started

Follow these instructions to run TenantOS locally on your computer.

### Prerequisites

Make sure you have installed:

- [Node.js](https://nodejs.org/)
- npm
- [Git](https://git-scm.com/)
- [XAMPP](https://www.apachefriends.org/)
- Visual Studio Code or another code editor

### 1. Clone the Repository

```bash
git clone https://github.com/anirbanbanerjee07/tenanos-platform.git
```

Navigate to the project directory:

```bash
cd tenanos-platform
```

### 2. Install Backend Dependencies

```bash
cd backend
npm install
```

### 3. Create the Database

Start MySQL/MariaDB from the XAMPP Control Panel.

Open phpMyAdmin and execute:

```sql
CREATE DATABASE tenantos
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;
```

Import the MySQL-compatible schema from:

```text
backend/db/schema.sql
```

Ensure the following application tables are available:

- users
- tenants
- tenant_members
- refresh_tokens
- projects
- tasks

> **Note:** The PostgreSQL-specific seed and migration scripts are not compatible with the MariaDB setup described here. Do not run them against this database.

### 4. Configure Backend Environment

Create a `.env` file inside the `backend` directory.

```env
PORT=5000
NODE_ENV=development

DB_HOST=127.0.0.1
DB_PORT=4306
DB_USER=root
DB_PASSWORD=
DB_NAME=tenantos

JWT_SECRET=your_long_random_secret
JWT_EXPIRES_IN=15m
```

Update the database credentials and port according to your local environment.

**Important:** Never upload your actual `.env` file or private credentials to GitHub.

### 5. Install Frontend Dependencies

Open another terminal and navigate to the frontend directory.

```bash
cd frontend
npm install
```

### 6. Configure Frontend Environment

Create a `.env` file inside the `frontend` directory.

```env
VITE_API_URL=http://localhost:5000/api
```

---

## ▶️ Running the Application

Make sure your MariaDB/MySQL service is running.

You need two separate terminals.

### Terminal 1 — Backend Server

```bash
cd backend
npm run dev
```

Backend URL:

```text
http://localhost:5000
```

Health Check:

```text
http://localhost:5000/api/health
```

### Terminal 2 — Frontend Server

```bash
cd frontend
npm run dev
```

Open the URL printed by Vite. Usually:

```text
http://localhost:5173
```

To stop a running development server, press:

```text
CTRL + C
```

---

## 🔌 API Overview

All backend endpoints are available under the `/api` prefix.

| Module | Method | Endpoint |
|---|---|---|
| Health Check | GET | `/api/health` |
| Signup | POST | `/api/auth/signup` |
| Login | POST | `/api/auth/login` |
| Refresh Token | POST | `/api/auth/refresh` |
| Logout | POST | `/api/auth/logout` |
| Current User | GET | `/api/auth/me` |
| Organization Details | GET | `/api/orgs/:orgId` |
| Organization Members | GET | `/api/orgs/:orgId/members` |
| Dashboard | GET | `/api/orgs/:orgId/dashboard` |
| List Projects | GET | `/api/orgs/:orgId/projects` |
| Create Project | POST | `/api/orgs/:orgId/projects` |
| Project Details | GET | `/api/orgs/:orgId/projects/:projectId` |
| Update Project | PUT | `/api/orgs/:orgId/projects/:projectId` |
| Delete Project | DELETE | `/api/orgs/:orgId/projects/:projectId` |
| List Tasks | GET | `/api/orgs/:orgId/projects/:projectId/tasks` |
| Create Task | POST | `/api/orgs/:orgId/projects/:projectId/tasks` |
| Task Details | GET | `/api/orgs/:orgId/projects/:projectId/tasks/:taskId` |
| Update Task | PUT | `/api/orgs/:orgId/projects/:projectId/tasks/:taskId` |
| Delete Task | DELETE | `/api/orgs/:orgId/projects/:projectId/tasks/:taskId` |

Protected endpoints require a valid access token.

---

## 🛡️ Security & Tenant Isolation

Security is one of the primary design considerations of TenantOS.

The application uses multiple layers of protection:

**1. Authentication**

JWT middleware validates the identity of authenticated users.

**2. Organization Membership Validation**

Users can access only organizations where they have valid membership.

**3. Role-Based Authorization**

Write operations are restricted according to the user's role.

**4. Tenant-Scoped Database Queries**

Project and task queries include tenant-related restrictions to prevent unauthorized data access.

**5. Assignee Validation**

Tasks can only be assigned to members belonging to the same organization.

### Verified Security Scenarios

| Test Scenario | Result |
|---|---|
| Access another organization's dashboard | 403 ORG_ACCESS_DENIED |
| Cross-tenant task request | 403 ORG_ACCESS_DENIED |
| Viewer attempts write operations | Blocked |
| Access another tenant's project | 404 |
| Access another tenant's task | 404 |

> A production deployment should additionally include automated security testing, secure token handling, rate limiting, production-grade logging, and dedicated database credentials.

---

## 📂 Project Structure

```text
tenanos-platform/
│
├── backend/
│   ├── db/
│   │   └── schema.sql
│   │
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middlewares/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   └── utils/
│   │
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── store/
│   │   └── utils/
│   │
│   ├── .env.example
│   └── package.json
│
└── README.md
```

---

## ✅ Project Verification

The following functionalities were verified during local development.

| Test | Status |
|---|---|
| Backend Health Check | ✅ PASS |
| Frontend Production Build | ✅ PASS |
| Dashboard API | ✅ PASS |
| Organization API | ✅ PASS |
| Members API | ✅ PASS |
| Project CRUD | ✅ PASS |
| Task CRUD | ✅ PASS |
| Viewer RBAC | ✅ PASS |
| Cross-Tenant Access Protection | ✅ PASS |

**Note:** Separate Member-account login verification remained pending during the final handover test.

---

## 🗺️ Future Roadmap

TenantOS is continuously open to improvements.

- [ ] Multi-organization selection for users.
- [ ] Complete activity and audit logging.
- [ ] Automated backend integration tests.
- [ ] Improved database migration and initialization workflow.
- [ ] Production deployment configuration.
- [ ] Enhanced authentication and session security.
- [ ] Dependency vulnerability review and updates.
- [ ] Advanced project analytics and reporting.
- [ ] Improved team collaboration features.

---

## 🧯 Troubleshooting

<details>
<summary><strong>ENOENT: package.json not found</strong></summary>

You are probably running the command from the wrong directory.

Navigate into the `backend` or `frontend` folder before running npm commands.
</details>

<details>
<summary><strong>EADDRINUSE: Port 5000 already in use</strong></summary>

Another backend process may already be running.

Stop the existing process using `CTRL + C` before starting another instance.
</details>

<details>
<summary><strong>403 ORG_ACCESS_DENIED</strong></summary>

The authenticated user may not belong to the requested organization.

Verify the organization ID and the user's membership.
</details>

<details>
<summary><strong>Invalid credentials</strong></summary>

Verify the email and password associated with the local database account.
</details>

<details>
<summary><strong>This site can't be reached</strong></summary>

Check whether:

- MariaDB/MySQL is running.
- Backend server is running.
- Frontend server is running.
- You are opening the correct Vite URL.
- The frontend API URL is configured correctly.
</details>

---

## 🤝 Contributing

Contributions and suggestions are welcome!

If you want to improve TenantOS:

1. Fork the repository.
2. Create a new feature branch.
3. Implement your changes.
4. Test the affected functionality.
5. Commit your changes.
6. Open a Pull Request.

Please do not commit environment files, credentials, access tokens, or private keys.

---

## 📌 Project Status

**Current Stage:** Local Development / Demonstration

TenantOS demonstrates organization-based project management, multi-tenancy, authentication, role-based authorization, and tenant-scoped resource access.

Further improvements are planned before production deployment.

---

<div align="center">

### Built with ❤️ and a focus on secure collaboration.

**TenantOS**

*One Platform. Multiple Organizations. Isolated Workspaces.*

[⬆ Back to Top](#-tenantos)

</div>
