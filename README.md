# Task 20 – Smart Task Manager (Next.js App Router)

A full-stack **Smart Task Manager** built with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, and **Tailwind CSS** as part of **Internship Task 20: Learn a New Framework Fast**.

---

## Project Overview

This project demonstrates learning a genuinely new framework from scratch—using AI as a study tutor while independently verifying every core concept and API signature against the official Next.js documentation—and applying that knowledge to build, test, and document a complete working web application.

### Problem Statement

Beginners learning full-stack web development often struggle to bridge separate frontend SPAs and backend servers while keeping types, validation, and error handling consistent. Learning Next.js App Router solves this by unifying Server Components, Client Components, and backend API Route Handlers in one structured codebase.

### Objectives

1. Inspect prior project history and select a genuinely new framework (**Next.js**).
2. Follow a structured 10-step learning workflow combining AI tutoring with official documentation verification.
3. Build a real, functional **Smart Task Manager** with full CRUD operations, validation, error handling, and persistent storage.
4. Test the application thoroughly (unit tests, HTTP E2E tests, and live browser UI verification) and document all findings.

---

## Framework Selected & Justification

After auditing prior projects in the workspace:
- **FastAPI** was already used in `employee Management System` and `RuralKart/ai_service`.
- **Express.js** was already used in `Task 14 Spec-Driven Development` and `RuralKart/backend`.
- **React + Vite** was already used in `Task13_Agentic_Feature` and `RuralKart/frontend`.
- **Next.js** had **never** been used in any previous project.

**Next.js 16.5.1 (App Router)** was selected to learn full-stack React rendering (Server vs. Client Components), file-system routing, Route Handlers, `cacheComponents`, and built-in Error Boundaries.

---

## Technologies Used

- **Framework:** Next.js `16.5.1` (App Router, Turbopack, Cache Components)
- **UI Library:** React `19.3.1` & React DOM `19.3.1`
- **Language:** TypeScript `^5` (strict mode)
- **Styling:** Tailwind CSS `4.3.3`
- **Linting:** ESLint `^10` with `eslint-config-next` `16.5.1`
- **Runtime & Testing:** Node.js `v26.13.0` (`node --test` + `node:assert/strict`)
- **Persistence:** Atomic JSON file storage (`data/tasks.json`, configurable via `TASKS_DATA_FILE`)

---

## Key Features

- **Create Tasks:** Add tasks with title, description, priority (`low`, `medium`, `high`), status (`pending`, `in_progress`, `completed`), category, and due date (`YYYY-MM-DD`).
- **View & Filter Tasks:** Server-rendered initial task list streamed inside `<Suspense>`, plus live search and filtering by status and priority.
- **Update & Complete Tasks:** Edit any task field, transition statuses via dropdown, or toggle completion with one click (automatically tracking `completedAt`).
- **Delete Tasks:** Two-step inline delete confirmation (`Delete` -> `Confirm` / `Cancel`) to prevent accidental removals.
- **Validation & Error Handling:** Shared client/server validation returning HTTP `400` field-level details, `404` for missing IDs, safe JSON parsing, meaningful UI banners, and Next.js `app/error.tsx` / `app/not-found.tsx`.
- **Multi-Page Navigation:** Dedicated `/learn` route summarizing the Next.js architecture and API endpoints via `<Link>`.

---

## Project Folder Structure

```text
Task_20_Learn_New_Framework_Fast/
├── README.md                    # Complete project documentation
├── LEARNING_LOG.md              # 10-topic learning journey, AI vs. docs verification, bugs & fixes
├── LINKEDIN_POST.md             # Draft LinkedIn post sharing the Task 20 journey
├── package.json                 # Dependencies and scripts (dev, build, start, lint, test)
├── next.config.ts               # Next.js 16 configuration (cacheComponents, partialPrefetching)
├── tsconfig.json                # Strict TypeScript config
├── .env.example                 # Environment variable template (no secrets)
├── .gitignore                   # Excludes node_modules, .next, .env*, data/, test scratch
├── screenshots/                 # Genuine browser screenshots of the running app
├── app/
│   ├── layout.tsx               # Root layout with shared Navbar and Footer
│   ├── globals.css              # Tailwind CSS v4 styles
│   ├── page.tsx                 # Main Smart Task Manager page with <Suspense>
│   ├── error.tsx                # App Router Error Boundary ('use client', uses retry())
│   ├── not-found.tsx            # Custom 404 route
│   ├── learn/
│   │   └── page.tsx             # Architecture & Next.js concepts summary page (/learn)
│   └── api/
│       ├── health/route.ts      # GET /api/health
│       └── tasks/
│           ├── route.ts         # GET /api/tasks, POST /api/tasks
│           └── [id]/route.ts    # GET, PATCH, DELETE /api/tasks/[id]
├── components/
│   ├── Navbar.tsx               # Navigation bar with active <Link> highlighting
│   ├── TaskBoardShell.tsx       # Server Component loading live tasks via connection()
│   ├── TaskDashboard.tsx        # Client dashboard coordinator (stats, filters, CRUD)
│   ├── TaskForm.tsx             # Controlled add/edit form with validation feedback
│   └── TaskList.tsx             # Responsive task cards with status & delete controls
├── lib/
│   ├── config.ts                # Server-only configuration (TASKS_DATA_FILE)
│   ├── public-config.ts         # Browser-safe NEXT_PUBLIC_* configuration
│   ├── types.ts                 # Shared TypeScript interfaces & constants
│   ├── validation.ts            # Pure input validation & normalization helpers
│   ├── task-store.ts            # Atomic JSON file storage with async write queue
│   └── api-helpers.ts           # Safe JSON parser & API error mapper
└── tests/
    ├── validation.test.mts      # Unit tests for input validation rules
    ├── task-store.test.mts      # Integration tests for atomic persistence & error cases
    └── api-routes.test.mts      # E2E HTTP tests against a live `next start` server
```

