# EXACT FILE & LINE-NUMBER REFERENCE (Left Column = Exact VS Code Line #)

> **HOW TO READ THE LEFT COLUMN:**
> - **`103 + code`** (**`+` sign**) = **YOU TYPE THIS LINE** (and `103` is the exact line number you will see on the left side of VS Code!).
> - **`102   code`** (**blank space, no `+`**) = **ALREADY IN FILE — DO NOT RE-TYPE!** (Shown only so you can verify your line numbers match VS Code 100%.)

> **🔕 30-SECOND CHECK BEFORE STARTING BLOOM (SO NO NOTIFICATION RUINS IT):**
> 1. **Quit Muse & Chat/Tray Apps:** Right-click the **Muse** icon (and Slack/Discord/Teams/WhatsApp) in the Windows taskbar/system-tray near the clock → click **Quit / Exit** (or end Muse in Task Manager).
> 2. **Turn Windows Do Not Disturb ON:** Click the notification bell/clock in bottom-right of Windows → turn **Do not disturb ON** (or `Settings → System → Notifications → Do not disturb: ON`).
> 3. **Close Antigravity & `Project_RAS_reference`**, pre-login to `http://localhost:5173` in a clean browser window, never press `Ctrl + Shift + P` (use **`F1`**), and never open `.env` or `.txt` files.

---

## FILE 1 of 9 — `client/src/index.css` (Existing File)

1. First **DELETE lines `88` to `95`** (from `.btn-primary {` down to `}` of `.btn-primary:hover` — do **not** leave the old `.btn-primary:hover` behind!).
2. Type lines **`88` to `100`** (`+` lines below):

```text
 86   }
 87   
 88 + .btn:disabled {
 89 +   opacity: 0.55;
 90 +   cursor: not-allowed;
 91 + }
 92 + 
 93 + .btn-primary {
 94 +   background-color: var(--color-ras-green);
 95 +   color: white;
 96 + }
 97 + 
 98 + .btn-primary:hover:not(:disabled) {
 99 +   background-color: var(--color-ras-green-hover);
100 + }
101   
102   .btn-secondary {
```

---

## FILE 2 of 9 — `client/src/pages/Dashboard.jsx` (Existing File — 4 Spots Top to Bottom)

### Spot 1 — Line `10` (Import `Download`)
```text
  8     CheckCircle,
  9     AlertCircle,
 10 +   Download,
 11   } from "lucide-react";
 12   import api from "../services/api";
```

### Spot 2 — Line `25` (Add `exporting` state)
```text
 23     const [allWorkers, setAllWorkers] = useState([]);
 24     const [loading, setLoading] = useState(true);
 25 +   const [exporting, setExporting] = useState(false);
 26     const [error, setError] = useState("");
 27   
```

### Spot 3 — Lines `103` to `142` (Add `exportDisabled` & `handleExportCsv`)
```text
101     const safeCount = filteredSubmissions.filter((s) => s.all_safe).length;
102     const hazardsCount = filteredSubmissions.length - safeCount;
103 +   const exportDisabled =
104 +     loading || exporting || Boolean(error) || filteredSubmissions.length === 0;
105 + 
106 +   const handleExportCsv = async () => {
107 +     if (exportDisabled) return;
108 +     setExporting(true);
109 +     try {
110 +       const params = {};
111 +       if (siteFilter) params.site_id = siteFilter;
112 +       if (workerFilter) params.worker_id = workerFilter;
113 +       if (dateFilter) params.date = dateFilter;
114 +       if (statusFilter) params.status = statusFilter;
115 + 
116 +       const response = await api.get("/admin/submissions/export", {
117 +         params,
118 +         responseType: "blob",
119 +       });
120 + 
121 +       const blob = new Blob([response.data], {
122 +         type: "text/csv;charset=utf-8",
123 +       });
124 +       const url = window.URL.createObjectURL(blob);
125 +       const link = document.createElement("a");
126 +       const today = new Date().toISOString().slice(0, 10);
127 +       link.href = url;
128 +       link.download = `safety-submissions-${today}.csv`;
129 +       document.body.appendChild(link);
130 +       try {
131 +         link.click();
132 +       } finally {
133 +         document.body.removeChild(link);
134 +         window.URL.revokeObjectURL(url);
135 +       }
136 +     } catch (err) {
137 +       console.error("Failed to export CSV:", err);
138 +       setError("Failed to export CSV.");
139 +     } finally {
140 +       setExporting(false);
141 +     }
142 +   };
143     const chartData = {
144       labels: ["Safe", "Hazards"],
```

