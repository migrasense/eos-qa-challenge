# EOS QA Engineering Assessment

---

## 1. Test Strategy

I validated the Job Status Summary feature in layers, starting with the backend API before moving into frontend UI behavior. My goal was to confirm that the API contract matched the specification before relying on frontend rendering, since UI issues are often downstream symptoms of backend problems.

Before writing any automation, I manually explored the UI to get a baseline understanding of how the feature behaved — navigating the job list, interacting with the region dropdown, and observing badge rendering. This exploratory pass informed which behaviors needed automated coverage and helped surface the filter reset issue before any test was written.

I began by validating the `/api/jobs` endpoint, including filtering behavior for `region` and `status`, case-insensitive matching, and combined filter logic using AND conditions as defined in the specification. I then validated `/api/jobs/regions` to ensure it returns unique and sorted region values, followed by `/api/jobs/{job_id}` to verify successful retrieval and correct handling of missing or malformed job IDs.

Once the API behavior was understood, I moved to frontend validation. I verified that the Angular UI correctly renders job summary data, populates the region dropdown, filters the table on selection, and restores all jobs when "All Regions" is chosen. I also inspected component source code directly to check badge behavior against the specification.

**Tooling:**
- `pytest` with FastAPI `TestClient` for automated API validation
- Angular `Jasmine/Karma` for unit testing
- `Playwright` for E2E testing
- Swagger/OpenAPI docs and browser DevTools for exploratory validation

These tools were selected because they align with the existing project stack and provide coverage at different layers of the application.

**Riskiest areas:**
- Filtering behavior — case-insensitive matching and AND logic are explicitly called out in the spec and easy to implement incorrectly
- Error handling — APIs should fail gracefully; unhandled exceptions on common paths are high-severity
- Backend/frontend contract consistency — the UI depends directly on the response shape, so mismatches produce silent data errors
- UI state management — filter reset logic involves store state and is easy to get wrong at the `null` vs empty-string boundary

**Explicitly not tested:**
- Performance and load testing
- Security and authorization
- Deep accessibility auditing
- Cross-browser compatibility beyond Chromium
- Pixel-perfect visual validation

The assessment scope is functional correctness, and time constraints made these lower-priority.

---

## 2. API Tests (Automated)

**Test file:** `backend/tests/tests_jobs_api.py`

**Tool:** `pytest` with FastAPI `TestClient`

### Coverage

| Test | Result |
|------|--------|
| Returns all jobs | PASSED |
| Region filter (case-insensitive) | FAILED |
| Status filter (case-insensitive) | FAILED |
| Combined filters apply AND logic | FAILED |
| Unknown region returns empty list | PASSED |
| Returns sorted unique regions | PASSED |
| Returns valid job by ID | PASSED |
| Invalid job ID returns 404 | FAILED |
| Malformed job ID does not return 500 | FAILED |
| Response shape and field types | PASSED |
| Combined filters — positive match | PASSED |
| Empty string filters do not crash | PASSED |
| Whitespace filter does not crash | PASSED |

**Result: 13 total — 8 passed, 5 failed**

The 5 failing tests correspond to 4 distinct defects documented in Section 5.

---

## 3. UI / E2E Tests (Automated)

**Test file:** `ui/e2e/job-summary.spec.ts`

**Tool:** Playwright (pre-configured in project)

### Coverage

| Test | Result |
|------|--------|
| Displays all jobs on page load | PASSED |
| Populates region dropdown with "All Regions" first | PASSED |
| Filters jobs by selected region and restores all jobs | FAILED |
| Renders status badges with expected colors | FAILED |

**Result: 4 total — 2 passed, 2 failed**

**Note on the badge test failure:** The `renders status badges with expected colors` test fails due to a locator issue — `getByText('Planned').first()` matches the `<th>Days Planned</th>` column header (via substring match) before reaching any status badge row. The header has no CSS class, causing the assertion to fail. The actual badge `<span class="badge badge--planned">` is rendered correctly with the right class. The test should scope its locator to `tbody` to target badge elements only. This is not filed as a product defect but is noted in BUG-006.

