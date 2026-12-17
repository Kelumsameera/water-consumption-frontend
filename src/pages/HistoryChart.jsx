import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Chart } from "chart.js/auto";
import zoomPlugin from "chartjs-plugin-zoom";
import "chartjs-adapter-moment";
import { LuChartLine, LuDownload, LuImage, LuZoomOut } from "react-icons/lu";

import DateRangeFilter from "../components/DateRangeFilter";
import { Button, Card, EmptyState, Notice, PageHeader, Segmented } from "../components/ui";
import { HISTORY_MAX_ROWS, getJson } from "../config/api";
import { PRESSURES, TANKS } from "../config/devices";
import { fmtDateTime, parseTime, presetRange, toApiTime } from "../utils/time";
import { fmtNum, statsByDevice } from "../utils/stats";
import { exportCsv } from "../utils/exporters";

Chart.register(zoomPlugin);

const SOURCES = {
  pressure: { label: "Pressure", endpoint: "/pressure/database/filter", unit: "Pa", devices: PRESSURES, digits: 2 },
  water: { label: "Tank level", endpoint: "/water-tank/database/filter", unit: "cm", devices: TANKS, digits: 1 },
};

export default function HistoryChart() {
  const canvasRef = useRef(null);
  const chartRef = useRef(null);

  const [source, setSource] = useState("pressure");
  const [range, setRange] = useState(() => ({ preset: "6h", ...presetRange("6h") }));
  const [series, setSeries] = useState({}); // device -> [{x, y}]
  const [hidden, setHidden] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [truncated, setTruncated] = useState([]);

  const src = SOURCES[source];

  const load = useCallback(async (srcKey, r) => {
    const s = SOURCES[srcKey];
    setLoading(true);
    setError(null);
    try {
      const q = `start=${encodeURIComponent(toApiTime(r.start))}&end=${encodeURIComponent(toApiTime(r.end))}`;
      // One request per device, so each device gets the full row limit.
      const results = await Promise.all(
        s.devices.map(d => getJson(`${s.endpoint}?${q}&device=${d.device}`).then(rows => [d.device, rows]))
      );
      const next = {};
      const cut = [];
      for (const [dev, rows] of results) {
        next[dev] = (rows || []).map(x => ({ x: parseTime(x.time).getTime(), y: Number(x.value) || 0 }));
        if ((rows || []).length >= HISTORY_MAX_ROWS) cut.push(dev);
      }
      setSeries(next);
      setTruncated(cut);
    } catch (e) {
      setError(`Could not load history (${e.message}).`);
      setSeries({});
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    const id = setTimeout(() => load("pressure", presetRange("6h")), 0);
    return () => clearTimeout(id);
  }, [load]);

  const changeSource = key => {
    setSource(key);
    setHidden({});
    load(key, range);
  };

  const total = Object.values(series).reduce((n, s) => n + s.length, 0);
  const stats = useMemo(
    () => statsByDevice(Object.entries(series).flatMap(([device, pts]) => pts.map(p => ({ device, value: p.y })))),
    [series]
  );

  /* CHART */
  useEffect(() => {
    chartRef.current?.destroy();
    chartRef.current = null;
    if (!canvasRef.current || total === 0) return undefined;

    chartRef.current = new Chart(canvasRef.current, {
      type: "line",
      data: {
        datasets: src.devices.map(d => ({
          label: d.label,
          data: series[d.device] || [],
          hidden: !!hidden[d.device],
          borderColor: d.color,
          backgroundColor: d.color + "22",
          fill: true,
          tension: 0.25,
          pointRadius: 0,
          borderWidth: 1.8,
        })),
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        parsing: false,
        normalized: true,
        interaction: { mode: "nearest", intersect: false, axis: "x" },
        scales: {
          x: { type: "time", time: { tooltipFormat: "DD MMM HH:mm:ss", displayFormats: { minute: "HH:mm", hour: "DD MMM HH:mm" } }, grid: { color: "#f1f5f9" }, ticks: { maxTicksLimit: 10, maxRotation: 0 } },
          y: { grid: { color: "#f1f5f9" }, title: { display: true, text: `${src.label} (${src.unit})` } },
        },
        plugins: {
          legend: { display: false },
          decimation: { enabled: true, algorithm: "lttb", samples: 800 },
          tooltip: { backgroundColor: "#0f172a", padding: 10 },
          zoom: {
            pan: { enabled: true, mode: "x" },
            zoom: { wheel: { enabled: true }, pinch: { enabled: true }, drag: { enabled: false }, mode: "x" },
          },
        },
      },
    });
    return () => chartRef.current?.destroy();
  }, [series, hidden, src, total]);

  const exportCSV = () => {
    const rows = src.devices.flatMap(d =>
      (series[d.device] || []).map(p => ({ device: d.label, time: fmtDateTime(new Date(p.x)), value: p.y.toFixed(src.digits) }))
    );
    exportCsv({
      fileName: `${source}_history_${toApiTime(range.start).slice(0, 10)}`,
      columns: [
        { header: "Device", key: "device" },
        { header: "Time", key: "time" },
        { header: `${src.label} (${src.unit})`, key: "value" },
      ],
      rows,
    });
  };

  const exportPNG = () => {
    const a = document.createElement("a");
    a.href = chartRef.current.toBase64Image();
    a.download = `${source}_history.png`;
    a.click();
  };

  return (
    <div className="p-4 lg:p-6 max-w-7xl mx-auto">
      <PageHeader subtitle="Compare readings over any period. Scroll to zoom, drag to pan."
        actions={
          <Segmented
            size="md"
            options={Object.entries(SOURCES).map(([k, s]) => ({ value: k, label: s.label }))}
            value={source}
            onChange={changeSource}
          />
        }
      />

      <Card className="mb-4">
        <div className="pt-1">
          <DateRangeFilter value={range} onChange={setRange} onSubmit={() => load(source, range)} loading={loading} />
        </div>
      </Card>

      {error && <div className="mb-4"><Notice tone="red">{error}</Notice></div>}
      {truncated.length > 0 && (
        <div className="mb-4">
          <Notice>
            Only the first {HISTORY_MAX_ROWS.toLocaleString()} readings per device were returned, so the chart ends early.
            Choose a shorter range to see the rest.
          </Notice>
        </div>
      )}

      <Card
        title={`${src.label} history`}
        subtitle={`${fmtDateTime(range.start)} – ${fmtDateTime(range.end)} · ${total.toLocaleString()} readings`}
        actions={
          total > 0 && (
            <>
              <Button icon={LuZoomOut} onClick={() => chartRef.current?.resetZoom()}><span className="hidden sm:inline">Reset zoom</span></Button>
              <Button icon={LuImage} onClick={exportPNG}><span className="hidden sm:inline">PNG</span></Button>
              <Button icon={LuDownload} onClick={exportCSV}><span className="hidden sm:inline">CSV</span></Button>
            </>
          )
        }
      >
        {total === 0 ? (
          <EmptyState icon={LuChartLine} title={loading ? "Loading…" : "No readings in this range"} text={loading ? undefined : "Try a longer range."} />
        ) : (
          <>
            {/* DEVICE TOGGLES + STATS */}
            <div className="flex flex-wrap gap-2 mb-3">
              {src.devices.map(d => {
                const s = stats[d.device];
                const off = hidden[d.device];
                return (
                  <button
                    key={d.device}
                    onClick={() => setHidden(h => ({ ...h, [d.device]: !h[d.device] }))}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-sm transition ${off ? "border-slate-200 text-slate-400 bg-slate-50" : "border-slate-300 bg-white"}`}
                    title={off ? "Show" : "Hide"}
                  >
                    <span className="w-2.5 h-2.5 rounded-full" style={{ background: off ? "#cbd5e1" : d.color }} />
                    <span className="font-medium">{d.label}</span>
                    {s && (
                      <span className="text-xs text-slate-500 tabular-nums">
                        min {fmtNum(s.min, src.digits)} · avg {fmtNum(s.avg, src.digits)} · max {fmtNum(s.max, src.digits)} {src.unit}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
            <div className="h-[55vh] min-h-72">
              <canvas ref={canvasRef} />
            </div>
          </>
        )}
      </Card>
    </div>
  );
}
