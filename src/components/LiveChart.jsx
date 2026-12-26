import { useEffect, useRef, useState } from "react";
import { Chart } from "chart.js/auto";
import zoomPlugin from "chartjs-plugin-zoom";
import "chartjs-adapter-moment";
import { LuImage, LuPause, LuPlay, LuZoomOut } from "react-icons/lu";

import { Button, Card, PageHeader, Segmented } from "./ui";
import { useUiScale } from "../hooks";
import { socket } from "../live/socket";

Chart.register(zoomPlugin);

const WINDOWS = [
  { value: 1, label: "1 min" },
  { value: 2, label: "2 min" },
  { value: 5, label: "5 min" },
  { value: 10, label: "10 min" },
];
const MAX_POINTS = 1200;
const GAP_MS = 15000;

// Streaming chart of one socket event.
// series: [{ device, label, color }] and values: { device: number, or nothing while there is no live reading } must cover the same devices;
// readValue(data) returns the reading, or null to skip it. Pass both series and readValue as constants.
export default function LiveChart({ event, series, readValue, values, unit, digits = 1, axisTitle, fileName }) {
  const scale = useUiScale();
  const canvasRef = useRef(null);
  const chartRef = useRef(null);
  const pausedRef = useRef(false);
  const windowRef = useRef(2);

  const [paused, setPaused] = useState(false);
  const [windowMin, setWindowMin] = useState(2);

  /* CHART */
  useEffect(() => {
    const ctx = canvasRef.current.getContext("2d");
    chartRef.current = new Chart(ctx, {
      type: "line",
      data: {
        datasets: series.map(p => {
          const g = ctx.createLinearGradient(0, 0, 0, 420);
          g.addColorStop(0, p.color + "40");
          g.addColorStop(1, p.color + "00");
          return {
            label: p.label,
            device: p.device,
            data: [],
            borderColor: p.color,
            backgroundColor: g,
            fill: true,
            tension: 0.3,
            pointRadius: 0,
            borderWidth: 2,
            spanGaps: GAP_MS, // break the line where a sensor went silent
          };
        }),
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        parsing: false,
        interaction: { intersect: false, mode: "index" },
        scales: {
          x: { type: "time", time: { tooltipFormat: "HH:mm:ss", displayFormats: { millisecond: "HH:mm:ss", second: "HH:mm:ss", minute: "HH:mm" } }, grid: { color: "#f1f5f9" }, ticks: { maxTicksLimit: 10, maxRotation: 0 } },
          y: { grid: { color: "#f1f5f9" }, title: { display: true, text: axisTitle } },
        },
        plugins: {
          legend: { position: "top", labels: { usePointStyle: true, boxWidth: 8 } },
          tooltip: { backgroundColor: "#0f172a", padding: 10 },
          zoom: {
            pan: { enabled: true, mode: "x" },
            zoom: { wheel: { enabled: true }, pinch: { enabled: true }, mode: "x" },
          },
        },
      },
    });
    return () => chartRef.current?.destroy();
  }, [series, axisTitle]);

  /* TEXT SIZE follows the screen size */
  useEffect(() => {
    const chart = chartRef.current;
    chart.options.font = { size: 12 * scale };
    chart.update("none");
  }, [scale, series, axisTitle]);

  /* LIVE DATA (shared socket) */
  useEffect(() => {
    const onData = data => {
      const chart = chartRef.current;
      if (!chart || pausedRef.current || !data?.device) return;
      const ds = chart.data.datasets.find(d => d.device === data.device);
      if (!ds) return;
      const value = readValue(data);
      if (value == null) return;
      const now = Date.now();
      ds.data.push({ x: now, y: value });
      const cutoff = now - windowRef.current * 60e3;
      while (ds.data.length && (ds.data[0].x < cutoff || ds.data.length > MAX_POINTS)) ds.data.shift();
      chart.update("none");
    };
    socket.on(event, onData);
    return () => socket.off(event, onData);
  }, [event, readValue]);

  const togglePause = () => {
    pausedRef.current = !pausedRef.current;
    setPaused(pausedRef.current);
  };

  const changeWindow = m => {
    windowRef.current = m;
    setWindowMin(m);
  };

  const exportPNG = () => {
    const a = document.createElement("a");
    a.href = chartRef.current.toBase64Image();
    a.download = fileName;
    a.click();
  };

  return (
    <div className="p-4 lg:p-6 h-full flex flex-col">
      <PageHeader subtitle="Streams every reading as it arrives. Scroll to zoom, drag to pan."
        actions={
          <>
            <Segmented options={WINDOWS} value={windowMin} onChange={changeWindow} />
            <Button icon={paused ? LuPlay : LuPause} onClick={togglePause} variant={paused ? "primary" : "secondary"}>
              {paused ? "Resume" : "Pause"}
            </Button>
            <Button icon={LuZoomOut} onClick={() => chartRef.current?.resetZoom()}>Reset zoom</Button>
            <Button icon={LuImage} onClick={exportPNG}>PNG</Button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 mb-4">
        {series.map(p => (
          <div key={p.device} className="bg-white rounded-xl border border-slate-200 shadow-sm px-4 py-3 flex items-center gap-3">
            <span className="w-3 h-3 rounded-full" style={{ background: p.color }} />
            <div className="min-w-0">
              <div className="text-xs text-slate-500 truncate">{p.label}</div>
              <div className="text-xl font-bold tabular-nums">{values[p.device]?.toFixed(digits) ?? "--"} <span className="text-sm font-medium text-slate-500">{unit}</span></div>
            </div>
            {paused && <span className="ml-auto text-[0.6875rem] font-semibold text-amber-600">PAUSED</span>}
          </div>
        ))}
      </div>

      <Card fill className="flex-1 min-h-80">
        <canvas ref={canvasRef} />
      </Card>
    </div>
  );
}
