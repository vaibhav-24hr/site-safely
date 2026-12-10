# WORKADA CALIBRATION GUIDE V3 — Focused 20–25 Min Advanced VS Code Fix Workflow

> **COMPLIANCE & PRESERVATION NOTICE:**
> - **Zero application files in `C:\Users\vaibh\Desktop\Project_RAS` were modified** while preparing this V3 guide. Your repository, branches, and commit history remain untouched.
> - **No target code has been pre-implemented** and **no line-by-line typing script is included**. All line counts (~55–60 lines) and timings (~20–25 minutes) are planning estimates rather than guarantees.
> - **Close this file, `C:\Users\vaibh\Desktop\Project_RAS_reference`, and Antigravity IDE completely** before starting Bloom.

---

## A. Current Repository Assessment

### 1. Verified Git Status and Commit History (`C:\Users\vaibh\Desktop\Project_RAS`)

- **Current branch & working tree:** `main`, synced with `origin/main`, `nothing to commit, working tree clean`.
- **Key commits in history (`git log --oneline`):**
  - `5350c2e` (`HEAD -> main, origin/main`): `Revert "feat: Export Data as CSV"` — reverts `92858c3` back to the pre-CSV state (`6f07756`).
  - `92858c3`: `feat: Export Data as CSV` — your original 92-minute calibration commit containing `server/utils/csvHelper.js` (81 lines), refactored `adminService.js` and `submissionService.js` (`isSubmissionSafe`), `adminController.exportSubmissions` (lines 36–62), `adminRoutes.js` `/submissions/export` (line 35), and the frontend **Export CSV** button in `Dashboard.jsx`.
  - `6f07756`: `chore: format dashboard and submission service and update gitignore` — pre-CSV baseline.
- **Separate prep worktree:** `C:\Users\vaibh\Desktop\Project_RAS_reference` (`reference/csv-export`) holds preparation guides only and must never be opened during recording or included in your ZIP.

### 2. Existing Functionality (in Commit `92858c3`)

- **Frontend (`client/`):** React 19 + Vite 8.3 Admin Dashboard (`Dashboard.jsx`) with status, worker, site, and date filters plus an **Export CSV** button calling `GET /api/admin/submissions/export` with `responseType: "blob"`.
- **Backend (`server/`):** Express `5.2.1` (`CommonJS`) + Supabase PostgreSQL. `adminController.exportSubmissions` queries `adminService.getAdminSubmissions({ site_id, worker_id, date })`, filters in memory by `status` (`"safe"` / `"hazards"`), serializes rows via `csvHelper.buildSubmissionsCsv` (UTF-8 BOM + RFC 4180 quoting + leading `= + - @ \t \r` formula prefixing), and sends `text/csv; charset=utf-8`.

### 3. Confirmed Known Regression, Missing Validation, and Missing Tests in Commit `92858c3`

1. **Known Route-Ordering Regression in Historical Commit `92858c3` (Previously Fixed Locally, Not New Discovery):**
   - In `git show 92858c3:server/routes/adminRoutes.js`, `router.get("/submissions/:id", adminController.getSubmissionById)` is at **line 23**, while `router.get("/submissions/export", adminController.exportSubmissions)` is at **line 35**.
   - During your previous calibration, you had already fixed this route order locally in your working tree (`M server/routes/adminRoutes.js`, moving `/submissions/export` to line 22 above `/submissions/:id`), which is why your live CSV download worked — however, that 3-line edit remained unstaged after `92858c3` was committed.
   - Therefore, treat restoring `/submissions/export` above `/submissions/:id` strictly as a quick baseline fix of a **known regression in historical commit `92858c3`** rather than a newly discovered bug. The **genuinely new development work** for this recording is **Express 5 query-parameter validation and automated testing**.
2. **Genuine New Backend Work #1 — Missing Express 5 Query Validation on `GET /api/admin/submissions/export`:**
   - **Silent filter bypass:** Unsupported `status` values (e.g. `?status=pending` or `?status=SAFE`) bypass `if (status === "safe")` and `else if (status === "hazards")` and **silently export all unfiltered records** with `200 OK`.
   - **Unhandled `500` PostgreSQL cast errors:** Invalid calendar dates (`?date=2026-02-30` or `?date=abc`), non-UUID `site_id`/`worker_id` values (`?site_id=123`), or duplicate query parameters (`?site_id=a&site_id=b`, which Express 5 parses into an `Array`) pass raw values into Supabase `.eq(...)`, causing PostgreSQL cast errors (`22007` / `22008` / `22P02`) and returning **`500 Internal Server Error`** instead of **`400 Bad Request`**.
3. **Genuine New Backend Work #2 — Zero Automated Tests:**
   - `server/package.json` has no `"test"` script and `server/tests/` does not exist (`0` automated tests anywhere in the repository).

### 4. Verified Sandbox Database Assessment (Zero Secrets Displayed)

