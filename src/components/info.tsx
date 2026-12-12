// In-world information graphics (DESIGN_BIBLE §8): pop-in text, counters, line charts drawn on a
// board, comparison bars. All text is lowercase rounded heavy sans, cream with a soft shadow, and
// every element enters with a spring overshoot and leaves softly (never pops on/off).
import React from "react";
import { C, FONT, SPR } from "../style/tokens";
import { clamp, E, lerp, spr, tween } from "../lib/anim";
import { CAP, fitSize, textWidth } from "../style/textMetrics";
import { caseText } from "../style/caseText";

/** Scale-pop wrapper: springs in at `at` (with overshoot), fades/shrinks out at `out` (if given). */
export const Pop: React.FC<{ f: number; at: number; out?: number; x?: number; y?: number; cfg?: import("../lib/anim").SpringCfg; children: React.ReactNode; from?: number; rot?: number }> = ({
  f, at, out, x = 0, y = 0, cfg = SPR.bouncy, children, from = 0, rot = 0,
}) => {
  if (f < at - 1) return null;
  if (out !== undefined && f > out + 14) return null;
  const p = spr(f, at, cfg);
  // leave quickly, so the next caption in the same place never shows through it
  const o = out !== undefined ? tween(f, out, out + 12, 1, 0, E.outCubic) : 1;
  const s = lerp(from, 1, p) * (0.8 + 0.2 * o);
  return (
    <g transform={`translate(${x},${y}) scale(${Math.max(0.001, s)}) rotate(${rot * (1 - p)})`} opacity={clamp(p * 3) * o}>
      {children}
    </g>
  );
};

/** Drop-in from above with a bounce (for props landing on tables / the floor). */
export const Drop: React.FC<{ f: number; at: number; x: number; y: number; h?: number; children: React.ReactNode; out?: number }> = ({ f, at, x, y, h = 260, children, out }) => {
  if (f < at - 1) return null;
  if (out !== undefined && f > out + 20) return null;
  const p = spr(f, at, SPR.bouncy);
  const o = out !== undefined ? tween(f, out, out + 18, 1, 0, E.inCubic) : 1;
  const squash = 1 + 0.08 * Math.sin(Math.min(1, p) * Math.PI) * (p > 0.9 ? 1 : 0);
  return (
    <g transform={`translate(${x},${y - (1 - p) * h}) scale(${1 / squash},${squash})`} opacity={clamp((f - at) / 6) * o}>
      {children}
    </g>
  );
};

const shadowId = "info-shadow";
export const InfoDefs: React.FC = () => (
  <defs>
    <filter id={shadowId} x="-30%" y="-30%" width="160%" height="160%">
      <feDropShadow dx="0" dy="4" stdDeviation="5" floodColor="#000" floodOpacity="0.35" />
    </filter>
  </defs>
);

/** Caption text: always white (C.label) with a soft dark rim + shadow so it reads on any
 *  background; each line shrinks to fit `maxW` (default: the safe width of the frame). */
export const BigText: React.FC<{ f: number; at: number; out?: number; text: string; x: number; y: number; size?: number; color?: string; anchor?: "middle" | "start" | "end"; rot?: number; maxW?: number; plate?: boolean }> = ({
  f, at, out, text, x, y, size = 90, anchor = "middle", rot = 0, maxW = 1700, plate = false,
}) => (
  <Pop f={f} at={at} out={out} x={x} y={y} rot={rot}>
    {plate && (() => {
      // dark rounded plate behind the words, for light busy backgrounds
      const lines = caseText(text).split("\n");
      const w = Math.max(...lines.map((ln) => textWidth(ln, fitSize(ln, size, maxW), 900, -1))) + size * 0.7;
      const h = size * 1.12 * (lines.length - 1) + size * 1.2;
      const x0 = anchor === "middle" ? -w / 2 : anchor === "start" ? -size * 0.35 : -w + size * 0.35;
      return <rect x={x0} y={-size * 0.92} width={w} height={h} rx={size * 0.3} fill={C.ink} opacity={0.55} />;
    })()}
    <g filter={`url(#${shadowId})`}>
      {caseText(text).split("\n").map((ln, i) => {
        const fs = fitSize(ln, size, maxW);
        return (
          <text key={i} y={i * size * 1.12} textAnchor={anchor} fontFamily={FONT} fontWeight={900} fontSize={fs} fill={C.label}
            stroke={C.ink} strokeOpacity={0.28} strokeWidth={Math.max(3, fs * 0.07)} strokeLinejoin="round" style={{ letterSpacing: -1, paintOrder: "stroke" }}>
            {ln}
          </text>
        );
      })}
    </g>
  </Pop>
);

/** Text that always fits its container: shrinks (never grows) so its width stays inside `w`
 *  (pass the container's inner width minus padding). `vc`: y is the vertical centre of the text's
 *  capital letters, so it sits optically centred in a box; otherwise y is the baseline. */
