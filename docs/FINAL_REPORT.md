# Gelişim Ağı final report

SENG 383 Software Project III, Fall 2026 · Core Stack, Group G1

## Scope and release status

Gelişim Ağı gives parents, linked specialists and children a shared schedule and task list. Parents and linked
specialists also have access to dated observations, documents, weekly task statistics and role-specific AI summaries.
The application runs locally with React, Express, SQLite and JWT authentication. Demo and test records are synthetic.

This report describes the release candidate based on GitHub `main` at `bfff4ca`. The eight modules were merged in PR #8.
The candidate adds browser coverage and fixes the event-time, edit-time and AI issues identified during review.

## Acceptance and verification

| Module | Playwright evidence |
|---|---|
| M1 | An unauthenticated visit redirects to login. Parent, specialist and child accounts land on the appropriate screens. |
| M2 | The parent links and unlinks a registered specialist. After unlinking, a request for the child's events returns HTTP 403. |
| M3 | A linked specialist adds an event, sees it in the selected week and can navigate away and back. |
| M4 | A linked specialist assigns a task, the child completes it and the assigner sees the completed status. |
| M5 | A specialist adds and edits an observation. The edit badge and timestamp appear and the child's API request returns HTTP 403. |
| M6 | A parent uploads, previews and downloads a synthetic PNG. The download matches the original and the child's API request returns HTTP 403. |
| M7 | Completing a seeded task updates total and per-area statistics. Changing weeks updates the counts. |
| M8 | Parent and specialist get different summaries. A citation opens its listed source and the parent can submit feedback. |

| Local check | Result |
|---|---|
| Jest and Supertest | 89 passed, 93.72% branch coverage |
| Vitest and Testing Library | 77 passed, 94.24% branch coverage |
| Playwright Chromium | 8 passed |
| Clean dependency installation and synthetic seed | Passed |
| Frontend production build | Passed |

Local checks ran on Windows with Node.js 25.2.1. The GitHub Actions workflow is configured for Node.js 22.
The browser suite uses a seeded in-memory database and mock AI. Provider adapter tests simulate Gemini and GitHub
Models replies, invalid selections and a timeout. A separate live test with `gemini-3.5-flash-lite` sent synthetic
records through the application API for both roles. Gemini and the application returned HTTP 200 for both requests.
The two summaries differed by role, displayed the AI-generated label and cited only their listed sources from the
selected week. [AI configuration and demo steps](../README.md#ai-setup)

## Changes made during stabilisation

- Event validation enforces actual clock ranges and compares minute- and second-precision times consistently.
- The AI summary is tied to the selected child and week. The provider can select authorised record numbers. The
  application validates those numbers and renders the facts and attributed observations using its own templates.
- External AI requests have a 12-second timeout. Provider errors and invalid replies display an error and allow a retry.
- Edited observations display the saved edit timestamp.

## Handoff

Before publishing `v1.0`, review the changes and confirm the GitHub Actions run on the release commit.
The last tag observed on GitHub was `v0.0`. Weekly meeting records are present for weeks
4 and 5. Other meeting records, Jira board captures and peer review evidence should come from the team.

## AI tool use

OpenAI Codex assisted with code review, implementation, automated tests and drafting this report during stabilisation.
The changes are for team review. Each contributor should be able to explain their part before approving the release.
Add any earlier AI tool use that the team can substantiate.
