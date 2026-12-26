import { useId } from "react";

// Drawing units: the cylinder runs from FULL_Y (100 %) down to EMPTY_Y (0 %).
const LEFT = 18;
const RIGHT = 162;
const CX = (LEFT + RIGHT) / 2;
const RX = (RIGHT - LEFT) / 2;
const RY = 13;
const FULL_Y = 52;
const EMPTY_Y = 236;

const BODY = `M${LEFT} ${FULL_Y} V${EMPTY_Y} A${RX} ${RY} 0 0 0 ${RIGHT} ${EMPTY_Y} V${FULL_Y}`;
const DOME = `C${RIGHT} 34 134 26 116 23 H64 C46 26 ${LEFT} 34 ${LEFT} ${FULL_Y}`;
const RIBS = [83, 114, 145, 176, 207];

const WATER = ["#7dd3fc", "#38a3e8", "#1668c4", "#0b3f86"];
const LOW_WATER = ["#fde68a", "#fbbf24", "#d97706", "#92400e"];

// Cylindrical water tank with a see-through wall, a live water level and a height ruler.
export default function TankGraphic({ percent = 0, maxHeightCm, ticks = 10, tickUnit = "", tickSize = 9, className = "" }) {
  const id = useId();
  const ref = name => `url(#${id}${name})`;
  const level = Math.max(0, Math.min(100, percent));
  const water = level < 20 ? LOW_WATER : WATER;

  return (
    <svg viewBox="-16 0 244 268" className={className} role="img" aria-label={`Tank ${Math.round(level)}% full`}>
      <defs>
        <linearGradient id={`${id}water`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={water[1]} />
          <stop offset="0.45" stopColor={water[2]} />
          <stop offset="1" stopColor={water[3]} />
        </linearGradient>
        <linearGradient id={`${id}inside`} x1="0" x2="1">
          <stop offset="0" stopColor="#b6c3d1" />
          <stop offset="0.3" stopColor="#eef3f8" />
          <stop offset="0.7" stopColor="#dde5ed" />
          <stop offset="1" stopColor="#a3b1c0" />
        </linearGradient>
        <linearGradient id={`${id}shade`} x1="0" x2="1">
          <stop offset="0" stopColor="#0f172a" stopOpacity="0.5" />
          <stop offset="0.12" stopColor="#0f172a" stopOpacity="0.12" />
          <stop offset="0.22" stopColor="#fff" stopOpacity="0.5" />
          <stop offset="0.32" stopColor="#fff" stopOpacity="0.08" />
          <stop offset="0.68" stopColor="#0f172a" stopOpacity="0" />
          <stop offset="1" stopColor="#0f172a" stopOpacity="0.5" />
        </linearGradient>
        <linearGradient id={`${id}metal`} x1="0" x2="1">
          <stop offset="0" stopColor="#475569" />
          <stop offset="0.25" stopColor="#f1f5f9" />
          <stop offset="0.6" stopColor="#94a3b8" />
          <stop offset="1" stopColor="#334155" />
        </linearGradient>
        <linearGradient id={`${id}pipe`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#64748b" />
          <stop offset="0.35" stopColor="#f1f5f9" />
          <stop offset="1" stopColor="#475569" />
        </linearGradient>
        <radialGradient id={`${id}shadow`}>
          <stop offset="0" stopColor="#0f172a" stopOpacity="0.35" />
          <stop offset="1" stopColor="#0f172a" stopOpacity="0" />
        </radialGradient>
        <clipPath id={`${id}clip`}>
          <path d={`${BODY} A${RX} ${RY} 0 0 0 ${LEFT} ${FULL_Y} Z`} />
        </clipPath>
      </defs>

      {/* GROUND SHADOW + PLINTH */}
      <ellipse cx={CX} cy="255" rx="92" ry="12" fill={ref("shadow")} />
      <path d={`M10 240 V246 A80 14 0 0 0 170 246 V240 Z`} fill="#94a3b8" />
      <ellipse cx={CX} cy="240" rx="80" ry="14" fill="#cbd5e1" />

      {/* INLET + OUTLET PIPES */}
      <rect x="-12" y="64" width="32" height="9" fill={ref("pipe")} />
      <rect x="-12" y="214" width="32" height="10" fill={ref("pipe")} />
      <rect x="0" y="210" width="8" height="18" rx="1.5" fill={ref("pipe")} />
      <path d="M4 210 V203 M-3 203 H11" stroke="#dc2626" strokeWidth="3" strokeLinecap="round" />

      {/* INSIDE OF THE TANK */}
      <path d={`${BODY} ${DOME} Z`} fill={ref("inside")} />

      {/* WATER: drawn full, then moved down to the level */}
      <g clipPath={ref("clip")}>
        <g
          className="transition-transform duration-1000 ease-in-out"
          style={{ transform: `translateY(${((100 - level) / 100) * (EMPTY_Y - FULL_Y)}px)` }}
        >
          <path d={`M${LEFT} ${FULL_Y} V460 H${RIGHT} V${FULL_Y} Z`} fill={ref("water")} opacity="0.93" />
          <ellipse cx={CX} cy={FULL_Y} rx={RX} ry={RY} fill={water[0]} />
          <ellipse className="tank-ripple" cx={CX} cy={FULL_Y} rx={RX * 0.8} ry={RY * 0.75} fill="none" stroke="#fff" strokeWidth="1.2" />
          <ellipse className="tank-ripple tank-ripple-late" cx={CX} cy={FULL_Y} rx={RX * 0.8} ry={RY * 0.75} fill="none" stroke="#fff" strokeWidth="1.2" />
        </g>
      </g>

      {/* WALL: ribs, shading, outline */}
      {RIBS.map(y => (
        <g key={y} fill="none" strokeWidth="1.4">
          <path d={`M${LEFT} ${y} A${RX} ${RY} 0 0 0 ${RIGHT} ${y}`} stroke="#0f172a" opacity="0.22" />
          <path d={`M${LEFT} ${y + 1.8} A${RX} ${RY} 0 0 0 ${RIGHT} ${y + 1.8}`} stroke="#fff" opacity="0.4" />
        </g>
      ))}
      <path d={`${BODY} ${DOME} Z`} fill={ref("shade")} stroke="#475569" strokeWidth="2" strokeLinejoin="round" />
      <path d={`M${LEFT} ${FULL_Y} A${RX} ${RY} 0 0 0 ${RIGHT} ${FULL_Y}`} fill="none" stroke="#475569" strokeWidth="1.5" opacity="0.6" />

      {/* LID */}
      <path d="M62 14 V23 A28 5 0 0 0 118 23 V14 Z" fill={ref("metal")} stroke="#475569" />
      <ellipse cx={CX} cy="14" rx="28" ry="5.5" fill="#cbd5e1" stroke="#475569" />
      <path d="M82 13 V8 H98 V13" fill="none" stroke="#475569" strokeWidth="2.5" strokeLinejoin="round" />

      {/* RULER */}
      <path d={`M170 ${FULL_Y} V${EMPTY_Y}`} stroke="#94a3b8" />
      {Array.from({ length: ticks + 1 }, (_, i) => {
        const y = FULL_Y + (i / ticks) * (EMPTY_Y - FULL_Y);
        const cm = maxHeightCm * (1 - i / ticks);
        return (
          <g key={i}>
            <path d={`M170 ${y} H176`} stroke="#64748b" strokeWidth="1.2" />
            <text x="180" y={y} dominantBaseline="central" fontSize={tickSize} fill="#64748b">
              {tickUnit ? `${Number(cm.toFixed(1))} ${tickUnit}` : Math.round(cm)}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
