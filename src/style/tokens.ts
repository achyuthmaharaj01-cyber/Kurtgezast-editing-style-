/**
 * Design tokens for the cartoon explainer style system.
 *
 * Every value is tagged:
 *   [M] measured from the reference clips (source in analysis/, rules in analysis/AUDIT.md)
 *   [D] derived from measured values by a stated rule
 *   [C] design choice where the references give no measurement (keep, or change deliberately)
 *
 * Frame counts are at 60 fps. The references are 24 fps animation, so one "drawing" = 2.5 frames;
 * "on twos" (12 drawings/s) = 5 frames at 60 fps.
 *
 * This is the ONLY place colour hex literals may appear (.claude/skills/taste-skill/scripts/taste_lint.py enforces it).
 */

import { Easing } from "remotion";

// ───────────────────────────── Format ─────────────────────────────

export const FORMAT = {
  width: 1920,
  height: 1080,
  fps: 60,
  /** [M] content cadence of the references */
  sourceAnimFps: 24,
  /** [M] characters hold each drawing for 2 frames at 24 fps → 5 frames at 60 fps. Camera stays on ones. */
  characterStepFrames: 5,
} as const;

/** Frames at 60 fps for a duration in seconds. */
export const sec = (s: number) => Math.round(s * FORMAT.fps);

// ───────────────────────────── Colour: moods ─────────────────────────────

export type MoodName = "brightDay" | "warmDay" | "greyExterior" | "lamplit" | "coldDim" | "night";

export type MoodPalette = {
  /** [M] dominant background (scene k-means cluster centre) */
  bg: string;
  /** [M] median top / bottom of the vertical background gradient */
  bgTop: string;
  bgBottom: string;
  /** [M] dominant mid-value fill of props/walls */
  surface: string;
  /** [M] paired shadow band of `surface` */
  shadow: string;
  /** [M] brightest broad area (lit highlight), never pure white */
  highlight: string;
  /** [M] small saturated accent */
  accent: string;
  /** darkest tinted value for pupils, hair, deep gaps; never #000 */
  deep: string;
  /** [M]/[D] label ink chosen by background value */
  ink: string;
  /** [M] corner/centre luminance ratio; 1 = no vignette */
  vignette: number;
  /**
   * [D] scene grade applied to characters too (AUDIT §2: the same skin measures differently per scene).
   * Rendered as `filter: brightness(exposure)` + a multiply layer of `multiply`.
   * Derived so the neutral skin #DFA988 maps to the skin measured in that light.
   */
  grade: { multiply: string; exposure: number };
  /** [M]/[D] skin base as it should read on screen in this mood */
  skin: string;
};

export const MOODS: Record<MoodName, MoodPalette> = {
  // Open daylight: savanna, fields. Almost no vignette.
  brightDay: {
    bg: "#C0C4B1", bgTop: "#A8A89E", bgBottom: "#A5977E",
    surface: "#969C8D", shadow: "#82836E", highlight: "#F1E8D3", accent: "#BA9773",
    deep: "#2D3227", // [D] surface hue at L* 20
    ink: "#16141A", vignette: 0.98,
    grade: { multiply: "#FFFFFF", exposure: 1.0 }, // taste-ok: identity multiply (reference light), never drawn
    skin: "#DFA988",
  },
  // Beige rooms, warm daylight through windows.
  warmDay: {
    bg: "#AA9472", bgTop: "#AD917A", bgBottom: "#846E57",
    surface: "#9A856D", shadow: "#635745", highlight: "#EFE5D1", accent: "#B7795B",
    deep: "#3B2C2A", // [M] darkest of the merged warm palette
    ink: "#16141A", vignette: 0.84,
    grade: { multiply: "#FFF6E8", exposure: 1.0 }, // [C] halfway to lamplit
    skin: "#DFA37C", // [D] = neutral skin × grade
  },
  // Overcast exterior, stone, snow.
  greyExterior: {
    bg: "#737A7C", bgTop: "#606065", bgBottom: "#7B7670",
    surface: "#7C7571", shadow: "#534C47", highlight: "#E2DCCF", accent: "#5B8A54",
    deep: "#2B292A",
    ink: "#16141A", vignette: 0.86,
    grade: { multiply: "#FFFFF7", exposure: 0.911 }, // [D] snow skin #CB9A78
    skin: "#CB9A78",
  },
  // Wood interiors lit by lamps and fire.
  lamplit: {
    bg: "#6C5240", bgTop: "#745B46", bgBottom: "#6E4A38",
    surface: "#8E6E56", shadow: "#4B3126", highlight: "#E7D2AF", accent: "#BD6D44",
    deep: "#3B2121", // [M] maroon
    ink: "#F4EFE6", vignette: 0.7,
    grade: { multiply: "#FFF2D8", exposure: 1.049 }, // [D] warm skin #EAA879
    skin: "#EAA879",
  },
  // Cells, cellars, dim cold rooms.
  coldDim: {
    bg: "#44424D", bgTop: "#464653", bgBottom: "#4D494A",
    surface: "#6B6367", shadow: "#3C3235", highlight: "#D5CBC4", accent: "#A8705E",
    deep: "#2E1B28", // [M] plum
    ink: "#F4EFE6", vignette: 0.73,
    grade: { multiply: "#FCFFFC", exposure: 0.87 }, // [D] cold skin #C09375
    skin: "#C09375",
  },
  // Night exteriors, space.
  night: {
    bg: "#0D1625", bgTop: "#131729", bgBottom: "#20222F",
    surface: "#4C4C5D", shadow: "#2B292A", highlight: "#B9A591", accent: "#915B61",
    deep: "#202033", // [M] navy (bg itself is darker; deep is for figure detail)
    ink: "#F4EFE6", vignette: 0.36,
    grade: { multiply: "#C9CCE0", exposure: 0.8 }, // [C] moonlit; tune against renders
    skin: "#8D6C60", // [D] = neutral skin × grade
  },
};

