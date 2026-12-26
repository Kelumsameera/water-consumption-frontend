import { useEffect, useMemo, useState } from "react";
import { LuTriangleAlert } from "react-icons/lu";

import ChillerGraphic from "../components/ChillerGraphic";
import RawPumpGraphic from "../components/RawPumpGraphic";
import TrendChart from "../components/TrendChart";
import { Card } from "../components/ui";
import { FLOW_COLORS } from "../config/devices";
import { readChiller } from "../live/chillerDemo";
import { fmtNum } from "../utils/stats";
import { toApiTime } from "../utils/time";

const MINUTE = 60000;
const TREND_MINUTES = 60;

const CHILLED = [
  { device: "chilledIn", label: "Inlet", color: FLOW_COLORS.chilledIn, read: d => d.chilled.inlet.temp },
  { device: "chilledOut", label: "Outlet", color: FLOW_COLORS.chilledOut, read: d => d.chilled.outlet.temp },
];
const RAW = [
  { device: "rawIn", label: "Inlet", color: FLOW_COLORS.rawIn, read: d => d.raw.inlet.temp },
  { device: "rawOut", label: "Outlet", color: FLOW_COLORS.rawOut, read: d => d.raw.outlet.temp },
];

const ROWS = [
  { key: "temp", label: "Temperature", unit: "°C", digits: 1 },
  { key: "flow", label: "Water flow", unit: "m³/h", digits: 1 },
  { key: "pressure", label: "Pressure", unit: "bar", digits: 2 },
];

function DemoBadge() {
  return <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[0.6875rem] font-bold text-amber-800">DEMO</span>;
}

// Phones only: the same readings as on the drawing, in a readable size.
function WaterTable({ water, series }) {
  return (
    <table className="lg:hidden w-full text-sm mt-3">
      <thead>
        <tr className="text-xs">
          <th />
          {series.map(s => <th key={s.device} className="py-1 text-right font-semibold" style={{ color: s.color }}>{s.label}</th>)}
        </tr>
      </thead>
      <tbody className="divide-y divide-slate-100">
        {ROWS.map(r => (
          <tr key={r.key}>
            <td className="py-1.5 text-slate-600">{r.label}</td>
            {[water.inlet, water.outlet].map((side, i) => (
              <td key={i} className="py-1.5 text-right whitespace-nowrap">
                <span className="font-bold text-slate-900 tabular-nums">{fmtNum(side[r.key], r.digits)}</span>{" "}
                <span className="text-xs text-slate-500">{r.unit}</span>
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

// One machine: its drawing on top and its temperature trend below.
function Unit({ title, subtitle, water, series, trend, className, children }) {
  return (
    <div className={`min-w-0 flex flex-col gap-3 ${className}`}>
      <Card title={title} subtitle={subtitle} actions={<DemoBadge />} className="lg:flex-3 lg:min-h-0" bodyClassName="flex flex-col">
        <div className="lg:flex-1 lg:min-h-0 overflow-x-auto">{children}</div>
        <WaterTable water={water} series={series} />
      </Card>
      <Card fill title={`${title} temperature, last hour`} actions={<DemoBadge />} className="h-60 lg:h-auto lg:flex-2 lg:min-h-0">
        <TrendChart rows={trend} series={series} unit="°C" />
      </Card>
    </div>
  );
}

export default function ChillerPage() {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const data = readChiller(now);
  const minute = Math.floor(now / MINUTE);
  const trend = useMemo(() => {
    const rows = [];
    const history = [];
    for (let i = TREND_MINUTES; i >= 0; i--) {
      const t = (minute - i) * MINUTE;
      const d = readChiller(t);
      history.push({ inlet: d.chilled.inlet.temp, outlet: d.chilled.outlet.temp });
      const time = toApiTime(new Date(t));
      [...CHILLED, ...RAW].forEach(s => rows.push({ device: s.device, value: s.read(d), time }));
    }
    return { rows, history };
  }, [minute]);

  return (
    <div className="p-3 lg:p-4 lg:h-full flex flex-col gap-3">
      <div className="shrink-0 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
        <LuTriangleAlert className="mt-0.5 shrink-0" />
        <span><b>Demo data.</b> No sensors are connected here yet, so these are sample values. They are not saved and do not make alerts.</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 lg:flex-1 lg:min-h-0">
        <Unit title="Machine Chiller" subtitle="Chilled water, inlet on the left" water={data.chilled} series={CHILLED} trend={trend.rows} className="lg:col-span-7">
          <ChillerGraphic water={data.chilled} history={trend.history} className="w-full min-w-160 lg:min-w-0 h-auto lg:h-full" />
        </Unit>
        <Unit title="Raw water pump" subtitle="Separate line, inlet on the left" water={data.raw} series={RAW} trend={trend.rows} className="lg:col-span-5">
          <RawPumpGraphic water={data.raw} className="w-full h-auto lg:h-full" />
        </Unit>
      </div>
    </div>
  );
}
