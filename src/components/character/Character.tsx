// Parametric "soft-diorama" character rig (DESIGN_BIBLE §4).
// Outline-free shapes, soft radial volume, giant eye-whites (always separate, never overlapping), mitten hands.
// Units: 1 head height = 100. Origin = ground point between the feet.
import React from "react";
import { C } from "../../style/tokens";
import { clamp, deg, shade } from "../../lib/anim";
import { resolvePose } from "./acting";
import { Act, ArmPose, CharacterDesign, Face, HandShape, Pose } from "./types";

type Props = {
  design: CharacterDesign;
  act: Act;
  f: number;
  x: number;
  y: number;
  scale: number;
  facing?: 1 | -1;
  /** element hanging from / held in the right hand: upright coords, origin = palm centre */
  rightProp?: React.ReactNode;
  shadow?: boolean;
  /** soft cast shadow on the back wall (interiors): offset in head units, away from the key light */
  wallShadow?: { dx: number; dy: number; opacity?: number };
  poseOverride?: (p: Pose) => Pose;
  /** walk cycle: phase in strides (grows with distance travelled), amt 0..1 (blend in/out) */
  walk?: { phase: number; amt: number };
  /** false = no legs/shadow (seated behind a table or counter) */
  legs?: boolean;
};

const GEO = {
  adult: { headCY: -252, sy: -198, hy: -96, legTop: -104, tw: 40, bw: 47, up: 46, fo: 42, armW: 17, legW: 25, legX: 15 },
  child: { headCY: -196, sy: -146, hy: -70, legTop: -78, tw: 33, bw: 38, up: 37, fo: 34, armW: 15, legW: 20, legX: 12 },
};

const IRIS = {
  blue: [C.irisBlue, C.irisBlueRing],
  brown: [C.irisBrown, C.irisBrownRing],
  green: [C.irisGreen, C.irisGreenRing],
} as const;

const HEAD_PATH = "M0,-52 C30,-52 44,-37 45,-8 C46,24 35,52 0,52 C-35,52 -46,24 -45,-8 C-44,-37 -30,-52 0,-52Z";

