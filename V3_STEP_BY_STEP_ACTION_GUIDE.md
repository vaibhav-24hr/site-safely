# V3 STEP-BY-STEP PRACTICE & VERIFICATION GUIDE (4 Files Only)

> **IMPORTANT REMINDER:**
> Use the line-by-line blocks below **before recording** to practice and test everything from your side until you understand every piece cleanly. Before starting Bloom, **close this file, `Project_RAS_reference`, and Antigravity IDE completely**, and implement independently inside standard **VS Code**.
> - **` 73 + code` (`+` sign)** = **NEW LINE YOU ADD** (left number = exact VS Code line number).
> - **` 72   code` (no `+`)** = **ALREADY IN FILE — DO NOT RE-TYPE!**

---

## Should You Clone or Work Directly in `Project_RAS`?

- **For Practicing Right Now:** You can practice directly inside `C:\Users\vaibh\Desktop\Project_RAS` on a branch (`git checkout -b fix/csv-export-validation 92858c3`).
- **Why Cloning to `C:\work\site-safety-forms` Is Safer for the Real Recording:** Because `C:\Users\vaibh\Desktop\Project_RAS` prints your first name (`vaibh`) on **every terminal prompt** (`PS C:\Users\vaibh\...>`) and in `node --test` failure paths. Taking 20 seconds to run the local clone below removes `vaibh` from all paths and keeps `Project_RAS` untouched.

---

## PART 1 — Before Recording (Exact Preparation Checklist)

### 1. Prepare Your Clean Workspace from Commit `92858c3`

**Option A (Recommended for Recording — Privacy-Safe Path `C:\work\site-safety-forms`):**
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
cd C:\work\site-safety-forms\server; npm ci
cd C:\work\site-safety-forms\client; npm ci
```
*(Option B — If practicing directly inside `Project_RAS` instead: `cd C:\Users\vaibh\Desktop\Project_RAS; git checkout -b fix/csv-export-validation 92858c3` — no `npm ci` needed since `node_modules` are already installed there.)*

### 2. Clean the 1 Non-Demo Worker Row & Pre-Login Browser
1. Open your Supabase dashboard (before recording) → `public.users` and delete or rename the 1 non-`@sitesafety.com` `framer` user row (`0` submissions) to a fictional `@sitesafety.com` name/email so the **All Workers** dropdown shows 100% fictional names.
2. Start frontend (`cd client; npm run dev`) and backend (`cd server; node server.js`), open a **Chrome Guest window** at `http://localhost:5173/login`, sign in as **`admin@sitesafety.com`**, verify **All Workers** shows only fictional workers, then press `Ctrl + C` on `node server.js` (leave `client` running).

### 3. Silence Notifications & Disable AI Extensions (2-Minute Pre-Check)
1. **Phone in Airplane Mode** + **PC Bluetooth OFF**.
2. **Phone Link → Settings → Features → Notifications → OFF**, and **Windows Settings → System → Notifications → Do not disturb: ON** + **Phone Link: OFF**.
3. Quit **Muse**, Slack, Teams, Discord, WhatsApp, Outlook from the system tray, then run:
   ```powershell
   Get-Process PhoneExperienceHost,YourPhone,*Muse* -ErrorAction SilentlyContinue | Stop-Process -Force
   ```
4. Close **Antigravity IDE**. Open normal **VS Code** on `C:\work\site-safety-forms`. Confirm **GitHub Copilot**, **Copilot Chat**, AI inline suggestions, **GitLens**, and **Live Share** are disabled.
5. In VS Code Terminal panel:
   - **Terminal 1 (normal `+`):** `client` running `npm run dev`.
   - **Terminal 2 (`∨` → `JavaScript Debug Terminal`):** `cd server` (ready to run `node server.js`).
   - In Run & Debug **Watch** panel: add `req.params` and `req.query` only (never expand `req.headers`).
6. Confirm **Workada Timer (`1.10.0`)** is running → open **Bloom (`0.2.9+`)** → **New Recording** → **Entire screen** (remember: **never** press `Ctrl + Shift + P`; use **`F1`**).

---

## PART 2 — Step-by-Step Recording Actions & Exact 4 Files

