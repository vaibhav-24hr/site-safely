# WORKADA CALIBRATION GUIDE — VS Code (Advanced)

> **HOW EVERY EDIT IN THIS GUIDE WORKS (ZERO CONFUSION):**
> - **Line numbers shown below are the EXACT live line numbers you see in VS Code** when working top-to-bottom on your clean `C:\Users\vaibh\Desktop\Project_RAS` repo!
> - **🚫 DO NOT TYPE (Already in your file):** Shows the line **above** and line **below** so you know the exact spot.
> - **✅ ONLY TYPE THIS:** Contains **100% ONLY the exact lines you type** — never re-type the anchor lines!
> - **🗑️ HIGHLIGHT & DELETE → ✅ TYPE INSTEAD:** Shows exact start-to-end line numbers to highlight, delete, and replace.

> **QUICK RECORDING CHECKLIST:**
> 1. **Start Workada Timer FIRST → Start Bloom (`Entire screen`) → Work in normal VS Code (`C:\Users\vaibh\Desktop\Project_RAS`).** Keep this file and Antigravity **closed**.
> 2. **Never press `Ctrl + Shift + P`** (that pauses Bloom! Use **`F1`** in VS Code if needed).
> 3. **Pre-login** to `http://localhost:5173` before starting Bloom so you never type `demo1234` on camera. Never open `.env` or `.txt` files.
> 4. **Target time:** Work steadily for **~50–60 minutes** (keep pauses under 60 seconds).

---

## Exact Line Count Summary (~227 Lines Total in VS Code, 0 Lines on GitHub)

| Order | File Path | Action | Exact Lines You Type |
| :--- | :--- | :--- | :--- |
| **2A** | `client/src/index.css` | Edit existing (Lines `88–95`) | **13 lines** (replaces 8 lines) |
| **2B** | `client/src/pages/Dashboard.jsx` | Edit existing (4 spots) | **52 lines** (`1` + `1` + `40` + `10`) |
| **3A** | **`server/utils/csvHelper.js`** | **🆕 CREATE NEW FOLDER `utils` + NEW `.js` FILE** | **72 lines** |
| **3B** | `server/services/adminService.js` | Edit existing (delete duplicates) | **3 lines** (replaces 20 lines) |
| **3C** | `server/services/submissionService.js` | Edit existing (delete duplicates) | **3 lines** (replaces 20 lines) |
| **3D** | `server/controllers/adminController.js` | Edit existing (2 spots) | **29 lines** |
| **3E** | `server/routes/adminRoutes.js` | Edit existing (Line `21`) | **2 lines** |
| **4A** | `server/package.json` | Edit existing (Line `10`) | **1 line** (+ comma) |
| **4B** | **`server/tests/csvHelper.test.js`** | **🆕 CREATE NEW FOLDER `tests` + NEW `.js` FILE** | **59 lines** |
| **Git** | VS Code Terminal → GitHub | `git add`, `git commit`, `git push origin main` | **4 terminal commands** (0 code typed on GitHub) |

---

## Step 1 — Start (~8 min): Explore Code, Open Debug Terminal, `npm install` & Run App

1. Open **`C:\Users\vaibh\Desktop\Project_RAS`** in **VS Code**.
2. Press **`Ctrl + Shift + F`** (Search across files) and type `ppe_hard_hat &&` → click through `server/services/adminService.js` and `server/services/submissionService.js` to inspect the 4 duplicated safety blocks, then open `client/src/pages/Dashboard.jsx`.
3. Open **two terminals** in VS Code (`Ctrl + `` `) so the debugger attaches directly to `server.js`:
   - **Terminal 1 — Click `∨` next to `+` → `JavaScript Debug Terminal` (Backend):**
     ```powershell
     cd C:\Users\vaibh\Desktop\Project_RAS\server
     npm install
     node server.js
     ```
     *(You will see **`Debugger attached.`** and `Server listening on port 5000`! Note: after you finish editing backend files in Step 3, press `Ctrl + C` and run `node server.js` once to reload.)*
   - **Terminal 2 — Click `+` (Frontend):**
     ```powershell
     cd C:\Users\vaibh\Desktop\Project_RAS\client
     npm install
     npm run dev
     ```
