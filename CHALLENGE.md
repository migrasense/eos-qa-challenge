# EOS — QA Engineering Assessment

## Overview

The **Job Summary** feature has just been shipped by a developer on your team. It spans two services: a FastAPI backend and an Angular 18 + NGXS frontend.

Your job is to validate it — design tests, write them, run them, and document what you find. Approach it the way you would any newly deployed feature: with curiosity and healthy skepticism. Don't assume correctness; verify it.

You are welcome to use LLMs to assist your work, but please flag your usage in documentation for this challenge.

---

## Setup

### Backend

```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload   # API at http://localhost:8000
```

Interactive API docs: `http://localhost:8000/docs`

### Frontend

```bash
cd ui
npm install
npm start          # dev server at http://localhost:4200
npm test           # Karma unit tests (Jasmine)
npm run test:e2e   # Playwright E2E tests
```

---

## Architecture Notes

The frontend data service (`job-summary.data.service.ts`) is marked **do not modify** — it returns static mock data that mirrors what the backend API would serve. The backend and frontend are each valid, independent test targets; you do not need to wire them together. Test the API directly against `http://localhost:8000`, and test the UI against `http://localhost:4200`.

---

## Feature Specification

### Backend — API

| Endpoint                 | Behavior                                                                                                                               |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------- |
| `GET /api/jobs`          | Returns all jobs. Supports optional `?region=` and `?status=` query parameters. Filters are case-insensitive, combined with AND logic. |
| `GET /api/jobs/regions`  | Returns a sorted list of unique region names.                                                                                          |
| `GET /api/jobs/{job_id}` | Returns a single job by ID. Returns HTTP 404 if not found.                                                                             |

**Response shape** (`JobSummaryItem`):

```json
{
  "job_id": "job-001",
  "pad_name": "Permian Basin Alpha",
  "status_name": "Active",
  "region_name": "Permian",
  "plan_start_date": "2025-03-01",
  "days_planned": 45,
  "percent_complete": 62
}
```

### Frontend — UI

| Behavior               | Specification                                                                                                                             |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Job list on load       | All jobs are displayed on page load.                                                                                                      |
| Region filter dropdown | Populated with unique region names. First option is "All Regions".                                                                        |
| Filtering              | Selecting a region narrows the list to matching jobs. Selecting "All Regions" restores the full list.                                     |
| Status badge           | Each job's status is rendered as a colored badge. Mapping: `Active` → green, `Planned` → blue, `Complete` → grey, anything else → yellow. |
| Displayed columns      | Job Name, Status, Region, Days Planned, % Complete                                                                                        |

---

## What We're Looking For

Your submission should include five things:

### 1. Test Strategy (written, ~half a page)

Before writing any code, write a brief plan covering:

- What you intend to test and in what order
- What tooling you're using and why
- What you consider the riskiest areas of this feature
- What you're explicitly _not_ testing, and why

### 2. API Tests (automated)

Test the three endpoints. Tool choice is yours — pytest, httpx, Postman collections, REST-assured, or anything else you prefer. We'll look at coverage, not framework familiarity.

### 3. UI / E2E Tests (automated)

Playwright is pre-configured in `ui/playwright.config.ts` with the dev server wired up. Your tests should live in `ui/e2e/`. You're not required to use Playwright — if you prefer a different tool, that's a valid choice worth explaining in your strategy doc.

### 4. Unit Tests (automated)

Two spec stubs are provided:

- `ui/src/app/job-summary/models/job-summary.data.map.spec.ts`
- `ui/src/app/job-summary/store/job-summary.store.selectors.spec.ts`

Pick one, uncomment the skeleton, and fill in the expectations. Add additional cases if you see value.

### 5. Bug Reports (written)

For any defects you find, file a short structured report for each:

- **Title** — one clear, actionable sentence
- **Steps to reproduce**
- **Expected behavior** (per the spec above)
- **Actual behavior**
- **Severity** with a brief justification
- **Layer** (backend / frontend / cross-layer)

---

## Submission

Please submit either:

- A ZIP of the project (excluding `node_modules/` and `.venv/`), or
- A link to a Git branch / fork

Include a short note (3–5 sentences) on any tradeoffs or assumptions you made.

---

## Time

We expect this to take roughly two hours. If you run out of time, document what you would have done next — that context is useful to us.