export const FitText: React.FC<{ text: string; x: number; y: number; w: number; size: number; weight?: number; anchor?: "middle" | "start" | "end"; fill?: string; opacity?: number; vc?: boolean; ls?: number; rot?: number; noCase?: boolean }> = ({
  text: raw, x, y, w, size, weight = 900, anchor = "middle", fill = C.label, opacity, vc = true, ls = 0, rot, noCase = false,
}) => {
  // noCase: a continuation line of a wrapped sentence, already cased by the caller
  const text = noCase ? raw : caseText(raw);
  const fs = fitSize(text, size, w, weight);
  const by = vc ? y + (CAP * fs) / 2 : y;
  return (
    <text x={x} y={by} textAnchor={anchor} fontFamily={FONT} fontWeight={weight} fontSize={fs} fill={fill} opacity={opacity}
      style={ls ? { letterSpacing: ls } : undefined} transform={rot ? `rotate(${rot},${x},${y})` : undefined}>
      {text}
    </text>
  );
};

export const fmtMoney = (v: number, dec = 0) => "$" + v.toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec });

/** Counting number. format turns the eased value into text. */
export const Counter: React.FC<{ f: number; at: number; dur?: number; from: number; to: number; format?: (v: number) => string; x: number; y: number; size?: number; out?: number; color?: string; plate?: boolean }> = ({
  f, at, dur = 60, from, to, format = (v) => Math.round(v).toLocaleString("en-US"), x, y, size = 110, out, color = C.label, plate,
}) => {
  const v = tween(f, at + 6, at + 6 + dur, from, to, E.outCubic);
  return <BigText f={f} at={at} out={out} text={format(v)} x={x} y={y} size={size} color={color} plate={plate} />;
};

