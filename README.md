# 🐞 BugTrail

A full-stack issue tracking application built using the **MERN stack** (MongoDB, Express.js, React.js, and Node.js). Users can register, log in, create and manage issues, track their status through a validated workflow (`open → in_progress → resolved → closed`), and monitor issue statistics through a dashboard.

> Developed as part of the Frigga Cloud Software Developer Intern assessment.

## Problem Statement

Small teams and individual developers often track bugs through chat messages or scattered notes. BugTrail provides a centralized platform to report, prioritize, manage, and track issues through a structured lifecycle without the complexity of a large project-management system.

## Features

- User registration and login with JWT authentication.
- Password hashing using bcrypt.
- Create, view, edit, and delete issues.
- Issue details include title, description, priority, and labels.
- Server-side status workflow validation to prevent invalid transitions.
- Issue history tracking for status changes.
- Search issues by title.
- Filter issues by status and priority.
- Pagination for issue listings.
- Dashboard statistics showing issue counts by status.
- User-specific issue access and data isolation.
- Zod-based request validation.
- Centralized error handling with consistent JSON responses.
- Responsive React interface with loading and error states.

## Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React 18, React Router, Vite, CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JSON Web Tokens (JWT), bcryptjs |
| Validation | Zod |
| Security | Helmet, CORS |
| Logging | Morgan |
| Testing | Jest, Supertest, mongodb-memory-server |
| Development Tools | VS Code, Git, GitHub, CodeZero |

## Project Architecture

```text
bugtrail/
│
├── server/
│   ├── src/
│   │   ├── app.js
│   │   ├── server.js
│   │   ├── config/
│   │   │   └── db.js
│   │   ├── models/
│   │   │   ├── User.js
│   │   │   └── Issue.js
│   │   ├── validators/
│   │   ├── middleware/
│   │   ├── controllers/
│   │   └── routes/
│   │
│   ├── tests/
│   │   └── api.test.js
│   ├── .env.example
│   └── package.json
│
├── client/
│   ├── src/
│   │   ├── api.js
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── AuthPage.jsx
│   │   │   └── Dashboard.jsx
│   │   └── components/
│   │       ├── IssueForm.jsx
│   │       ├── IssueCard.jsx
│   │       ├── StatsBar.jsx
│   │       └── ErrorBox.jsx
│   └── package.json
│
└── README.md
```

### Application Request Flow

1. The React frontend sends requests through the shared API utility.
2. Vite proxies `/api` requests to the Express backend during development.
3. Authentication middleware verifies JWT tokens for protected routes.
4. Zod validates incoming request data.
5. Controllers handle application logic and interact with Mongoose models.
6. Responses are returned as JSON.
7. Errors are handled through centralized error-handling middleware.

**Request flow:** `Route → Authentication → Validation → Controller → Mongoose Model → JSON Response`

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Authenticate a user |
| GET | `/api/auth/me` | Retrieve the current user |
| GET | `/api/issues` | Retrieve the user's issues |
| GET | `/api/issues/stats` | Retrieve issue statistics |
| POST | `/api/issues` | Create a new issue |
| GET | `/api/issues/:id` | Retrieve a specific issue |
| PATCH | `/api/issues/:id` | Update issue details |
| PATCH | `/api/issues/:id/status` | Update issue status |
| DELETE | `/api/issues/:id` | Delete an issue |

Issue endpoints require authentication.

## Installation and Setup

### Prerequisites

- Node.js 18 or later.
- npm.
- MongoDB running locally or a MongoDB Atlas connection string.
- Git.

### 1. Clone the Repository

```bash
git clone https://github.com/Pooja-Sri01/bugtrail.git
cd bugtrail
```

### 2. Backend Setup

```bash
cd server
npm install
```

Create a `.env` file inside the `server` directory using `.env.example`.

Configure the required environment variables, including:

- `MONGO_URI`
- `JWT_SECRET`

Use your own MongoDB connection string and a secure JWT secret. Do not commit the `.env` file.

Start the backend:

```bash
npm run dev
```

The backend runs at:

`http://localhost:5000`

### 3. Frontend Setup

Open a new terminal at the project root and run:

```bash
cd client
npm install
npm run dev
```

The frontend runs at:

`http://localhost:5173`

Open the application in your browser, register an account, and start creating issues.

## Testing

The backend uses Jest, Supertest, and mongodb-memory-server for API testing.

Run the backend tests:

```bash
cd server
npm test -- --runInBand
```

The tests use an in-memory MongoDB instance, so a separate database setup is not required. The first execution may download a MongoDB binary and therefore requires internet access.

### Backend Test Results

**Latest verified result:**

```text
Test Suites: 1 passed, 1 total
Tests:       11 passed, 11 total
Snapshots:   0 total
```

The existing tests cover:

