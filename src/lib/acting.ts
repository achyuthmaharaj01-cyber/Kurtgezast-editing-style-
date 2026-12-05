/**
 * Pose-to-pose acting (AUDIT §4–5, DESIGN_BIBLE §4–5).
 *
 *  - Numeric channels move with SPRINGS.limbSnap from key to key (fast-in, soft-settle).
 *  - Faces, hands and head turns are replacement drawings: they swap on one frame.
 *  - Eyes lead: eye keys fire MOTION.eyeLead frames before their nominal time, with a fast dart.
 *  - Secondary motion: forearms/elbows trail the upper arm by MOTION.followThroughLag.
 *  - Hand-pose swaps land after the arm (gesture attack).
 *  - Idle life: slow head/torso drift, pupil darts, jittered blinks: a held pose never freezes.
 *  - Characters are evaluated on twos: stepFrame() quantises to FORMAT.characterStepFrames.
 */
import { random, spring } from "remotion";
import { FORMAT, MOTION, SPRINGS, type SpringConfig } from "../style/tokens";

export type MoodKey =
  | "neutral"
  | "smile"
  | "laugh"
  | "worried"
  | "sad"
  | "angry"
  | "determined"
  | "shock"
  | "fear"
  | "curious";

export type HandPose = "relaxed" | "open" | "fist" | "point";

export type Pose = {
  leftArmAngle: number;
  rightArmAngle: number;
  /** extra forearm bend toward the body, degrees */
  leftElbow: number;
  rightElbow: number;
  leftLegAngle: number;
  rightLegAngle: number;
  headTilt: number;
  /** −1…1 inside the eye white */
  eyeTarget: { x: number; y: number };
  /** 0 open … 1 closed (drawn as a swap above 0.5) */
  blinkState: number;
  mood: MoodKey;
  leftHand: HandPose;
  rightHand: HandPose;
  /** replacement head turn: −1, 0 or 1 (3/4 left, front, 3/4 right) */
  turn: number;
  /** vertical body offset in rig units (walk bob, landing) */
  bodyY: number;
  /** torso lean, degrees */
  lean: number;
};

export const REST_POSE: Pose = {
  leftArmAngle: 6,
  rightArmAngle: 6,
  leftElbow: 8,
  rightElbow: 8,
  leftLegAngle: 3,
  rightLegAngle: 3,
  headTilt: 0,
  eyeTarget: { x: 0, y: 0.15 },
  blinkState: 0,
  mood: "neutral",
  leftHand: "relaxed",
  rightHand: "relaxed",
  turn: 0,
  bodyY: 0,
  lean: 0,
};

export type PoseKey = { at: number; pose: Partial<Pose> };

/** [M] eye dart: 1–2 drawings. */
const EYE_DART: SpringConfig = { mass: 1, stiffness: 900, damping: 60 };

export const stepFrame = (frame: number, step: number = FORMAT.characterStepFrames) =>
  Math.floor(frame / step) * step;

type NumKey = Exclude<keyof Pose, "eyeTarget" | "mood" | "leftHand" | "rightHand" | "turn">;
const NUMERIC: NumKey[] = [
  "leftArmAngle",
  "rightArmAngle",
  "leftElbow",
  "rightElbow",
  "leftLegAngle",
  "rightLegAngle",
  "headTilt",
  "blinkState",
  "bodyY",
  "lean",
];

const chain = (
  keys: { at: number; v: number }[],
  base: number,
  frame: number,
  fps: number,
  config: SpringConfig,
): number => {
  let start = base;
  let target = base;
  let at = -Infinity;
  for (const k of keys) {
    if (k.at > frame) break;
    // value at the moment this key fires becomes its start
    start = at === -Infinity ? target : start + (target - start) * spring({ frame: k.at - at, fps, config });
    target = k.v;
    at = k.at;
  }
  if (at === -Infinity) return base;
  return start + (target - start) * spring({ frame: frame - at, fps, config });
};

const discrete = <T,>(keys: { at: number; v: T }[], base: T, frame: number): T => {
  let v = base;
  for (const k of keys) {
    if (k.at > frame) break;
    v = k.v;
  }
  return v;
};

export type ActingOptions = {
  fps?: number;
  base?: Pose;
  /** idle life on (default true) */
  idle?: boolean;
  /** per-character seed for idle and blinks */
  seed?: string;
  /** automatic blinks (default true) */
  blinks?: boolean;
};

