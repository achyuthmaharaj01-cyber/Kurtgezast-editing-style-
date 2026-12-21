import { SkinFamily } from "../../style/tokens";
import { SpringCfg } from "../../lib/anim";

export type HairStyle = "bald" | "short" | "spiky" | "braids" | "bun" | "scarf" | "swoop" | "ring" | "sidepart" | "silver" | "bob" | "swept";
export type Overlay = "none" | "vest" | "apron" | "dress" | "tabard" | "coat" | "suit" | "sweater" | "leather";
export type GlassesStyle = { color: string; shape: "round" | "square"; size?: number; thick?: number };
export type HatStyle = { style: "fedora" | "cap"; color: string; band?: string };
export type HandShape = "relaxed" | "open" | "fist" | "point" | "hold";

export type CharacterDesign = {
  id: string;
  kind: "adult" | "child";
  skin: SkinFamily;
  iris: "blue" | "brown" | "green";
  hair: HairStyle;
  hairColor: string;
  hairShade: string;
  beard?: { color: string; shade: string; style: "full" | "goatee" | "moustache" };
  glasses?: boolean | GlassesStyle;
  hat?: HatStyle;
  /** tie colour (suit / shirt) */
  tie?: string;
  /** sleeve colour override (defaults: suit/sweater = overlay colour, else shirt) */
  sleeve?: string;
  sleeveShade?: string;
  browColor: string;
  browThick?: number; // 1 = default
  nose?: boolean;
  shirt: string;
  shirtShade: string;
  overlay: Overlay;
  overlayColor?: string;
  overlayShade?: string;
  collar?: string;
  /** popped polo collars, inner then outer colour (drawn standing up around the neck) */
  popped?: string[];
  accent?: string; // buttons, buckle, emblem
  pants: string;
  socks?: string;
  shoes: string;
  scarfColor?: string;
  eyeSize?: number; // 1 = default (children ~1.12)
  /** eye layout: "apart" (default, the house rule) = two separate taller ovals with a clear gap;
   *  "overlap" = whites overlap at the bridge as in the references (not used: off-model now). */
  eyes?: "overlap" | "apart";
  build?: number; // torso width multiplier
  personality: {
    timing: SpringCfg; // gesture spring
    idleAmp: number; // 0.6 calm elder .. 1.4 jittery kid
    blinkEvery: number; // mean frames between blinks
    talkRate: number; // syllables per second
  };
};

/** Numeric face state: every field is blendable so expressions morph smoothly at 60 fps. */
export type Face = {
  lidTop: number; // 0 open .. 1 closed
  lidTilt: number; // + = angry (inner low) , - = sad (outer low), degrees
  lidBot: number; // 0 .. 0.6 (smile push-up)
  browY: number; // -1 low .. +1 high
  browRot: number; // + = angry (inner down) degrees
  browAsym: number; // one brow up / other down
  eyeScale: number;
  pupilScale: number;
  mouthW: number; // multiplier
  mouthCurve: number; // -1 frown .. +1 smile
  mouthOpen: number; // 0 .. 1
  mouthAsym: number; // smirk -1..1
  teeth: number; // 0..1 (gritted teeth grid visible)
  tongue: number; // 0..1
  happyClose: number; // 0..1 eyes become upward arcs
};

export type ArmPose = { sh: number; el: number; hand: HandShape; handRot?: number };

export type Pose = {
  face: Face;
  lookX: number;
  lookY: number;
  blink: number;
  armL: ArmPose;
  armR: ArmPose;
  headTilt: number;
  headX: number;
  headY: number;
  turn: number; // -1 .. 1 three-quarter turn of the face
  bodyLean: number;
  hipX: number;
  breathe: number;
  bounce: number;
  hairSwing: number;
};

export type ExprName =
  | "neutral"
  | "earnest"
  | "happy"
  | "joy"
  | "sad"
  | "tired"
  | "angry"
  | "shocked"
  | "nervous"
  | "scheming"
  | "proud"
  | "curious";

export type GestName =
  | "rest"
  | "present"
  | "presentL"
  | "point"
  | "chest"
  | "shrug"
  | "wave"
  | "fist"
  | "hips"
  | "hold"
  | "clasp"
  | "think"
  | "cheer"
  | "show"
  | "brolly"
  | "brollyL"
  | "explain"
  | "explainHi"
  | "carry"
  | "type"
  | "fold"
  | "paddle"
  | "wash"
  | "phone"
  | "handshake"
  | "raise"
  | "sides"
  | "stampUp"
  | "stampDn"
  | "behind"
  | "headHands"
  | "mouth";

export type Act = {
  seed: number;
  expr?: [number, ExprName][];
  gest?: [number, GestName][];
  talk?: [number, number][];
  look?: [number, number, number][]; // frame, x, y in -1..1
  turn?: [number, number][]; // frame, turn
  hop?: number[]; // frames where a small excited hop starts
  /** body lean in degrees (+ = forward/bow toward facing), keyed: [frame, deg] */
  lean?: [number, number][];
  /** ranges where the arms gesticulate on their own (an animated speaker), on top of the keyed gesture */
  gesticulate?: [number, number][];
};