A read-only metadata check of `server/.env` and `client/.env` confirmed:
- Both `.env` files connect exclusively to the **same single personal `*.supabase.co` sandbox project**.
- The sandbox database contains **`4` fictional Austin, TX job sites** (`Oakridge Residential - Phase 2`, `Downtown Commercial Tower`, `Harbor Point Framing`, `Sunset Industrial Park`) and **`11` fictional safety submissions** (none of the submission notes contain personal identifiers).
- **Important privacy finding in `public.users`:** Out of `8` user rows in `public.users`, `7` use fictional `@sitesafety.com` addresses, **and `1` unused `framer` row (`0` submissions) uses a personal mail provider domain and contains your first-name pattern**. Because `GET /api/admin/workers` loads all `role = 'framer'` rows into the **All Workers** dropdown on `/dashboard`, you must delete or rename that 1 unused test user row to a fictional `@sitesafety.com` identity in your Supabase sandbox before recording (see Section D.3).

### 5. Changes Since V2 & Recommended Starting State

- **Scope kept tight (~55–60 estimated lines across 4 files):** No frontend/CSS edits, no `csvHelper.js` rewrites, no new npm packages, and no GitHub push required.
- **Isolated local clone instead of linked `git worktree`:** Linked worktrees share `.git/config` (so `git config --local` modifies the original repo) and create a `.git` pointer file containing the original `C:/Users/vaibh/...` path. V3 uses an **isolated local clone** at `C:\work\site-safety-forms` checked out to a branch from `92858c3`.
- **Express `5.2.1` read-only `req.query` validation + token-free HTTP `400` verification:** Validated against `express@5.2.1` (`req.query` is a getter with no setter that returns a new object on each access), paired with real Express HTTP `400` verification that never exposes JWTs or `Authorization` headers.

---

## B. Final Recommended Advanced Workflow

- **Task Title:** Implement Express 5 Query-Parameter Validation and Automated Backend Tests for the Admin CSV Export API (Plus Known Route-Order Regression Fix)
- **Workflow Category:** Software Development — Backend API Validation, Debugging & Automated Testing (VS Code)
- **Technical Objective:** Restore the known `/submissions/export` route-ordering fix from historical commit `92858c3`, design and implement Express-5-compatible read-only query validation middleware (`validateExportQuery`) in `validationMiddleware.js` returning consistent HTTP `400` responses for invalid UUIDs, invalid calendar dates, unsupported status values, and duplicate query parameters, and build an automated `node:test` test suite verifying live HTTP `200` and `400` behavior.
- **Required Scope (4 Files, ~55–60 Estimated Lines):**
  1. Confirm and fix the known route-ordering regression in `server/routes/adminRoutes.js` so `/submissions/export` sits above `/submissions/:id`.
  2. Implement `validateExportQuery(req, res, next)` in `server/middleware/validationMiddleware.js` (without mutating `req.query`) to validate single-string parameter types, `status` allowlist (`safe`, `hazards`), UUID format (`site_id`, `worker_id`), and real calendar ISO dates (`date`), and attach it to `GET /submissions/export`.
  3. Add `"test": "node --test"` to `server/package.json`.
  4. Write 4 focused automated tests in `server/tests/csvExport.test.js` using `node:test` and `node:assert/strict` against an Express 5 test app over `fetch`, run `npm test`, and perform token-safe live HTTP `200` and HTTP `400` verification (plus optional `401` check).
- **Optional Scope (Only If Comfortably Ahead of Schedule):**
  - Add 1 unit test in `server/tests/csvExport.test.js` verifying `csvHelper.buildSubmissionsCsv` / `escapeCsvCell` formula-injection prefixing, and/or create a local Git commit in the isolated clone.
- **Expected Deliverable:** Working, input-validated `GET /api/admin/submissions/export` endpoint integrated with the existing Admin Dashboard **Export CSV** button, passing `npm test` suite, matching sanitized repository `.zip`, and the 3 untouched Bloom files.
- **Why It Is a Strong Advanced Candidate:**
  - Tackles real Express 5 framework behavior (read-only `req.query` getter semantics and duplicate-parameter array parsing), protects PostgreSQL `UUID` and `DATE` query boundaries before database execution, uses VS Code's debugger/terminal/editor cohesively, and verifies both automated and live HTTP `200`/`400` outcomes.

---

## C. Files and Code Scope (Estimates Only — Not Rigid Targets)

Line locations below reference **commit `92858c3`**. Estimated line counts are planning guides; prioritize readable, correct code over hitting an exact line number.

