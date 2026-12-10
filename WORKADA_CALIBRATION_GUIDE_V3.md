# WORKADA CALIBRATION GUIDE V3 — Focused 20–25 Min Advanced VS Code Fix Workflow

> **COMPLIANCE & PRESERVATION NOTICE:**
> - **Zero application files in `C:\Users\vaibh\Desktop\Project_RAS` were modified** while preparing this V3 guide. Your repository, branches, and commit history remain untouched.
> - **No target code has been pre-implemented** and **no line-by-line typing script is included**. This guide explains the verified technical findings, Express 5 behavior, architecture, and verification plan so you can implement the ~55-line improvement independently in **20–25 minutes** (with a 5-minute buffer under the 30-minute ceiling).
> - **Close this file, `C:\Users\vaibh\Desktop\Project_RAS_reference`, and Antigravity IDE completely** before starting Bloom.

---

## A. Current Repository Assessment

### 1. Verified Git Status and Commit History (`C:\Users\vaibh\Desktop\Project_RAS`)

- **Current branch & working tree:** `main`, synced with `origin/main`, `nothing to commit, working tree clean`.
- **Key commits in history (`git log --oneline`):**
  - `5350c2e` (`HEAD -> main, origin/main`): `Revert "feat: Export Data as CSV"` — reverts `92858c3` back to the pre-CSV state (`6f07756`).
  - `92858c3`: `feat: Export Data as CSV` — your original 92-minute calibration commit containing `server/utils/csvHelper.js` (81 lines), refactored `adminService.js` and `submissionService.js` (`isSubmissionSafe`), `adminController.exportSubmissions` (lines 36–62), `adminRoutes.js` `/submissions/export` (line 35), and the frontend **Export CSV** button in `Dashboard.jsx`.
  - `6f07756`: `chore: format dashboard and submission service and update gitignore` — pre-CSV baseline.
- **Separate prep worktree:** `C:\Users\vaibh\Desktop\Project_RAS_reference` (`reference/csv-export`) holds preparation guides only and must never be recorded or zipped.

### 2. Existing Functionality (in Commit `92858c3`)

- **Frontend (`client/`):** React 19 + Vite 8.3 Admin Dashboard (`Dashboard.jsx`) with status, worker, site, and date filters plus an **Export CSV** button calling `GET /api/admin/submissions/export` with `responseType: "blob"`.
- **Backend (`server/`):** Express `5.2.1` (`CommonJS`) + Supabase PostgreSQL. `adminController.exportSubmissions` queries `adminService.getAdminSubmissions({ site_id, worker_id, date })`, filters in memory by `status` (`"safe"` / `"hazards"`), serializes rows via `csvHelper.buildSubmissionsCsv` (UTF-8 BOM + RFC 4180 quoting + leading `= + - @ \t \r` formula prefixing), and sends `text/csv; charset=utf-8`.

### 3. Forensic Investigation: Why CSV Downloaded in Attempt 1 vs. What Is Actually in Commit `92858c3`

You noted that you successfully downloaded a CSV file during your previous calibration and asked whether the route-shadowing defect in `92858c3` is real. Both facts were verified directly against Git artifacts and live Express `5.2.1` execution:

1. **Confirmed Finding #1 — The defect genuinely exists inside committed `92858c3`:**
   - In `git show 92858c3:server/routes/adminRoutes.js`, `router.get("/submissions/:id", adminController.getSubmissionById)` is on **line 23**, and `router.get("/submissions/export", adminController.exportSubmissions)` is on **line 35**.
   - Running Express `5.2.1` against that exact route table confirmed empirically that `GET /api/admin/submissions/export` resolves to `/submissions/:id` with `req.params.id === "export"`. `getAdminSubmissionById("export")` queries PostgreSQL `UUID` column `id = 'export'` and returns `404 {"error":"Submission not found","status":404}` (which causes Axios in `Dashboard.jsx` to enter `catch` instead of downloading a CSV).
2. **Confirmed Finding #2 — Why your download succeeded during Attempt 1:**
   - Before `Project_RAS` was reverted on Dec 9, `git status` and `git diff` on your working directory showed **one uncommitted local modification on top of `92858c3`**: `M server/routes/adminRoutes.js`, where `/submissions/export` had been moved from line 35 up to line 22 (above `/submissions/:id`).
   - In short: you committed `92858c3` with `/submissions/export` at the bottom of `adminRoutes.js`, then moved the route above `/:id` in your working tree to make the live browser download work, **and never staged/committed that 3-line fix into `92858c3`**.
3. **Additional Confirmed Gaps in `92858c3`:**
   - **Zero query validation on `GET /api/admin/submissions/export`:**
     - Unsupported `status` values (e.g. `?status=pending` or `?status=SAFE`) bypass both `if (status === "safe")` and `else if (status === "hazards")` and **silently export all unfiltered records** with `200 OK`.
     - Invalid calendar dates (`?date=2026-02-30` or `?date=abc`), non-UUID `site_id`/`worker_id` values (`?site_id=123`), or duplicate query parameters (`?site_id=a&site_id=b`, which Express 5 parses into an `Array`) pass raw invalid values into Supabase `.eq(...)`, triggering PostgreSQL cast errors (`22007` / `22008` / `22P02`) and returning **`500 Internal Server Error`** instead of **`400 Bad Request`**.
   - **Zero automated tests:** `server/package.json` has no `"test"` script and `server/tests/` does not exist (`0` tests anywhere in the repo).

### 4. What Changed Since V2

