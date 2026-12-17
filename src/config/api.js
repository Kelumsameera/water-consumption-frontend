export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";
export const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || "http://localhost:3000";

// The backend returns at most this many rows per history query (HISTORY_MAX_ROWS).
export const HISTORY_MAX_ROWS = 5000;

export async function getJson(path) {
  const res = await fetch(`${API_URL}${path}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}
