import { useEffect, useState } from "react";
import { getJson } from "./config/api";

const readUiScale = () => parseFloat(getComputedStyle(document.documentElement).fontSize) / 16;

// UI size relative to 16px (see index.css), for charts that only take pixel sizes.
export function useUiScale() {
  const [scale, setScale] = useState(readUiScale);

  useEffect(() => {
    const update = () => setScale(readUiScale());
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  return scale;
}

// Fetch JSON from the API now and every refreshMs; returns { data, error }.
export function usePolling(path, refreshMs = 30000) {
  const [state, setState] = useState({ data: null, error: null });

  useEffect(() => {
    if (!path) return undefined;
    let cancelled = false;
    const load = () =>
      getJson(path)
        .then(data => !cancelled && setState({ data, error: null }))
        .catch(e => !cancelled && setState(s => ({ ...s, error: e.message })));
    load();
    const id = setInterval(load, refreshMs);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [path, refreshMs]);

  return state;
}
