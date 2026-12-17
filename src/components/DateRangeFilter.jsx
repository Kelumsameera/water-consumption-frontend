import { LuSearch } from "react-icons/lu";
import { Button, Segmented } from "./ui";
import { RANGE_PRESETS, presetRange, toInputTime } from "../utils/time";

// value: { preset: "1h" | ... | "custom", start: Date, end: Date }
export default function DateRangeFilter({ value, onChange, onSubmit, loading, children }) {
  const options = [...RANGE_PRESETS.map(p => ({ value: p.key, label: p.label })), { value: "custom", label: "Custom" }];

  const pick = key => {
    if (key === "custom") onChange({ ...value, preset: "custom" });
    else onChange({ preset: key, ...presetRange(key) });
  };

  const setTime = (field, s) => {
    const d = new Date(s);
    if (!Number.isNaN(d.getTime())) onChange({ ...value, preset: "custom", [field]: d });
  };

  const input =
    "border border-slate-300 rounded-lg px-2.5 py-1.5 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500";

  return (
    <div className="flex flex-col xl:flex-row xl:items-center gap-3">
      <div className="overflow-x-auto">
        <Segmented options={options} value={value.preset} onChange={pick} />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <input type="datetime-local" className={input} value={toInputTime(value.start)} onChange={e => setTime("start", e.target.value)} aria-label="From" />
        <span className="text-slate-400 text-sm">to</span>
        <input type="datetime-local" className={input} value={toInputTime(value.end)} onChange={e => setTime("end", e.target.value)} aria-label="To" />
        {children}
        <Button variant="primary" icon={LuSearch} onClick={onSubmit} disabled={loading || value.end <= value.start}>
          {loading ? "Loading…" : "Search"}
        </Button>
      </div>
    </div>
  );
}