// ───────────────────────────── Colour: fixed character & light colours ─────────────────────────────

export const CHARACTER = {
  /** [M] neutral skin under reference light (1205_11 hero 13) */
  skin: "#DFA988",
  eyeWhite: "#F7F2ED", // [M]
  pupil: "#18171E", // [M]
  hairDark: "#261C18", // [M]
  mouthInterior: "#5A2228", // [C] dark red, tinted
  teeth: "#EDE4D6", // [C] off-white, never #FFF
  irisBlueGrey: "#6F7F8C", // [C] ring colour; AUDIT: blue-grey or brown
  irisBrown: "#6B4A33", // [C]
  specular: "#F4F0EA", // [C] tiny dot, off-white
  /** [M] reference wardrobe tones, as a starting set for ORIGINAL costumes (mix, don't copy outfits) */
  cloth: {
    brickRed: "#983D33",
    cream: "#EFE2CC",
    rust: "#B2623B",
    charcoal: "#45444B",
    plum: "#59383D",
    wood: "#6A4A34",
  },
} as const;

/** Emissive lights: the ONLY things allowed to glow (AUDIT §1). [M] sampled from heroes. */
export const LIGHTS = {
  warmWindow: { core: "#F9945D", mid: "#8F715B" },
  warmPool: { core: "#BE8C6D", mid: "#B78467" },
  coldWindow: { core: "#FEF7F1", mid: "#D4CDC8" }, // mid [D] = shade(core, 0.85)
  coldPool: { core: "#B5B4B8", mid: "#97969A" }, // mid [D] = shade(core, 0.85)
  /** fire is NOT blurred: 4 flat jagged tones, outer → core */
  fire: ["#E5511B", "#F78028", "#D29236", "#F3AB42"],
  /** magic: dark → light, glow + sparkles */
  magic: ["#9371B8", "#AE8AD3", "#C6A7F3"],
  /** [C] light shaft: highlight colour at this opacity over the wall (AUDIT: 15–30 % lift) */
  shaftOpacity: { min: 0.15, max: 0.3 },
  /** [C] glow blur radius as a fraction of the source size */
  glowRadius: { min: 0.5, max: 1.5 },
} as const;

// ───────────────────────────── Colour: ramps ─────────────────────────────

/**
 * Lightness multipliers for same-hue ramps, used with `shade()` in ./color.ts.
 * [M] environment bands: median L* drop 24.5 % (IQR 17–37 %), hue shift median −3°.
 * [M] skin: lit base L* 70–74 → soft 60–63 (−15–18 %) → core ≈ 48 (−34 %).
 */
export const RAMP = {
  softShadow: 0.85, // character form shadow
  band: 0.75, // environment facet / shadow band
  core: 0.66, // occlusion, under-chin, deep folds
  contact: 0.6, // contact-shadow ellipse vs floor
  hueShift: -3,
  chromaScale: 0.95,
  /** absolute L* added for highlights; highlights are capped below pure white */
  highlightLift: 12,
  /** tonal interior lines (seams, folds, finger separations): L* scale of the fill they sit on */
  interiorLine: 0.8,
  /** interior line width at 1080p: 1–2 px @720p → 1.5–3 px */
  interiorLineWidth: { min: 1.5, max: 3 },
} as const;

/** Image-level limits checked by .claude/skills/taste-skill/scripts/taste_audit.py ([M] from benchmarks.json). */
export const IMAGE_LIMITS = {
  pureBlackShareMax: 0.0005,
  pureWhiteShareMax: 0.0005,
  /** share of pixels with Lab chroma > 50 on a typical frame (p90 of reference heroes) */
  highChromaShareMax: 0.062,
  /** same share on the 90th-percentile frame of a whole video (reference frames p90 0.124) */
  highChromaShareP90Frame: 0.124,
  /** black-on-edge outline ratio (p90 of reference) */
  outlineRatioMax: 0.088,
  /** grain: none. Flat-area std above the codec floor counts as added grain. */
  grainStdMax: 1.25,
} as const;

