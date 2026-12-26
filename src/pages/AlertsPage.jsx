import { useCallback, useEffect, useMemo, useState } from "react";
import { LuBellRing, LuCircleCheck, LuDownload, LuFileText, LuMail, LuSend } from "react-icons/lu";

import DateRangeFilter from "../components/DateRangeFilter";
import { Button, Card, EmptyState, Notice, PageHeader } from "../components/ui";
import { getJson, postJson } from "../config/api";
import { deviceColor, deviceLabel } from "../config/devices";
import { usePolling } from "../hooks";
import { exportCsv, exportPdf } from "../utils/exporters";
import { fmtDateTime, fmtDuration, parseTime, presetRange, toApiTime } from "../utils/time";

const KINDS = { low: "Low", high: "High", offline: "Offline" };

function PhoneAlerts() {
  const channels = usePolling("/notifications", 60000).data;
  const [result, setResult] = useState(null);
  const on = channels && (channels.telegram || channels.email);

  const test = async () => {
    setResult("Sending…");
    try {
      const sent = await postJson("/notifications/test");
      setResult(Object.entries(sent).map(([c, r]) => `${c}: ${r}`).join(" · "));
    } catch (e) {
      setResult(e.message);
    }
  };

  return (
    <Card
      title="Phone alerts"
      subtitle="Sent by the server, also when no dashboard is open"
      className="mb-4"
      actions={on && <Button icon={LuSend} onClick={test}>Send test</Button>}
    >
      <div className="flex flex-wrap items-center gap-2 text-sm">
        {[["telegram", "Telegram", <LuSend />], ["email", "Email", <LuMail />]].map(([key, label, icon]) => (
          <span key={key} className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-medium ${channels?.[key] ? "bg-green-50 text-green-700" : "bg-slate-100 text-slate-500"}`}>
            {icon} {label}: {channels?.[key] ? "on" : "not set up"}
          </span>
        ))}
        {result && <span className="text-slate-600">{result}</span>}
      </div>
    </Card>
  );
}

export default function AlertsPage() {
  const [range, setRange] = useState(() => ({ preset: "7d", ...presetRange("7d") }));
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const search = useCallback(async r => {
    setLoading(true);
    setError(null);
    try {
      const q = `start=${encodeURIComponent(toApiTime(r.start))}&end=${encodeURIComponent(toApiTime(r.end))}`;
      const now = Date.now();
      setRows((await getJson(`/alerts?${q}`)).map(a => {
        const started = parseTime(a.started);
        const ended = a.ended ? parseTime(a.ended) : null;
        return { ...a, started, ended, seconds: ((ended ?? now) - started) / 1000 };
      }));
    } catch (e) {
      setError(`Could not load alerts (${e.message}).`);
      setRows([]);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    const id = setTimeout(() => search(presetRange("7d")), 0);
    return () => clearTimeout(id);
  }, [search]);

  const summary = useMemo(() => {
    const out = {};
    for (const a of rows) {
      const s = (out[a.device] ||= { count: 0, seconds: 0 });
      s.count += 1;
      s.seconds += a.seconds;
    }
    return Object.entries(out);
  }, [rows]);

  const columns = [
    { header: "Device", key: "device", format: a => deviceLabel(a.device) },
    { header: "Problem", key: "kind", format: a => KINDS[a.kind] || a.kind },
    { header: "Worst value", key: "worst", format: a => (a.worst == null ? "-" : `${a.worst.toFixed(1)} ${a.unit}`) },
    { header: "Limit", key: "limit_value", format: a => (a.limit_value == null ? "-" : `${a.limit_value} ${a.unit}`) },
    { header: "Started", key: "started", format: a => fmtDateTime(a.started) },
    { header: "Ended", key: "ended", format: a => (a.ended ? fmtDateTime(a.ended) : "Still open") },
    { header: "Lasted", key: "seconds", format: a => fmtDuration(a.seconds) },
  ];
  const file = { fileName: `alerts_${toApiTime(range.start).slice(0, 10)}`, columns, rows };

  return (
    <div className="p-4 lg:p-6">
      <PageHeader subtitle="Every time a reading went outside its limits or a sensor went offline." />
      <PhoneAlerts />

      <Card className="mb-4">
        <div className="pt-1">
          <DateRangeFilter value={range} onChange={setRange} onSubmit={() => search(range)} loading={loading} />
        </div>
      </Card>

      {error && <div className="mb-4"><Notice tone="red">{error}</Notice></div>}

      {summary.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 mb-4">
          {summary.map(([device, s], i) => (
            <div key={device} className="bg-white rounded-xl border border-slate-200 shadow-sm px-4 py-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                <span className="w-2.5 h-2.5 rounded-full" style={{ background: deviceColor(device, i) }} />
                {deviceLabel(device)}
              </div>
              <div className="mt-1 text-sm text-slate-600">{s.count} alert{s.count === 1 ? "" : "s"} · {fmtDuration(s.seconds)} in total</div>
            </div>
          ))}
        </div>
      )}

      <Card
        title="Alert history"
        subtitle={`${rows.length} alerts`}
        actions={rows.length > 0 && (
          <>
            <Button icon={LuFileText} onClick={() => exportPdf({ ...file, title: "Alert history", subtitle: `${fmtDateTime(range.start)} - ${fmtDateTime(range.end)}` })}>PDF</Button>
            <Button icon={LuDownload} onClick={() => exportCsv(file)}>CSV</Button>
          </>
        )}
      >
        {rows.length === 0 ? (
          <EmptyState icon={loading ? LuBellRing : LuCircleCheck} title={loading ? "Loading…" : error ? "Not loaded" : "No alerts in this range"} />
        ) : (
          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="min-w-full text-sm">
              <thead className="bg-slate-50 text-slate-600 text-xs uppercase tracking-wide">
                <tr>{columns.map(c => <th key={c.key} className="px-3 py-2.5 font-semibold text-left whitespace-nowrap">{c.header}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map(a => (
                  <tr key={a.id} className={a.ended ? "hover:bg-slate-50" : "bg-red-50"}>
                    {columns.map(c => <td key={c.key} className="px-3 py-2 whitespace-nowrap tabular-nums">{c.format(a)}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
