import { useState } from "react";
import { LuTrendingDown, LuTrendingUp, LuWaves } from "react-icons/lu";

import PressureGauge from "../components/PressureGauge";
import TrendChart from "../components/TrendChart";
import { Card, PageHeader, Segmented, StatusBadge } from "../components/ui";
import { ALERTS, PRESSURES } from "../config/devices";
import { useLive } from "../live/liveContext";
import { usePolling } from "../hooks";
import { fmtNum, statsByDevice } from "../utils/stats";

const RANGES = [
  { value: 60, label: "1h" },
  { value: 360, label: "6h" },
  { value: 1440, label: "24h" },
];

// Same zones as the gauge face.
function zoneOf(v) {
  if (v < ALERTS.pressureMinPa || v > ALERTS.pressureMaxPa) return { text: "Out of range", cls: "bg-red-50 text-red-700" };
  if (v >= 15 && v <= 25) return { text: "Optimal", cls: "bg-green-50 text-green-700" };
  return { text: "Watch", cls: "bg-amber-50 text-amber-700" };
}

export default function PressurGuageHomePage() {
  const { pressure, pressureStatus } = useLive();
  const [range, setRange] = useState(60);
  const trend = usePolling(`/pressure/trend?minutes=${range}`).data || [];
  const stats = statsByDevice(trend);
  const rangeLabel = RANGES.find(r => r.value === range).label;

  return (
    <div className="p-4 lg:p-6 h-full flex flex-col">
      <PageHeader subtitle="Differential pressure in pascal (Pa). Gauge zones: red under 5 or over 35, green 15–25."
        actions={<Segmented options={RANGES} value={range} onChange={setRange} />}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4 shrink-0">
        {PRESSURES.map(p => {
          const v = pressure[p.device] ?? null; // null: no live reading
          const s = stats[p.device];
          const zone = v == null ? null : zoneOf(v);
          return (
            <Card
              key={p.device}
              title={p.label}
              subtitle="Differential pressure"
              actions={<>{zone && <span className={`px-2 py-0.5 rounded-full text-[0.6875rem] font-semibold ${zone.cls}`}>{zone.text}</span>}<StatusBadge status={pressureStatus[p.device]} /></>}
              bodyClassName="flex flex-col items-center"
            >
              <div className="w-full max-w-72 aspect-square">
                <PressureGauge value={v} displaySize="100%" />
              </div>
              <div className="grid grid-cols-3 gap-2 w-full mt-2">
                {[
                  ["Min", s?.min, LuTrendingDown],
                  ["Average", s?.avg, LuWaves],
                  ["Max", s?.max, LuTrendingUp],
                ].map(([l, val, Icon]) => (
                  <div key={l} className="rounded-lg bg-slate-50 py-2 text-center">
                    <div className="text-[0.6875rem] text-slate-500 inline-flex items-center gap-1">{Icon && <Icon />} {l} ({rangeLabel})</div>
                    <div className="font-bold text-slate-900">{fmtNum(val, 2)} <span className="text-xs font-medium text-slate-500">Pa</span></div>
                  </div>
                ))}
              </div>
            </Card>
          );
        })}
      </div>

      <Card title={`Pressure trend, last ${rangeLabel}`} fill className="flex-1 shrink-0 min-h-80">
        <TrendChart rows={trend} series={PRESSURES} unit="Pa" />
      </Card>
    </div>
  );
}
