// Pill rig for the Putin film (films/putin/BIBLE.md §1).
// Rounded-rectangle head and torso, stubby legs, 2-part arms with mitten hands, close-set white
// oval eyes with flat horizontal lids, floating brows, minimal mouths. No outlines, no lip-sync.
// The acting engine (resolvePose) drives it, so Act keys work exactly as on the house rig.
import React from "react";
import { resolvePose } from "../../components/character/acting";
import { Act, ArmPose, CharacterDesign, Pose } from "../../components/character/types";
import { clamp, deg, lerp, noise1 } from "../../lib/anim";
import { shade } from "../../lib/anim";
import { P } from "./palette";
import { FONT } from "../../style/tokens";

export type Hair =
  | "cowlick" // boy: short with a tuft
  | "short" // teen / young man: full short hair
  | "side" // side-parted, full hairline
  | "thinning" // temples receding
  | "receding" // high hairline swept back (P6+)
  | "wisp" // very thin, late
  | "swept" // full swept back (Sobchak, Yanukovych)
  | "white" // big white swept (Yeltsin)
  | "crop" // very short cropped
  | "bald"
  | "dark" // neat dark side part (Medvedev)
  | "scarf" // headscarf
  | "ushanka" // fur hat
  | "cap" // flat cap
  | "helmet" // soldier helmet, no face detail under rim
  | "balaclava" // masked, eyes only
  | "messy" // teen: short with uneven tufts
  | "long" // past the shoulders
  | "bob" // shoulder length
  | "ballcap"; // baseball cap with a forward brim

export type Outfit = "suit" | "coat" | "gi" | "school" | "worker" | "uniform" | "tunic" | "polo" | "vest" | "tshirt" | "dress" | "prison" | "hoodie" | "jersey" | "cardigan" | "jacket";

export type PillDesign = {
  id: string;
  child?: boolean;
  /** 1 = adult default */
  height?: number;
  /** torso width multiplier (build) */
  build?: number;
  /** head width multiplier */
  headW?: number;
  skin: [string, string, string];
  hair: Hair;
  hairColor: string;
  hairShade?: string;
  brow: string;
  browThick?: number;
  iris: string;
  outfit: Outfit;
  cloth: string;
  clothShade?: string;
  shirt?: string;
  tie?: string;
  pants: string;
  shoes: string;
  neckerchief?: string;
  belt?: string;
  glasses?: boolean;
  moustache?: string;
  stubble?: boolean;
  bags?: number; // 0..1 under-eye bags
  jowls?: number; // 0..1
  ears?: number; // ear size multiplier
  cane?: boolean;
  limp?: boolean;
  /** full beard colour (drawn under the mouth line) */
  beard?: string;
  /** over-ear headset: on the head or resting round the neck */
  headset?: "on" | "neck";
  /** hoop earrings colour */
  earrings?: string;
  /** jersey number or chest mark (plain digits only) */
  number?: string;
  personality: CharacterDesign["personality"];
};

const asDesign = (d: PillDesign) => ({ personality: d.personality }) as unknown as CharacterDesign;

type Geo = ReturnType<typeof geo>;
const geo = (d: PillDesign) => {
  const k = d.child ? 0.78 : 1;
  const hk = d.height ?? 1;
  const legH = (d.child ? 46 : 62) * hk;
  const bodyH = (d.child ? 104 : 150) * hk;
  const bodyW = (d.child ? 104 : 132) * (d.build ?? 1);
  const headH = d.child ? 122 : 126;
  const headW = (d.child ? 116 : 112) * (d.headW ?? 1);
  const hipY = -legH;
  const shoulderY = hipY - bodyH + 26;
  const neckY = hipY - bodyH + 4;
  const headCY = neckY - headH / 2 + 6;
  return { k, legH, bodyH, bodyW, headH, headW, hipY, shoulderY, neckY, headCY, armUp: (d.child ? 50 : 66) * hk, armFo: (d.child ? 46 : 60) * hk, armW: d.child ? 24 : 28 };
};

/** Head centre of a pill character standing at (x, y) with `scale` (for callouts and anchors). */
export const pillHead = (d: PillDesign, x: number, y: number, scale: number, sit = 0) => {
  const g = geo(d);
  return { wx: x, wy: y + (g.headCY + g.legH * 0.55 * sit) * scale, r: (g.headW / 2) * scale };
};

/** A tapered limb segment with round, outward-bulging caps at both ends (so the shoulder edge is curved). */
const seg = (x0: number, y0: number, x1: number, y1: number, w0: number, w1: number) => {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const L = Math.hypot(dx, dy) || 1;
  const nx = -dy / L;
  const ny = dx / L;
  return `M${x0 + (nx * w0) / 2},${y0 + (ny * w0) / 2} L${x1 + (nx * w1) / 2},${y1 + (ny * w1) / 2} A${w1 / 2},${w1 / 2} 0 0 0 ${x1 - (nx * w1) / 2},${y1 - (ny * w1) / 2} L${x0 - (nx * w0) / 2},${y0 - (ny * w0) / 2} A${w0 / 2},${w0 / 2} 0 0 0 ${x0 + (nx * w0) / 2},${y0 + (ny * w0) / 2} Z`;
};

const sleeveOf = (d: PillDesign) => (d.outfit === "tshirt" ? d.skin[0] : d.cloth);

// ---------------------------------------------------------------- hands
const Mitten: React.FC<{ shape: ArmPose["hand"]; color: string; shadow: string; s: number }> = ({ shape, color, shadow, s }) => {
  // drawn pointing down the forearm (+y), thumb toward +x
  if (shape === "point")
    return (
      <g transform={`scale(${s})`}>
        <ellipse cx={0} cy={8} rx={12} ry={11} fill={shadow} />
        <ellipse cx={-1} cy={7} rx={11} ry={10} fill={color} />
        <rect x={-4} y={10} width={8} height={24} rx={4} fill={color} />
        <ellipse cx={9} cy={4} rx={4.5} ry={7} fill={color} transform="rotate(-30,9,4)" />
      </g>
    );
  if (shape === "fist")
    return (
      <g transform={`scale(${s})`}>
        <circle cx={0} cy={9} r={12.5} fill={shadow} />
        <circle cx={-1} cy={8} r={11.5} fill={color} />
        <path d="M-8,6 Q-1,2 8,6" stroke={shadow} strokeWidth={2} fill="none" strokeLinecap="round" opacity={0.6} />
      </g>
    );
  const open = shape === "open" ? 1 : 0;
  return (
    <g transform={`scale(${s})`}>
      <path d={`M-11,0 Q-14,22 -2,${26 + open * 4} Q10,26 11,10 Q11,0 0,-2 Z`} fill={shadow} />
      <path d={`M-10,0 Q-13,21 -2,${25 + open * 4} Q9,25 10,10 Q10,0 0,-1 Z`} fill={color} />
      <ellipse cx={11 + open * 3} cy={6} rx={4.6} ry={8.5} fill={color} transform={`rotate(${-35 - open * 25},${11 + open * 3},6)`} />
    </g>
  );
};

