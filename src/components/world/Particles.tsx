import React from "react";
import { interpolate, random, useCurrentFrame } from "remotion";
import { withAlpha } from "../../style/color";
import { EASE, MOTION } from "../../style/tokens";
import { ShadedPath, circlePath } from "../primitives/Shaded";

/** Slow snowfall (small off-white dots, slow drift, on ones). AUDIT §1. */
export const Snowfall: React.FC<{ count?: number; color: string; seed?: string; area?: [number, number, number, number]; size?: number }> = ({
  count = 90,
  color,
  seed = "snow",
  area = [-200, -200, 2120, 1280],
  size = 1,
}) => {
  const frame = useCurrentFrame();
  const [x0, y0, x1, y1] = area;
  const h = y1 - y0;
  return (
    <g>
      {Array.from({ length: count }).map((_, i) => {
        const sp = 0.5 + random(`${seed}s${i}`) * 0.9;
        const y = y0 + ((random(`${seed}y${i}`) * h + frame * sp) % h);
        const x = x0 + random(`${seed}x${i}`) * (x1 - x0) + Math.sin(frame / 45 + i * 1.7) * 10;
        const r = (2 + random(`${seed}r${i}`) * 3) * size;
        // taste-ok: 2–5 px snow particle, too small to carry shading (reference flakes are flat dots)
        return <circle key={i} cx={x} cy={y} r={r} fill={withAlpha(color, 0.8)} />;
      })}
    </g>
  );
};

/** Stars: dots and a few 4-point diamonds, with a slow twinkle. */
export const Stars: React.FC<{ count?: number; color: string; seed?: string; area?: [number, number, number, number] }> = ({
  count = 70,
  color,
  seed = "stars",
  area = [-200, -200, 2120, 620],
}) => {
  const frame = useCurrentFrame();
  const [x0, y0, x1, y1] = area;
  return (
    <g>
      {Array.from({ length: count }).map((_, i) => {
        const x = x0 + random(`${seed}x${i}`) * (x1 - x0);
        const y = y0 + random(`${seed}y${i}`) * (y1 - y0);
        const tw = 0.55 + 0.45 * Math.sin(frame / (30 + random(`${seed}t${i}`) * 40) + i);
        if (i % 9 === 0) {
          const s = 7 + random(`${seed}r${i}`) * 5;
          return (
            <path key={i} d={`M ${x} ${y - s} Q ${x} ${y} ${x + s * 0.7} ${y} Q ${x} ${y} ${x} ${y + s} Q ${x} ${y} ${x - s * 0.7} ${y} Q ${x} ${y} ${x} ${y - s} Z`} fill={withAlpha(color, 0.6 + 0.35 * tw)} />
          );
        }
        // taste-ok: 1.5–3 px star dot, flat as in the reference night skies
        return <circle key={i} cx={x} cy={y} r={1.5 + random(`${seed}r${i}`) * 1.5} fill={withAlpha(color, 0.4 + 0.5 * tw)} />;
      })}
    </g>
  );
};

/**
 * Vanish puff (AUDIT §4): the figure disappears in one frame; grey cloud blobs bloom, rise and fade
 * over MOTION.vanish.puffFrames.
 */
export const Puff: React.FC<{ x: number; y: number; size: number; start: number; color: string; seed?: string }> = ({
  x,
  y,
  size,
  start,
  color,
  seed = "puff",
}) => {
  const frame = useCurrentFrame();
  const f = frame - start;
  const D = MOTION.vanish.puffFrames;
  if (f < 0 || f > D) return null;
  const grow = interpolate(f, [0, D * 0.35], [0.4, 1], { easing: EASE.snapOut, extrapolateRight: "clamp" });
  const fade = interpolate(f, [D * 0.4, D], [1, 0], { easing: EASE.fade, extrapolateLeft: "clamp" });
  const rise = interpolate(f, [0, D], [0, -size * 0.6], { easing: EASE.snapOut });
  return (
    <g opacity={fade} transform={`translate(${x} ${y + rise})`}>
      {Array.from({ length: 7 }).map((_, i) => {
        const a = (i / 7) * Math.PI * 2 + random(`${seed}a${i}`);
        const r = size * (0.22 + random(`${seed}r${i}`) * 0.14) * grow;
        const d = size * 0.32 * grow;
        return <ShadedPath key={i} d={circlePath(Math.cos(a) * d, Math.sin(a) * d * 0.7, r)} fill={color} depth={0.7} />;
      })}
      <ShadedPath d={circlePath(0, 0, size * 0.34 * grow)} fill={color} depth={0.7} />
    </g>
  );
};