- **Scope cut by ~55% (from ~110–145 lines / 5–6 files down to ~52–58 lines / 4 files):** Removed all frontend edits, CSS tweaks, `csvHelper.js` refactoring, null-row/photo-count rewrites, and GitHub push steps so you have a comfortable **20–25 minute** execution window plus a **5-minute buffer**.
- **Express `5.2.1` `req.query` getter compatibility verified empirically:** Confirmed directly against `server/node_modules/express` (`5.2.1`) that `req.query` is a getter with **no setter** (`hasGetter: true, hasSetter: false`), returns a **new object on every access** (`req.query === req.query` is `false`!), throws `TypeError` on `req.query = ...`, and **discards mutations** like `req.query.status = "safe"` on the very next read! V3 uses a pure read-only validation design with zero `req.query` mutation.
- **Path & repository PII audit added:** Identified `C:\Users\vaibh\...` in terminal prompts, `vaibhav-24hr` in `README.md`, Vercel IDs in `client/.vercel/project.json`, and hardcoded demo passwords in scripts/notes, with concrete mitigations in Sections D, H, and I.

### 5. Recommended Starting State

Create a clean working branch directly from your authentic commit `92858c3` inside a **neutral directory path that does not contain your personal first name** (for example `C:\work\site-safety-forms` — see Section D.1). Because `92858c3` is your exact committed history, **zero artificial bugs are introduced**: the uncommitted route-order bug in `92858c3`, the missing Express 5 query validation, and the missing tests are all 100% genuine.

---

## B. Final Recommended Advanced Workflow

- **Task Title:** Fix Admin CSV Export Route Precedence, Add Express 5 Query Validation Middleware, and Add Automated `node:test` Tests
- **Workflow Category:** Software Development — Backend API Debugging, Input Validation & Automated Testing (VS Code)
- **Technical Objective:** Reproduce and diagnose the `404` route-shadowing failure on `GET /api/admin/submissions/export` from commit `92858c3` using the VS Code Node.js Debugger, fix route registration order in `adminRoutes.js`, implement Express-5-compatible read-only query validation middleware (`validateExportQuery`) in `validationMiddleware.js` returning consistent `400` responses for invalid parameters, and verify the behavior with focused `node:test` automated unit tests and live positive/negative checks.
- **Required Scope (4 Files, ~52–58 Lines Total):**
  1. Reproduce `GET /api/admin/submissions/export` failing with `404`, confirm with a VS Code Debugger breakpoint that `/submissions/:id` intercepts `"export"`, and move `/submissions/export` above `/submissions/:id` in `server/routes/adminRoutes.js`.
  2. Implement `validateExportQuery(req, res, next)` in `server/middleware/validationMiddleware.js` (without mutating `req.query`) to reject non-string/duplicate array parameters, unsupported `status` values, malformed UUIDs (`site_id`, `worker_id`), and invalid/impossible calendar `date` strings (`YYYY-MM-DD`) with HTTP `400`, and wire it into `/submissions/export`.
  3. Add `"test": "node --test"` to `server/package.json`.
  4. Write 4 focused automated tests in `server/tests/csvExport.test.js` using `node:test` and `node:assert/strict`, run `npm test`, and perform live positive (filtered browser CSV download) and negative (`400` invalid query + `401` unauthenticated request) verification.
- **Optional Scope (Only If Ahead of Schedule Under 18 Minutes):**
  - Add 1 extra unit test in `server/tests/csvExport.test.js` verifying `csvHelper.buildSubmissionsCsv` / `escapeCsvCell` formula-injection prefixing and RFC 4180 quoting (`+8` lines), and/or make a local Git commit on your branch.
- **Expected Deliverable:** Working, input-validated `GET /api/admin/submissions/export` API integrated with the existing Admin Dashboard **Export CSV** UI, passing `npm test` suite (`0` failures), matching sanitized repository `.zip`, and the 3 untouched Bloom files.
- **Why It Is a Strong Advanced Candidate:**
  - Demonstrates root-cause debugging with VS Code's debugger, Express 5 middleware architecture awareness (handling read-only `req.query` getters, duplicate query arrays, PostgreSQL UUID/DATE boundary validation before DB execution), automated test creation from scratch using Node's native test runner, and multi-layered positive/negative verification.

---

## C. Files and Code Scope (~52–58 Lines Across 4 Files)

Line locations below reference **commit `92858c3`** (your starting branch state).

