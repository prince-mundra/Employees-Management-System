# Employee Management System (EMS)

A MERN-based Employee Management System with role-based Admin and Employee portals. This implementation retains the existing API surface while adding production-oriented communication, reporting, analytics, attendance, auditing, and user-experience capabilities.

## Features

| Area | Capabilities |
|---|---|
| Authentication | JWT-based Admin and Employee login, protected routes, password update, password-reset email flow, rate limiting, Helmet, controlled CORS |
| Notification Center | MongoDB-backed in-app notifications, unread badge, read/delete actions, history, and automatic workflow notifications |
| Email System | Responsive reusable HTML templates, SMTP delivery or simulated development logging, MongoDB email logs, failed-email retry, admin delivery history |
| Announcements | Immediate or scheduled messages for all employees, active employees, a department, or one employee; delivery through email and/or in-app notification |
| Analytics | Employee growth, attendance trend, leave statistics, department distribution, payroll expenses, and monthly attendance percentage charts |
| Employee Management | Search, filters, sorting, server-side pagination, employee cards, profile details, lifecycle audit events, CSV/PDF exports |
| Attendance | Check-in/out, late-arrival detection, early-checkout detection, worked-hour calculation, monthly percentage, and attendance history |
| Leave and Payroll | Approval/rejection communications, generated-payslip notifications, server-side query filters, pagination, CSV/PDF exports |
| Audit Trail | MongoDB audit records for employee lifecycle events, leave decisions, payroll generation, profile updates, password changes, and announcements |
| UI and Performance | Dark mode stored in local storage, route-level code splitting, Recharts dashboards, skeleton loaders, reusable components, toast feedback |

## Technology Stack

| Layer | Technology |
|---|---|
| Client | React, Vite, Tailwind CSS, React Router, Axios, Context API, Recharts, react-hot-toast |
| Server | Node.js, Express, Mongoose, JWT, Nodemailer, node-cron, Helmet, express-rate-limit, PDFKit |
| Database | MongoDB |

## Project Structure

```text
EMS/
├── client/
│   └── src/
│       ├── components/          # Shared layout, charts, pagination, skeletons, notifications
│       ├── context/             # Authentication and theme state
│       ├── hooks/               # Reusable UI hooks
│       └── pages/               # Admin, employee, auth, and landing views
└── server/
    └── src/
        ├── controllers/         # HTTP request orchestration
        ├── cron/                # Attendance and announcement schedules
        ├── middleware/          # Auth and standardized errors
        ├── models/              # MongoDB schemas
        ├── routes/              # API route definitions
        ├── services/            # Email, announcement, audit, notification services
        └── utils/               # Templates, exports, JWT, pagination, sanitization
```

## Installation

### 1. Configure the server

```bash
cd server
cp .env.example .env
npm install
npm run dev
```

Update `.env` with a secure `JWT_SECRET`, a reachable `MONGO_URI`, your client origin, and SMTP credentials when real email delivery is required.

### 2. Configure the client

```bash
cd client
npm install
npm run dev
```

The Vite client is served at `http://localhost:5173` by default, and the API server listens on port `5000` unless `PORT` is configured.

## Environment Variables

| Variable | Purpose |
|---|---|
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Strong secret used to sign authentication tokens |
| `JWT_EXPIRES_IN` | JWT lifetime, e.g. `7d` |
| `CLIENT_URL` | One or more comma-separated browser origins allowed by CORS |
| `API_RATE_LIMIT` | Requests per 15-minute window; default `300` |
| `SMTP_HOST`, `SMTP_PORT` | SMTP hostname and port |
| `SMTP_USER`, `SMTP_PASS` | SMTP credentials |
| `SMTP_FROM` | Display sender address |
| `CRON_TIMEZONE` | IANA timezone for scheduled jobs, e.g. `Asia/Kolkata` |

> When SMTP values are absent, email events are recorded with a `SIMULATED` status. This makes local development safe and keeps email-history behaviour visible without transmitting messages.

## Key API Extensions

Existing list endpoints retain their original array response when pagination parameters are omitted. Add `page` and `limit` to receive a paginated envelope.

| Endpoint | Description |
|---|---|
| `GET /api/notifications` | Current user's in-app notifications with pagination and unread count |
| `GET /api/notifications/unread-count` | Current user's unread badge count |
| `PUT /api/notifications/:id/read` | Mark one notification as read |
| `PUT /api/notifications/read-all` | Mark all notifications as read |
| `DELETE /api/notifications/:id` | Delete one notification |
| `GET /api/notifications/logs` | Admin email history with search/status filters |
| `POST /api/notifications/logs/:id/resend` | Admin retry of an email-log entry |
| `POST /api/announcements` | Admin immediate or scheduled targeted announcement |
| `GET /api/announcements` | Admin announcement history |
| `PUT /api/announcements/:id/cancel` | Cancel a scheduled announcement |
| `GET /api/dashboard/admin/analytics` | Chart-ready analytics payload |
| `GET /api/attendance/me/summary` | Employee monthly attendance summary |
| `GET /api/audit-logs` | Admin paginated audit history |
| `GET /api/{employees,attendance,leaves,payslips}/export?format=csv` | Admin CSV export |
| `GET /api/{employees,attendance,leaves,payslips}/export?format=pdf` | Admin PDF export |

## Query Parameters

The following administration endpoints accept supported filters and, when applicable, `page`/`limit`:

| Resource | Supported query parameters |
|---|---|
| Employees | `search`, `department`, `status`, `sort`, `page`, `limit` |
| Attendance | `date`, `department`, `status`, `employeeId`, `sort`, `page`, `limit` |
| Leaves | `status`, `department`, `date`, `sort`, `page`, `limit` |
| Payslips | `employeeId`, `month`, `year`, `sort`, `page`, `limit` |

## Scheduled Jobs

| Schedule | Job |
|---|---|
| Weekdays at 11:30 | Sends email and in-app attendance reminders to active employees who have not checked in |
| Every 15 minutes | Sends checkout reminders for open attendance sessions older than one hour |
| Every minute | Dispatches due scheduled announcements |

## Email Templates

Reusable templates live in `server/src/utils/emailTemplates.js`. They cover attendance reminders, checkout reminders, leave requests and decisions, payslip generation, welcome messages, password reset links, and company announcements.

## Architecture Diagram

```mermaid
flowchart LR
    UI[React client] -->|JWT API calls| API[Express API]
    API --> Auth[Auth middleware]
    API --> Controllers[Controllers]
    Controllers --> Services[Notification, email, audit, announcement services]
    Services --> DB[(MongoDB)]
    Services --> SMTP[Nodemailer / SMTP]
    Cron[node-cron jobs] --> Services
    API --> Export[CSV/PDF exports]
```

## Validation

The client production build and backend JavaScript syntax should be checked before deployment:

```bash
cd client && npm run build
cd ../server && find src -name '*.js' -print0 | xargs -0 -n1 node --check
```

For production, use a process manager, an externally managed MongoDB deployment, valid SMTP credentials, HTTPS, and a durable host so scheduled jobs can run continuously.
