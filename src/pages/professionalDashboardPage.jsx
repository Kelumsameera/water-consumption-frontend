import { useState } from "react";
import { LuDroplets, LuGauge } from "react-icons/lu";

import MiniTank from "../components/MiniTank";
import PressureGauge from "../components/PressureGauge";
import TrendChart from "../components/TrendChart";
import { Card, Segmented, StatCard } from "../components/ui";
import { PRESSURES, TANKS, emptyTank } from "../config/devices";
import { useLive } from "../live/liveContext";
import { usePolling } from "../hooks";

// Chart time ranges (minutes); the backend allows 30..1440.
const RANGES = [
  { value: 60, label: "1h" },
  { value: 360, label: "6h" },
  { value: 1440, label: "24h" },
];

const pressureSeries = PRESSURES.map(p => ({ ...p, label: p.short }));

export default function ProfessionalDashboard() {
  const { pressure, tanks } = useLive();
  const [range, setRange] = useState(60);
  const tankTrend = usePolling(`/water-tank/trend?minutes=${range}`).data;
  const pressureTrend = usePolling(`/pressure/trend?minutes=${range}`).data;

  return (
    <div className="p-3 lg:p-4 lg:h-full flex flex-col gap-3">

      {/* STAT CARDS */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 shrink-0">
        {PRESSURES.map(p => (
          <StatCard key={p.device} icon={LuGauge} tone="violet" label={`${p.short} pressure`} value={(pressure[p.device] ?? 0).toFixed(1)} unit="Pa" />
        ))}
        {TANKS.map(t => {
          const v = tanks[t.device] || emptyTank;
          return (
            <StatCard
              key={t.device}
              icon={LuDroplets}
              tone="cyan"
              label={`${t.label} level`}
              value={v.pv.toFixed(1)}
              unit="cm"
              hint={`${Math.round(Math.min(100, (v.pv / t.maxHeightCm) * 100))}% full · ${v.status}`}
            />
          );
        })}
      </div>

      {/* LIVE: GAUGES + TANKS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 shrink-0">
        <Card title="Clean room pressure" subtitle="Differential pressure, live" className="lg:col-span-7">
          <div className="flex justify-around items-center">
            {PRESSURES.map(p => (
              <div key={p.device} className="flex flex-col items-center">
                <div className="w-36 h-36 sm:w-44 sm:h-44">
                  <PressureGauge value={pressure[p.device] ?? 0} displaySize="100%" />
                </div>
                <div className="text-xs font-semibold text-slate-600 -mt-1">{p.short}</div>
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
          title="Pressure trend"
          className="h-72 lg:h-auto lg:min-h-56 lg:col-span-7"
          actions={<Segmented options={RANGES} value={range} onChange={setRange} />}
        >
          <TrendChart rows={pressureTrend} series={pressureSeries} unit="Pa" />
        </Card>
        <Card
          title="Tank level trend"
          className="h-72 lg:h-auto lg:min-h-56 lg:col-span-5"
          actions={<Segmented options={RANGES} value={range} onChange={setRange} />}
        >
          <TrendChart rows={tankTrend} series={TANKS} unit="cm" yDomain={[0, max => Math.max(250, Math.ceil(max))]} />
        </Card>
      </div>
    </div>
  );
}
