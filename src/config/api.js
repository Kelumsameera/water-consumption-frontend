export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";
export const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || "http://localhost:3000";

// The backend returns at most this many rows per history query (HISTORY_MAX_ROWS).
export const HISTORY_MAX_ROWS = 5000;

async function request(path, options) {
  const res = await fetch(`${API_URL}${path}`, options);
  if (!res.ok) {
    const detail = await res.json().then(b => b.detail, () => null);
    throw new Error(typeof detail === "string" ? detail : `HTTP ${res.status}`);
  }
  return res.json();
}

export const getJson = path => request(path);
export const postJson = path => request(path, { method: "POST" });
