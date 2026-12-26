import { useCallback, useEffect, useRef, useState } from "react";

const STORE_KEY = "alert-sound";
// The same alert stays quiet for this long after it was heard, so a value that
// hovers around a limit does not beep all day.
const REPEAT_AFTER_MS = 5 * 60 * 1000;

let ctx = null;
const audio = () => (ctx ||= new (window.AudioContext || window.webkitAudioContext)());

function beep(times) {
  const start = audio().currentTime + 0.05;
  for (let i = 0; i < times; i++) {
    const osc = audio().createOscillator();
    const gain = audio().createGain();
    const t = start + i * 0.45;
    osc.frequency.value = 880;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.5, t + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
    osc.connect(gain).connect(audio().destination);
    osc.start(t);
    osc.stop(t + 0.32);
  }
}

// Beeps when a new alert appears. status: "on", "off", or "blocked" while the browser
// waits for the first click or key press on the page before it allows any sound.
export function useAlertSound(alerts) {
  const [enabled, setEnabled] = useState(() => localStorage.getItem(STORE_KEY) !== "off");
  const [ready, setReady] = useState(() => audio().state === "running");
  const heard = useRef({});

  useEffect(() => {
    const context = audio();
    const update = () => setReady(context.state === "running");
    const unlock = () => context.resume().catch(() => {});
    context.addEventListener("statechange", update);
    window.addEventListener("pointerdown", unlock);
    window.addEventListener("keydown", unlock);
    unlock();
    return () => {
      context.removeEventListener("statechange", update);
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, []);

  useEffect(() => {
    if (!enabled || !ready) return;
    const now = Date.now();
    const fresh = alerts.filter(a => now - (heard.current[a.id] ?? -Infinity) > REPEAT_AFTER_MS);
    alerts.forEach(a => { heard.current[a.id] = now; });
    if (fresh.length) beep(3);
  }, [alerts, enabled, ready]);

  const toggle = useCallback(() => {
    if (enabled && !ready) return; // this click only unlocks the sound
    localStorage.setItem(STORE_KEY, enabled ? "off" : "on");
    setEnabled(!enabled);
    if (!enabled) beep(1);
  }, [enabled, ready]);

  return { status: !enabled ? "off" : ready ? "on" : "blocked", toggle };
}
