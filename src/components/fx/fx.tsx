// Atmosphere & finishing FX (DESIGN_BIBLE §3): motes, grain, vignette, light shafts, glows, flames.
import React from "react";
import { AbsoluteFill, staticFile } from "remotion";
import { C, W, H } from "../../style/tokens";
import { clamp, noise1, rand } from "../../lib/anim";

/** Drifting dust / snow / embers. Positions wrap inside an area larger than the frame. */
export const Motes: React.FC<{
  f: number; n?: number; seed?: number; color?: string; area?: [number, number, number, number];
  size?: [number, number]; speed?: [number, number]; rise?: number; opacity?: number; twinkle?: boolean;
}> = ({ f, n = 60, seed = 1, color = "#FFF6E0", area = [-300, -200, W + 600, H + 400], size = [1.6, 3.6], speed = [0.1, 0.35], rise = -0.15, opacity = 0.6, twinkle = true }) => {
  const [ax, ay, aw, ah] = area;
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const r1 = rand(i, seed);
        const r2 = rand(i + 500, seed);
        const r3 = rand(i + 900, seed);
        const sp = speed[0] + (speed[1] - speed[0]) * r3;
        const x = ax + ((((r1 * aw + f * sp + noise1(f / 140 + i, seed) * 26) % aw) + aw) % aw);
        const y = ay + ((((r2 * ah + f * rise * (0.5 + r3) + noise1(f / 170 + i * 3, seed + 1) * 18) % ah) + ah) % ah);
        const s = size[0] + (size[1] - size[0]) * rand(i + 77, seed);
        const tw = twinkle ? 0.55 + 0.45 * Math.sin(f / (18 + r1 * 30) + i) : 1;
        return <circle key={i} cx={x} cy={y} r={s} fill={color} opacity={opacity * tw * (0.4 + 0.6 * r2)} />;
      })}
    </g>
  );
};

/** Screen-space finishing: animated film grain + vignette. Put above everything. */
/** `inner`: where the vignette starts, as % of the ellipse radius (lower = wider falloff). */
export const Finish: React.FC<{ f: number; grain?: number; vignette?: number; inner?: number }> = ({ f, grain = 0.05, vignette = 0.32, inner = 55 }) => {
  const ox = Math.floor(rand(f, 3) * 512);
  const oy = Math.floor(rand(f, 4) * 512);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 75% 70% at 50% 46%, rgba(0,0,0,0) ${inner}%, rgba(14,11,16,${vignette}) 100%)`,
        }}
      />
      <AbsoluteFill style={{ opacity: grain, mixBlendMode: "overlay", overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, backgroundImage: `url(${staticFile("grain.png")})`, backgroundPosition: `${-ox}px ${-oy}px` }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Translucent light shaft from a window (screen blend look). */
export const LightShaft: React.FC<{ id: string; x1: number; y1: number; w1: number; x2: number; y2: number; w2: number; color?: string; opacity?: number; f: number }> = ({ id, x1, y1, w1, x2, y2, w2, color = "#FFE9C2", opacity = 0.22, f }) => {
  const flick = 1 + 0.05 * noise1(f / 50, 9);
  return (
    <g style={{ mixBlendMode: "screen" }}>
      <defs>
        <linearGradient id={id} x1={x1} y1={y1} x2={x2} y2={y2} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={color} stopOpacity={opacity * flick} />
          <stop offset="1" stopColor={color} stopOpacity={0} />
        </linearGradient>
        <filter id={`${id}-b`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="10" />
        </filter>
      </defs>
      <path d={`M${x1 - w1 / 2},${y1} L${x1 + w1 / 2},${y1} L${x2 + w2 / 2},${y2} L${x2 - w2 / 2},${y2} Z`} fill={`url(#${id})`} filter={`url(#${id}-b)`} />
    </g>
  );
};

/** Soft radial glow (lamps, candles, magic). */
export const Glow: React.FC<{ id: string; x: number; y: number; r: number; color?: string; opacity?: number; f?: number; flicker?: number }> = ({ id, x, y, r, color = C.glowWarm, opacity = 0.5, f = 0, flicker = 0.06 }) => {
  const k = 1 + flicker * noise1(f / 9, x) + flicker * 0.5 * noise1(f / 3.5, y);
  return (
    <g style={{ mixBlendMode: "screen" }}>
      <defs>
        <radialGradient id={id}>
          <stop offset="0" stopColor={color} stopOpacity={opacity * k} />
          <stop offset="0.35" stopColor={color} stopOpacity={opacity * 0.4 * k} />
          <stop offset="1" stopColor={color} stopOpacity={0} />
        </radialGradient>
      </defs>
      <circle cx={x} cy={y} r={r * k} fill={`url(#${id})`} />
    </g>
  );
};

/** Three-layer cartoon flame that flickers on noise. */
export const Flame: React.FC<{ x: number; y: number; s: number; f: number; seed?: number }> = ({ x, y, s, f, seed = 1 }) => {
  const layer = (k: number, col: string, sc: number) => {
    const w = 1 + 0.12 * noise1(f / 6 + k, seed + k);
    const h = 1 + 0.2 * noise1(f / 5 + k * 3, seed + k + 9);
    const lean = 6 * noise1(f / 11 + k, seed + 20);
    return (
      <path
        key={k}
        transform={`translate(${x},${y}) scale(${s * sc * w},${s * sc * h})`}
        d={`M-10,0 C-12,-10 -6,-18 ${lean * 0.2},-34 C4,-22 12,-14 10,0 C6,5 -6,5 -10,0 Z`}
        fill={col}
      />
    );
  };
  return <g>{[layer(0, C.fire, 1), layer(1, "#F28C3A", 0.75), layer(2, C.fireCore, 0.45)]}</g>;
};

/** Cross-fades between two colours of the "sky" over time etc. */
export const fade = (f: number, a: number, b: number) => clamp((f - a) / (b - a));
