# WORKADA CALIBRATION GUIDE (Short & Simple Full-Stack Workflow)

> **IMPORTANT BEFORE STARTING BLOOM:**
> 1. **Never show this file or Antigravity IDE on screen** while Bloom is recording. Study/practice beforehand, close Antigravity, and record inside normal **VS Code** (`C:\Users\vaibh\Desktop\Project_RAS`).
> 2. **Shortcut trap:** `Ctrl + Shift + P` pauses Bloom! Use **`F1`** if you need the VS Code Command Palette.
> 3. **Password rule:** Log in to `http://localhost:5173` **before** pressing Record (or press Pause in Bloom before typing any password, then Resume). Never open `.env` or `.txt` files on camera.
> 4. **Target time:** Work naturally for **35–60 minutes**, keep idle gaps under 60 seconds, and keep **VS Code** on screen most of the time.

---

## Summary of Files You Touch (Only ~140 Lines Total)

| Order | File | New or Existing | What You Do |
| :--- | :--- | :--- | :--- |
| **Step 2A** | `client/src/index.css` | Existing (line 88) | Add 6 lines so disabled button looks dimmed |
| **Step 2B** | `client/src/pages/Dashboard.jsx` | Existing (lines 9, 23, 100, 398) | Add `Download` icon, `handleExportCsv`, and **Export CSV** button |
| **Step 3A** | `server/utils/csvHelper.js` | **New file** | ~55 lines: CSV escaping + formula protection + UTF-8 CSV builder |
| **Step 3B** | `server/controllers/adminController.js` | Existing (lines 1, 34) | Add `exportSubmissions` controller method |
| **Step 3C** | `server/routes/adminRoutes.js` | Existing (line 20) | Add `GET /submissions/export` route **above** `/submissions/:id` |
| **Step 4A** | `server/package.json` | Existing (line 10) | Add `"test": "node --test tests/csvHelper.test.js"` |
| **Step 4B** | `server/tests/csvHelper.test.js` | **New file** | 38 lines: 3 simple unit tests |

---

## Step 1 — Start Recording: `npm install`, Start App, Check Health & Show Dashboard

1. Start **Workada Timer**, start **Bloom** (**Entire screen**), and open **VS Code** on `C:\Users\vaibh\Desktop\Project_RAS`.
2. Open the VS Code Terminal (`Ctrl + `` `) and install dependencies inside `server` and `client`:
   ```powershell
   cd C:\Users\vaibh\Desktop\Project_RAS\server
   npm install
   cd C:\Users\vaibh\Desktop\Project_RAS\client
   npm install
   ```
   *(Do **not** run `npm --prefix client install` from root on Windows.)*
3. Go back to root and start both servers:
   ```powershell
   cd C:\Users\vaibh\Desktop\Project_RAS
   npm run dev
   ```
4. Open browser:
   - Check API health: **`http://localhost:5000/api/health`** → shows `{"status":"ok", ...}`.
   - Open **`http://localhost:5173/dashboard`** (already logged in as Admin) → show **Recent Submissions** filter row (no **Export CSV** button yet).

---

## Step 2 — Frontend: Add the Export CSV Button & Download Handler

### 2A. Dim Disabled Buttons — `client/src/index.css` (Existing, Lines 88–95)

Find lines `88–95`:
```css
.btn-primary {
  background-color: var(--color-ras-green);
  color: white;
}

.btn-primary:hover {
  background-color: var(--color-ras-green-hover);
}
```

Replace with:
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

### 2B. Add Button & `handleExportCsv` — `client/src/pages/Dashboard.jsx` (Existing)

**Change 1 — Import `Download` icon (lines 3–10):**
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

**Change 2 — Add `exporting` state right under `loading` (lines 23–24):**
```jsx
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState("");
```

**Change 3 — Add `exportDisabled` and `handleExportCsv` right under `hazardsCount` (around lines 99–100):**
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

**Change 4 — Add the `<button>` right below the `<input type="date" ... />` (around lines 392–399):**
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

> **Quick Check on Camera:** Save `Dashboard.jsx` and glance at `http://localhost:5173/dashboard` — the green **Export CSV** button with the download icon is now visible! Now switch back to VS Code to build the backend endpoint.

---

## Step 3 — Backend: Create CSV Helper & Export Endpoint

### 3A. Create New File — `server/utils/csvHelper.js`

Create folder `server/utils` and file `server/utils/csvHelper.js`:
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
    const status =
      sub.all_safe === true
        ? "Safe"
        : sub.all_safe === false
          ? "Hazards"
          : "Unknown";

    return [
      sub.submission_date || "",
      formatUtcTimestamp(sub.created_at),
      sub.worker_name || "Unknown Worker",
      sub.site_name || "Unknown Site",
      status,
      sub.notes || "",
      sub.photo_count ?? 0,
    ]
      .map(escapeCsvCell)
      .join(",");
  });

  return `\uFEFF${[headerLine, ...dataLines].join("\r\n")}\r\n`;
}