// ───────────────────────────── Motion: springs & easing ─────────────────────────────

export type SpringConfig = { mass: number; stiffness: number; damping: number };

/** Remotion `spring()` configs. Verified with measureSpring at 60 fps. */
export const SPRINGS = {
  /** [M] object pop-in: peak at 22 f with +8.6 % overshoot (measured: 22 f, +8.4 %); settles ≈ 36–50 f */
  popIn: { mass: 1, stiffness: 120, damping: 13.5 },
  /** [M] limb gesture: 90 % at 10 f, <1 % overshoot, settled by 21 f (measured attack 10 f + settle 10 f) */
  limbSnap: { mass: 1, stiffness: 420, damping: 34 },
  /** [M] landing recovery: back to 98 % in 8 f with no bounce (run after the 6 f dip in MOTION.landing) */
  heavyLanding: { mass: 1, stiffness: 1600, damping: 76 },
  /** [C] floating props / gentle settle: 90 % at 31 f, +6 % overshoot */
  gentleFloat: { mass: 1.4, stiffness: 36, damping: 9.5 },
} as const satisfies Record<string, SpringConfig>;

/** Easings for interpolate(). Never Easing.linear on objects or characters. */
export const EASE = {
  /** fast-in, soft-settle: the reference default for limbs and props [M: ease-out observed] */
  snapOut: Easing.bezier(0.15, 0.85, 0.3, 1),
  /** symmetric move between two holds (head turns, slides) [C] */
  inOut: Easing.bezier(0.45, 0, 0.25, 1),
  /** falling under gravity (drop-in) [C] */
  fall: Easing.in(Easing.quad),
  /** dip of a landing [C] */
  dip: Easing.out(Easing.cubic),
  /** fades of particles/puffs [C] */
  fade: Easing.bezier(0.3, 0, 0.6, 1),
  /**
   * Camera drift. Constant velocity INSIDE the visible shot is measured (first/last-fifth
   * rate ratio 0.97/1.03). Allowed only via CameraRig, which starts the move before the
   * shot and ends it after, so the viewer never sees it start or stop.
   */
  cameraDrift: Easing.linear, // taste-ok: measured constant-velocity camera drift (AUDIT §6)
} as const;

// ───────────────────────────── Motion: acting & kinematics ─────────────────────────────

export const MOTION = {
  /** [M] gesture beat: median 18 f, IQR 12–29 */
  gesture: { min: 12, median: 18, max: 29, attack: 10, settle: 10 },
  /** [M] specific beats */
  handToChest: 14,
  handToTemple: 12,
  /** [M] secondary motion follows the primary by this many frames (brief: 4–8) */
  followThroughLag: { min: 4, max: 8 },
  /** [M] eyes lead the head by 1–2 drawings = 3–5 f */
  eyeLead: { min: 3, max: 5 },
  /** [M] landing recoil on the base object */
  landing: { dip: 0.05, dipFrames: 6, recoverFrames: 8 },
  /** [M] drop-in: starts 10 f after the first object settles, falls in 8 f, then a side puff */
  dropIn: { delayAfterSettle: 10, fallFrames: 8 },
  /** [M] vanish: figure disappears in 1 frame, grey puff drifts up and fades over 26 f */
  vanish: { puffFrames: 26, puffRise: 0.06 /* [C] of frame height */ },
  /** [M] laugh: head bob period ≈ 11 f, mouth in sync */
  laughBobPeriod: 11,
  /** [M] blink: closed 10 f (IQR 8–12), one every 2.5–3 s, jittered */
  blink: { closedFrames: 10, closedRange: [8, 12] as const, intervalFrames: [150, 180] as const, jitter: 30 },
  /** [M] walk: bob ±10 px @1080p, 30 f period, ≈ 250 px/s, positions stepped on twos */
  walk: { bobPx: 10, periodFrames: 30, speedPxPerSec: 250 },
  /** [M] idle: a held pose never freezes; head/torso drift a few px, pupils shift */
  idle: { driftPx: 3, driftPeriodFrames: 150, pupilShiftEveryFrames: [40, 90] as const },
  /** [M] longest run of fully static frames in the references (0.3 s) */
  maxStaticFrames: 18,
  /** [M] fear tremble: small and fast [C amplitude] */
  tremble: { px: 2, periodFrames: 5 },
} as const;

// ───────────────────────────── Camera & editing ─────────────────────────────

