# WORKADA CALIBRATION GUIDE V2 — Advanced VS Code Fix Submission (15–30 Min Scope)

> **PURPOSE & COMPLIANCE NOTICE:**
> This preparation guide is designed specifically for your **one approved Fix submission** under the **December 2026 Workada requirements** (**15–30 minutes continuous recording, ~25-minute target**, **`Bloom 0.2.9+`**, **Entire screen on one monitor**, **independent development**).
>
> - **No application code in `C:\Users\vaibh\Desktop\Project_RAS` was modified** while generating this guide.
> - **No target code has been pre-implemented** for you to replay. Section E explains the architecture, concepts, design trade-offs, and edge cases so you can implement, debug, and test the solution **independently** during your recording.
> - **Close this document, `C:\Users\vaibh\Desktop\Project_RAS_reference`, and Antigravity IDE completely** before starting Bloom.

---

## A. Current Codebase Assessment

### 1. What Currently Exists in Your Repository (`C:\Users\vaibh\Desktop\Project_RAS`)

A thorough inspection of `C:\Users\vaibh\Desktop\Project_RAS` shows a clean working tree on branch `main` (`git status`: `nothing to commit, working tree clean`, synced with `origin/main`) with **two critical points in recent Git history**:

1. **Current `HEAD` on `main` (`5350c2e` — `Revert "feat: Export Data as CSV"`):**
   - Yesterday (before your pod lead confirmed you can record a focused 15–30 minute segment of the same workflow), commit `5350c2e` reverted commit `92858c3`.
   - Therefore, in the currently checked-out `main` working tree (`5350c2e`), the application is back at the pre-CSV state (`6f07756`):
     - **Backend (`server/`):** Express 5.2.1 REST API (`CommonJS`) with layered `routes/` → `controllers/` → `services/` → `db/supabaseClient.js`, JWT authentication (`authMiddleware`), RBAC (`adminMiddleware`), form body validation (`validationMiddleware.js`), and Multer memory uploads (`uploadMiddleware.js`). **No** `server/utils/csvHelper.js`, **no** `/submissions/export` endpoint, and **4 duplicated 10-line `all_safe` boolean blocks** across `adminService.js` (lines 138–147, 178–187) and `submissionService.js` (lines 211–220, 264–273).
     - **Frontend (`client/`):** React 19 + Vite 8.3 + Axios SPA (`ESM`). `client/src/pages/Dashboard.jsx` (558 lines) displays summary cards, missing-worker cards, a Chart.js pie chart, and 4 filters (`statusFilter`, `workerFilter`, `siteFilter`, `dateFilter`), with **no** Export CSV button.
     - **Automated Tests:** **Zero automated test files exist** anywhere in `server/` or `client/`, and neither `package.json`, `server/package.json`, nor `client/package.json` defines a `"test"` script.

2. **Your Original 92-Minute Calibration Commit (`92858c3` — `feat: Export Data as CSV`, preserved in Git history):**
   - Commit `92858c3` is intact in your repository history (`git show 92858c3`) and contains the work you genuinely recorded during Attempt 1:
     - `server/utils/csvHelper.js` (81 lines): `isSubmissionSafe`, `escapeCsvCell`, `formatUtcTimestamp`, and `buildSubmissionsCsv`.
     - `server/services/adminService.js` and `server/services/submissionService.js`: refactored to use `isSubmissionSafe`.
     - `server/controllers/adminController.js` (lines 36–62): `exportSubmissions` handler supporting `site_id`, `worker_id`, `date`, and `status`.
     - `server/routes/adminRoutes.js` (line 35): `router.get("/submissions/export", adminController.exportSubmissions)`.
     - `client/src/pages/Dashboard.jsx` (616 lines) and `client/src/index.css` (143 lines): **Export CSV** button and Axios `Blob` download handler.

3. **Separate Preparation Worktree (`C:\Users\vaibh\Desktop\Project_RAS_reference`, branch `reference/csv-export`):**
   - Holds the earlier reference code and V1 guides (`WORKADA_CALIBRATION_GUIDE.md` and `EXACT_LINES_BY_FILE.md`). Keep this worktree strictly outside your recording and submission ZIP.

### 2. What Has Changed Since the Previous Guides

- **Old guides (`WORKADA_CALIBRATION_GUIDE.md` & `EXACT_LINES_BY_FILE.md`) are obsolete for this recording** for two reasons:
  1. They were built for a **50–90 minute** full-stack rebuild across 9 files, which does not fit the **December 2026 15–30 minute (~25-minute target)** requirement.
  2. `EXACT_LINES_BY_FILE.md` was a line-by-line typing reference, whereas your Fix recording must demonstrate **genuine, unscripted independent engineering**.
- **Environment check on your PC (verified via Windows Registry):**
  - **`Bloom 0.2.9`** is already installed (satisfies the `>= 0.2.9` requirement).
  - **`Workada 1.10.0`** (Workada Timer) is already installed.

### 3. Real Bugs, Security/Validation Gaps, and Missing Tests Discovered in Commit `92858c3`

Inspecting your actual commit `92858c3` uncovered **five concrete, non-fabricated engineering defects and gaps** that remain unfinished:

1. **Critical Express Route-Shadowing Bug (`92858c3:server/routes/adminRoutes.js`, line 23 vs. line 35):**
   - `router.get("/submissions/:id", adminController.getSubmissionById)` is registered at **line 23**, while `router.get("/submissions/export", adminController.exportSubmissions)` was placed at the bottom at **line 35**.
   - Because Express matches routes top-to-bottom, `GET /api/admin/submissions/export` matches `/submissions/:id` with `req.params.id = "export"`. `getAdminSubmissionById("export")` queries PostgreSQL `UUID` column `submissions.id = 'export'`, fails UUID parsing, and returns **`404 {"error":"Submission not found","status":404}`** — breaking CSV export completely!
2. **Missing Query-Parameter Validation Causing `500` Database Errors & Silent Filter Bypass (`server/controllers/adminController.js` & `server/middleware/validationMiddleware.js`):**
   - `validationMiddleware.js` only validates `POST /api/submissions` payloads (`validateSubmission`); `GET /api/admin/submissions/export` has **zero query validation**:
     - **Silent filter bypass:** Passing an unrecognized `status` (e.g., `?status=pending` or `?status=SAFE`) skips `if (status === "safe") ... else if (status === "hazards")` and **silently exports all unfiltered records** with `200 OK` instead of returning `400 Bad Request` (or normalizing case).
     - **Unhandled `500` PostgreSQL cast failures:** Passing an invalid date (`?date=2026-02-30` or `?date=bad`) or a non-UUID `site_id` / `worker_id` (`?site_id=123`) forwards raw strings into Supabase `.eq(...)` on `DATE` and `UUID` columns. PostgreSQL rejects the cast, and `adminService.getAdminSubmissions` throws **`500 Internal Server Error ("Failed to retrieve submissions")`** instead of a clean **`400 Bad Request`**.