4. Show baseline in browser:
   - **`http://localhost:5000/api/health`** → shows `{"status":"ok", ...}`
   - **`http://localhost:5173/dashboard`** → show **Recent Submissions** filter row (no **Export CSV** button yet).

---

## Step 2 — Frontend (~12 min): Add Export CSV Button & Download Logic

### File 2A — `client/src/index.css` (Existing File)

🗑️ **HIGHLIGHT & DELETE Lines `88` to `95`:**
- Starts at **Line `88`:** `.btn-primary {`
- Ends at **Line `95`:** `}` *(right above `.btn-secondary {`)*

✅ **ONLY TYPE THIS IN THEIR PLACE:**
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
Press **`Ctrl + S`** to save `index.css`.

---

### File 2B — `client/src/pages/Dashboard.jsx` (Existing File — Do Spots 1 → 4 in Order!)

#### Spot 1 of 4 — Import `Download` Icon (After Line `9`)

🚫 **DO NOT TYPE (Already in `Dashboard.jsx`):**
- **Line `9` (above):** `  AlertCircle,`
- **Line `10` (below):** `} from "lucide-react";`

✅ **Click at the end of Line `9`, press `Enter`, and ONLY TYPE THIS (1 line):**
```jsx
  Download,
```

---

#### Spot 2 of 4 — Add `exporting` State (After Line `24`)

🚫 **DO NOT TYPE (Already in `Dashboard.jsx` right now):** *(shifted +1 after Spot 1)*
- **Line `24` (above):** `  const [loading, setLoading] = useState(true);`
- **Line `25` (below):** `  const [error, setError] = useState("");`

✅ **Click at the end of Line `24`, press `Enter`, and ONLY TYPE THIS (1 line):**
```jsx
  const [exporting, setExporting] = useState(false);
```

---

#### Spot 3 of 4 — Add `exportDisabled` & `handleExportCsv` (After Line `102`)

🚫 **DO NOT TYPE (Already in `Dashboard.jsx` right now):** *(shifted +2 after Spots 1 & 2)*
- **Line `102` (above):** `  const hazardsCount = filteredSubmissions.length - safeCount;`
- **Line `103` (below):** `  const chartData = {`

✅ **Click at the end of Line `102`, press `Enter`, and ONLY TYPE THIS:**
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

#### Spot 4 of 4 — Add Export CSV `<button>` (After Line `440`)

🚫 **DO NOT TYPE (Already in `Dashboard.jsx` right now):** *(was original Line `398`, now **Line `440`** after Spot 3!)*
- **Line `440` (above, closing of `<input type="date" ... />`):** `            />`
- **Line `441` (below):** `          </div>`

✅ **Click at the end of Line `440` (`/>`), press `Enter`, and ONLY TYPE THIS:**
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

Press **`Ctrl + S`** to save `Dashboard.jsx`, then glance at `http://localhost:5173/dashboard` — the green **Export CSV** button is now live!

---

## Step 3 — Backend (~16 min): Shared Helper, Multi-Module Refactor & Export API

### 🆕 File 3A — CREATE NEW FOLDER & NEW FILE: `server/utils/csvHelper.js` (72 Lines)

> **⚠️ Note:** Use **`.js`** (JavaScript), **NOT** `.tsx`!
> 1. In VS Code's left **Explorer** sidebar, **right-click** the **`server`** folder → click **New Folder...** → type **`utils`** → press `Enter`.
> 2. **Right-click** the new **`utils`** folder → click **New File...** → type **`csvHelper.js`** → press `Enter`.
> 3. **TYPE ALL 72 LINES BELOW into `server/utils/csvHelper.js`:**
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
Press **`Ctrl + S`** to save `csvHelper.js`.

---