/** A chalkboard / paper board with an animated line chart. points: [x 0..1, y 0..1]. */
export const LineChart: React.FC<{
  f: number; at: number; dur?: number; x: number; y: number; w: number; h: number; points: [number, number][];
  color?: string; board?: "chalk" | "paper" | "none"; labels?: { t: number; text: string; dy?: number }[]; title?: string; out?: number;
  second?: { points: [number, number][]; color: string };
}> = ({ f, at, dur = 90, x, y, w, h, points, color = C.chartUp, board = "chalk", labels = [], title, out, second }) => {
  const p = clamp(tween(f, at + 10, at + 10 + dur, 0, 1, E.inOutSine));
  const ink = board === "paper" ? C.inkSoft : C.chalkLine;
  const toXY = ([px, py]: [number, number]) => [-w / 2 + 60 + px * (w - 110), h / 2 - 50 - py * (h - 110)] as const;
  const path = (pts: [number, number][]) => pts.map((q, i) => `${i ? "L" : "M"}${toXY(q)[0]},${toXY(q)[1]}`).join(" ");
  // length approx
  const len = (pts: [number, number][]) => pts.reduce((s, q, i) => (i ? s + Math.hypot(toXY(q)[0] - toXY(pts[i - 1])[0], toXY(q)[1] - toXY(pts[i - 1])[1]) : 0), 0);
  // dot position along the line
  const dot = (pts: [number, number][]) => {
    const total = len(pts) * p;
    let acc = 0;
    for (let i = 1; i < pts.length; i++) {
      const a = toXY(pts[i - 1]);
      const b = toXY(pts[i]);
      const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (acc + d >= total) {
        const t = (total - acc) / d;
        return [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
      }
      acc += d;
    }
    return toXY(pts[pts.length - 1]);
  };
  const L = len(points);
  const [dx, dy] = dot(points);
  return (
    <Pop f={f} at={at} out={out} x={x} y={y} cfg={SPR.settle}>
      {board !== "none" && (
        <g>
          <rect x={-w / 2 + 10} y={-h / 2 + 14} width={w} height={h} rx={14} fill="#000" opacity={0.2} />
          <rect x={-w / 2 - 14} y={-h / 2 - 14} width={w + 28} height={h + 28} rx={16} fill={board === "chalk" ? C.woodDark : C.paperShade} />
          <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={8} fill={board === "chalk" ? C.chalk : C.paper} />
          <rect x={-w / 2} y={-h / 2} width={w} height={h * 0.3} rx={8} fill="#FFFFFF" opacity={0.04} />
        </g>
      )}
      <path d={`M${-w / 2 + 50},${-h / 2 + 40} L${-w / 2 + 50},${h / 2 - 40} L${w / 2 - 40},${h / 2 - 40}`} stroke={ink} strokeWidth={4} fill="none" opacity={0.7} strokeLinecap="round" />
      {title && (
        <FitText text={title} x={-w / 2 + 70} y={-h / 2 + 52} w={w - 140} size={34} anchor="start" vc={false} fill={ink} opacity={0.9} />
      )}
      {second && (
        <path d={path(second.points)} stroke={second.color} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round"
          strokeDasharray={len(second.points)} strokeDashoffset={len(second.points) * (1 - p)} />
      )}
      <path d={path(points)} stroke={color} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={L} strokeDashoffset={L * (1 - p)} />
      {p > 0.01 && <circle cx={dx} cy={dy} r={11} fill={color} />}
      {labels.map((lb, i) => {
        const [lx, ly] = toXY(points.reduce((best, q) => (Math.abs(q[0] - lb.t) < Math.abs(best[0] - lb.t) ? q : best), points[0]));
        const show = p >= lb.t;
        return show ? (
          <Pop key={i} f={f} at={at + 10 + lb.t * dur} x={(() => {
            // keep the whole label on the board
            const fs = fitSize(caseText(lb.text), 34, w - 80);
            const hw = textWidth(caseText(lb.text), fs, 900, -1) / 2 + 24;
            return Math.min(w / 2 - hw, Math.max(-w / 2 + hw, lx));
          })()} y={Math.min(h / 2 - 60, Math.max(-h / 2 + 50, ly + (lb.dy ?? -26)))}>
            <FitText text={lb.text} x={0} y={0} w={w - 80} size={34} vc={false} fill={ink} />
          </Pop>
        ) : null;
      })}
    </Pop>
  );
};

/** Two or more bars growing from a baseline. */
export const Bars: React.FC<{ f: number; at: number; x: number; y: number; bars: { label: string; value: number; color: string; text?: string }[]; maxH?: number; barW?: number; gap?: number; out?: number; stagger?: number }> = ({
  f, at, x, y, bars, maxH = 420, barW = 150, gap = 70, out, stagger = 24,
}) => {
  const vmax = Math.max(...bars.map((b) => Math.abs(b.value)));
  const total = bars.length * barW + (bars.length - 1) * gap;
  const o = out !== undefined ? tween(f, out, out + 18, 1, 0, E.inCubic) : 1;
  if (f < at - 1 || (out !== undefined && f > out + 20)) return null;
  return (
    <g transform={`translate(${x},${y})`} opacity={o}>
      {bars.map((b, i) => {
        const g = spr(f, at + i * stagger, SPR.settle);
        const down = b.value < 0;
        const h = (Math.abs(b.value) / vmax) * maxH * g;
        const top = down ? 0 : -h; // negative values hang below the baseline
        const bx = -total / 2 + i * (barW + gap);
        return (
          <g key={i}>
            <rect x={bx + 8} y={top + 10} width={barW} height={h} rx={12} fill="#000" opacity={0.18} />
            <rect x={bx} y={top} width={barW} height={h} rx={12} fill={b.color} />
            <rect x={bx} y={top} width={barW * 0.3} height={h} rx={12} fill="#FFFFFF" opacity={0.14} />
            <g filter={`url(#${shadowId})`} opacity={clamp(g * 2)}>
              <FitText text={b.label} x={bx + barW / 2} y={down ? -22 : 50} w={barW + gap * 0.8} size={38} vc={false} />
              {b.text && <FitText text={b.text} x={bx + barW / 2} y={down ? h + 56 : -h - 22} w={barW + gap * 0.8} size={46} vc={false} />}
            </g>
          </g>
        );
      })}
    </g>
  );
};

/** Curved hand-drawn arrow between two points (draws on). */
export const DrawArrow: React.FC<{ f: number; at: number; x1: number; y1: number; x2: number; y2: number; bend?: number; color?: string; width?: number; out?: number }> = ({
  f, at, x1, y1, x2, y2, bend = 0.25, color = C.label, width = 7, out,
}) => {
  if (f < at) return null;
  const d = clamp(tween(f, at, at + 24, 0, 1, E.outCubic));
  const o = out !== undefined ? tween(f, out, out + 18, 1, 0, E.inCubic) : 1;
  if (o <= 0) return null;
  const mx = (x1 + x2) / 2 - (y2 - y1) * bend;
  const my = (y1 + y2) / 2 + (x2 - x1) * bend;
  const len = Math.hypot(x2 - x1, y2 - y1) * 1.2;
  const ang = Math.atan2(y2 - my, x2 - mx);
  const hs = 18;
  return (
    <g opacity={o} filter={`url(#${shadowId})`}>
      <path d={`M${x1},${y1} Q${mx},${my} ${x2},${y2}`} stroke={color} strokeWidth={width} fill="none" strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - d)} />
      {d > 0.9 && (
        <path d={`M${x2 - hs * Math.cos(ang - 0.5)},${y2 - hs * Math.sin(ang - 0.5)} L${x2},${y2} L${x2 - hs * Math.cos(ang + 0.5)},${y2 - hs * Math.sin(ang + 0.5)}`} stroke={color} strokeWidth={width} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      )}
    </g>
  );
};