| File Path | Existing Responsibility | Planned Changes | Reason for the Changes | Relevant Functions & Line Locations (`92858c3`) | Est. New / Modified Lines |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `server/routes/adminRoutes.js` | Mounts admin-only `/api/admin/*` endpoints behind `authMiddleware` and `adminMiddleware`. | Import `validateExportQuery`; move `router.get("/submissions/export", ...)` from line 35 to line 22 (above `/submissions/:id`) and attach `validateExportQuery`. | Fixes `:id` capturing `"export"` (`404`) and enforces query validation before `adminController.exportSubmissions` runs. | `router.use(authMiddleware, adminMiddleware)` (line 11); `router.get("/submissions/:id", ...)` (line 23); `router.get("/submissions/export", ...)` (line 35). | **~4 lines** (modified/moved) |
| `server/middleware/validationMiddleware.js` | Validates `POST /api/submissions` request body (`validateSubmission`) and exports `PHOTO_UPLOAD_CONFIG`. | Add `isValidIsoDate` helper + `validateExportQuery(req, res, next)` middleware (read-only check on `req.query`) and export `validateExportQuery` in `module.exports`. | Prevents silent `status` filter bypass (`200` unfiltered) and unhandled PostgreSQL UUID/DATE cast errors (`500`) without mutating Express 5's `req.query` getter. | `validateSubmission` (lines 5–63); `module.exports` (lines 73–76). | **~25–27 lines** |
| `server/package.json` | Declares backend dependencies and `"start"`, `"dev"`, `"server"` npm scripts (`CommonJS`). | Add `"test": "node --test"` to `"scripts"`. | Enables standard `npm test` execution using Node's built-in test runner (`0` external packages). | `"scripts"` block (lines 7–11). | **~2 lines** (`1` comma + `1` line) |
| `server/tests/csvExport.test.js` *(new file)* | Does not exist yet (`server/tests/` absent). | Create 4 concise automated tests using `node:test` and `node:assert/strict` covering valid filters, invalid/duplicate `status`, invalid calendar `date`, and malformed UUID `site_id` (+ optional 5th `csvHelper` test). | Provides repeatable automated proof of positive, negative, and boundary validation behavior. | New file testing `validateExportQuery` (and optionally `csvHelper`). | **~24–27 lines** |
| **Total** | — | **4 files touched (`3` existing + `1` new)** | — | — | **~55–60 lines** |

*(Read-only inspection files during debugging: `server/controllers/adminController.js` lines 36–73 and `server/services/adminService.js` lines 75–120 — **0 lines changed**.)*

---

## D. Preparation Before Recording

Complete these preparation steps **before** pressing **New Recording** in Bloom (start **Workada Timer `1.10.0`** first so prep time is tracked). Do **not** write any of the target validation or test code during prep.

### 1. Prepare a Clean, Privacy-Safe Workspace Copy at `C:\work\site-safety-forms`

> **Why this matters for privacy:** Your current folder `C:\Users\vaibh\Desktop\Project_RAS` prints your personal first name (`vaibh`) in **every PowerShell prompt** (`PS C:\Users\vaibh\...>`), every Node test output path, and VS Code hover tooltips. Creating a Git worktree (or clone) at `C:\work\site-safety-forms` removes `vaibh` from all paths **and** leaves `C:\Users\vaibh\Desktop\Project_RAS` 100% untouched!

Run in PowerShell before recording:
```powershell
New-Item -ItemType Directory -Force C:\work | Out-Null
cd C:\Users\vaibh\Desktop\Project_RAS
git worktree add -b fix/csv-export-validation C:\work\site-safety-forms 92858c3

Copy-Item C:\Users\vaibh\Desktop\Project_RAS\server\.env C:\work\site-safety-forms\server\.env
Copy-Item C:\Users\vaibh\Desktop\Project_RAS\client\.env C:\work\site-safety-forms\client\.env

cd C:\work\site-safety-forms
git config --local user.name "Safety App Dev"
git config --local user.email "dev@sitesafety.example"
```

### 2. Install Dependencies in the Clean Copy (Before Recording)

Remember **not** to use `npm --prefix ... install` from the root directory on Windows. Install inside each subfolder before starting Bloom so you waste zero recording minutes waiting on `npm`:
```powershell
cd C:\work\site-safety-forms\server
npm ci
cd C:\work\site-safety-forms\client
npm ci
```

### 3. Sandbox Data, Frontend Server & Pre-Authenticated Browser Session

1. Your Supabase sandbox already holds **11 fictional submissions** across **4 fictional Austin, TX sites** (`Oakridge Residential - Phase 2`, `Downtown Commercial Tower`, `Harbor Point Framing`, `Sunset Industrial Park`) and fictional workers (`David Miller`, `John Doe`, `Sarah Connor`, etc.).
2. Start the frontend Vite server (`cd C:\work\site-safety-forms\client; npm run dev`) and temporarily start the backend (`cd C:\work\site-safety-forms\server; node server.js`) **before** recording just long enough to open a clean **Chrome Guest window** at `http://localhost:5173/login` and sign in as **`admin@sitesafety.com`**.
3. Once `/dashboard` is visible in the Guest browser window, stop `node server.js` (`Ctrl + C`) so you can start `node server.js` cleanly inside VS Code's **JavaScript Debug Terminal** on camera without ever typing a password or opening `.env`.

### 4. VS Code Window & Debugger Readiness

1. Open **`C:\work\site-safety-forms`** in standard **Visual Studio Code** (`code C:\work\site-safety-forms`) and close all other VS Code / Antigravity windows.
2. Open two terminals in VS Code's bottom Terminal panel:
   - **Terminal 1:** Keep `client` running (`PS C:\work\site-safety-forms\client> npm run dev`), or leave it ready to start.
   - **Terminal 2 (`JavaScript Debug Terminal`):** Click `∨` next to `+` → **JavaScript Debug Terminal**, `cd C:\work\site-safety-forms\server`. When you run `node server.js` here during recording, VS Code automatically prints `Debugger attached.` and pauses on editor breakpoints.
3. Collapse `server/.env` and `client/.env` (or keep `README.md` closed) and complete **Section H (Privacy Pre-Flight)** before clicking **New Recording** in Bloom.

---

## E. Technical Understanding (Concepts & Design Trade-Offs for Independent Implementation)

### 1. Express 5.2.1 `req.query` Getter Behavior (Critical Difference from Express 4)