The filter restoration failure maps to a confirmed product defect documented in Section 5 (BUG-005).

---

## 4. Unit Tests (Automated)

**Completed spec:** `ui/src/app/job-summary/models/job-summary.data.map.spec.ts`

**Tool:** Jasmine / Karma

### Coverage

| Test | Result |
|------|--------|
| Maps all DTO fields to camelCase correctly | PASSED |
| Executes without throwing | PASSED |

**Result: 2 total — 2 passed, 0 failed**

The second provided stub (`job-summary.store.selectors.spec.ts`) was not completed per the challenge instructions ("pick one"). It is worth noting that the commented-out selectors tests only cover the `selectedRegion === null` case — they would not have caught BUG-005, whose root cause is an empty string `""` being treated differently from `null` in the filter selector. This illustrates how a missing edge case in unit tests allowed the defect to surface at the E2E layer instead.

---

## 5. Bug Reports

### BUG-001 — Region filter is case-sensitive

**Title:** `GET /api/jobs?region=` filter does not match case-insensitively

**Steps to Reproduce:**
1. Call `GET /api/jobs?region=Permian` — returns 2 jobs
2. Call `GET /api/jobs?region=permian` — compare results

**Expected Behavior:** Both calls return the same results. Filtering is case-insensitive per the specification.

**Actual Behavior:** Lowercase `permian` returns an empty array. Only exact-case values match.

**Failing Test:** `test_region_filter_is_case_insensitive`

```
AssertionError: assert [{'job_id': 'job-001', ...}, {'job_id': 'job-004', ...}] == []
```

**Severity:** Medium — filtering is a core advertised feature; any client not using exact casing gets silently empty results with no error.

**Layer:** Backend

---

### BUG-002 — Status filter is case-sensitive

**Title:** `GET /api/jobs?status=` filter does not match case-insensitively

**Steps to Reproduce:**
1. Call `GET /api/jobs?status=Active` — returns 3 jobs
2. Call `GET /api/jobs?status=active` — compare results

**Expected Behavior:** Both calls return the same results. Filtering is case-insensitive per the specification.

**Actual Behavior:** Lowercase `active` returns an empty array.

**Failing Test:** `test_status_filter_is_case_insensitive`

```
AssertionError: assert [{'job_id': 'job-001', ...}, ...] == []
```

**Severity:** Medium — same class of defect as BUG-001, affects the status filter independently.

**Layer:** Backend

---

### BUG-003 — Combined filters do not apply AND logic

**Title:** `GET /api/jobs?region=&status=` ignores the status filter when region is also provided

**Steps to Reproduce:**
1. Call `GET /api/jobs?region=Permian&status=Cancelled`
2. No job in the dataset is both from "Permian" AND has status "Cancelled"

**Expected Behavior:** Returns an empty array — AND logic means both conditions must be satisfied simultaneously.

**Actual Behavior:** Returns 2 Permian jobs. The status filter is effectively ignored when a region filter is also present.

**Failing Test:** `test_combined_filters_apply_and_logic`

```
AssertionError: assert [{'job_id': 'job-001', ...}, {'job_id': 'job-004', ...}] == []
```

**Severity:** High — incorrect filter logic produces misleading data. A user filtering by both region and status receives results that do not match the stated criteria, which could lead to incorrect operational decisions.

**Layer:** Backend

---

### BUG-004 — `GET /api/jobs/{job_id}` returns HTTP 500 instead of HTTP 404 for missing jobs

**Title:** Invalid or non-existent job IDs cause an unhandled server error (500) instead of a not-found response (404)

**Steps to Reproduce:**
1. Call `GET /api/jobs/not-a-real-job`
2. Call `GET /api/jobs/*&^&` (malformed ID)

**Expected Behavior:** Both requests return HTTP 404 — the specification states the endpoint returns 404 if the job is not found.

**Actual Behavior:** The server raises an unhandled `TypeError` and returns HTTP 500.