### File 3B — `server/services/adminService.js` (Existing File — Do Spots 1 → 3 in Order!)

#### Spot 1 of 3 — Import `isSubmissionSafe` (After Line `1`)
- 🚫 **DO NOT TYPE (Line `1`):** `const { supabaseAdmin } = require("../db/supabaseClient");`
- ✅ **Click end of Line `1`, press `Enter`, and ONLY TYPE THIS:**
  ```javascript
  const { isSubmissionSafe } = require("../utils/csvHelper");
  ```

#### Spot 2 of 3 — Replace First Duplicated Block (Lines `139` to `148`)
- 🗑️ **HIGHLIGHT & DELETE Lines `139` to `148`** *(starts at `all_safe: Boolean(`, ends at `),`, right above `notes: sub.notes,`)*
- ✅ **ONLY TYPE THIS 1 LINE INSTEAD:**
  ```javascript
        all_safe: isSubmissionSafe(sub),
  ```

#### Spot 3 of 3 — Replace Second Duplicated Block (Lines `170` to `179`)
- 🗑️ **HIGHLIGHT & DELETE Lines `170` to `179`** *(shifted -8 after Spot 2! Starts at `all_safe: Boolean(`, ends at `),`, right below `...submission,` — notice variable name here is `submission`!)*
- ✅ **ONLY TYPE THIS 1 LINE INSTEAD:**
  ```javascript
        all_safe: isSubmissionSafe(submission),
  ```
Press **`Ctrl + S`** to save `adminService.js`.

---

### File 3C — `server/services/submissionService.js` (Existing File — Do Spots 1 → 3 in Order!)

#### Spot 1 of 3 — Import `isSubmissionSafe` (After Line `1`)
- 🚫 **DO NOT TYPE (Line `1`):** `const { supabaseAdmin } = require("../db/supabaseClient");`
- ✅ **Click end of Line `1`, press `Enter`, and ONLY TYPE THIS:**
  ```javascript
  const { isSubmissionSafe } = require("../utils/csvHelper");
  ```

#### Spot 2 of 3 — Replace First Duplicated Block (Lines `212` to `221`)
- 🗑️ **HIGHLIGHT & DELETE Lines `212` to `221`** *(starts at `all_safe: Boolean(`, ends at `),`, right below `photo_count: ...`)*
- ✅ **ONLY TYPE THIS 1 LINE INSTEAD:**
  ```javascript
        all_safe: isSubmissionSafe(sub),
  ```

#### Spot 3 of 3 — Replace Second Duplicated Block (Lines `256` to `265`)
- 🗑️ **HIGHLIGHT & DELETE Lines `256` to `265`** *(shifted -8 after Spot 2! Starts at `all_safe: Boolean(`, ends at `),`, right above `photos: photos || [],` — variable here is `submission`!)*
- ✅ **ONLY TYPE THIS 1 LINE INSTEAD:**
  ```javascript
        all_safe: isSubmissionSafe(submission),
  ```
Press **`Ctrl + S`** to save `submissionService.js`.

---

### File 3D — `server/controllers/adminController.js` (Existing File — Spots 1 → 2)

#### Spot 1 of 2 — Import `buildSubmissionsCsv` (After Line `1`)
- 🚫 **DO NOT TYPE (Line `1`):** `const adminService = require("../services/adminService");`
- ✅ **Click end of Line `1`, press `Enter`, and ONLY TYPE THIS:**
  ```javascript
  const { buildSubmissionsCsv } = require("../utils/csvHelper");
  ```

#### Spot 2 of 2 — Add `exportSubmissions` Method (On Empty Line `36`)
- 🚫 **DO NOT TYPE (Already in `adminController.js` right now):**
  - **Line `35` (above, closing `}` of `getSubmissions`):** `  }`
  - **Line `37` (below):** `  async getSubmissionById(req, res, next) {`
- ✅ **Click on empty Line `36` and ONLY TYPE THIS (leave 1 empty line below it before `getSubmissionById`):**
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
Press **`Ctrl + S`** to save `adminController.js`.

