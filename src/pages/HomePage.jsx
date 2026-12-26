import { Link } from "react-router-dom";
import { LuArrowRight } from "react-icons/lu";

import { NAV } from "../config/nav";
import { PRESSURES, TANKS } from "../config/devices";
import { useLive } from "../live/liveContext";

export default function HomePage() {
  const { connected, pressure, pressureStatus, tanks } = useLive();
  const sections = NAV.flatMap(s => s.items).filter(i => i.to !== "/");

  return (
    <div className="min-h-dvh flex flex-col bg-slate-950 text-white">
      {/* HERO */}
      <div className="relative flex-1 flex flex-col">
        <img src="/bg1.png" alt="" className="absolute inset-0 w-full h-full object-cover opacity-30" />
        <div className="absolute inset-0 bg-linear-to-b from-slate-950/40 via-slate-950/70 to-slate-950" />

        <div className="relative flex-1 flex flex-col items-center justify-center text-center px-4 py-16">
          <img
            src="https://flexicare.com/wp-content/uploads/Flexicare-Emblem-White.svg"
            alt="Flexicare"
            className="w-24 h-24 mb-6"
            onError={e => { e.currentTarget.src = "/logo.svg"; }}
          />
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight">Flexicare Lanka</h1>
          <p className="mt-3 text-lg md:text-xl text-slate-300">Environmental Monitoring System</p>

          <span className={`mt-5 inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm ${connected ? "bg-green-500/15 text-green-300" : "bg-red-500/15 text-red-300"}`}>
            <span className={`w-2 h-2 rounded-full ${connected ? "bg-green-400 animate-pulse" : "bg-red-400"}`} />
            {connected ? "Live data connected" : "Connecting to live data…"}
          </span>

          {/* LIVE SNAPSHOT */}
          <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-3 w-full max-w-3xl">
            {PRESSURES.map(p => (
              <div key={p.device} className="rounded-xl bg-white/5 border border-white/10 px-4 py-3 backdrop-blur">
                <div className="text-xs text-slate-400">{p.short} pressure{pressureStatus[p.device] === "OFFLINE" && <span className="ml-1.5 font-semibold text-red-400">OFFLINE</span>}</div>
                <div className="text-2xl font-bold tabular-nums">{pressure[p.device]?.toFixed(1) ?? "--"} <span className="text-sm text-slate-400">Pa</span></div>
              </div>
            ))}
            {TANKS.map(t => (
              <div key={t.device} className="rounded-xl bg-white/5 border border-white/10 px-4 py-3 backdrop-blur">
                <div className="text-xs text-slate-400">{t.label}{tanks[t.device] && tanks[t.device].status !== "ONLINE" && <span className="ml-1.5 font-semibold text-red-400">OFFLINE</span>}</div>
                <div className="text-2xl font-bold tabular-nums">{tanks[t.device]?.status === "ONLINE" ? tanks[t.device].pv.toFixed(1) : "--"} <span className="text-sm text-slate-400">cm</span></div>
              </div>
            ))}
          </div>

          <Link
            to="/dashboard"
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-blue-600 hover:bg-blue-500 px-7 py-3 font-semibold shadow-lg shadow-blue-900/40 transition"
          >
            Open dashboard <LuArrowRight />
          </Link>

          {/* SECTIONS */}
          <div className="mt-12 grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-2 w-full max-w-6xl">
            {sections.map(s => (
              <Link key={s.to} to={s.to} className="flex flex-col items-center gap-2 rounded-xl px-3 py-4 bg-white/5 hover:bg-white/10 border border-white/10 transition">
                <s.icon className="text-2xl text-blue-300" />
                <span className="text-xs font-medium text-slate-200">{s.label}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>

      <footer className="relative text-center text-xs text-slate-500 py-5 border-t border-white/5">
        © {new Date().getFullYear()} Flexicare Lanka — Environmental Monitoring System
      </footer>
    </div>
  );
}
