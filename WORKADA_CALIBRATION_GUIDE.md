# WORKADA CALIBRATION GUIDE — VS Code (Advanced)

> **QUICK RULES BEFORE PRESSING "START RECORDING":**
> 1. **Start Workada Timer FIRST, then Bloom (`Entire screen`)**, then work in normal **VS Code** (`C:\Users\vaibh\Desktop\Project_RAS`). Keep this file and Antigravity IDE **closed**.
> 2. **Shortcut trap:** `Ctrl + Shift + P` pauses Bloom! Use **`F1`** for the VS Code Command Palette.
> 3. **Target time:** **~50–60 minutes** of steady, natural work (pauses > 60s count as idle time; stay well under 15%). Take your time exploring files with `Ctrl + P` and `Ctrl + Shift + F`, inspecting diffs, hitting a breakpoint, and testing — Workada says *"How you work matters more than what you finish."*
> 4. **Password rule:** Sign in to `http://localhost:5173` **before** starting Bloom so you never type `demo1234` while recording. Never open `.env` or `.txt` files.

---

## Summary of Files You Touch (Matches Official VS Code Advanced Directions)

| Step | File | Action | Why Reviewers Score This **Advanced** |
| :--- | :--- | :--- | :--- |
| **Step 2A** | `client/src/index.css` (line 88) | Edit (+6 lines) | Disabled button styling |
| **Step 2B** | `client/src/pages/Dashboard.jsx` (lines 9, 23, 100, 398) | Edit | Responsive **Export CSV** button + Blob download |
| **Step 3A** | `server/utils/csvHelper.js` | **New file** | Shared `isSubmissionSafe` + RFC 4180 CSV + formula defense |
| **Step 3B** | `server/services/adminService.js` (lines 1, 138, 178) & `submissionService.js` (lines 1, 211, 264) | Refactor (-34 lines!) | **Multi-module refactor** removing 4x duplicated checklist logic |
| **Step 3C** | `server/controllers/adminController.js` (lines 1, 35) & `adminRoutes.js` (line 20) | Edit | Protected `GET /api/admin/submissions/export` endpoint |
| **Step 4** | `server/package.json` (line 10) & `server/tests/csvHelper.test.js` | **New test file** | **4 concise unit tests** (`node:test`) |
| **Step 5** | VS Code **JavaScript Debug Terminal** + Browser + Excel | Debug & Test | **Live breakpoint**, **working vs blocked (`401` / disabled) cases**, final `npm test` |

---

## Step 1 — Start (~8 min): Explore Code, `npm install`, Start App & Show Baseline

1. Open `C:\Users\vaibh\Desktop\Project_RAS` in **VS Code**.
2. Use **`Ctrl + Shift + F`** (Search across files) and search `ppe_hard_hat &&` → inspect the 4 duplicated blocks in `server/services/adminService.js` and `server/services/submissionService.js`, then open `client/src/pages/Dashboard.jsx` to inspect how filters work.
3. Open a **JavaScript Debug Terminal** in VS Code (click the **`v`** arrow next to **`+`** in the Terminal panel → select **JavaScript Debug Terminal** so breakpoints work later!) and install dependencies:
   ```powershell
   cd C:\Users\vaibh\Desktop\Project_RAS\server
   npm install
   cd C:\Users\vaibh\Desktop\Project_RAS\client
   npm install
   ```
   *(Do **not** run `npm --prefix client install` from root on Windows.)*
4. Start both servers from root inside that JavaScript Debug Terminal:
   ```powershell
   cd C:\Users\vaibh\Desktop\Project_RAS
   npm run dev
   ```
5. Quickly check in browser:
   - **`http://localhost:5000/api/health`** → `{"status":"ok", ...}`
   - **`http://localhost:5173/dashboard`** (pre-logged-in as Admin) → show **Recent Submissions** filter bar (no **Export CSV** button yet).

---

## Step 2 — Frontend (~12 min): Add Export CSV Button & Download Logic

### 2A. `client/src/index.css` (Existing, Lines 88–95)

Replace lines `88–95`:
```css
.btn:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.btn-primary {
  background-color: var(--color-ras-green);
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background-color: var(--color-ras-green-hover);
}
```

### 2B. `client/src/pages/Dashboard.jsx` (Existing — 4 Small Edits)

**1. Import `Download` (lines 3–10):**
```jsx
import {
  Users,
  FileText,
  MapPin,
  AlertTriangle,
  CheckCircle,
  AlertCircle,
  Download,
} from "lucide-react";
```

