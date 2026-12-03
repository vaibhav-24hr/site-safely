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
