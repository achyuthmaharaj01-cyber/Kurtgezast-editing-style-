// Narration timing for the Buffett film. timing.json comes from scripts/align.py (sentence and
// word times in seconds). Shots get a `T` helper bound to their start frame, so every event is
// keyed to the words being spoken.
import timing from "./timing.json";
import { CamKeys } from "../../components/camera/Camera";
import { E, Key } from "../../lib/anim";
import { FPS } from "../../style/tokens";

type Word = { w: string; s: number; e: number };
type Sentence = { par: number; text: string; start: number; end: number; words: Word[] };
export const SENT = (timing as { duration: number; sentences: Sentence[] }).sentences;
export const AUDIO_SEC = (timing as { duration: number }).duration;
export const fr = (sec: number) => Math.round(sec * FPS);

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9$%.]/g, "");

export type T = {
  base: number;
  /** local frame where sentence k starts / ends */
  s: (k: number) => number;
  e: (k: number) => number;
  /** local frame where word i of sentence k starts */
  w: (k: number, i: number) => number;
  /** local frame of the first word in sentence k containing `sub` (after word index `from`) */
  find: (k: number, sub: string, from?: number) => number;
};

export const makeT = (base: number): T => ({
  base,
  s: (k) => fr(SENT[k].start) - base,
  e: (k) => fr(SENT[k].end) - base,
  w: (k, i) => fr(SENT[k].words[Math.min(i, SENT[k].words.length - 1)].s) - base,
  find: (k, sub, from = 0) => {
    const ws = SENT[k].words;
    const n = norm(sub);
    for (let i = from; i < ws.length; i++) if (norm(ws[i].w).includes(n)) return fr(ws[i].s) - base;
    throw new Error(`word "${sub}" not found in sentence ${k}: ${SENT[k].text}`);
  },
});

/** Camera path: a list of framings [frame, x, y, z]. At each frame the camera eases (inOutCubic,
 *  `mv` frames) to the framing, then keeps drifting (slow push + lateral) until the next one, so
 *  it is never locked. x/y = world point to centre minus (960, 540). */
export type Framing = [number, number, number, number] | [number, number, number, number, number];
export const moves = (list: Framing[], mv = 54, drift = 0.03, dx = 14): CamKeys => {
  const x: Key[] = [];
  const y: Key[] = [];
  const z: Key[] = [];
  list.forEach(([f0, X, Y, Z, MV], i) => {
    let f = f0;
    if (i === 0) {
      x.push([f, X]);
      y.push([f, Y]);
      z.push([f, Z]);
      return;
    }
    const [, PX, PY, PZ] = list[i - 1];
    const m = MV ?? mv;
    const prevEnd = x[x.length - 1][0];
    f = Math.max(f, prevEnd + 1);
    const hold = Math.max(1, f - prevEnd);
    const k = Math.min(1, hold / 240);
    const dir = i % 2 ? 1 : -1;
    x.push([f, PX + dir * dx * k, E.inOutSine]);
    y.push([f, PY, E.inOutSine]);
    z.push([f, PZ * (1 + drift * k), E.inOutSine]);
    x.push([f + m, X, E.inOutCubic]);
    y.push([f + m, Y, E.inOutCubic]);
    z.push([f + m, Z, E.inOutCubic]);
  });
  // final drift
  const last = list[list.length - 1];
  const lf = x[x.length - 1][0];
  x.push([lf + 900, last[1] + 18, E.inOutSine]);
  z.push([lf + 900, last[3] * (1 + drift * 1.6), E.inOutSine]);
  y.push([lf + 900, last[2], E.inOutSine]);
  return { x, y, z };
};

/** Framing helper: centre world point (wx, wy) at zoom z (depth-1 plane). */
export const at = (f: number, wx: number, wy: number, z: number, mv?: number): Framing => (mv === undefined ? [f, wx - 960, wy - 540, z] : [f, wx - 960, wy - 540, z, mv]);

/** Screen position of world point (wx, wy) on a plane of `depth` for camera keys k at frame f
 *  (ignores the small float/rotation). Use it for screen-space labels and transition anchors. */
export const scr = (k: CamKeys, f: number, wx: number, wy: number, depth = 1) => {
  const kx = k.x ? keysAt(f, k.x) : 0;
  const ky = k.y ? keysAt(f, k.y) : 0;
  const kz = k.z ? keysAt(f, k.z) : 1;
  const s = 1 + (kz - 1) * depth;
  return { x: (wx - 960 - kx * depth) * s + 960, y: (wy - 540 - ky * depth) * s + 540, s };
};
import { keys as keysAt } from "../../lib/anim";