### Spot 4 — Lines `441` to `450` (Add Export CSV `<button>`)
```text
439                 onChange={(e) => setDateFilter(e.target.value)}
440               />
441 +             <button
442 +               type="button"
443 +               className="btn btn-primary"
444 +               style={{ gap: "0.5rem", whiteSpace: "nowrap" }}
445 +               onClick={handleExportCsv}
446 +               disabled={exportDisabled}
447 +             >
448 +               <Download size={18} />
449 +               <span>{exporting ? "Exporting..." : "Export CSV"}</span>
450 +             </button>
451             </div>
452           </div>
```

---

## FILE 3 of 9 — 🆕 CREATE NEW FILE `server/utils/csvHelper.js` (Lines `1` to `72`)

*(Right-click `server` → **New Folder** `utils` → Right-click `utils` → **New File** `csvHelper.js`)*

```text
  1 + const HEADERS = [
  2 +   "Inspection Date",
  3 +   "Submitted At (UTC)",
  4 +   "Worker",
  5 +   "Site",
  6 +   "Status",
  7 +   "Notes",
  8 +   "Photo Count",
  9 + ];
 10 + 
 11 + function isSubmissionSafe(sub) {
 12 +   return Boolean(
 13 +     sub &&
 14 +       sub.ppe_hard_hat &&
 15 +       sub.ppe_vest &&
 16 +       sub.ppe_boots &&
 17 +       sub.ppe_eye_protection &&
 18 +       sub.fall_protection &&
 19 +       sub.ladders_scaffolding &&
 20 +       sub.tools_cords &&
 21 +       sub.hazards_identified,
 22 +   );
 23 + }
 24 + 
 25 + function escapeCsvCell(value) {
 26 +   if (value === null || value === undefined) return "";
 27 +   let text = String(value);
 28 +   if (/^[=+\-@\t\r]/.test(text)) {
 29 +     text = `'${text}`;
 30 +   }
 31 +   if (/[",\r\n]/.test(text)) {
 32 +     return `"${text.replace(/"/g, '""')}"`;
 33 +   }
 34 +   return text;
 35 + }
 36 + 
 37 + function formatUtcTimestamp(value) {
 38 +   if (!value) return "";
 39 +   const date = new Date(value);
 40 +   if (Number.isNaN(date.getTime())) return "";
 41 +   return date.toISOString().slice(0, 19).replace("T", " ");
 42 + }
 43 + 
 44 + function buildSubmissionsCsv(submissions = []) {
 45 +   const rows = Array.isArray(submissions) ? submissions : [];
 46 +   const headerLine = HEADERS.map(escapeCsvCell).join(",");
 47 +   const dataLines = rows.map((sub) => {
 48 +     const safe =
 49 +       typeof sub.all_safe === "boolean" ? sub.all_safe : isSubmissionSafe(sub);
 50 + 
 51 +     return [
 52 +       sub.submission_date || "",
 53 +       formatUtcTimestamp(sub.created_at),
 54 +       sub.worker_name || "Unknown Worker",
 55 +       sub.site_name || "Unknown Site",
 56 +       safe ? "Safe" : "Hazards",
 57 +       sub.notes || "",
 58 +       sub.photo_count ?? 0,
 59 +     ]
 60 +       .map(escapeCsvCell)
 61 +       .join(",");
 62 +   });
 63 + 
 64 +   return `\uFEFF${[headerLine, ...dataLines].join("\r\n")}\r\n`;
 65 + }
 66 + 
 67 + module.exports = {
 68 +   isSubmissionSafe,
 69 +   escapeCsvCell,
 70 +   formatUtcTimestamp,
 71 +   buildSubmissionsCsv,
 72 + };
