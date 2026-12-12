# 🐞 BugTrail

A small full-stack issue tracker built with the **MERN stack** (MongoDB, Express, React, Node).
Users sign up, log issues, move them through a validated workflow (`open → in progress → resolved → closed`), and see live stats.

> Built as the Frigga Cloud Software Developer Intern assessment.

## Problem it solves

Small teams and solo developers often track bugs in chat messages or scattered notes. BugTrail gives them one lightweight place to log issues, prioritise them, and follow each one through a clear lifecycle, without the weight of a full project-management tool.

## Features

- Register / log in (JWT auth, bcrypt-hashed passwords)
- Create, view, edit and delete issues (title, description, priority, labels)
- **Status workflow enforced on the server**: only legal transitions are accepted (e.g. `open → resolved` is rejected with `409`), and every change is recorded in the issue's history
- Search by title, filter by status and priority, paginated list
- Dashboard stats (counts per status) computed with a MongoDB aggregation
- Per-user data isolation: other users' issues return `404`
- Input validation (Zod) on every endpoint, with field-level errors shown in the UI
- Central error handling with a consistent JSON error shape

## Tech stack

| Layer    | Tools |
|----------|-------|
| Frontend | React 18, React Router, Vite, plain CSS |
| Backend  | Node.js, Express 4, Zod, JSON Web Tokens, bcryptjs, Helmet, CORS, Morgan |
| Database | MongoDB with Mongoose |
| Testing  | Jest, Supertest, mongodb-memory-server |

## Architecture

```
bugtrail/
├── server/
│   ├── src/
│   │   ├── app.js              # Express app (middleware + routes)
│   │   ├── server.js           # Entry point: env check, DB connect, listen
│   │   ├── config/db.js
│   │   ├── models/             # User, Issue (status/transition rules live here)
│   │   ├── validators/         # Zod schemas
│   │   ├── middleware/         # auth (JWT), validate, errorHandler
│   │   ├── controllers/        # request handling / business logic
│   │   └── routes/             # URL → controller wiring
│   └── tests/api.test.js
└── client/
    └── src/
        ├── api.js              # fetch wrapper + shared constants
        ├── context/AuthContext.jsx
        ├── pages/              # AuthPage, Dashboard
        └── components/         # IssueForm, IssueCard, StatsBar, ErrorBox
```

Request flow: `route → validate (Zod) → auth → controller → Mongoose model → JSON response`; any error goes to the central `errorHandler`.

### API

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Create account, returns token |
| POST | `/api/auth/login` | Log in, returns token |
| GET | `/api/auth/me` | Current user |
| GET | `/api/issues?status=&priority=&q=&page=&limit=` | List own issues |
| GET | `/api/issues/stats` | Counts by status / priority |
| POST | `/api/issues` | Create issue |
| GET | `/api/issues/:id` | Get one issue |
| PATCH | `/api/issues/:id` | Edit title / description / priority / labels |
| PATCH | `/api/issues/:id/status` | Move through the workflow |
| DELETE | `/api/issues/:id` | Delete |

## Setup

**Prerequisites:** Node.js 18+, and MongoDB running locally (or a MongoDB Atlas connection string).

```bash
git clone <your-repo-url>
cd bugtrail

# 1. Backend
cd server
npm install
cp .env.example .env     # then edit JWT_SECRET (and MONGO_URI if not local)
npm run dev              # API on http://localhost:5000

# 2. Frontend (new terminal)
cd client
npm install
npm run dev              # App on http://localhost:5173
```

Open http://localhost:5173, register an account, and add an issue.

## Running the tests

```bash
cd server
npm test
```

The tests spin up an in-memory MongoDB, so no database setup is needed. (The first run downloads a MongoDB binary, so it needs internet access.)

They cover: registration/login and duplicate emails, validation errors, protected routes, the status workflow (legal and illegal moves), edit/delete, malformed ids, user data isolation, filters, regex-safe search, pagination and stats.

## Screenshots

<!-- TODO: add your own screenshots or a short demo video link -->
- Login page: `docs/login.png`
- Dashboard with issues and stats: `docs/dashboard.png`
- Validation error shown in the form: `docs/validation.png`

## Known limitations

- Issues are private to their creator; there are no teams, assignees or comments yet.
- JWT is stored in `localStorage` (simple, but an httpOnly cookie would be safer in production).
- No rate limiting or password reset.
- The status transition map is duplicated in the client for UX; the server is the source of truth.
- No frontend automated tests; the UI was tested manually.

## AI development experience: Code0

<!--
TODO (YOU MUST WRITE THIS YOURSELF): Use the Code0 VS Code extension while working on this project,
then document 3-5 real tasks below. Be honest and specific: the evaluators check that you understand
every part of the code. Keep notes while you work (prompt, what Code0 produced, what you changed).
-->

How I used Code0 overall: _(2-3 sentences: which parts of the workflow you used it for, and how you decided what to trust.)_

### 1. _Task title (e.g. "Debugging the status transition endpoint")_
- **What I asked Code0:**
- **How it helped:**
- **What I verified independently:**
- **Outcome:**

### 2. _Task title_
- **What I asked Code0:**
- **How it helped:**
- **What I verified independently:**
- **Outcome:**

### 3. _Task title_
- **What I asked Code0:**
- **How it helped:**
- **What I verified independently:**
- **Outcome:**
