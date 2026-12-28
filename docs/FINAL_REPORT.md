# SENG383 Final Report — Core Stack

**Course:** SENG 383 Software Project III, Fall 2026  
**Team:** Core Stack (Group G1, Section 1)  
**Project:** Gelişim Ağı – AI-Assisted Child Development Platform  
**Repository:** [github.com/cgokdere/core-stack](https://github.com/cgokdere/core-stack)  
**Demo video:** [youtu.be/d-PLuawlX5I](https://youtu.be/d-PLuawlX5I)

| Team member | GitHub | Role |
| --- | --- | --- |
| Ceren Gökdere | cgokdere | Developer |
| Elif İstanbulluoğlu | elif-istanbulluoglu | Developer, project manager |
| Aytuğ Saygı | aytugsaygi | Developer, tester |

## Abstract

Core Stack delivered Gelişim Ağı, a web platform that gives a child's parent, linked specialists and the child one shared weekly schedule, task list and record of observations and documents. All eight planned modules (M1–M8) are implemented, including a role-based AI weekly summary that cites its source records. The release candidate passes 89 backend tests, 77 frontend tests and 8 browser tests, with 93.72% backend and 94.03% frontend branch coverage against a 60% target. The team planned the work in Jira (41 tasks, 14 epics) and merged every change into `main` through a reviewed pull request on GitHub.

## Contents

1. [Introduction](#1-introduction)
2. [Team Organisation and Development Process](#2-team-organisation-and-development-process)
3. [Technology Stack](#3-technology-stack)
4. [System Architecture](#4-system-architecture)
5. [Database Design](#5-database-design)
6. [Functional Requirements](#6-functional-requirements)
7. [Non-Functional Requirements](#7-non-functional-requirements)
8. [Application Screenshots](#8-application-screenshots)
9. [Testing and Branch Coverage](#9-testing-and-branch-coverage)
10. [Conclusion and Lessons Learned](#10-conclusion-and-lessons-learned)

## 1. Introduction

Gelişim Ağı brings the adults around a child onto one platform, so the schedule, tasks and observations are no longer spread across messages and paper notes. Each role sees only what it is allowed to see, and the backend enforces this on every request.

| User | What they do in the system |
| --- | --- |
| Parent | Sees their own children, links and unlinks specialists, adds events, assigns tasks, uploads documents, reads entries, views statistics and the parent version of the AI summary. |
| Specialist (teacher, psychologist, doctor, special education teacher, coach) | Works only with linked children: adds events, assigns tasks, writes and edits own entries, uploads documents, views statistics and the specialist version of the AI summary. |
| Child | Sees their own weekly schedule and tasks and marks their own tasks as done. |

The AI service (Gemini, GitHub Models or a built-in mock) is a supporting system, not a user. The AI summary supports the adults' decisions and never makes them: it does not diagnose, suggest treatment or decide.

**Scope.** The project covers eight modules: M1 login and roles, M2 linking specialists, M3 weekly schedule, M4 tasks, M5 specialist entries, M6 documents, M7 weekly statistics and M8 role-based AI summary. Accounts come from a seed script with synthetic data; there is no self-registration. The application runs locally; there is no deployment configuration.

## 2. Team Organisation and Development Process

The team worked in four Scrum sprints, planned in Jira and implemented on GitHub. All three members worked on both frontend and backend, and every change went through a pull request reviewed by another member.

### 2.1 Planning in Jira

The Jira Scrum project **CST** (`core-stack-seng383.atlassian.net`) holds 14 epics and 41 tasks. Six epics cover the project management plan (PMP-1 … PMP-6) and eight cover the modules (M1 … M8). Each task has one assignee, and the tasks are split 14 / 14 / 13 between the members. GitHub for Jira links the repository, so branches, commits and pull requests appear on their Jira cards.

| Sprint | Weeks | Goal | Ends with |
| --- | --- | --- | --- |
| Sprint 1 | 4–6 (19 Oct – 8 Nov) | Jira and repository, PMP-1 and PMP-2, SRS and SDD, database schema and seed, walking skeleton | `v0.0` |
| Sprint 2 | 7–8 (9 – 22 Nov) | M1–M4 end to end, first end-to-end test, PMP-3 | `v0.1`, mid-term demo |
| Sprint 3 | 9–10 (23 Nov – 6 Dec) | M5–M8, branch coverage ≥ 40%, end-to-end tests for the three critical flows, PMP-4 | `v0.2` |
| Sprint 4 | 11–13 (7 – 27 Dec) | Stabilisation, branch coverage ≥ 60%, one browser test per module, PMP-5, PMP-6, final report | `v1.0` |

| Epic | Owner |
| --- | --- |
| M1 Login and roles, M5 Specialist entries | Aytuğ Saygı |
| M2 Linking specialists | Aytuğ Saygı (API), Elif İstanbulluoğlu (page) |
| M3 Weekly schedule, M6 Documents | Elif İstanbulluoğlu |
| M4 Tasks, M7 Weekly statistics | Ceren Gökdere |
| M8 Role-based AI summary | Ceren Gökdere (service), Elif İstanbulluoğlu (UI) |

### 2.2 GitHub rules

The team agreed on these rules at the start and confirmed them in the weekly meetings:

1. Nobody pushes directly to `main`. Every change starts on its own branch.
2. Branch names, commit messages and pull request titles start with the Jira key, for example `CST-21 Add walking skeleton` on branch `CST-21-walking-skeleton`.
3. Every pull request asks for a review, and another team member must approve it before the merge.
4. GitHub Actions must pass on the pull request: backend tests with coverage, frontend tests with coverage and build, and the Playwright browser tests.
5. A Jira card moves To Do → In Progress → Done, and it is Done only when its work is merged into `main`.

![Team workflow from Jira card to main](img/final/diagram-workflow.png)

A failing CI run or a review that requests changes sends the author back to the branch; only a green, approved pull request reaches `main`.

### 2.3 Merged pull requests

| PR | Merged | Branch | Content |
| --- | --- | --- | --- |
| #10 | 2026-12-20 | `claude/srs-sdd-update-0d5c88` | SRS and SDD updated to the release candidate, new screenshots (CST-27) |
| #9 | 2026-12-19 | `CST-26-playwright-release-fixes` | Playwright browser tests for M1–M8 and stabilisation fixes |
| #8 | 2026-11-15 | `CST-24-m1-login` | Modules M1–M8, one commit per module under its own Jira key |
| #7 | 2026-11-01 | `CST-56-week-05-meeting-notes` | Week 5 meeting notes |
| #6 | 2026-11-01 | `CST-22-srs-sdd-markdown` | SRS and SDD converted from Word to Markdown |
| #5 | 2026-10-25 | `CST-16-work-packages-sprint-plan` | Work packages and sprint plan (PMP-2) |
| #4 | 2026-10-25 | `CST-23-db-schema` | Database schema and seed script |
| #3 | 2026-10-21 | `CST-21-walking-skeleton` | Walking skeleton through all layers, CI on Node 22 |
| #2 | 2026-10-21 | `CST-56-week-04-meeting-notes` | Week 4 meeting notes and template |
| #1 | 2026-10-17 | `CST-15-pmp-1-setup` | PMP-1 project and team section |

The repository carries the release tags `v0.0` (walking skeleton) and `v1.0` (final release). Weekly meeting notes are kept in [`docs/meetings/`](meetings/) with the agenda, decisions and actions with owners and Jira keys.

## 3. Technology Stack

The application is JavaScript end to end: a React single-page app, a Node.js + Express REST API and a single SQLite file, so it runs on any machine with Node.js 22 and needs no separate database server.

| Layer | Technology | Used for |
| --- | --- | --- |
| Frontend | React 18.3, React Router 7, Vite 5.4 | Single-page app, role-based routes, dev server with `/api` proxy |
| Frontend UI | Plain CSS, framer-motion, Geist font | Layout, animations, typography |
| Backend | Node.js ≥ 22, Express 4.21 | REST/JSON API under `/api` |
| Authentication | jsonwebtoken 9, bcryptjs 3 | 8-hour JWT sessions, bcrypt password hashes |
| File upload | multer 2 | Document uploads in memory with a 10 MB limit |
| Database | SQLite via better-sqlite3 | 8 tables, foreign keys on, WAL journal |
| AI | Built-in mock, Google Gemini, GitHub Models | Role-based weekly summary (`AI_PROVIDER`) |
| Backend tests | Jest 29, Supertest 7 | API and service tests with an in-memory database |
| Frontend tests | Vitest 2, Testing Library, jsdom | Component and routing tests |
| Browser tests | Playwright 1.66 (Chromium) | One end-to-end flow per module |
| CI | GitHub Actions | Tests, coverage, build and browser tests on every PR |
| Project management | Jira Cloud (Scrum), GitHub | Sprints, tasks, pull requests, reviews |

The source code is about 3,550 lines of application code and about 2,600 lines of tests (backend, frontend and Playwright). The user interface is in Turkish; the code, documents and commit messages are in English.

## 4. System Architecture

Gelişim Ağı is a three-tier web application: a React single-page app calls a REST/JSON API served by Node.js + Express, which stores data in one SQLite file and uploaded files in a folder on disk. In development the Vite dev server proxies `/api` to the backend on port 3001.

![System architecture: three tiers and the optional AI provider](img/final/diagram-architecture.png)

Access control sits in the middle of the backend. `authenticate` answers 401 to any request without a valid session. `childAccess` runs on every `/api/children/:childId/...` route, finds the caller's relation to the child and answers 403 when there is none or the role is not allowed. It reads the `links` table on every request, so unlinking a specialist removes access at once.

### 4.1 Backend structure

| Part | Files | Responsibility |
| --- | --- | --- |
| App setup | `app.js`, `server.js`, `config.js` | Builds the Express app, mounts routers, turns every error into `{ error }` JSON |
| Middleware | `middleware/auth.js`, `middleware/childAccess.js` | Session check (JWT) and per-child role check |
| Routers | `routes/*.js` (10 routers) | One router per module: auth, children, links, events, tasks, entries, documents, stats, ai-summary, feedback |
| Services | `services/weeks.js`, `stats.js`, `aiService.js`, `aiPrompts.js` | Week ranges, weekly statistics, AI providers and prompts |
| Data access | `db.js`, `mappers.js`, `validate.js` | Schema, row-to-JSON mapping without password hashes, input validation |

### 4.2 Frontend structure

| Part | Files | Responsibility |
| --- | --- | --- |
| Routing and session | `App.jsx`, `auth.jsx` | `RequireRole` routes; parents and specialists go to `/children`, the child to `/my` |
| Pages | `Login`, `ChildrenList`, `ChildWorkspace`, `ChildHome` | One page per screen; the workspace shows tabs filtered by role |
| Components | `Schedule`, `Tasks`, `Entries`, `Documents`, `Stats`, `WeekGlance`, `Links`, `AiSummary` | One component per module tab |
| API client | `lib/api.js`, `lib/useLoad.js` | Adds the Bearer token, turns `{ error }` into an error object, logs out on 401 |

### 4.3 AI summary design

The AI never writes free text that reaches the user. The backend numbers the week's tasks, events and entries `[1] … [n]` and sends them with a role-specific prompt (parent or specialist). The model returns only a JSON array of record numbers. The backend validates the numbers, renders the Turkish summary from its own templates and returns only the cited sources. This prevents invented facts, diagnoses and fake citations. External requests time out after 12 seconds, and an invalid reply returns HTTP 502 with a retryable error. The default mock provider needs no API key, so all tests run offline.

The request path for one summary:

1. The parent or specialist presses "Özet oluştur"; the SPA sends `POST /api/children/:id/ai-summary` with the selected week.
2. `authenticate` and `childAccess` let through only the parent or a linked specialist.
3. The backend reads the week's tasks, events and entries. With no records it returns a fixed "nothing to summarise" message without calling the AI.
4. Otherwise it sends the role prompt and the numbered records to the provider, without e-mail addresses or password hashes.
5. The provider returns a JSON array of record numbers.
6. The backend validates the numbers, renders the summary from its templates and returns `{ label: "AI-generated", summary, sources }`.

## 5. Database Design

The data lives in one SQLite file (`backend/data/app.db`) with 8 tables, all centred on the child. The schema is created by `openDb()` in `backend/src/db.js` with foreign keys switched on and the WAL journal for file databases; tests use an in-memory database with the same schema.

![Entity-relationship diagram of the 8 tables](img/final/diagram-er.png)

| Table | Holds | Key rules |
| --- | --- | --- |
| `users` | Every account: parent, specialist or child | E-mail unique and case-insensitive; role checked by the database; bcrypt hash only |
| `children` | Each child, their parent and their own login | `user_id` unique: one login per child |
| `links` | Which specialist works with which child | Unique (child_id, specialist_id): no double links |
| `events` | Weekly schedule items | Indexed on (child_id, starts_at) |
| `tasks` | Assigned tasks and their status | Status `todo` or `done`; `done_at` set once; indexed on (child_id, due_date) |
| `entries` | Specialist observations | `edited` flag and `edited_at` time; indexed on (child_id, entry_date) |
| `documents` | Metadata of uploaded files | File stored on disk as `<uuid>.<ext>`; indexed on child_id |
| `ai_feedback` | Ratings of AI summaries | Rating `helpful` or `incorrect`, stored with child, user, role and week |

Dates are stored as ISO 8601 text. All child-owned tables use `ON DELETE CASCADE` on `child_id`. Allowed values for area, specialty and document type are checked by the routes against `constants.js`. AI summaries are generated on request and not stored.

**Seed data.** `npm run seed` resets the database with synthetic data only: 8 users (`example.com` addresses), 2 children, 4 specialist links, 6 events, 7 tasks and 5 entries, dated relative to the current week. All demo accounts use the password `Password123!`.

## 6. Functional Requirements

The SRS defines 66 functional requirements across the eight modules; 64 are implemented and the two optional statistics counts (FR-M7-03, FR-M7-04, priority Could) were not built. The full list with IDs is in [`docs/SRS.md`](SRS.md); the table below summarises what each module delivers.

| Module | What the system does | Req. | Built |
| --- | --- | --- | --- |
| M1 Login and roles | Login by e-mail and password, case-insensitive e-mail, one generic error message, 8-hour session that survives reloads, logout, exactly one role per user, role-based screens, 401 / 403 on unauthorised requests, demo account buttons | 11 | 11 |
| M2 Linking specialists | Parent links a registered specialist by e-mail with a specialty, sees and unlinks linked specialists after confirmation; no double links; access only for parent, linked specialist or the child; access revoked at once on unlink | 9 | 9 |
| M3 Weekly schedule | Monday–Sunday week view with today highlighted; parent and specialists add events with title, date, start, optional end and area; validation; previous / next week and "Bu hafta"; read-only schedule for the child | 5 | 5 |
| M4 Tasks | Parent and specialists assign tasks with title, description, area and due date; new tasks are "to do"; only the child marks own tasks done ("Yaptım!") and the time is recorded once; done/total count; "Verdiklerim" filter for specialists | 9 | 9 |
| M5 Specialist entries | Linked specialists write dated observations by area; parent and specialists read them newest first; only the author edits, and an edited entry shows "Düzenlendi" with the edit time; children never see entries | 7 | 7 |
| M6 Documents | Parent and specialists upload PDF, JPEG or PNG up to 10 MB with a document type; type decided from file content; list, preview in a new tab and download under the original name; children never see documents | 8 | 8 |
| M7 Weekly statistics | Tasks due and completed per area with completion rate, total rate for the week, zeros instead of errors for an empty week, weekly overview tiles (rate, open tasks, events, next event) | 6 | 4 |
| M8 Role-based AI summary | On request, a weekly summary written for the parent or for the specialist (grouped by area); numbered citations linked to the source records; "AI-generated" label and a notice that the AI does not decide; no AI call for an empty week; mock mode; 12-second timeout; "helpful" / "incorrect" rating; not available to the child | 11 | 11 |
| **Total** | | **66** | **64** |

### Role permissions

The backend enforces this matrix on every request; the frontend only hides what a role may not use.

| Action | Parent | Linked specialist | Child |
| --- | --- | --- | --- |
| See the child's schedule and tasks | ✓ | ✓ | ✓ (own) |
| Add an event, assign a task | ✓ | ✓ | – |
| Mark a task as done | – | – | ✓ (own) |
| Read specialist entries | ✓ | ✓ | – |
| Write an entry / edit an entry | – | ✓ / own only | – |
| Upload, view and download documents | ✓ | ✓ | – |
| Weekly statistics, AI summary and rating | ✓ | ✓ | – |
| Link and unlink specialists | ✓ | – | – |

### Critical flows

The SRS names three critical flows with Given / When / Then acceptance criteria, and each runs as a Playwright test:

1. **Log in and open the role's home screen** – the parent lands in the only child's workspace, the specialist sees exactly the linked children, the child sees "Merhaba Deniz!", and a wrong password or unknown e-mail give the same error.
2. **Assign a task and complete it as the child** – a linked specialist assigns "10 sayfa oku", the child presses "Yaptım!", and the parent and specialist see "Tamamlandı" and the new completion rate; an unlinked specialist gets 403.
3. **View and rate the weekly AI summary** – parent and specialist get different, labelled summaries with linked citations; an empty week shows "Bu hafta için özetlenecek kayıt bulunamadı." without calling the AI; a rating is stored.

## 7. Non-Functional Requirements

Four of the five non-functional requirements are met and verified by tests or CI; the performance targets are defined but were not measured.

| ID | Category | Requirement | How it is met | Status |
| --- | --- | --- | --- | --- |
| NFR-01 | Security | Passwords stored only as bcrypt hashes. Every endpoint except health and login answers 401 without a valid session and 403 for a child the user may not access (also for a child that does not exist). | bcryptjs hashes; `authenticate` and `childAccess` middleware; a dummy hash comparison for unknown e-mails so both login failures take similar time; 401 and 403 tests in every module's test file | Met |
| NFR-02 | Security / privacy | Only synthetic personal data in the repository, seed and demos. The AI service receives only the selected child's records for the selected week, never e-mail addresses or password hashes. | `example.com` seed data; `aiPrompts.js` builds the prompt from records only; test "sends only the child's records and the role prompt to Gemini"; record text is treated as data and cannot fake a citation | Met |
| NFR-03 | Reliability | Every API error is JSON with an `error` field and a 4xx / 5xx status. CI must pass before a merge. Branch coverage ≥ 40% at v0.2 and ≥ 60% at v1.0; browser tests for each module. | One error handler in `app.js`; CI on every pull request; branch coverage 93.72% (backend) and 94.03% (frontend); 8 Playwright flows | Met |
| NFR-04 | Performance | 95% of non-AI API requests within 500 ms on the seeded data; an AI summary within 2 s in mock mode and 15 s with an external provider. | Indexed queries; 12-second timeout on external AI calls | Not measured |
| NFR-05 | Usability and compatibility | Turkish interface (`<html lang="tr">`), a visible label on every form field, keyboard use (skip link, tabs, buttons). Runs on Node.js 22 or newer without a database server. | Turkish labels and messages; skip link and keyboard-reachable tabs; SQLite file database; CI on Node.js 22, local runs on Node.js 25 and 26 | Met |

Further quality measures in the code:

- **Upload safety.** The file type is decided from its first bytes, not from its name; files are stored under a random UUID name, and downloads send `X-Content-Type-Options: nosniff`.
- **Input validation.** `validate.js` checks real calendar dates, clock ranges (hours 00–23, minutes 00–59), text lengths and allowed values, and every error message names the invalid field.
- **AI safety.** The prompt forbids diagnoses, treatment, medication and decisions; the model only selects record numbers, and the backend renders the text, so no invented facts reach the user.
- **Resilience.** A provider error or timeout returns HTTP 502 with a retryable message, and the other tabs keep working.

## 8. Application Screenshots

The screenshots below come from the running release on 28 December 2026 (Chromium, 1280 px wide, synthetic seed data, AI in mock mode). The week shown is 28 Dec 2026 – 3 Jan 2027. Before the screenshots, the specialist Murat Kaya assigned "10 sayfa oku", the child completed it, and two synthetic documents were uploaded.

### 8.1 Login and roles (M1, M2)

**Login page.** The user signs in with e-mail and password; the demo account buttons fill in the e-mail field (FR-M1-01, FR-M1-11).

![Login page with demo account buttons](img/final/login.png)

**Specialist's children list.** A specialist sees only the children linked to them and opens a child's workspace from here (FR-M2-05).

![Specialist's list of linked children](img/final/specialist-children.png)

### 8.2 Parent workspace (M3, M7)

**Weekly schedule.** The parent's workspace opens on the child's week: overview tiles (completion rate, open tasks, events and the next event), the module tabs, a Monday–Sunday view with today highlighted, and the add-event form (FR-M3-01, FR-M3-02, FR-M7-06).

![Parent workspace with weekly schedule and overview tiles](img/final/parent-schedule.png)

### 8.3 Assigning and completing a task (M4)

**Specialist's task list.** Murat Kaya has assigned "10 sayfa oku"; the task shows "Bekliyor", the assigner and the area, and the toast "Görev verildi" confirms it. "Tümü / Verdiklerim" filters the list (FR-M4-01, FR-M4-07 – FR-M4-09).

![Specialist's task list after assigning a task](img/final/specialist-tasks.png)

**Child's home page.** The child sees only their own tasks and a read-only schedule. After pressing "Yaptım!" the task is "Tamamlandı" and the count goes to 4/7 (FR-M3-05, FR-M4-04, FR-M4-05).

![Child's home page after completing a task](img/final/child-home.png)

### 8.4 Entries, documents and statistics (M5, M6, M7)

**Specialist entries, author's view.** Elif Arslan sees "Düzenle" only on the entries Elif Arslan wrote; entries are listed newest first with author and specialty (FR-M5-03 – FR-M5-06).

![Specialist entries seen by the author](img/final/entries-specialist.png)

**Documents.** Uploaded documents with type, uploader, date and size, the "Görüntüle" and "İndir" actions, and the upload form that accepts PDF, JPG or PNG up to 10 MB (FR-M6-01 – FR-M6-06).

![Documents tab with upload form](img/final/documents.png)

**Weekly statistics.** The total completion rate as a ring and one bar per area with done / total (FR-M7-01, FR-M7-02).

![Weekly statistics by area](img/final/stats.png)

### 8.5 AI summary (M8)

**Parent version.** Plain-language summary with the "AI-generated" badge, the notice that the AI does not decide, numbered citations linked to "Dayanak kayıtlar", and the stored "Faydalı" rating (FR-M8-01, FR-M8-03, FR-M8-04, FR-M8-08, FR-M8-09).

![AI summary, parent version](img/final/ai-summary-parent.png)

**Specialist version.** The same week for the psychologist Elif Arslan, grouped by area (Akademik, Sosyal-duygusal, Sağlık, Spor) with the open tasks per area (FR-M8-02).

![AI summary, specialist version grouped by area](img/final/ai-summary-specialist.png)

### 8.6 Linking specialists (M2)

**Linked specialists.** Only the parent sees this tab: linked specialists with specialty, e-mail and link date, the unlink action with confirmation and the link form (FR-M2-01, FR-M2-03, FR-M2-04).

![Linked specialists tab](img/final/links.png)

## 9. Testing and Branch Coverage

All 174 automated tests pass, and branch coverage is 93.72% on the backend and 94.03% on the frontend, well above the 60% target for v1.0. The results below come from a local run on 28 December 2026 (macOS, Node.js 26); the same suites run in GitHub Actions on Node.js 22 for every pull request.

### 9.1 Test levels

| Level | Tool | Tests | Result | What it checks |
| --- | --- | --- | --- | --- |
| Backend API and services | Jest 29 + Supertest 7 | 89 in 11 suites | 89 passed | Every endpoint with valid and invalid input, 401 / 403 rules for every role, AI providers with simulated replies and timeouts |
| Frontend components | Vitest 2 + Testing Library + jsdom | 77 in 10 files | 77 passed | Routing by role, forms and validation messages, role-based buttons, API client, date helpers |
| Browser end to end | Playwright 1.66, Chromium | 8 | 8 passed | One full user flow per module M1–M8 through the real UI and API |
| Build | Vite | – | Passed | Production build of the frontend |

### 9.2 Coverage

| Part | Statements | Branches | Functions | Lines |
| --- | --- | --- | --- | --- |
| Backend (`backend/src`, Jest) | 99.00% (598/604) | **93.72% (254/271)** | 99.10% (111/112) | 99.27% (545/549) |
| Frontend (`frontend`, Vitest v8) | 95.14% | **94.03%** | 86.70% | 95.14% |

| Milestone | Branch coverage target | Measured |
| --- | --- | --- |
| v0.2 (Week 10) | ≥ 40% | 94.2% backend, 94.2% frontend (2026-11-15) |
| v1.0 (Week 12) | ≥ 60% | 93.72% backend, 94.03% frontend (2026-12-28) |

In the backend, the middleware (`auth.js`, `childAccess.js`), the statistics and week services, the database layer and the mappers reach 100% branch coverage. The lowest backend file is `app.js` at 64% branches, where the uncovered branches are the fallback for unexpected 500 errors. In the frontend, all module components are between 96% and 100% branches; `main.jsx` and the e2e server helper are not unit-tested because they only start the app.

**Backend coverage report** (Istanbul HTML report from `npm run test:coverage`, 28 Dec 2026):

![Backend coverage report](img/final/coverage-backend.png)

**Frontend coverage report** (Vitest v8 HTML report):

![Frontend coverage report](img/final/coverage-frontend.png)

### 9.3 Browser test results

| Test | Module | Time |
| --- | --- | --- |
| Signs in and routes each account to its own screens | M1 | 2.1 s |
| Links a specialist and removes access after confirmation | M2 | 3.1 s |
| Shows a new event in its scheduled week | M3 | 2.7 s |
| Shows the assigner when the child completes a task | M4 | 6.1 s |
| Records an edit and keeps specialist observations from the child | M5 | 3.3 s |
| Uploads, previews and downloads an image with the document access rules | M6 | 2.0 s |
| Reports completion in total and by area for the selected week | M7 | 2.4 s |
| Generates labelled summaries by role, cites records and saves feedback | M8 | 5.9 s |

All 8 passed in 28.5 s on one worker.

### 9.4 Continuous integration

The workflow [`.github/workflows/ci.yml`](../.github/workflows/ci.yml) runs on every push to `main` and every pull request, in three parallel jobs on Ubuntu with Node.js 22:

```yaml
jobs:
  backend:   # Jest + Supertest
    steps: [checkout, setup-node 22, npm ci, npm run test:coverage]
  frontend:  # Vitest + build
    steps: [checkout, setup-node 22, npm ci, npm run test:coverage, npm run build]
  e2e:       # Playwright
    steps: [checkout, setup-node 22, npm run install:all,
            npx playwright install --with-deps chromium, npm run test:e2e]
    # on failure: upload test-results/ as an artifact
```

A pull request is merged only when all three jobs are green and a teammate has approved it.

## 10. Conclusion and Lessons Learned

The team delivered all eight modules of Gelişim Ağı with 64 of 66 functional requirements built, every mandatory requirement met, 174 passing automated tests and over 93% branch coverage on both sides. The release is tagged `v1.0` on `main`.

| Plan item | Planned | Result |
| --- | --- | --- |
| Walking skeleton | Week 5, `v0.0` | Merged in PR #3 (21 Oct), tagged `v0.0` |
| M1–M4 working end to end | Sprint 2 | Done; M5–M8 also finished one sprint early (PR #8, 15 Nov) |
| Branch coverage | ≥ 40% at v0.2, ≥ 60% at v1.0 | 94.2% at mid-term, 93.72% / 94.03% at the end |
| Browser tests | First test in Sprint 2, one per module by v1.0 | All 8 added together in PR #9 (19 Dec) |
| Statistics per area for events and entries | Should | Lowered to Could and not built; a weekly overview was added instead |

**What worked well**

- The Jira key in every branch, commit and pull request title linked each change to its card, so progress could be traced from the board to the code.
- The pull request and review rule kept `main` stable: every merge passed CI, and no one pushed directly to `main`.
- Building the walking skeleton and CI first meant every later module was tested from its first commit.
- Keeping the AI to record selection, with the text rendered by the backend, made the summaries safe and testable without a live model.

**What we would do differently**

- Add the first browser test together with the walking skeleton and make each module's browser test part of its merge criteria; ours came in one batch near the end.
- Measure the performance requirement (NFR-04) with a simple timing test.

**AI tool use.** AI coding assistants (OpenAI Codex and Claude Code) helped with code review, tests, documentation and this report. All changes went through the same pull request and review process as the team's own work.
