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
