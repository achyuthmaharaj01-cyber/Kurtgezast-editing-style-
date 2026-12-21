// Narration timing for the MrBeast film (timing.json from scripts/align_asr.py) and the beat list
// exported by films/mrbeast/storyboard.py (beats.json, frames at 60 fps).
import timing from "./timing.json";
import beats from "./beats.json";
import { FPS } from "../../style/tokens";

type Word = { w: string; s: number; e: number };
type Sentence = { par: number; text: string; start: number; end: number; words: Word[] };
export const SENT = (timing as unknown as { duration: number; sentences: Sentence[] }).sentences;
export const AUDIO_SEC = (timing as { duration: number }).duration;
export const fr = (sec: number) => Math.round(sec * FPS);

export type Beat = { id: string; k: number; t0: number; t1: number; scale: string; set: string; trans: string; vo: string };
export const BEATS = beats as Beat[];

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9$%.]/g, "");

export type T = {
  base: number;
  s: (k: number) => number;
  e: (k: number) => number;
  w: (k: number, i: number) => number;
  /** local frame of the first word of sentence k containing `sub` (from word index `from`) */
  find: (k: number, sub: string, from?: number) => number;
  /** local frame of the end of that word */
  findEnd: (k: number, sub: string, from?: number) => number;
};

const look = (k: number, sub: string, from: number) => {
  const ws = SENT[k].words;
  const n = norm(sub);
  for (let i = from; i < ws.length; i++) if (norm(ws[i].w).includes(n)) return ws[i];
  throw new Error(`word "${sub}" not found in sentence ${k}: ${SENT[k].text}`);
};

export const makeT = (base: number): T => ({
  base,
  s: (k) => fr(SENT[k].start) - base,
  e: (k) => fr(SENT[k].end) - base,
  w: (k, i) => fr(SENT[k].words[Math.min(i, SENT[k].words.length - 1)].s) - base,
  find: (k, sub, from = 0) => fr(look(k, sub, from).s) - base,
  findEnd: (k, sub, from = 0) => fr(look(k, sub, from).e) - base,
});

export { moves, at, scr } from "../buffett/tl";
export type { Framing } from "../buffett/tl";