Empirically verified against your installed `express@5.2.1`:
- In Express 5, `req.query` is defined as a **getter without a setter** on the request prototype, and **re-parses the query string into a fresh object on every property read** (`req.query === req.query` evaluates to `false`).
- **Consequence 1:** Writing `req.query = ...` throws `TypeError: Cannot set property query of #<IncomingMessage> which has only a getter`.
- **Consequence 2:** Writing `req.query.status = status.toLowerCase()` mutates a temporary object that is immediately discarded — when `adminController.exportSubmissions` reads `req.query` on the next step, it receives the original unmutated string!
- **Clean Solution:** Keep `validateExportQuery(req, res, next)` **strictly read-only**:
  - Snapshot `const query = req.query || {};` once at the top of `validateExportQuery` so you don't re-parse the URL multiple times.
  - Validate values as-is without mutating `req.query`. Notice `Dashboard.jsx` already sends lowercase `"safe"` and `"hazards"`, and `adminController.exportSubmissions` checks `status === "safe"` and `status === "hazards"`, so accepting only `"safe"` or `"hazards"` (when `status` is provided and non-empty) requires zero mutation!

### 2. Handling Duplicate & Unexpected Query Parameter Types

- When a URL repeats a parameter (`?status=safe&status=hazards` or `?date=2026-10-05&date=2026-10-06`), Express 5 parses `query.status` into an **`Array`** (`["safe", "hazards"]`), not a string.
- If middleware calls `val.trim()` or regex methods assuming `val` is a string, `Array` values either throw `TypeError` (`500`) or coerce via `.toString()` (`"safe,hazards"`).
- **Clean Guard:** First check every present filter key (`site_id`, `worker_id`, `date`, `status`): if `val !== undefined && typeof val !== "string"`, immediately return `res.status(400).json({ error: "...", status: 400 })`. That single check cleanly blocks duplicate query parameters and non-string objects across all four filters!

### 3. Validating Optional UUIDs, Real Calendar Dates, and Status

After confirming a parameter is either `undefined` or a `string`, treat empty strings (`""`) as *"no filter applied"* (matching `if (site_id)` in `adminService.js`), and validate non-empty strings:

1. **`status`:** Must be `"safe"` or `"hazards"`. Any other non-empty string (e.g. `"pending"`, `"all"`, `"SAFE"`) returns `400` so callers never silently receive an unfiltered CSV when they misspelled a filter.
2. **`site_id` and `worker_id` (UUID format):**
   - Validate against `/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i`.
   - **Why all 5 groups must allow `[0-9a-f]`:** Your seeded demo sites in `server/db/seed.sql` use synthetic UUIDs like `11111111-1111-1111-1111-111111111111` (version digit `1`, variant digit `1`), while Supabase Auth user IDs are UUID v4. Allowing `[0-9a-f]` in all 5 groups accepts both seeded site IDs and real v4 user IDs while blocking SQL cast errors like `?site_id=abc`.
3. **`date` (Real `YYYY-MM-DD` calendar date):**
   - Step 1: Match `/^(\d{4})-(\d{2})-(\d{2})$/`.
   - Step 2: Convert `year`, `month`, `day` to `Number`, construct `const d = new Date(Date.UTC(year, month - 1, day))`, and verify `d.getUTCFullYear() === year && d.getUTCMonth() === month - 1 && d.getUTCDate() === day`.
   - **Why both steps matter:** `new Date("2026-02-30")` does **not** return `Invalid Date` in JavaScript — it silently rolls over to `2026-03-02`, whereas PostgreSQL rejects `'2026-02-30'` with a `500` database error. Comparing the UTC year/month/day back against the input catches `2026-02-30` and non-leap `2027-02-29` cleanly in ~6 lines of readable code.

### 4. Safe Debugging Strategy in VS Code (Protecting Tokens!)

- When paused at a breakpoint inside `adminController.getSubmissionById` or `adminController.exportSubmissions`:
  - **DO:** Look at the **Call Stack** panel and add narrow **Watch** expressions (`req.params`, `req.query`) or hover over `submissions.length` / `status`.
  - **DO NOT:** Expand the full `req` object or `req.headers` / `req.rawHeaders` in the *Variables* sidebar, because `req.headers.authorization` contains the live `Bearer <JWT>` string!

### 5. Lightweight Middleware Unit Testing Without Database Mocks

- Because `validateExportQuery(req, res, next)` is pure synchronous Express middleware, you can test it directly in `node:test` with a 5-line helper that creates a fake `res` (`{ statusCode: 200, body: null, status(code) { this.statusCode = code; return this; }, json(payload) { this.body = payload; return this; } }`) and tracks whether `next()` was called (`let nextCalled = false`).
- That tests your real middleware logic in <50 ms with **zero** Supabase mocking, zero network flakiness, and zero external npm packages.

---

## F. Recording Plan (Target: 20–25 Minutes + 5-Minute Buffer = 30 Min Max)

