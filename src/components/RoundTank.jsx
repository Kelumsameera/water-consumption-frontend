import TankGraphic from "./TankGraphic";

// Large tank picture for the Water Tanks page.
export default function RoundTank({ levelCm = 0, maxHeightCm = 250, label = "Main Tank", online = true }) {
  const level = Number(levelCm) || 0;
  const percent = Math.max(0, Math.min(100, (level / maxHeightCm) * 100));

  return (
    <div className="flex flex-col items-center w-full">
      {label && <div className="mb-3 text-xl font-semibold text-slate-800">{label}</div>}

      <div className="mb-3 flex items-center gap-4">
        <div className="text-3xl font-bold text-slate-900">{online ? level.toFixed(1) : "--"} cm</div>
        <div className={`text-2xl font-semibold ${!online ? "text-slate-400" : percent < 20 ? "text-amber-600" : "text-green-600"}`}>{online ? `${Math.round(percent)}%` : "OFFLINE"}</div>
      </div>

      <TankGraphic percent={percent} maxHeightCm={maxHeightCm} tickUnit="cm" className={`w-full max-w-96 ${online ? "" : "grayscale opacity-50"}`} />
    </div>
  );
}