| File Path | Existing Responsibility | Planned Changes | Reason for the Changes | Relevant Functions & Line Locations (`92858c3`) | Est. New / Modified Lines |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `server/routes/adminRoutes.js` | Mounts admin-only `/api/admin/*` endpoints behind `authMiddleware` and `adminMiddleware`. | Import `validateExportQuery`; move `/submissions/export` from line 35 to line 22 (above `/submissions/:id`) and attach `validateExportQuery`. | Restores the known route-precedence fix from Attempt 1 and enforces query validation before `exportSubmissions` executes. | `router.use(authMiddleware, adminMiddleware)` (line 11); `router.get("/submissions/:id", ...)` (line 23); `router.get("/submissions/export", ...)` (line 35). | **~4 lines** |
| `server/middleware/validationMiddleware.js` | Validates `POST /api/submissions` request body (`validateSubmission`) and exports `PHOTO_UPLOAD_CONFIG`. | Add `isValidIsoDate` helper + read-only `validateExportQuery(req, res, next)` middleware and export `validateExportQuery`. | Rejects duplicate array params, unsupported `status`, invalid calendar `date`, and malformed UUIDs with HTTP `400` without mutating Express 5's `req.query` getter. | `validateSubmission` (lines 5–63); `module.exports` (lines 73–76). | **~25–27 lines** |
| `server/package.json` | Declares backend dependencies and `"start"`, `"dev"`, `"server"` scripts (`CommonJS`). | Add `"test": "node --test"` to `"scripts"`. | Enables standard `npm test` execution using Node.js's built-in test runner (`0` external packages). | `"scripts"` block (lines 7–11). | **~2 lines** |
| `server/tests/csvExport.test.js` *(new file)* | Does not exist yet (`server/tests/` absent). | Create 4 automated tests (`node:test` + `node:assert/strict`) verifying HTTP `200` on valid filters and HTTP `400` on unsupported/duplicate `status`, invalid calendar `date`, and malformed UUIDs. | Tests real Express 5 query parsing and `validateExportQuery` HTTP `400` responses without database mocks or credentials. | New file mounting `validateExportQuery` on a minimal Express 5 route. | **~26–30 lines** |
| **Estimated Total** | — | **4 files (`3` existing + `1` new)** | — | — | **~57–63 lines** *(estimate)* |

---

## D. Preparation Before Recording

Complete these steps **before** pressing **New Recording** in Bloom (with **Workada Timer `1.10.0`** running). Do **not** pre-implement any target changes.

### 1. Create an Isolated Local Clone at `C:\work\site-safety-forms` (Do Not Use a Linked Worktree)

Using `git clone --no-hardlinks` (instead of `git worktree add`) gives you an independent `.git` directory so `git config --local` **never affects `C:\Users\vaibh\Desktop\Project_RAS`**, avoids creating a `.git` worktree pointer file pointing back to `C:\Users\vaibh\...`, and keeps your personal first name out of every terminal prompt and test path:

```powershell
New-Item -ItemType Directory -Force C:\work | Out-Null
git clone --no-hardlinks C:\Users\vaibh\Desktop\Project_RAS C:\work\site-safety-forms

cd C:\work\site-safety-forms
git remote remove origin
git checkout -b fix/csv-export-validation 92858c3
git config --local user.name "Safety App Dev"
git config --local user.email "dev@sitesafety.example"

Copy-Item C:\Users\vaibh\Desktop\Project_RAS\server\.env C:\work\site-safety-forms\server\.env
Copy-Item C:\Users\vaibh\Desktop\Project_RAS\client\.env C:\work\site-safety-forms\client\.env
```

### 2. Install Dependencies Inside Each Subfolder

Avoid running `npm --prefix ... install` from the root folder on Windows:
```powershell
cd C:\work\site-safety-forms\server
npm ci
cd C:\work\site-safety-forms\client
npm ci
```

### 3. Verify Fictional-Only Sandbox Data & Pre-Login Browser Session

1. **Clean up the 1 non-demo `framer` row in your Supabase sandbox:** Before opening the app on camera, open your Supabase project dashboard (off-recording, during prep) → *Table Editor (`public.users`)* / *Authentication → Users* and either remove that 1 unused non-`@sitesafety.com` test user row (`0` submissions) or update its `full_name` and `email` to a fictional `@sitesafety.com` worker (e.g. `Chris Taylor` / `chris@sitesafety.com`).
2. Start `client` (`npm run dev`) and `server` (`node server.js`), open a clean **Chrome Guest window** at `http://localhost:5173/login`, and sign in as **`admin@sitesafety.com`**.
3. On `/dashboard`, click the **All Workers** dropdown once during prep to confirm **100% of listed worker names and emails are fictional `@sitesafety.com` records**.

### 4. VS Code Debugger Setup & 2-Minute Privacy-Safe Environment Check (Before Recording)

1. Open **`C:\work\site-safety-forms`** in standard **VS Code** (`code C:\work\site-safety-forms`).
2. Complete **Section H (Privacy Pre-Flight)**, then run this **2-minute privacy-safe environment check** *before* opening Bloom:
   - **Notification check:** Confirm Windows **Do not disturb** is **ON**, Phone Link & Muse processes are stopped, and your phone is in Airplane Mode.
   - **Workspace & prompt check:** Confirm Terminal 1 (`client`, running `npm run dev`) and Terminal 2 (`JavaScript Debug Terminal` in `C:\work\site-safety-forms\server`) display `PS C:\work\site-safety-forms...>` with zero personal name in the prompt or VS Code title bar.
   - **Debugger credential-safety check:** Start `node server.js` in Terminal 2 (`Debugger attached.`), add **only** `req.params` and `req.query` in the Run & Debug **Watch** panel, collapse the *Variables → Local* `req` tree so `req.headers` stays closed, hit a quick test breakpoint, then remove the test breakpoint and leave `C:\work\site-safety-forms` cleanly at unmodified commit `92858c3` (`git status` clean).

