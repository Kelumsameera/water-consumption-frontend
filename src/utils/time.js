// Backend times are local "YYYY-MM-DD HH:MM:SS" strings.
export const parseTime = s => new Date(String(s).replace(" ", "T"));

const pad = n => String(n).padStart(2, "0");

// Date -> "YYYY-MM-DD HH:MM:SS" for the API.
export const toApiTime = d =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ` +
  `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;

// Date -> value for <input type="datetime-local">.
export const toInputTime = d =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;

export const fmtDateTime = d =>
  d.toLocaleString([], { year: "numeric", month: "short", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" });

export const fmtClock = d =>
  d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });

export function fmtDuration(seconds) {
  const m = Math.round(seconds / 60);
  if (m < 1) return `${Math.max(0, Math.round(seconds))} s`;
  if (m < 60) return `${m} min`;
  if (m < 1440) return `${Math.floor(m / 60)} h ${m % 60} min`;
  return `${Math.floor(m / 1440)} d ${Math.floor((m % 1440) / 60)} h`;
}

// Quick ranges for the date filters.
export const RANGE_PRESETS = [
  { key: "1h", label: "Last hour", from: now => new Date(now - 3600e3) },
  { key: "6h", label: "Last 6 h", from: now => new Date(now - 6 * 3600e3) },
  { key: "today", label: "Today", from: now => new Date(now.getFullYear(), now.getMonth(), now.getDate()) },
  { key: "24h", label: "Last 24 h", from: now => new Date(now - 24 * 3600e3) },
  { key: "7d", label: "Last 7 days", from: now => new Date(now - 7 * 24 * 3600e3) },
];

export function presetRange(key) {
  const now = new Date();
  const p = RANGE_PRESETS.find(r => r.key === key) || RANGE_PRESETS[0];
  return { start: p.from(now), end: now };
}