const Arm: React.FC<{ side: 1 | -1; arm: ArmPose; d: PillDesign; g: Geo; prop?: React.ReactNode }> = ({ side, arm, d, g, prop }) => {
  const sx = g.bodyW / 2 - 10;
  const sy = g.shoulderY;
  const a = deg(arm.sh);
  const e = deg(arm.sh + arm.el);
  const ex = sx + g.armUp * Math.sin(a);
  const ey = sy + g.armUp * Math.cos(a);
  const wx = ex + g.armFo * Math.sin(e);
  const wy = ey + g.armFo * Math.cos(e);
  const sl = sleeveOf(d);
  const sls = d.outfit === "tshirt" ? d.skin[2] : d.clothShade ?? shade(d.cloth, -0.18);
  const W = g.armW;
  const handAngle = -(arm.sh + arm.el) + (arm.handRot ?? 0);
  const cuff = d.outfit === "suit" || d.outfit === "coat" ? d.shirt ?? "#F1EEE8" : null;
  return (
    <g transform={`scale(${side},1)`}>
      <path d={seg(sx, sy, ex, ey, W + 2, W)} fill={sls} />
      <path d={seg(ex, ey, wx, wy, W, W - 3)} fill={sls} />
      <circle cx={ex} cy={ey} r={W / 2} fill={sls} />
      <g transform="translate(-1.5,-1)">
        <path d={seg(sx, sy, ex, ey, W - 3, W - 5)} fill={sl} />
        <path d={seg(ex, ey, wx, wy, W - 5, W - 7)} fill={sl} />
        <circle cx={ex} cy={ey} r={(W - 5) / 2} fill={sl} />
      </g>
      {cuff && <circle cx={wx} cy={wy} r={W * 0.36} fill={cuff} />}
      <g transform={`translate(${wx},${wy}) rotate(${handAngle})`}>
        <Mitten shape={arm.hand} color={d.skin[0]} shadow={d.skin[2]} s={d.child ? 0.92 : 1.05} />
        {side === 1 && prop}
      </g>
    </g>
  );
};

/** World position of the right hand (for props and anchors). */
export const pillRightHand = (d: PillDesign, act: Act, f: number, x: number, y: number, scale: number, facing: 1 | -1 = 1) => {
  const g = geo(d);
  const pose = resolvePose(f, asDesign(d), act);
  const a = deg(pose.armR.sh);
  const e = deg(pose.armR.sh + pose.armR.el);
  const ex = g.bodyW / 2 - 10 + g.armUp * Math.sin(a);
  const ey = g.shoulderY + g.armUp * Math.cos(a);
  return { x: x + facing * (ex + g.armFo * Math.sin(e)) * scale, y: y + (ey + g.armFo * Math.cos(e)) * scale };
};

