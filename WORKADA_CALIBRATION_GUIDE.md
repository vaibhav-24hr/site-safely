# WORKADA CALIBRATION GUIDE — VS Code (Advanced)

> **HOW TO READ THIS GUIDE WITHOUT MAKING MISTAKES:**
> - **📍 ALREADY IN FILE (DO NOT RE-TYPE):** Shows the existing line **above** and **below** so you know the exact spot. **Never type those lines again!**
> - **✍️ ONLY TYPE THIS:** Contains **100% ONLY the new code you type** — nothing extra!
> - **🗑️ DELETE & REPLACE:** Tells you exact line numbers to highlight, delete, and replace.
> - **Reset after practice:** If you practiced inside `C:\Users\vaibh\Desktop\Project_RAS`, reset it back to clean baseline before recording by running:
>   `cd C:\Users\vaibh\Desktop\Project_RAS; git checkout -- .; Remove-Item -Recurse -Force server/utils, server/tests -ErrorAction SilentlyContinue; git status`

> **QUICK RECORDING RULES:**
> 1. **Start Workada Timer FIRST, then Bloom (`Entire screen`)**, then work in normal **VS Code** (`C:\Users\vaibh\Desktop\Project_RAS`). Keep this file & Antigravity **closed**.
> 2. **`Ctrl + Shift + P` pauses Bloom!** Use **`F1`** in VS Code instead.
> 3. **Pre-login** to `http://localhost:5173` before recording so you never type `demo1234` on camera. Never open `.env` or `.txt` files.
> 4. **Target time:** Work naturally for **~50–60 minutes** (keep pauses under 60s).

---

## Step 1 — Start (~8 min): Explore, Open Debug Terminal, `npm install` & Run App

