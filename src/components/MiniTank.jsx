import TankGraphic from "./TankGraphic";
import { StatusBadge } from "./ui";

// Compact tank picture: level, cm, % and status.
export default function MiniTank({ levelCm = 0, maxHeightCm = 250, label, status, height = "h-40" }) {
  const online = status === "ONLINE";
  const level = Number(levelCm) || 0;
  const percent = Math.max(0, Math.min(100, (level / maxHeightCm) * 100));

  return (
    <div className="flex flex-col items-center gap-1 flex-1 min-w-0">
      <div className="text-xs font-semibold text-slate-600 truncate">{label}</div>
      <div className="text-lg font-bold text-slate-900 leading-none tabular-nums">
        {online ? level.toFixed(1) : "--"} <span className="text-xs font-medium text-slate-500">cm</span>
      </div>

      <TankGraphic percent={percent} maxHeightCm={maxHeightCm} ticks={4} tickSize={17} className={`${height} max-w-full ${online ? "" : "grayscale opacity-50"}`} />

      <div className="flex items-center gap-2 text-xs">
        <span className="font-bold text-slate-700">{online ? `${Math.round(percent)}%` : "--"}</span>
        <StatusBadge status={status} />
      </div>
    </div>
  );
}