// ---------------------------------------------------------------- head
const Hairdo: React.FC<{ d: PillDesign; W: number; H: number; front: boolean; turn: number; swing: number }> = ({ d, W, H, front, turn, swing }) => {
  const c = d.hairColor;
  const cs = d.hairShade ?? shade(c, -0.2);
  const t = -H / 2; // head top
  const hw = W / 2;
  const tx = turn * 6;
  switch (d.hair) {
    case "bald":
      return front ? <ellipse cx={-hw * 0.3 + tx} cy={t + 18} rx={hw * 0.35} ry={8} fill="#FFFFFF" opacity={0.18} /> : null;
    case "crop":
      return front ? <path d={`M${-hw + 4},${t + 30} Q${-hw + 2},${t - 2} 0,${t - 3} Q${hw - 2},${t - 2} ${hw - 4},${t + 30} Q0,${t + 12} ${-hw + 4},${t + 30} Z`} fill={c} opacity={0.85} /> : null;
    case "cowlick":
    case "short":
    case "side":
    case "dark": {
      if (!front) return <path d={`M${-hw - 3},${t + 50} Q${-hw - 6},${t - 8} 0,${t - 8} Q${hw + 6},${t - 8} ${hw + 3},${t + 50} Z`} fill={cs} />;
      const part = d.hair === "side" || d.hair === "dark" ? -hw * 0.35 : 0;
      return (
        <g>
          <path d={`M${-hw - 2},${t + 44} Q${-hw - 4},${t - 10} ${part + tx},${t - 10} Q${hw + 4},${t - 10} ${hw + 2},${t + 44} Q${hw - 6},${t + 18} ${hw * 0.3 + tx},${t + 16} Q${part + tx},${t + 30} ${-hw * 0.6 + tx},${t + 20} Q${-hw + 4},${t + 22} ${-hw - 2},${t + 44} Z`} fill={c} />
          <path d={`M${part + tx - 2},${t - 8} Q${part + tx + 16},${t + 2} ${hw * 0.55 + tx},${t + 2}`} stroke={cs} strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.7} />
          {d.hair === "cowlick" && <path d={`M${tx + 6},${t - 8} Q${tx + 14 + swing},${t - 30} ${tx + 26 + swing},${t - 22} Q${tx + 16},${t - 18} ${tx + 16},${t - 6} Z`} fill={c} />}
        </g>
      );
    }
    case "thinning":
    case "receding":
    case "wisp": {
      const rec = d.hair === "thinning" ? 0.35 : d.hair === "receding" ? 0.6 : 0.8;
      const op = d.hair === "wisp" ? 0.75 : 1;
      if (!front) return <path d={`M${-hw - 2},${t + 48} Q${-hw - 4},${t - 4} 0,${t - 5} Q${hw + 4},${t - 4} ${hw + 2},${t + 48} Z`} fill={cs} opacity={op} />;
      const fy = t + 6 + rec * 18; // hairline height at the temples
      return (
        <g opacity={op}>
          {/* sides */}
          <path d={`M${-hw - 2},${t + 52} Q${-hw - 3},${t + 14} ${-hw * 0.55},${fy} Q${-hw * 0.7},${t + 30} ${-hw + 6},${t + 54} Z`} fill={c} />
          <path d={`M${hw + 2},${t + 52} Q${hw + 3},${t + 14} ${hw * 0.55},${fy} Q${hw * 0.7},${t + 30} ${hw - 6},${t + 54} Z`} fill={c} />
          {/* swept top: a thin cap that recedes */}
          <path d={`M${-hw * 0.62 + tx},${fy + 2} Q${tx - 4},${t - 6 - (1 - rec) * 4} ${hw * 0.62 + tx},${fy + 2} Q${tx},${t + rec * 14} ${-hw * 0.62 + tx},${fy + 2} Z`} fill={c} opacity={1 - rec * 0.45} />
          <path d={`M${-hw * 0.3 + tx},${t + rec * 10} Q${tx + 4},${t - 2} ${hw * 0.35 + tx},${t + rec * 12}`} stroke={cs} strokeWidth={2.4} fill="none" opacity={0.5} strokeLinecap="round" />
        </g>
      );
    }
    case "swept":
    case "white": {
      const big = d.hair === "white" ? 1.25 : 1;
      if (!front) return <path d={`M${-hw - 4},${t + 46} Q${-hw - 8},${t - 14 * big} 0,${t - 16 * big} Q${hw + 8},${t - 14 * big} ${hw + 4},${t + 46} Z`} fill={cs} />;
      return (
        <g>
          <path d={`M${-hw - 4},${t + 46} Q${-hw - 8},${t - 12 * big} ${tx},${t - 18 * big} Q${hw + 10},${t - 14 * big} ${hw + 4},${t + 46} Q${hw - 4},${t + 10} ${tx + hw * 0.2},${t + 12} Q${tx - hw * 0.4},${t + 6} ${-hw + 2},${t + 46} Z`} fill={c} />
          <path d={`M${-hw * 0.5 + tx},${t - 4} Q${tx + hw * 0.2},${t - 16 * big} ${hw * 0.75 + tx},${t + 2}`} stroke={cs} strokeWidth={3} fill="none" opacity={0.55} strokeLinecap="round" />
          <path d={`M${-hw * 0.2 + tx},${t + 4} Q${tx + hw * 0.4},${t - 8 * big} ${hw * 0.85 + tx},${t + 10}`} stroke={cs} strokeWidth={2.4} fill="none" opacity={0.45} strokeLinecap="round" />
        </g>
      );
    }
    case "scarf": {
      const b = H / 2 + 2; // chin
      return (
        <g>
          <path d={`M${-hw - 8},${b} Q${-hw - 12},${t - 14} 0,${t - 14} Q${hw + 12},${t - 14} ${hw + 8},${b} L${hw - 3},${b - 6} Q${hw - 4},${t + 12} 0,${t + 10} Q${-hw + 4},${t + 12} ${-hw + 3},${b - 6} Z`} fill={c} />
          {front && <path d={`M${-hw + 2},${b - 8} Q0,${b + 14} ${hw - 2},${b - 8} L${hw + 6},${b + 2} Q0,${b + 26} ${-hw - 6},${b + 2} Z`} fill={cs} />}
          {front && <path d={`M-8,${b + 10} L-16,${b + 34} L4,${b + 28} Z M8,${b + 10} L18,${b + 32} L0,${b + 28} Z`} fill={cs} />}
        </g>
      );
    }
    case "ushanka":
      return (
        <g>
          <rect x={-hw - 10} y={t - 22} width={W + 20} height={46} rx={20} fill={c} />
          <rect x={-hw - 12} y={t + 14} width={22} height={50} rx={10} fill={cs} />
          <rect x={hw - 10} y={t + 14} width={22} height={50} rx={10} fill={cs} />
          <rect x={-hw - 6} y={t + 4} width={W + 12} height={18} rx={9} fill={cs} />
        </g>
      );
    case "cap":
      return (
        <g>
          <path d={`M${-hw - 4},${t + 22} Q${-hw},${t - 12} ${tx},${t - 12} Q${hw + 6},${t - 12} ${hw + 4},${t + 22} Z`} fill={c} />
          {front && <path d={`M${-hw * 0.6 + tx},${t + 22} Q${tx + 4},${t + 36} ${hw * 0.9 + tx},${t + 22} Z`} fill={cs} />}
        </g>
      );
    case "helmet":
      return (
        <g>
          <path d={`M${-hw - 10},${t + 40} Q${-hw - 10},${t - 20} 0,${t - 22} Q${hw + 10},${t - 20} ${hw + 10},${t + 40} Z`} fill={c} />
          <rect x={-hw - 14} y={t + 34} width={W + 28} height={12} rx={6} fill={cs} />
        </g>
      );
    case "messy": {
      if (!front) return <path d={`M${-hw - 4},${t + 52} Q${-hw - 8},${t - 12} 0,${t - 12} Q${hw + 8},${t - 12} ${hw + 4},${t + 52} Z`} fill={cs} />;
      const tufts = [-0.8, -0.45, -0.1, 0.25, 0.6, 0.9];
      return (
        <g>
          <path d={`M${-hw - 3},${t + 46} Q${-hw - 6},${t - 8} ${tx},${t - 12} Q${hw + 6},${t - 8} ${hw + 3},${t + 46} Q${hw - 4},${t + 20} ${hw * 0.45 + tx},${t + 22} L${hw * 0.2 + tx},${t + 12} L${tx - 2},${t + 26} L${-hw * 0.3 + tx},${t + 14} L${-hw * 0.6 + tx},${t + 26} Q${-hw + 4},${t + 24} ${-hw - 3},${t + 46} Z`} fill={c} />
          {tufts.map((u, i) => (
            <path key={i} d={`M${u * hw + tx - 12},${t - 4} Q${u * hw + tx + (i % 2 ? 6 : -4) + swing * 0.6},${t - 24 - (i % 3) * 5} ${u * hw + tx + 14},${t - 2} Z`} fill={c} />
          ))}
          <path d={`M${-hw * 0.4 + tx},${t - 2} Q${tx + 6},${t + 6} ${hw * 0.5 + tx},${t}`} stroke={cs} strokeWidth={3} fill="none" opacity={0.6} strokeLinecap="round" />
        </g>
      );
    }
    case "long":
    case "bob": {
      const end = d.hair === "long" ? H / 2 + 74 : H / 2 + 18;
      if (!front)
        return (
          <g fill={cs}>
            <path d={`M${-hw - 14},${H / 2} Q${-hw - 22},${t - 14} 0,${t - 14} Q${hw + 22},${t - 14} ${hw + 14},${H / 2} Z`} />
            {[-1, 1].map((s) => <rect key={s} x={s > 0 ? hw - 14 : -hw - 16} y={0} width={30} height={end} rx={15} />)}
          </g>
        );
      return (
        <g>
          <path d={`M${-hw - 12},${end - 6} Q${-hw - 16},${t - 12} ${tx},${t - 12} Q${hw + 16},${t - 12} ${hw + 12},${end - 6} L${hw - 2},${end - 18} Q${hw + 2},${t + 34} ${hw * 0.2 + tx},${t + 14} Q${-hw * 0.4 + tx},${t + 30} ${-hw + 6},${t + 44} Q${-hw + 2},${end - 30} ${-hw + 2},${end - 18} Z`} fill={c} />
          <path d={`M${-hw * 0.5 + tx},${t} Q${tx + hw * 0.2},${t - 8} ${hw * 0.7 + tx},${t + 8}`} stroke={cs} strokeWidth={3} fill="none" opacity={0.5} strokeLinecap="round" />
          <path d={`M${hw + 4},${t + 40} Q${hw + 10},${end - 40} ${hw + 2},${end - 14}`} stroke={cs} strokeWidth={3} fill="none" opacity={0.45} strokeLinecap="round" />
        </g>
      );
    }
    case "ballcap": {
      if (!front) return <path d={`M${-hw - 4},${t + 40} Q${-hw - 6},${t - 12} 0,${t - 14} Q${hw + 6},${t - 12} ${hw + 4},${t + 40} Z`} fill={cs} />;
      const cap = d.hairShade ?? "#3C6FB4";
      return (
        <g>
          {/* a little hair at the temples */}
          <path d={`M${-hw - 2},${t + 46} Q${-hw - 4},${t + 20} ${-hw + 14},${t + 22} L${-hw + 8},${t + 48} Z`} fill={c} />
          <path d={`M${hw + 2},${t + 46} Q${hw + 4},${t + 20} ${hw - 14},${t + 22} L${hw - 8},${t + 48} Z`} fill={c} />
          <path d={`M${-hw - 4},${t + 26} Q${-hw - 2},${t - 18} ${tx},${t - 18} Q${hw + 2},${t - 18} ${hw + 4},${t + 26} Z`} fill={cap} />
          <path d={`M${-hw * 0.2 + tx},${t - 16} Q${tx},${t + 6} ${hw * 0.2 + tx},${t - 16}`} stroke={shade(cap, -0.2)} strokeWidth={2.4} fill="none" opacity={0.6} />
          <circle cx={tx} cy={t - 18} r={5} fill={shade(cap, -0.15)} />
          <path d={`M${-hw - 6 + tx * 1.4},${t + 26} Q${tx * 1.4},${t + 44} ${hw + 6 + tx * 1.4},${t + 26} Q${tx * 1.4},${t + 32} ${-hw - 6 + tx * 1.4},${t + 26} Z`} fill={shade(cap, -0.22)} />
        </g>
      );
    }
    case "balaclava": {
      // knitted mask with an eye slot (the face draws underneath; only the eyes show)
      const outer = `M${-hw - 4},${H / 2 + 6} L${-hw - 4},${t + 20} Q${-hw - 4},${t - 6} 0,${t - 6} Q${hw + 4},${t - 6} ${hw + 4},${t + 20} L${hw + 4},${H / 2 + 6} Z`;
      const slot = `M-44,-14 Q-44,-27 -30,-27 L30,-27 Q44,-27 44,-14 L44,16 Q44,28 30,28 L-30,28 Q-44,28 -44,16 Z`;
      return front ? (
        <g>
          <path d={outer + " " + slot} fill={c} fillRule="evenodd" />
          <path d={slot} fill="none" stroke={cs} strokeWidth={5} />
          <path d={`M${-hw * 0.6},${t + 6} Q0,${t - 2} ${hw * 0.6},${t + 6}`} stroke={cs} strokeWidth={3} fill="none" opacity={0.6} />
        </g>
      ) : (
        <path d={outer} fill={c} />
      );
    }
  }
  return null;
};