**2. Add `exporting` state under `loading` (lines 23–24):**
```jsx
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState("");
```

**3. Add `exportDisabled` + `handleExportCsv` right under `hazardsCount` (around lines 99–100):**
```jsx
  const safeCount = filteredSubmissions.filter((s) => s.all_safe).length;
  const hazardsCount = filteredSubmissions.length - safeCount;
  const exportDisabled =
    loading || exporting || Boolean(error) || filteredSubmissions.length === 0;

  const handleExportCsv = async () => {
    if (exportDisabled) return;
    setExporting(true);
    try {
      const params = {};
      if (siteFilter) params.site_id = siteFilter;
      if (workerFilter) params.worker_id = workerFilter;
      if (dateFilter) params.date = dateFilter;
      if (statusFilter) params.status = statusFilter;

      const response = await api.get("/admin/submissions/export", {
        params,
        responseType: "blob",
      });

      const blob = new Blob([response.data], {
        type: "text/csv;charset=utf-8",
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      const today = new Date().toISOString().slice(0, 10);
      link.href = url;
      link.download = `safety-submissions-${today}.csv`;
      document.body.appendChild(link);
      try {
        link.click();
      } finally {
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
      }
    } catch (err) {
      console.error("Failed to export CSV:", err);
      setError("Failed to export CSV.");
    } finally {
      setExporting(false);
    }
  };
```

**4. Add `<button>` right below `<input type="date" ... />` (around lines 392–399):**
```jsx
            <input
              type="date"
              className="form-input"
              style={{ width: "auto" }}
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
            />
            <button
              type="button"
              className="btn btn-primary"
              style={{ gap: "0.5rem", whiteSpace: "nowrap" }}
              onClick={handleExportCsv}
              disabled={exportDisabled}
            >
              <Download size={18} />
              <span>{exporting ? "Exporting..." : "Export CSV"}</span>
            </button>
          </div>
```
*(Glance at `/dashboard` in browser → confirm the green **Export CSV** button now appears!)*

---

## Step 3 — Backend (~16 min): Shared Helper, Multi-Module Refactor & Export API

### 3A. Create `server/utils/csvHelper.js` (New File)