---

## E. Technical Understanding (For Independent Implementation)

### 1. Express 5.2.1 `req.query` Getter Semantics

Verified directly against your installed `express@5.2.1`:
- `req.query` is exposed via a **getter with no setter** (`hasGetter: true, hasSetter: false`) and **returns a fresh object every time `req.query` is accessed** (`req.query === req.query` is `false`).
- Assigning `req.query = ...` throws `TypeError`, and mutating `req.query.status = ...` mutates a discarded object so downstream handlers still receive the original query value.
- **Practical approach:** Read `const query = req.query || {};` once inside `validateExportQuery(req, res, next)` and validate read-only without mutating `req.query`. Because `Dashboard.jsx` already sends lowercase `"safe"` or `"hazards"` and `adminController.exportSubmissions` checks `status === "safe"` and `status === "hazards"`, strict lowercase validation aligns with both layers naturally.

### 2. Validating Types, Duplicate Parameters, Status, UUIDs, and Calendar Dates

1. **Duplicate / non-string parameters:** Repeating a key (`?status=safe&status=hazards`) causes Express 5 to parse an `Array`. Check every present key (`site_id`, `worker_id`, `date`, `status`): if `val !== undefined && typeof val !== "string"`, return HTTP `400` JSON (`{ error: "...", status: 400 }`).
2. **Optional empty strings:** Treat `undefined` or `""` as *"filter not applied"*.
3. **`status`:** When non-empty, allow only `"safe"` or `"hazards"`; reject any other string with `400`.
4. **`site_id` & `worker_id`:** When non-empty, match `/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i` (allowing general hex `[0-9a-f]` in all 5 groups so seeded site IDs like `11111111-1111-1111-1111-111111111111` remain valid alongside UUID v4 user IDs).
5. **`date`:** Match `/^(\d{4})-(\d{2})-(\d{2})$/`, parse `year`, `month`, `day` as numbers, construct `const d = new Date(Date.UTC(year, month - 1, day))`, and verify `d.getUTCFullYear() === year && d.getUTCMonth() === month - 1 && d.getUTCDate() === day` so impossible dates like `2026-02-30` return `400` instead of rolling over in JS and crashing PostgreSQL with `500`.

### 3. Safe & Reliable HTTP `400` Verification Without Exposing Tokens

Never treat HTTP `401` (missing token) as a substitute for HTTP `400` (query validation) — `authMiddleware` runs before `validateExportQuery`, so an unauthenticated request never reaches `validateExportQuery`! Verify **actual HTTP `400` responses** safely at two levels without displaying any JWT, Bearer string, or `Authorization` header:

1. **Automated Express 5 HTTP `400` tests (`server/tests/csvExport.test.js`):**
   - Mount a minimal Express 5 app (`const app = express(); app.get("/submissions/export", validateExportQuery, (req, res) => res.json({ ok: true, query: req.query }));`) on `127.0.0.1:0` (`app.listen(0, "127.0.0.1")`) inside `node:test` and issue real `fetch(...)` requests.
   - Unlike a plain `{ query: ... }` mock, this exercises **Express 5's real URL parser, real `req.query` getter, real duplicate-parameter array creation (`?status=safe&status=hazards`), and real HTTP `400` JSON responses** over localhost TCP with **zero auth tokens involved**.
2. **Live Full-Server HTTP `400` verification against `localhost:5000` (Zero Tokens / Zero Headers Shown):**
   - Because your Guest browser tab on `http://localhost:5173/dashboard` is already logged in, its Vite module `/src/services/api.js` attaches the token internally in memory.
   - Option 2A (Zero DevTools — Debugger + UI or Temporary URL check): Or in the Browser **Console** tab (*keep the Network tab completely closed!*), invoke `api.js` and map rejections strictly to `{ status, data }` (**never** printing the raw `AxiosError` or `e.config`, which holds headers!):
     ```js
     await (await import("/src/services/api.js")).default.get("/admin/submissions/export?status=invalid").then(r => r.status, e => ({ status: e.response.status, body: e.response.data }))
     ```
     This hits the **real running `server.js` through `authMiddleware` → `adminMiddleware` → `validateExportQuery`** and prints **only** `{ status: 400, body: { error: "...", status: 400 } }` — zero JWTs, zero Bearer strings, and zero request headers appear anywhere! (You can test `?date=2026-02-30` and `?site_id=invalid` the exact same way.)

---

## F. Recording Plan (Estimated 20–25 Minutes + 5-Minute Contingency Buffer)

> All durations and line counts below are **planning estimates, not fixed timestamps or guarantees**. Work at a natural, unhurried engineering pace and never pad time.