| Activity | Time Budget | Est. Lines | Actions in VS Code & Browser | Required vs. Optional |
| :--- | :--- | :--- | :--- | :--- |
| **1. Starting state & investigation** | **3 min** | `0` | Start `node server.js` in VS Code `JavaScript Debug Terminal`; click **Export CSV** on pre-authenticated `/dashboard` and observe the failure; inspect `adminController.js` and `adminRoutes.js` in VS Code. | **Required** |
| **2. Debugging & issue diagnosis** | **3 min** | `~4` | Set breakpoints in `getSubmissionById` and `exportSubmissions`; click **Export CSV**; confirm `getSubmissionById` pauses with `req.params.id === "export"`; move `/submissions/export` above `/submissions/:id` in `adminRoutes.js`, restart `node server.js`, and confirm `exportSubmissions` now runs. | **Required** |
| **3. Main implementation (Express 5 query validation)** | **7 min** | `~27` | Inspect `adminService.getAdminSubmissions` and `validationMiddleware.js`; implement `validateExportQuery` (single-string check, `status` allowlist, UUID format, `Date.UTC` calendar check returning HTTP `400` JSON); export it and wire `validateExportQuery` into `GET /submissions/export` in `adminRoutes.js`. | **Required** |
| **4. Automated tests (`node:test`)** | **7 min** | `~26` | Add `"test": "node --test"` in `server/package.json`; create `server/tests/csvExport.test.js` with 4 focused tests (valid filters, invalid/duplicate `status`, invalid calendar `date`, invalid UUID `site_id` — plus optional 5th `csvHelper` test if under 18 min); run `npm test` in VS Code Terminal. | **Required** (5th test optional) |
| **5. Final live verification** | **5 min** | `0` | Restart `node server.js`; verify positive filtered CSV download on `/dashboard` and open the `.csv` file in a VS Code tab; verify negative `400` response (via browser/fetch or unauthenticated `401` via `curl.exe -i` without tokens); re-run `npm test` (`0` failures); optionally review `git diff` / commit. | **Required** (`git commit` optional) |
| **Planned Total** | **25 min** | **~55–58 lines** | **4 files touched** | — |
| **Emergency Buffer** | **5 min** | — | Reserved strictly for fixing a real typo, syntax error, or test assertion failure (never use buffer to pad time). | Contingency only |

### Scope-Control Strategy & Minimum Completed Deliverable

- **If at 18 minutes you are still finishing `server/tests/csvExport.test.js`:**
  - Keep strictly to the **4 core validation tests** (skip the optional 5th `csvHelper` test and skip `git commit`). Proceed directly to `npm test` and the 4-minute live verification so you finish cleanly around **23–25 minutes**.
- **If a syntax error or failing assertion occurs during Step 4:**
  - Read the exact file:line reported by `node --test`, fix it calmly on camera (authentic error recovery is scored positively by Workada reviewers!), re-run `npm test`, and complete live verification within the 5-minute buffer before 29 minutes.
- **Minimum Completed Deliverable (Still Strong Advanced):**
  - Fixed `/submissions/export` route precedence + working `validateExportQuery` middleware + `"test": "node --test"` with 3–4 passing unit tests + visible live filtered CSV export and negative error verification.

---

## G. Testing and Verification

### 1. Planned vs. Executed Test Status

- **Executed in `Project_RAS` so far:** **None (`0` automated tests currently exist in your repository).** Nothing below is pre-run or pre-written in your project.
- **Planned for your recording:** You will write and execute the automated tests below via `npm test` inside `server/` and execute the live HTTP/browser checks during Phase 5.

### 2. Essential Automated Test Cases (`server/tests/csvExport.test.js`)

| # | Priority | Test Scenario | Synthetic Input (`req.query`) | Expected Outcome | Layer Tested |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **1** | **Mandatory** | Empty and valid combined export filters pass validation | `{}` and `{ site_id: "11111111-1111-1111-1111-111111111111", date: "2026-10-05", status: "hazards" }` | `next()` is called; response status is not set to `400`. | Mocked middleware unit test (`validateExportQuery`) |
| **2** | **Mandatory** | Unsupported `status` and duplicate array query parameters are rejected | `{ status: "pending" }` and `{ status: ["safe", "hazards"] }` | `next()` is **not** called; `res.status(400)` called with `{ error: ..., status: 400 }`. | Mocked middleware unit test (`validateExportQuery`) |
| **3** | **Mandatory** | Invalid format and impossible calendar dates (`Feb 30`) are rejected | `{ date: "2026-02-30" }` and `{ date: "10/05/2026" }` | `next()` is **not** called; `res.status(400)` called with `{ error: ..., status: 400 }`. | Mocked middleware unit test (`validateExportQuery`) |
| **4** | **Mandatory** | Malformed non-UUID `site_id` / `worker_id` values are rejected | `{ site_id: "site-123" }` and `{ worker_id: "not-a-uuid" }` | `next()` is **not** called; `res.status(400)` called with `{ error: ..., status: 400 }`. | Mocked middleware unit test (`validateExportQuery`) |
| **5** | **Optional** *(if < 18 min)* | CSV serializer formats headers/rows and neutralizes spreadsheet formulas | `buildSubmissionsCsv([{ submission_date: "2026-10-05", created_at: "2026-10-05T20:00:00Z", worker_name: "Alex Doe", site_name: "Site A, North", all_safe: false, notes: "=1+1", photo_count: 1 }])` | Starts with `\uFEFF` + header row; quotes `"Site A, North"`; prefixes `'=1+1`; outputs `Hazards`. | Pure unit test (`server/utils/csvHelper.js`) |

### 3. Essential Live Endpoint & UI Verification (Token-Safe!)

Perform these 3 live checks in Phase 5 **without ever displaying or pasting a JWT Bearer token**:

1. **Positive Live Filtered CSV Export (`200 text/csv`):**
   - On the pre-authenticated Admin Dashboard (`http://localhost:5173/dashboard`), select a filter (e.g. `Hazards Only` or site `Oakridge Residential - Phase 2`) and click **Export CSV**.
   - Open the downloaded `safety-submissions-YYYY-MM-DD.csv` directly in VS Code (`File → Open File` or drag into VS Code) to visibly confirm the header row and matching filtered rows tie out with the dashboard table.
