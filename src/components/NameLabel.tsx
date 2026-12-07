// Name label with a hand-drawn round hook arrow (DESIGN_BIBLE §8).
// Matches the reference: a bold word beside the head; the arrow leaves from under the word,
// drops, then curls round and arrives horizontally, stopping short of the face (never touching it).
import React from "react";
import { C, FONT, SPR } from "../style/tokens";
import { clamp, spr, tween, E } from "../lib/anim";
import { textWidth } from "../style/textMetrics";
import { caseText } from "../style/caseText";

export const NameLabel: React.FC<{
  f: number; at: number; hold?: number; text: string; x: number; y: number;
  /** arrow end (tip), relative to the label anchor (centre of the text baseline) */
  ax: number; ay: number; size?: number; side?: 1 | -1;
  /** false: just the word, no arrow */
  arrow?: boolean;
  /** "h": arrives horizontally (beside a head); "v": drops onto the target from above */
  arrive?: "h" | "v";
}> = ({ f, at, hold = 110, text: raw, x, y, ax, ay, size = 64, arrow = true, arrive = "h" }) => {
  const text = caseText(raw);
  if (f < at - 1 || f > at + hold + 40) return null;
  const pop = spr(f, at, SPR.bouncy);
  const out = tween(f, at + hold, at + hold + 18, 1, 0, E.inCubic);
  const draw = clamp(tween(f, at + 8, at + 32, 0, 1, E.inOutSine));
  const s = pop * (0.85 + 0.15 * out);
  const tw = textWidth(text, size, 900, -1);
  const dirx = Math.sign(ax) || 1;
  // start under the word, on the side facing the target
  const sx = dirx * Math.min(tw * 0.28, Math.max(0, Math.abs(ax) - 60));
  // target below: leave from under the word; target above: leave from its top
  const above = ay < -size * 0.95 - 30;
  const below = ay > size * 0.38 + 30;
  const sy = above ? -size * 0.95 : size * 0.38;
  const v = ay - sy; // vertical run (down is +)
  const h = ax - sx; // horizontal run
  // quarter-ellipse hook: leaves vertically, arrives horizontally
  const k = 0.62;
  // "v": leaves the side of the word horizontally and drops onto the target from above
  const vx = dirx * (tw / 2 + 14);
  const vy = -size * 0.33;
  const path =
    arrive === "v"
      ? `M${vx},${vy} C${vx + (ax - vx) * k},${vy} ${ax},${ay - (ay - vy) * k} ${ax},${ay}`
      : above || below
        ? `M${sx},${sy} C${sx},${sy + v * k} ${ax - h * k},${ay} ${ax},${ay}`
        : `M${vx},${vy} C${vx + (ax - vx) * 0.5},${vy - 40} ${ax - h * 0.3},${ay} ${ax},${ay}`;
  const ang = arrive === "v" ? (ay >= vy ? Math.PI / 2 : -Math.PI / 2) : h >= 0 ? 0 : Math.PI;
  const len = (Math.abs(v) + Math.abs(h)) * 1.05 + 40;
  const hs = 18 + size * 0.06;
  const sw = 5 + size * 0.03;
  const fid = `nl-${text.replace(/[^a-z0-9]/gi, "")}`;
  return (
    <g transform={`translate(${x},${y})`} opacity={out}>
      <defs>
        <filter id={fid} x="-40%" y="-40%" width="180%" height="180%">
          <feDropShadow dx="0" dy="3" stdDeviation="4.5" floodColor="#1E1A26" floodOpacity="0.45" />
        </filter>
      </defs>
      <g filter={`url(#${fid})`}>
        <g transform={`scale(${s})`}>
          <text x={0} y={0} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={size} fill={C.label} style={{ letterSpacing: -1 }}>
            {text}
          </text>
        </g>
        {arrow && (
          <>
            <path d={path} stroke={C.label} strokeWidth={sw} fill="none" strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - draw)} />
            {draw > 0.9 && (
              <path
                d={`M${ax - hs * Math.cos(ang - 0.55)},${ay - hs * Math.sin(ang - 0.55)} L${ax},${ay} L${ax - hs * Math.cos(ang + 0.55)},${ay - hs * Math.sin(ang + 0.55)}`}
                stroke={C.label} strokeWidth={sw} fill="none" strokeLinecap="round" strokeLinejoin="round"
                opacity={clamp((draw - 0.9) / 0.1)}
              />
            )}
          </>
        )}
      </g>
    </g>
  );
};