const Headset: React.FC<{ W: number; H: number; turn: number }> = ({ W, H, turn }) => {
  const t = -H / 2;
  const tx = turn * 6;
  return (
    <g>
      <path d={`M${-W / 2 - 8},${4} Q${-W / 2 - 10},${t - 26} ${tx},${t - 26} Q${W / 2 + 10},${t - 26} ${W / 2 + 8},${4}`} stroke="#2A2B33" strokeWidth={11} fill="none" strokeLinecap="round" />
      <path d={`M${-W / 2 + 4},${t - 6} Q${tx},${t - 30} ${W / 2 - 4},${t - 6}`} stroke="#4A4C58" strokeWidth={3} fill="none" opacity={0.6} strokeLinecap="round" />
      {[-1, 1].map((s) => (
        <g key={s}>
          <rect x={s * (W / 2 + 4) - 15 - turn * 4} y={-10} width={30} height={46} rx={13} fill="#2A2B33" />
          <rect x={s * (W / 2 + 4) - 9 - turn * 4} y={-3} width={18} height={32} rx={8} fill="#3E404A" />
        </g>
      ))}
      <path d={`M${-W / 2 - 4 - turn * 4},${30} Q${-W / 2 + 6},${H / 2 - 6} ${-W * 0.12 + tx},${H / 2 - 20}`} stroke="#2A2B33" strokeWidth={4} fill="none" strokeLinecap="round" />
      <circle cx={-W * 0.12 + tx} cy={H / 2 - 20} r={5} fill="#2A2B33" />
    </g>
  );
};

