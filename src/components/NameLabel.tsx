// Lowercase name label with hand-drawn curved arrow (DESIGN_BIBLE §8).
import React from "react";
import { C, FONT, SPR } from "../style/tokens";
import { clamp, spr, tween, E } from "../lib/anim";

export const NameLabel: React.FC<{
  f: number; at: number; hold?: number; text: string; x: number; y: number;
  /** arrow end, relative to label anchor */
  ax: number; ay: number; size?: number; side?: 1 | -1;
}> = ({ f, at, hold = 110, text, x, y, ax, ay, size = 64, side = 1 }) => {
  if (f < at - 1 || f > at + hold + 40) return null;
  const pop = spr(f, at, SPR.bouncy);
  const out = tween(f, at + hold, at + hold + 18, 1, 0, E.inCubic);
  const draw = clamp(tween(f, at + 6, at + 26, 0, 1, E.outCubic));
  const s = pop * (0.85 + 0.15 * out);
  // hand-drawn arrow: starts under the text, curls toward target
  const sx = side * 20;
  const sy = size * 0.45;
  const c1x = sx + side * 10;
  const c1y = sy + (ay - sy) * 0.9;
  const path = `M${sx},${sy} Q${c1x},${c1y} ${ax},${ay}`;
  const len = Math.hypot(ax - sx, ay - sy) * 1.25;
  const ang = Math.atan2(ay - c1y, ax - c1x);
  const hs = 14;
  return (
    <g transform={`translate(${x},${y})`} opacity={out}>
      <defs>
        <filter id={`nl-${text}`} x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="3" stdDeviation="4" floodColor="#000" floodOpacity="0.35" />
        </filter>
      </defs>
      <g filter={`url(#nl-${text})`}>
        <g transform={`scale(${s})`}>
          <text x={0} y={0} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={size} fill={C.label} style={{ letterSpacing: -1 }}>
            {text}
          </text>
        </g>
        <path d={path} stroke={C.label} strokeWidth={5.5} fill="none" strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - draw)} />
        {draw > 0.92 && (
          <path
            d={`M${ax - hs * Math.cos(ang - 0.5)},${ay - hs * Math.sin(ang - 0.5)} L${ax},${ay} L${ax - hs * Math.cos(ang + 0.5)},${ay - hs * Math.sin(ang + 0.5)}`}
            stroke={C.label} strokeWidth={5.5} fill="none" strokeLinecap="round" strokeLinejoin="round"
            opacity={clamp((draw - 0.92) / 0.08)}
          />
        )}
      </g>
    </g>
  );
};