### Step 1 (~3 min) — Start Server in Debug Terminal & Inspect Starting State
1. In **Terminal 2 (`JavaScript Debug Terminal` inside `server/`)**, run:
   ```powershell
   node server.js
   ```
   *(Confirms `Debugger attached.` and `Server listening on port 5000`.)*
2. Open `server/routes/adminRoutes.js`, `server/controllers/adminController.js` (`exportSubmissions` lines 36–62), and `server/services/adminService.js` (`getAdminSubmissions`) to review how `site_id`, `worker_id`, `date`, and `status` are handled and note the route-order regression at line 35 of `adminRoutes.js`.
3. Optionally put a breakpoint on line 66 of `adminController.js` (`getSubmissionById`), click **Export CSV** on `/dashboard`, observe `req.params` in **Watch** showing `{ id: "export" }`, remove the breakpoint, and press **`F5`**.

---

### Step 2 (~7 min) — FILE 1 of 4: `server/middleware/validationMiddleware.js` (Existing File)

Add `UUID_REGEX`, `isValidIsoDate`, and `validateExportQuery` right below `PHOTO_UPLOAD_CONFIG` (after line `71`), and export `validateExportQuery` in `module.exports`:

```text
 68   const PHOTO_UPLOAD_CONFIG = {
 69     maxFileSize: 5 * 1024 * 1024, // 5MB
 70     allowedMimeTypes: ["image/jpeg", "image/png", "image/webp"],
 71   };
 72   
 73 + const UUID_REGEX =
 74 +   /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
 75 + 
 76 + function isValidIsoDate(value) {
 77 +   const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
 78 +   if (!match) return false;
 79 +   const year = Number(match[1]);
 80 +   const month = Number(match[2]);
 81 +   const day = Number(match[3]);
 82 +   const date = new Date(Date.UTC(year, month - 1, day));
 83 +   return (
 84 +     date.getUTCFullYear() === year &&
 85 +     date.getUTCMonth() === month - 1 &&
 86 +     date.getUTCDate() === day
 87 +   );
 88 + }
 89 + 
 90 + function validateExportQuery(req, res, next) {
 91 +   const query = req.query || {};
 92 + 
 93 +   for (const key of ["site_id", "worker_id", "date", "status"]) {
 94 +     if (query[key] !== undefined && typeof query[key] !== "string") {
 95 +       return res.status(400).json({
 96 +         error: `Query parameter '${key}' must be a single string`,
 97 +         status: 400,
 98 +       });
 99 +     }
100 +   }
101 + 
102 +   if (query.status && query.status !== "safe" && query.status !== "hazards") {
103 +     return res.status(400).json({
104 +       error: "Invalid status filter; must be 'safe' or 'hazards'",
105 +       status: 400,
106 +     });
107 +   }
108 + 
109 +   for (const idKey of ["site_id", "worker_id"]) {
110 +     if (query[idKey] && !UUID_REGEX.test(query[idKey])) {
111 +       return res.status(400).json({
112 +         error: `Query parameter '${idKey}' must be a valid UUID`,
113 +         status: 400,
114 +       });
115 +     }
116 +   }
117 + 
118 +   if (query.date && !isValidIsoDate(query.date)) {
119 +     return res.status(400).json({
120 +       error: "Query parameter 'date' must be a valid YYYY-MM-DD date",
121 +       status: 400,
122 +     });
123 +   }
124 + 
125 +   next();
126 + }
127 + 
128 + module.exports = {
129     validateSubmission,
130     validateExportQuery,
131 +   PHOTO_UPLOAD_CONFIG,
132   };
```
Press **`Ctrl + S`** to save `validationMiddleware.js`.

---

### Step 3 (~3 min) — FILE 2 of 4: `server/routes/adminRoutes.js` (Existing File)

1. At **Line `9`**, import `validateExportQuery`.
2. **Delete the old 2 lines at the bottom** (originally lines `34–35`: `// Filter submission as CSV...` and `router.get("/submissions/export", ...)`).
3. Add `/submissions/export` with `validateExportQuery` at **Lines `23–28`** (**above** `/submissions/:id`):

