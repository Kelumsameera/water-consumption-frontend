import { useState } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { LuCalendar, LuDroplets, LuTrendingDown, LuWaves } from "react-icons/lu";

import RoundTank from "../components/RoundTank";
import TrendChart from "../components/TrendChart";
import { Card, PageHeader, Segmented, StatCard, StatusBadge } from "../components/ui";
import { TANKS, emptyTank } from "../config/devices";
import { useLive } from "../live/liveContext";
import { usePolling } from "../hooks";
import { fmtNum } from "../utils/stats";

const RANGES = [
  { value: 60, label: "1h" },
  { value: 360, label: "6h" },
  { value: 1440, label: "24h" },
];

const USAGE_VIEWS = [
  { value: "recent", label: "By hour" },
  { value: "daily", label: "By day" },
];

function TankSection({ tank }) {
  const { tanks } = useLive();
  const v = tanks[tank.device] || emptyTank;
  const [view, setView] = useState("recent");
  const [range, setRange] = useState(360);
  const usage = usePolling(
    `/water-tank/consumption?device=${tank.device}&max_height=${tank.maxHeightCm}`,
    60000
  ).data;
  const trend = usePolling(`/water-tank/trend?minutes=${range}`).data;
  const percent = Math.round(Math.min(100, (v.pv / tank.maxHeightCm) * 100));

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
      {/* TANK */}
      <Card
        title={tank.label}
        subtitle={`Height ${tank.maxHeightCm} cm`}
        actions={<StatusBadge status={v.status} />}
        className="xl:col-span-4"
        bodyClassName="flex flex-col items-center justify-center"
      >
        <RoundTank levelCm={v.pv} label="" maxHeightCm={tank.maxHeightCm} />
        <div className="grid grid-cols-3 gap-2 w-full mt-4 text-center">
          {[["Level", `${percent}%`], ["Set value", fmtNum(v.sv)], ["Output", `${fmtNum(v.output, 0)}%`]].map(([l, val]) => (
            <div key={l} className="rounded-lg bg-slate-50 py-2">
              <div className="text-[11px] text-slate-500">{l}</div>
              <div className="font-bold text-slate-900">{val}</div>
            </div>
          ))}
        </div>
      </Card>

      {/* USAGE + TREND */}
      <div className="xl:col-span-8 flex flex-col gap-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <StatCard icon={LuTrendingDown} tone="cyan" label="Used today" value={fmtNum(usage?.todayUsedCm)} unit="cm" hint="Total level drop since midnight" />
          <StatCard icon={LuCalendar} tone="blue" label="Last 7 days" value={fmtNum(usage?.last7DaysUsedCm)} unit="cm" />
          <StatCard icon={LuWaves} tone="violet" label="Average per day" value={fmtNum(usage?.avgDailyUsedCm)} unit="cm" hint={usage ? `${usage.daysWithData} day(s) with data` : undefined} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Card title="Water usage" subtitle="Level drop (cm)" actions={<Segmented options={USAGE_VIEWS} value={view} onChange={setView} />} className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={usage?.[view] || []} margin={{ top: 4, right: 4, bottom: 0, left: -18 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.3} vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 10 }} interval="preserveStartEnd" />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={x => [`${fmtNum(x)} cm`, "Used"]} />
                <Bar dataKey="cm" fill={tank.color} radius={[4, 4, 0, 0]} isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          </Card>

          <Card title="Level trend" subtitle="cm" actions={<Segmented options={RANGES} value={range} onChange={setRange} />} className="h-72">
            <TrendChart rows={(trend || []).filter(r => r.device === tank.device)} series={[tank]} unit="cm" yDomain={[0, tank.maxHeightCm]} legend={false} />
          </Card>
        </div>
      </div>
    </div>
  );
}

export default function WaterDashboard() {
  return (
    <div className="p-4 lg:p-6 space-y-6 max-w-400 mx-auto">
      <PageHeader subtitle="Usage is the total drop in tank level (refills are not counted). Updated every minute."
        actions={<span className="inline-flex items-center gap-1.5 text-sm text-slate-500"><LuDroplets className="text-cyan-600" /> {TANKS.length} tanks</span>}
      />
      {TANKS.map(t => <TankSection key={t.device} tank={t} />)}
    </div>
  );
}
