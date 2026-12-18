// Narration timing for the Altman film (timing.json from scripts/align_asr.py). The camera helpers
// (moves, at, scr) are shared with the Buffett film.
import timing from "./timing.json";
import { FPS } from "../../style/tokens";
export { moves, at, scr } from "../buffett/tl";
export type { Framing } from "../buffett/tl";

type Word = { w: string; s: number; e: number };
type Sentence = { par: number; text: string; start: number; end: number; words: Word[] };
export const SENT = (timing as { duration: number; sentences: Sentence[] }).sentences;
export const AUDIO_SEC = (timing as { duration: number }).duration;
export const fr = (sec: number) => Math.round(sec * FPS);

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9$%.]/g, "");

export type T = {
  base: number;
  s: (k: number) => number;
  e: (k: number) => number;
  w: (k: number, i: number) => number;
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