const Face: React.FC<{ d: PillDesign; pose: Pose; W: number; H: number }> = ({ d, pose, W, H }) => {
  const fc = pose.face;
  const turn = pose.turn;
  const tx = turn * 12;
  const ew = d.child ? 33 : 30; // eye half-gap is small: close-set
  const eh = d.child ? 46 : 42;
  const ey = d.child ? 6 : 2;
  const gap = d.child ? 4 : 3;
  const scl = fc.eyeScale;
  const masked = d.hair === "balaclava";
  const blink = Math.max(pose.blink, 0);
  const lid = clamp(Math.max(fc.lidTop, blink) + (d.bags ?? 0) * 0.08);
  const eyes = [-1, 1].map((s) => {
    const cx = s * (ew / 2 + gap) + tx + (turn * s > 0 ? -turn * 3 : 0);
    const sx = (1 - Math.abs(turn) * 0.18 * (s * turn < 0 ? 1 : 0)) * scl;
    const px = cx + pose.lookX * ew * 0.22;
    const py = ey + pose.lookY * eh * 0.18;
    const rx = (ew / 2) * sx;
    const ry = (eh / 2) * scl;
    const lidY = ey - ry + lid * 2 * ry; // flat lid line
    const tilt = fc.lidTilt * s * -1;
    const lbot = ey + ry - fc.lidBot * ry * 1.1;
    const id = `${d.id}-eye${s}`;
    return (
      <g key={s}>
        <defs>
          <clipPath id={id}>
            <ellipse cx={cx} cy={ey} rx={rx} ry={ry} />
          </clipPath>
        </defs>
        <ellipse cx={cx} cy={ey + 1.5} rx={rx + 1} ry={ry + 1} fill={d.skin[2]} opacity={0.35} />
        <ellipse cx={cx} cy={ey} rx={rx} ry={ry} fill={P.sclera} />
        <g clipPath={`url(#${id})`}>
          {fc.happyClose < 0.5 && (
            <>
              <circle cx={px} cy={py + 3} r={7.2 * fc.pupilScale + 1.6} fill={d.iris} />
              <circle cx={px} cy={py + 3} r={4.4 * fc.pupilScale} fill={P.pupil} />
              <circle cx={px + 2.6} cy={py} r={1.9} fill="#FFFFFF" />
            </>
          )}
          {/* flat upper lid (skin), its edge a straight line tilted by mood */}
          <g transform={`rotate(${tilt},${cx},${lidY})`}>
            <rect x={cx - rx - 6} y={ey - ry - 20} width={rx * 2 + 12} height={Math.max(0, lidY - (ey - ry - 20))} fill={masked ? d.hairColor : d.skin[1]} />
            <rect x={cx - rx - 6} y={lidY - 2.2} width={rx * 2 + 12} height={2.2} fill={masked ? d.hairShade ?? d.hairColor : d.skin[2]} opacity={0.8} />
          </g>
          {fc.lidBot > 0.02 && <rect x={cx - rx - 4} y={lbot} width={rx * 2 + 8} height={ry * 2} fill={d.skin[1]} />}
          {fc.happyClose >= 0.5 && <rect x={cx - rx - 4} y={ey - ry - 4} width={rx * 2 + 8} height={ry * 2 + 8} fill={d.skin[1]} />}
        </g>
        {fc.happyClose >= 0.5 && <path d={`M${cx - rx * 0.7},${ey + 4} Q${cx},${ey - 10} ${cx + rx * 0.7},${ey + 4}`} stroke={P.ink} strokeWidth={4} fill="none" strokeLinecap="round" />}
        {(d.bags ?? 0) > 0 && !masked && <path d={`M${cx - rx * 0.75},${ey + ry + 3} Q${cx},${ey + ry + 9 + (d.bags ?? 0) * 4} ${cx + rx * 0.75},${ey + ry + 3}`} stroke={d.skin[2]} strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.55 * (d.bags ?? 0)} />}
        {/* floating brow: separated from the eye, lifts away for emphasis */}
        {(() => {
          const by = ey - ry - 16 - fc.browY * 12 - (s * fc.browAsym * 6);
          const rot = fc.browRot * s * -1;
          const bw = rx * 1.9;
          const th = 8.5 * (d.browThick ?? 1);
          return <rect x={cx - bw / 2} y={by - th / 2} width={bw} height={th} rx={th / 2} fill={d.brow} transform={`rotate(${rot},${cx},${by})`} />;
        })()}
      </g>
    );
  });
  // minimal mouth: a line, a small arc, a tight press; an "o" only for shock
  const my = H / 2 - (d.child ? 26 : 30) - (d.jowls ?? 0) * 2;
  const mw = 15 * fc.mouthW;
  const curve = fc.mouthCurve * 7;
  const asym = fc.mouthAsym * 4;
  const open = fc.mouthOpen > 0.45;
  return (
    <g>
      {/* ears */}
      {!masked && [-1, 1].map((s) => (
        <g key={s}>
          <ellipse cx={s * (W / 2 + 2) - turn * 4} cy={ey + 8} rx={9 * (d.ears ?? 1)} ry={15 * (d.ears ?? 1)} fill={d.skin[2]} />
          <ellipse cx={s * (W / 2 + 1) - turn * 4} cy={ey + 8} rx={6.5 * (d.ears ?? 1)} ry={11 * (d.ears ?? 1)} fill={d.skin[1]} />
          {d.earrings && <circle cx={s * (W / 2 + 3) - turn * 4} cy={ey + 30} r={9} fill="none" stroke={d.earrings} strokeWidth={3} />}
        </g>
      ))}
      {eyes}
      {!masked && (
        <>
          {/* nose: a soft tonal shape, no outline */}
          <ellipse cx={tx * 1.3} cy={ey + eh / 2 + 6} rx={7} ry={5} fill={d.skin[2]} opacity={0.55} />
          {d.moustache && <path d={`M${tx - 20},${my - 4} Q${tx},${my - 16} ${tx + 20},${my - 4} Q${tx},${my - 8} ${tx - 20},${my - 4} Z`} fill={d.moustache} />}
          {d.stubble && <ellipse cx={tx} cy={my + 10} rx={W * 0.36} ry={18} fill={d.hairShade ?? "#5a5046"} opacity={0.16} />}
          {d.beard && (
            <g>
              <path d={`M${-W / 2 + 1},${ey + 16} Q${-W / 2 + 2},${H / 2 + 8} ${tx},${H / 2 + 12} Q${W / 2 - 2},${H / 2 + 8} ${W / 2 - 1},${ey + 16} Q${W / 2 - 8},${my - 8} ${W * 0.22 + tx},${my - 10} Q${tx},${my - 18} ${-W * 0.22 + tx},${my - 10} Q${-W / 2 + 8},${my - 8} ${-W / 2 + 1},${ey + 16} Z`} fill={d.beard} />
              <path d={`M${tx - 18},${my - 7} Q${tx},${my - 15} ${tx + 18},${my - 7}`} stroke={shade(d.beard, -0.15)} strokeWidth={6} fill="none" strokeLinecap="round" />
              <path d={`M${-W * 0.3 + tx},${H / 2 - 4} Q${tx},${H / 2 + 6} ${W * 0.3 + tx},${H / 2 - 4}`} stroke={shade(d.beard, 0.12)} strokeWidth={2.4} fill="none" opacity={0.5} strokeLinecap="round" />
            </g>
          )}
          {(d.jowls ?? 0) > 0 && [-1, 1].map((s) => <path key={s} d={`M${s * W * 0.33 + tx},${my - 6} Q${s * W * 0.36 + tx},${my + 12} ${s * W * 0.22 + tx},${my + 18}`} stroke={d.skin[2]} strokeWidth={3} fill="none" opacity={0.45 * (d.jowls ?? 0)} strokeLinecap="round" />)}
          {open ? (
            <ellipse cx={tx} cy={my + 2} rx={mw * 0.42} ry={8 * fc.mouthOpen + 3} fill={P.mouth} />
          ) : (
            <path d={`M${tx - mw},${my - asym} Q${tx},${my + curve} ${tx + mw},${my + asym}`} stroke={d.beard ? "#E7B3A0" : P.mouth} strokeWidth={4.2} fill="none" strokeLinecap="round" />
          )}
        </>
      )}
      {d.glasses && (
        <g opacity={0.9}>
          {[-1, 1].map((s) => (
            <ellipse key={s} cx={s * (ew / 2 + gap) + tx} cy={ey} rx={ew / 2 + 6} ry={eh / 2 + 3} fill="#FFFFFF" fillOpacity={0.12} stroke={P.glasses} strokeWidth={2.6} />
          ))}
          <path d={`M${tx - 4},${ey - 6} L${tx + 4},${ey - 6}`} stroke={P.glasses} strokeWidth={2.6} />
        </g>
      )}
    </g>
  );
};

