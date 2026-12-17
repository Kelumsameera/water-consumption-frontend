// Compact tank picture for the dashboard: level bar, cm and %.
export default function MiniTank({ levelCm = 0, maxHeightCm = 250, label, status }) {
  const level = Math.max(0, Math.min(Number(levelCm) || 0, maxHeightCm));
  const percent = Math.round((level / maxHeightCm) * 100);
  const online = status === "ONLINE";

  return (
    <div className="flex flex-col items-center gap-1 min-w-0">
      <div className="text-xs font-semibold text-slate-600 truncate">{label}</div>
      <div className="text-lg font-bold text-slate-900 leading-none">
        {level.toFixed(1)} <span className="text-xs font-medium text-slate-500">cm</span>
      </div>

      <div className="flex items-stretch gap-1.5 h-36">
        <div className="relative w-14 h-full border-[3px] border-slate-700 rounded-t-2xl rounded-b-md bg-slate-200 overflow-hidden">
          <div
            className="absolute bottom-0 left-0 w-full bg-linear-to-b from-blue-400 via-blue-600 to-blue-900 transition-[height] duration-700 ease-in-out"
            style={{ height: `${percent}%` }}
          />
        </div>
        <div className="flex flex-col justify-between text-[10px] text-slate-500 py-0.5">
          {[1, 0.75, 0.5, 0.25, 0].map(f => (
            <span key={f}>{Math.round(maxHeightCm * f)}</span>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-1.5 text-xs">
        <span className="font-semibold text-green-600">{percent}%</span>
        <span className={`w-2 h-2 rounded-full ${online ? "bg-green-500" : "bg-red-500"}`} />
        <span className={online ? "text-green-700" : "text-red-600"}>{status || "OFFLINE"}</span>
      </div>
    </div>
  );
}