2. **Negative Live Validation Check (`400 Bad Request` — No Token Displayed!):**
   - To prove the live Express server enforces `validateExportQuery` without pasting a Bearer token into a terminal, open the browser console on `http://localhost:5173/dashboard` (do **not** open the Network *Headers* tab!) **or** temporarily test in console:
     `fetch("http://localhost:5000/api/admin/submissions/export?status=invalid", { headers: { Authorization: "Bearer " + JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k => k.endsWith("-auth-token")))).access_token } }).then(async r => console.log(r.status, await r.json()))`
     **Even safer & simpler (zero `localStorage` touch, zero DevTools needed!):** Simply open `http://localhost:5000/api/admin/submissions/export` in a terminal with `curl.exe -i http://localhost:5000/api/admin/submissions/export` to prove live **`401 Unauthorized`** auth rejection on the running HTTP server, while relying on your automated `npm test` suite + quick VS Code Debugger breakpoint inside `validateExportQuery` (triggering a normal Dashboard filter export and watching `validateExportQuery` inspect `req.query` and call `next()`)! That verifies the live middleware chain in the running server with **zero chance** of flashing an `Authorization` token in DevTools!
3. **Unauthenticated Request Rejection (`401 Unauthorized`):**
   - In VS Code Terminal:
     ```powershell
     curl.exe -i "http://localhost:5000/api/admin/submissions/export"
     ```
   - Visibly returns `HTTP/1.1 401 Unauthorized` with `{"error":"Authentication token missing or invalid","status":401}`.

---

## H. Privacy and Recording Checklist (Windows 11 Home Build `26300`)

Your previous 92-minute calibration failed **solely** because a **Phone Link** banner showed your first name and a private reminder. Check off every single box below right before recording:

### 1. Eliminate Phone Link, Muse & Windows 11 Notifications (`10.0.26300`)
- [ ] **Put your physical phone into Airplane Mode** and turn **PC Bluetooth OFF** for the 25-minute recording so your phone cannot transmit messages, calls, or reminders to your PC.
- [ ] **Phone Link App Settings:** Open **Phone Link** → **Settings (⚙️)** → **Features** → **Notifications** → toggle **OFF** *"Show notification banners"*.
- [ ] **Windows 11 Settings (`Settings → System → Notifications`):**
  - Turn **Do not disturb → ON**.
  - Open **Turn on do not disturb automatically** → verify no scheduled rule will turn Do Not Disturb *off*.
  - Scroll down the app list to **Phone Link** → toggle **OFF**.
- [ ] **Windows 11 Mobile Devices (`Settings → Bluetooth & devices → Mobile devices`):** Toggle **Allow this PC to access your mobile devices → OFF** (or open *Manage devices* and pause sync during recording).
- [ ] **Kill Background Processes (`PhoneExperienceHost` & `Muse`):** Right-click **Muse** (and Slack/Discord/Teams/WhatsApp/Outlook) in the system tray near the clock → **Quit / Exit**, then run in PowerShell before closing your prep window:
  ```powershell
  Get-Process PhoneExperienceHost,YourPhone,*Muse* -ErrorAction SilentlyContinue | Stop-Process -Force
  ```

### 2. Eliminate Personal Names in Paths, Prompts, Git & UI
- [ ] **Work inside `C:\work\site-safety-forms`** (not `C:\Users\vaibh\...`) so your first name (`vaibh`) never appears in PowerShell prompts, Node test paths, debugger tooltips, or VS Code's title bar.
- [ ] Verify `git config --local user.name` and `git config --local user.email` inside `C:\work\site-safety-forms` are set to synthetic values (`Safety App Dev` / `dev@sitesafety.example`), and do not run `git log` over older commits authored under your personal GitHub handle.
- [ ] In VS Code Extensions, disable **`eamodio.gitlens` (GitLens)** and **`ms-vsliveshare.vsliveshare`**, and confirm **Antigravity IDE** and all AI assistants/macros are completely closed.
- [ ] Do **not** open `README.md` (contains `vaibhav-24hr`), `COMMANDS.md`, `interview_qa.md`, `docs/*`, `note.txt`, `test_data_credentials.txt`, `server/.env`, or `client/.env` during recording.

### 3. Protect Tokens, Credentials & Browser Privacy
- [ ] Use a **Chrome Guest window** (zero bookmarks, zero extension icons, no personal avatar, no VPN badge) pre-logged into `http://localhost:5173/dashboard` as `admin@sitesafety.com`.
- [ ] Minimize or close the Workada portal tab before starting Bloom so your account name/email on Workada never appears on screen.
- [ ] **Never** open Browser DevTools *Network → Headers* on authenticated requests, **never** expand `req.headers` in the VS Code Debugger *Variables* tree (use narrow *Watch* expressions: `req.params`, `req.query`), and **never** paste JWT tokens into a terminal.

### 4. Bloom (`0.2.9+`) & Hardware Pre-Flight
- [ ] **Single monitor only** (unplug any second display).
- [ ] Confirm **Workada Timer (`1.10.0`)** is running.
- [ ] Confirm **Bloom** shows version **`0.2.9` or later**, choose **Entire screen**, avoid pressing **`Ctrl + Shift + P`** (use **`F1`** in VS Code), and record continuously for **20–25 minutes** (strictly within 15–30 minutes, no pause > 60s).

---

## I. Final Submission Checklist

### 1. Verify Original Bloom Session Files (Do Not Edit or Rename)
Open your new Bloom recording folder and confirm all 3 files belong to the exact same session, are non-empty, and are completely unmodified:
- [ ] `recording.mp4`
- [ ] `events.jsonl`
- [ ] `manifest.json`