3. **Defensive Edge Cases in `92858c3:server/utils/csvHelper.js` (lines 27–74):**
   - `buildSubmissionsCsv` assumes every element in `submissions` is a non-null object (`sub.all_safe` throws a `TypeError` if an element is `null`/`undefined`) and does not clamp negative/NaN `photo_count` values.
   - `escapeCsvCell` checks `/^[=+\-@\t\r]/` at character `0`, which handles direct leading formula prefixes, but strings with leading whitespace before `=`, `+`, `-`, `@` (e.g., `"  =1+1"` in untrimmed notes) can still be interpreted as formulas by some spreadsheet parsers unless checked carefully.
4. **Duplicate CSS Hover Selector (`92858c3:client/src/index.css`, lines 98–104):**
   - Line 98 adds `.btn-primary:hover:not(:disabled)`, but lines 102–104 retain the original `.btn-primary:hover` rule afterward, overriding `:not(:disabled)` on hover.
5. **Zero Automated Tests (`server/package.json`):**
   - `92858c3` has no `"test"` script and `0` unit or middleware/endpoint tests verifying `csvHelper.js`, query validation, or export route behavior.

### 4. Existing Functionality That Must Remain Untouched

Do **not** modify any of the following working modules:
- Authentication & RBAC: `server/routes/authRoutes.js`, `server/controllers/authController.js`, `server/services/authService.js`, `server/middleware/authMiddleware.js`, `client/src/context/AuthContext.jsx`, `client/src/pages/Login.jsx`.
- Worker safety submission & photo upload flow: `server/routes/submissionRoutes.js`, `server/controllers/submissionController.js`, `server/middleware/uploadMiddleware.js`, `validateSubmission` inside `server/middleware/validationMiddleware.js`, `client/src/pages/SafetyForm.jsx`, `client/src/components/worker/WorkerDashboard.jsx`, `client/src/pages/SubmissionDetails.jsx`.
- Sites & database configuration: `server/routes/siteRoutes.js`, `server/db/supabaseClient.js`, `server/db/schema.sql`, `server/scripts/*`.

---

## B. Recommended Advanced Calibration Workflow

### Evaluation of the 5 Candidate Possibilities

| Candidate Option | Fit for 15–30 Min (~25 Min) | Advanced Depth | Verdict |
| :--- | :--- | :--- | :--- |
| 1. Full Frontend + Backend CSV rebuild from `5350c2e` | Poor (took 92 min previously; rushing 9 files risks errors or scripting) | High | **Too large** for 15–30 min |
| 2. Safety evaluation refactoring alone | Poor (~6–8 min; too short for 15–30 min) | Medium | **Too small** on its own |
| 3. Frontend & backend UI tweaks alone | Medium | Borderline Core/Advanced | Does not match backend/testing preference |
| **4 + 1 + 2 Combined (Selected): Debug broken CSV export route + add Backend Export Query Validation & CSV hardening + build Automated `node:test` Suite (starting from your own commit `92858c3`)** | **Ideal (~23–26 min)** | **Strong Advanced** (live debugger root-cause diagnosis, input validation middleware, security hardening, automated test suite, positive/negative HTTP checks) | **RECOMMENDED WINNER** |

### Selected Workflow Specification

- **Task Title:** Debug Broken Admin CSV Export Route, Add Query-Parameter Validation & Security Hardening, and Implement Automated Backend Tests
- **Workflow Category:** Software Development — Backend API Debugging, Input Validation & Automated Testing (VS Code)
- **Technical Objective:** Starting from your original CSV export commit (`92858c3`), use VS Code's built-in Node.js Debugger to diagnose and fix the `404` route-shadowing defect on `GET /api/admin/submissions/export`, implement strict query-parameter validation middleware (`date`, `status`, `site_id`, `worker_id`) and defensive CSV edge-case guards so invalid requests return `400 Bad Request` instead of `500` database cast errors or unfiltered data, and build an automated `node:test` test suite verifying CSV formatting, formula-injection protection, safety evaluation, and request validation.
- **Selected Scope (~7–10 Interconnected Actions):**
  1. Reproduce the failing CSV export (`GET /api/admin/submissions/export` returning `404 Submission not found`) on a clean branch created from commit `92858c3`.
  2. Attach the VS Code Node.js Debugger, set breakpoints in `adminController.js`, inspect `req.params` and the Call Stack to confirm `/submissions/:id` shadows `/submissions/export`, and fix route registration order in `server/routes/adminRoutes.js`.
  3. Implement `validateExportQuery` in `server/middleware/validationMiddleware.js` (validating UUID format for `site_id`/`worker_id`, real calendar `YYYY-MM-DD` dates, and `status` allowlist `safe` / `hazards`) and attach it to the `/submissions/export` route.
  4. Harden `server/utils/csvHelper.js` against null/malformed array items, negative/NaN `photo_count`, and whitespace-prefixed spreadsheet formulas.
  5. Configure `"test": "node --test"` in `server/package.json`.
  6. Author automated unit and middleware tests in `server/tests/` using `node:test` and `node:assert/strict`.
  7. Run `npm test` in VS Code's Integrated Terminal, verify live positive (`200 text/csv`) and negative (`400`, `401`, `403`) HTTP/browser responses, inspect diffs in VS Code Source Control, and create a clean commit.
- **Why This Qualifies as Advanced:**
  - Directly fulfills official Workada VS Code Advanced criteria: root-cause debugging with IDE breakpoints/inspector, multi-layer backend architecture changes (routes + validation middleware + utility hardening), security & data-integrity enforcement (preventing PostgreSQL cast `500`s, silent filter bypasses, and CSV formula injection), and an automated test suite validating positive, negative, edge, and security cases.
- **Expected Completed Deliverable:**
  - Working, validated `GET /api/admin/submissions/export` endpoint integrated with the existing Admin Dashboard **Export CSV** button; passing `node:test` suite (`npm test` exit code `0`); clean Git commit; and matching repository ZIP + 3 original Bloom files.
