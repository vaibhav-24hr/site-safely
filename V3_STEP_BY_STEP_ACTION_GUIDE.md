# V3 STEP-BY-STEP PRACTICE & VERIFICATION GUIDE (~58 Lines Total · No Long Regex · No Long UUIDs)

> **HOW TO READ:**
> - **` 73 + code` (`+` sign)** = **NEW LINE YOU TYPE** (left number = exact VS Code line number).
> - **` 72   code` (no `+`)** = **ALREADY IN FILE — DO NOT RE-TYPE!**
> - **Total lines across all 4 files = ~58 short lines** (no long UUID regex, no `11111111-...` counting, no `app.listen` boilerplate!).
> - Remember to **close this file, `Project_RAS_reference`, and Antigravity IDE** before pressing Record in Bloom.

---

## PART 1 — Before Recording (Quick Prep Checklist)

1. **Confirm `Project_RAS` is on branch `fix/csv-export-validation` at commit `92858c3`** (use short relative commands like `cd server`, `cd ../client` so your `~/Desktop/Project_RAS` prompt never prints `C:\Users\...`):
   ```powershell
   git status
   ```
2. **Supabase Worker Dropdown Check:** Make sure that 1 unused non-`@sitesafety.com` `framer` row in `public.users` is deleted/renamed in Supabase, and your **Chrome Guest window** is already logged in at `http://localhost:5173/dashboard` as `admin@sitesafety.com`.
3. **Zero-Notification Shield:**
   - **Phone in Airplane Mode** + **PC Bluetooth OFF**.
   - **Phone Link → Settings → Features → Notifications → OFF**.
   - **Windows Settings → System → Notifications → Do not disturb: ON** + **Phone Link: OFF**.
   - Quit **Muse**, Slack, Teams, Discord, WhatsApp, Outlook from the system tray, and run:
     ```powershell
     Get-Process PhoneExperienceHost,YourPhone,*Muse* -ErrorAction SilentlyContinue | Stop-Process -Force
     ```
4. **VS Code Setup:**
   - Close **Antigravity IDE**. Open normal **VS Code** on `Project_RAS`. Disable **Copilot / AI extensions / GitLens / Live Share**.
   - **Terminal 1 (normal `+`):** `cd client` → `npm run dev`
   - **Terminal 2 (`∨` → `JavaScript Debug Terminal`):** `cd server` (ready for `node server.js`)
   - In Run & Debug **Watch** panel: add `req.params` and `req.query` only (never expand `req.headers`).
5. Start **Workada Timer (`1.10.0`)** → open **Bloom (`0.2.9+`)** → **New Recording** → **Entire screen** (never press `Ctrl + Shift + P`; use **`F1`**).

---

## PART 2 — Step-by-Step Recording Actions (~58 Lines Across 4 Files)

### Step 1 (~3 min) — Start Server in Debug Terminal & Inspect Starting State
1. In **Terminal 2 (`JavaScript Debug Terminal` inside `server/`)**, run:
   ```powershell
   node server.js
   ```
   *(Shows `Debugger attached.` and `Server listening on port 5000`.)*
2. Open `server/routes/adminRoutes.js`, `server/controllers/adminController.js` (`exportSubmissions`), and `server/services/adminService.js` to inspect how filters work and note `/submissions/export` sitting at line 35 below `/submissions/:id`.
3. Optional 30s breakpoint check: put a red dot on line `66` of `adminController.js` (`getSubmissionById`), click **Export CSV** on `/dashboard`, see `req.params` = `{ id: "export" }` in **Watch**, remove the red dot, and press **`F5`**.

---

### Step 2 (~6 min) — FILE 1 of 4: `server/middleware/validationMiddleware.js` (26 Lines Added)

Add `isValidIsoDate` (4 lines — only tiny `/^\d{4}-\d{2}-\d{2}$/`!) and `validateExportQuery` right below `PHOTO_UPLOAD_CONFIG` (after line `71`), plus `validateExportQuery,` in `module.exports` on line `101`:

```text
 68   const PHOTO_UPLOAD_CONFIG = {
 69     maxFileSize: 5 * 1024 * 1024, // 5MB
 70     allowedMimeTypes: ["image/jpeg", "image/png", "image/webp"],
 71   };
 72   
 73 + function isValidIsoDate(str) {
 74 +   if (!/^\d{4}-\d{2}-\d{2}$/.test(str)) return false;
 75 +   const d = new Date(`${str}T00:00:00Z`);
 76 +   return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === str;
 77 + }
 78 + 
 79 + function validateExportQuery(req, res, next) {
 80 +   const query = req.query || {};
 81 + 
 82 +   for (const key of ["site_id", "worker_id", "date", "status"]) {
 83 +     if (query[key] !== undefined && typeof query[key] !== "string") {
 84 +       return res.status(400).json({ error: `Invalid '${key}' parameter`, status: 400 });
 85 +     }
 86 +   }
 87 + 
 88 +   if (query.status && query.status !== "safe" && query.status !== "hazards") {
 89 +     return res.status(400).json({ error: "Status must be 'safe' or 'hazards'", status: 400 });
 90 +   }
 91 + 
 92 +   if (query.date && !isValidIsoDate(query.date)) {
 93 +     return res.status(400).json({ error: "Date must be YYYY-MM-DD", status: 400 });
 94 +   }
 95 + 
 96 +   next();
 97 + }
 98 + 
 99   module.exports = {
100     validateSubmission,
101 +   validateExportQuery,
102     PHOTO_UPLOAD_CONFIG,
103   };
```
Press **`Ctrl + S`** to save `validationMiddleware.js`.

---

### Step 3 (~3 min) — FILE 2 of 4: `server/routes/adminRoutes.js` (3 Lines Added, 2 Bottom Lines Deleted)