---

## Installation & Environment Setup

### 1. Prerequisites
- **Node.js 20+** (tested on Node.js `v26.13.0` and npm `11.20.0`)

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment Variables (Optional)
Copy `.env.example` to `.env.local` if you want to customize settings:
```bash
cp .env.example .env.local
```
Available variables in `.env.example`:
- `TASKS_DATA_FILE` (server-only): Path to JSON storage file (default: `./data/tasks.json`).
- `NEXT_PUBLIC_APP_NAME` (public): Display title in the navbar (default: `Smart Task Manager`).
- `NEXT_PUBLIC_MAX_TITLE_LENGTH` (public): Max allowed task title length (default: `100`).

---

## How to Run the Application

### Development Mode
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000).

### Production Build & Start
```bash
npm run build
npm start
```
Open [http://localhost:3000](http://localhost:3000).

---

## How to Test the Application

Run all automated checks:
```bash
# TypeScript typecheck
npx tsc --noEmit

# ESLint check
npx eslint app components lib tests

# Production build check
npm run build

# Automated unit, storage, and E2E HTTP tests (14 tests)
npm test
```

All 14 automated tests in `tests/` (`validation.test.mts`, `task-store.test.mts`, `api-routes.test.mts`) pass without mocks on the HTTP layer, spawning a real `next start` instance with an isolated temporary data file.

---

## API Endpoints

| Method | Endpoint | Description | Status Codes |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Application & framework health check | `200` |
| `GET` | `/api/tasks` | List tasks (optional `?status=`, `?priority=`, `?q=`) | `200`, `400` |
| `POST` | `/api/tasks` | Create & validate a new task | `201`, `400` |
| `GET` | `/api/tasks/[id]` | Retrieve a single task by UUID | `200`, `404` |
| `PATCH` | `/api/tasks/[id]` | Partially update task fields or status | `200`, `400`, `404` |
| `DELETE` | `/api/tasks/[id]` | Delete a task by UUID | `200`, `404` |

### Sample Inputs and Outputs

**Create Task (`POST /api/tasks`)**
```json
// Request Body
{
  "title": "Document Next.js learning log",
  "description": "Record AI explanations and verified official docs",
  "priority": "high",
  "category": "Docs",
  "dueDate": "2026-12-22"
}
```
```json
// 201 Created Response
{
  "task": {
    "id": "b7f92b30-...",
    "title": "Document Next.js learning log",
    "description": "Record AI explanations and verified official docs",
    "priority": "high",
    "status": "pending",
    "category": "Docs",
    "dueDate": "2026-12-22",
    "createdAt": "2026-12-14T16:30:00.000Z",
    "updatedAt": "2026-12-14T16:30:00.000Z",
    "completedAt": null
  },
  "message": "Task created successfully."
}
```

**Validation Error (`POST /api/tasks` with short title & invalid priority)**
```json
// 400 Bad Request Response
{
  "error": "Validation failed. Please check the highlighted fields.",
  "details": {
    "title": "Task title must be at least 3 characters long.",
    "priority": "Priority must be one of: low, medium, high."
  }
}
```

---

## Screenshots

### 1. Main Smart Task Manager Dashboard (`/`)
![Smart Task Manager Dashboard](screenshots/01_dashboard_home.png)

### 2. Input Validation Error Feedback
![Validation Error Feedback](screenshots/02_validation_error.png)

### 3. Creating a New Task & Updating Stats
![Task Created Successfully](screenshots/03_task_created.png)

### 4. Completing a Task & Tracking Progress
![Task Completed](screenshots/04_task_completed.png)

### 5. Multi-Page Navigation (`/learn` Guide Page)
![Next.js Guide Page](screenshots/05_learn_guide_page.png)

### 6. Live REST API JSON Response (`/api/tasks`)
![Live API JSON Output](screenshots/06_api_tasks_json.png)

---

## What I Learned & AI Tutor Experience

Using AI as a tutor dramatically sped up understanding Next.js mental models (App Router vs. Vite SPA, Server vs. Client Components, Route Handlers), while verifying every detail against official Next.js 16.5.1 documentation uncovered critical version differences:
- Dynamic Route Handler `params` must be awaited (`await context.params`).
- Next.js 16 `error.tsx` uses `error: unknown` and `retry()` as the primary recovery callback.
- Next.js 16 `cacheComponents: true` replaces `export const dynamic = 'force-static'` and pairs request-time Server Components with `connection()` + `<Suspense>`.

See [LEARNING_LOG.md](LEARNING_LOG.md) for the complete 10-topic walkthrough, problems encountered, and solutions implemented.

---

## Official Documentation References

- Next.js App Router Documentation: https://nextjs.org/docs/app
- Next.js Route Handlers (`route.ts`): `node_modules/next/dist/docs/app/api-reference/file-conventions/route.md` & `node_modules/next/dist/docs/app/getting-started/route-handlers.md`
- Next.js Error Handling (`error.tsx` & `retry()`): `node_modules/next/dist/docs/app/api-reference/file-conventions/error.md` & `node_modules/next/dist/docs/app/getting-started/error-handling.md`
- Next.js Server & Client Components: `node_modules/next/dist/docs/app/getting-started/server-and-client-components.md`
- Next.js Cache Components & `connection()`: `node_modules/next/dist/docs/app/api-reference/config/next-config-js/cacheComponents.md` & `node_modules/next/dist/docs/app/api-reference/functions/connection.md`

---

## Future Improvements

- Migrate persistence from JSON file storage to SQLite or PostgreSQL for multi-user environments.
- Add user authentication and task sharing.
- Add due-date reminders and drag-and-drop status columns.