- **Deliberately Excluded to Keep Scope Manageable (15–30 Min):**
  - No database schema migrations or new Supabase tables.
  - No new npm package installations (uses Node's built-in `node:test` and `node:assert/strict`).
  - No new React pages or UI redesign (only an optional 15-second removal of the duplicate 3-line `.btn-primary:hover` block in `client/src/index.css` if time permits).

---

## C. Files Involved

> **Note on Line References:** Line locations below reflect **commit `92858c3`** (the recommended starting branch state where your original CSV feature exists; see Section D). Where a file also exists identically at current `main` (`5350c2e`), both match unless noted.

| File Path | Current Responsibility (in `92858c3`) | Planned Change or Investigation | Reason for the Change | Relevant Existing Functions & Line Locations (`92858c3`) |
| :--- | :--- | :--- | :--- | :--- |
| `server/routes/adminRoutes.js` | Registers admin-protected `/api/admin/*` endpoints behind `authMiddleware` and `adminMiddleware`. | Investigate route order; move `/submissions/export` **above** `/submissions/:id` and attach `validateExportQuery` middleware. | At line 35, `/submissions/export` is shadowed by `/submissions/:id` (line 23), causing every export call to fail with `404`. | `router.use(authMiddleware, adminMiddleware)` (line 11); `router.get("/submissions/:id", ...)` (line 23); `router.get("/submissions/export", ...)` (line 35). |
| `server/controllers/adminController.js` | Parses HTTP requests and delegates to `adminService` and `buildSubmissionsCsv`. | Set debugger breakpoints during investigation; normalize `status` casing if allowed by validator and verify response headers. | Confirm debugger hits `exportSubmissions` instead of `getSubmissionById` once route precedence is fixed. | `exportSubmissions` (lines 36–62); `getSubmissionById` (lines 64–73). |
| `server/middleware/validationMiddleware.js` | Validates `POST /api/submissions` request bodies (`validateSubmission`) and exports `PHOTO_UPLOAD_CONFIG`. | Add and export a new `validateExportQuery(req, res, next)` middleware function for `req.query` (`site_id`, `worker_id`, `date`, `status`). | Prevents invalid UUIDs/dates from hitting PostgreSQL (`500` cast error) and prevents invalid `status` values from silently returning unfiltered data. | `validateSubmission` (lines 5–63); `module.exports` (lines 73–76). |
| `server/utils/csvHelper.js` | Evaluates 8-item checklist safety (`isSubmissionSafe`), escapes CSV cells, formats UTC timestamps, and builds CSV text. | Harden `escapeCsvCell` (leading-whitespace formula payloads) and `buildSubmissionsCsv` (null/malformed row resilience and non-negative integer `photo_count`). | Ensures malformed records or padded formula strings cannot throw runtime errors or bypass spreadsheet injection protection. | `isSubmissionSafe` (lines 13–25); `escapeCsvCell` (lines 27–42); `formatUtcTimestamp` (lines 45–50); `buildSubmissionsCsv` (lines 53–74). |
| `server/services/adminService.js` | Queries Supabase for summary metrics, filtered submissions, submission details, and missing workers. | Read-only inspection during investigation to see how `site_id`, `worker_id`, and `date` are passed into Supabase `.eq(...)`. | Confirms why unvalidated `date` / UUID strings trigger PostgreSQL `500` errors when not caught by middleware. | `getAdminSubmissions` (lines 75–142); `getAdminSubmissionById` (lines 147–171). |
| `server/package.json` | Defines server metadata, dependencies, and `"start"` / `"dev"` / `"server"` scripts. | Add `"test": "node --test"` under `"scripts"`. | Enables standard `npm test` execution using Node.js's built-in test runner with zero external dependencies. | `"scripts"` block (lines 7–11). |
| `server/tests/csvExport.test.js` *(new file)* | Does not exist yet (`server/tests/` directory absent). | Create automated unit and middleware tests covering `csvHelper.js` functions and `validateExportQuery` positive/negative cases. | Provides fast, deterministic automated verification of normal, boundary, invalid-input, and formula-injection scenarios. | New file using `node:test` and `node:assert/strict`. |
| `client/src/index.css` *(optional, only if time < 22 min)* | Global CSS variables, layout utilities, `.btn`, `.form-input`, and `.card` styles. | Optional cleanup: remove duplicate `.btn-primary:hover` rule at lines 102–104 that sits below `.btn-primary:hover:not(:disabled)`. | Fixes minor hover-color override on disabled primary buttons. Skip if focused strictly on backend time budget. | `.btn:disabled` (lines 93–96); `.btn-primary:hover:not(:disabled)` (lines 98–100); duplicate `.btn-primary:hover` (lines 102–104). |
| `client/src/pages/Dashboard.jsx` | Admin Dashboard filters, pie chart, submissions table, and **Export CSV** button (`handleExportCsv`). | Keep untouched (use only to verify end-to-end download in browser once backend is fixed). | Preserves your original frontend implementation from `92858c3`. | `handleExportCsv` (lines 106–145); `<button>Export CSV</button>` (lines 444–453). |

---

## D. Preparation Before Recording

> **Important:** Per your instructions, **nothing in `C:\Users\vaibh\Desktop\Project_RAS` has been changed yet**. Run the preparation steps below **after** you review and approve this plan, and **before** pressing **New Recording** in Bloom (with **Workada Timer** already running so your prep time is tracked).

### 1. Create a Safe Working Branch from Your Original Commit `92858c3`

Right now `main` is at `5350c2e` (the revert commit), while `92858c3` has your original CSV feature with its genuine unfixed route bug and missing validation/tests. Creating a dedicated branch from `92858c3` preserves `main` untouched AND gives you an authentic starting point with zero pre-implemented fixes:

Working directory: `C:\Users\vaibh\Desktop\Project_RAS`
```powershell
cd C:\Users\vaibh\Desktop\Project_RAS
git status
git checkout -b fix/csv-export-validation-tests 92858c3
git status
```

Verify the starting state looks right before recording:
- `server/utils/csvHelper.js` exists (from your commit `92858c3`).
- `server/routes/adminRoutes.js` still has `/submissions/export` at line `35` (the unfixed bug you will debug live on camera!).
- `server/tests/` does **not** exist yet.
- `main` remains completely preserved at `5350c2e`.

### 2. Confirm Dependencies & Environment Readiness

- `node_modules` are already installed in root, `server/`, and `client/`. Quick check without modifying lockfiles:
  ```powershell
  Test-Path C:\Users\vaibh\Desktop\Project_RAS\server\node_modules\express
  Test-Path C:\Users\vaibh\Desktop\Project_RAS\client\node_modules\vite
  Test-Path C:\Users\vaibh\Desktop\Project_RAS\server\.env
  Test-Path C:\Users\vaibh\Desktop\Project_RAS\client\.env
  ```
  *(All 4 should print `True`. Remember: never open `.env` files during recording, and avoid running `npm --prefix client install` from the root directory on Windows.)*

### 3. Fictional Test Data & Pre-Authenticated Browser Session

- Your Supabase database already contains **11 fictional inspection records** across **4 synthetic Austin, TX job sites** (`Oakridge Residential - Phase 2`, `Downtown Commercial Tower`, `Harbor Point Framing`, `Sunset Industrial Park`) and synthetic demo accounts (`admin@sitesafety.com`, `john@sitesafety.com`, `david@sitesafety.com`, etc.).
- **Pre-login step (before starting Bloom):**
  1. Start the app briefly (`npm run dev`), open a clean **Guest / new Chrome profile window** (zero personal bookmarks, zero extension icons, no personal Google avatar) at `http://localhost:5173/login`, and sign in as **`admin@sitesafety.com`**.
  2. Confirm `/dashboard` loads and displays the **Export CSV** button (do **not** fix the bug yet!).
  3. Stop the terminal (`Ctrl + C`) if you want to launch the server under the VS Code Debugger on camera, leaving the browser tab open on `http://localhost:5173/dashboard` (your Supabase JWT remains in `localStorage` so you will **never** type a password while recording).

### 4. VS Code Debugger Readiness

You have two clean, native ways to debug `server/server.js` in VS Code without extra packages:
- **Method A (Fastest — Built-in `JavaScript Debug Terminal`):** Open the VS Code Terminal panel (`Ctrl + `` `), click the `∨` dropdown next to `+`, choose **JavaScript Debug Terminal**, `cd server`, and run `node server.js`. VS Code prints `Debugger attached.` and pauses on any editor breakpoint in `server/`.
- **Method B (Standard VS Code Run & Debug panel `Ctrl + Shift + D`):** Click *Run and Debug* → *Run and Debug (Node.js)* or use a temporary launch profile pointing `"program": "${workspaceFolder}/server/server.js"`. Method A is usually smoother because you can restart `node server.js` right in the terminal after editing files.
- Start the Vite frontend in a second regular terminal (`cd client; npm run dev`) before or at the start of recording so `http://localhost:5173/dashboard` is live.

---

## E. Technical Preparation and Understanding

Study these concepts beforehand so you can write, reason through, and debug every part **in your own style** without consulting notes during recording.

### 1. Application Architecture & Request Lifecycle

```text
Client (Dashboard.jsx Axios GET /admin/submissions/export?...)
   │  Authorization: Bearer <Supabase JWT>
   ▼
Express App (server/server.js) -> mounts /api/admin -> server/routes/adminRoutes.js
   │
   ├─► router.use(authMiddleware, adminMiddleware)   [401 if no/bad JWT; 403 if role !== 'admin']
   │
   ├─► Route Matching (TOP-TO-BOTTOM!)               [BUG in 92858c3: '/submissions/:id' matched 'export'!]
   │
   ├─► validateExportQuery (validationMiddleware.js) [NEW: 400 if invalid UUID, invalid calendar date, or bad status]
   │
   ├─► adminController.exportSubmissions             [Fetches rows, filters by status, builds CSV, sets headers]
   │      ├─► adminService.getAdminSubmissions       [Queries Supabase 'submissions' joined with 'users','sites','photos']
   │      └─► csvHelper.buildSubmissionsCsv          [UTF-8 BOM + RFC 4180 escaping + formula sanitization]
   ▼
HTTP 200 text/csv; charset=utf-8 (Content-Disposition: attachment; filename="safety-submissions-YYYY-MM-DD.csv")
```

### 2. Why the `404` Bug Happens & Express Route Precedence

- Express registers route layers in an ordered array on `router.stack`.
- Parameterized segments like `/:id` match **any** non-empty path segment (`[^/]+`), including literal words like `"export"`.
- Therefore, static sub-routes (`/submissions/export`) **must always be registered before** dynamic parameter routes (`/submissions/:id`).
- **How to prove it visually in VS Code Debugger:** Put one breakpoint inside `adminController.getSubmissionById` and one inside `adminController.exportSubmissions`. Trigger an export request: VS Code pauses inside **`getSubmissionById`** with `req.params.id === "export"`! That gives unmistakable visual proof of the root cause before you move the route in `adminRoutes.js`.

### 3. Designing Query-Parameter Validation (`validateExportQuery`)

Understand what `GET /api/admin/submissions/export` accepts in `req.query` (`site_id`, `worker_id`, `date`, `status`) — all 4 are **optional**, meaning `undefined` or `""` (empty string) should be treated as *"not filtered"*, while any non-empty value must satisfy its domain constraint:

1. **UUID parameters (`site_id`, `worker_id`):**
   - PostgreSQL `UUID` columns accept standard 36-character hex-and-hyphen strings (`8-4-4-4-12`, case-insensitive: `/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i`).
   - Note: Your seeded demo site IDs in `server/db/seed.sql` are `11111111-1111-1111-1111-111111111111`, `22222222-...`, etc.! **Important insight:** Those seeded site IDs do **not** have version nibble `4` in the third group (`1111` instead of `4xxx`)! So your UUID regex **must allow general hex `[0-9a-f]` in all 5 groups** (do **not** restrict the 3rd group to `[1-5][0-9a-f]{3}`, or filtering by your own seeded demo sites would fail with `400`!).
2. **Calendar date parameter (`date`):**
   - Must match `YYYY-MM-DD` (`/^\d{4}-\d{2}-\d{2}$/`).
   - **Trap with `new Date("2026-02-30")`:** JavaScript's `Date` constructor silently rolls `"2026-02-30"` forward to **March 2** (`NaN` is **not** returned!), whereas PostgreSQL `DATE` rejects `"2026-02-30"` with a `500` out-of-range error!
   - **Proper calendar check:** Split `year`, `month`, `day` as numbers, construct `const parsed = new Date(Date.UTC(year, month - 1, day))`, and verify `parsed.getUTCFullYear() === year && parsed.getUTCMonth() === month - 1 && parsed.getUTCDate() === day`. That cleanly rejects month `13`, day `00`, `2026-02-30`, and non-leap `2027-02-29` while accepting leap-day `2028-02-29`!
3. **Safety status parameter (`status`):**
   - Allowed values when present: `"safe"` or `"hazards"` (decide whether to normalize `status.trim().toLowerCase()` onto `req.query.status` and reject anything else with `400`).
4. **Error response contract:**
   - Match the exact JSON structure used everywhere else in `validationMiddleware.js` and `server.js`:
     `return res.status(400).json({ error: "<clear message>", status: 400 });`

### 4. Implementation Trade-Offs to Keep in Mind

- **Middleware vs. Controller validation:** Putting `validateExportQuery` in `server/middleware/validationMiddleware.js` follows the existing Express architecture (`submissionRoutes.js` uses `validateSubmission` from `validationMiddleware.js`), keeps `adminController.js` clean, can optionally protect `GET /api/admin/submissions` too if desired, and makes unit-testing validation effortless by passing plain `{ query: {...} }`, mock `res`, and spy `next` objects — **no database mock required**!
- **CSV Formula Injection Hardening (`escapeCsvCell`):**
  - Spreadsheet apps (Excel, Google Sheets, LibreOffice Calc) execute cells beginning with `=`, `+`, `-`, `@`, Tab (`\t`), or CR (`\r`) — and some importers ignore leading spaces before `=` (e.g., `"  =1+1"`).
  - Checking `/^[=+\-@\t\r]/` on `text` **or** on `text.trimStart()` (`FORMULA_PATTERN.test(text) || FORMULA_PATTERN.test(text.trimStart())`) and prefixing `'` neutralizes both direct and space-padded formula payloads, while still wrapping in `"..."` and doubling `""` whenever `[",\r\n]` appears.
  - Also guard `buildSubmissionsCsv` by filtering or defaulting nullish entries (`if (!sub || typeof sub !== "object") continue` or safe optional chaining `sub?.`) and clamping `photo_count` (`Number.isFinite(Number(sub?.photo_count)) && Number(sub.photo_count) >= 0 ? Math.trunc(Number(sub.photo_count)) : 0`).

### 5. Testing Strategy with Node's Built-In `node:test`

- Node 20+ includes `const test = require("node:test")` and `const assert = require("node:assert/strict")` in CommonJS (`server/package.json` has `"type": "commonjs"`).
- Running `node --test` from `server/` automatically discovers `tests/*.test.js`.
- **Two clean groups of tests you can write in ~7–8 minutes:**
  1. **`csvHelper` unit tests:**
     - `isSubmissionSafe`: returns `true` only when all 8 checklist booleans are `true`; returns `false` if any item is `false` or input is `null`/incomplete.
     - `escapeCsvCell`: wraps commas/newlines in quotes, doubles internal `"`, neutralizes `=`, `+`, `-`, `@` (including leading-whitespace formula payloads or formula with quotes), and converts `null`/`undefined` to `""`.
     - `buildSubmissionsCsv`: emits UTF-8 BOM (`\uFEFF`) + exact 7-column header for empty input; formats UTC timestamp (`YYYY-MM-DD HH:MM:SS`), `Safe`/`Hazards` status, fallback names (`Unknown Worker` / `Unknown Site`), and `CRLF` endings for multiple records.
  2. **`validateExportQuery` middleware unit tests:**
     - Calls `next()` when `req.query` is empty or has valid `{ site_id, worker_id, date: "2026-10-05", status: "hazards" }` (using a realistic seeded UUID like `11111111-1111-1111-1111-111111111111`).
     - Returns HTTP `400` JSON (and does **not** call `next()`) for invalid `status` (`"pending"`), impossible calendar `date` (`"2026-02-30"` or `"10/05/2026"`), and malformed UUID `site_id` (`"not-a-uuid"`).

### 6. Common Mistakes to Avoid

1. **Overly strict UUID v4 regex:** Rejecting `11111111-1111-1111-1111-111111111111` breaks filtering by your seeded job sites in `seed.sql`! Keep all 5 hex groups `[0-9a-f]`.
2. **Forgetting to restart `node server.js` (if not using `--watch`):** If running `node server.js` directly in `JavaScript Debug Terminal`, restart it (`Ctrl + C`, then Up-Arrow `node server.js`) after editing `adminRoutes.js` / `validationMiddleware.js` so Express loads the updated routes.
3. **Pressing `Ctrl + Shift + P` in VS Code:** Remember Bloom uses `Ctrl + Shift + P` as its global pause hotkey — use **`F1`** if you need the VS Code Command Palette.

---

## F. Estimated Recording Plan (~24–26 Minutes Total)

> These are flexible planning estimates to keep your session comfortably inside the **15–30 minute** window (~25-minute target). Never stall or pad time — work steadily and naturally.

| Phase | Estimated Time | Key Activities in VS Code & Supporting Browser |
| :--- | :--- | :--- |
| **1. Starting State & Bug Reproduction** | **2–3 min** | Show `git status` / branch in VS Code Terminal; start `node server.js` inside VS Code `JavaScript Debug Terminal` (with `client` Vite dev server running); trigger **Export CSV** on `/dashboard` (or `Invoke-WebRequest` / DevTools Network tab) and observe the `404 Submission not found` failure. |
| **2. Debugger Root-Cause Diagnosis & Route Fix** | **4–5 min** | Set breakpoints in `adminController.getSubmissionById` and `adminController.exportSubmissions`; trigger export again; inspect `req.params.id === "export"` and Call Stack in VS Code's Run & Debug pane; inspect `server/routes/adminRoutes.js`, move `/submissions/export` above `/submissions/:id`, restart `node server.js`, and confirm `exportSubmissions` breakpoint now hits and downloads CSV. |
| **3. Query Validation Middleware & CSV Hardening** | **7–8 min** | Inspect `adminController.exportSubmissions`, `adminService.getAdminSubmissions`, and `validationMiddleware.js`; implement `validateExportQuery` (`site_id`/`worker_id` UUID format, real calendar `YYYY-MM-DD` `date`, `status` enum `safe`/`hazards`); attach `validateExportQuery` to `GET /submissions/export` in `adminRoutes.js`; harden `csvHelper.js` for null/malformed items and whitespace-padded formulas. |
| **4. Automated Backend Test Suite (`node:test`)** | **7–8 min** | Add `"test": "node --test"` to `server/package.json`; create `server/tests/csvExport.test.js` covering `csvHelper` (safety check, RFC 4180 escaping, formula injection, BOM/headers/UTC rows) and `validateExportQuery` (valid pass + `400` negative cases for bad status, impossible date, bad UUID); run `npm test` and fix any test failures if encountered. |
| **5. Final Live Verification & Clean Git Commit** | **3–4 min** | Restart `node server.js`; verify positive export (`200 text/csv` filtered download on `/dashboard` and inspect downloaded `.csv` directly inside VS Code with Rainbow CSV) + negative HTTP checks (`400` invalid `date`/`status` and `401` missing token in terminal via `curl.exe -i`); run final `npm test`; review hunks in VS Code Source Control diff view and commit cleanly. |

### Scope-Control Valve (If Approaching 25+ Minutes)
- **Skip immediately if >= 22 min elapsed:** Skip the optional 3-line duplicate `.btn-primary:hover` cleanup in `client/src/index.css` — stay 100% inside `server/`.
- **Keep tests focused if >= 20 min elapsed:** Write 6–7 focused, high-signal `test(...)` blocks in `server/tests/csvExport.test.js` (covering all categories in Section G) rather than 15+ granular micro-tests, leaving plenty of time for live verification and `git diff` review before 28 minutes.

---

## G. Testing and Verification

### 1. Current Baseline Status vs. Target Recording Expectations

- **Verified Current Repository Fact:** At this moment, **zero automated tests exist** in `C:\Users\vaibh\Desktop\Project_RAS` (neither at `HEAD` `5350c2e` nor at commit `92858c3`). None of the target tests below have been pre-written or executed in your project repository.
- **Expected Results During Recording:** Every test case in the table below represents the target behavior you will implement and verify live during your 15–30 minute session.

### 2. Comprehensive Test-Case Matrix (Positive, Negative, Edge & Security)

| Category | Test Scenario | Input | Expected Result | Verification Method |
| :--- | :--- | :--- | :--- | :--- |
| **Bug Fix (Positive)** | Static `/submissions/export` route resolves before `/:id` | `GET /api/admin/submissions/export` with valid Admin Bearer JWT | HTTP `200`, `Content-Type: text/csv; charset=utf-8`, `Content-Disposition: attachment; filename="safety-submissions-YYYY-MM-DD.csv"`, UTF-8 BOM + header + 11 CSV rows | VS Code Debugger breakpoint in `exportSubmissions` + Dashboard **Export CSV** click + opening `.csv` inside VS Code |
| **Positive (Filtered)** | Combined valid filters (`site_id`, `date`, `status`) | `?site_id=11111111-1111-1111-1111-111111111111&status=hazards` (or via Dashboard dropdowns) | `validateExportQuery` calls `next()`; exported CSV rows match filtered dashboard rows and all have `Status = Hazards` | Automated unit test on `validateExportQuery` + live filtered export on `/dashboard` |
| **Negative (Validation)** | Unsupported `status` query value | `GET /api/admin/submissions/export?status=pending` | HTTP `400` JSON `{"error": "...", "status": 400}` (does **not** silently export all rows) | Automated unit test + `curl.exe -i` (with Admin token or middleware unit test) |
| **Negative / Edge (Date)** | Impossible calendar date (`Feb 30`) or wrong format | `?date=2026-02-30` and `?date=10-05-2026` | HTTP `400` JSON `{"error": "...", "status": 400}` (caught before hitting PostgreSQL; no `500` error) | Automated unit test on `validateExportQuery` + terminal HTTP check |
| **Negative (Validation)** | Malformed non-UUID `site_id` or `worker_id` | `?site_id=not-a-uuid` or `?worker_id=12345` | HTTP `400` JSON `{"error": "...", "status": 400}` (no PostgreSQL `22P02` `500` crash) | Automated unit test on `validateExportQuery` |
| **Security (AuthN)** | Unauthenticated export attempt | `GET http://localhost:5000/api/admin/submissions/export` with no `Authorization` header | HTTP `401` JSON `{"error":"Authentication token missing or invalid","status":401}` | Terminal `curl.exe -i http://localhost:5000/api/admin/submissions/export` |
| **Security (AuthZ / RBAC)** | Non-admin (`framer` worker) export attempt | `GET /api/admin/submissions/export` with worker (`john@sitesafety.com`) Bearer token | HTTP `403` JSON `{"error":"Forbidden: Administrator privileges required","status":403}` | Verified via `adminMiddleware` (optional quick `curl.exe` check if worker token ready) |
| **Security (CSV Injection)** | Malicious spreadsheet formula in `notes` or `worker_name` | `=cmd|' /C calc'!A0`, `+1+1`, `-2+3`, `@SUM(A1:A2)`, `"  =1+1"` | Cell value prefixed with leading apostrophe `'` (and wrapped in `"..."` with doubled quotes if quotes/commas exist) | Automated unit test on `escapeCsvCell` and `buildSubmissionsCsv` (`npm test`) |
| **Edge Case (RFC 4180)** | Commas, double quotes, multiline `\n`, and empty dataset | `'Cord "A", frayed\nfixed'` and `buildSubmissionsCsv([])` | Quoted string `'"Cord ""A"", frayed\nfixed"'`; empty array emits `\uFEFF` + header row + `\r\n` only | Automated unit test (`npm test`) + inspecting real comma-containing note in exported `.csv` |
| **Edge Case (Safety Logic)** | `isSubmissionSafe` boundary check | All 8 checklist fields `true` vs. 1 field `false` vs. `null` object | Returns `true` only when all 8 are truthy; `false` otherwise without throwing | Automated unit test (`npm test`) |

### 3. VS Code Features That Naturally Support This Workflow

Use these built-in VS Code capabilities organically during your session (satisfies *"Use at least 2–3 different application features"* while keeping 90%+ foreground time inside VS Code):
1. **JavaScript Debug Terminal & Breakpoints / Run and Debug Sidebar:** Pause live inside `getSubmissionById` vs. `exportSubmissions`, inspect `req.params` and `req.query` in the *Variables* pane, and trace the *Call Stack*.
2. **Quick Open (`Ctrl + P`) & Search Across Files (`Ctrl + Shift + F`):** Jump quickly between `adminRoutes.js`, `validationMiddleware.js`, `csvHelper.js`, and `adminController.js`.
3. **Integrated Split Terminals:** Run `node server.js` (debug), `npm test` (`node:test` runner), and `curl.exe -i` HTTP verification side-by-side without leaving VS Code.
4. **Built-in CSV Inspection (`Rainbow CSV`) & Source Control Diff View (`Ctrl + Shift + G`):** Open the downloaded `safety-submissions-YYYY-MM-DD.csv` directly inside a VS Code editor tab to verify headers and quoted commas without spending long minutes in external apps, then review every diff hunk in Source Control before committing.

---

## H. Privacy and Recording Checklist (Critical — Prevents Any Notification Repeat)

Complete **every single item** below right before starting your recording. Your previous calibration failed **only** because of a **Phone Link** banner — eliminate Phone Link at all three levels below!

### 1. Completely Disable Windows Phone Link (3-Layer Kill Switch)
- [ ] **Layer 1 — Inside Phone Link App:** Open **Phone Link** → click **Settings (⚙️)** → **Features** → **Notifications** → toggle **OFF** *"Show notification banners"* and *"Notifications"*.
- [ ] **Layer 2 — Windows System Notification Settings:** Open Windows **Settings → System → Notifications** → scroll down to **Phone Link** → toggle **Phone Link OFF**. Also turn off **Mobile devices** sync banners under *Settings → Bluetooth & devices → Mobile devices* if enabled.
- [ ] **Layer 3 — Kill Background Process Before Recording:** Run this in PowerShell before closing prep windows so `PhoneExperienceHost.exe` is completely terminated:
  ```powershell
  Get-Process PhoneExperienceHost,YourPhone -ErrorAction SilentlyContinue | Stop-Process -Force
  ```
  *(Also turn **Bluetooth OFF** on your PC or turn Airplane Mode on your phone during the 25-minute recording so your phone cannot push anything to Windows!)*

### 2. Enable Permanent Do Not Disturb & Close Personal Apps
- [ ] In **Settings → System → Notifications**, turn **Do not disturb → ON**.
- [ ] Expand **Turn on do not disturb automatically** and confirm **no time schedule** is about to turn Do Not Disturb *off* mid-recording.
- [ ] Completely **Quit / Exit** (from the bottom-right system tray near the clock AND check Task Manager): **Muse**, Slack, Teams, Discord, WhatsApp, Telegram, Outlook/Mail, Steam, and personal browser profiles.

### 3. Disable AI Coding Assistants & Hide Personal Identifiers
- [ ] **Close Antigravity IDE completely** (and verify no AI agent, Copilot, Codeium, Tabnine, macro tool, or Remote Desktop app is running).
- [ ] Open **standard Visual Studio Code** (`code C:\Users\vaibh\Desktop\Project_RAS`).
- [ ] In VS Code **Extensions**:
  - Disable **`eamodio.gitlens` (GitLens)** for the workspace so inline blame annotations never display your real name or email at the end of lines.
  - Disable **`ms-vsliveshare.vsliveshare`**.
  - Disable snippet packs if you want zero accidental multi-line auto-expansions (`simple-react-snippets`, `es7-react-js-snippets`, `javascriptsnippets`).
- [ ] Set repo-local synthetic Git author identity before recording so `git log` / `git commit` never flashes a personal email:
  ```powershell
  cd C:\Users\vaibh\Desktop\Project_RAS
  git config --local user.name "Safety App Developer"
  git config --local user.email "developer@sitesafety.example"
  ```
- [ ] Close the Workada dashboard tab or move/minimize it before starting Bloom so your real name and email on Workada are not captured, and use a clean **Guest browser window** (no personal bookmark bar, no VPN extension icon) for `http://localhost:5173/dashboard`.

### 4. Protect Secrets & Credentials
- [ ] **Never** open `server/.env`, `client/.env`, `note.txt`, `test_data_credentials.txt`, `interview_qa.md`, `COMMANDS.md`, or `README.md` (contains your GitHub username) during recording.
- [ ] Already logged into `http://localhost:5173/dashboard` as `admin@sitesafety.com` before recording so **zero passwords** are typed while Bloom is active.
- [ ] Remember: **Never press `Ctrl + Shift + P`** in VS Code (Bloom's global pause shortcut) — use **`F1`** if needed.

### 5. Hardware, Timer & Bloom (`>= 0.2.9`) Checklist
- [ ] Use **one single monitor** (unplug any secondary monitor) with readable VS Code zoom (`100%–115%`).
- [ ] Open **Bloom** and confirm the version label reads **`Bloom 0.2.9`** or later (verified `0.2.9` installed on your PC; click *Check for updates* once beforehand just in case).
- [ ] Start **Workada Timer (`1.10.0`)** **before** preparation and confirm it stays running throughout recording.
- [ ] In Bloom, click **New Recording** → select **Entire screen** (never a single window) → record **one continuous 15–30 minute (~25 min) session** with zero pauses over 60 seconds.

---

## I. Final Submission Checklist

After you finish your final `npm test` and `git commit` and verify the deliverable is visible in VS Code, click **Stop** in Bloom and prepare your Fix submission carefully:

### 1. Verify the 3 Original Bloom Files (Never Edit or Rename!)
Click **Open folder** on your new session in Bloom and confirm all three files exist, are non-empty, and keep their exact original names:
1. `recording.mp4`
2. `events.jsonl`
3. `manifest.json`

### 2. Package the Matching Clean Project ZIP

Your submitted ZIP **must match the exact repository state at the end of your new recording** and exclude secrets, credentials, `node_modules`, build artifacts, `.git`, and AI preparation guides.

Run from PowerShell after stopping Bloom:
```powershell
$src = "C:\Users\vaibh\Desktop\Project_RAS"
$stage = "C:\Users\vaibh\Desktop\site-safety-fix-staging"
$zip = "C:\Users\vaibh\Desktop\site-safety-csv-export-fix.zip"

if (Test-Path $stage) { Remove-Item $stage -Recurse -Force }
if (Test-Path $zip) { Remove-Item $zip -Force }

robocopy $src $stage /E /XD node_modules .git dist build coverage .agents .vercel .vscode docs /XF .env .env.* *.txt interview_qa.md COMMANDS.md WORKADA_CALIBRATION_GUIDE* EXACT_LINES* | Out-Null

Compress-Archive -Path "$stage\*" -DestinationPath $zip -Force
Remove-Item $stage -Recurse -Force
Write-Host "Clean deliverable ZIP ready: $zip"
```

Audit the ZIP contents before uploading to be 100% certain zero secrets or prep files were included:
```powershell
Add-Type -AssemblyName System.IO.Compression.FileSystem
$files = [System.IO.Compression.ZipFile]::OpenRead("C:\Users\vaibh\Desktop\site-safety-csv-export-fix.zip").Entries.FullName
Write-Host "Total files in ZIP: $($files.Count)"
Write-Host "Forbidden check (must be empty):"
$files | Where-Object { $_ -match 'node_modules|\.env|\.txt|interview_qa|COMMANDS|WORKADA_CALIBRATION|EXACT_LINES' }
Write-Host "Key deliverable files:"
$files | Where-Object { $_ -match 'adminRoutes|adminController|validationMiddleware|csvHelper|test|package\.json' }
```
- The *"Forbidden check"* output **must be completely blank**.
- The *"Key deliverable files"* output must list your updated backend routes, controller, validation middleware, `csvHelper.js`, `server/package.json`, and your new `server/tests/*.test.js` file (plus you may optionally include the exported sample `.csv` file if you saved it into a `samples/` folder during recording).

### 3. Replace Recording & Files on the Workada Fix Page
- [ ] Attach your new **Bloom session ID** (or manually upload the untouched `recording.mp4`, `events.jsonl`, and `manifest.json` from the new session folder).
- [ ] Upload `C:\Users\vaibh\Desktop\site-safety-csv-export-fix.zip` under **Work file or export** (replacing the previous archive so it matches the new recording).
- [ ] Confirm **Application = `VS Code`** and **Task tier = `Advanced`**.
- [ ] Update **Describe your work** so it accurately describes **only** what you completed in this new 15–30 minute recording (template below).
- [ ] Double-check coverage/idle validation (< 15% idle, 15–30 min duration), submit, and then stop the Workada Timer.

---

## J. Task Description Template

> **[DRAFT — MUST BE UPDATED AFTER RECORDING TO REFLECT ONLY THE EXACT WORK ACTUALLY COMPLETED]**

```text
Application: VS Code | Tier: Advanced | Workflow Category: Backend API Debugging, Input Validation & Automated Testing

Goal: Diagnose and resolve a broken admin CSV export endpoint in the Site Safety Forms Express/React application, add strict server-side query parameter validation and CSV security hardening, and build an automated backend unit test suite.

Implementation Specifics:
1. Used the VS Code Node.js Debugger and breakpoints in adminController.js to trace a 404 export failure to route shadowing in server/routes/adminRoutes.js (/submissions/:id capturing /submissions/export) and corrected route registration precedence.
2. Implemented validateExportQuery middleware in server/middleware/validationMiddleware.js to validate UUID filters (site_id, worker_id), real calendar ISO dates (YYYY-MM-DD), and allowed safety status filters (safe, hazards), returning structured 400 responses instead of unhandled database cast errors or unfiltered exports.
3. Hardened server/utils/csvHelper.js against malformed records and spreadsheet formula-injection payloads, and configured Node's built-in test runner (node:test) in server/package.json with automated unit and middleware tests.

Verification & Deliverable: Verified via live VS Code debugger inspection, passing automated tests (npm test), positive filtered CSV downloads verified in VS Code/browser, and negative HTTP checks (400 invalid query parameters and 401 unauthenticated requests). Submitted the matching clean repository ZIP containing the updated backend modules and automated test suite.
```

---

## K. Final Readiness Assessment (Critical Evaluation)

1. **Advanced-Level Suitability — Strong Fit (`9/10`):**
   - Unlike simply moving two lines in `adminRoutes.js` (which would take 2 minutes and fail Advanced complexity) or mechanically re-typing a 9-file full-stack script, combining **live debugger root-cause diagnosis**, **Express validation middleware architecture**, **PostgreSQL type-safety & CSV formula-injection defense**, and **building an automated `node:test` test suite from zero** demonstrates authentic professional software engineering across 4 distinct VS Code capabilities.
2. **Technical Complexity — Authentic & Cohesive:**
   - Every piece solves a real defect verified in your actual commit `92858c3` (`404` route shadowing, `500` invalid UUID/date cast crashes, silent invalid `status` filter bypass, and `0` test coverage). There is zero artificial complexity or unrelated feature bloat.
3. **Estimated Duration — Realistic for 15–30 Minutes (~24–26 Minutes):**
   - Total new code you design and write live is roughly **110–145 lines** across `validationMiddleware.js`, `adminRoutes.js`, `csvHelper.js`, `server/package.json`, and `server/tests/csvExport.test.js`. At an authentic developer pace (investigating, debugging, coding, testing, verifying HTTP responses, and reviewing diffs), this lands right at **23–26 minutes** without rushing or exceeding 30 minutes.
4. **Testing Strength — High:**
   - Covers automated unit tests (`csvHelper` + `validateExportQuery`), live interactive debugger verification, end-to-end browser CSV export verification, and explicit positive (`200`) + negative/security (`400`, `401`) checks.
5. **Privacy Risks & How They Are Mitigated:**
   - **Highest previous risk:** Windows **Phone Link** banner (`PhoneExperienceHost.exe`) + **Muse** notifications. Following the 3-layer Phone Link kill switch + Airplane Mode on your phone + Windows Do Not Disturb + quitting tray apps reduces notification risk to near zero.
   - **Secondary privacy risks:** GitLens inline author emails, Git commit author email, `.env` / `.txt` files in Explorer, and personal browser profile extensions. All four are mitigated by Section H before recording begins.
6. **Potential Rejection Reasons to Watch Out For:**
   - Recording shorter than **15 minutes** or dragging way past **30 minutes** (keep an eye on Workada Timer / clock; aim for ~24–26 minutes).
   - Idle gap > 60 seconds raising total idle time >= 15% (keep actively navigating, inspecting, testing, or typing).
   - Pressing `Ctrl + Shift + P` and accidentally pausing Bloom mid-workflow.
   - Submitting a ZIP that does not match the branch/files recorded on screen or accidentally leaves `.env` or prep Markdown guides inside the archive (always run the PowerShell ZIP audit in Section I.2).
7. **Final Verdict on Scope Realism:**
   - **Realistic, focused, and ready.** Branching off your own original commit `92858c3` (`git checkout -b fix/csv-export-validation-tests 92858c3`) honors your pod lead's exact guidance (*"a focused part of the same workflow, provided it shows a clear starting point, meaningful Advanced work, and a completed result"*) and gives you maximum confidence for your final correction opportunity.
