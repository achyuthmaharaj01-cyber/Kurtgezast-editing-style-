import { spring, interpolate, Easing } from "remotion";
import { FPS, SPR } from "../style/tokens";

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const invLerp = (a: number, b: number, v: number) => clamp((v - a) / (b - a));
export const deg = (d: number) => (d * Math.PI) / 180;

export type SpringCfg = { damping: number; stiffness: number; mass: number };

/** 0 -> 1 spring (with natural overshoot) starting at `start`. */
export const spr = (f: number, start: number, cfg: SpringCfg = SPR.gesture) =>
  f < start ? 0 : spring({ frame: f - start, fps: FPS, config: cfg });

export const E = {
  inOutSine: Easing.inOut(Easing.sin),
  inOutCubic: Easing.inOut(Easing.cubic),
  inOutQuint: Easing.inOut(Easing.poly(5)),
  outCubic: Easing.out(Easing.cubic),
  inCubic: Easing.in(Easing.cubic),
  outBack: Easing.out(Easing.back(1.6)),
  outQuint: Easing.out(Easing.poly(5)),
  inQuint: Easing.in(Easing.poly(5)),
  linear: (t: number) => t,
};

/** Eased interpolation between two frames. */
export const tween = (
  f: number,
  f0: number,
  f1: number,
  a: number,
  b: number,
  ease: (t: number) => number = E.inOutSine,
) => interpolate(f, [f0, f1], [a, b], { easing: ease, extrapolateLeft: "clamp", extrapolateRight: "clamp" });

/** Keyframed value: keys = [[frame, value, ease?], ...] (ease applies to the segment ending at that key). */
export type Key = [number, number, ((t: number) => number)?];
export const keys = (f: number, ks: Key[]): number => {
  if (f <= ks[0][0]) return ks[0][1];
  for (let i = 1; i < ks.length; i++) {
    const [f1, v1, e] = ks[i];
    const [f0, v0] = ks[i - 1];
    if (f <= f1) return tween(f, f0, f1, v0, v1, e ?? E.inOutSine);
  }
  return ks[ks.length - 1][1];
};

// ---------------------------------------------------------------- deterministic noise
const hash = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
};
/** Smooth 1D value noise in [-1, 1]. `t` in seconds-ish units. */
export const noise1 = (t: number, seed = 0) => {
  const i = Math.floor(t);
  const fr = t - i;
  const u = fr * fr * fr * (fr * (fr * 6 - 15) + 10); // quintic fade
  const a = hash(i + seed * 101.3);
  const b = hash(i + 1 + seed * 101.3);
  return (a + (b - a) * u) * 2 - 1;
};
/** Fractal noise: 2 octaves. */
export const fbm = (t: number, seed = 0) => noise1(t, seed) * 0.7 + noise1(t * 2.13, seed + 7) * 0.3;

export const rand = (i: number, seed = 0) => hash(i * 13.37 + seed * 7.77);

/** Damped impulse: 0 at t=0, quick rise, decays. Useful for anticipation dips/settles. */
export const impulse = (t: number, k = 8) => (t <= 0 ? 0 : k * t * Math.exp(1 - k * t));

/** Mix two hex colours. */
export const mixHex = (a: string, b: string, t: number) => {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ch = (p: number, s: number) => (p >> s) & 255;
  const m = (s: number) => Math.round(lerp(ch(pa, s), ch(pb, s), clamp(t)));
  return "#" + ((m(16) << 16) | (m(8) << 8) | m(0)).toString(16).padStart(6, "0");
};
export const shade = (hex: string, amt: number) => mixHex(hex, amt < 0 ? "#000000" : "#FFFFFF", Math.abs(amt));
