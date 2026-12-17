import { useEffect, useState } from "react";
import { getJson } from "./config/api";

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