| Activity | Est. Time | Est. Lines | Actions in VS Code & Supporting Browser | Priority |
| :--- | :--- | :--- | :--- | :--- |
| **1. Starting state & quick inspection** | **~3 min** | `0` | Start `node server.js` in VS Code `JavaScript Debug Terminal`; inspect `adminRoutes.js`, `adminController.exportSubmissions`, and `adminService.getAdminSubmissions` to review filter handling and note the known route-order regression from `92858c3`. | **Required** |
| **2. Restore route order & debugger check** | **~3 min** | `~4` | Confirm `/submissions/:id` intercepts `/submissions/export` (or verify breakpoint in `adminController.js`), move `/submissions/export` above `/submissions/:id` in `adminRoutes.js`, restart `node server.js`, and confirm `exportSubmissions` executes cleanly using narrow Debugger *Watch* expressions (`req.params`, `req.query`). | **Required** |
| **3. Main implementation (`validateExportQuery`)** | **~7 min** | `~26` | Implement `isValidIsoDate` and read-only `validateExportQuery` in `server/middleware/validationMiddleware.js` (checking single-string type, `status` allowlist, UUID format, and `Date.UTC` calendar validity, returning HTTP `400` JSON); export and attach to `GET /submissions/export` in `adminRoutes.js`. | **Required** |
| **4. Automated Express 5 tests (`node:test`)** | **~7 min** | `~27` | Add `"test": "node --test"` to `server/package.json`; create `server/tests/csvExport.test.js` mounting `validateExportQuery` on an ephemeral Express 5 app and testing 4 core HTTP `200`/`400` cases (+ optional 5th `csvHelper` test if under ~17 min); run `npm test` in VS Code Terminal. | **Required** (5th test optional) |
| **5. Final live verification** | **~5 min** | `0` | Restart `node server.js`; verify live filtered CSV export (`200`) from `/dashboard` and open the downloaded `.csv` inside VS Code; verify live HTTP `400` response (via token-safe `api.js` console check above) and live HTTP `401` unauthenticated rejection (`curl.exe -i http://localhost:5000/api/admin/submissions/export`); re-run `npm test`. | **Required** (`git commit` optional) |
| **Estimated Total** | **~25 min** | **~57–63 lines** | **4 files** | — |
| **Emergency Buffer** | **~5 min** | — | Use **only** if needed to troubleshoot a genuine typo, test failure, or server restart before the 30-minute ceiling. | Contingency only |

### Scope-Control Strategy & Minimum Completed Deliverable

- **If elapsed time reaches ~18 minutes while writing tests:** Stick strictly to the **4 mandatory validation tests** (skip the optional 5th `csvHelper` test and skip `git commit`) so you have a full 5–7 minutes for running `npm test` and completing live HTTP `200` / `400` / `401` verification cleanly under 26 minutes.
- **Minimum Completed Deliverable:** Restored `/submissions/export` route precedence + working Express-5-compatible `validateExportQuery` middleware + `"test": "node --test"` with 3–4 passing automated HTTP `200`/`400` tests + live verified filtered CSV download and live HTTP `400` rejection.

---

## G. Testing and Verification

### 1. Planned vs. Executed Test Status

- **Executed in `Project_RAS` so far:** **None (`0` automated tests currently exist in your repository).**
- **Planned for your recording:** Automated Express 5 route/middleware tests executed via `npm test` in `server/`, plus live full-server HTTP `200`, `400`, and `401` checks.

### 2. Essential Automated Test Cases (`server/tests/csvExport.test.js`)

| # | Priority | Test Scenario | Synthetic Request Query | Expected Outcome | Verification Type |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **1** | **Mandatory** | Empty query and valid combined filters pass validation | `GET /export` and `GET /export?site_id=11111111-1111-1111-1111-111111111111&date=2026-10-05&status=hazards` | HTTP `200` (`validateExportQuery` calls `next()`) | Automated Express 5 HTTP test (`node:test` + `fetch`) |
| **2** | **Mandatory** | Unsupported `status` and duplicate query parameters return `400` | `GET /export?status=pending` and `GET /export?status=safe&status=hazards` | HTTP `400` JSON `{ error: "...", status: 400 }` | Automated Express 5 HTTP test (`node:test` + `fetch`) |
| **3** | **Mandatory** | Impossible calendar date (`Feb 30`) and non-ISO format return `400` | `GET /export?date=2026-02-30` and `GET /export?date=10-05-2026` | HTTP `400` JSON `{ error: "...", status: 400 }` | Automated Express 5 HTTP test (`node:test` + `fetch`) |
| **4** | **Mandatory** | Malformed non-UUID `site_id` / `worker_id` values return `400` | `GET /export?site_id=site-123` and `GET /export?worker_id=not-a-uuid` | HTTP `400` JSON `{ error: "...", status: 400 }` | Automated Express 5 HTTP test (`node:test` + `fetch`) |
| **5** | **Optional** | `buildSubmissionsCsv` formats rows and prefixes spreadsheet formulas | Synthetic row with `site_name: "Site A, North"` and `notes: "=1+1"` | UTF-8 BOM + header; quotes `"Site A, North"`; escapes `'=1+1` | Pure unit test (`csvHelper.js`) |

### 3. Essential Live Full-Server Verification (Distinct `200`, `400`, and `401` Checks)

