import { useCallback, useEffect, useMemo, useState } from "react";
import {
  LuArrowDown, LuArrowUp, LuArrowUpDown, LuChevronLeft, LuChevronRight, LuDatabase,
  LuFileSpreadsheet, LuFileText, LuDownload,
} from "react-icons/lu";

import DateRangeFilter from "./DateRangeFilter";
import { Button, Card, EmptyState, Notice, PageHeader } from "./ui";
import { HISTORY_MAX_ROWS, getJson } from "../config/api";
import { deviceColor, deviceLabel } from "../config/devices";
import { fmtDateTime, parseTime, presetRange, toApiTime } from "../utils/time";
import { fmtNum, statsByDevice } from "../utils/stats";
import { exportCsv, exportExcel, exportPdf } from "../utils/exporters";

const PAGE_SIZE = 50;

// Generic search / summary / export page for one history endpoint.
// config: { title, subtitle, endpoint, unit, valueLabel, fileName, digits, icon, allowHideZeros }
export default function RecordsPage({ config }) {
  const [range, setRange] = useState(() => ({ preset: "1h", ...presetRange("1h") }));
  const [rows, setRows] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [device, setDevice] = useState("ALL");
  const [hideZeros, setHideZeros] = useState(false);
  const [sort, setSort] = useState({ key: "time", dir: "desc" });
  const [page, setPage] = useState(0);

  const search = useCallback(async (r) => {
    setLoading(true);
    setError(null);
    try {
      const q = `start=${encodeURIComponent(toApiTime(r.start))}&end=${encodeURIComponent(toApiTime(r.end))}`;
      const data = await getJson(`${config.endpoint}?${q}`);
      setRows(
        (Array.isArray(data) ? data : []).map((x, i) => ({
          id: i + 1,
          device: x.device,
          label: deviceLabel(x.device),
          value: Number(x.value),
          date: parseTime(x.time),
        }))
      );
      setPage(0);
    } catch (e) {
      setError(`Could not load records (${e.message}).`);
      setRows([]);
    }
    setLoaded(true);
    setLoading(false);
  }, [config.endpoint]);

  // Load the last hour when the page opens.
  useEffect(() => {
    const id = setTimeout(() => search(presetRange("1h")), 0);
    return () => clearTimeout(id);
  }, [search]);

  const devices = useMemo(() => [...new Set(rows.map(r => r.device))], [rows]);

  const filtered = useMemo(
    () => rows.filter(r => (device === "ALL" || r.device === device) && (!hideZeros || r.value !== 0)),
    [rows, device, hideZeros]
  );

  const sorted = useMemo(() => {
    const k = sort.key === "time" ? "date" : sort.key;
    const dir = sort.dir === "asc" ? 1 : -1;
    return [...filtered].sort((a, b) => {
      const A = a[k], B = b[k];
      if (A instanceof Date) return (A - B) * dir;
      if (typeof A === "number") return (A - B) * dir;
      return String(A).localeCompare(String(B)) * dir;
    });
  }, [filtered, sort]);

  const stats = useMemo(() => statsByDevice(filtered), [filtered]);
  const pages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const pageRows = sorted.slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE);

  const toggleSort = key => {
    setSort(s => ({ key, dir: s.key === key && s.dir === "asc" ? "desc" : "asc" }));
    setPage(0);
  };

  const columns = [
    { header: "#", key: "id", width: 8 },
    { header: "Device", key: "label", width: 26 },
    { header: `${config.valueLabel} (${config.unit})`, key: "value", width: 16, format: r => r.value.toFixed(config.digits) },
    { header: "Time", key: "time", width: 24, format: r => fmtDateTime(r.date) },
  ];
  const fileName = `${config.fileName}_${toApiTime(range.start).slice(0, 10)}`;
  const subtitle = `${fmtDateTime(range.start)} – ${fmtDateTime(range.end)} · ${sorted.length} rows`;

  const SortIcon = ({ k }) =>
    sort.key !== k ? <LuArrowUpDown className="opacity-40" /> : sort.dir === "asc" ? <LuArrowUp /> : <LuArrowDown />;

  return (
    <div className="p-4 lg:p-6 max-w-7xl mx-auto">
      <PageHeader subtitle={config.subtitle} />

      <Card className="mb-4">
        <div className="pt-1">
          <DateRangeFilter value={range} onChange={setRange} onSubmit={() => search(range)} loading={loading} />
        </div>
      </Card>

      {error && <div className="mb-4"><Notice tone="red">{error}</Notice></div>}
      {rows.length >= HISTORY_MAX_ROWS && (
        <div className="mb-4">
          <Notice>
            The server returns at most {HISTORY_MAX_ROWS.toLocaleString()} rows, oldest first, so this list stops at{" "}
            {fmtDateTime(rows[rows.length - 1].date)}. Choose a shorter range to see later readings.
          </Notice>
        </div>
      )}

      {/* SUMMARY */}
      {Object.keys(stats).length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
          {Object.entries(stats).map(([dev, s], i) => (
            <div key={dev} className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
              <div className="flex items-center gap-2 mb-2">
                <span className="w-2.5 h-2.5 rounded-full" style={{ background: deviceColor(dev, i) }} />
                <span className="text-sm font-semibold text-slate-800">{deviceLabel(dev)}</span>
                <span className="ml-auto text-xs text-slate-400">{s.count.toLocaleString()} readings</span>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center">
                {[["Min", s.min], ["Average", s.avg], ["Max", s.max]].map(([l, v]) => (
                  <div key={l} className="rounded-lg bg-slate-50 py-2">
                    <div className="text-[11px] text-slate-500">{l}</div>
                    <div className="font-bold text-slate-900">
                      {fmtNum(v, config.digits)} <span className="text-xs font-medium text-slate-500">{config.unit}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      <Card
        title="Readings"
        subtitle={loaded ? subtitle : undefined}
        actions={
          rows.length > 0 && (
            <>
              <select
                value={device}
                onChange={e => { setDevice(e.target.value); setPage(0); }}
                className="border border-slate-300 rounded-lg px-2 py-1.5 text-sm"
              >
                <option value="ALL">All devices</option>
                {devices.map(d => <option key={d} value={d}>{deviceLabel(d)}</option>)}
              </select>
              {config.allowHideZeros && (
                <label className="hidden sm:flex items-center gap-1.5 text-sm text-slate-600">
                  <input type="checkbox" checked={hideZeros} onChange={e => { setHideZeros(e.target.checked); setPage(0); }} />
                  Hide zeros
                </label>
              )}
              <Button icon={LuFileSpreadsheet} onClick={() => exportExcel({ fileName, sheet: config.title, columns, rows: sorted })}>
                <span className="hidden sm:inline">Excel</span>
              </Button>
              <Button icon={LuFileText} onClick={() => exportPdf({ fileName, title: config.title, subtitle, columns, rows: sorted })}>
                <span className="hidden sm:inline">PDF</span>
              </Button>
              <Button icon={LuDownload} onClick={() => exportCsv({ fileName, columns, rows: sorted })}>
                <span className="hidden sm:inline">CSV</span>
              </Button>
            </>
          )
        }
      >
        {sorted.length === 0 ? (
          <EmptyState
            icon={config.icon || LuDatabase}
            title={loading ? "Loading…" : loaded ? "No readings in this range" : "Choose a range"}
            text={loaded && !loading ? "Try a longer range or another device." : undefined}
          />
        ) : (
          <>
            <div className="overflow-x-auto rounded-lg border border-slate-200">
              <table className="min-w-full text-sm">
                <thead className="bg-slate-50 text-slate-600 text-xs uppercase tracking-wide">
                  <tr>
                    {[["id", "#"], ["label", "Device"], ["value", `${config.valueLabel} (${config.unit})`], ["time", "Time"]].map(([k, l]) => (
                      <th key={k} className={`px-3 py-2.5 font-semibold ${k === "value" ? "text-right" : "text-left"}`}>
                        <button onClick={() => toggleSort(k)} className="inline-flex items-center gap-1 hover:text-slate-900">
                          {l} <SortIcon k={k} />
                        </button>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {pageRows.map(r => (
                    <tr key={r.id} className="hover:bg-slate-50">
                      <td className="px-3 py-2 text-slate-400 tabular-nums">{r.id}</td>
                      <td className="px-3 py-2">
                        <span className="inline-flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full" style={{ background: deviceColor(r.device) }} />
                          {r.label}
                        </span>
                      </td>
                      <td className="px-3 py-2 text-right font-semibold tabular-nums">{r.value.toFixed(config.digits)}</td>
                      <td className="px-3 py-2 text-slate-600 tabular-nums">{fmtDateTime(r.date)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-between mt-3 text-sm text-slate-600">
              <span>
                {page * PAGE_SIZE + 1}–{Math.min(sorted.length, (page + 1) * PAGE_SIZE)} of {sorted.length.toLocaleString()}
              </span>
              <div className="flex items-center gap-1">
                <Button variant="ghost" icon={LuChevronLeft} onClick={() => setPage(p => p - 1)} disabled={page === 0} aria-label="Previous page" />
                <span className="px-2 tabular-nums">{page + 1} / {pages}</span>
                <Button variant="ghost" icon={LuChevronRight} onClick={() => setPage(p => p + 1)} disabled={page >= pages - 1} aria-label="Next page" />
              </div>
            </div>
          </>
        )}
      </Card>

    </div>
  );
}