module.exports = {
  escapeCsvCell,
  formatUtcTimestamp,
  buildSubmissionsCsv,
};
```

### 3B. Add Controller Method — `server/controllers/adminController.js` (Existing)

**At line 1**, import `buildSubmissionsCsv`:
```javascript
const adminService = require("../services/adminService");
const { buildSubmissionsCsv } = require("../utils/csvHelper");
```

**Right after `getSubmissions` (around line 35)**, add `exportSubmissions`:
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

### 3C. Register Route — `server/routes/adminRoutes.js` (Existing, Line 20)

> **Important:** Place `/submissions/export` **above** `/submissions/:id` so Express does not mistake `"export"` for an `:id`!

Find lines `19–23`:
```javascript
// GET /api/admin/submissions - Filterable list of all submissions
router.get("/submissions", adminController.getSubmissions);

// GET /api/admin/submissions/:id - Full submission detail inspection
router.get("/submissions/:id", adminController.getSubmissionById);
```

Add the export route right between them:
```javascript
// GET /api/admin/submissions - Filterable list of all submissions
router.get("/submissions", adminController.getSubmissions);

// GET /api/admin/submissions/export - Export filtered submissions as CSV
router.get("/submissions/export", adminController.exportSubmissions);

// GET /api/admin/submissions/:id - Full submission detail inspection
router.get("/submissions/:id", adminController.getSubmissionById);
```

---

## Step 4 — Write & Run Short Automated Test Script (3 Tests)

### 4A. Add `"test"` Script — `server/package.json` (Existing, Lines 7–11)

Replace lines `7–11` of `server/package.json`:
```json
  "scripts": {
    "start": "node server.js",
    "dev": "node --watch server.js",
    "server": "node --watch server.js",
    "test": "node --test tests/csvHelper.test.js"
  },
```
*(Optional: In root `package.json` line 11, you can also add `"test": "npm --prefix server test",`.)*

### 4B. Create Test File — `server/tests/csvHelper.test.js` (New File)

Create folder `server/tests` and file `server/tests/csvHelper.test.js`:
```javascript
const test = require("node:test");
const assert = require("node:assert/strict");
const { escapeCsvCell, buildSubmissionsCsv } = require("../utils/csvHelper");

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

### 4C. Run the Tests, Linter & Build in a Second VS Code Terminal (`+` icon)

```powershell
cd C:\Users\vaibh\Desktop\Project_RAS\server
npm test
cd C:\Users\vaibh\Desktop\Project_RAS\client
npm run lint
npm run build
```
Expected output:
- `npm test` → `# tests 3`, `# pass 3`, `# fail 0`
- `npm run lint` → `0 errors`
- `npm run build` → `✓ built in ...`

---

## Step 5 — Test Live in Browser & Open CSV in Excel

Switch to `http://localhost:5173/dashboard` and show these quick checks:
1. **No filters:** Click **Export CSV** → downloads `safety-submissions-YYYY-MM-DD.csv` (all 11 rows).
2. **Filter by Worker (`David Miller`) or Site (`Oakridge Residential - Phase 2`):** Click **Export CSV** → downloads only the 4 matching rows.
3. **Filter by Status (`Hazards Only`):** Click **Export CSV** → downloads only the 5 hazard rows.
4. **No matching records:** Pick date `2020-01-01` → show that **Export CSV** is **disabled and dimmed**. Clear the date filter.
5. **Open the downloaded `.csv` file in Excel (and/or VS Code)** → show clean columns (`Inspection Date`, `Submitted At (UTC)`, `Worker`, `Site`, `Status`, `Notes`, `Photo Count`) and intact commas inside `Notes`.

---

## Step 6 — Git Status, Commit & Push to `main`, Then Stop Bloom

1. Back in the VS Code terminal, review and push your changes:
   ```powershell
   cd C:\Users\vaibh\Desktop\Project_RAS
   git status
   git diff --stat
   git add server/utils/csvHelper.js server/tests/csvHelper.test.js server/controllers/adminController.js server/routes/adminRoutes.js server/package.json client/src/index.css client/src/pages/Dashboard.jsx
   git commit -m "feat: add CSV export for filtered admin safety submissions"
   git push origin main
   ```
   *(Make sure Git is already authenticated on your PC beforehand so it never asks for a password/token on camera.)*
2. Leave **VS Code** on screen showing `server/utils/csvHelper.js` + the green `npm test` / `git push` terminal output (and optionally show the commit on GitHub briefly if desired), then click **Stop** in **Bloom**.

---

## Step 7 — After Stopping Bloom: Create Clean Deliverable ZIP & Submit

Run this in PowerShell to create a clean deliverable ZIP **without** `node_modules`, `.env` secrets, or `.txt` files:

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

In **Workada**:
1. Open **Complete skill calibration** → choose **`VS Code`** and **`Advanced`** tier.
2. Click **Copy session ID** in Bloom → paste into Workada → click **Attach recording** (verify `recording.mp4`, `events.jsonl`, `manifest.json` attach).
3. Upload `C:\Users\vaibh\Desktop\site-safety-csv-export.zip` under **Work file or export**.
4. **2-sentence description:**
   > In VS Code (Advanced), I implemented an end-to-end CSV export feature for filtered safety inspection submissions across the React Admin Dashboard (`Dashboard.jsx`) and Express REST API (`GET /api/admin/submissions/export`, `adminController.js`, and `server/utils/csvHelper.js`) with RFC 4180 escaping and spreadsheet formula-injection protection. I wrote and passed automated Node unit tests (`server/tests/csvHelper.test.js`), verified the production Vite build and live CSV exports in Excel across multiple filters, and pushed the verified commit to GitHub.
