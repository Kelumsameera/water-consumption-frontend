import { useEffect, useRef, useState } from "react";
import { LuMinus, LuPlus, LuRotateCcw } from "react-icons/lu";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from "recharts";
import { useUiScale } from "../hooks";

const fmtTime = t =>
  new Date(t).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

const MIN_SPAN_MS = 5 * 60 * 1000;
const ZOOM_STEP = 1.5;

// Keep a time window inside the loaded data.
function clampWindow([from, to], [min, max]) {
  const span = Math.min(to - from, max - min);
  const start = Math.min(Math.max(from, min), max - span);
  return [start, start + span];
}

// Visible points plus one neighbour on each side, so lines run to the plot edges.
function visiblePoints(list, [from, to]) {
  const first = list.findIndex(p => p.t >= from);
  if (first === -1) return list.slice(-1);
  const after = list.findIndex(p => p.t > to);
  return list.slice(Math.max(0, first - 1), after === -1 ? undefined : after + 1);
}

function ZoomButton({ label, icon, onClick, disabled }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className="p-1 text-sm rounded-md bg-slate-100 text-slate-600 hover:bg-slate-200 disabled:opacity-40 disabled:hover:bg-slate-100"
    >
      {icon}
    </button>
  );
}

// rows: [{ device, value, time: "YYYY-MM-DD HH:MM:SS" }]
// series: [{ device, label, color }]
// zoomable: mouse wheel / buttons zoom the time axis, dragging moves it.
export default function TrendChart({ rows, series, unit, yDomain = ["auto", "auto"], legend = true, zoomable = false }) {
  // Plot area inside the chart: YAxis width + left margin, and right margin.
  const scale = useUiScale();
  const yAxisWidth = 64 * scale;
  const margin = { top: 4 * scale, right: 8 * scale, bottom: 0, left: -12 * scale };
  const plotLeft = yAxisWidth + margin.left;

  const byDevice = Object.fromEntries(series.map(s => [s.device, []]));
  for (const r of rows || []) {
    if (!byDevice[r.device] || r.value == null || !r.time) continue;
    byDevice[r.device].push({
      t: new Date(r.time.replace(" ", "T")).getTime(),
      v: Math.round(Number(r.value) * 10) / 10,
    });
  }
  Object.values(byDevice).forEach(list => list.sort((a, b) => a.t - b.t));

  const times = Object.values(byDevice).flatMap(list => (list.length ? [list[0].t, list[list.length - 1].t] : []));
  const full = times.length ? [Math.min(...times), Math.max(...times)] : null;

  const plotRef = useRef(null);
  const dragRef = useRef(null);
  const [zoomWindow, setZoomWindow] = useState(null); // null = everything
  const visible = full && zoomWindow ? clampWindow(zoomWindow, full) : full;

  // factor < 1 zooms in; anchor is the 0..1 position in the plot that stays put.
  const zoom = (factor, anchor = 0.5) => {
    if (!full) return;
    const fullSpan = full[1] - full[0];
    const minSpan = Math.max(MIN_SPAN_MS, fullSpan / 20);
    const oldSpan = visible[1] - visible[0];
    const span = Math.max(minSpan, oldSpan * factor);
    if (span >= fullSpan) {
      setZoomWindow(null);
      return;
    }
    const from = visible[0] + (oldSpan - span) * anchor;
    setZoomWindow(clampWindow([from, from + span], full));
  };

  const plotWidth = () => Math.max(1, plotRef.current.clientWidth - plotLeft - margin.right);

  // React's onWheel is passive, so the page would scroll while zooming.
  useEffect(() => {
    const el = plotRef.current;
    if (!zoomable || !el) return undefined;
    const onWheel = e => {
      if (!e.deltaY || (e.deltaY > 0 && !zoomWindow)) return; // already zoomed out: let the page scroll
      e.preventDefault();
      const x = e.clientX - el.getBoundingClientRect().left - plotLeft;
      zoom(e.deltaY < 0 ? 1 / ZOOM_STEP : ZOOM_STEP, Math.min(1, Math.max(0, x / plotWidth())));
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  });

  const startDrag = e => {
    if (!zoomWindow || !full || e.button !== 0) return;
    dragRef.current = { x: e.clientX, from: visible };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const drag = e => {
    if (!dragRef.current || !full) return;
    const { x, from } = dragRef.current;
    const shift = ((x - e.clientX) / plotWidth()) * (from[1] - from[0]);
    setZoomWindow(clampWindow([from[0] + shift, from[1] + shift], full));
  };
  const endDrag = () => {
    dragRef.current = null;
  };

  const chart = (
    <ResponsiveContainer width="100%" height="100%">
      {/* key: recharts measures its labels once, so redraw when the text size changes */}
      <LineChart key={scale} margin={margin}>
        <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
        <XAxis
          dataKey="t"
          type="number"
          scale="time"
          domain={visible || ["dataMin", "dataMax"]}
          allowDataOverflow={Boolean(zoomWindow)}
          tickFormatter={fmtTime}
          tick={{ fontSize: 11 * scale }}
          minTickGap={30 * scale}
          height={30 * scale}
        />
        <YAxis domain={yDomain} tick={{ fontSize: 11 * scale }} unit={unit ? ` ${unit}` : ""} width={yAxisWidth} />
        <Tooltip
          labelFormatter={t => new Date(t).toLocaleString()}
          formatter={v => `${v} ${unit || ""}`}
          contentStyle={{ borderRadius: 8, fontSize: 12 * scale }}
        />
        {legend && <Legend align={zoomable ? "left" : "center"} wrapperStyle={{ fontSize: 12 * scale }} />}
        {series.map(s => (
          <Line
            key={s.device}
            data={zoomWindow && visible ? visiblePoints(byDevice[s.device], visible) : byDevice[s.device]}
            dataKey="v"
            name={s.label}
            type="monotone"
            stroke={s.color}
            strokeWidth={2 * scale}
            dot={false}
            isAnimationActive={false}
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );

  if (!zoomable) return chart;

  return (
    <div className="relative w-full h-full">
      <div
        ref={plotRef}
        className={`w-full h-full select-none touch-pan-y ${zoomWindow ? "cursor-grab active:cursor-grabbing" : ""}`}
        onMouseDown={e => e.preventDefault()} // no focus outline on the chart when dragging
        onPointerDown={startDrag}
        onPointerMove={drag}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        {chart}
      </div>
      <div className="absolute bottom-0 right-2 flex gap-1">
        <ZoomButton label="Zoom in" icon={<LuPlus />} onClick={() => zoom(1 / ZOOM_STEP)} disabled={!full} />
        <ZoomButton label="Zoom out" icon={<LuMinus />} onClick={() => zoom(ZOOM_STEP)} disabled={!zoomWindow} />
        <ZoomButton label="Reset zoom" icon={<LuRotateCcw />} onClick={() => setZoomWindow(null)} disabled={!zoomWindow} />
      </div>
    </div>
  );
}
