// Acting engine: turns a sparse Act (keyed expressions, gestures, talk, looks)
// into a fully continuous Pose for any frame. Everything is spring/noise driven
// so every one of the 60 frames per second is a unique in-between.
import { SPR } from "../../style/tokens";
import { clamp, fbm, impulse, lerp, noise1, rand, spr } from "../../lib/anim";
import { Act, ArmPose, CharacterDesign, ExprName, Face, GestName, Pose } from "./types";

const F0: Face = {
  lidTop: 0.08, lidTilt: 0, lidBot: 0, browY: 0, browRot: 0, browAsym: 0,
  eyeScale: 1, pupilScale: 1, mouthW: 1, mouthCurve: 0.05, mouthOpen: 0, mouthAsym: 0,
  teeth: 0, tongue: 0, happyClose: 0,
};

export const EXPR: Record<ExprName, Face> = {
  neutral: F0,
  earnest: { ...F0, lidTop: 0, browY: 0.25, mouthCurve: 0.15 },
  happy: { ...F0, lidTop: 0, lidBot: 0.18, browY: 0.45, mouthCurve: 0.85, mouthW: 1.25, mouthOpen: 0.15 },
  joy: { ...F0, happyClose: 1, browY: 0.7, mouthCurve: 0.9, mouthW: 1.3, mouthOpen: 0.75, tongue: 1 },
  sad: { ...F0, lidTop: 0.32, lidTilt: -16, browY: 0.2, browRot: -18, mouthCurve: -0.7, mouthW: 0.85 },
  tired: { ...F0, lidTop: 0.46, browY: -0.3, mouthCurve: -0.1, mouthAsym: 0.35, mouthW: 0.9 },
  angry: { ...F0, lidTop: 0.3, lidTilt: 20, browY: -0.55, browRot: 22, mouthCurve: -0.35, mouthW: 1.2, mouthOpen: 0.42, teeth: 1 },
  shocked: { ...F0, lidTop: 0, eyeScale: 1.14, pupilScale: 0.7, browY: 1, mouthCurve: 0, mouthW: 0.55, mouthOpen: 0.7 },
  nervous: { ...F0, lidTop: 0.12, browY: 0.45, browRot: -14, mouthCurve: -0.2, mouthW: 1.1, mouthOpen: 0.3, teeth: 1 },
  scheming: { ...F0, lidTop: 0.42, lidBot: 0.15, lidTilt: 8, browY: -0.1, browAsym: 0.5, mouthCurve: 0.5, mouthAsym: 0.7 },
  proud: { ...F0, lidTop: 0.28, lidBot: 0.12, browY: 0.35, mouthCurve: 0.75, mouthW: 1.15 },
  curious: { ...F0, lidTop: 0, browY: 0.55, browAsym: 0.4, mouthCurve: 0.1, mouthW: 0.7, mouthOpen: 0.12 },
};

const R = (sh: number, el: number, hand: ArmPose["hand"] = "relaxed", handRot = 0): ArmPose => ({ sh, el, hand, handRot });