export const CAMERA = {
  /** [M] zoom rate, % scale per second: p25–p75 = 1.2–2.9, median 2.1; hard limits p10–p90 */
  zoomPctPerSec: { min: 1.2, median: 2.1, max: 2.9, hardMin: 0.6, hardMax: 4.4 },
  /** [M] pan/tilt px per second at 1080p: p25–p75 = 17–31, median 24; hard limits p10–p90 */
  panPxPerSec: { min: 17, median: 24, max: 31, hardMin: 14, hardMax: 49 },
  /** [M] share of shots with a moving camera: 0.84–0.91 */
  movingShotShare: 0.87,
  /** [M] most common pairs across a cut are push↔pull flips; same move twice in 10 % of pairs */
  sameMoveRepeatMax: 0.15,
  /** [C] frames the move is pre-rolled before / post-rolled after the visible shot */
  preRollFrames: 30,
  postRollFrames: 30,
  /** [M] main face position band (fraction of frame) */
  faceBand: { x: [0.3, 0.64] as const, y: [0.34, 0.5] as const, median: [0.47, 0.4] as const },
  /** [C] parallax depth multipliers, background → foreground */
  parallax: [0.35, 0.65, 1.0, 1.45] as const,
  /** [D] share of a push/pull that is global (a lens zoom); the rest scales with layer depth.
   *  Full depth parallax on scale made far layers barely zoom: the 2.0 %/s push measured 1.44 %/s. */
  zoomGlobalShare: 0.75,
} as const;

export const EDIT = {
  /** [M] shot length in frames: p10 70, median 118, p90 198; range 16–320 (only 2 of 140 under 48) */
  shot: { min: 70, median: 118, max: 198, hardMin: 48, hardMax: 330 },
  /** [M] cut lands ≈ 6 f after narration stops, when a pause is near */
  cutAfterPauseFrames: 6,
  /** [M] the default between shots: a 1-frame cut with the camera moving on both sides */
  defaultTransition: "cameraBridgedCut" as const,
  /** [C] section transitions (only at section changes; CLAUDE.md decision 1) */
  section: {
    zoomThrough: { frames: 36, easing: "inOut" as const },
    foregroundWipe: { frames: 30, easing: "inOut" as const },
    flubberMorph: { frames: 45, easing: "inOut" as const },
  },
} as const;

// ───────────────────────────── Typography & layout ─────────────────────────────

/** Inter Display ExtraBold (OFL, public/fonts). x-height = 1056/2048 em = 0.516 em. */
export const TYPE = {
  family: "Inter Display",
  weight: 800,
  file: "fonts/InterDisplay-ExtraBold.otf",
  xHeightEm: 0.516,
  /** [M] name label x-height 7.8–11.5 % of frame height → font size = xHeight / 0.516 */
  label: {
    xHeightFrac: { min: 0.078, default: 0.095, max: 0.115 },
    fontSizePx: { min: 163, default: 199, max: 241 },
    letterSpacingEm: -0.02, // [C] heavy geometric sans, slightly tight
    case: "lowercase" as const,
    /** [M] cut on with the shot; no build animation; fixed in screen space while the camera moves */
    animateIn: false,
  },
  /** [M] curved hand-drawn arrow from label to head */
  arrow: {
    widthXHeights: 2.5,
    strokeXHeights: 0.11, // [C] tapered, thickest at the tail
    headXHeights: 0.35, // [C]
    curvature: 0.35, // [C] sagitta / chord
  },
  /** [M] label ink: near-black on light backgrounds, off-white on dark ones (switch at L* 50) */
  ink: { dark: "#16141A", light: "#F4EFE6", switchL: 50 },
  /** [C] map labels: white heavy sans + dark pin */
  mapLabel: { xHeightFrac: 0.055 },
} as const;

export const LAYOUT = {
  /** [C] broadcast-style safe areas at 1920×1080 */
  actionSafePx: 67,
  titleSafePx: 96,
  /** [M] labels sit in the empty space beside the head, never over the face band */
  labelGapFromHeadPx: 40,
} as const;

// ───────────────────────────── Character proportions ─────────────────────────────

/** [M] measured with pixel rulers (AUDIT §3). All face values are fractions of head size. */
export const PROPORTIONS = {
  heightInHeads: { child: 2.7, adult: [3.6, 4.5] as const },
  headWidthToHeight: [0.85, 0.95] as const,
  legShareOfHeight: [0.25, 0.3] as const,
  shoulderToHeadWidth: { child: 1.0, adult: 1.2 },
  eyes: {
    spanOfHeadWidth: 0.87, // one fused white shape
    eachOfHeadWidth: 0.45,
    centreY: 0.54, // crown → chin
    irisOfEye: 1 / 3,
  },
  mouthY: 0.84,
  earY: [0.5, 0.6] as const,
  handOfHeadWidth: 0.4, // 4 fingers + thumb
  nose: "none in front view; tiny bump in 3/4 only",
} as const;