- User registration and login.
- Duplicate email handling.
- Registration validation.
- Protected issue routes.
- Issue creation and validation.
- Legal and illegal status transitions.
- Issue updates and deletion.
- Malformed and unknown issue IDs.
- User data isolation.
- Filtering, searching, pagination, and statistics.
- Unknown routes and malformed JSON handling.

### Frontend Production Build

Run:

```bash
cd client
npm run build
```

**Latest verified result:** Production build completed successfully using Vite.

### Manual Verification

The frontend was also manually checked for:

- User authentication and dashboard navigation.
- Issue creation and editing.
- Search and filtering.
- Status updates.
- Responsive layout behaviour.
- Error and loading states.

## Screenshots

The following screenshots are included in the repository:

### Login Page

![BugTrail Login](docs/login.png)

### Dashboard

![BugTrail Dashboard](docs/dashboard.png)

### Form Validation

![BugTrail Validation](docs/validation.png)

## Known Limitations and Future Improvements

- Issues are private to their creators; team collaboration, assignees, and comments are not implemented.
- JWT tokens are stored in localStorage. An httpOnly cookie-based approach would provide better protection against token theft through XSS.
- Authentication rate limiting is not implemented.
- Password reset functionality is not available.
- The status transition rules are represented in both frontend and backend; the backend remains the source of truth.
- Automated frontend tests are not currently implemented.

## AI-Assisted Development Experience – CodeZero

I used the **CodeZero VS Code extension** during development to understand the project architecture, review authentication and security, inspect backend and frontend code quality, and evaluate test coverage.

CodeZero was used for static analysis and code-review assistance. It did not execute the tests or production build. I independently inspected the relevant source files, evaluated its suggestions, and verified the final changes. The test and build results documented above were obtained by running the commands myself.

### 1. Repository Architecture Analysis

**What I asked CodeZero:**

Analyse the complete BugTrail repository, including its architecture, folder structure, frontend and backend responsibilities, authentication flow, database models, API routes, and frontend-backend communication.

**How it helped:**

Provided a structured overview of the application and explained how the React frontend communicates with the Express backend through the API utility and Vite proxy.

**What I verified independently:**

Inspected the application entry points, routes, controllers, models, middleware, API utility, and authentication context.

**Outcome:**

Developed a clear understanding of the application's architecture and documented its request flow.

### 2. Authentication and Security Review

**What I asked CodeZero:**

Review password hashing, JWT generation and verification, authentication middleware, token storage, authorization, and potential security vulnerabilities.

**How it helped:**

Organized security findings into specific areas and suggested improvements such as authentication rate limiting, shorter token lifetimes, and safer token storage.

**What I verified independently:**

Inspected the User model, authentication controller, authentication middleware, and frontend token-handling logic.

**Outcome:**

Confirmed the existing authentication approach and documented production security improvements as future work.

### 3. Backend Code Quality Review

**What I asked CodeZero:**

Review backend routes, controllers, MongoDB queries, Zod validation, status transitions, error handling, and input sanitization. Identify potential bugs and maintainability improvements.

**How it helped:**

Provided file-level observations and recommendations for improving backend reliability and maintainability.

**What I verified independently:**

Compared the findings against the actual Express routes, controllers, validation schemas, models, and error-handling middleware.

**Outcome:**

Improved my understanding of backend validation, authorization, database operations, and centralized error handling. Distinguished verified issues from theoretical recommendations.

### 4. Frontend Code Quality Review

**What I asked CodeZero:**

Review React components, authentication state, API integration, form validation, search, filtering, pagination, accessibility, and potential runtime issues.

**How it helped:**

Highlighted frontend edge cases and identified inconsistent handling of expired authentication sessions across API operations.

**What I verified independently:**

Inspected `api.js`, `AuthContext.jsx`, and `Dashboard.jsx`, reviewed the proposed changes, and checked that existing logout functionality remained intact.

**Outcome:**

Implemented centralized 401 response handling using an `auth:unauthorized` event. Protected API requests that receive an unauthorized response now trigger logout consistently through AuthContext.

### 5. Testing and Debugging Review

**What I asked CodeZero:**

Evaluate existing Jest and Supertest coverage, authentication, CRUD operations, status transitions, validation, user isolation, search, pagination, statistics, and missing edge cases.

**How it helped:**

Provided a structured review of existing test coverage and suggested additional regression tests and manual verification scenarios.

**What I verified independently:**

Inspected `server/tests/api.test.js`, reviewed the relevant application code, executed the backend test suite, and generated the frontend production build.

**Outcome:**

Independently verified that all 11 existing backend tests passed and that the frontend production build completed successfully.

---

## Conclusion

BugTrail demonstrates a complete MERN-stack application workflow, including authentication, protected APIs, issue management, server-side validation, database operations, error handling, and testing.

Developing this project also helped me improve my understanding of full-stack development, debugging, code reviews, testing, Git, and responsible AI-assisted development.