// ---------------------------------------------------------------- body
const Torso: React.FC<{ d: PillDesign; g: Geo; back: boolean }> = ({ d, g, back }) => {
  const W = g.bodyW;
  const top = g.hipY - g.bodyH;
  const cs = d.clothShade ?? shade(d.cloth, -0.18);
  const rx = W * 0.42;
  const shirt = d.shirt ?? "#EFEBE3";
  const id = `${d.id}-tor`;
  return (
    <g>
      <defs>
        <linearGradient id={id} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor={shade(d.cloth, 0.06)} />
          <stop offset="0.6" stopColor={d.cloth} />
          <stop offset="1" stopColor={cs} />
        </linearGradient>
      </defs>
      <rect x={-W / 2} y={top} width={W} height={g.bodyH + 8} rx={rx} fill={`url(#${id})`} />
      {!back && (() => {
        switch (d.outfit) {
          case "suit":
          case "coat": {
            const v = g.bodyH * 0.42;
            return (
              <g>
                <path d={`M${-W * 0.2},${top + 4} L0,${top + v} L${W * 0.2},${top + 4} Z`} fill={shirt} />
                {d.tie && <path d={`M-5,${top + 10} L5,${top + 10} L8,${top + v - 6} L0,${top + v + 4} L-8,${top + v - 6} Z`} fill={d.tie} />}
                <path d={`M${-W * 0.22},${top + 2} L${-W * 0.03},${top + v} L${-W * 0.3},${top + v * 0.55} Z`} fill={cs} />
                <path d={`M${W * 0.22},${top + 2} L${W * 0.03},${top + v} L${W * 0.3},${top + v * 0.55} Z`} fill={shade(d.cloth, 0.05)} />
                <circle cx={0} cy={top + v + 18} r={3.6} fill={cs} />
                <circle cx={0} cy={top + v + 40} r={3.6} fill={cs} />
                {d.outfit === "coat" && <rect x={-W / 2 + 6} y={g.hipY - 18} width={W - 12} height={10} rx={5} fill={cs} />}
              </g>
            );
          }
          case "gi":
            return (
              <g>
                <path d={`M${-W * 0.2},${top + 2} L${W * 0.08},${top + g.bodyH * 0.6} L${W * 0.2},${top + 4} Z`} fill={cs} />
                <rect x={-W / 2 + 4} y={g.hipY - 34} width={W - 8} height={13} rx={5} fill={d.belt ?? "#3D5A80"} />
              </g>
            );
          case "school":
            return (
              <g>
                {[0, 1, 2].map((i) => <circle key={i} cx={0} cy={top + 30 + i * 24} r={3.4} fill={cs} />)}
                {d.neckerchief && <path d={`M${-W * 0.26},${top + 4} L0,${top + 34} L${W * 0.26},${top + 4} L${W * 0.06},${top + 18} L${W * 0.14},${top + 48} L0,${top + 30} L${-W * 0.14},${top + 48} L${-W * 0.06},${top + 18} Z`} fill={d.neckerchief} />}
              </g>
            );
          case "worker":
            return (
              <g>
                <rect x={-W * 0.3} y={top + 30} width={W * 0.24} height={20} rx={4} fill={cs} />
                <path d={`M${-W * 0.16},${top + 2} L0,${top + 26} L${W * 0.16},${top + 2} Z`} fill={shirt} />
              </g>
            );
          case "uniform":
            return (
              <g>
                <path d={`M${-W * 0.18},${top + 2} L0,${top + 30} L${W * 0.18},${top + 2} Z`} fill={shirt} />
                <rect x={-W / 2 + 4} y={g.hipY - 36} width={W - 8} height={10} rx={4} fill={cs} />
                {[-1, 1].map((s) => <rect key={s} x={s * W * 0.22 - 12} y={top + 50} width={24} height={16} rx={3} fill={cs} />)}
              </g>
            );
          case "tunic":
            return (
              <g>
                {[0, 1, 2, 3].map((i) => <circle key={i} cx={0} cy={top + 20 + i * 26} r={3.6} fill={P.brass} />)}
                <rect x={-W * 0.2} y={top} width={W * 0.4} height={12} rx={5} fill={cs} />
              </g>
            );
          case "polo":
            return <rect x={-W * 0.22} y={top - 6} width={W * 0.44} height={20} rx={10} fill={cs} />;
          case "vest":
            return (
              <g>
                <rect x={-W / 2 + 10} y={top + 18} width={W - 20} height={g.bodyH * 0.6} rx={16} fill={d.belt ?? "#8A7A5A"} />
                {[-1, 1].map((s) => <rect key={s} x={s * W * 0.18 - 14} y={top + 50} width={28} height={24} rx={4} fill={shade(d.belt ?? "#8A7A5A", -0.15)} />)}
              </g>
            );
          case "dress":
            return <path d={`M${-W / 2 + 2},${g.hipY - 10} L${-W / 2 - 10},${g.hipY + 24} L${W / 2 + 10},${g.hipY + 24} L${W / 2 - 2},${g.hipY - 10} Z`} fill={d.cloth} />;
          case "prison":
            return [0, 1, 2].map((i) => <rect key={i} x={-W / 2 + 6} y={top + 28 + i * 34} width={W - 12} height={6} rx={3} fill={cs} opacity={0.6} />);
          case "hoodie":
            return (
              <g>
                {/* the hood rolled behind the neck, drawstrings, kangaroo pocket, ribbed hem */}
                <path d={`M${-W * 0.34},${top + 4} Q0,${top + 46} ${W * 0.34},${top + 4} Q${W * 0.3},${top - 10} 0,${top - 8} Q${-W * 0.3},${top - 10} ${-W * 0.34},${top + 4} Z`} fill={cs} />
                <path d={`M${-W * 0.24},${top + 6} Q0,${top + 30} ${W * 0.24},${top + 6}`} stroke={shade(d.cloth, 0.08)} strokeWidth={4} fill="none" opacity={0.7} />
                {[-1, 1].map((s) => <path key={s} d={`M${s * 12},${top + 22} Q${s * 15},${top + 52} ${s * 11},${top + 74}`} stroke={d.shirt ?? "#F1EEE8"} strokeWidth={4} fill="none" strokeLinecap="round" />)}
                {[-1, 1].map((s) => <circle key={s} cx={s * 11} cy={top + 76} r={3.6} fill={d.shirt ?? "#F1EEE8"} />)}
                <path d={`M${-W * 0.3},${g.hipY - 20} L${-W * 0.22},${g.hipY - 62} L${W * 0.22},${g.hipY - 62} L${W * 0.3},${g.hipY - 20} Z`} fill={cs} opacity={0.75} />
                <path d={`M${-W * 0.22},${g.hipY - 62} L${W * 0.22},${g.hipY - 62}`} stroke={shade(d.cloth, 0.1)} strokeWidth={3} opacity={0.6} />
                <rect x={-W / 2 + 6} y={g.hipY - 14} width={W - 12} height={14} rx={6} fill={cs} />
              </g>
            );
          case "jersey":
            return (
              <g>
                <path d={`M${-W * 0.16},${top + 2} L0,${top + 30} L${W * 0.16},${top + 2}`} stroke={d.shirt ?? "#F1EEE8"} strokeWidth={7} fill="none" strokeLinejoin="round" />
                <rect x={-4} y={top + 30} width={8} height={g.bodyH * 0.6} rx={3} fill={cs} opacity={0.6} />
                {[0, 1, 2].map((i) => <circle key={i} cx={0} cy={top + 46 + i * 24} r={3.2} fill={d.shirt ?? "#F1EEE8"} />)}
                {d.number && (
                  <text x={W * 0.22} y={top + 78} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={34} fill={d.shirt ?? "#F1EEE8"}>
                    {d.number}
                  </text>
                )}
                <rect x={-W / 2 + 4} y={g.hipY - 18} width={W - 8} height={8} rx={4} fill={d.belt ?? cs} />
              </g>
            );
          case "cardigan": {
            const v = g.bodyH * 0.46;
            return (
              <g>
                <path d={`M${-W * 0.2},${top + 2} L0,${top + v} L${W * 0.2},${top + 2} Z`} fill={shirt} />
                <path d={`M${-W * 0.2},${top + 2} L0,${top + v} L0,${g.hipY}`} stroke={cs} strokeWidth={5} fill="none" />
                {[0, 1, 2].map((i) => <circle key={i} cx={-7} cy={top + v + 16 + i * 22} r={3.4} fill={shade(d.cloth, 0.2)} />)}
                {[-1, 1].map((s) => <rect key={s} x={s * W * 0.24 - 16} y={g.hipY - 56} width={32} height={26} rx={6} fill={cs} opacity={0.7} />)}
              </g>
            );
          }
          case "jacket":
            return (
              <g>
                {/* open jacket over a round-neck tee */}
                <rect x={-W * 0.17} y={top + 2} width={W * 0.34} height={g.bodyH + 4} fill={shirt} />
                <path d={`M${-W * 0.14},${top + 4} Q0,${top + 20} ${W * 0.14},${top + 4}`} stroke={shade(shirt, -0.2)} strokeWidth={4} fill="none" />
                <path d={`M${-W * 0.2},${top + 2} L${-W * 0.12},${top + g.bodyH * 0.38} L${-W * 0.3},${top + g.bodyH * 0.26} Z`} fill={cs} />
                <path d={`M${W * 0.2},${top + 2} L${W * 0.12},${top + g.bodyH * 0.38} L${W * 0.3},${top + g.bodyH * 0.26} Z`} fill={shade(d.cloth, 0.06)} />
                <path d={`M${-W * 0.17},${top + 4} L${-W * 0.17},${g.hipY}`} stroke={cs} strokeWidth={4} />
                <path d={`M${W * 0.17},${top + 4} L${W * 0.17},${g.hipY}`} stroke={cs} strokeWidth={4} />
              </g>
            );
          default:
            return null;
        }
      })()}
    </g>
  );
};