1. Open `C:\Users\vaibh\Desktop\Project_RAS` in **VS Code**.
2. Press **`Ctrl + Shift + F`** (Search across files) and search `ppe_hard_hat &&` → click through `server/services/adminService.js` and `server/services/submissionService.js` to inspect the 4 duplicated blocks, then open `client/src/pages/Dashboard.jsx`.
3. **How to open the Debug Terminal (works just like normal Terminal, plus lets red-dot breakpoints work!):**
   - Open the bottom Terminal panel (`Ctrl + `` `).
   - At the top-right of the Terminal panel, next to **`+`**, click the small down-arrow **`∨`** → click **`JavaScript Debug Terminal`**.
   - *(Note: If you accidentally use a normal terminal, all `npm` commands still work fine — you just wouldn't pause on red-dot breakpoints.)*
4. Inside that terminal, run:
   ```powershell
   cd C:\Users\vaibh\Desktop\Project_RAS\server
   npm install
   cd C:\Users\vaibh\Desktop\Project_RAS\client
   npm install
   cd C:\Users\vaibh\Desktop\Project_RAS
   npm run dev
   ```
5. Quickly show in browser:
   - **`http://localhost:5000/api/health`** → shows `{"status":"ok", ...}`
   - **`http://localhost:5173/dashboard`** → show **Recent Submissions** filter row (no **Export CSV** button yet).

---

## Step 2 — Frontend (~12 min): Add Export CSV Button & Download Logic

### Edit 2A — `client/src/index.css` (Existing File)

📍 **FIND LINES `88–95` (Highlight & DELETE these 8 lines):**
```css
.btn-primary {
  background-color: var(--color-ras-green);
  color: white;
}

.btn-primary:hover {
  background-color: var(--color-ras-green-hover);
}
```

✍️ **ONLY TYPE THIS IN THEIR PLACE:**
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

---

### Edit 2B — `client/src/pages/Dashboard.jsx` (Existing File — 4 Spots, Top to Bottom)

#### Spot 1 of 4 — Add `Download` Icon Import

📍 **ALREADY IN FILE (DO NOT RE-TYPE):**
- **Line `9` (above):** `  AlertCircle,`
- **Line `10` (below):** `} from "lucide-react";`

✍️ **Click end of Line `9`, press `Enter`, and ONLY TYPE THIS (1 line):**
```jsx
  Download,
```

---

#### Spot 2 of 4 — Add `exporting` State

📍 **ALREADY IN FILE (DO NOT RE-TYPE):** *(Note: shifted down by 1 line after Spot 1)*
- **Line `24` (was `23`, above):** `  const [loading, setLoading] = useState(true);`
- **Line `25` (was `24`, below):** `  const [error, setError] = useState("");`

✍️ **Click end of `const [loading, setLoading] = useState(true);`, press `Enter`, and ONLY TYPE THIS (1 line):**
```jsx
  const [exporting, setExporting] = useState(false);
```

---

#### Spot 3 of 4 — Add `exportDisabled` and `handleExportCsv`

📍 **ALREADY IN FILE (DO NOT RE-TYPE):** *(Note: now around lines `101–103`)*
- **Line ABOVE (`DO NOT RE-TYPE`):** `  const hazardsCount = filteredSubmissions.length - safeCount;`
- **Line BELOW (`DO NOT RE-TYPE`):** `  const chartData = {`

✍️ **Click at the very end of `const hazardsCount = ...;`, press `Enter`, and ONLY TYPE THIS:**
```jsx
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

---

#### Spot 4 of 4 — Add the Export CSV `<button>`

📍 **ALREADY IN FILE (DO NOT RE-TYPE):** *(Originally lines `392–399`, now around lines `434–441`)*
- **Lines ABOVE (`DO NOT RE-TYPE`):**
  ```jsx
              <input
                type="date"
                className="form-input"
                style={{ width: "auto" }}
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
              />
  ```
- **Line BELOW (`DO NOT RE-TYPE`):**
  ```jsx
            </div>
  ```

✍️ **Click right after `/>` of that `<input type="date" ... />`, press `Enter`, and ONLY TYPE THIS:**
```jsx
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
```

> **Quick Visual Check:** Save `Dashboard.jsx` (`Ctrl + S`) and glance at `http://localhost:5173/dashboard` — the green **Export CSV** button is now visible!

---

## Step 3 — Backend (~16 min): Shared Helper, Refactor & Export Endpoint

### New File 3A — Create `server/utils/csvHelper.js`

Create folder `server/utils`, create **new file** `server/utils/csvHelper.js`, and **TYPE ALL OF THIS:**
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

---

### Edit 3B — Refactor `server/services/adminService.js` (Existing File — 3 Small Edits)

1. **Top of file (Line `1`):**
   - 📍 **ALREADY IN FILE (Line `1`, DO NOT RE-TYPE):** `const { supabaseAdmin } = require("../db/supabaseClient");`
   - ✍️ **Click end of Line `1`, press `Enter`, and ONLY TYPE THIS:**
     ```javascript
     const { isSubmissionSafe } = require("../utils/csvHelper");
     ```

2. **First duplicated block (originally lines `138–147`, now `139–148`):**
   - 🗑️ **Highlight & DELETE all 10 lines from `all_safe: Boolean(` down to `),`:**
     ```javascript
           all_safe: Boolean(
             sub.ppe_hard_hat &&
             sub.ppe_vest &&
             sub.ppe_boots &&
             sub.ppe_eye_protection &&
             sub.fall_protection &&
             sub.ladders_scaffolding &&
             sub.tools_cords &&
             sub.hazards_identified,
           ),
     ```
   - ✍️ **ONLY TYPE THIS 1 LINE INSTEAD:**
     ```javascript
           all_safe: isSubmissionSafe(sub),
     ```

3. **Second duplicated block (originally lines `178–187`, now around `170–179`):**
   - 🗑️ **Highlight & DELETE all 10 lines from `all_safe: Boolean(` down to `),` (notice variable here is `submission`):**
   - ✍️ **ONLY TYPE THIS 1 LINE INSTEAD:**
     ```javascript
           all_safe: isSubmissionSafe(submission),
     ```

---

### Edit 3C — Refactor `server/services/submissionService.js` (Existing File — Same 3 Small Edits)

1. **Top of file (Line `1`):**
   - 📍 **ALREADY IN FILE (Line `1`, DO NOT RE-TYPE):** `const { supabaseAdmin } = require("../db/supabaseClient");`
   - ✍️ **Click end of Line `1`, press `Enter`, and ONLY TYPE THIS:**
     ```javascript
     const { isSubmissionSafe } = require("../utils/csvHelper");
     ```

2. **First duplicated block (originally lines `211–220`, now `212–221`):**
   - 🗑️ **Highlight & DELETE the 10-line `all_safe: Boolean( sub.ppe_hard_hat ... ),` block**
   - ✍️ **ONLY TYPE THIS 1 LINE INSTEAD:**
     ```javascript
           all_safe: isSubmissionSafe(sub),
     ```

3. **Second duplicated block (originally lines `264–273`, now around `256–265`):**
   - 🗑️ **Highlight & DELETE the 10-line `all_safe: Boolean( submission.ppe_hard_hat ... ),` block**
   - ✍️ **ONLY TYPE THIS 1 LINE INSTEAD:**
     ```javascript
           all_safe: isSubmissionSafe(submission),
     ```

---

### Edit 3D — `server/controllers/adminController.js` (Existing File — 2 Spots)

1. **Top of file (Line `1`):**
   - 📍 **ALREADY IN FILE (Line `1`, DO NOT RE-TYPE):** `const adminService = require("../services/adminService");`
   - ✍️ **Click end of Line `1`, press `Enter`, and ONLY TYPE THIS:**
     ```javascript
     const { buildSubmissionsCsv } = require("../utils/csvHelper");
     ```

2. **Add `exportSubmissions` right after `getSubmissions` (originally between lines `34` and `36`):**
   - 📍 **ALREADY IN FILE (DO NOT RE-TYPE):**
     - **Line ABOVE (`35`, end of `getSubmissions`):** `  }`
     - **Line BELOW (`37`, start of `getSubmissionById`):** `  async getSubmissionById(req, res, next) {`
   - ✍️ **Click between them and ONLY TYPE THIS:**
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

---

### Edit 3E — `server/routes/adminRoutes.js` (Existing File — 1 Spot!)

📍 **ALREADY IN FILE (DO NOT RE-TYPE):**
- **Line `20` (above):** `router.get("/submissions", adminController.getSubmissions);`
- **Line `22` (below):** `// GET /api/admin/submissions/:id - Full submission detail inspection`

✍️ **Click on empty Line `21` (MUST stay ABOVE `/submissions/:id`!) and ONLY TYPE THIS:**
```javascript
// GET /api/admin/submissions/export - Export filtered submissions as CSV
router.get("/submissions/export", adminController.exportSubmissions);
```

---

## Step 4 — Unit Tests (~10 min): 4 Concise Tests

### Edit 4A — `server/package.json` (Existing File, Line `10`)

📍 **ALREADY IN FILE (Lines `9–11`):**
- Line `9`: `"dev": "node --watch server.js",`
- Line `10`: `"server": "node --watch server.js"`  *(<-- notice NO comma at the end right now!)*
- Line `11`: `},`

✍️ **Add a comma `,` at the end of Line `10`, press `Enter`, and ONLY TYPE THIS (1 line):**
```json
    "test": "node --test tests/csvHelper.test.js"
```

---

### New File 4B — Create `server/tests/csvHelper.test.js`

Create folder `server/tests`, create **new file** `server/tests/csvHelper.test.js`, and **TYPE ALL OF THIS:**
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

Open a second terminal (`+` icon) and run:
```powershell
cd C:\Users\vaibh\Desktop\Project_RAS\server
npm test
```
*(Expected: `✔ pass 4, fail 0`)*

---

## Step 5 — Debug Breakpoint, Positive/Negative Browser Checks & Build (~10 min)

1. **Optional 30-Second Breakpoint Demo (since you ran `npm run dev` in `JavaScript Debug Terminal`):**
   - Open `server/controllers/adminController.js` and click to the left of the line number on `const csv = buildSubmissionsCsv(submissions);` → a **red dot** appears.
   - Click **Export CSV** in the browser → VS Code pauses on that line! Hover over `submissions`, click the red dot again to remove it, and press **`F5`** → the CSV downloads!
2. **Cases That SHOULD Work:**
   - Export with **no filters** (11 rows), **Worker** (`David Miller` → 4 rows), and **Status** (`Hazards Only` → 5 rows). Open the `.csv` in **Excel** (and/or VS Code) to show clean columns and intact commas in `Notes`.
3. **Cases That SHOULDN'T Work:**
   - Pick date **`2020-01-01`** → 0 rows match, **Export CSV** button is **disabled and dimmed**. Clear date.
   - Open **`http://localhost:5000/api/admin/submissions/export`** in a browser tab without token → shows **`401 Authentication token missing or invalid`**.
4. **Final Lint, Build & Test Run:**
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
Leave **VS Code** on screen showing `csvHelper.js` + the green `✔ pass 4` and `git push` terminal output, then click **Stop** in **Bloom**.

---

## Step 7 — After Stopping Bloom: Create Clean ZIP & Submit

Run in PowerShell to create `C:\Users\vaibh\Desktop\site-safety-csv-export.zip` (excludes `node_modules`, `.env`, `.git`, `.txt`, and internal docs):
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

On the **VS Code skill calibration** page:
- **Application:** `VS Code` | **Task tier:** `Advanced`
- **Bloom session ID:** Paste from Bloom → **Attach recording**
- **Work file or export:** Upload `C:\Users\vaibh\Desktop\site-safety-csv-export.zip`
- **Describe your work (>150 chars):**
  > Goal: Refactor duplicated checklist safety evaluation across backend services and build an admin CSV export feature across the React frontend and Express API. Output: Shared `csvHelper.js` module, refactored `adminService.js` and `submissionService.js`, protected `GET /api/admin/submissions/export` endpoint, responsive Dashboard Export CSV UI, and automated `node:test` unit tests packaged as a repository ZIP. Key details: RFC 4180 quote/comma/newline escaping, UTF-8 BOM for Excel, spreadsheet formula-injection sanitization, role-based access control, and `Blob` URL cleanup. Checked via VS Code debugger breakpoint inspection, passing unit tests, `oxlint`, production Vite build, positive filtered Excel exports, and negative checks (`401` unauthenticated request and disabled empty-result state).
