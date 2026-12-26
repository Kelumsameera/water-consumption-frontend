import { useState } from "react";
import { LuDroplets, LuGauge } from "react-icons/lu";

import MiniTank from "../components/MiniTank";
import PressureGauge from "../components/PressureGauge";
import TrendChart from "../components/TrendChart";
import { Card, Segmented, StatCard, StatusBadge } from "../components/ui";
import { PRESSURES, TANKS, emptyTank, fmtLiters, toLiters } from "../config/devices";
import { useLive } from "../live/liveContext";
import { usePolling } from "../hooks";

// Chart time ranges (minutes); the backend allows 30..1440.
const RANGES = [
  { value: 60, label: "1h" },
  { value: 360, label: "6h" },
  { value: 1440, label: "24h" },
];

const TANK_AXIS_MAX = Math.max(...TANKS.map(t => t.maxHeightCm));
const pressureSeries = PRESSURES.map(p => ({ ...p, label: p.short }));

export default function ProfessionalDashboard() {
  const { pressure, pressureStatus, tanks } = useLive();
  const [pressureRange, setPressureRange] = useState(60);
  const [tankRange, setTankRange] = useState(60);
  const tankTrend = usePolling(`/water-tank/trend?minutes=${tankRange}`).data;
  const pressureTrend = usePolling(`/pressure/trend?minutes=${pressureRange}`).data;

  return (
    <div className="p-3 lg:p-4 lg:h-full flex flex-col gap-3">

      {/* STAT CARDS */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 shrink-0">
        {PRESSURES.map(p => (
          <StatCard key={p.device} icon={LuGauge} tone="violet" label={`${p.short} pressure`} value={pressure[p.device]?.toFixed(1) ?? "--"} unit="Pa" hint={pressureStatus[p.device]} />
        ))}
        {TANKS.map(t => {
          const v = tanks[t.device] || emptyTank;
          const online = v.status === "ONLINE";
          const liters = toLiters(t, v.pv);
          return (
            <StatCard
              key={t.device}
              icon={LuDroplets}
              tone="cyan"
              label={`${t.label} level`}
              value={online ? v.pv.toFixed(1) : "--"}
              unit="cm"
              hint={online ? `${Math.round(Math.min(100, (v.pv / t.maxHeightCm) * 100))}% full · ${liters == null ? v.status : fmtLiters(liters)}` : v.status}
            />
          );
        })}
      </div>

      {/* LIVE: GAUGES + TANKS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 shrink-0">
        <Card title="Clean room pressure" subtitle="Differential pressure, live" className="lg:col-span-7">
          <div className="flex justify-around items-center">
            {PRESSURES.map(p => (
              <div key={p.device} className="flex-1 min-w-0 flex flex-col items-center">
                <div className="w-full max-w-44 aspect-square">
                  <PressureGauge value={pressure[p.device] ?? null} displaySize="100%" />
                </div>
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-600 -mt-1">{p.short} <StatusBadge status={pressureStatus[p.device]} /></div>
              </div>
            ))}
          </div>
        </Card>

        <Card title="Water tanks" subtitle="Level, live" className="lg:col-span-5">
          <div className="flex justify-around items-center h-full">
            {TANKS.map(t => {
              const v = tanks[t.device] || emptyTank;
              return <MiniTank key={t.device} levelCm={v.pv} maxHeightCm={t.maxHeightCm} label={t.label} status={v.status} />;
            })}
          </div>
        </Card>
      </div>

      {/* TRENDS: same columns as the live row, so each chart sits under its own readings */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 lg:flex-1 lg:min-h-0">
        <Card
          fill
          title="Pressure trend"
          className="h-72 lg:h-auto lg:min-h-56 lg:col-span-7"
          actions={<Segmented options={RANGES} value={pressureRange} onChange={setPressureRange} />}
        >
          <TrendChart key={pressureRange} zoomable rows={pressureTrend} series={pressureSeries} unit="Pa" />
        </Card>
        <Card
          fill
          title="Tank level trend"
          className="h-72 lg:h-auto lg:min-h-56 lg:col-span-5"
          actions={<Segmented options={RANGES} value={tankRange} onChange={setTankRange} />}
        >
          <TrendChart key={tankRange} zoomable rows={tankTrend} series={TANKS} unit="cm" yDomain={[0, max => Math.max(TANK_AXIS_MAX, Math.ceil(max))]} />
        </Card>
      </div>
    </div>
  );
}
