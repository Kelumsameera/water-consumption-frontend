import { StatusBadge } from "./ui";

// Compact tank picture: level bar, cm, % and status.
export default function MiniTank({ levelCm = 0, maxHeightCm = 250, label, status, height = "h-36" }) {
  const level = Math.max(0, Math.min(Number(levelCm) || 0, maxHeightCm));
  const percent = Math.round((level / maxHeightCm) * 100);
  const fill = percent < 20 ? "from-amber-300 via-amber-500 to-amber-700" : "from-sky-400 via-blue-600 to-blue-900";

  return (
    <div className="flex flex-col items-center gap-1.5 min-w-0">
      <div className="text-xs font-semibold text-slate-600 truncate">{label}</div>
      <div className="text-lg font-bold text-slate-900 leading-none tabular-nums">
        {(Number(levelCm) || 0).toFixed(1)} <span className="text-xs font-medium text-slate-500">cm</span>
      </div>

      <div className={`flex items-stretch gap-1.5 ${height}`}>
        <div className="relative w-14 h-full border-[3px] border-slate-600 rounded-t-2xl rounded-b-md bg-slate-100 overflow-hidden">
          <div
            className={`absolute bottom-0 left-0 w-full bg-linear-to-b ${fill} transition-[height] duration-700 ease-in-out`}
            style={{ height: `${percent}%` }}
          />
          <div className="absolute inset-y-0 left-1.5 w-1.5 bg-white/30 rounded-full" />
        </div>
        <div className="flex flex-col justify-between text-[10px] text-slate-400 py-0.5 tabular-nums">
          {[1, 0.75, 0.5, 0.25, 0].map(f => <span key={f}>{Math.round(maxHeightCm * f)}</span>)}
        </div>
      </div>

      <div className="flex items-center gap-2 text-xs">
        <span className="font-bold text-slate-700">{percent}%</span>
        <StatusBadge status={status} />
      </div>
    </div>
  );
}