```text
  5   const {
  6     authMiddleware,
  7     adminMiddleware,
  8   } = require("../middleware/authMiddleware");
  9 + const { validateExportQuery } = require("../middleware/validationMiddleware");
 10   
 11   // Protect all admin routes with authentication AND admin role authorization
 12   router.use(authMiddleware, adminMiddleware);
 13   
 14   // GET /api/admin/summary - Top-level dashboard summary cards
 15   router.get("/summary", adminController.getSummary);
 16   
 17   // GET /api/admin/workers - Get all workers
 18   router.get("/workers", adminController.getWorkers);
 19   
 20   // GET /api/admin/submissions - Filterable list of all submissions
 21   router.get("/submissions", adminController.getSubmissions);
 22   
 23 + // GET /api/admin/submissions/export - Export filtered submissions as CSV
 24 + router.get(
 25 +   "/submissions/export",
 26 +   validateExportQuery,
 27 +   adminController.exportSubmissions,
 28 + );
 29 + 
 30   // GET /api/admin/submissions/:id - Full submission detail inspection
 31   router.get("/submissions/:id", adminController.getSubmissionById);
 32   
 33   // PUT /api/admin/submissions/:id - Update submission
 34   router.put("/submissions/:id", submissionController.updateSubmission);
```
*(And confirm the bottom of `adminRoutes.js` ends cleanly right after `router.get("/missing-workers", ...)` and `module.exports = router;` with no duplicate `/submissions/export` left at the bottom!)*

Press **`Ctrl + S`**, then in **Terminal 2 (`JavaScript Debug Terminal`)** press **`Ctrl + C`** and run **`node server.js`** so the updated route and middleware load.

---

### Step 4 (~7 min) — Automated Tests (FILES 3 & 4 of 4)

#### FILE 3 of 4: `server/package.json` (Existing File — Lines `10–11`)
Add a comma `,` at the end of Line `10` and add `"test": "node --test"` on Line `11`:

```text
  7     "scripts": {
  8       "start": "node server.js",
  9       "dev": "node --watch server.js",
 10 +     "server": "node --watch server.js",
 11 +     "test": "node --test"
 12     },
 13     "keywords": [
```
Press **`Ctrl + S`** to save `server/package.json`.

#### FILE 4 of 4: 🆕 CREATE NEW FILE `server/tests/csvExport.test.js` (Lines `1` to `53`)
In VS Code Explorer → right-click `server` → **New Folder** `tests` → right-click `tests` → **New File** `csvExport.test.js`:

```text
  1 + const { test, before, after } = require("node:test");
  2 + const assert = require("node:assert/strict");
  3 + const express = require("express");
  4 + const { validateExportQuery } = require("../middleware/validationMiddleware");
  5 + 
  6 + let server;
  7 + let baseUrl;
  8 + 
  9 + before(async () => {
 10 +   const app = express();
 11 +   app.get("/export", validateExportQuery, (req, res) => {
 12 +     res.status(200).json({ ok: true });
 13 +   });
 14 +   server = await new Promise((resolve) => {
 15 +     const s = app.listen(0, "127.0.0.1", () => resolve(s));
 16 +   });
 17 +   baseUrl = `http://127.0.0.1:${server.address().port}`;
 18 + });
 19 + 
 20 + after(async () => {
 21 +   server.closeAllConnections();
 22 +   await new Promise((resolve) => server.close(resolve));
 23 + });
 24 + 
 25 + test("allows empty and valid export query filters", async () => {
 26 +   const r1 = await fetch(`${baseUrl}/export`);
 27 +   const r2 = await fetch(
 28 +     `${baseUrl}/export?site_id=11111111-1111-1111-1111-111111111111&date=2026-10-05&status=hazards`,
 29 +   );
 30 +   assert.equal(r1.status, 200);
 31 +   assert.equal(r2.status, 200);
 32 + });
 33 + 
 34 + test("rejects unsupported or duplicate status parameters with 400", async () => {
 35 +   const r1 = await fetch(`${baseUrl}/export?status=pending`);
 36 +   const r2 = await fetch(`${baseUrl}/export?status=safe&status=hazards`);
 37 +   assert.equal(r1.status, 400);
 38 +   assert.equal(r2.status, 400);
 39 + });
 40 + 
 41 + test("rejects impossible or malformed calendar dates with 400", async () => {
 42 +   const r1 = await fetch(`${baseUrl}/export?date=2026-02-30`);
 43 +   const r2 = await fetch(`${baseUrl}/export?date=10-05-2026`);
 44 +   assert.equal(r1.status, 400);
 45 +   assert.equal(r2.status, 400);
 46 + });
 47 + 
 48 + test("rejects malformed non-UUID site_id and worker_id with 400", async () => {
 49 +   const r1 = await fetch(`${baseUrl}/export?site_id=site-123`);
 50 +   const r2 = await fetch(`${baseUrl}/export?worker_id=not-a-uuid`);
 51 +   assert.equal(r1.status, 400);
 52 +   assert.equal(r2.status, 400);
 53 + });