```

---

## FILE 4 of 9 — `server/services/adminService.js` (Existing File — 3 Spots)

### Spot 1 — Line `2` (Import `isSubmissionSafe`)
```text
  1   const { supabaseAdmin } = require("../db/supabaseClient");
  2 + const { isSubmissionSafe } = require("../utils/csvHelper");
  3   
  4   /**
```

### Spot 2 — Line `139` (First **DELETE lines `139` to `148`**, then type 1 line at `139`)
```text
137         tools_cords: sub.tools_cords,
138         hazards_identified: sub.hazards_identified,
139 +       all_safe: isSubmissionSafe(sub),
140         notes: sub.notes,
141         photo_count: sub.photos ? sub.photos.length : 0,
```

### Spot 3 — Line `170` (First **DELETE lines `170` to `179`**, then type 1 line at `170` — uses `submission`)
```text
168       return {
169         ...submission,
170 +       all_safe: isSubmissionSafe(submission),
171       };
172     }
```

---

## FILE 5 of 9 — `server/services/submissionService.js` (Existing File — 3 Spots)

### Spot 1 — Line `2` (Import `isSubmissionSafe`)
```text
  1   const { supabaseAdmin } = require("../db/supabaseClient");
  2 + const { isSubmissionSafe } = require("../utils/csvHelper");
  3   
  4   /**
```

### Spot 2 — Line `212` (First **DELETE lines `212` to `221`**, then type 1 line at `212`)
```text
210         site_name: sub.site?.name || "Unknown Site",
211         photo_count: sub.photos ? sub.photos.length : 0,
212 +       all_safe: isSubmissionSafe(sub),
213       }));
214     }
```

### Spot 3 — Line `256` (First **DELETE lines `256` to `265`**, then type 1 line at `256` — uses `submission`)
```text
254       return {
255         ...submission,
256 +       all_safe: isSubmissionSafe(submission),
257         photos: photos || [],
258       };
```

---

## FILE 6 of 9 — `server/controllers/adminController.js` (Existing File — 2 Spots)

### Spot 1 — Line `2` (Import `buildSubmissionsCsv`)
```text
  1   const adminService = require("../services/adminService");
  2 + const { buildSubmissionsCsv } = require("../utils/csvHelper");
  3   
  4   class AdminController {
```

### Spot 2 — Lines `37` to `65` (Add `exportSubmissions` method — Breakpoint later goes on **Line `52`**!)
```text
 34       }
 35     }
 36   
 37 +   async exportSubmissions(req, res, next) {
 38 +     try {
 39 +       const { site_id, worker_id, date, status } = req.query;
 40 +       let submissions = await adminService.getAdminSubmissions({
 41 +         site_id,
 42 +         worker_id,
 43 +         date,
 44 +       });
 45 + 
 46 +       if (status === "safe") {
 47 +         submissions = submissions.filter((s) => s.all_safe);
 48 +       } else if (status === "hazards") {
 49 +         submissions = submissions.filter((s) => !s.all_safe);
 50 +       }
 51 + 
 52 +       const csv = buildSubmissionsCsv(submissions);
 53 +       const today = new Date().toISOString().slice(0, 10);
 54 + 
 55 +       res.setHeader("Content-Type", "text/csv; charset=utf-8");
 56 +       res.setHeader(
 57 +         "Content-Disposition",
 58 +         `attachment; filename="safety-submissions-${today}.csv"`,
 59 +       );
 60 +       res.status(200).send(csv);
 61 +     } catch (error) {
 62 +       next(error);
 63 +     }
 64 +   }
 65 + 
 66     async getSubmissionById(req, res, next) {
 67       try {
```

---

## FILE 7 of 9 — `server/routes/adminRoutes.js` (Existing File — Lines `22` to `24`)

> **⚠️ CRITICAL:** Must go on **Lines `22–23`** (**ABOVE** `/submissions/:id` on Line `26`), **NOT** at the bottom of the file!

```text
 19   // GET /api/admin/submissions - Filterable list of all submissions
 20   router.get("/submissions", adminController.getSubmissions);
 21   
 22 + // GET /api/admin/submissions/export - Export filtered submissions as CSV
 23 + router.get("/submissions/export", adminController.exportSubmissions);
 24 + 
 25   // GET /api/admin/submissions/:id - Full submission detail inspection
 26   router.get("/submissions/:id", adminController.getSubmissionById);
 27   
```

*(After saving `adminRoutes.js`, restart `node server.js` in Terminal 1: `Ctrl + C` → `node server.js`.)*

---

## FILE 8 of 9 — `server/package.json` (Existing File — Add comma on Line `10` + Line `11`)

```text
  7     "scripts": {
  8       "start": "node server.js",
  9       "dev": "node --watch server.js",
 10 +     "server": "node --watch server.js",
 11 +     "test": "node --test tests/csvHelper.test.js"
 12     },
 13     "keywords": [
```

---

## FILE 9 of 9 — 🆕 CREATE NEW FILE `server/tests/csvHelper.test.js` (Lines `1` to `59`)

*(Right-click `server` → **New Folder** `tests` → Right-click `tests` → **New File** `csvHelper.test.js`)*

```text
  1 + const test = require("node:test");
  2 + const assert = require("node:assert/strict");
  3 + const {
  4 +   isSubmissionSafe,
  5 +   escapeCsvCell,
  6 +   buildSubmissionsCsv,
  7 + } = require("../utils/csvHelper");
  8 + 
  9 + test("isSubmissionSafe returns true only when all 8 checklist items are true", () => {
 10 +   const fullSafe = {
 11 +     ppe_hard_hat: true,
 12 +     ppe_vest: true,
 13 +     ppe_boots: true,
 14 +     ppe_eye_protection: true,
 15 +     fall_protection: true,
 16 +     ladders_scaffolding: true,
 17 +     tools_cords: true,
 18 +     hazards_identified: true,
 19 +   };
 20 +   assert.equal(isSubmissionSafe(fullSafe), true);
 21 +   assert.equal(isSubmissionSafe({ ...fullSafe, ppe_vest: false }), false);
 22 + });
 23 + 
 24 + test("exports UTF-8 BOM and header row when submissions list is empty", () => {
 25 +   const csv = buildSubmissionsCsv([]);
 26 +   assert.equal(
 27 +     csv,
 28 +     "\uFEFFInspection Date,Submitted At (UTC),Worker,Site,Status,Notes,Photo Count\r\n",
 29 +   );
 30 + });
 31 + 
 32 + test("formats submission records with UTC timestamp and readable status", () => {
 33 +   const csv = buildSubmissionsCsv([
 34 +     {
 35 +       submission_date: "2026-10-05",
 36 +       created_at: "2026-10-05T20:53:35.000Z",
 37 +       worker_name: "David Miller",
 38 +       site_name: "Oakridge Residential - Phase 2",
 39 +       all_safe: true,
 40 +       notes: "Site clean",
 41 +       photo_count: 1,
 42 +     },
 43 +   ]);
 44 +   const lines = csv.slice(1).trimEnd().split("\r\n");
 45 +   assert.equal(lines.length, 2);
 46 +   assert.equal(
 47 +     lines[1],
 48 +     "2026-10-05,2026-10-05 20:53:35,David Miller,Oakridge Residential - Phase 2,Safe,Site clean,1",
 49 +   );
 50 + });
 51 + 
 52 + test("escapes commas, quotes, newlines, and spreadsheet formulas safely", () => {
 53 +   assert.equal(
 54 +     escapeCsvCell('Cord "A", frayed\nfixed'),
 55 +     '"Cord ""A"", frayed\nfixed"',
 56 +   );
 57 +   assert.equal(escapeCsvCell("=1+1"), "'=1+1");
 58 +   assert.equal(escapeCsvCell(null), "");
 59 + });
```

---

## Quick Terminal Commands Summary

1. **Start (2 Terminals):**
   - **Terminal 1 (`JavaScript Debug Terminal`):** `cd server` → `npm install` → `node server.js`
   - **Terminal 2 (Normal `+`):** `cd client` → `npm install` → `npm run dev`
2. **After File 7 (Reload Backend):** In Terminal 1 → `Ctrl + C` → `node server.js`
3. **After File 9 (Run Tests, Lint & Build in 3rd `+` Terminal):**
   - `cd C:\Users\vaibh\Desktop\Project_RAS\server` → `npm test` (`✔ pass 4`)
   - Breakpoint on **Line `52`** of `adminController.js` (`const csv = buildSubmissionsCsv(submissions);`) → click **Export CSV** → hover `submissions` → remove red dot → press **`F5`**
   - Test filters in browser + open CSV in Excel + check `2020-01-01` disabled button + check `http://localhost:5000/api/admin/submissions/export` (`401`)
   - `cd C:\Users\vaibh\Desktop\Project_RAS\client` → `npm run lint` → `npm run build`
   - `cd C:\Users\vaibh\Desktop\Project_RAS\server` → `npm test`
4. **Git Commit & Push:**
   ```powershell
   cd C:\Users\vaibh\Desktop\Project_RAS
   git status
   git add server/utils/csvHelper.js server/tests/csvHelper.test.js server/services/adminService.js server/services/submissionService.js server/controllers/adminController.js server/routes/adminRoutes.js server/package.json client/src/index.css client/src/pages/Dashboard.jsx
   git commit -m "refactor(safety): centralize safety evaluation and add filtered CSV export with tests"
   git push origin main
   ```
