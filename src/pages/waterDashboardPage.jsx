import { useEffect, useState } from "react";
import { io } from "socket.io-client";
import RoundTank from "../components/RoundTank";
import BarChartPanel from "../components/BarChartPanel";
import { TANKS, emptyTank, applyTankUpdate } from "../tanks";

/* 🔧 CHANGE PORT IF NEEDED */
const SOCKET_URL = import.meta.env.VITE_SOCKET_URL;


export default function WaterDashboard() {
  const [status, setStatus] = useState("disconnected");
  const [tanks, setTanks] = useState({});

  useEffect(() => {
    const socket = io(SOCKET_URL, {
      transports: ["websocket"],
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 2000,
    });

    /* ---------- CONNECT ---------- */
    socket.on("connect", () => {
      console.log("✅ FY600 Connected:", socket.id);
      setStatus("connected");
    });

    /* ---------- REALTIME DATA ---------- */
    socket.on("water_tank_update", (data) => {
      console.log("📡 Tank Update:", data);

      setTanks(prev => applyTankUpdate(prev, data));
      setStatus("connected");
    });

    /* ---------- DISCONNECT ---------- */
    socket.on("disconnect", () => {
      console.log("❌ FY600 Disconnected");
      setStatus("disconnected");
    });

    /* ---------- ERROR ---------- */
    socket.on("connect_error", (err) => {
      console.log("⚠️ Connection error:", err.message);
    });

    return () => socket.disconnect();
  }, []);

  return (
    <div className="min-h-screen w-full flex flex-col bg-linear-to-br from-slate-50 via-blue-50 to-slate-100 p-6 lg:p-12">

      {/* HEADER */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-8">

        <div>
          <h1 className="text-3xl font-bold text-slate-900 mb-1">
            💧 Water Tank Level
          </h1>
          <p className="text-slate-600 text-lg">
            Real-time monitoring system
          </p>
        </div>

        {/* STATUS BADGE */}
        <div className="flex items-center gap-3 mt-4 lg:mt-0 px-6 py-3 rounded-full bg-white shadow-lg border border-slate-200">

          <div
            className={`w-3 h-3 rounded-full ${
              status === "connected"
                ? "bg-green-500"
                : "bg-red-500"
            }`}
          />

          <span className="font-semibold text-slate-700">
            Status:
          </span>

          <span
            className={`font-bold ${
              status === "connected"
                ? "text-green-600"
                : "text-red-600"
            }`}
          >
            {status.toUpperCase()}
          </span>
        </div>

      </div>

      {/* ONE ROW PER TANK */}
      <div className="flex flex-col gap-8 w-full">
        {TANKS.map(t => {
          const v = tanks[t.device] || emptyTank;
          return (
            <div key={t.device} className="flex flex-col lg:flex-row gap-6 w-full items-stretch">

              {/* TANK VIEW */}
              <div className="flex flex-col items-center bg-white rounded-2xl shadow-2xl border border-slate-200 p-6 lg:w-2/5">
                <RoundTank
                  levelCm={v.pv}
                  label={t.label}
                  maxHeightCm={t.maxHeightCm}
                />
                <div className={`mt-4 text-sm font-semibold ${v.status === "ONLINE" ? "text-green-600" : "text-red-600"}`}>
                  {v.status}
                </div>
              </div>

              {/* CHART PANEL */}
              <div className="flex flex-col lg:w-3/5">
                <BarChartPanel
                  pv={v.pv}
                  sv={v.sv}
                  output={v.output}
                />
              </div>

            </div>
          );
        })}
      </div>
    </div>
  );
}