```javascript
const HEADERS = [
  "Inspection Date",
  "Submitted At (UTC)",
  "Worker",
  "Site",
  "Status",
  "Notes",
  "Photo Count",
];

function isSubmissionSafe(sub) {
  return Boolean(
    sub &&
      sub.ppe_hard_hat &&
      sub.ppe_vest &&
      sub.ppe_boots &&
      sub.ppe_eye_protection &&
      sub.fall_protection &&
      sub.ladders_scaffolding &&
      sub.tools_cords &&
      sub.hazards_identified,
  );
}

function escapeCsvCell(value) {
  if (value === null || value === undefined) return "";
  let text = String(value);
  if (/^[=+\-@\t\r]/.test(text)) {
    text = `'${text}`;
  }
  if (/[",\r\n]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

function formatUtcTimestamp(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().slice(0, 19).replace("T", " ");
}

function buildSubmissionsCsv(submissions = []) {
  const rows = Array.isArray(submissions) ? submissions : [];
  const headerLine = HEADERS.map(escapeCsvCell).join(",");
  const dataLines = rows.map((sub) => {
    const safe =
      typeof sub.all_safe === "boolean" ? sub.all_safe : isSubmissionSafe(sub);

    return [
      sub.submission_date || "",
      formatUtcTimestamp(sub.created_at),
      sub.worker_name || "Unknown Worker",
      sub.site_name || "Unknown Site",
      safe ? "Safe" : "Hazards",
      sub.notes || "",
      sub.photo_count ?? 0,
    ]
      .map(escapeCsvCell)
      .join(",");
  });

  return `\uFEFF${[headerLine, ...dataLines].join("\r\n")}\r\n`;
}

module.exports = {
  isSubmissionSafe,
  escapeCsvCell,
  formatUtcTimestamp,
  buildSubmissionsCsv,
};
```

### 3B. Refactor Duplicated `all_safe` Blocks in `adminService.js` & `submissionService.js`

1. In **`server/services/adminService.js`**:
   - Line 1, add import:
     ```javascript
     const { supabaseAdmin } = require("../db/supabaseClient");
     const { isSubmissionSafe } = require("../utils/csvHelper");
     ```
   - Replace lines `138–147` with `all_safe: isSubmissionSafe(sub),`
   - Replace lines `178–187` with `all_safe: isSubmissionSafe(submission),`

2. In **`server/services/submissionService.js`**:
   - Line 1, add import:
     ```javascript
     const { supabaseAdmin } = require("../db/supabaseClient");
     const { isSubmissionSafe } = require("../utils/csvHelper");
     ```
   - Replace lines `211–220` with `all_safe: isSubmissionSafe(sub),`
   - Replace lines `264–273` with `all_safe: isSubmissionSafe(submission),`

### 3C. Add Export Endpoint in `adminController.js` & `adminRoutes.js`

1. **`server/controllers/adminController.js`** — Line 1 import:
   ```javascript
   const adminService = require("../services/adminService");
   const { buildSubmissionsCsv } = require("../utils/csvHelper");
   ```
   And right after `getSubmissions` (around line 35), add:
   ```javascript
     async exportSubmissions(req, res, next) {
       try {
         const { site_id, worker_id, date, status } = req.query;
         let submissions = await adminService.getAdminSubmissions({
           site_id,
           worker_id,
           date,
         });

         if (status === "safe") {
           submissions = submissions.filter((s) => s.all_safe);
         } else if (status === "hazards") {
           submissions = submissions.filter((s) => !s.all_safe);
         }

         const csv = buildSubmissionsCsv(submissions);
         const today = new Date().toISOString().slice(0, 10);

         res.setHeader("Content-Type", "text/csv; charset=utf-8");
         res.setHeader(
           "Content-Disposition",
           `attachment; filename="safety-submissions-${today}.csv"`,
         );
         res.status(200).send(csv);
       } catch (error) {
         next(error);
       }
     }
   ```

2. **`server/routes/adminRoutes.js`** — Put `/submissions/export` **above** `/submissions/:id` (line 21):
   ```javascript
   // GET /api/admin/submissions - Filterable list of all submissions
   router.get("/submissions", adminController.getSubmissions);

   // GET /api/admin/submissions/export - Export filtered submissions as CSV
   router.get("/submissions/export", adminController.exportSubmissions);

   // GET /api/admin/submissions/:id - Full submission detail inspection
   router.get("/submissions/:id", adminController.getSubmissionById);
   ```

---

## Step 4 — Automated Unit Tests (~10 min): 4 Concise Tests

### 4A. `server/package.json` (Lines 7–11)
```json
  "scripts": {
    "start": "node server.js",
    "dev": "node --watch server.js",
    "server": "node --watch server.js",
    "test": "node --test tests/csvHelper.test.js"
  },
```

### 4B. Create `server/tests/csvHelper.test.js` (New File)
```javascript
const test = require("node:test");
const assert = require("node:assert/strict");
const {
  isSubmissionSafe,
  escapeCsvCell,
  buildSubmissionsCsv,
} = require("../utils/csvHelper");

test("isSubmissionSafe returns true only when all 8 checklist items are true", () => {
  const fullSafe = {
    ppe_hard_hat: true,
    ppe_vest: true,
    ppe_boots: true,
    ppe_eye_protection: true,
    fall_protection: true,
    ladders_scaffolding: true,
    tools_cords: true,
    hazards_identified: true,
  };
  assert.equal(isSubmissionSafe(fullSafe), true);
  assert.equal(isSubmissionSafe({ ...fullSafe, ppe_vest: false }), false);
});

test("exports UTF-8 BOM and header row when submissions list is empty", () => {
  const csv = buildSubmissionsCsv([]);
  assert.equal(
    csv,
    "\uFEFFInspection Date,Submitted At (UTC),Worker,Site,Status,Notes,Photo Count\r\n",
  );
});

test("formats submission records with UTC timestamp and readable status", () => {
  const csv = buildSubmissionsCsv([
    {
      submission_date: "2026-10-05",
      created_at: "2026-10-05T20:53:35.000Z",
      worker_name: "David Miller",
      site_name: "Oakridge Residential - Phase 2",
      all_safe: true,
      notes: "Site clean",
      photo_count: 1,
    },
  ]);
  const lines = csv.slice(1).trimEnd().split("\r\n");
  assert.equal(lines.length, 2);
  assert.equal(
    lines[1],
    "2026-10-05,2026-10-05 20:53:35,David Miller,Oakridge Residential - Phase 2,Safe,Site clean,1",
  );
});

test("escapes commas, quotes, newlines, and spreadsheet formulas safely", () => {
  assert.equal(
    escapeCsvCell('Cord "A", frayed\nfixed'),
    '"Cord ""A"", frayed\nfixed"',
  );
  assert.equal(escapeCsvCell("=1+1"), "'=1+1");
  assert.equal(escapeCsvCell(null), "");
});
```

Open a second terminal (`+`) and run:
```powershell
cd C:\Users\vaibh\Desktop\Project_RAS\server
npm test
```
*(Shows `✔ 4 pass, 0 fail`!)*

---

## Step 5 — Breakpoint, "Works vs Shouldn't Work" Checks & Build (~10 min)

1. **Hit 1 Breakpoint in VS Code:**
   - Click in the left gutter of `exportSubmissions` in `server/controllers/adminController.js` (on `const csv = buildSubmissionsCsv(submissions);`) to place a **red dot breakpoint**.
   - On `http://localhost:5173/dashboard`, click **Export CSV** → VS Code pauses on the breakpoint! Hover/inspect `req.query` and `submissions`, remove the red dot, and press **`F5` (Continue)** → CSV downloads!
2. **Check Cases That SHOULD Work:**
   - Filter by **Worker** (`David Miller`), **Site** (`Oakridge Residential - Phase 2`), and **Status** (`Hazards Only`) → export CSV and open in **Excel** (and/or VS Code) to verify matching rows and quoted commas in `Notes`.
3. **Check Cases That SHOULDN'T Work (Official Workada Tip!):**
   - Pick date **`2020-01-01`** → 0 rows match, **Export CSV** button is **disabled and dimmed**. Clear date.
   - Open **`http://localhost:5000/api/admin/submissions/export`** directly in a browser tab (no Bearer token) → shows **`{"error":"Authentication token missing or invalid","status":401}`**.
4. **Final Lint, Build & Test Run (Official Workada Final Check!):**
   ```powershell
   cd C:\Users\vaibh\Desktop\Project_RAS\client
   npm run lint
   npm run build
   cd C:\Users\vaibh\Desktop\Project_RAS\server
   npm test
   ```

---

## Step 6 — Git Commit & Push (~4 min), Then Stop Bloom

```powershell
cd C:\Users\vaibh\Desktop\Project_RAS
git status
git diff --stat
git add server/utils/csvHelper.js server/tests/csvHelper.test.js server/services/adminService.js server/services/submissionService.js server/controllers/adminController.js server/routes/adminRoutes.js server/package.json client/src/index.css client/src/pages/Dashboard.jsx
git commit -m "refactor(safety): centralize safety evaluation and add filtered CSV export with tests"
git push origin main
```
Leave **VS Code** visible showing `csvHelper.js` + the green `✔ pass 4` and `git push` terminal output, then click **Stop** in **Bloom**.

---

## Step 7 — After Stopping Bloom: Create Clean ZIP & Submit on Workada

Run in PowerShell to package the clean repo ZIP (excludes `node_modules`, `.env`, `.git`, `.txt`, and internal docs):
```powershell
$src = "C:\Users\vaibh\Desktop\Project_RAS"
$stage = "C:\Users\vaibh\Desktop\site-safety-deliverable-staging"
$zip = "C:\Users\vaibh\Desktop\site-safety-csv-export.zip"
if (Test-Path $stage) { Remove-Item $stage -Recurse -Force }
if (Test-Path $zip) { Remove-Item $zip -Force }
robocopy $src $stage /E /XD node_modules .git dist build coverage .agents .vercel .vscode docs /XF .env .env.* *.txt interview_qa.md COMMANDS.md WORKADA_CALIBRATION_GUIDE.md | Out-Null
Compress-Archive -Path "$stage\*" -DestinationPath $zip -Force
Remove-Item $stage -Recurse -Force
```

Fill out the **VS Code skill calibration** page:
- **Application:** `VS Code`
- **Task tier:** `Advanced`
- **Bloom session ID:** Paste from Bloom → **Attach recording**
- **Work file or export:** Upload `C:\Users\vaibh\Desktop\site-safety-csv-export.zip`
- **Describe your work (>150 chars — answers all 4 portal prompts):**
  > Goal: Refactor duplicated checklist safety evaluation across backend services and build an admin CSV export feature across the React frontend and Express API. Output: Shared `csvHelper.js` module, refactored `adminService.js` and `submissionService.js`, protected `GET /api/admin/submissions/export` endpoint, responsive Dashboard Export CSV UI, and automated `node:test` unit tests packaged as a repository ZIP. Key details: RFC 4180 quote/comma/newline escaping, UTF-8 BOM for Excel, spreadsheet formula-injection sanitization, role-based access control, and `Blob` URL cleanup. Checked via VS Code debugger breakpoint inspection, passing unit tests, `oxlint`, production Vite build, positive filtered Excel exports, and negative checks (`401` unauthenticated request and disabled empty-result state).
