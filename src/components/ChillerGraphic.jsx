import { useId } from "react";
import { FLOW_COLORS } from "../config/devices";
import { fmtNum } from "../utils/stats";
import { Flange, Pipe, Tag } from "./WaterLine";

const CHILLED_Y = 275;

function Compressor({ x, body, metal }) {
  return (
    <g transform={`translate(${x} 0)`}>
      {/* discharge valve */}
      <rect x="112" y="92" width="26" height="42" fill="#3b4a63" />
      <rect x="102" y="84" width="46" height="14" rx="3" fill="#53647f" />
      <rect x="117" y="70" width="16" height="16" rx="2" fill="#3b4a63" />
      <rect x="0" y="130" width="190" height="76" rx="12" fill={body} />
      {[40, 52, 136, 148].map(fx => <rect key={fx} x={fx} y="123" width="9" height="90" rx="2" fill="#2b3850" stroke="#1e293b" />)}
      {[132, 148, 164, 180, 196].map(by => <circle key={by} cx="50.5" cy={by + 4} r="2.4" fill={metal} />)}
      <path d="M30 206 H70 L78 236 H22 Z M122 206 H162 L170 236 H114 Z" fill="#2b3850" />
    </g>
  );
}

// Screen on the control cabinet: machine name, water temperatures and their last hour.
function Display({ water, history }) {
  const lines = [["inlet", "#7dd3fc"], ["outlet", "#fcd34d"]];
  const all = history.flatMap(h => [h.inlet, h.outlet]);
  const min = Math.min(...all) - 0.5;
  const span = Math.max(...all) + 0.5 - min;
  const points = key =>
    history.map((h, i) => `${494 + (142 * i) / (history.length - 1)},${276 - (58 * (h[key] - min)) / span}`).join(" ");

  return (
    <g>
      <rect x="485" y="146" width="160" height="142" rx="5" fill="#111827" />
      <rect x="490" y="151" width="150" height="132" fill="#0b2a42" />
      <text x="565" y="169" textAnchor="middle" fontSize="17" fontWeight="700" fill="#fff">Machine Chiller</text>
      {lines.map(([key, color], i) => (
        <g key={key}>
          <text x={528 + i * 74} y="185" textAnchor="middle" fontSize="12" fill={color}>{key === "inlet" ? "IN" : "OUT"}</text>
          <text x={528 + i * 74} y="207" textAnchor="middle" fontSize="21" fontWeight="700" fill={color}>{fmtNum(water[key].temp)}°C</text>
        </g>
      ))}
      <path d="M494 218 H636 M494 247 H636 M494 276 H636" stroke="#fff" strokeOpacity="0.15" />
      {lines.map(([key, color]) => <polyline key={key} points={points(key)} fill="none" stroke={color} strokeWidth="2.5" strokeLinejoin="round" />)}
    </g>
  );
}

