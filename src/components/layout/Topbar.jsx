import { useEffect, useRef, useState } from "react";
import { LuBell, LuMenu, LuTriangleAlert, LuCircleCheck, LuVolume2, LuVolumeX } from "react-icons/lu";
import { useLive } from "../../live/liveContext";
import { useAlertSound } from "../../live/useAlertSound";
import { fmtClock } from "../../utils/time";

function Clock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <div className="hidden md:block text-right leading-tight">
      <div className="text-sm font-semibold text-slate-800 tabular-nums">{fmtClock(now)}</div>
      <div className="text-[0.6875rem] text-slate-500">
        {now.toLocaleDateString([], { weekday: "short", day: "2-digit", month: "short", year: "numeric" })}
      </div>
    </div>
  );
}

function Alerts({ alerts }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const close = e => ref.current && !ref.current.contains(e.target) && setOpen(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(o => !o)}
        className="relative w-9 h-9 grid place-items-center rounded-lg text-slate-600 hover:bg-slate-100"
        aria-label="Alerts"
      >
        <LuBell className="text-lg" />
        {alerts.length > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-4.5 h-4.5 px-1 rounded-full bg-red-500 text-white text-[0.625rem] font-bold grid place-items-center">
            {alerts.length}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl border border-slate-200 shadow-lg z-50 overflow-hidden">
          <div className="px-4 py-2.5 border-b border-slate-100 text-sm font-semibold text-slate-800">Alerts</div>
          {alerts.length === 0 ? (
            <div className="flex items-center gap-2 px-4 py-4 text-sm text-slate-600">
              <LuCircleCheck className="text-green-500 text-lg" /> All readings are normal
            </div>
          ) : (
            <ul className="max-h-80 overflow-y-auto divide-y divide-slate-100">
              {alerts.map(a => (
                <li key={a.id} className="flex items-start gap-2 px-4 py-2.5 text-sm">
                  <LuTriangleAlert className={`mt-0.5 shrink-0 ${a.level === "error" ? "text-red-500" : "text-amber-500"}`} />
                  <span className="text-slate-700">{a.text}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

const SOUND = {
  on: { text: "Alert sound is on", cls: "text-slate-600 hover:bg-slate-100" },
  off: { text: "Alert sound is off", cls: "text-slate-400 hover:bg-slate-100" },
  blocked: { text: "Click once to allow alert sound", cls: "text-amber-700 bg-amber-100 hover:bg-amber-200" },
};

function SoundButton({ alerts }) {
  const { status, toggle } = useAlertSound(alerts);
  return (
    <button onClick={toggle} title={SOUND[status].text} aria-label={SOUND[status].text} className={`w-9 h-9 grid place-items-center rounded-lg ${SOUND[status].cls}`}>
      {status === "on" ? <LuVolume2 className="text-lg" /> : <LuVolumeX className="text-lg" />}
    </button>
  );
}

export default function Topbar({ title, subtitle, onMenu }) {
  const { connected, alerts } = useLive();

  return (
    <header className="h-14 shrink-0 bg-white border-b border-slate-200 flex items-center gap-3 px-4">
      <button className="lg:hidden text-xl text-slate-600" onClick={onMenu} aria-label="Open menu">
        <LuMenu />
      </button>

      <div className="min-w-0">
        <div className="font-semibold text-slate-900 truncate">{title}</div>
        {subtitle && <div className="hidden sm:block text-xs text-slate-500 truncate">{subtitle}</div>}
      </div>

      <div className="ml-auto flex items-center gap-3">
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${
            connected ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"
          }`}
        >
          <span className={`w-2 h-2 rounded-full ${connected ? "bg-green-500 animate-pulse" : "bg-red-500"}`} />
          {connected ? "Live" : "Offline"}
        </span>
        <Clock />
        <SoundButton alerts={alerts} />
        <Alerts alerts={alerts} />
      </div>
    </header>
  );
}