// [left arm, right arm]. Angle 0 = hanging straight down; + rotates outward/up.
export const GEST: Record<GestName, [ArmPose, ArmPose]> = {
  rest: [R(9, 6), R(9, 6)],
  present: [R(9, 6), R(62, 38, "open", -20)],
  presentL: [R(62, 38, "open", -20), R(9, 6)],
  point: [R(9, 6), R(85, 8, "point", 0)],
  chest: [R(9, 6), R(-12, -104, "open", 14)],
  shrug: [R(48, 72, "open", -40), R(48, 72, "open", -40)],
  wave: [R(9, 6), R(128, 30, "open", 0)],
  fist: [R(9, 6), R(38, 96, "fist", 0)],
  hips: [R(40, -95, "fist"), R(40, -95, "fist")],
  hold: [R(14, -78, "hold", 0), R(14, -78, "hold", 0)],
  clasp: [R(-5, -80, "fist"), R(-5, -80, "fist")],
  think: [R(-14, -96, "fist"), R(-8, -150, "fist", 0)],
  cheer: [R(128, 22, "fist"), R(128, 22, "fist")],
  show: [R(9, 6), R(60, -200, "fist", 0)],
  brolly: [R(9, 6), R(28, 132, "fist", 0)],
  brollyL: [R(62, 38, "open", -20), R(28, 132, "fist", 0)],
  // both hands forward and open, palms up: an engaged explainer
  explain: [R(30, -70, "open", 30), R(30, -70, "open", 30)],
  // hands up and out at chest height: the big point of a keynote
  explainHi: [R(58, 74, "open", -30), R(58, 74, "open", -30)],
  // both forearms forward and level, hands under a box
  carry: [R(18, -88, "hold", 0), R(18, -88, "hold", 0)],
  // hands low and forward on a keyboard
  type: [R(14, -62, "relaxed", 10), R(14, -62, "relaxed", 10)],
  // arms folded across the chest
  fold: [R(-6, -118, "fist", 0), R(-2, -112, "fist", 0)],
  // table-tennis bat raised forward, other hand balancing
  paddle: [R(40, 30, "open", -10), R(64, -86, "fist", 0)],
  // hands low in front (sink, dishes)
  wash: [R(10, -58, "open", 20), R(12, -54, "open", 20)],
  // right hand to the ear
  phone: [R(9, 6), R(-14, -150, "hold", 0)],
  // right arm forward for a handshake
  handshake: [R(9, 6), R(56, -30, "open", 60)],
  // right hand straight up (a vote)
  raise: [R(9, 6), R(134, 22, "open", -10)],
  // arms hanging a little away from the body (bowing, standing to attention)
  sides: [R(4, 2), R(4, 2)],
  // rubber stamp raised / pressed down (right hand)
  stampUp: [R(14, -60, "relaxed", 10), R(34, -150, "fist", 0)],
  stampDn: [R(14, -60, "relaxed", 10), R(22, -64, "fist", 0)],
  // hands low behind the back (the rig draws arms behind the torso)
  behind: [R(-8, -14, "fist"), R(-8, -14, "fist")],
  // both hands on top of the head (disbelief, "I can't believe it")
  headHands: [R(150, -122, "open", 0), R(150, -122, "open", 0)],
  // both hands up to the mouth (moved, overwhelmed)
  mouth: [R(-14, -148, "open", 0), R(-10, -152, "open", 0)],
};

const blendFace = (a: Face, b: Face, t: number): Face => {
  const o = {} as Face;
  (Object.keys(a) as (keyof Face)[]).forEach((k) => (o[k] = lerp(a[k], b[k], t)));
  return o;
};

const blendArm = (a: ArmPose, b: ArmPose, t: number, antic: number): ArmPose => {
  const d = b.sh - a.sh;
  return {
    sh: lerp(a.sh, b.sh, t) - d * 0.12 * antic,
    el: lerp(a.el, b.el, t) - (b.el - a.el) * 0.1 * antic,
    hand: t > 0.45 ? b.hand : a.hand,
    handRot: lerp(a.handRot ?? 0, b.handRot ?? 0, t),
  };
};

/** Resolve a keyed list into (prev, cur, progress). */
function track<T>(f: number, list: [number, T][] | undefined, def: T, cfg: { damping: number; stiffness: number; mass: number } = SPR.snap) {
  if (!list || !list.length || f < list[0][0]) return { prev: def, cur: def, p: 1, at: -999 };
  let i = 0;
  while (i + 1 < list.length && list[i + 1][0] <= f) i++;
  const prev = i === 0 ? def : list[i - 1][1];
  return { prev, cur: list[i][1], p: spr(f, list[i][0], cfg), at: list[i][0] };
}

/** Blink 0..1: close 3f, hold 2f, open 4f (60 fps) at deterministic random times. */
export const blinkAt = (f: number, seed: number, every: number) => {
  let t = 30 + rand(0, seed) * 70;
  let prev = -1e9;
  let k = 1;
  while (t <= f) {
    prev = t;
    t += every * (0.6 + rand(k, seed) * 0.8);
    k++;
  }
  const shape = (d: number) => (d < 0 || d >= 9 ? 0 : d < 3 ? d / 3 : d < 5 ? 1 : 1 - (d - 5) / 4);
  let v = shape(f - prev);
  if (rand(k, seed + 3) < 0.22) v = Math.max(v, shape(f - prev - 12)); // double blink
  return clamp(v);
};

/** Syllable-like mouth opening for talk segments. */
const talkAt = (f: number, segs: [number, number][] | undefined, rate: number, seed: number) => {
  if (!segs) return 0;
  for (const [a, b] of segs) {
    if (f >= a && f <= b) {
      const env = clamp((f - a) / 6) * clamp((b - f) / 6);
      const ph = (f / 60) * rate * Math.PI * 2 + noise1(f / 37, seed) * 2.2;
      const syl = Math.pow(clamp(0.5 + 0.5 * Math.sin(ph)), 1.3);
      const amp = 0.55 + 0.45 * (0.5 + 0.5 * noise1(f / 19, seed + 5));
      // brief closures between words
      const gap = noise1(f / 14, seed + 9) > 0.72 ? 0.15 : 1;
      return env * syl * amp * gap;
    }
  }
  return 0;
};

