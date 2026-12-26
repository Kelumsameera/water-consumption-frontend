import { useId } from "react";
import { FLOW_COLORS } from "../config/devices";
import { Flange, Pipe, Tag } from "./WaterLine";

const PIPE_Y = 330;
const PUMP_Y = 440; // centre of the pump in its own drawing, before it is scaled up

function Pump({ metal, running }) {
  return (
    <g transform="translate(148 -462) scale(1.8)">
      <rect x="92" y={PUMP_Y + 34} width="96" height="12" rx="2" fill="#475569" />
      {/* motor */}
      <rect x="108" y="322" width="64" height="76" rx="6" fill="#1d5fa8" />
      {[118, 129, 140, 151, 162].map(x => <line key={x} x1={x} x2={x} y1="330" y2="390" stroke="#134577" strokeWidth="3" />)}
      <rect x="114" y="312" width="52" height="12" rx="4" fill="#134577" />
      <rect x="126" y="396" width="28" height="14" fill={metal} />
      {/* casing and impeller */}
      <circle cx="140" cy={PUMP_Y} r="38" fill="#1d5fa8" stroke="#134577" strokeWidth="4" />
      <circle cx="140" cy={PUMP_Y} r="25" fill="#e0f2fe" />
      <g className={running ? "pump-spin" : ""}>
        <circle cx="140" cy={PUMP_Y} r="24" fill="none" />
        {[0, 72, 144, 216, 288].map(a => (
          <path key={a} d={`M140 ${PUMP_Y} q14 -4 13 -20`} transform={`rotate(${a} 140 ${PUMP_Y})`} fill="none" stroke="#0f766e" strokeWidth="5" strokeLinecap="round" />
        ))}
      </g>
      <circle cx="140" cy={PUMP_Y} r="6" fill="#134577" />
    </g>
  );
}

// Raw water pump on its own line: water enters on the left and leaves on the right.
export default function RawPumpGraphic({ water, className = "" }) {
  const id = useId();
  const metal = `url(#${id}pipe)`;

  return (
    <svg viewBox="0 20 800 530" className={className} role="img" aria-label="Raw water pump, demo data">
      <defs>
        <linearGradient id={`${id}pipe`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#64748b" />
          <stop offset="0.35" stopColor="#f1f5f9" />
          <stop offset="1" stopColor="#475569" />
        </linearGradient>
      </defs>
      <text x="400" y="40" textAnchor="middle" fontSize="22" fontWeight="700" fill="#b45309">DEMO DATA, no sensors connected</text>
      <Pipe from={0} to={400} y={PIPE_Y} color={FLOW_COLORS.rawIn} fill={metal} />
      <Pipe from={400} to={800} y={PIPE_Y} color={FLOW_COLORS.rawOut} fill={metal} />
      {[312, 488].map(x => <Flange key={x} x={x} y={PIPE_Y} fill={metal} />)}
      <Pump metal={metal} running={water.inlet.flow > 0} />
      <text x="400" y="462" textAnchor="middle" fontSize="24" fontWeight="700" fill="#334155">Raw water pump</text>
      <Tag x={10} y={130} title="Raw water inlet" color={FLOW_COLORS.rawIn} r={water.inlet} />
      <Tag x={540} y={130} title="Raw water outlet" color={FLOW_COLORS.rawOut} r={water.outlet} />
    </svg>
  );
}
