// Name callout (BIBLE §4): a lowercase bold sans word beside the subject with a hand-drawn curved
// arrow that bends down from under the word and arrives at the side of the face. White on dark
// sets, charcoal on light ones. Drawn in WORLD space (inside a depth-1 Layer), so it is locked to
// the subject through every camera move; `z` = camera zoom on the frame it appears, so its
// on-screen size is `size` at that moment and it then scales with the shot like the set does.
import React from "react";
import { FONT, SPR } from "../../style/tokens";
import { E, clamp, spr, tween } from "../../lib/anim";
import { textWidth } from "../../style/textMetrics";
import { P } from "./palette";

export const Callout: React.FC<{
  f: number;
  at: number;
  /** frames it stays (default: the rest of the beat) */
  hold?: number;
  text: string;
  /** head centre and radius, world px */
  x: number;
  y: number;
  r: number;
  /** -1 word on the left of the head, 1 on the right */
  side?: 1 | -1;
  /** move the word up (-) or down (+), screen px */
  dy?: number;
  /** extra horizontal gap, screen px */
  gap?: number;
  z?: number;
  tone?: "light" | "dark";
  size?: number;
}> = ({ f, at, hold = 9999, text, x, y, r, side = 1, dy = 0, gap = 0, z = 1, tone = "light", size = 56 }) => {
  if (f < at - 1 || f > at + hold + 20) return null;
  const col = tone === "light" ? P.calloutLight : P.calloutDark;
  const sh = tone === "light" ? 0.55 : 0.18;
  const pop = spr(f, at, SPR.bouncy);
  const out = hold < 9999 ? tween(f, at + hold, at + hold + 16, 1, 0, E.inCubic) : 1;
  const draw = clamp(tween(f, at + 6, at + 30, 0, 1, E.inOutSine));
  const rs = r * z;
  const tw = textWidth(text, size, 700, -0.5);
  const wx = side * (rs + 70 + gap + tw / 2); // word centre
  const wy = -rs * 0.62 + dy; // baseline
  const sw = Math.max(5, size * 0.1);
  // arrow: from under the inner third of the word, down, then curving in to the cheek
  const sx = side * (rs + 70 + gap + tw * 0.22);
  const sy = wy + size * 0.3;
  const ta = (18 * Math.PI) / 180;
  const tx = side * (rs + 20) * Math.cos(ta);
  const ty = (rs + 20) * Math.sin(ta) * 0.6 + rs * 0.05;
  const c1x = sx, c1y = sy + Math.max(40, (ty - sy) * 0.85);
  const c2x = tx + side * Math.max(50, Math.abs(sx - tx) * 0.55), c2y = ty + 6;
  const d = `M${sx},${sy} C${c1x},${c1y} ${c2x},${c2y} ${tx},${ty}`;
  const len = Math.hypot(c1x - sx, c1y - sy) + Math.hypot(c2x - c1x, c2y - c1y) + Math.hypot(tx - c2x, ty - c2y);
  // arrowhead along the last tangent (c2 -> tip)
  const ang = Math.atan2(ty - c2y, tx - c2x);
  const hl = size * 0.36;
  const head = clamp((draw - 0.85) / 0.15);
  const a1 = ang + Math.PI * 0.8, a2 = ang - Math.PI * 0.8;
  const hd = `M${tx + Math.cos(a1) * hl * head},${ty + Math.sin(a1) * hl * head} L${tx},${ty} L${tx + Math.cos(a2) * hl * head},${ty + Math.sin(a2) * hl * head}`;
  const fid = `co-${text.replace(/[^a-z0-9]/gi, "")}-${tone}`;
  return (
    <g transform={`translate(${x},${y}) scale(${1 / z})`} opacity={out * clamp((f - at + 1) / 6)}>
      <defs>
        <filter id={fid} x="-30%" y="-60%" width="160%" height="220%">
          <feDropShadow dx="0" dy="3" stdDeviation="4" floodColor="#0B0A12" floodOpacity={sh} />
        </filter>
      </defs>
      <g filter={`url(#${fid})`}>
        <g transform={`translate(${wx},${wy}) scale(${0.85 + 0.15 * pop}) translate(${-wx},${-wy})`}>
          <text x={wx} y={wy} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={size} fill={col} style={{ letterSpacing: -0.5 }}>
            {text}
          </text>
        </g>
        <path d={d} stroke={col} strokeWidth={sw} fill="none" strokeLinecap="round" strokeDasharray={`${len + 4} ${len + 60}`} strokeDashoffset={(len + 4) * (1 - draw)} />
        {head > 0 && <path d={hd} stroke={col} strokeWidth={sw} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
      </g>
    </g>
  );
};