export const Character: React.FC<Props> = ({ design: d, act, f, x, y, scale, facing = 1, rightProp, shadow = true, wallShadow, poseOverride, walk, legs = true }) => {
  let pose = resolvePose(f, d, act);
  if (poseOverride) pose = poseOverride(pose);
  const g = GEO[d.kind];
  const uid = `${d.id}-${act.seed}`;
  const vol = `url(#${uid}-vol)`;
  const [skL, skM, skS, skC] = d.skin;
  const build = d.build ?? 1;
  const tw = g.tw * build;
  const bw = g.bw * build;
  const breath = 1 + pose.breathe * 0.012;
  const waistY = g.sy + (g.hy - g.sy) * 0.62;
  // walk cycle: legs swing in opposition, the body bobs twice per stride, arms counter-swing
  const wa = walk ? clamp(walk.amt) : 0;
  const wph = walk ? walk.phase * Math.PI * 2 : 0;
  const bob = wa * 5 * Math.abs(Math.sin(wph));
  if (wa > 0) {
    pose = {
      ...pose,
      armL: { ...pose.armL, sh: pose.armL.sh + wa * 16 * Math.sin(wph) },
      armR: { ...pose.armR, sh: pose.armR.sh - wa * 16 * Math.sin(wph) },
      bodyLean: pose.bodyLean + wa * 3,
      headY: pose.headY + wa * 1.5 * Math.sin(wph * 2),
    };
  }

  return (
    <g transform={`translate(${x},${y - pose.bounce * scale - bob * scale}) scale(${scale * facing},${scale})`}>
      <defs>
        <radialGradient id={`${uid}-vol`} cx="0.34" cy="0.28" r="0.9">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.22" />
          <stop offset="0.45" stopColor="#FFFFFF" stopOpacity="0.0" />
          <stop offset="0.8" stopColor="#000000" stopOpacity="0.06" />
          <stop offset="1" stopColor="#000000" stopOpacity="0.16" />
        </radialGradient>
        <radialGradient id={`${uid}-volc`} cx="0.36" cy="0.2" r="0.95">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.10" />
          <stop offset="0.5" stopColor="#FFFFFF" stopOpacity="0.0" />
          <stop offset="1" stopColor="#000000" stopOpacity="0.16" />
        </radialGradient>
        <linearGradient id={`${uid}-scl`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={C.scleraShade} />
          <stop offset="0.38" stopColor={C.sclera} />
        </linearGradient>
        <filter id={`${uid}-wblur`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="9" />
        </filter>
        <filter id={`${uid}-blur`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
      </defs>

      {wallShadow && (
        <g transform={`translate(${wallShadow.dx},${wallShadow.dy})`} opacity={wallShadow.opacity ?? 0.16} filter={`url(#${uid}-wblur)`}>
          <ellipse cx={pose.headX + pose.hipX} cy={g.headCY + pose.headY} rx={50} ry={56} fill="#2A1A10" />
          <rect x={-g.bw + pose.hipX} y={g.sy - 4} width={g.bw * 2} height={g.hy - g.sy + 30} rx={22} fill="#2A1A10" />
        </g>
      )}
      {shadow && legs && (
        <ellipse cx={pose.hipX * 0.3} cy={2} rx={62 * build * (1 - pose.bounce / 60)} ry={10} fill="#000" opacity={0.28 - pose.bounce / 120} filter={`url(#${uid}-blur)`} />
      )}

      {/* legs: feet planted (or striding), hips shift */}
      {legs && [-1, 1].map((s) => {
        const sw = wa * Math.sin(wph + (s > 0 ? 0 : Math.PI));
        const fx = sw * 22;
        const lift = wa * Math.max(0, -Math.cos(wph + (s > 0 ? 0 : Math.PI))) * 10;
        return (
          <g key={s}>
            <line x1={s * g.legX + pose.hipX} y1={g.legTop + bob} x2={s * (g.legX + 1) + fx} y2={-12 - lift} stroke={d.pants} strokeWidth={g.legW} />
            {d.socks && (
              <line x1={s * (g.legX + 0.6) + pose.hipX * 0.35 + fx * 0.7} y1={-40 - lift} x2={s * (g.legX + 1) + fx} y2={-10 - lift} stroke={d.socks} strokeWidth={g.legW - 1} />
            )}
            <ellipse cx={s * (g.legX + 4) + fx + 4 * wa} cy={-7 - lift} rx={15} ry={8.5} fill={d.shoes} />
            <ellipse cx={s * (g.legX + 4) - 3 + fx + 4 * wa} cy={-11 - lift} rx={7} ry={2.4} fill="#FFFFFF" opacity={0.12} />
          </g>
        );
      })}

      {/* body group: hips shift + lean + breathing */}
      <g transform={`translate(${pose.hipX},0) rotate(${pose.bodyLean},0,${g.hy}) translate(0,${g.hy}) scale(1,${breath}) translate(0,${-g.hy})`}>
        {/* neck */}
        <rect x={-8} y={g.headCY + 36} width={16} height={g.sy - g.headCY - 30} fill={skS} />
        <Torso d={d} g={g} tw={tw} bw={bw} waistY={waistY} vol={`url(#${uid}-volc)`} uid={uid} />

        {/* head */}
        <g data-head="1" transform={`translate(${pose.headX},${g.headCY + pose.headY}) rotate(${pose.headTilt},0,48)`}>
          <HairBack d={d} pose={pose} />
          <Ears d={d} turn={pose.turn} />
          <path d={HEAD_PATH} fill={skM} />
          <path d={HEAD_PATH} fill={vol} />
          <ellipse cx={-6} cy={-36} rx={30} ry={12} fill="#FFFFFF" opacity={0.07} />
          {d.beard && <Beard d={d} turn={pose.turn} />}
          <FaceFeatures d={d} pose={pose} uid={uid} />
          <HairFront d={d} pose={pose} vol={vol} />
          {d.hat && <Hat d={d} turn={pose.turn} />}
          {d.glasses && <Glasses turn={pose.turn} es={(d.eyeSize ?? 1) * pose.face.eyeScale} st={typeof d.glasses === "object" ? d.glasses : undefined} />}
        </g>

        {/* arms in front */}
        <Arm side={-1} arm={pose.armL} d={d} g={g} tw={tw} vol={vol} />
        <Arm side={1} arm={pose.armR} d={d} g={g} tw={tw} vol={vol} prop={rightProp} />
      </g>
    </g>
  );
};

// ---------------------------------------------------------------- torso & costume
const Torso: React.FC<{ d: CharacterDesign; g: (typeof GEO)["adult"]; tw: number; bw: number; waistY: number; vol: string; uid: string }> = ({ d, g, tw, bw, waistY, vol, uid }) => {
  const { sy, hy } = g;
  const body = `M${-tw},${sy + 12} Q${-tw},${sy} ${-tw + 13},${sy} L${tw - 13},${sy} Q${tw},${sy} ${tw},${sy + 12} L${bw},${hy - 5} Q${bw},${hy} ${bw - 6},${hy} L${-bw + 6},${hy} Q${-bw},${hy} ${-bw},${hy - 5} Z`;
  const oc = d.overlayColor ?? d.shirt;
  const os = d.overlayShade ?? d.shirtShade;
  const skirtBot = g.legTop + (d.kind === "adult" ? 52 : 40);
  return (
    <g>
      {d.overlay === "dress" && (
        <path d={`M${-bw + 2},${waistY} L${-bw - 14},${skirtBot - 4} Q0,${skirtBot + 6} ${bw + 14},${skirtBot - 4} L${bw - 2},${waistY} Z`} fill={oc} />
      )}
      {d.overlay === "coat" && (
        <path d={`M${-bw},${waistY - 10} L${-bw - 8},${skirtBot} L${bw + 8},${skirtBot} L${bw},${waistY - 10} Z`} fill={os} />
      )}
      {d.overlay === "leather" && (
        <path d={`M${-bw - 1},${waistY - 6} L${-bw - 4},${hy + 9} L${bw + 4},${hy + 9} L${bw + 1},${waistY - 6} Z`} fill={oc} />
      )}
      <path d={body} fill={d.overlay === "dress" || d.overlay === "suit" || d.overlay === "sweater" || d.overlay === "leather" ? oc : d.shirt} />
      {d.overlay === "leather" && <LeatherFront g={g} tw={tw} bw={bw} oc={oc} os={os} tee={d.shirt} teeS={d.shirtShade} uid={uid} />}
      {d.overlay === "suit" && (
        <g>
          {/* shirt V + tie */}
          <path d={`M-15,${sy} L15,${sy} L0,${sy + 54} Z`} fill={d.shirt} />
          {d.tie && (
            <g>
              <path d={`M-4.5,${sy + 5} L4.5,${sy + 5} L3,${sy + 12} L-3,${sy + 12} Z`} fill={shade(d.tie, -0.15)} />
              <path d={`M-3,${sy + 12} L3,${sy + 12} L6.5,${sy + 44} L0,${sy + 52} L-6.5,${sy + 44} Z`} fill={d.tie} />
              <path d={`M-1,${sy + 16} L1.5,${sy + 16} L3,${sy + 40} L0.5,${sy + 44} Z`} fill="#FFFFFF" opacity={0.12} />
            </g>
          )}
          {/* lapels */}
          {[-1, 1].map((k) => (
            <path key={k} transform={`scale(${k},1)`} d={`M-15,${sy - 1} L-24,${sy + 2} L-17,${sy + 18} L-21,${sy + 24} L0,${sy + 56} L-2,${sy + 56} Z`} fill={os} />
          ))}
          <path d={`M-30,${sy + 26} L-22,${sy + 26}`} stroke={d.accent ?? C.label} strokeWidth={3} strokeLinecap="round" />
          {[0, 1].map((i) => <circle key={i} cx={2.5} cy={sy + 64 + i * 13} r={2.3} fill={shade(oc, -0.35)} />)}
          <path d={`M0,${sy + 56} L0,${hy - 2}`} stroke={shade(oc, -0.22)} strokeWidth={1.6} />
        </g>
      )}
      {d.overlay === "sweater" && (
        <g>
          <path d={`M-12,${sy - 1} Q0,${sy + 12} 12,${sy - 1}`} fill={d.shirt} stroke={os} strokeWidth={3} />
          {[0, 1, 2, 3].map((i) => (
            <path key={i} d={`M${-bw + 4},${sy + 30 + i * 18} L${bw - 4},${sy + 30 + i * 18}`} stroke={os} strokeWidth={2} opacity={0.35} />
          ))}
          <rect x={-bw + 1} y={hy - 9} width={bw * 2 - 2} height={8} rx={3} fill={os} />
        </g>
      )}
      {d.overlay === "dress" && (
        <path d={`M${-bw + 2},${waistY} L${-bw - 14},${skirtBot - 4} Q0,${skirtBot + 6} ${bw + 14},${skirtBot - 4} L${bw - 2},${waistY} Z`} fill={vol} />
      )}
      {d.overlay === "vest" &&
        [-1, 1].map((s) => (
          <path key={s} transform={`scale(${s},1)`} d={`M${-tw + 1},${sy + 6} Q${-tw + 10},${sy + 1} ${-12},${sy + 4} L${-7},${sy + 34} L${-6},${hy} L${-bw + 6},${hy} Q${-bw},${hy} ${-bw},${hy - 5} L${-tw},${sy + 12} Z`} fill={oc} />
        ))}
      {d.overlay === "apron" && (
        <g>
          <path d={`M${-tw * 0.55},${sy + 20} L${tw * 0.55},${sy + 20} L${tw * 0.62},${waistY} L${bw + 4},${hy + 26} Q0,${hy + 32} ${-bw - 4},${hy + 26} L${-tw * 0.62},${waistY} Z`} fill={oc} />
          <path d={`M${-tw * 0.5},${sy + 22} L${-tw * 0.82},${sy + 4} M${tw * 0.5},${sy + 22} L${tw * 0.82},${sy + 4}`} stroke={os} strokeWidth={4} strokeLinecap="round" />
          <rect x={-tw * 0.32} y={waistY + 8} width={tw * 0.64} height={16} rx={3} fill={os} />
        </g>
      )}
      {d.overlay === "tabard" && (
        <g>
          <path d={`M${-tw * 0.62},${sy + 2} L${tw * 0.62},${sy + 2} L${tw * 0.7},${hy + 18} L${-tw * 0.7},${hy + 18} Z`} fill={oc} />
          <path d={`M0,${sy + 30} L9,${sy + 44} L0,${sy + 58} L-9,${sy + 44} Z`} fill={d.accent ?? C.brass} />
        </g>
      )}
      {d.overlay === "coat" && (
        <g>
          <path d={`M${-tw + 1},${sy + 4} L${-8},${sy + 50} L${-6},${hy + 2} L${-bw},${hy + 2} L${-tw},${sy + 12} Z`} fill={oc} />
          <path d={`M${tw - 1},${sy + 4} L${8},${sy + 50} L${6},${hy + 2} L${bw},${hy + 2} L${tw},${sy + 12} Z`} fill={oc} />
        </g>
      )}
      <path d={body} fill={vol} />
      {/* collar */}
      {d.collar && <path d={`M-13,${sy - 1} L0,${sy + 13} L13,${sy - 1} L7,${sy - 2} L0,${sy + 6} L-7,${sy - 2} Z`} fill={d.collar} />}
      {/* popped polo collars (two layered, standing up around the neck) */}
      {d.popped &&
        d.popped.map((col, j) =>
          [-1, 1].map((s) => (
            <path key={`${j}${s}`} transform={`scale(${s},1)`} d={`M${-10 - j * 4},${sy + 6} L${-22 - j * 6},${sy - 24 - j * 6} Q${-34 - j * 7},${sy - 20 - j * 5} ${-42 - j * 7},${sy + 2} L${-26 - j * 4},${sy + 12} Z`} fill={j === 0 ? col : shade(col, 0.04)} />
          )),
        ).reverse()}
      {/* belt */}
      {d.overlay !== "dress" && d.overlay !== "apron" && d.overlay !== "suit" && d.overlay !== "sweater" && d.overlay !== "leather" && (
        <g>
          <rect x={-bw * 0.98} y={waistY + 14} width={bw * 1.96} height={7} fill={shade(d.pants, -0.25)} />
          <rect x={-5} y={waistY + 13} width={10} height={9} rx={1.5} fill={d.accent ?? C.brass} />
        </g>
      )}
      {/* buttons */}
      {(d.overlay === "vest" || d.overlay === "none") &&
        [0, 1, 2].map((i) => <circle key={i} cx={0} cy={sy + 22 + i * 16} r={1.9} fill={shade(d.shirt, -0.3)} />)}
    </g>
  );
};

// ---------------------------------------------------------------- black leather moto jacket
// Glossy black leather over a matte charcoal tee: notched moto lapels with silver snaps, an
// asymmetric silver zip, zipped chest and hand pockets, princess seams with top-stitching,
// a belted hem with a side buckle, and soft specular gloss from the key light (upper left).
const LeatherFront: React.FC<{ g: (typeof GEO)["adult"]; tw: number; bw: number; oc: string; os: string; tee: string; teeS: string; uid: string }> = ({ g, tw, bw, oc, os, tee, teeS, uid }) => {
  const { sy, hy } = g;
  const hi = C.leatherHi;
  const gl = C.leatherGloss;
  const st = C.steel;
  const sd = C.steelDark;
  const bx = 3; // break point: where the lapels meet and the zip starts
  const by = sy + 48;
  const zx = -bw * 0.2; // zip lands left of centre at the hem (asymmetric cut)
  const lapel = (k: 1 | -1) =>
    k < 0
      ? `M-11,${sy - 1} L-23,${sy + 1} L-18.5,${sy + 12} L-24,${sy + 25} L${bx - 2},${by} Z`
      : `M11,${sy - 1} L23,${sy + 1} L18,${sy + 12} L23.5,${sy + 24} L${bx + 3},${by + 2} Z`;
  const lapelEdge = (k: 1 | -1) => (k < 0 ? `M-21,${sy + 3} L-17,${sy + 12} L-21.5,${sy + 24} L${bx - 3},${by - 3}` : `M21,${sy + 3} L16.5,${sy + 12} L21,${sy + 23} L${bx + 3},${by - 1}`);
  const zipD = `M${bx + 1},${by + 1} L${zx},${hy + 9}`;
  const pocket = (x0: number, y0: number, x1: number, y1: number, pull: 0 | 1) => {
    const px = pull ? x1 : x0;
    const py = pull ? y1 : y0;
    return (
      <g>
        <path d={`M${x0},${y0} L${x1},${y1}`} stroke={os} strokeWidth={3.6} strokeLinecap="round" />
        <path d={`M${x0},${y0 + 1.4} L${x1},${y1 + 1.4}`} stroke={hi} strokeWidth={0.8} strokeLinecap="round" opacity={0.55} />
        <path d={`M${x0},${y0} L${x1},${y1}`} stroke={st} strokeWidth={1.3} strokeDasharray="1.1 0.9" />
        <rect x={px - 1.3} y={py} width={2.6} height={6.5} rx={1} fill={st} />
        <rect x={px - 0.5} y={py + 1} width={0.9} height={3.5} fill="#FFFFFF" opacity={0.6} />
      </g>
    );
  };
  return (
    <g>
      <defs>
        <filter id={`${uid}-gl`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="1.8" />
        </filter>
      </defs>
      {/* princess seams with top-stitching */}
      {[-1, 1].map((k) => (
        <g key={k}>
          <path d={`M${k * (tw - 9)},${sy + 6} Q${k * bw * 0.64},${sy + 52} ${k * bw * 0.6},${hy - 1}`} stroke={os} strokeWidth={1.6} fill="none" />
          <path d={`M${k * (tw - 11)},${sy + 8} Q${k * (bw * 0.64 - 2.4)},${sy + 52} ${k * (bw * 0.6 - 2.4)},${hy - 1}`} stroke={hi} strokeWidth={0.7} strokeDasharray="1.6 1.6" fill="none" opacity={0.45} />
        </g>
      ))}
      {/* zipped chest pockets and slanted hand pockets */}
      {pocket(-bw * 0.8, sy + 57, -bw * 0.36, sy + 45, 1)}
      {pocket(bw * 0.3, sy + 58, bw * 0.7, sy + 53, 0)}
      {pocket(-bw * 0.6, hy - 36, -bw * 0.8, hy - 15, 0)}
      {pocket(bw * 0.44, hy - 36, bw * 0.7, hy - 15, 0)}
      {/* the overlapping front panel casts a soft shadow onto the under panel */}
      <path d={`M${bx + 4},${by + 2} L${zx + 4},${hy + 9}`} stroke={os} strokeWidth={3} opacity={0.9} />
      {/* asymmetric zip: tape, silver teeth, a glint */}
      <path d={zipD} stroke={os} strokeWidth={4.6} />
      <path d={zipD} stroke={st} strokeWidth={2.6} strokeDasharray="1.3 1.1" />
      <path d={`M${bx},${by + 1} L${zx - 1},${hy + 9}`} stroke="#FFFFFF" strokeWidth={0.7} opacity={0.35} />
      {/* matte charcoal tee in the open neck */}
      <path d={`M-11,${sy - 1} L11,${sy - 1} L${bx + 3},${by + 2} L${bx - 2},${by} Z`} fill={tee} />
      <path d={`M-11,${sy - 1} Q0,${sy + 9} 11,${sy - 1}`} fill="none" stroke={teeS} strokeWidth={2.6} />
      <path d={`M-6,${sy + 14} Q0,${sy + 26} -2,${sy + 38}`} stroke={teeS} strokeWidth={1.2} fill="none" opacity={0.6} />
      {/* notched moto lapels laid flat: drop shadow, lapel, lit fold edge, top-stitching, snaps */}
      {([-1, 1] as const).map((k) => (
        <g key={k}>
          <path d={lapel(k)} transform="translate(1.6,2.6)" fill={os} />
          <path d={lapel(k)} fill={shade(oc, 0.1)} />
          <path d={lapelEdge(k)} stroke={hi} strokeWidth={0.7} strokeDasharray="1.6 1.5" fill="none" opacity={0.6} />
          <path d={k < 0 ? `M-11,${sy - 1} L${bx - 2},${by}` : `M11,${sy - 1} L${bx + 3},${by + 2}`} stroke={k < 0 ? gl : hi} strokeWidth={k < 0 ? 1.3 : 1.1} opacity={k < 0 ? 0.55 : 0.5} strokeLinecap="round" />
          <path d={k < 0 ? `M-23,${sy + 1} L-18.5,${sy + 12} L-24,${sy + 25}` : `M23,${sy + 1} L18,${sy + 12} L23.5,${sy + 24}`} stroke={hi} strokeWidth={1} fill="none" opacity={k < 0 ? 0.8 : 0.45} strokeLinejoin="round" />
          {[[k * 19.5, sy + 21.5, 2.2]].map(([cx, cy, r], i) => (
            <g key={i}>
              <circle cx={cx} cy={cy + 0.8} r={r} fill={os} />
              <circle cx={cx} cy={cy} r={r} fill={st} />
              <circle cx={cx} cy={cy} r={r * 0.55} fill={sd} />
              <circle cx={cx - r * 0.35} cy={cy - r * 0.35} r={r * 0.3} fill="#FFFFFF" opacity={0.85} />
            </g>
          ))}
        </g>
      ))}
      {/* zip slider and hanging pull at the break */}
      <g transform={`translate(${bx + 1},${by + 2}) rotate(${(Math.atan2(zx - bx, hy - by) * -180) / Math.PI})`}>
        <rect x={-2.6} y={-1.5} width={5.2} height={6} rx={1.4} fill={st} />
        <rect x={-1.5} y={4} width={3} height={9.5} rx={1.3} fill={sd} />
        <rect x={-0.7} y={5} width={1.1} height={6.5} fill="#FFFFFF" opacity={0.5} />
        <circle cx={0} cy={0.8} r={0.9} fill="#FFFFFF" opacity={0.8} />
      </g>
      {/* gloss: shoulder caps, chest panel band, rim light on the shadow side */}
      <g filter={`url(#${uid}-gl)`}>
        <path d={`M${-bw * 0.83},${sy + 30} Q${-bw * 0.9},${sy + 62} ${-bw * 0.8},${hy - 16}`} stroke={gl} strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.22} />
        <path d={`M${bw * 0.84},${sy + 34} Q${bw * 0.9},${sy + 60} ${bw * 0.84},${hy - 20}`} stroke={gl} strokeWidth={4.5} fill="none" strokeLinecap="round" opacity={0.1} />
        <path d={`M${-tw + 1},${sy + 15} Q${-tw + 2},${sy + 2} ${-tw + 16},${sy + 1}`} stroke={gl} strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.32} />
      </g>
      <path d={`M${-bw * 0.84},${sy + 38} Q${-bw * 0.89},${sy + 58} ${-bw * 0.83},${sy + 76}`} stroke={gl} strokeWidth={1.5} fill="none" strokeLinecap="round" opacity={0.5} />
      <path d={`M${-tw + 2.5},${sy + 13} Q${-tw + 3},${sy + 3} ${-tw + 13},${sy + 2.5}`} stroke={gl} strokeWidth={1.6} fill="none" strokeLinecap="round" opacity={0.65} />
      <path d={`M${tw - 12},${sy + 2.5} Q${tw - 3},${sy + 3} ${tw - 2.5},${sy + 13}`} stroke={gl} strokeWidth={1.2} fill="none" strokeLinecap="round" opacity={0.3} />
      <path d={`M${tw - 0.8},${sy + 16} L${bw - 1},${hy - 8}`} stroke={hi} strokeWidth={1.2} fill="none" opacity={0.6} />
      {/* belted hem: band, lit top edge, side buckle with prong, belt tip */}
      <rect x={-bw - 4} y={hy - 1} width={bw * 2 + 8} height={10} rx={2.5} fill={os} />
      <path d={`M${-bw - 2},${hy} L${bw + 2},${hy}`} stroke={hi} strokeWidth={0.9} opacity={0.6} />
      <path d={`M${-bw - 2},${hy + 4} L${bw + 2},${hy + 4}`} stroke={hi} strokeWidth={0.6} strokeDasharray="1.6 1.6" opacity={0.3} />
      <rect x={bw * 0.55 - 5} y={hy - 2.5} width={10} height={13} rx={1.8} fill="none" stroke={st} strokeWidth={2} />
      <path d={`M${bw * 0.55},${hy + 4} L${bw * 0.55 + 6},${hy + 4}`} stroke={sd} strokeWidth={1.4} />
      <path d={`M${bw * 0.55 - 4},${hy - 1.5} L${bw * 0.55 - 4},${hy + 2}`} stroke="#FFFFFF" strokeWidth={0.8} opacity={0.7} />
      <rect x={bw * 0.55 + 6} y={hy + 0.5} width={9} height={7} rx={2} fill={shade(oc, 0.05)} />
    </g>
  );
};

// ---------------------------------------------------------------- arms & hands
const jacketed = (d: CharacterDesign) => d.overlay === "suit" || d.overlay === "sweater" || d.overlay === "leather";
const sleeve = (d: CharacterDesign) => d.sleeve ?? (jacketed(d) ? d.overlayColor ?? d.shirt : d.shirt);
const sleeveShade = (d: CharacterDesign) => d.sleeveShade ?? (jacketed(d) ? d.overlayShade ?? d.shirtShade : d.shirtShade);
const Arm: React.FC<{ side: 1 | -1; arm: ArmPose; d: CharacterDesign; g: (typeof GEO)["adult"]; tw: number; vol: string; prop?: React.ReactNode }> = ({ side, arm, d, g, tw, prop }) => {
  // Two-segment arm (upper arm + forearm) with a real elbow joint. The shoulder rises a little
  // when the arm lifts above horizontal, as a real shoulder girdle does.
  const sx = tw - 10;
  const lift = Math.max(0, arm.sh - 95) * 0.09;
  const syy = g.sy + 14 - lift;
  const a = deg(arm.sh);
  const e = deg(arm.sh + arm.el);
  const ex = sx + g.up * Math.sin(a);
  const ey = syy + g.up * Math.cos(a);
  const wx = ex + g.fo * Math.sin(e);
  const wy = ey + g.fo * Math.cos(e);
  const bend = Math.min(1, Math.abs(arm.el) / 110); // 0 straight .. 1 fully folded
  const handAngle = -(arm.sh + arm.el) + (arm.handRot ?? 0);
  const scaleH = d.kind === "adult" ? 1.15 : 1.02;
  const W0 = g.armW + 1.5; // shoulder
  const W1 = g.armW; // elbow
  const W2 = g.armW - 2.5; // wrist
  // tapered limb segment as a filled quad with round caps
  const seg = (x0: number, y0: number, x1: number, y1: number, w0: number, w1: number) => {
    const dx = x1 - x0;
    const dy = y1 - y0;
    const L = Math.hypot(dx, dy) || 1;
    const nx = -dy / L;
    const ny = dx / L;
    return `M${x0 + (nx * w0) / 2},${y0 + (ny * w0) / 2} L${x1 + (nx * w1) / 2},${y1 + (ny * w1) / 2} A${w1 / 2},${w1 / 2} 0 0 1 ${x1 - (nx * w1) / 2},${y1 - (ny * w1) / 2} L${x0 - (nx * w0) / 2},${y0 - (ny * w0) / 2} A${w0 / 2},${w0 / 2} 0 0 1 ${x0 + (nx * w0) / 2},${y0 + (ny * w0) / 2} Z`;
  };
  const upper = seg(sx, syy, ex, ey, W0, W1);
  const fore = seg(ex, ey, wx, wy, W1, W2);
  // inner side of the bend (where the sleeve creases) and the outer elbow point
  const bis = (a + e) / 2;
  const inSign = arm.el < 0 ? -1 : 1;
  const crx = ex + Math.cos(bis) * inSign * W1 * 0.18;
  const cry = ey - Math.sin(bis) * inSign * W1 * 0.18;
  const ox = ex - Math.cos(bis) * inSign * W1 * 0.42;
  const oy = ey + Math.sin(bis) * inSign * W1 * 0.42;
  const sl = sleeve(d);
  const sls = sleeveShade(d);
  return (
    <g transform={`scale(${side},1)`}>
      {/* shading pass (1px larger, offset) then the lit sleeve */}
      <path d={upper} fill={sls} />
      <path d={fore} fill={sls} />
      <circle cx={ex} cy={ey} r={W1 / 2} fill={sls} />
      <g transform="translate(-1,-1)">
        <path d={seg(sx, syy, ex, ey, W0 - 3.5, W1 - 3.5)} fill={sl} />
        <path d={seg(ex, ey, wx, wy, W1 - 3.5, W2 - 3.5)} fill={sl} />
        <circle cx={ex} cy={ey} r={(W1 - 3.5) / 2} fill={sl} />
      </g>
      {/* elbow: crease on the inside of the bend, a soft bony point on the outside */}
      {bend > 0.15 && (
        <g opacity={Math.min(1, (bend - 0.15) * 2.2)}>
          <path d={`M${crx - Math.sin(bis) * W1 * 0.28},${cry - Math.cos(bis) * W1 * 0.28} Q${crx},${cry} ${crx + Math.sin(bis) * W1 * 0.28},${cry + Math.cos(bis) * W1 * 0.28}`}
            stroke={shade(sls, -0.25)} strokeWidth={1.8} fill="none" strokeLinecap="round" opacity={0.7} />
          <circle cx={ox} cy={oy} r={W1 * 0.2} fill="#FFFFFF" opacity={0.12} />
        </g>
      )}
      {d.overlay === "leather" && <LeatherSleeve side={side} sx={sx} syy={syy} ex={ex} ey={ey} wx={wx} wy={wy} W0={W0} W1={W1} W2={W2} bend={bend} os={sls} sl={sl} seg={seg} />}
      {(d.overlay === "suit" || d.overlay === "sweater") && (
        <circle cx={wx - Math.sin(deg(handAngle)) * -1} cy={wy + Math.cos(deg(handAngle)) * -1} r={g.armW * 0.42} fill={d.overlay === "suit" ? d.shirt : sls} />
      )}
      {side === 1 && prop && (
        <g transform={`translate(${wx - Math.sin(deg(handAngle)) * 11 * scaleH},${wy + Math.cos(deg(handAngle)) * 11 * scaleH})`}>{prop}</g>
      )}
      <g transform={`translate(${wx},${wy}) rotate(${handAngle}) scale(${scaleH})`}>
        <Hand shape={arm.hand} skin={d.skin} />
      </g>
    </g>
  );
};

/** Gloss, elbow wrinkles and zipped cuffs for a black leather sleeve. */
const LeatherSleeve: React.FC<{ side: 1 | -1; sx: number; syy: number; ex: number; ey: number; wx: number; wy: number; W0: number; W1: number; W2: number; bend: number; os: string; sl: string; seg: (x0: number, y0: number, x1: number, y1: number, w0: number, w1: number) => string }> = ({ side, sx, syy, ex, ey, wx, wy, W0, W1, W2, bend, os, sl, seg }) => {
  const gl = C.leatherGloss;
  const hi = C.leatherHi;
  // unit normal of a segment, flipped toward the key light (world upper left)
  const lit = (x0: number, y0: number, x1: number, y1: number) => {
    const L = Math.hypot(x1 - x0, y1 - y0) || 1;
    let nx = -(y1 - y0) / L;
    let ny = (x1 - x0) / L;
    if (nx * -side * 0.6 - ny * 0.8 < 0) {
      nx = -nx;
      ny = -ny;
    }
    return { nx, ny, ux: (x1 - x0) / L, uy: (y1 - y0) / L, L };
  };
  const u = lit(sx, syy, ex, ey);
  const fo = lit(ex, ey, wx, wy);
  const line = (x0: number, y0: number, x1: number, y1: number, n: { nx: number; ny: number }, off: number, a: number, b: number) =>
    `M${x0 + (x1 - x0) * a + n.nx * off},${y0 + (y1 - y0) * a + n.ny * off} L${x0 + (x1 - x0) * b + n.nx * off},${y0 + (y1 - y0) * b + n.ny * off}`;
  // cuff band: last 6px of the forearm
  const cx0 = wx - fo.ux * 6;
  const cy0 = wy - fo.uy * 6;
  return (
    <g>
      {/* broad soft gloss + crisp specular line along the lit side */}
      <path d={line(sx, syy, ex, ey, u, W1 * 0.24, 0.1, 0.9)} stroke={gl} strokeWidth={4} strokeLinecap="round" opacity={0.12} />
      <path d={line(sx, syy, ex, ey, u, W1 * 0.26, 0.16, 0.84)} stroke={gl} strokeWidth={1.4} strokeLinecap="round" opacity={0.5} />
      <path d={line(ex, ey, wx, wy, fo, W2 * 0.24, 0.12, 0.72)} stroke={gl} strokeWidth={3.4} strokeLinecap="round" opacity={0.1} />
      <path d={line(ex, ey, wx, wy, fo, W2 * 0.26, 0.18, 0.66)} stroke={gl} strokeWidth={1.2} strokeLinecap="round" opacity={0.42} />
      {/* rim light on the shadow side */}
      <path d={line(sx, syy, ex, ey, u, -W1 * 0.42, 0.2, 0.9)} stroke={hi} strokeWidth={0.9} strokeLinecap="round" opacity={0.5} />
      {/* shoulder seam where the sleeve is set in */}
      <path d={`M${sx + u.ux * 6 + u.nx * W0 * 0.42},${syy + u.uy * 6 + u.ny * W0 * 0.42} Q${sx + u.ux * 9},${syy + u.uy * 9} ${sx + u.ux * 6 - u.nx * W0 * 0.42},${syy + u.uy * 6 - u.ny * W0 * 0.42}`} stroke={os} strokeWidth={1.2} fill="none" opacity={0.9} />
      {/* leather bunches at the bent elbow: two lit wrinkles on the forearm */}
      {bend > 0.2 &&
        [0.16, 0.3].map((t, i) => {
          const px = ex + (wx - ex) * t;
          const py = ey + (wy - ey) * t;
          return (
            <path key={i} d={`M${px + fo.nx * W1 * 0.36},${py + fo.ny * W1 * 0.36} Q${px - fo.ux * 2.5},${py - fo.uy * 2.5} ${px - fo.nx * W1 * 0.1},${py - fo.ny * W1 * 0.1}`}
              stroke={gl} strokeWidth={0.9} fill="none" strokeLinecap="round" opacity={Math.min(0.4, (bend - 0.2) * 0.8)} />
          );
        })}
      {/* epaulette strap across the shoulder, snapped at the collar end */}
      <rect x={sx - 17} y={syy - 12} width={19} height={5.5} rx={2.6} transform="translate(0.8,1.6)" fill={os} />
      <rect x={sx - 17} y={syy - 12} width={19} height={5.5} rx={2.6} fill={shade(sl, 0.1)} />
      <path d={`M${sx - 15},${syy - 11.2} L${sx},${syy - 11.2}`} stroke={side < 0 ? gl : hi} strokeWidth={0.9} strokeLinecap="round" opacity={side < 0 ? 0.6 : 0.45} />
      <circle cx={sx - 13.5} cy={syy - 9.2} r={1.9} fill={C.steel} />
      <circle cx={sx - 14} cy={syy - 9.8} r={0.6} fill="#FFFFFF" opacity={0.85} />
      {/* zipped cuff: darker band, silver zip running up the outer forearm */}
      <path d={seg(cx0, cy0, wx, wy, W2 + 0.6, W2 + 0.6)} fill={os} />
      <path d={`M${cx0 + fo.nx * W2 * 0.5},${cy0 + fo.ny * W2 * 0.5} L${cx0 - fo.nx * W2 * 0.5},${cy0 - fo.ny * W2 * 0.5}`} stroke={hi} strokeWidth={0.8} opacity={0.6} />
      <path d={`M${wx - fo.nx * W2 * 0.3},${wy - fo.ny * W2 * 0.3} L${wx - fo.ux * 14 - fo.nx * W2 * 0.3},${wy - fo.uy * 14 - fo.ny * W2 * 0.3}`} stroke={C.steel} strokeWidth={1.3} strokeDasharray="1 0.8" />
      <circle cx={wx - fo.ux * 14 - fo.nx * W2 * 0.3} cy={wy - fo.uy * 14 - fo.ny * W2 * 0.3} r={1.3} fill={C.steel} />
    </g>
  );
};

const Hand: React.FC<{ shape: HandShape; skin: readonly string[] }> = ({ shape, skin }) => {
  const [l, m, s] = skin;
  switch (shape) {
    case "open":
      return (
        <g>
          <ellipse cx={-11} cy={7} rx={4.2} ry={7} fill={m} transform="rotate(48,-11,7)" />
          <ellipse cx={0} cy={11} rx={10} ry={10.5} fill={l} />
          {[-5.5, 0, 5.5].map((fx, i) => (
            <ellipse key={i} cx={fx} cy={20 + (i === 1 ? 2 : 0)} rx={3.5} ry={6.5} fill={l} />
          ))}
          <path d="M-3,16 L-3,22 M3,16 L3,22" stroke={s} strokeWidth={1.2} opacity={0.6} />
        </g>
      );
    case "fist":
      return (
        <g>
          <circle cx={0} cy={9} r={10} fill={l} />
          <path d="M-7,6 Q-2,10 4,7" stroke={s} strokeWidth={1.6} fill="none" strokeLinecap="round" />
        </g>
      );
    case "point":
      return (
        <g>
          <circle cx={0} cy={8} r={9.5} fill={l} />
          <rect x={-3.4} y={10} width={7} height={22} rx={3.5} fill={l} />
          <ellipse cx={-8} cy={6} rx={3.5} ry={5.5} fill={m} />
        </g>
      );
    case "hold":
      return (
        <g>
          <ellipse cx={0} cy={10} rx={10} ry={10} fill={l} />
          <ellipse cx={-6} cy={4} rx={4} ry={6} fill={m} transform="rotate(-30,-6,4)" />
        </g>
      );
    default:
      return (
        <g>
          <ellipse cx={-7} cy={6} rx={4} ry={6.5} fill={m} transform="rotate(25,-7,6)" />
          <ellipse cx={0} cy={11} rx={9.5} ry={11} fill={l} />
          <path d="M-3,15 L-3,20 M2.5,15 L2.5,20" stroke={s} strokeWidth={1.1} opacity={0.5} />
        </g>
      );
  }
};

// ---------------------------------------------------------------- head parts
const Ears: React.FC<{ d: CharacterDesign; turn: number }> = ({ d, turn }) => (
  <g>
    {[-1, 1].map((s) => {
      const hide = clamp(turn * s * 1.6 - 0.6); // ear on the turned side tucks behind
      return (
        <g key={s} opacity={1 - hide} transform={`translate(${s * (44 - turn * s * 4)},4)`}>
          <ellipse cx={0} cy={0} rx={8} ry={11} fill={d.skin[1]} />
          <path d={`M${s * 1},-6 Q${s * 5},0 ${s * 1},6`} stroke={d.skin[3]} strokeWidth={2.2} fill="none" strokeLinecap="round" />
        </g>
      );
    })}
  </g>
);

const EYE_GAP = 2.5;
const FaceFeatures: React.FC<{ d: CharacterDesign; pose: Pose; uid: string }> = ({ d, pose, uid }) => {
  const fc = pose.face;
  const es = (d.eyeSize ?? 1) * fc.eyeScale;
  const turn = pose.turn;
  const shift = turn * 10;
  const eyeY = -3;
  // "apart" eyes (default for every character): taller ovals, never overlapping. Gap between whites = 2 * EYE_GAP units
  // (~9% of face width); the far eye's offset compresses on 3/4 turns so both stay inside the head.
  const apart = (d.eyes ?? "apart") === "apart";
  // glasses wearers: eyes sit inside the lenses (lens r = 18.5*es at x = ±19*es), with a gap between
  const rxBase = (d.glasses ? 15.5 : apart ? 17 : 19) * es;
  const ryBase = (d.glasses ? 16.5 : apart ? 19 : 17) * es;
  const lidTop = clamp(fc.lidTop + (1 - fc.lidTop) * pose.blink);
  const eyes = [1, -1].map((s) => {
    const isFar = turn * s > 0;
    const far = isFar ? 1 - 0.16 * Math.abs(turn) : 1;
    const off = d.glasses ? 19 * es : apart ? (rxBase + EYE_GAP) * (isFar ? 1 - 0.14 * Math.abs(turn) : 1) : 13.5;
    return { s, cx: s * off + shift, rx: rxBase * far, ry: ryBase };
  });
  const browX = d.glasses ? 19 * es : apart ? rxBase + EYE_GAP : 15;
  // draw far eye first
  if (turn < 0) eyes.reverse();
  const [irisC, ringC] = IRIS[d.iris];
  const bt = d.browThick ?? 1;
  return (
    <g>
      {d.nose && <ellipse cx={shift * 1.2} cy={14} rx={5.5} ry={4.2} fill={d.skin[2]} opacity={0.55} />}
      {/* eyes */}
      <g opacity={1 - fc.happyClose}>
        {eyes.map(({ s, cx, rx, ry }) => {
          const id = `${uid}-e${s}`;
          const lineY = eyeY - ry + 2 * ry * lidTop;
          const botY = eyeY + ry - 2 * ry * fc.lidBot;
          const rot = s > 0 ? -fc.lidTilt : fc.lidTilt;
          const ix = cx + pose.lookX * rx * 0.42 - s * 1.6;
          const iy = eyeY + pose.lookY * ry * 0.36 + 1;
          const ir = 19 * es * 0.33 * (0.9 + 0.1 * fc.pupilScale);
          return (
            <g key={s}>
              <clipPath id={id}>
                <ellipse cx={cx} cy={eyeY} rx={rx} ry={ry} />
              </clipPath>
              <ellipse cx={cx} cy={eyeY} rx={rx} ry={ry} fill={`url(#${uid}-scl)`} />
              <g clipPath={`url(#${id})`}>
                <circle cx={ix} cy={iy} r={ir} fill={irisC} stroke={ringC} strokeWidth={1.8} />
                <circle cx={ix} cy={iy} r={ir * 0.56 * fc.pupilScale} fill={C.ink} />
                <circle cx={ix - ir * 0.36} cy={iy - ir * 0.4} r={ir * 0.26} fill={C.spec} />
                {/* upper lid */}
                <g transform={`rotate(${rot},${cx},${lineY})`}>
                  <rect x={cx - rx * 1.7} y={lineY - ry * 3} width={rx * 3.4} height={ry * 3} fill={d.skin[1]} />
                  <line x1={cx - rx * 1.7} y1={lineY} x2={cx + rx * 1.7} y2={lineY} stroke={d.skin[3]} strokeWidth={2.4} />
                </g>
                {/* lower lid */}
                {fc.lidBot > 0.01 && (
                  <g transform={`rotate(${-rot * 0.4},${cx},${botY})`}>
                    <rect x={cx - rx * 1.7} y={botY} width={rx * 3.4} height={ry * 3} fill={d.skin[1]} />
                    <line x1={cx - rx * 1.7} y1={botY} x2={cx + rx * 1.7} y2={botY} stroke={d.skin[3]} strokeWidth={2.2} />
                  </g>
                )}
              </g>
            </g>
          );
        })}
      </g>
      {/* happy closed eyes */}
      {fc.happyClose > 0.01 && (
        <g opacity={fc.happyClose}>
          {eyes.map(({ s, cx, rx }) => (
            <path key={s} d={`M${cx - rx * 0.72},${eyeY + 4} Q${cx},${eyeY - 14} ${cx + rx * 0.72},${eyeY + 4}`} stroke={d.skin[3]} strokeWidth={3.6} fill="none" strokeLinecap="round" />
          ))}
        </g>
      )}
      {/* brows */}
      {[1, -1].map((s) => {
        const bx = s * browX + shift * 1.05;
        const by = eyeY - ryBase - 9 - fc.browY * 9 - (s > 0 ? fc.browAsym * 6 : -fc.browAsym * 2) + pose.blink * 2;
        const rot = (s > 0 ? -fc.browRot : fc.browRot) + s * 3;
        return (
          <path
            key={s}
            transform={`translate(${bx},${by}) rotate(${rot}) scale(${s},1)`}
            d={`M-13,${3 * bt} Q-2,${-5 * bt} 13,${0} Q14,${3 * bt} 11,${4 * bt} Q0,${1 * bt} -11,${7 * bt} Q-14,${6 * bt} -13,${3 * bt} Z`}
            fill={d.browColor}
          />
        );
      })}
      <Mouth fc={fc} x={shift * 1.15} y={29} skin={d.skin} />
    </g>
  );
};

const Mouth: React.FC<{ fc: Face; x: number; y: number; skin: readonly string[] }> = ({ fc, x, y }) => {
  const w = 13 * fc.mouthW;
  const c = fc.mouthCurve;
  const o = fc.mouthOpen;
  const a = fc.mouthAsym;
  const lY = -c * 5 + a * 4;
  const rY = -c * 5 - a * 4;
  const upY = c * 9 - o * 3;
  const loY = upY + 5.5 + o * 30 + Math.max(0, c) * o * 6;
  const path = `M${-w},${lY} Q0,${upY} ${w},${rY} Q0,${loY} ${-w},${lY} Z`;
  const clip = `mclip-${Math.round(x * 100)}-${Math.round(y)}`;
  return (
    <g transform={`translate(${x + a * 3},${y})`}>
      <clipPath id={clip}>
        <path d={path} />
      </clipPath>
      <path d={path} fill="#3A1A14" stroke="#3A1A14" strokeWidth={2.6} strokeLinejoin="round" />
      <g clipPath={`url(#${clip})`}>
        {o > 0.08 && <rect x={-w} y={upY / 2 - 6} width={w * 2} height={6 + o * 2} fill={C.sclera} opacity={clamp(o * 3) * (1 - fc.teeth)} />}
        {fc.tongue > 0 && <ellipse cx={0} cy={loY / 2 + 2} rx={w * 0.55} ry={6 + o * 4} fill="#D2705F" opacity={fc.tongue * clamp(o * 2)} />}
        {fc.teeth > 0.02 && (
          <g opacity={fc.teeth}>
            <rect x={-w - 3} y={-20} width={w * 2 + 6} height={60} fill={C.sclera} />
            <line x1={-w} y1={(upY + loY) / 4 + 0.5} x2={w} y2={(upY + loY) / 4 + 0.5} stroke="#9C8F84" strokeWidth={1.3} />
            {[-0.66, -0.33, 0, 0.33, 0.66].map((t) => (
              <line key={t} x1={t * w} y1={-20} x2={t * w} y2={40} stroke="#9C8F84" strokeWidth={1.2} />
            ))}
          </g>
        )}
      </g>
    </g>
  );
};

const HairBack: React.FC<{ d: CharacterDesign; pose: Pose }> = ({ d, pose }) => {
  const sw = pose.hairSwing;
  if (d.hair === "braids") {
    return (
      <g>
        {[-1, 1].map((s) => (
          <g key={s} transform={`translate(${s * 40},2) rotate(${sw * 2.2 + s * 4})`}>
            {[0, 1, 2, 3].map((i) => (
              <ellipse key={i} cx={s * 3} cy={14 + i * 15} rx={10 - i * 0.9} ry={9.5 - i * 0.6} fill={i % 2 ? d.hairShade : d.hairColor} />
            ))}
            <ellipse cx={s * 3} cy={70} rx={7} ry={4.5} fill={d.scarfColor ?? C.teal} />
            <path d={`M${s * 3 - 6},${76} L${s * 3},${70} L${s * 3 + 6},${78}`} stroke={d.scarfColor ?? C.teal} strokeWidth={3} fill="none" strokeLinecap="round" />
          </g>
        ))}
      </g>
    );
  }
  if (d.hair === "ring") {
    return <path d="M-54,-16 C-58,18 -44,36 -30,38 L30,38 C44,36 58,18 54,-16 C46,-28 -46,-28 -54,-16 Z" fill={d.hairColor} />;
  }
  if (d.hair === "silver" || d.hair === "sidepart" || d.hair === "swept") {
    return (
      <g>
        {[-1, 1].map((k) => (
          <ellipse key={k} cx={k * 44} cy={-14} rx={9} ry={20} fill={d.hairShade} />
        ))}
      </g>
    );
  }
  if (d.hair === "bob") {
    return <path d="M-52,-20 C-58,20 -50,34 -36,36 L36,36 C50,34 58,20 52,-20 Z" fill={d.hairShade} />;
  }
  if (d.hair === "bun") {
    return <circle cx={0} cy={-58} r={20} fill={d.hairShade} />;
  }
  if (d.hair === "scarf") {
    return <path d="M-50,10 C-62,40 -40,62 -20,58 L20,58 C40,62 62,40 50,10 Z" fill={shade(d.scarfColor ?? C.plum, -0.12)} />;
  }
  return null;
};

const HairFront: React.FC<{ d: CharacterDesign; pose: Pose; vol: string }> = ({ d, pose, vol }) => {
  const t = pose.turn * 4;
  let p = "";
  switch (d.hair) {
    case "short":
      p = "M-47,-8 C-51,-48 -26,-61 0,-61 C28,-61 51,-48 47,-8 L41,-16 L35,-28 L22,-31 L8,-27 L-5,-34 L-19,-29 L-31,-27 L-41,-17 Z";
      break;
    case "spiky":
      p = "M-48,-6 L-53,-30 L-43,-38 L-47,-57 L-29,-55 L-23,-71 L-8,-61 L4,-73 L14,-59 L29,-67 L33,-52 L49,-50 L45,-34 L53,-24 L47,-6 L40,-17 L30,-28 L16,-31 L4,-26 L-10,-33 L-24,-28 L-36,-24 Z";
      break;
    case "braids":
    case "bun":
      p = "M-48,-2 C-51,-47 -26,-61 0,-61 C26,-61 51,-47 48,-2 L43,-20 C31,-37 13,-43 3,-45 C-9,-41 -30,-37 -43,-20 Z";
      break;
    case "swoop":
      p = "M-48,-4 C-52,-48 -26,-62 2,-62 C30,-62 52,-46 48,-6 L44,-22 C30,-30 10,-30 -10,-40 C-24,-30 -34,-24 -44,-14 Z";
      break;
    case "sidepart":
      p = "M-47,-6 C-52,-46 -30,-63 -2,-63 C30,-63 52,-48 47,-6 L42,-20 C38,-34 26,-40 8,-40 C-4,-40 -12,-44 -16,-48 C-22,-38 -34,-30 -42,-18 Z";
      break;
    case "silver":
      p = "M-47,-4 C-50,-28 -42,-44 -30,-50 C-18,-58 10,-60 28,-54 C44,-46 50,-28 47,-4 L44,-16 C42,-30 36,-40 26,-44 C14,-48 -2,-49 -14,-47 C-26,-44 -38,-34 -44,-16 Z";
      break;
    case "swept":
      // swept straight back with volume on top: high hairline, no fringe
      p = "M-47,-4 C-52,-40 -40,-62 -12,-68 C14,-72 42,-62 49,-36 C51,-24 49,-12 47,-4 L43,-18 C40,-30 34,-38 24,-42 C10,-46 -6,-46 -20,-44 C-32,-40 -40,-30 -43,-16 Z";
      break;
    case "bob":
      p = "M-50,18 C-56,-46 -28,-62 0,-62 C28,-62 56,-46 50,18 L44,20 C44,-14 38,-30 22,-36 L-6,-30 L-24,-36 C-38,-28 -44,-14 -44,20 Z";
      break;
    case "scarf":
      p = "M-53,12 C-58,-52 -28,-68 0,-68 C28,-68 58,-52 53,12 L45,16 C47,-22 30,-42 0,-44 C-30,-42 -47,-22 -45,16 Z";
      break;
    default:
      return null;
  }
  const col = d.hair === "scarf" ? d.scarfColor ?? C.plum : d.hairColor;
  return (
    <g transform={`translate(${t},0)`}>
      <path d={p} fill={col} stroke={col} strokeWidth={3} strokeLinejoin="round" />
      <path d={p} fill={vol} />
      {d.hair === "scarf" &&
        [-30, -12, 8, 26, -20, 0, 20].map((xx, i) => <circle key={i} cx={xx} cy={i < 4 ? -52 : -36} r={2.6} fill="#FFFFFF" opacity={0.35} />)}
      {d.hair === "sidepart" && <path d="M-16,-48 Q-6,-56 4,-61" stroke={shade(col, -0.25)} strokeWidth={2.2} fill="none" strokeLinecap="round" opacity={0.7} />}
      {d.hair === "swept" && (
        <g fill="none" strokeLinecap="round">
          {[[-30, -44, -8, -64], [-16, -45, 8, -66], [-2, -46, 22, -62], [12, -45, 34, -54]].map(([a, b, c, e], i) => (
            <path key={i} d={`M${a},${b} Q${(a + c) / 2 - 4},${e + 2} ${c},${e}`} stroke={shade(col, i % 2 ? 0.42 : -0.22)} strokeWidth={2.4} opacity={0.75} />
          ))}
          <path d="M-44,-14 Q-46,-26 -40,-34" stroke={shade(col, 0.55)} strokeWidth={3} opacity={0.7} />
          <path d="M44,-14 Q46,-26 40,-34" stroke={shade(col, 0.55)} strokeWidth={3} opacity={0.7} />
        </g>
      )}
      {d.hair === "silver" && (
        <g>
          <path d="M-26,-50 Q-4,-62 24,-52" stroke={shade(col, -0.16)} strokeWidth={2} fill="none" strokeLinecap="round" opacity={0.55} />
          <path d="M-12,-49 Q2,-60 18,-60 Q8,-54 6,-48" fill={col} />
        </g>
      )}
      {(d.hair === "short" || d.hair === "spiky" || d.hair === "swoop" || d.hair === "sidepart" || d.hair === "silver" || d.hair === "swept") && (
        <path d="M-18,-50 Q-6,-56 8,-52" stroke={shade(col, 0.25)} strokeWidth={2.5} fill="none" strokeLinecap="round" opacity={0.6} />
      )}
    </g>
  );
};

const Hat: React.FC<{ d: CharacterDesign; turn: number }> = ({ d, turn }) => {
  const h = d.hat!;
  const t = turn * 5;
  if (h.style === "cap") {
    return (
      <g transform={`translate(${t},0)`}>
        <path d="M-50,-30 C-52,-62 -24,-74 2,-74 C30,-74 54,-60 50,-30 Z" fill={h.color} />
        <path d="M-50,-30 C-30,-40 30,-40 50,-30 L56,-26 C30,-34 -30,-34 -56,-26 Z" fill={shade(h.color, -0.25)} />
        <path d="M18,-34 C40,-36 62,-30 68,-22 C50,-24 32,-26 14,-26 Z" fill={shade(h.color, -0.15)} />
        <circle cx={2} cy={-72} r={4} fill={shade(h.color, -0.2)} />
        <path d="M-30,-60 Q0,-70 30,-60" stroke="#FFFFFF" strokeWidth={2} opacity={0.1} fill="none" />
      </g>
    );
  }
  return (
    <g transform={`translate(${t},0)`}>
      <ellipse cx={0} cy={-38} rx={68} ry={11} fill={shade(h.color, -0.2)} />
      <path d="M-40,-40 C-42,-74 -24,-86 0,-80 C24,-86 42,-74 40,-40 Z" fill={h.color} />
      <path d="M-12,-82 Q0,-74 12,-82" stroke={shade(h.color, -0.3)} strokeWidth={3} fill="none" />
      <path d="M-40,-48 L40,-48 L40,-40 L-40,-40 Z" fill={h.band ?? shade(h.color, -0.4)} />
      <ellipse cx={-18} cy={-68} rx={10} ry={6} fill="#FFFFFF" opacity={0.08} />
    </g>
  );
};

const Beard: React.FC<{ d: CharacterDesign; turn: number }> = ({ d, turn }) => {
  const b = d.beard!;
  const t = turn * 8;
  if (b.style === "moustache") {
    return <path transform={`translate(${t},0)`} d="M-16,24 Q-8,16 0,21 Q8,16 16,24 Q8,26 0,24 Q-8,26 -16,24 Z" fill={b.color} />;
  }
  if (b.style === "goatee") {
    return <path transform={`translate(${t},0)`} d="M-12,38 Q0,34 12,38 Q10,54 0,56 Q-10,54 -12,38 Z" fill={b.color} />;
  }
  return (
    <g transform={`translate(${t},0)`}>
      <path d="M-45,4 C-47,40 -25,68 0,70 C25,68 47,40 45,4 C38,16 31,22 19,24 C10,18 -10,18 -19,24 C-31,22 -38,16 -45,4 Z" fill={b.color} />
      <path d="M-30,40 Q-20,50 -8,52 M30,40 Q20,50 8,52" stroke={b.shade} strokeWidth={2.4} fill="none" strokeLinecap="round" opacity={0.7} />
      <path d="M-17,23 Q-8,17 0,22 Q8,17 17,23 Q8,27 0,25 Q-8,27 -17,23 Z" fill={b.shade} />
    </g>
  );
};

const Glasses: React.FC<{ turn: number; es: number; st?: import("./types").GlassesStyle }> = ({ turn, es, st }) => {
  const t = turn * 10;
  const k = st?.size ?? 1;
  const r = 18.5 * es * k;
  const cx = 19 * es;
  const col = st?.color ?? C.brassDark;
  const sw = 3 * (st?.thick ?? 1);
  const sq = st?.shape === "square";
  return (
    <g transform={`translate(${t},-3)`}>
      {[-1, 1].map((s) => (
        <g key={s}>
          {sq ? (
            <rect x={s * cx - r * 1.04} y={-r * 0.9} width={r * 2.08} height={r * 1.8} rx={r * 0.55} fill="#FFFFFF" fillOpacity={0.07} stroke={col} strokeWidth={sw} />
          ) : (
            <circle cx={s * cx} cy={0} r={r} fill="#FFFFFF" fillOpacity={0.06} stroke={col} strokeWidth={sw} />
          )}
          <path d={`M${s * cx - r * 0.62},${-r * 0.4} Q${s * cx - r * 0.25},${-r * 0.78} ${s * cx + r * 0.2},${-r * 0.74}`} stroke="#FFFFFF" strokeWidth={2.2} opacity={0.45} fill="none" strokeLinecap="round" />
          {/* temple arm toward the ear */}
          <path d={`M${s * (cx + (sq ? r * 1.04 : r))},${-r * 0.25} L${s * 46},${-2}`} stroke={col} strokeWidth={sw * 0.8} strokeLinecap="round" />
        </g>
      ))}
      <path d={`M${-cx + r * (sq ? 1.0 : 0.94)},${-r * 0.3} Q0,${-r * 0.55} ${cx - r * (sq ? 1.0 : 0.94)},${-r * 0.3}`} stroke={col} strokeWidth={sw * 0.93} fill="none" />
    </g>
  );
};

/** World position of the right hand's palm (for props, transitions and eyelines). Ignores lean/breath. */
export const rightHandPos = (d: CharacterDesign, act: Act, f: number, x: number, y: number, scale: number, facing: 1 | -1 = 1) => {
  const pose = resolvePose(f, d, act);
  const g = GEO[d.kind];
  const tw = g.tw * (d.build ?? 1);
  const sx = tw - 10;
  const syy = g.sy + 14;
  const a = deg(pose.armR.sh);
  const e = deg(pose.armR.sh + pose.armR.el);
  const wx = sx + g.up * Math.sin(a) + g.fo * Math.sin(e) + pose.hipX;
  const wy = syy + g.up * Math.cos(a) + g.fo * Math.cos(e);
  const handAngle = deg(-(pose.armR.sh + pose.armR.el) + (pose.armR.handRot ?? 0));
  // palm centre is ~11 units "down" the hand
  const hs = d.kind === "adult" ? 1.15 : 1.02;
  const px = wx - Math.sin(handAngle) * 11 * hs;
  const py = wy + Math.cos(handAngle) * 11 * hs;
  return { x: x + px * scale * facing, y: y - pose.bounce * scale + py * scale };
};
