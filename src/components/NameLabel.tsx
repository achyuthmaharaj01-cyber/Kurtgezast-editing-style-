// Name label with the reference's hook arrow (DESIGN_BIBLE §8).
// Measured from the reference clips: the word sits beside the head; a thick round-capped stroke
// leaves from under the head-side part of the word, drops straight down, turns one tight round
// quarter circle, and runs level into the side of the face at cheek height, ending in a solid
// triangular head that stops just short of the face. It is short and compact, never a long line.
import React from "react";
import { C, FONT, SPR } from "../style/tokens";
import { clamp, spr, tween, E } from "../lib/anim";
import { textWidth } from "../style/textMetrics";
import { caseText } from "../style/caseText";

/** Hook proportions for a label of font size `size` (all in screen px). */
export const hookDims = (size: number) => {
  const sw = Math.max(8, size * 0.14); // stroke
  const R = sw * 5.2; // radius of the quarter turn
  const L = sw * 3.1; // arrowhead length
  return {
    sw, R, L, hw: sw * 1.55,
    /** shortest / longest horizontal run, start of the stroke to the tip */
    Hmin: R + L + sw * 1.5, Hmax: R + L + size * 1.6,
    /** shortest / longest vertical run, start of the stroke to the tip */
    Vmin: R + sw * 1.2, Vmax: R + size * 1.05,
    /** the stroke leaves from this far under the baseline */
    under: size * 0.3,
    /** the stroke leaves this far in from the word's head-side edge (share of the word width) */
    inset: 0.3,
  };
};

export const NameLabel: React.FC<{
  f: number; at: number; hold?: number; text: string; x: number; y: number;
  /** arrow tip, relative to the label anchor (centre of the text baseline) */
  ax: number; ay: number; size?: number; side?: 1 | -1;
  /** false: just the word, no arrow */
  arrow?: boolean;
  /** "h": arrives level into the side of the face; "v": runs level, then turns down onto the head */
  arrive?: "h" | "v";
}> = ({ f, at, hold = 110, text: raw, x, y, ax, ay, size = 64, arrow = true, arrive = "h" }) => {
  const text = caseText(raw);
  if (f < at - 1 || f > at + hold + 40) return null;
  const pop = spr(f, at, SPR.bouncy);
  const out = tween(f, at + hold, at + hold + 18, 1, 0, E.inCubic);
  const draw = clamp(tween(f, at + 8, at + 30, 0, 1, E.inOutSine));
  const s = pop * (0.85 + 0.15 * out);
  const tw = textWidth(text, size, 900, -1);
  const D = hookDims(size);
  const { sw, L, hw } = D;
  const hd = Math.sign(ax) || 1; // horizontal travel, word -> face

  let path = "";
  let len = 0;
  let ang = 0; // arrowhead direction
  if (arrive === "v") {
    // leave the head-side end of the word level, turn down onto the top of the head
    const sx = hd * (tw / 2 + size * 0.28);
    const sy = -size * 0.34;
    const R = Math.max(sw * 1.5, Math.min(D.R, Math.abs(ax - sx) - sw, (ay - sy) - L - sw));
    const ex = ay - L * 0.7;
    path = `M${sx},${sy} L${ax - hd * R},${sy} A${R},${R} 0 0 ${hd > 0 ? 1 : 0} ${ax},${sy + R} L${ax},${ex}`;
    len = Math.abs(ax - hd * R - sx) + (Math.PI / 2) * R + Math.max(0, ex - sy - R);
    ang = Math.PI / 2;
  } else {
    // start under (or over) the head-side part of the word
    const vd = ay >= 0 ? 1 : -1;
    const sy = vd > 0 ? D.under : -size * 0.92;
    let sx = hd * (tw / 2 - tw * D.inset);
    const H = (ax - sx) * hd;
    if (H < D.Hmin) sx = ax - hd * D.Hmin;
    else if (H > D.Hmax) sx = ax - hd * D.Hmax;
    sx = Math.max(-tw * 0.42, Math.min(tw * 0.42, sx));
    const V = Math.abs(ay - sy);
    const run = Math.abs(ax - sx);
    const R = Math.max(sw * 1.2, Math.min(D.R, V - sw * 0.5, run - L - sw * 0.5));
    const ex = ax - hd * L * 0.7; // the shaft hides under the arrowhead
    path = `M${sx},${sy} L${sx},${ay - vd * R} A${R},${R} 0 0 ${vd * hd > 0 ? 0 : 1} ${sx + hd * R},${ay} L${ex},${ay}`;
    len = Math.max(0, V - R) + (Math.PI / 2) * R + Math.max(0, run - R - L * 0.7);
    ang = hd > 0 ? 0 : Math.PI;
  }
  const head = clamp((draw - 0.82) / 0.18);
  const hl = L * (0.6 + 0.4 * head);
  const c = Math.cos(ang), sn = Math.sin(ang);
  // solid triangle, tip at (ax, ay), base hl behind it
  const tri = `M${ax},${ay} L${ax - c * hl - sn * hw},${ay - sn * hl + c * hw} L${ax - c * hl + sn * hw},${ay - sn * hl - c * hw} Z`;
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
            <path d={path} stroke={C.label} strokeWidth={sw} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${len + 2} ${len + 40}`} strokeDashoffset={(len + 2) * (1 - draw)} />
            {head > 0 && <path d={tri} fill={C.label} stroke={C.label} strokeWidth={sw * 0.45} strokeLinejoin="round" opacity={head} />}
          </>
        )}
      </g>
    </g>
  );
};