1. At **Line `9`**, import `validateExportQuery`.
2. At **Lines `23–24`** (**above** `/submissions/:id`), add `/submissions/export` with `validateExportQuery`.
3. **Scroll to the bottom and DELETE the old duplicate 2 lines** (`// Filter submission as CSV router Feature` and `router.get("/submissions/export", ...)`) right above `module.exports = router;`!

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
 24 + router.get("/submissions/export", validateExportQuery, adminController.exportSubmissions);
 25 + 
 26   // GET /api/admin/submissions/:id - Full submission detail inspection
 27   router.get("/submissions/:id", adminController.getSubmissionById);
 28   
 29   // PUT /api/admin/submissions/:id - Update submission
 30   router.put("/submissions/:id", submissionController.updateSubmission);
 31   
 32   // DELETE /api/admin/submissions/:id - Delete submission
 33   router.delete("/submissions/:id", submissionController.deleteSubmission);
 34   
 35   // GET /api/admin/missing-workers - Who hasn't submitted today
 36   router.get("/missing-workers", adminController.getMissingWorkers);
 37   
 38   module.exports = router;
```

Press **`Ctrl + S`**, then in **Terminal 2 (`JavaScript Debug Terminal`)** press **`Ctrl + C`** and run **`node server.js`** again!

---

### Step 4 (~6 min) — Automated Tests (FILES 3 & 4 of 4 — Only 31 Lines!)

#### FILE 3 of 4: `server/package.json` (Lines `10–11`)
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

#### FILE 4 of 4: 🆕 CREATE NEW FILE `server/tests/csvExport.test.js` (Lines `1` to `30` — 3 Short Tests!)
In VS Code Explorer → right-click `server` → **New Folder** `tests` → right-click `tests` → **New File** `csvExport.test.js`:

```text
  1 + const test = require("node:test");
  2 + const assert = require("node:assert/strict");
  3 + const { validateExportQuery } = require("../middleware/validationMiddleware");
  4 + const { escapeCsvCell } = require("../utils/csvHelper");
  5 + 
  6 + function checkQuery(query) {
  7 +   let statusCode = 200;
  8 +   let passed = false;
  9 +   const res = {
 10 +     status(code) { statusCode = code; return this; },
 11 +     json() { return this; },
 12 +   };
 13 +   validateExportQuery({ query }, res, () => { passed = true; });
 14 +   return { statusCode, passed };
 15 + }
 16 + 
 17 + test("allows empty and valid status/date export filters", () => {
 18 +   assert.deepEqual(checkQuery({}), { statusCode: 200, passed: true });
 19 +   assert.deepEqual(checkQuery({ date: "2026-10-05", status: "hazards" }), { statusCode: 200, passed: true });
 20 + });
 21 + 
 22 + test("rejects unsupported status and duplicate array parameters with 400", () => {
 23 +   assert.equal(checkQuery({ status: "pending" }).statusCode, 400);
 24 +   assert.equal(checkQuery({ status: ["safe", "hazards"] }).statusCode, 400);
 25 + });
 26 + 
 27 + test("rejects invalid calendar dates and escapes CSV formulas", () => {
 28 +   assert.equal(checkQuery({ date: "2026-02-30" }).statusCode, 400);
 29 +   assert.equal(escapeCsvCell("=1+1"), "'=1+1");
 30 + });
```
Press **`Ctrl + S`** to save `csvExport.test.js`.

---

## PART 3 — What & How to Test (3 Easy Checks, ~5 min)

### Test 1 — Run Automated Tests in a 3rd VS Code Terminal (`+`)
```powershell
cd server
npm test
```
- **Expected result:** `✔ pass 3, fail 0` in ~0.13s!

### Test 2 — Live Filtered CSV Export in Browser (`HTTP 200`)
1. *(Make sure you restarted `node server.js` in Terminal 2 after Step 3!)*
2. Optionally put a red dot on line `50` of `server/controllers/adminController.js` (`const csv = buildSubmissionsCsv(submissions);`), select a filter on `http://localhost:5173/dashboard` (e.g. **Hazards Only** or **Oakridge Residential - Phase 2**), and click **Export CSV**.
3. If using the red dot, check `req.query` in **Watch**, remove the red dot, and press **`F5`** so the `.csv` downloads.
4. Open the downloaded `safety-submissions-YYYY-MM-DD.csv` right inside **VS Code** (`File → Open File...`) to show the clean headers and filtered rows!

### Test 3 — Live Unauthenticated Guard (`HTTP 401`) & Final `npm test`
In VS Code Terminal 3:
```powershell
curl.exe -i "http://localhost:5000/api/admin/submissions/export"
npm test
```
- **Expected result:** `HTTP/1.1 401 Unauthorized` followed by `✔ pass 3, fail 0`.
- *(Optional if time < 23 min: commit locally on your branch with `git add server/middleware/validationMiddleware.js server/routes/adminRoutes.js server/package.json server/tests/csvExport.test.js; git commit -m "feat(admin): validate CSV export query filters and add unit tests"`.)*
- Leave VS Code visible with the green `npm test` output, then click **Stop** in **Bloom**.

---

## PART 4 — After Stopping Bloom

1. **Watch your entire `recording.mp4` start-to-finish** to confirm zero notifications, zero secrets/tokens, 15–30 min duration, and continuous VS Code workflow.
2. **Create the clean ZIP** using the Section I.2 PowerShell script in `WORKADA_CALIBRATION_GUIDE_V3.md` (setting `$src = "C:\Users\vaibh\Desktop\Project_RAS"`).
3. **Upload on the Workada Fix page:** Attach the untouched `recording.mp4`, `events.jsonl`, and `manifest.json` + your verified `.zip` + updated description.