1. **Live HTTP `200` Filtered CSV Export:** Apply a filter on `http://localhost:5173/dashboard` (e.g. `Hazards Only` or `Oakridge Residential - Phase 2`), click **Export CSV**, and open the downloaded `safety-submissions-YYYY-MM-DD.csv` inside VS Code to verify headers and matching rows.
2. **Live HTTP `400` Invalid Query Rejection (Token-Safe, Not Substituted by `401`):** In the pre-authenticated `/dashboard` Browser **Console** tab (keep *Network* closed!), execute the safe `api.js` expression from Section E.3 for `?status=invalid` and `?date=2026-02-30` and confirm live `{ status: 400, body: { error: "...", status: 400 } }` responses from `localhost:5000` without displaying any token or header.
3. **Live HTTP `401` Unauthenticated Guard Check (Separate Auth Verification):** In VS Code Terminal, run `curl.exe -i "http://localhost:5000/api/admin/submissions/export"` (no token) to confirm `HTTP/1.1 401 Unauthorized`.

---

## H. Privacy and Recording Checklist (Windows 11 Home Build `26300`)

### 1. Disable Phone Link, Muse & All Windows 11 Notification Banners
- [ ] Put your physical phone in **Airplane Mode** and turn **PC Bluetooth OFF**.
- [ ] In **Phone Link → Settings (⚙️) → Features → Notifications**, turn **OFF** *"Show notification banners"*.
- [ ] In **Windows Settings → System → Notifications**:
  - Turn **Do not disturb → ON** and verify under *Turn on do not disturb automatically* that no rule will disable it automatically.
  - Scroll down to **Phone Link** → toggle **OFF**.
- [ ] In **Windows Settings → Bluetooth & devices → Mobile devices**, toggle mobile device access/banners **OFF**.
- [ ] Right-click **Muse** (and Slack, Teams, Discord, WhatsApp, Outlook) in the system tray → **Quit / Exit**, then run in PowerShell before closing prep windows:
  ```powershell
  Get-Process PhoneExperienceHost,YourPhone,*Muse* -ErrorAction SilentlyContinue | Stop-Process -Force
  ```

### 2. Disable All AI Coding Assistants, Chat Extensions & Inline Completions in VS Code
- [ ] **Close Antigravity IDE completely** (and close Cursor, Copilot desktop, macro tools, and any Remote Desktop apps).
- [ ] In standard **VS Code** (`C:\work\site-safety-forms`), open **Extensions (`Ctrl + Shift + X`)** and confirm all of the following are **disabled** (or not installed):
  - **GitHub Copilot** and **GitHub Copilot Chat**
  - Any **AI chat or code-generation extensions** (Codeium, Continue, Tabnine, Cody, Amazon Q, etc.)
  - **AI inline completions / inline suggestions:** verify VS Code setting `"editor.inlineSuggest.enabled": false` if any completion extension is present.
  - **`eamodio.gitlens` (GitLens)** (hides inline author names/emails) and **`ms-vsliveshare.vsliveshare`**.

### 3. Protect Personal Names, Paths, Credentials & Tokens
- [ ] Work strictly inside **`C:\work\site-safety-forms`** (isolated clone) so `vaibh` never appears in prompts, test output, or window titles.
- [ ] Confirm the 1 non-`@sitesafety.com` `framer` row in your sandbox DB was removed/renamed during prep so **All Workers** shows only `@sitesafety.com` fictional workers.
- [ ] **Never** open `server/.env`, `client/.env`, `README.md`, `COMMANDS.md`, `interview_qa.md`, `docs/*`, `note.txt`, or `test_data_credentials.txt` during recording.
- [ ] **Never** expand `req` / `req.headers` in the VS Code Debugger *Variables* panel (use narrow *Watch* expressions `req.params` and `req.query` only), **never** open Browser DevTools *Network → Headers*, **never** log raw Axios error objects (`e` or `e.config`), and **never** paste tokens or passwords into a terminal.
- [ ] Minimize/close the Workada dashboard tab before starting Bloom and use a clean **Chrome Guest window** for `http://localhost:5173/dashboard`.

### 4. Hardware, Bloom (`0.2.9+`), Timer & Accidental-Capture Rule
- [ ] Use **one monitor**, confirm **Workada Timer (`1.10.0`)** is running, confirm **Bloom** is **`0.2.9` or later**, choose **Entire screen**, avoid **`Ctrl + Shift + P`** (use **`F1`**), and record **one continuous 15–30 minute session** (idle < 15%, no gap > 60s).
- [ ] **Mandatory 24-Hour Reporting Rule:** If you ever discover that any sensitive, personal, or confidential information was accidentally captured in a submitted recording, you **must email `support@op.workada.co` within 24 hours** to report the accidental capture.

---

## I. Final Submission Checklist

### 1. Verify Original Bloom Files (Never Edit or Rename)
Confirm all 3 original files in your new Bloom session folder are non-empty, unmodified, and from the same recording session:
- [ ] `recording.mp4`
- [ ] `events.jsonl`
- [ ] `manifest.json`

### 2. Create & Verify the Matching Sanitized Project ZIP

Run this hardened PowerShell script **after stopping Bloom**. It uses a unique timestamped staging folder, preserves `server/.env.example` and `client/.env.example`, excludes both `.git` directories and `.git` pointer files, checks `robocopy` for copy errors, **aborts immediately before zipping if any sensitive pattern is detected**, and verifies the final `.zip` contents:

