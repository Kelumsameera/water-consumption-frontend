import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from "recharts";

const fmtTime = t =>
  new Date(t).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

// rows: [{ device, value, time: "YYYY-MM-DD HH:MM:SS" }]
// series: [{ device, label, color }]
export default function TrendChart({ rows, series, unit, yDomain = ["auto", "auto"], legend = true }) {
  const byDevice = Object.fromEntries(series.map(s => [s.device, []]));
  for (const r of rows || []) {
    if (!byDevice[r.device] || r.value == null || !r.time) continue;
    byDevice[r.device].push({
      t: new Date(r.time.replace(" ", "T")).getTime(),
      v: Math.round(Number(r.value) * 10) / 10,
    });
  }
  Object.values(byDevice).forEach(list => list.sort((a, b) => a.t - b.t));

  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart margin={{ top: 4, right: 8, bottom: 0, left: -12 }}>
        <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
        <XAxis
          dataKey="t"
          type="number"
          scale="time"
          domain={["dataMin", "dataMax"]}
          tickFormatter={fmtTime}
          tick={{ fontSize: 11 }}
          minTickGap={30}
        />
        <YAxis domain={yDomain} tick={{ fontSize: 11 }} unit={unit ? ` ${unit}` : ""} width={64} />
        <Tooltip
          labelFormatter={t => new Date(t).toLocaleString()}
          formatter={v => `${v} ${unit || ""}`}
          contentStyle={{ borderRadius: 8, fontSize: 12 }}
        />
        {legend && <Legend wrapperStyle={{ fontSize: 12 }} />}
        {series.map(s => (
          <Line
            key={s.device}
            data={byDevice[s.device]}
            dataKey="v"
            name={s.label}
            type="monotone"
            stroke={s.color}
            strokeWidth={2}
            dot={false}
            isAnimationActive={false}
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
}
