/**
 * Formats timestamps to the user's local timezone.
 * Handles UTC strings with or without 'Z' / offset from SQLite.
 */
export function formatDateTime(timestamp) {
  if (!timestamp) return "-";
  let str = String(timestamp).trim();
  // If the timestamp string from SQLite/backend doesn't specify timezone, treat it as UTC
  if (!str.endsWith("Z") && !/[+-]\d{2}:\d{2}$/.test(str)) {
    str = str.replace(" ", "T") + "Z";
  }
  const date = new Date(str);
  return isNaN(date.getTime()) ? String(timestamp) : date.toLocaleString();
}

export function formatDate(timestamp) {
  if (!timestamp) return "-";
  let str = String(timestamp).trim();
  if (!str.endsWith("Z") && !/[+-]\d{2}:\d{2}$/.test(str)) {
    str = str.replace(" ", "T") + "Z";
  }
  const date = new Date(str);
  return isNaN(date.getTime()) ? String(timestamp) : date.toLocaleDateString();
}