// history: [{ inlet, outlet }] temperatures, oldest first.
// Water-cooled screw chiller. Chilled water enters on the left and leaves on the right.
export default function ChillerGraphic({ water, history, className = "" }) {
  const id = useId();
  const ref = name => `url(#${id}${name})`;
  const tube = (name, stops) => (
    <linearGradient id={`${id}${name}`} x1="0" y1="0" x2="0" y2="1">
      {stops.map(([offset, color]) => <stop key={offset} offset={offset} stopColor={color} />)}
    </linearGradient>
  );

  return (
    <svg viewBox="0 20 1240 530" className={className} role="img" aria-label="Water-cooled chiller, demo data">
      <defs>
        {tube("pipe", [[0, "#64748b"], [0.35, "#f1f5f9"], [1, "#475569"]])}
        {tube("evaporator", [[0, "#1f2329"], [0.3, "#5b626c"], [0.6, "#2b3037"], [1, "#0f1216"]])}
        {tube("condenser", [[0, "#8593aa"], [0.3, "#dfe6f0"], [0.65, "#a9b6ca"], [1, "#66748c"]])}
        {tube("compressor", [[0, "#334155"], [0.3, "#7287a8"], [0.6, "#465877"], [1, "#1e293b"]])}
        {tube("drier", [[0, "#1e3a8a"], [0.35, "#6d8df0"], [1, "#172554"]])}
        {tube("cabinet", [[0, "#f8f8f4"], [1, "#dcddd6"]])}
        <radialGradient id={`${id}shadow`}>
          <stop offset="0" stopColor="#0f172a" stopOpacity="0.3" />
          <stop offset="1" stopColor="#0f172a" stopOpacity="0" />
        </radialGradient>
      </defs>

      <ellipse cx="620" cy="524" rx="330" ry="20" fill={ref("shadow")} />

      {/* WATER PIPES */}
      <Pipe from={0} to={335} y={CHILLED_Y} color={FLOW_COLORS.chilledIn} fill={ref("pipe")} />
      <Pipe from={905} to={1240} y={CHILLED_Y} color={FLOW_COLORS.chilledOut} fill={ref("pipe")} />
      {[312, 928].map(x => <Flange key={x} x={x} y={CHILLED_Y} fill={ref("pipe")} />)}

      {/* COMPRESSORS with their suction elbows */}
      {[["M372 168 H350 Q338 168 338 184 V240"], ["M868 168 H890 Q902 168 902 184 V240"]].map(([d]) => (
        <g key={d} fill="none">
          <path d={d} stroke="#16191d" strokeWidth="38" />
          <path d={d} stroke="#4b5159" strokeWidth="38" strokeDasharray="2 7" />
        </g>
      ))}
      <Compressor x={366} body={ref("compressor")} metal="#cbd5e1" />
      <Compressor x={684} body={ref("compressor")} metal="#cbd5e1" />

      {/* CONDENSER and EVAPORATOR (chilled water) */}
      <rect x="335" y="396" width="570" height="88" rx="14" fill={ref("condenser")} />
      <rect x="335" y="231" width="570" height="88" rx="14" fill={ref("evaporator")} />
      {[352, 860].map(x => (
        <g key={x}>
          <path d={`M${x} 222 H${x + 28} V512 H${x} Z`} fill="#93a2ba" stroke="#5f6e86" strokeWidth="2" />
          <rect x={x - 14} y="510" width="56" height="12" rx="2" fill="#76859d" />
          {[238, 312, 404, 476].map(y => <circle key={y} cx={x + 14} cy={y} r="4" fill="#5f6e86" />)}
        </g>
      ))}

      {/* REFRIGERANT LINES */}
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {["M400 319 V362 H436 M534 362 H560 V396", "M840 319 V362 H804 M706 362 H680 V396", "M491 78 H596 V150", "M809 78 H704 V150", "M388 140 V104 H440"].map(d => (
          <g key={d}>
            <path d={d} stroke="#8a4b20" strokeWidth="10" />
            <path d={d} stroke="#dc9a63" strokeWidth="4" />
          </g>
        ))}
      </g>
      {[436, 706].map(x => (
        <g key={x}>
          <rect x={x} y="346" width="98" height="32" rx="8" fill={ref("drier")} />
          <rect x={x + 8} y="342" width="8" height="40" rx="2" fill="#172554" />
          <rect x={x + 82} y="342" width="8" height="40" rx="2" fill="#172554" />
        </g>
      ))}

      {/* CONTROL CABINET */}
      <g>
        <rect x="478" y="138" width="284" height="198" rx="4" fill={ref("cabinet")} stroke="#9ca3af" strokeWidth="2" />
        <line x1="652" x2="652" y1="140" y2="334" stroke="#9ca3af" strokeWidth="2" />
        <g transform="translate(113 39) scale(0.8)"><Display water={water} history={history} /></g>
        {[["#b91c1c", 543], ["#16a34a", 565], ["#ef4444", 587]].map(([c, x]) => <circle key={x} cx={x} cy="306" r="7" fill={c} stroke="#6b7280" strokeWidth="2" />)}
        <rect x="662" y="222" width="9" height="42" rx="2" fill="#1f2937" />
        <rect x="680" y="278" width="38" height="46" fill="#f59e0b" />
        {[288, 296, 304, 312].map(y => <line key={y} x1="685" x2="713" y1={y} y2={y} stroke="#92400e" strokeWidth="2" />)}
        {[164, 196, 228, 260].map((y, i) => (
          <g key={y}>
            <circle cx="742" cy={y} r="12" fill="#fff" stroke="#6b7280" strokeWidth="3" />
            <line x1="742" y1={y} x2={742 + 8 * Math.cos(i - 2.4)} y2={y + 8 * Math.sin(i - 2.4)} stroke="#dc2626" strokeWidth="2" />
          </g>
        ))}
      </g>

      <text x="620" y="366" textAnchor="middle" fontSize="17" fontWeight="700" fill="#475569">Evaporator</text>
      <text x="620" y="447" textAnchor="middle" fontSize="19" fontWeight="700" fill="#1e293b">Condenser</text>
      <text x="620" y="40" textAnchor="middle" fontSize="22" fontWeight="700" fill="#b45309">DEMO DATA, no sensors connected</text>

      {/* READINGS */}
      <Tag x={10} y={96} title="Chilled water inlet" color={FLOW_COLORS.chilledIn} r={water.inlet} />
      <Tag x={980} y={96} title="Chilled water outlet" color={FLOW_COLORS.chilledOut} r={water.outlet} />
    </svg>
  );
}