```powershell
$ErrorActionPreference = "Stop"
$src = "C:\work\site-safety-forms"
$stamp = Get-Date -Format "yyyyMMdd-HHmmss"
$stage = "C:\work\site-safety-staging-$stamp"
$zip = "C:\work\site-safety-csv-export-fix-$stamp.zip"

New-Item -ItemType Directory -Force $stage | Out-Null

# Copy project while preserving .env.example & .gitignore and excluding .git (both dir and file), secrets, and non-runtime private files
robocopy $src $stage /E `
  /XD node_modules .git dist build coverage .agents .vercel .vscode docs scripts `
  /XF .git .env .env.local .env.development* .env.test* .env.production* *.txt interview_qa.md COMMANDS.md WORKADA_CALIBRATION_GUIDE* EXACT_LINES* | Out-Null

$rc = $LASTEXITCODE
if ($rc -ge 8) {
  Remove-Item $stage -Recurse -Force -ErrorAction SilentlyContinue
  throw "ABORTED: Robocopy failed with exit code $rc."
}

# Sanitize personal GitHub username and live deployment URLs in staged README.md copy
if (Test-Path "$stage\README.md") {
  (Get-Content "$stage\README.md" -Raw) `
    -replace 'https://github\.com/vaibhav-24hr/site-safely\.git', 'https://github.com/example-org/site-safety-forms.git' `
    -replace 'https://site-safety-psi\.vercel\.app', 'http://localhost:5173' `
    -replace 'https://site-safely-api\.onrender\.com', 'http://localhost:5000' |
    Set-Content "$stage\README.md" -Encoding UTF8
}

# Hard fail if any personal identifier, hardcoded demo password, Vercel ID, or JWT/service key appears in staged files
$leaks = Get-ChildItem $stage -Recurse -File |
  Where-Object { $_.Name -ne 'package-lock.json' } |
  Select-String -Pattern 'vaibh|demo1234|password123|prj_PsKRK|team_nQ004|eyJhbGci|SUPABASE_SERVICE_ROLE_KEY=[^y\r\n]'

if ($leaks) {
  $leaks | ForEach-Object { Write-Host "LEAK: $($_.Path):$($_.LineNumber): $($_.Line)" }
  Remove-Item $stage -Recurse -Force -ErrorAction SilentlyContinue
  throw "ABORTED: Sensitive or identifying content found in staging directory. ZIP was NOT created."
}

Compress-Archive -Path "$stage\*" -DestinationPath $zip -Force
Remove-Item $stage -Recurse -Force

