# Gelişim Ağı – AI-Assisted Child Development Platform

SENG 383 – Software Project III, Fall 2026 · Team **Core Stack**

A web platform where a child's parent, specialists and the child share a schedule, tasks and observations. Parents and
linked specialists can generate a weekly summary to support their decisions.

| Part | Technology |
|---|---|
| Frontend | React 18 (Vite) |
| Backend | Node.js + Express |
| Tests | Jest + Supertest (backend), Vitest + Testing Library (frontend), Playwright (browser) |
| CI | GitHub Actions |

SQLite holds the shared schedule, tasks, specialist entries, documents and role-based AI summary.
The seed script fills synthetic demo data. The AI runs in mock mode unless `AI_PROVIDER` is set.

## Current state: M1–M8

`npm run seed` resets `backend/data/app.db`. Every demo account uses the password `Password123!`.

| Role | E-mail |
|---|---|
| Parent | `selin.yildiz@example.com` |
| Child | `deniz.yildiz@example.com` |
| Specialist, linked | `murat.kaya@example.com` |
| Specialist, not linked | `can.demir@example.com` |

## Requirements

* **Node.js 22 or newer** (`node --version`) and npm

## Install and run

From the repository root:

```bash
npm run install:all      # install root, backend and frontend dependencies
npm run seed             # create the SQLite file with synthetic users and children
npm run dev:backend      # terminal 1: backend on http://localhost:3001
npm run dev:frontend     # terminal 2: frontend on http://localhost:5173
```

Open <http://localhost:5173> and sign in with one of the demo accounts above.

## AI setup

**Claude API key is not required.** Local development and all automated tests use the built-in mock by default and
require no API key. For a live demo, this project supports the providers in the assignment.

| Provider | Environment variables for the backend |
|---|---|
| Mock | `AI_PROVIDER=mock` (default) |
| Gemini | `AI_PROVIDER=gemini`, `GEMINI_API_KEY`. Optional `GEMINI_MODEL` override |
| GitHub Models | `AI_PROVIDER=github`, `GITHUB_TOKEN` with Models inference access. Optional `GITHUB_MODEL` override |

Set the variables in the terminal that starts `npm run dev:backend`. Keep credentials out of the repository and use
only seeded synthetic data. If your shell already has the Gemini key set, select Gemini in PowerShell with
`$env:AI_PROVIDER = 'gemini'`, then start the backend.

Generate an AI summary for Deniz in the seeded week as the parent and as a linked specialist. Check that both
summaries have the `AI-generated` label and that each citation leads to a listed record from that week. The model
selects record numbers. The backend validates them and renders an attributed summary from the records. External
requests time out after 12 seconds and malformed replies produce a retryable error.

## Tests

```bash
npm test                 # backend and frontend tests
npm run test:coverage    # the same, with coverage
npx playwright install chromium --only-shell  # once after installing dependencies
npm run test:e2e         # runs all eight browser flows
npm run build            # production build of the frontend
```

Playwright starts the frontend and backend on free local ports, with an in-memory seeded SQLite database and mock AI.
The regular development database remains available for manual testing.

## How we work

* Work is planned and tracked in Jira (project key **CST**).
* Every change goes through a branch and a reviewed pull request; branch names, commit messages and PR titles start with
  the Jira key, e.g. `CST-21 Add walking skeleton`.
* CI (`.github/workflows/ci.yml`) runs backend and frontend coverage, the build and Playwright on every push to
  `main` and on every pull request.

## Documents

* [Software Requirements Specification](docs/SRS.md)
* [Software Design Document](docs/SDD.md)
* [Project Management Plan](docs/PMP.md)
* [Final report](docs/FINAL_REPORT.md)
* [Jira plan](docs/JIRA_PLAN.md)
* [Weekly meeting notes](docs/meetings/)
