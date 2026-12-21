// Reusable props in the soft-diorama style: flat shapes, bevel highlight, soft volume.
import React from "react";
import { C } from "../../style/tokens";
import { shade } from "../../lib/anim";

/** Clock face (used by the wall clock, pocket watch and the match-cut). r = radius. */
export const ClockFace: React.FC<{ r: number; f: number; speed?: number; hour?: number; id: string; case?: string; numerals?: boolean }> = ({ r, f, speed = 1, hour = 10.2, id, case: cs = C.brass, numerals = true }) => {
  const minAng = ((hour % 1) * 360 + f * 0.1 * speed) % 360;
  const hrAng = ((hour / 12) * 360 + f * 0.1 * speed / 12) % 360;
  const secAng = (f * 6 * speed) / 10;
  return (
    <g>
      <defs>
        <radialGradient id={`${id}-face`} cx="0.4" cy="0.35" r="0.75">
          <stop offset="0" stopColor="#FFF9EC" />
          <stop offset="1" stopColor={C.parchmentShade} />
        </radialGradient>
        <linearGradient id={`${id}-case`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={shade(cs, 0.35)} />
          <stop offset="0.5" stopColor={cs} />
          <stop offset="1" stopColor={shade(cs, -0.3)} />
        </linearGradient>
      </defs>
      <circle r={r * 1.13} fill={`url(#${id}-case)`} />
      <circle r={r * 1.02} fill={shade(cs, -0.35)} />
      <circle r={r} fill={`url(#${id}-face)`} />
      {Array.from({ length: 60 }, (_, i) => {
        const a = (i / 60) * Math.PI * 2;
        const big = i % 5 === 0;
        const r0 = r * (big ? 0.82 : 0.88);
        return (
          <line key={i} x1={Math.sin(a) * r0} y1={-Math.cos(a) * r0} x2={Math.sin(a) * r * 0.93} y2={-Math.cos(a) * r * 0.93} stroke={C.inkSoft} strokeWidth={big ? r * 0.035 : r * 0.012} strokeLinecap="round" />
        );
      })}
      {numerals &&
        ["XII", "III", "VI", "IX"].map((t, i) => {
          const a = (i / 4) * Math.PI * 2;
          return (
            <text key={t} x={Math.sin(a) * r * 0.64} y={-Math.cos(a) * r * 0.64 + r * 0.07} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={700} fontSize={r * 0.2} fill={C.inkSoft}>
              {t}
            </text>
          );
        })}
      <g transform={`rotate(${hrAng})`}>
        <path d={`M${-r * 0.045},${r * 0.08} L0,${-r * 0.5} L${r * 0.045},${r * 0.08} Z`} fill={C.ink} />
      </g>
      <g transform={`rotate(${minAng})`}>
        <path d={`M${-r * 0.03},${r * 0.1} L0,${-r * 0.74} L${r * 0.03},${r * 0.1} Z`} fill={C.ink} />
      </g>
      <g transform={`rotate(${secAng})`}>
        <line x1={0} y1={r * 0.15} x2={0} y2={-r * 0.8} stroke={C.royalRed} strokeWidth={r * 0.015} />
      </g>
      <circle r={r * 0.06} fill={C.brassDark} />
      <path d={`M${-r * 0.7},${-r * 0.45} A${r * 0.85},${r * 0.85} 0 0 1 ${r * 0.2},${-r * 0.82}`} stroke="#FFFFFF" strokeWidth={r * 0.06} opacity={0.35} fill="none" strokeLinecap="round" />
    </g>
  );
};

export const WallClock: React.FC<{ x: number; y: number; s: number; f: number; id: string }> = ({ x, y, s, f, id }) => {
  const swing = 14 * Math.sin((f / 60) * Math.PI * 1.0);
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <rect x={-70} y={-80} width={140} height={430} rx={14} fill={C.woodDark} />
      <rect x={-70} y={-80} width={140} height={10} rx={5} fill={shade(C.woodDark, 0.18)} />
      <rect x={-48} y={80} width={96} height={240} rx={8} fill={C.woodDeep} />
      <g transform={`translate(0,90) rotate(${swing})`}>
        <line x1={0} y1={0} x2={0} y2={170} stroke={C.brassDark} strokeWidth={5} />
        <circle cx={0} cy={180} r={24} fill={C.brass} />
        <circle cx={-7} cy={173} r={8} fill={C.brassLight} opacity={0.7} />
      </g>
      <ClockFace r={56} f={f} id={id} />
    </g>
  );
};