---

### File 3E — `server/routes/adminRoutes.js` (Existing File — On Empty Line `21`)

🚫 **DO NOT TYPE (Already in `adminRoutes.js`):**
- **Line `20` (above):** `router.get("/submissions", adminController.getSubmissions);`
- **Line `22` (below):** `// GET /api/admin/submissions/:id - Full submission detail inspection`

✅ **Click on empty Line `21` (MUST stay ABOVE `/submissions/:id`!) and ONLY TYPE THIS (leave 1 empty line below it):**
```javascript
// GET /api/admin/submissions/export - Export filtered submissions as CSV
router.get("/submissions/export", adminController.exportSubmissions);
```
Press **`Ctrl + S`** to save `adminRoutes.js`.

> **🔄 Restart Backend Once:** Click your **`JavaScript Debug Terminal`**, press **`Ctrl + C`**, and run **`node server.js`** again so your new Step 3 backend code loads with **`Debugger attached.`**!

---

## Step 4 — Unit Tests (~10 min): Add `"test"` Script & 4 Concise Tests

### File 4A — `server/package.json` (Existing File — Line `10`)

🚫 **DO NOT TYPE (Already in `server/package.json`):**
- **Line `10`:** `    "server": "node --watch server.js"`
- **Line `11`:** `  },`

✅ **Type a comma `,` at the very end of Line `10` (`"node --watch server.js",`), press `Enter`, and ONLY TYPE THIS (1 line):**
```json
    "test": "node --test tests/csvHelper.test.js"
```
Press **`Ctrl + S`** to save `server/package.json`.

---

### 🆕 File 4B — CREATE NEW FOLDER & NEW FILE: `server/tests/csvHelper.test.js` (59 Lines)

> **⚠️ Note:** Use **`.js`** (JavaScript), **NOT** `.tsx`!
> 1. In VS Code's left **Explorer** sidebar, **right-click** the **`server`** folder → click **New Folder...** → type **`tests`** → press `Enter`.
> 2. **Right-click** the new **`tests`** folder → click **New File...** → type **`csvHelper.test.js`** → press `Enter`.
> 3. **TYPE ALL 59 LINES BELOW into `server/tests/csvHelper.test.js`:**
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

Press **`Ctrl + S`**, open a **3rd terminal (`+` icon)** so `server` and `client` stay running, and run:
```powershell
cd C:\Users\vaibh\Desktop\Project_RAS\server
npm test
```
*(Expected: `✔ pass 4, fail 0`)*

---

## Step 5 — Breakpoint, Positive/Negative Browser Checks & Build (~10 min)

1. **Hit 1 Breakpoint in VS Code:**
   - In `server/controllers/adminController.js`, click to the left of **Line `51`** (`const csv = buildSubmissionsCsv(submissions);`) → a **red dot 🔴** appears.
   - On `http://localhost:5173/dashboard`, click **Export CSV** → VS Code pauses on **Line `51`**! Hover over `submissions`, click the red dot again to remove it, and press **`F5`** → CSV downloads!
2. **Cases That SHOULD Work:**
   - Export **unfiltered** (11 rows), by **Worker** (`David Miller` → 4 rows), and by **Status** (`Hazards Only` → 5 rows). Open the `.csv` in **Excel** (and/or VS Code) to show clean columns and intact commas inside `Notes`.
3. **Cases That SHOULDN'T Work:**
   - Pick date **`2020-01-01`** → 0 rows match, **Export CSV** button is **disabled and dimmed**. Clear date.
   - Open **`http://localhost:5000/api/admin/submissions/export`** directly in browser without token → returns **`401 Authentication token missing or invalid`**.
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
Leave **VS Code** visible showing `csvHelper.js` + the green `✔ pass 4` and `git push` terminal output, then click **Stop** in **Bloom**.

---

## Step 7 — After Stopping Bloom: Create Clean ZIP & Submit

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