**Root Cause (observed in source):** `app/routers/jobs.py:32` calls `JobSummaryItem(**job)` without a null check. When no job is found, `job` is `None`, and unpacking `None` raises `TypeError: argument after ** must be a mapping, not NoneType`.

**Failing Tests:** `test_get_job_by_invalid_id_returns_404`, `test_malformed_job_id_does_not_return_500`

```
TypeError: app.models.JobSummaryItem() argument after ** must be a mapping, not NoneType
```

**Severity:** High — a 500 response exposes a server-side exception to the client, violates the API contract, and signals a missing null guard on a code path that any consumer can easily trigger.

**Layer:** Backend

---

### BUG-005 — Selecting "All Regions" does not restore the full job list

**Title:** Region filter cannot be reset — selecting "All Regions" leaves the table empty

**Steps to Reproduce:**
1. Navigate to the app at `http://localhost:4200`
2. Select any region from the dropdown (e.g., "Permian")
3. Confirm the table filters correctly
4. Select "All Regions" from the dropdown

**Expected Behavior:** The full list of all jobs is displayed.

**Actual Behavior:** The table shows no jobs at all.

**Root Cause (observed in source):**
- The "All Regions" option has `value=""` (empty string) in the template
- `onRegionChange` dispatches `SetRegionFilter("")` to the store
- The `filteredItems` selector only returns all items when `selectedRegion === null`; an empty string is not `null`, so the selector filters by `regionName === ""`, matching no jobs

**Failing Test:** `filters jobs by selected region and restores all jobs`

```
Error: expect(locator).toBeVisible() failed
Locator: getByText('Permian Basin Alpha')
Expected: visible — element(s) not found
```

**Severity:** High — the filter reset is completely broken; once any region is selected, the user cannot return to the full list without refreshing the page.

**Layer:** Frontend

---

### BUG-006 — "On Hold" status renders as green badge instead of yellow

**Title:** `On Hold` jobs display a green badge (same as `Active`) instead of the default yellow badge

**Steps to Reproduce:**
1. Navigate to the app at `http://localhost:4200`
2. Locate "Eagle Ford Zeta" (job-006), which has status "On Hold"
3. Observe the badge color

**Expected Behavior:** Per the specification, any status not explicitly listed (`Active`, `Planned`, `Complete`) should render as yellow.

**Actual Behavior:** "On Hold" renders as green — the same color as "Active".

**Root Cause (observed in source):** `status-badge.pipe.ts` explicitly groups `'On Hold'` with `'Active'` in the same switch case, returning `'badge badge--active'` (green) instead of falling through to the `default` case (`badge--default`, yellow).

```ts
case 'Active':
case 'On Hold':           // grouped with Active — renders green instead of yellow
  return 'badge badge--active';
```

**Discovery method:** This defect was not caught by any automated test. It was identified through direct source code inspection assisted by Claude (Anthropic). This highlights the value of combining automated testing with code review — the test suite validated behavior at the rendered output level, but the spec violation in the pipe logic was only visible by reading the source.

**Severity:** Low — visual defect only; does not affect data correctness, but violates the spec and could mislead users into treating "On Hold" jobs as active.

**Layer:** Frontend

---

## Submission Notes

I prioritized backend validation first because frontend behavior depends on the correctness of the API contract, and early backend defects can mask or confuse frontend issues. Filtering logic and error handling were treated as the highest-risk areas given the spec's explicit guarantees around case-insensitivity and AND logic.

I used Claude (Anthropic) as an assistant during this assessment for two purposes: brainstorming edge cases before writing tests, and reviewing source code to check spec compliance. BUG-006 was specifically identified through AI-assisted code review of `status-badge.pipe.ts`, as no automated test had targeted the `On Hold` mapping. All test code, bug analysis, and written documentation reflect my own judgment — Claude was used as a sounding board and review aid, not as a code generator.

I did not perform deep accessibility, performance, or security testing due to the scope and time constraints of the assessment. Cross-browser testing was limited to Chromium. The E2E badge test locator issue (noted in Section 3) is a test authoring problem and not a product defect — fixing the locator would likely reveal passing behavior for the badge classes that do exist.
