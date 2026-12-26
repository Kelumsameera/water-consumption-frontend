import { useCallback, useEffect, useState } from "react";
import { saveAs } from "file-saver";
import { LuDatabaseBackup, LuDownload, LuFileText } from "react-icons/lu";

import { Button, Card, EmptyState, Notice, PageHeader, Segmented } from "../components/ui";
import { API_URL, getJson, postJson } from "../config/api";
import { toApiTime } from "../utils/time";

const PERIODS = [{ value: "day", label: "Daily" }, { value: "month", label: "Monthly" }];
const size = bytes => (bytes < 1e6 ? `${Math.ceil(bytes / 1000)} KB` : `${(bytes / 1e6).toFixed(1)} MB`);

function FileList({ files, path, icon: Icon, empty }) {
  if (!files?.length) return <EmptyState icon={Icon} title={empty} />;
  return (
    <ul className="divide-y divide-slate-100 max-h-96 overflow-y-auto">
      {files.map(f => (
        <li key={f.name} className="flex items-center gap-3 py-2 text-sm">
          <Icon className="shrink-0 text-slate-400" />
          <span className="min-w-0 truncate text-slate-800">{f.name}</span>
          <span className="ml-auto shrink-0 text-xs text-slate-500">{size(f.size)}</span>
          <a href={`${API_URL}${path}/${f.name}`} className="shrink-0 inline-flex items-center gap-1 font-medium text-blue-700 hover:underline">
            <LuDownload /> Download
          </a>
        </li>
      ))}
    </ul>
  );
}

export default function ReportsPage() {
  const [reports, setReports] = useState(null);
  const [backups, setBackups] = useState(null);
  const [period, setPeriod] = useState("day");
  const [day, setDay] = useState(() => toApiTime(new Date()).slice(0, 10));
  const [busy, setBusy] = useState(null);
  const [error, setError] = useState(null);

  const run = useCallback(async (name, work) => {
    setBusy(name);
    setError(null);
    try {
      await work();
    } catch (e) {
      setError(e.message);
    }
    setBusy(null);
  }, []);

  useEffect(() => {
    getJson("/reports").then(setReports).catch(e => setError(`Could not load reports (${e.message}).`));
    getJson("/backups").then(setBackups).catch(e => setError(`Could not load backups (${e.message}).`));
  }, []);

  const build = () => run("report", async () => {
    const res = await fetch(`${API_URL}/reports/build?period=${period}&date=${day}`);
    if (!res.ok) throw new Error(res.status === 404 ? "There are no readings in that period." : `Could not make the report (HTTP ${res.status}).`);
    saveAs(await res.blob(), period === "day" ? `daily_${day}.pdf` : `monthly_${day.slice(0, 7)}.pdf`);
  });

  return (
    <div className="p-4 lg:p-6 space-y-4">
      <PageHeader subtitle="Reports are made every night. The monthly one comes on the first day of the next month." />
      {error && <Notice tone="red">{error}</Notice>}

      <Card title="Make a report" subtitle="Min, average, max, time outside limits, water used and alerts">
        <div className="flex flex-wrap items-center gap-3 pt-1">
          <Segmented size="md" options={PERIODS} value={period} onChange={setPeriod} />
          <input
            type={period === "day" ? "date" : "month"}
            value={period === "day" ? day : day.slice(0, 7)}
            onChange={e => e.target.value && setDay(e.target.value.length === 7 ? `${e.target.value}-01` : e.target.value)}
            className="border border-slate-300 rounded-lg px-2.5 py-1.5 text-sm text-slate-700"
            aria-label="Report period"
          />
          <Button variant="primary" icon={LuFileText} onClick={build} disabled={busy !== null}>{busy === "report" ? "Making…" : "Download PDF"}</Button>
        </div>
      </Card>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <Card title="Saved reports" subtitle="Made automatically">
          <FileList files={reports} path="/reports" icon={LuFileText} empty="No reports yet. The first one comes tonight." />
        </Card>

        <Card
          title="Database backups"
          subtitle={backups ? `One a day, newest ${backups.keep} kept` : undefined}
          actions={
            <Button icon={LuDatabaseBackup} disabled={busy !== null} onClick={() => run("backup", async () => setBackups(await postJson("/backups")))}>
              {busy === "backup" ? "Working…" : "Back up now"}
            </Button>
          }
        >
          <div className="space-y-2">
            {backups?.last_error && <Notice tone="red">Last backup failed: {backups.last_error}</Notice>}
            {backups && !backups.separate_folder && (
              <Notice>Backups are on the same disk as the database. Download one to another computer now and then, or set BACKUP_DIR to another disk.</Notice>
            )}
            <FileList files={backups?.files} path="/backups" icon={LuDatabaseBackup} empty="No backups yet" />
          </div>
        </Card>
      </div>
    </div>
  );
}
