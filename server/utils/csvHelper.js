// CSv helper server Logic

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
  if (value === null || value === undefined) {
    return "";
  }
  let text = String(value);

  // Regular Expression for testing
  if (/^[=+\-@\t\r]/.test(text)) {
    text = `'${text}`;
  }
  if (/[",\r\n]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }

  return text;
}

// UTC Format
function formatUtcTimestamp(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().slice(0, 19).replace("T", " ");
}

// Build CSV submit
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
