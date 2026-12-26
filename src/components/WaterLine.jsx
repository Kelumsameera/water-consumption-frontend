import { fmtNum } from "../utils/stats";

// Drawing parts shared by the chiller and the raw water pump.

// Water pipe between two x positions, with moving dashes that show the flow direction.
export function Pipe({ from, to, y, color, fill }) {
  return (
    <g>
      <rect x={from} y={y - 15} width={to - from} height="30" fill={fill} />
      <line x1={from} x2={to} y1={y} y2={y} stroke={color} strokeWidth="12" />
      <line x1={from} x2={to} y1={y} y2={y} stroke="#fff" strokeOpacity="0.75" strokeWidth="4" strokeDasharray="14 22" className="pipe-flow" />
    </g>
  );
}

export function Flange({ x, y, fill }) {
  return <rect x={x - 6} y={y - 24} width="12" height="48" rx="2" fill={fill} stroke="#475569" />;
}

export function Tag({ x, y, title, color, r }) {
  const rows = [["Temp", r.temp, 1, "°C"], ["Flow", r.flow, 1, "m³/h"], ["Pressure", r.pressure, 2, "bar"]];
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width="250" height="150" rx="10" fill="#fff" stroke={color} strokeWidth="2.5" />
      <path d="M0 34 V10 A10 10 0 0 1 10 0 H240 A10 10 0 0 1 250 10 V34 Z" fill={color} />
      <text x="125" y="24" textAnchor="middle" fontSize="21" fontWeight="700" fill="#fff">{title}</text>
      {rows.map(([label, value, digits, unit], i) => (
        <g key={label} transform={`translate(0 ${66 + i * 34})`}>
          <text x="14" fontSize="22" fill="#64748b">{label}</text>
          <text x="182" textAnchor="end" fontSize="28" fontWeight="700" fill="#0f172a">{fmtNum(value, digits)}</text>
          <text x="188" fontSize="19" fill="#64748b">{unit}</text>
        </g>
      ))}
    </g>
  );
}
