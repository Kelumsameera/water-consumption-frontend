import { useEffect, useState } from "react";
import { io } from "socket.io-client";

import MiniTank from "../components/MiniTank";
import PressureGauge from "../components/PressureGauge";
import TrendChart from "../components/TrendChart";
import { TANKS, emptyTank, applyTankUpdate } from "../tanks";

const SOCKET_URL =
  import.meta.env.VITE_SOCKET_URL || "http://localhost:3000";
const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:3000";

const PRESSURES = [
  { device: "production_clean_room", label: "Production", color: "#2563eb" },
  { device: "assembly_clean_room", label: "Assembly", color: "#16a34a" },
];

// Chart time ranges (minutes); the backend allows 30..1440.
const RANGES = [
  { minutes: 60, label: "1h" },
  { minutes: 360, label: "6h" },
  { minutes: 1440, label: "24h" },
];
const TREND_REFRESH_MS = 30000;

export default function ProfessionalDashboard() {
  const [pressure, setPressure] = useState({
    production_clean_room: 0,
    assembly_clean_room: 0,
  });
  const [tanks, setTanks] = useState({});
  const [connected, setConnected] = useState(false);

  const [range, setRange] = useState(RANGES[0].minutes);
  const [tankTrend, setTankTrend] = useState([]);
  const [pressureTrend, setPressureTrend] = useState([]);

  /* LIVE VALUES */
  useEffect(() => {
    const socket = io(SOCKET_URL, {
      transports: ["websocket"],
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 2000,
      timeout: 5000,
    });

    socket.on("connect", () => setConnected(true));
    socket.on("disconnect", () => setConnected(false));

    socket.on("modbus_update", (data) => {
      if (!data?.device) return;
      setPressure(prev => ({ ...prev, [data.device]: Number(data.value) || 0 }));
    });

    socket.on("water_tank_update", (data) => {
      setTanks(prev => applyTankUpdate(prev, data));
    });

    return () => {
      socket.off("modbus_update");
      socket.off("water_tank_update");
      socket.disconnect();
    };
  }, []);

  /* TRENDS (history from the backend, refreshed) */
  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const [w, p] = await Promise.all([
          fetch(`${API_URL}/water-tank/trend?minutes=${range}`).then(r => r.json()),
          fetch(`${API_URL}/pressure/trend?minutes=${range}`).then(r => r.json()),
        ]);
        if (cancelled) return;
        if (Array.isArray(w)) setTankTrend(w);
        if (Array.isArray(p)) setPressureTrend(p);
      } catch (e) {
        console.log("⚠️ Trend load failed:", e.message);
      }
    };
    load();
    const id = setInterval(load, TREND_REFRESH_MS);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [range]);

  return (
    <div className="bg-slate-100 p-3 lg:h-[calc(100vh-64px)] flex flex-col gap-3 overflow-hidden max-lg:overflow-visible">

      {/* STAT CARDS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 shrink-0">
        {PRESSURES.map(p => (
          <StatCard key={p.device} title={`${p.label} Pressure`} value={pressure[p.device]} unit="Pa" />
        ))}
        {TANKS.map(t => (
          <StatCard
            key={t.device}
            title={`${t.label} Level`}
            value={(tanks[t.device] || emptyTank).pv}
            unit="cm"
          />
        ))}
      </div>

      {/* LIVE: GAUGES + TANKS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 shrink-0">
        <Panel title="Clean room pressure" className="lg:col-span-7">
          <div className="flex justify-around items-center">
            {PRESSURES.map(p => (
              <div key={p.device} className="flex flex-col items-center">
                <div className="w-36 h-36 sm:w-47.5 sm:h-47.5">
                  <PressureGauge value={pressure[p.device]} displaySize="100%" />
                </div>
                <div className="text-xs font-semibold text-slate-600 -mt-2">{p.label}</div>
              </div>
            ))}
          </div>
        </Panel>

        <Panel title="Water tanks" className="lg:col-span-5">
          <div className="flex justify-around items-center h-full">
            {TANKS.map(t => {
              const v = tanks[t.device] || emptyTank;
              return (
                <MiniTank
                  key={t.device}
                  levelCm={v.pv}
                  maxHeightCm={t.maxHeightCm}
                  label={t.label}
                  status={v.status}
                />
              );
            })}
          </div>
        </Panel>
      </div>

      {/* TRENDS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 lg:flex-1 lg:min-h-0">
        <Panel
          title="Tank level trend"
          className="h-72 lg:h-auto lg:min-h-0"
          right={<RangePicker value={range} onChange={setRange} />}
        >
          <TrendChart rows={tankTrend} series={TANKS} unit="cm" yDomain={[0, max => Math.max(250, Math.ceil(max))]} />
        </Panel>

        <Panel
          title="Pressure trend"
          className="h-72 lg:h-auto lg:min-h-0"
          right={
            <span className={`text-xs font-semibold ${connected ? "text-green-600" : "text-red-600"}`}>
              ● {connected ? "LIVE" : "DISCONNECTED"}
            </span>
          }
        >
          <TrendChart rows={pressureTrend} series={PRESSURES} unit="Pa" />
        </Panel>
      </div>
    </div>
  );
}

function Panel({ title, right, className = "", children }) {
  return (
    <div className={`bg-white rounded-xl shadow p-3 flex flex-col ${className}`}>
      <div className="flex items-center justify-between mb-1 shrink-0">
        <h3 className="text-sm font-semibold text-slate-700">{title}</h3>
        {right}
      </div>
      <div className="flex-1 min-h-0">{children}</div>
    </div>
  );
}

function RangePicker({ value, onChange }) {
  return (
    <div className="flex gap-1">
      {RANGES.map(r => (
        <button
          key={r.minutes}
          onClick={() => onChange(r.minutes)}
          className={`px-2 py-0.5 rounded text-xs font-semibold ${
            value === r.minutes ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
          }`}
        >
          {r.label}
        </button>
      ))}
    </div>
  );
}

function StatCard({ title, value, unit }) {
  return (
    <div className="bg-white px-4 py-2.5 rounded-xl shadow">
      <div className="text-gray-500 text-xs">{title}</div>
      <div className="text-xl font-bold leading-tight">
        {Number(value || 0).toFixed(1)} <span className="text-sm font-medium text-slate-500">{unit}</span>
      </div>
    </div>
  );
}