const idle = (f: number, d: CharacterDesign, seed: number) => {
  const a = d.personality.idleAmp;
  return {
    tilt: a * 2.2 * fbm(f / 150, seed),
    hx: a * 3.5 * fbm(f / 190, seed + 3),
    hy: a * 1.5 * fbm(f / 130, seed + 4),
    hip: a * 3 * fbm(f / 260, seed + 9),
    lean: a * 1.2 * fbm(f / 220, seed + 11),
  };
};

export function resolvePose(f: number, d: CharacterDesign, act: Act): Pose {
  const seed = act.seed;
  // ---- face
  const ex = track<ExprName>(f, act.expr, "neutral", SPR.snap);
  const pe = clamp(ex.p, 0, 1.15);
  let face = blendFace(EXPR[ex.prev], EXPR[ex.cur], pe);
  face.lidTop = clamp(face.lidTop);
  face.lidBot = clamp(face.lidBot, 0, 0.7);
  face.happyClose = clamp(face.happyClose);
  // pop: eyes widen briefly on every expression change
  face.eyeScale *= 1 + 0.05 * impulse((f - ex.at) / 60, 9);

  // ---- talking (layered on top of expression)
  const talk = talkAt(f, act.talk, d.personality.talkRate, seed);
  face = {
    ...face,
    mouthOpen: clamp(face.mouthOpen * (1 - talk * 0.4) + talk * 0.75),
    mouthW: face.mouthW * (1 - talk * 0.18),
    teeth: face.teeth * (1 - talk),
  };

  // ---- look (fast saccades)
  let lookX = 0;
  let lookY = 0;
  if (act.look && act.look.length) {
    let i = -1;
    while (i + 1 < act.look.length && act.look[i + 1][0] <= f) i++;
    if (i >= 0) {
      const p = clamp(spr(f, act.look[i][0], SPR.snap), 0, 1.08);
      const px = i > 0 ? act.look[i - 1][1] : 0;
      const py = i > 0 ? act.look[i - 1][2] : 0;
      lookX = lerp(px, act.look[i][1], p);
      lookY = lerp(py, act.look[i][2], p);
    }
  }
  // micro saccades
  lookX += 0.06 * Math.round(noise1(f / 45, seed + 21) * 2) / 2;

  // ---- arms
  const g = track<GestName>(f, act.gest, "rest", d.personality.timing);
  const tg = g.p;
  const antic = impulse((f - g.at) / 60, 14) * (g.at > -999 ? 1 : 0);
  const [pl, pr] = GEST[g.prev];
  const [cl, cr] = GEST[g.cur];
  // Successive breaking of joints (like a real arm): the shoulder leads, the elbow follows ~5
  // frames later on a looser spring (so it drags and overshoots), the wrist turns ~9 frames later.
  const tm = d.personality.timing;
  const elbowCfg = { damping: tm.damping * 0.82, stiffness: tm.stiffness * 0.85, mass: tm.mass };
  const ge = track<GestName>(f - 5, act.gest, "rest", elbowCfg);
  const gw = track<GestName>(f - 9, act.gest, "rest", SPR.settle);
  const anticE = impulse((f - 5 - ge.at) / 60, 14) * (ge.at > -999 ? 1 : 0);
  const [plE, prE] = GEST[ge.prev];
  const [clE, crE] = GEST[ge.cur];
  const [plW, prW] = GEST[gw.prev];
  const [clW, crW] = GEST[gw.cur];
  const joint = (sA: ArmPose, sB: ArmPose, eA: ArmPose, eB: ArmPose, wA: ArmPose, wB: ArmPose): ArmPose => {
    const sh = blendArm(sA, sB, tg, antic);
    const el = blendArm(eA, eB, ge.p, anticE);
    const wr = blendArm(wA, wB, clamp(gw.p, 0, 1.1), 0);
    return { sh: sh.sh, el: el.el, hand: el.hand, handRot: wr.handRot };
  };
  const armL = joint(pl, cl, plE, clE, plW, clW);
  const armR = joint(pr, cr, prE, crE, prW, crW);
  // a living arm is never perfectly still: tiny independent elbow and wrist drift
  armL.el += d.personality.idleAmp * 3 * fbm(f / 95, seed + 41);
  armR.el += d.personality.idleAmp * 3 * fbm(f / 101, seed + 43);
  armL.handRot = (armL.handRot ?? 0) + d.personality.idleAmp * 5 * fbm(f / 70, seed + 47);
  armR.handRot = (armR.handRot ?? 0) + d.personality.idleAmp * 5 * fbm(f / 74, seed + 49);
  // gesture "alive" drift
  const gd = d.personality.idleAmp;
  armL.sh += gd * 2.5 * fbm(f / 120, seed + 31);
  armR.sh += gd * 2.5 * fbm(f / 125, seed + 37);
  if (g.cur === "wave") armR.el += 22 * Math.sin((f - g.at) / 7);
  if (g.cur === "type") {
    armL.el += 5 * Math.sin(f / 3.1 + seed);
    armR.el += 5 * Math.sin(f / 2.7 + seed * 2);
  }
  if (g.cur === "wash") {
    armL.sh += 6 * Math.sin(f / 9);
    armR.sh += 6 * Math.sin(f / 9 + 2);
  }
  // an animated speaker: both arms keep making shapes (lifts, opens, chops) while gesticulating
  let gest = 0;
  for (const [a, b] of act.gesticulate ?? []) {
    if (f >= a - 30 && f <= b + 30) gest = Math.max(gest, clamp((f - a + 30) / 30) * clamp((b + 30 - f) / 30));
  }
  if (gest > 0) {
    const n1 = fbm(f / 34, seed + 61);
    const n2 = fbm(f / 29, seed + 67);
    const beat = Math.max(0, Math.sin(f / 11 + seed)) ** 3;
    const n1e = fbm((f - 6) / 34, seed + 61);
    const n2e = fbm((f - 6) / 29, seed + 67);
    const beatW = Math.max(0, Math.sin((f - 8) / 11 + seed)) ** 3;
    armL.sh += gest * (26 * n1 + 10);
    armL.el += gest * (-48 * (0.5 + n2e) - 8 * beat);
    armR.sh += gest * (28 * n2 + 12);
    armR.el += gest * (-52 * (0.5 + n1e) - 10 * beat);
    armL.handRot = (armL.handRot ?? 0) + gest * 18 * beatW;
    armR.handRot = (armR.handRot ?? 0) - gest * 18 * beatW;
    if (armL.hand === "relaxed") armL.hand = "open";
    if (armR.hand === "relaxed") armR.hand = "open";
  }

  armL.el = Math.max(-165, Math.min(165, armL.el));
  armR.el = Math.max(-165, Math.min(165, armR.el));

  // ---- turn
  const tr = act.turn && act.turn.length ? track<number>(f, act.turn, 0, SPR.settle) : { prev: 0, cur: 0, p: 1 };
  const turn = lerp(tr.prev, tr.cur, clamp(tr.p, 0, 1.05));

  // ---- idle + follow-through
  const id = idle(f, d, seed);
  const idLag = idle(f - 5, d, seed);
  const breathe = Math.sin((f / (3.6 * 60)) * Math.PI * 2);
  let bounce = 0;
  for (const h of act.hop ?? []) {
    const t = (f - h) / 60;
    if (t > 0 && t < 0.7) bounce += Math.max(0, Math.sin((t / 0.42) * Math.PI)) * (t < 0.42 ? 1 : 0) * 18;
  }
  const talkNod = talk * 1.6;
  const ln = act.lean && act.lean.length ? track<number>(f, act.lean, 0, SPR.settle) : { prev: 0, cur: 0, p: 1 };
  const lean = lerp(ln.prev, ln.cur, clamp(ln.p, 0, 1.08));

  return {
    face,
    lookX: clamp(lookX, -1, 1),
    lookY: clamp(lookY, -1, 1),
    blink: blinkAt(f, seed, d.personality.blinkEvery),
    armL,
    armR,
    headTilt: id.tilt + (g.cur === "shrug" ? 5 * clamp(tg) : 0) + lean * 0.6,
    headX: id.hx,
    headY: id.hy + talkNod + Math.abs(lean) * 0.5,
    turn,
    bodyLean: id.lean + lean,
    hipX: id.hip,
    breathe,
    bounce,
    hairSwing: (idLag.tilt - id.tilt) * 2.4 + (idLag.hx - id.hx) * 0.8,
  };
}