```
Press **`Ctrl + S`** to save `csvExport.test.js`.

---

## PART 3 — What & How to Test (Automated + Live Verification, ~5 min)

### Test 1 — Run Automated Express 5 Unit Tests in a 3rd VS Code Terminal (`+`)
```powershell
cd server
npm test
```
- **Expected result:** All 4 tests pass in ~0.3s (`✔ pass 4, fail 0`).

### Test 2 — Live Positive Filtered CSV Export (`HTTP 200`)
1. Optionally place a breakpoint inside `exportSubmissions` (line `50` of `adminController.js`), select a filter on `http://localhost:5173/dashboard` (e.g. **Hazards Only** or site **Oakridge Residential - Phase 2**), and click **Export CSV**.
2. Observe `req.query` in the Debugger **Watch** panel, remove the breakpoint, and press **`F5`** so `safety-submissions-YYYY-MM-DD.csv` downloads.
3. Open the downloaded `.csv` file directly inside **VS Code** (`File → Open File...`) to verify the header row and filtered rows match the dashboard.

### Test 3 — Live Invalid Query Rejection (`HTTP 400` — Zero Tokens Shown!)
In your `http://localhost:5173/dashboard` Chrome Guest tab, open the **Console** tab (*do **not** open the Network tab!*) and run:
```javascript
await (await import("/src/services/api.js")).default.get("/admin/submissions/export?status=invalid").then(r => r.status, e => ({ status: e.response.status, body: e.response.data }))
```
and:
```javascript
await (await import("/src/services/api.js")).default.get("/admin/submissions/export?date=2026-02-30").then(r => r.status, e => ({ status: e.response.status, body: e.response.data }))
```
- **Expected result:** Prints `{ status: 400, body: { error: "...", status: 400 } }` for both, proving live full-server `400` validation with **zero JWTs or headers displayed**. Close DevTools afterward.

### Test 4 — Live Unauthenticated Rejection (`HTTP 401`) & Final `npm test`
Back in VS Code Terminal 3:
```powershell
curl.exe -i "http://localhost:5000/api/admin/submissions/export"
npm test
```
- **Expected result:** `curl.exe` prints `HTTP/1.1 401 Unauthorized`, and `npm test` finishes with `✔ pass 4, fail 0`.
- *(Optional if time < 24 min: review changes in VS Code Source Control diff view and commit locally: `git add server/middleware/validationMiddleware.js server/routes/adminRoutes.js server/package.json server/tests/csvExport.test.js; git commit -m "feat(admin): add export query validation and automated tests"`.)*
- Leave VS Code visible on screen with the passing `npm test` output, then click **Stop** in **Bloom**.

---

## PART 4 — After Stopping Bloom (Video Check, Clean ZIP & Submit)

1. **Watch your entire `recording.mp4` start-to-finish** to confirm zero notifications, zero personal names/paths/tokens, 15–30 min duration, and continuous VS Code workflow.
2. **Run the fail-fast sanitized ZIP script** from Section I.2 of `WORKADA_CALIBRATION_GUIDE_V3.md` (pointing `$src` to the exact workspace folder you recorded, e.g. `C:\work\site-safety-forms`).
3. **Upload on the Workada Fix page:** Attach the untouched `recording.mp4`, `events.jsonl`, and `manifest.json` from your new Bloom session + the verified `.zip` archive + your updated description matching only what you completed.