# Verify final archive contents
Add-Type -AssemblyName System.IO.Compression.FileSystem
$archive = [System.IO.Compression.ZipFile]::OpenRead($zip)
try {
  $entries = $archive.Entries.FullName
  $required = @(
    'package.json',
    'server/package.json',
    'server/package-lock.json',
    'server/.env.example',
    'server/db/schema.sql',
    'server/routes/adminRoutes.js',
    'server/middleware/validationMiddleware.js',
    'server/utils/csvHelper.js',
    'server/tests/csvExport.test.js',
    'client/package.json',
    'client/package-lock.json',
    'client/.env.example'
  )
  foreach ($req in $required) {
    if (-not ($entries | Where-Object { $_.Replace('\','/') -eq $req })) {
      throw "ABORTED: Required file missing from ZIP: $req"
    }
  }
  $forbidden = $entries | Where-Object { $_.Replace('\','/') -match '(^|/)\.git(/|$)|(^|/)node_modules/|(^|/)\.env($|\.(?!example$))|WORKADA_CALIBRATION|EXACT_LINES' }
  if ($forbidden) {
    throw "ABORTED: Forbidden entry found in ZIP: $($forbidden -join ', ')"
  }
  Write-Host "SUCCESS: Verified clean ZIP ($($entries.Count) entries) at $zip"
} finally {
  $archive.Dispose()
}
```

### 3. Mandatory Full-Video Post-Recording Review (Before Submitting on Fix Page)

Watch the entire `recording.mp4` from `00:00` to the end before uploading:
- [ ] **No notifications or PII:** Zero Phone Link, Muse, Windows toasts, personal names/paths, emails, `.env` secrets, or `Authorization` / `Bearer` tokens appear anywhere.
- [ ] **Valid recording specs:** Continuous single session, 15–30 minutes, idle < 15% (no gap > 60s), VS Code primary foreground app, zero AI assistance.
- [ ] **Complete engineering arc:** Known route fix, `validateExportQuery` implementation, passing `npm test`, and live HTTP `200` + `400` (+ `401`) verification are all clearly shown, ending on the verified deliverable.
- [ ] **Submission alignment:** All 3 original Bloom files belong to the same session, the verified `.zip` matches the exact final code shown in the recording, and your task description accurately reflects only what you completed.

> **Non-Destructive Handling If a Recording Issue Is Found During Review:**
> - **Never** edit, trim, blur, or rename Bloom's `recording.mp4`, `events.jsonl`, or `manifest.json` files, and **never** run destructive commands that delete your completed code.
> - Preserve your completed work safely (for example, keep `C:\work\site-safety-forms` intact or rename it to `C:\work\site-safety-forms-attempt-backup`).
> - If you have **not** submitted the Fix form yet and need to re-record cleanly (e.g., if an unexpected notification appeared), create a **separate new clean clone** (`C:\work\site-safety-forms-clean`) from `92858c3` after fixing the notification setting. If an issue is discovered **after** submission (such as an accidental sensitive capture), follow Workada's authorized support/correction process and notify `support@op.workada.co` within 24 hours rather than attempting unauthorized resubmission.

---

## J. Task Description Template

> **[DRAFT — UPDATE AFTER RECORDING TO REFLECT ONLY THE EXACT WORK YOU ACTUALLY COMPLETED]**

```text
Application: VS Code | Tier: Advanced | Workflow Category: Backend API Validation, Debugging & Automated Testing

Goal: Harden the admin safety-submissions CSV export endpoint in the Site Safety Forms Express 5 / React application by restoring proper route precedence, implementing Express-5-compatible query parameter validation, and adding automated backend tests.

Implementation Specifics:
1. Resolved a known route-ordering regression in server/routes/adminRoutes.js so GET /api/admin/submissions/export is registered ahead of /submissions/:id and verified request routing with the VS Code Node.js Debugger.
2. Implemented read-only query validation middleware (validateExportQuery) in server/middleware/validationMiddleware.js compatible with Express 5's req.query getter to validate single-string parameter types, optional UUID filters (site_id, worker_id), calendar ISO dates (YYYY-MM-DD), and allowed status filters (safe, hazards), returning consistent HTTP 400 responses.
3. Configured Node's built-in test runner (node:test) in server/package.json and authored automated tests in server/tests/csvExport.test.js verifying HTTP 200 and HTTP 400 validation outcomes.

Verification & Concrete Output: Verified via automated Express 5 tests (npm test), VS Code debugger inspection, live filtered CSV export download (HTTP 200) inspected in VS Code, live invalid-parameter rejection (HTTP 400), and unauthenticated access rejection (HTTP 401). Submitted the matching sanitized repository ZIP containing the updated backend modules and test suite.
```

---

## K. Critical Readiness Assessment

1. **Advanced-Level Technical Depth:**
   - Focuses on genuine backend engineering rather than surface edits: Express 5 read-only `req.query` getter compatibility, duplicate-parameter array protection, calendar date rollover validation (`2026-02-30`) before PostgreSQL execution, automated HTTP route/middleware testing with `node:test`, and token-safe live verification across VS Code's editor, debugger, and terminal. Final tier placement is always decided by Workada's human reviewers based on your recorded execution, not guaranteed by scope alone.
2. **Estimated Code Changes & File Count:**
   - **4 files** (`server/routes/adminRoutes.js`, `server/middleware/validationMiddleware.js`, `server/package.json`, `server/tests/csvExport.test.js`) and **~55–63 estimated lines** total.
3. **Realistic Recording Duration:**
   - Estimated at **~20–25 minutes** at a normal developer pace, leaving ~5 minutes of contingency margin before the 30-minute limit. Avoid rushing under 15 minutes or adding extra scope mid-recording.
4. **Testing Strength:**
   - Automated tests exercise real Express `5.2.1` query parsing and HTTP `200`/`400` responses over localhost `fetch` without fragile database mocks, paired with live full-server verification of HTTP `200` (filtered CSV download), HTTP `400` (token-safe `api.js` rejection check), and HTTP `401` (unauthenticated check).
5. **Privacy Risks:**
   - **High-priority risk 1 (Notifications):** Mitigated by Airplane Mode on phone, Bluetooth OFF, Windows 11 Do Not Disturb ON, Phone Link toggles OFF, and stopping `PhoneExperienceHost` / `*Muse*`.
   - **High-priority risk 2 (Sandbox DB user row):** Mitigated by removing/renaming the 1 non-`@sitesafety.com` `framer` row in your Supabase sandbox during prep so **All Workers** shows 100% fictional data.
   - **High-priority risk 3 (Paths, Tokens & ZIP):** Mitigated by using an isolated clone at `C:\work\site-safety-forms`, narrow Debugger *Watch* expressions (`req.params`, `req.query`), token-free HTTP `400` logging (`{ status, body }` only), and the fail-fast content-audited ZIP staging script.
6. **Potential Rejection Reasons to Guard Against:**
   - Any notification banner, personal identifier (`vaibh`), `.env` secret, or `Bearer` token appearing on screen.
   - Recording duration outside 15–30 minutes, idle time >= 15%, or accidental `Ctrl + Shift + P` Bloom pause.
   - Mutating `req.query` in Express 5 or using a strict UUID-v4-only regex that rejects seeded site `11111111-1111-1111-1111-111111111111`.
   - Mismatch between recorded files and submitted ZIP, or missing `.env.example` / leaked `.git` metadata (prevented by Section I.2's automated archive assertions).
7. **Overall Time-Limit Comfort Assessment:**
   - The 4-file scope is compact enough to finish comfortably under 30 minutes even if you encounter and debug a genuine test or validation mistake, while remaining cohesive and substantive from start to finish.