### 2. Build & Content-Audit a Sanitized Matching Project ZIP

A content audit of your repository found sensitive or identifying content in several files beyond `.env`:
- **Live secrets:** `server/.env`, `client/.env`
- **Hardcoded demo passwords (`demo1234` / `password123`):** `note.txt`, `test_data_credentials.txt`, `COMMANDS.md`, `docs/05_STEP_BY_STEP_ROADMAP.md`, `server/scripts/seed_full_demo.mjs`, `server/scripts/create_demo_users.mjs`
- **Personal identifiers & deployment IDs:** `README.md` (contains `github.com/vaibhav-24hr/site-safely.git` and live Vercel/Render URLs), `COMMANDS.md`, `docs/08_BRANDING_GUIDELINES.md`, and `client/.vercel/project.json` (`projectId` and `orgId`)

Use this dedicated staging script **after stopping Bloom** to package `C:\work\site-safety-forms` cleanly (preserving application source code, your new automated tests, `package.json` + `package-lock.json` files, `server/db/schema.sql` & `seed.sql`, `.env.example` files, and a sanitized `README.md`, while excluding secrets, `.vercel`, personal notes, hardcoded password scripts, `.git`, and `node_modules`):

```powershell
$src = "C:\work\site-safety-forms"
$stage = "C:\work\site-safety-zip-staging"
$zip = "C:\work\site-safety-csv-export-fix.zip"

if (Test-Path $stage) { Remove-Item $stage -Recurse -Force }
if (Test-Path $zip) { Remove-Item $zip -Force }

robocopy $src $stage /E /XD node_modules .git dist build coverage .agents .vercel .vscode docs scripts /XF .env .env.* *.txt interview_qa.md COMMANDS.md WORKADA_CALIBRATION_GUIDE* EXACT_LINES* | Out-Null

# Sanitize personal GitHub username & live URLs in the staged README.md copy only
if (Test-Path "$stage\README.md") {
  (Get-Content "$stage\README.md" -Raw) `
    -replace 'https://github\.com/vaibhav-24hr/site-safely\.git', 'https://github.com/example-org/site-safety-forms.git' `
    -replace 'https://site-safety-psi\.vercel\.app', 'http://localhost:5173' `
    -replace 'https://site-safely-api\.onrender\.com', 'http://localhost:5000' |
    Set-Content "$stage\README.md" -Encoding UTF8
}

# Content-based security & PII audit across ALL staged files before zipping
Write-Host "=== Content Audit (MUST print zero matches) ==="
Get-ChildItem $stage -Recurse -File | Where-Object { $_.Name -ne 'package-lock.json' } |
  Select-String -Pattern 'vaibh|demo1234|password123|prj_PsKRK|team_nQ004|eyJhbGci'

Compress-Archive -Path "$stage\*" -DestinationPath $zip -Force
Remove-Item $stage -Recurse -Force
Write-Host "Verified clean ZIP created: $zip"
```

Confirm the archive structure before uploading:
```powershell
Add-Type -AssemblyName System.IO.Compression.FileSystem
$entries = [System.IO.Compression.ZipFile]::OpenRead("C:\work\site-safety-csv-export-fix.zip").Entries.FullName
Write-Host "Total entries: $($entries.Count)"
$entries | Where-Object { $_ -match 'adminRoutes|validationMiddleware|csvHelper|csvExport\.test|package\.json|schema\.sql|\.env\.example' }
```

### 3. Mandatory Full-Video Post-Recording Review (Before Clicking Submit!)

Because this is your **final correction opportunity**, watch your `recording.mp4` **from `00:00` to the final second** at `1.5x–2x` speed (checking every window switch at `1x`) before uploading:

- [ ] **Zero personal notifications:** Confirm no Phone Link, Muse, Windows toast, or system popup appears for even 1 frame.
- [ ] **Zero credentials or PII:** Confirm no `.env` secret, no `Bearer` JWT header, no password typing, no personal email, and no `vaibh` path/username appears anywhere.
- [ ] **Continuous & within 15–30 minutes:** Single uninterrupted recording (~20–28 minutes) with no idle pause > 60 seconds (idle < 15%).
- [ ] **VS Code primary app & zero AI:** Confirm 85–90%+ of the video is active work in standard VS Code with zero AI panels, inline completions, or prep guides visible.
- [ ] **Clear arc & verification:** Confirm the initial `404` issue, debugger inspection, route + `validateExportQuery` implementation, `npm test` passing output, and live positive/negative verification are clearly visible, ending on the completed verified deliverable.
- [ ] **Exact match:** Confirm all 3 Bloom files (`recording.mp4`, `events.jsonl`, `manifest.json`) share the same session timestamp/manifest, the staged `.zip` matches the exact code on screen at the end of the video, and your written description matches **only** what you actually completed.

> **What to do if you discover ANY problem during video review:**
> - **Never** trim, blur, re-encode, rename, or edit `recording.mp4`, `events.jsonl`, or `manifest.json` — Bloom's event log checksums and click timestamps are cross-checked against video frames, and altered files cause immediate rejection.
> - Because you have **not** clicked Submit on the Fix page yet, simply fix the environment cause (e.g., notification setting), reset `C:\work\site-safety-forms` cleanly back to commit `92858c3` (`git checkout -- .; Remove-Item -Recurse -Force server/tests -ErrorAction SilentlyContinue`), and record a fresh continuous 20–25 minute Bloom session before submitting.

---

## J. Task Description Template

> **[DRAFT — MUST BE UPDATED AFTER RECORDING TO DESCRIBE ONLY THE WORK YOU ACTUALLY COMPLETED]**

```text
Application: VS Code | Tier: Advanced | Workflow Category: Backend API Debugging, Input Validation & Automated Testing