export const PillCharacter: React.FC<{
  d: PillDesign;
  act: Act;
  f: number;
  x: number;
  y: number;
  scale: number;
  facing?: 1 | -1;
  /** back view: no face */
  back?: boolean;
  rightProp?: React.ReactNode;
  /** walking: phase (cycles) and amount 0..1 */
  walk?: { phase: number; amt: number };
  shadow?: boolean;
  /** hold the right arm still while walking (P6+) */
  gunslinger?: boolean;
  /** extra colour wash over the whole figure (rim/key light), e.g. ["#ff7a3a", 0.18] */
  tint?: [string, number];
  opacity?: number;
  /** draw both arms behind the torso (hands behind the back) */
  armsBack?: boolean;
  /** seated 0..1: thighs come toward the camera, shins hang; (x, y) stays the feet */
  sit?: number;
  /** knee bounce while seated (0..1) */
  fidget?: number;
}> = ({ d, act, f, x, y, scale, facing = 1, back = false, rightProp, walk, shadow = true, gunslinger = false, tint, opacity = 1, armsBack = false, sit = 0, fidget = 0 }) => {
  const g = geo(d);
  const pose0 = resolvePose(f, asDesign(d), act);
  const wa = walk?.amt ?? 0;
  const wph = (walk?.phase ?? 0) * Math.PI * 2;
  const pose: Pose = wa
    ? {
        ...pose0,
        armL: { ...pose0.armL, sh: pose0.armL.sh + wa * 18 * Math.sin(wph) },
        armR: { ...pose0.armR, sh: pose0.armR.sh - wa * (gunslinger ? 3 : 18) * Math.sin(wph) },
      }
    : pose0;
  const bob = wa * 5 * Math.abs(Math.sin(wph));
  const breath = 1 + 0.012 * pose.breathe;
  const legSw = wa * 22 * Math.sin(wph);
  const W = g.headW;
  const H = g.headH;
  const pants = d.pants;
  const ps = shade(pants, -0.18);
  const leg = (s: 1 | -1) => {
    const sw = s * legSw;
    const lx = s * g.bodyW * 0.2;
    const lift = Math.max(0, -Math.sin(wph) * s) * wa * 8;
    return (
      <g key={s} transform={`rotate(${sw},${lx},${g.hipY})`}>
        <rect x={lx - 15} y={g.hipY - 6} width={30} height={g.legH} rx={13} fill={s < 0 ? ps : pants} />
        <ellipse cx={lx + 7} cy={-8 - lift} rx={23} ry={11} fill={d.shoes} />
        <ellipse cx={lx + 10} cy={-12 - lift} rx={10} ry={3.5} fill="#FFFFFF" opacity={0.15} />
      </g>
    );
  };
  const limp = d.limp ? 3 * Math.sin(f / 40) : 0;
  const tintId = tint ? `${d.id}-tint-${Math.round(x)}` : undefined;
  return (
    <g filter={tint ? `url(#${tintId})` : undefined} opacity={opacity}>
      {tint && (
        <defs>
          <filter id={tintId} x="-20%" y="-20%" width="140%" height="140%" colorInterpolationFilters="sRGB">
            <feFlood floodColor={tint[0]} floodOpacity={tint[1]} result="c" />
            <feComposite in="c" in2="SourceAlpha" operator="in" result="ct" />
            <feMerge>
              <feMergeNode in="SourceGraphic" />
              <feMergeNode in="ct" />
            </feMerge>
          </filter>
        </defs>
      )}
          <g transform={`translate(${x},${y}) scale(${scale * facing},${scale})`}>
      {shadow && <ellipse cx={0} cy={0} rx={g.bodyW * 0.62} ry={12} fill={P.contact} opacity={0.32} />}
      <g transform={`translate(0,${-bob - pose.bounce}) rotate(${limp})`}>
        {d.cane && <rect x={g.bodyW * 0.55} y={g.hipY - 70} width={8} height={70 + g.legH - 6} rx={4} fill={P.woodDark} />}
        {sit > 0 ? (
          <g>
            {[-1, 1].map((sd) => {
              const lx = sd * g.bodyW * 0.22;
              const kb = fidget * 6 * Math.max(0, Math.sin(f / 4 + (sd > 0 ? 0 : 1.6)));
              const top = g.hipY + g.legH * 0.55 * sit;
              return (
                <g key={sd}>
                  <rect x={lx - 15} y={top - kb} width={30} height={-top + kb} rx={13} fill={sd < 0 ? shade(pants, -0.18) : pants} />
                  <ellipse cx={lx + 7} cy={-8 - kb * 0.3} rx={23} ry={11} fill={d.shoes} />
                  <ellipse cx={lx} cy={top - 6 - kb} rx={27} ry={22} fill={shade(pants, 0.06)} />
                </g>
              );
            })}
          </g>
        ) : (
          <>
            {leg(-1)}
            {leg(1)}
          </>
        )}
        <g transform={`translate(0,${g.legH * 0.55 * sit}) translate(${pose.hipX},0) rotate(${pose.bodyLean},0,${g.hipY}) translate(0,${g.hipY}) scale(1,${breath}) translate(0,${-g.hipY})`}>
          {(back || armsBack) && <Arm side={-1} arm={pose.armL} d={d} g={g} />}
          {(back || armsBack) && <Arm side={1} arm={pose.armR} d={d} g={g} prop={rightProp} />}
          <Torso d={d} g={g} back={back} />
          {/* neck */}
          <rect x={-15} y={g.neckY - 12} width={30} height={22} rx={8} fill={d.skin[2]} />
          {d.headset === "neck" && !back && (
            <g>
              <path d={`M-40,${g.neckY + 4} Q0,${g.neckY + 34} 40,${g.neckY + 4}`} stroke="#2A2B33" strokeWidth={7} fill="none" strokeLinecap="round" />
              {[-1, 1].map((s) => <ellipse key={s} cx={s * 40} cy={g.neckY + 6} rx={16} ry={20} fill="#2A2B33" />)}
              {[-1, 1].map((s) => <ellipse key={s} cx={s * 40} cy={g.neckY + 6} rx={9} ry={13} fill="#3E404A" />)}
            </g>
          )}
          <g data-head="1" transform={`translate(${pose.headX},${g.headCY + pose.headY}) rotate(${pose.headTilt},0,${H / 2})`}>
            <Hairdo d={d} W={W} H={H} front={false} turn={pose.turn} swing={pose.hairSwing} />
            <rect x={-W / 2} y={-H / 2} width={W} height={H} rx={W * 0.44} fill={back ? d.skin[2] : d.skin[1]} />
            {!back && <rect x={-W / 2 + 6} y={-H / 2 + 6} width={W * 0.5} height={H * 0.62} rx={W * 0.3} fill={d.skin[0]} opacity={0.5} />}
            {!back && (d.jowls ?? 0) > 0 && <rect x={-W / 2 - 2} y={0} width={W + 4} height={H / 2 + 2} rx={W * 0.4} fill={d.skin[1]} />}
            {!back && <Face d={d} pose={pose} W={W} H={H} />}
            <Hairdo d={d} W={W} H={H} front={!back} turn={pose.turn} swing={pose.hairSwing} />
            {d.headset === "on" && <Headset W={W} H={H} turn={pose.turn} />}
            {back && <rect x={-W / 2 + 6} y={-H / 2 + 10} width={W - 12} height={H * 0.6} rx={W * 0.36} fill={d.hairShade ?? d.hairColor} opacity={d.hair === "bald" ? 0 : 0.85} />}
          </g>
          {!back && !armsBack && <Arm side={-1} arm={pose.armL} d={d} g={g} />}
          {!back && !armsBack && <Arm side={1} arm={pose.armR} d={d} g={g} prop={rightProp} />}
        </g>
      </g>
    </g>
    </g>
  );
};

/** Walk helper: x position and walk cycle between frames t0..t1. */
export const stroll = (f: number, t0: number, t1: number, x0: number, x1: number, stride = 120) => {
  const t = clamp((f - t0) / (t1 - t0));
  const e = t * t * (3 - 2 * t);
  const x = lerp(x0, x1, e);
  const amt = clamp(Math.min((f - t0) / 14, (t1 - f) / 14));
  return { x, walk: { phase: Math.abs(x - x0) / stride, amt }, facing: (x1 >= x0 ? 1 : -1) as 1 | -1 };
};

/** A tiny always-on idle for crowd extras that have no Act. */
export const crowdAct = (seed: number, expr: Act["expr"] = [[0, "neutral"]]): Act => ({ seed, expr, look: [[0, noise1(seed, 3) * 0.5, 0]] });