export const Gear: React.FC<{ r: number; teeth?: number; rot: number; color?: string; hole?: string }> = ({ r, teeth = 12, rot, color = C.brass, hole }) => {
  const pts: string[] = [];
  for (let i = 0; i < teeth * 2; i++) {
    const a0 = (i / (teeth * 2)) * Math.PI * 2;
    const a1 = ((i + 1) / (teeth * 2)) * Math.PI * 2;
    const rr = i % 2 === 0 ? r : r * 0.82;
    pts.push(`${Math.cos(a0) * rr},${Math.sin(a0) * rr}`, `${Math.cos(a1) * rr},${Math.sin(a1) * rr}`);
  }
  return (
    <g transform={`rotate(${rot})`}>
      <polygon points={pts.join(" ")} fill={color} />
      <circle r={r * 0.62} fill={shade(color, -0.12)} />
      {[0, 1, 2, 3].map((k) => (
        <circle key={k} cx={Math.cos((k * Math.PI) / 2) * r * 0.38} cy={Math.sin((k * Math.PI) / 2) * r * 0.38} r={r * 0.13} fill={hole ?? shade(color, -0.4)} />
      ))}
      <circle r={r * 0.12} fill={shade(color, 0.3)} />
    </g>
  );
};

/** Pocket watch hanging from a hand by its chain (origin = palm). */
/** swing angle (deg) of the hanging watch; amp 0 = held still (e.g. before a zoom-match into it) */
export const watchSwing = (f: number, amp = 1, swing = 0) => swing + 6 * amp * Math.sin(f / 26);
export const PocketWatch: React.FC<{ f: number; s?: number; id: string; swing?: number; amp?: number }> = ({ f, s = 1, id, swing = 0, amp = 1 }) => {
  const a = watchSwing(f, amp, swing);
  return (
    <g transform={`scale(${s}) rotate(${a})`}>
      <path d="M0,0 L0,22" stroke={C.brassDark} strokeWidth={2.6} strokeDasharray="4 2.5" />
      <circle cx={0} cy={25} r={4.5} fill="none" stroke={C.brass} strokeWidth={3} />
      <g transform="translate(0,50)">
        <ClockFace r={19} f={f} id={id} numerals={false} speed={3} />
      </g>
    </g>
  );
};

export const Lamp: React.FC<{ x: number; y: number; s: number; f: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-6} y={-150} width={12} height={150} fill={C.brassDark} />
    <ellipse cx={0} cy={0} rx={40} ry={10} fill={C.brassDark} />
    <path d="M-50,-140 L50,-140 L28,-190 L-28,-190 Z" fill={C.apronGreen} />
    <path d="M-50,-140 L50,-140 L46,-132 L-46,-132 Z" fill={C.apronGreenDark} />
    <ellipse cx={0} cy={-136} rx={20} ry={6} fill={C.glowWarm} />
  </g>
);

export const Books: React.FC<{ x: number; y: number; n: number; seed?: number; s?: number }> = ({ x, y, n, seed = 1, s = 1 }) => {
  const cols = [C.royalRed, C.teal, C.mustard, C.navyCloth, C.apronGreen, C.plum, C.brick, C.brownCloth];
  let cx = 0;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      {Array.from({ length: n }, (_, i) => {
        const r = Math.abs(Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453) % 1;
        const w = 14 + r * 12;
        const h = 62 + ((r * 7) % 1) * 30;
        const lean = i === n - 1 ? 14 : 0;
        const col = cols[Math.floor(r * 97) % cols.length];
        const el = (
          <g key={i} transform={`translate(${cx},0) rotate(${lean},${w},0)`}>
            <rect x={0} y={-h} width={w} height={h} rx={2} fill={col} />
            <rect x={0} y={-h + 10} width={w} height={4} fill={C.brass} opacity={0.75} />
            <rect x={0} y={-18} width={w} height={3} fill={C.brass} opacity={0.6} />
            <rect x={0} y={-h} width={3} height={h} fill="#FFFFFF" opacity={0.12} />
          </g>
        );
        cx += w + 2;
        return el;
      })}
    </g>
  );
};