/** Evaluate a pose timeline at `frame` (already stepped if you want twos; see useActing in rigs). */
export function poseAt(keys: PoseKey[], frame: number, opts: ActingOptions = {}): Pose {
  const fps = opts.fps ?? FORMAT.fps;
  const base = opts.base ?? REST_POSE;
  const seed = opts.seed ?? "char";
  const sorted = [...keys].sort((a, b) => a.at - b.at);
  const lag = Math.round((MOTION.followThroughLag.min + MOTION.followThroughLag.max) / 2);
  const out: Pose = { ...base, eyeTarget: { ...base.eyeTarget } };

  for (const ch of NUMERIC) {
    const ks = sorted.filter((k) => k.pose[ch] !== undefined).map((k) => ({ at: k.at, v: k.pose[ch] as number }));
    const f = ch === "leftElbow" || ch === "rightElbow" ? frame - lag : frame;
    out[ch] = chain(ks, base[ch], f, fps, SPRINGS.limbSnap);
  }
  // follow-through: the forearm drags behind the upper arm (absolute angle trails by `lag` frames)
  out.leftElbow += 0.6 * (out.leftArmAngle - chain(armKeys(sorted, "leftArmAngle"), base.leftArmAngle, frame - lag, fps, SPRINGS.limbSnap));
  out.rightElbow += 0.6 * (out.rightArmAngle - chain(armKeys(sorted, "rightArmAngle"), base.rightArmAngle, frame - lag, fps, SPRINGS.limbSnap));

  // eyes lead
  const lead = MOTION.eyeLead.max;
  const eyeKeys = sorted.filter((k) => k.pose.eyeTarget).map((k) => ({ at: k.at - lead, v: k.pose.eyeTarget! }));
  out.eyeTarget = {
    x: chain(eyeKeys.map((k) => ({ at: k.at, v: k.v.x })), base.eyeTarget.x, frame, fps, EYE_DART),
    y: chain(eyeKeys.map((k) => ({ at: k.at, v: k.v.y })), base.eyeTarget.y, frame, fps, EYE_DART),
  };

  // replacement drawings
  const disc = <K extends "mood" | "leftHand" | "rightHand" | "turn">(ch: K, delay = 0) =>
    discrete(sorted.filter((k) => k.pose[ch] !== undefined).map((k) => ({ at: k.at + delay, v: k.pose[ch] as Pose[K] })), base[ch], frame);
  out.mood = disc("mood");
  out.turn = disc("turn", lead); // the head turns after the eyes
  out.leftHand = disc("leftHand", MOTION.gesture.attack - 2);
  out.rightHand = disc("rightHand", MOTION.gesture.attack - 2);

  if (opts.idle !== false) {
    const ph = random(seed + "ph") * Math.PI * 2;
    const T = MOTION.idle.driftPeriodFrames;
    out.headTilt += 1.6 * Math.sin((2 * Math.PI * frame) / T + ph);
    out.lean += 0.8 * Math.sin((2 * Math.PI * frame) / (T * 1.3) + ph * 0.7);
    out.bodyY += 0.8 * Math.sin((2 * Math.PI * frame) / (T * 0.9) + ph * 1.3);
    // pupil darts every 40–90 f (a swap, not a slide)
    const [a, b] = MOTION.idle.pupilShiftEveryFrames;
    let t = 0;
    let i = 0;
    let dx = 0;
    let dy = 0;
    while (t <= frame && i < 200) {
      dx = (random(`${seed}dx${i}`) - 0.5) * 0.3;
      dy = (random(`${seed}dy${i}`) - 0.5) * 0.2;
      t += a + random(`${seed}dt${i}`) * (b - a);
      i++;
    }
    out.eyeTarget = { x: out.eyeTarget.x + dx, y: out.eyeTarget.y + dy };
  }
  if (opts.blinks !== false && isBlinking(frame, seed)) out.blinkState = 1;
  return out;
}

const armKeys = (sorted: PoseKey[], ch: "leftArmAngle" | "rightArmAngle") =>
  sorted.filter((k) => k.pose[ch] !== undefined).map((k) => ({ at: k.at, v: k.pose[ch] as number }));

/** [M] blinks: closed 8–12 f, every 150–180 f with ±30 f jitter; never in sync between characters. */
export function isBlinking(frame: number, seed: string): boolean {
  const { closedRange, intervalFrames, jitter } = MOTION.blink;
  let t = 30 + random(seed + "b0") * 90;
  for (let i = 0; i < 400 && t <= frame; i++) {
    const closed = closedRange[0] + Math.round(random(`${seed}bc${i}`) * (closedRange[1] - closedRange[0]));
    if (frame < t + closed) return true;
    t += intervalFrames[0] + random(`${seed}bi${i}`) * (intervalFrames[1] - intervalFrames[0]) + (random(`${seed}bj${i}`) - 0.5) * jitter;
  }
  return false;
}

/** [M] walk: bob ±10 px @1080p with a 30 f period, short alternating steps, on twos. */
export function walkPose(frame: number, pxPerUnit: number): Partial<Pose> {
  const { bobPx, periodFrames } = MOTION.walk;
  const ph = (2 * Math.PI * frame) / periodFrames;
  return {
    leftLegAngle: 9 * Math.sin(ph),
    rightLegAngle: -9 * Math.sin(ph),
    leftArmAngle: 6 - 7 * Math.sin(ph),
    rightArmAngle: 6 + 7 * Math.sin(ph),
    bodyY: -(bobPx / pxPerUnit) * Math.abs(Math.sin(ph)),
  };
}

/** [M] fear tremble: 2 px every 5 f. Returns an x offset in px. */
export const tremble = (frame: number) =>
  (Math.floor(frame / MOTION.tremble.periodFrames) % 2 === 0 ? 1 : -1) * MOTION.tremble.px;