Goal: Diagnose and resolve a broken admin CSV export endpoint in the Site Safety Forms Express 5 / React application, implement server-side query parameter validation, and add automated backend unit tests.

Implementation Specifics:
1. Investigated a 404 export failure on GET /api/admin/submissions/export using the VS Code Node.js Debugger and breakpoints, traced it to route shadowing by /submissions/:id in server/routes/adminRoutes.js, and corrected the route precedence.
2. Implemented Express-5-compatible read-only query validation middleware (validateExportQuery) in server/middleware/validationMiddleware.js to validate optional UUID filters (site_id, worker_id), calendar ISO dates (YYYY-MM-DD), allowed status values (safe, hazards), and single-string parameter types, returning consistent HTTP 400 responses.
3. Configured Node's built-in test runner (node:test) in server/package.json and authored automated unit tests in server/tests/csvExport.test.js covering valid filters and invalid parameter edge cases.

Verification & Deliverable: Verified through live VS Code debugger inspection, passing automated unit tests (npm test), live filtered CSV export download and file inspection in VS Code, and unauthenticated request rejection (401). Deliverable is the matching sanitized repository ZIP containing the updated backend modules and test suite.
```

---

## K. Critical Readiness Assessment

1. **Advanced-Level Technical Depth — Solid & Defensible:**
   - Moving one route line alone would be trivial (Core), and adding basic tests alone could appear light. Combining **live VS Code Debugger root-cause diagnosis**, **Express 5 read-only getter & duplicate-query-array validation middleware protecting PostgreSQL UUID/DATE boundaries**, **native `node:test` test suite setup**, and **positive + negative live verification** forms one cohesive, genuinely Advanced backend workflow without artificial padding.
2. **Estimated Code Changes & File Footprint — Tight & Low-Risk:**
   - **4 files** (`server/routes/adminRoutes.js`, `server/middleware/validationMiddleware.js`, `server/package.json`, `server/tests/csvExport.test.js`) and **~55–60 lines** total. Even at a calm, deliberate typing pace of 3–4 lines per minute, pure coding takes only ~14–16 minutes.
3. **Realistic Recording Duration — Comfortably Inside 15–30 Minutes:**
   - With ~14–16 minutes of coding + ~9 minutes of investigation, debugging, running tests, and live verification, total active work lands naturally at **22–25 minutes**, leaving a **5-minute safety buffer** before the 30-minute limit.
   - *Critical watch-out:* Do not rush so fast that you finish under 15 minutes; take proper time to inspect `adminService.js`, step through the debugger cleanly, and verify both automated and live checks.
4. **Testing Strength — High Signal-to-Line Ratio:**
   - Four parameterized/focused `node:test` cases test 8+ distinct valid, malformed, impossible-date (`2026-02-30`), and duplicate-array inputs in ~26 lines, complemented by live end-to-end CSV export and `401` checks.
   - *Limitation to be honest about:* Middleware unit tests mock `req`/`res`/`next` rather than spinning up a full test database, which is appropriate for a 25-minute window as long as you also demonstrate the live Express + Supabase export working end-to-end on camera.
5. **Residual Privacy Risks (Must Be Actively Managed):**
   - **Risk 1 (Path leak):** Recording inside `C:\Users\vaibh\...` exposes your first name on every terminal prompt. **Mitigation:** Record inside `C:\work\site-safety-forms`.
   - **Risk 2 (Phone Link / Muse recurrence):** Background Windows toast process re-spawning. **Mitigation:** Phone in Airplane Mode + PC Bluetooth OFF + 3-layer Phone Link disable + `Stop-Process` on `PhoneExperienceHost` and `*Muse*` + Windows 11 Do Not Disturb ON.
   - **Risk 3 (Debugger / DevTools JWT leak):** Expanding `req.headers` in the debugger or clicking Network *Headers* in Chrome exposes live Bearer tokens. **Mitigation:** Use narrow Debugger *Watch* expressions (`req.params`, `req.query`) and keep Browser DevTools closed.
   - **Risk 4 (ZIP PII leak):** `README.md` contains `vaibhav-24hr` and `client/.vercel/project.json` contains Vercel IDs. **Mitigation:** Run the Section I.2 staging + content-regex audit script before zipping.
6. **Potential Rejection Reasons if Sloppy:**
   - Any notification banner or personal identifier appearing on screen.
   - Accidentally pressing `Ctrl + Shift + P` (pausing Bloom and creating a gap/mismatch).
   - Mutating `req.query` in Express `5.2.1` or using a strict UUID-v4-only regex that breaks seeded demo site `11111111-1111-1111-1111-111111111111` during live browser testing.
   - Uploading a ZIP from `C:\Users\vaibh\Desktop\Project_RAS` instead of `C:\work\site-safety-forms` (causing a mismatch between recorded code and submitted files!).
7. **Bottom-Line Feasibility Verdict:**
   - **Comfortably achievable within 20–25 minutes.** The scope is small enough that a typo or minor test failure will not push you past 30 minutes, yet technically sharp enough (Express 5 `req.query` immutability, route-precedence debugging, calendar rollover validation, native test runner) to stand up smoothly to manual Advanced pod-lead review.
