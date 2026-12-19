// Ground-level props for the Elon film: unbadged electric cars, golf cart, jacaranda trees,
// onion-dome church, airliner cabin, robot arms, the factory tent, Christmas tree, jars, a dial,
// the (original) blue bird, phones, whiteboards, the pixel space game, charging stalls and more.
// No words and no logos anywhere.
import React from "react";
import { C } from "../../style/tokens";
import { clamp, fbm, mixHex, noise1, rand, shade } from "../../lib/anim";

// ───────────────────────────────────────── vehicles
export type CarKind = "roadster" | "sedan" | "compact" | "suv" | "gas" | "luxury";

/** Side-view car, facing right. Origin = ground centre. `roll` wheel angle in degrees.
 *  `driver` draws a head in the window (scale 1 = adult). */
export const EV: React.FC<{ kind?: CarKind; s?: number; color?: string; roll?: number; f?: number; lights?: number; driver?: string; hair?: string; dust?: number }> = ({
  kind = "sedan", s = 1, color = C.evRed, roll = 0, f = 0, lights = 0, driver, hair = C.hairBrown, dust = 0,
}) => {
  const P = {
    roadster: { L: 400, H: 92, roof: "M-90,-92 Q-30,-150 60,-132 L120,-96", wheel: 44, wx: 132 },
    sedan: { L: 480, H: 100, roof: "M-150,-100 Q-60,-190 80,-176 Q150,-160 190,-104", wheel: 48, wx: 160 },
    compact: { L: 440, H: 100, roof: "M-130,-100 Q-50,-180 70,-168 Q140,-150 170,-102", wheel: 46, wx: 146 },
    suv: { L: 480, H: 118, roof: "M-170,-118 Q-110,-206 60,-204 Q150,-194 196,-120", wheel: 52, wx: 160 },
    gas: { L: 460, H: 110, roof: "M-120,-110 L-80,-180 L110,-180 L160,-112", wheel: 46, wx: 150 },
    luxury: { L: 500, H: 104, roof: "M-140,-104 L-90,-176 L120,-176 L180,-106", wheel: 50, wx: 170 },
  }[kind];
  const { L, H, wheel, wx } = P;
  const dark = shade(color, -0.25);
  return (
    <g transform={`scale(${s})`}>
      <ellipse cx={0} cy={2} rx={L * 0.56} ry={14} fill="#000" opacity={0.25} />
      {/* body */}
      <path d={`M${-L / 2},-30 Q${-L / 2},${-H + 10} ${-L / 2 + 60},${-H} L${L / 2 - 50},${-H + 6} Q${L / 2},${-H + 30} ${L / 2},-30 Q${L / 2},-14 ${L / 2 - 20},-14 L${-L / 2 + 16},-14 Q${-L / 2},-14 ${-L / 2},-30 Z`} fill={color} />
      <path d={`${P.roof} L${-L / 2 + 70},${-H} Z`} fill={color} />
      <path d={`${P.roof}`} stroke={dark} strokeWidth={4} fill="none" opacity={0.3} />
      {/* glass */}
      <path d={`${P.roof.replace(/^M(-?\d+),(-?\d+)/, (_m, a, b) => `M${+a + 18},${+b - 4}`)} L${-L / 2 + 92},${-H - 4} Z`} fill={C.screenBlue} opacity={0.85} />
      {driver && (
        <g transform={`translate(${kind === "roadster" ? 0 : -10},${-H - 34})`}>
          <circle r={22} fill={driver} />
          <path d="M-22,-4 Q-24,-26 0,-26 Q24,-26 22,-4 Q10,-16 -22,-4 Z" fill={hair} />
          <circle cx={9} cy={-2} r={4} fill={C.ink} />
        </g>
      )}
      <path d={`${P.roof.replace(/^M(-?\d+),(-?\d+)/, (_m, a, b) => `M${+a + 18},${+b - 4}`)}`} stroke="#FFF" strokeWidth={5} opacity={0.35} fill="none" />
      {/* belt line, door seams, handle */}
      <path d={`M${-L / 2 + 20},${-H + 22} L${L / 2 - 30},${-H + 26}`} stroke="#FFF" strokeWidth={6} opacity={0.3} />
      <rect x={-20} y={-H + 6} width={3} height={H - 24} fill={dark} opacity={0.5} />
      {kind !== "roadster" && <rect x={-L / 4 - 10} y={-H + 6} width={3} height={H - 24} fill={dark} opacity={0.4} />}
      <rect x={10} y={-H + 34} width={30} height={6} rx={3} fill={shade(color, 0.3)} />
      {/* lights */}
      <path d={`M${L / 2 - 30},${-H + 24} L${L / 2 - 2},${-H + 36} L${L / 2 - 4},${-H + 46} L${L / 2 - 36},${-H + 38} Z`} fill={C.windowGlow} />
      <rect x={-L / 2} y={-H + 26} width={14} height={18} rx={4} fill={C.tickerRed} />
      {lights > 0 && <path d={`M${L / 2},${-H + 36} L${L / 2 + 420},${-H - 30} L${L / 2 + 420},${-H + 120} Z`} fill={C.windowGlow} opacity={0.18 * lights} />}
      {kind === "gas" && <rect x={-L / 2 - 20} y={-24} width={30} height={8} rx={4} fill={C.steelDark} />}
      {kind === "luxury" && <rect x={L / 2 - 8} y={-H + 40} width={10} height={34} rx={3} fill={C.chrome} />}
      {/* wheels */}
      {[-wx, wx].map((x, i) => (
        <g key={i} transform={`translate(${x},-${wheel - 4})`}>
          <circle r={wheel + 6} fill={shade(color, -0.45)} />
          <circle r={wheel} fill={C.teeBlack} />
          <g transform={`rotate(${roll})`}>
            <circle r={wheel * 0.62} fill={C.chromeDark} />
            {Array.from({ length: 5 }, (_, k) => <rect key={k} x={-4} y={-wheel * 0.6} width={8} height={wheel * 0.6} rx={3} fill={C.chrome} transform={`rotate(${k * 72})`} />)}
            <circle r={wheel * 0.18} fill={C.steelDark} />
          </g>
        </g>
      ))}
      {dust > 0 &&
        Array.from({ length: 6 }, (_, i) => (
          <circle key={`d${i}`} cx={-L / 2 - 30 - i * 40 - ((f * 6) % 40)} cy={-14 - i * 6} r={14 + i * 6} fill={C.cloudShade} opacity={dust * (0.4 - i * 0.06)} />
        ))}
    </g>
  );
};

/** Slow electric golf cart (the 2003 cliche). Origin = ground centre, facing right. */
export const GolfCart: React.FC<{ s?: number; roll?: number; f: number; driver?: string }> = ({ s = 1, roll = 0, f, driver }) => (
  <g transform={`scale(${s})`}>
    <ellipse cx={0} cy={2} rx={180} ry={12} fill="#000" opacity={0.22} />
    <rect x={-150} y={-210} width={300} height={16} rx={6} fill={C.shirtWhiteShade} />
    {[-130, 120].map((x, i) => <rect key={i} x={x} y={-200} width={10} height={130} fill={C.steel} />)}
    <path d="M-160,-30 L-160,-90 L-60,-90 L-40,-60 L140,-60 Q170,-60 170,-30 Z" fill={C.shirtWhite} />
    <rect x={-140} y={-120} width={70} height={36} rx={8} fill={C.mustard} />
    {driver && (
      <g transform="translate(-100,-150)">
        <circle r={24} fill={driver} />
        <circle cx={9} cy={-2} r={4} fill={C.ink} />
      </g>
    )}
    {[-110, 110].map((x, i) => (
      <g key={i} transform={`translate(${x},-24) rotate(${roll})`}>
        <circle r={26} fill={C.teeBlack} />
        <circle r={12} fill={C.steel} />
        <rect x={-2} y={-12} width={4} height={24} fill={C.steelDark} />
      </g>
    ))}
    <g opacity={0.6}>
      {[0, 1, 2].map((i) => <circle key={i} cx={-190 - i * 26} cy={-40 - 6 * Math.sin(f / 10 + i)} r={4} fill={C.steel} />)}
    </g>
  </g>
);

// ───────────────────────────────────────── outdoors
/** Jacaranda tree (Pretoria's purple street trees). Origin = trunk base. */
export const Jacaranda: React.FC<{ x: number; y: number; s?: number; f: number; seed?: number }> = ({ x, y, s = 1, f, seed = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M-16,0 Q-10,-120 -30,-220 L-10,-224 Q8,-130 16,0 Z" fill={C.woodDeep} />
    <path d="M-20,-180 Q-80,-240 -140,-250" stroke={C.woodDeep} strokeWidth={14} fill="none" strokeLinecap="round" />
    <path d="M-14,-200 Q50,-270 130,-280" stroke={C.woodDeep} strokeWidth={14} fill="none" strokeLinecap="round" />
    {Array.from({ length: 18 }, (_, i) => {
      const a = (i / 18) * Math.PI;
      const cx = Math.cos(a) * (150 + 30 * rand(i, seed)) * (i % 2 ? 1 : 0.7);
      const cy = -260 - Math.sin(a) * (110 + 30 * rand(i, seed + 1));
      const r = 60 + 30 * rand(i, seed + 2);
      const sway = 4 * fbm(f / 120 + i * 0.2, seed);
      return (
        <g key={i} transform={`translate(${cx + sway},${cy})`}>
          <circle r={r} fill={C.jacarandaDark} />
          <circle cx={-r * 0.2} cy={-r * 0.2} r={r * 0.78} fill={C.jacaranda} />
          <circle cx={-r * 0.35} cy={-r * 0.4} r={r * 0.32} fill={C.jacarandaLight} opacity={0.7} />
        </g>
      );
    })}
  </g>
);

/** Falling petals or snow-like flakes in an area. */
export const Petals: React.FC<{ f: number; x0: number; x1: number; y0: number; y1: number; n?: number; color?: string; seed?: number; size?: number }> = ({
  f, x0, x1, y0, y1, n = 30, color = C.jacarandaLight, seed = 5, size = 7,
}) => (
  <g>
    {Array.from({ length: n }, (_, i) => {
      const sp = 0.6 + rand(i, seed) * 0.8;
      const yy = y0 + ((rand(i, seed + 1) * (y1 - y0) + f * sp * 1.4) % (y1 - y0));
      const xx = x0 + rand(i, seed + 2) * (x1 - x0) + 30 * Math.sin(f / 50 + i);
      return <ellipse key={i} cx={xx} cy={yy} rx={size} ry={size * 0.55} fill={color} opacity={0.8} transform={`rotate(${(f * 2 + i * 40) % 360} ${xx} ${yy})`} />;
    })}
  </g>
);

/** Onion-dome church silhouette (generic, Moscow). Origin = base centre. */
export const DomeChurch: React.FC<{ s?: number; f: number; snow?: boolean }> = ({ s = 1, snow = true }) => {
  const dome = (x: number, y: number, r: number, col: string, k: number) => (
    <g key={k} transform={`translate(${x},${y})`}>
      <rect x={-r * 0.55} y={0} width={r * 1.1} height={r * 1.6} fill={C.snowWall} />
      {[0.3, 0.9].map((t) => <rect key={t} x={-r * 0.3} y={r * t} width={r * 0.2} height={r * 0.4} rx={r * 0.1} fill={C.steelBlue} />)}
      <path d={`M0,${-r * 1.9} Q${r * 0.2},${-r * 1.3} ${r},${-r * 0.6} Q${r * 1.05},0 0,0 Q${-r * 1.05},0 ${-r},${-r * 0.6} Q${-r * 0.2},${-r * 1.3} 0,${-r * 1.9} Z`} fill={col} />
      {Array.from({ length: 4 }, (_, i) => (
        <path key={i} d={`M0,${-r * 1.9} Q${(i - 1.5) * r * 0.5},${-r * 0.8} ${(i - 1.5) * r * 0.45},0`} stroke={shade(col, -0.25)} strokeWidth={3} fill="none" />
      ))}
      <path d={`M${-r * 0.7},${-r * 0.7} Q${-r * 0.4},${-r * 1.4} 0,${-r * 1.8}`} stroke="#FFF" strokeWidth={4} opacity={0.35} fill="none" />
      <rect x={-2} y={-r * 2.4} width={4} height={r * 0.5} fill={C.domeGold} />
      <rect x={-r * 0.16} y={-r * 2.24} width={r * 0.32} height={4} fill={C.domeGold} />
      {snow && <path d={`M${-r * 0.7},${-r * 0.4} Q0,${-r * 0.75} ${r * 0.7},${-r * 0.4} Q0,${-r * 0.55} ${-r * 0.7},${-r * 0.4} Z`} fill={C.snow} />}
    </g>
  );
  return (
    <g transform={`scale(${s})`}>
      <rect x={-260} y={-260} width={520} height={260} fill={C.snowWall} />
      <rect x={-260} y={-260} width={520} height={14} fill={C.brick} />
      {Array.from({ length: 6 }, (_, i) => <rect key={i} x={-230 + i * 82} y={-200} width={30} height={60} rx={15} fill={C.steelBlue} />)}
      <rect x={-50} y={-110} width={100} height={110} rx={50} fill={C.brickWallDark} />
      {snow && <rect x={-270} y={-268} width={540} height={12} rx={6} fill={C.snow} />}
      {dome(-180, -260, 56, C.domeGreen, 1)}
      {dome(180, -260, 56, C.royalRed, 2)}
      {dome(-80, -330, 62, C.domeGold, 3)}
      {dome(90, -320, 58, C.blueprint, 4)}
      {dome(0, -420, 84, C.domeGreen, 5)}
    </g>
  );
};

// ───────────────────────────────────────── interiors
/** Airliner cabin interior seen from the aisle side: curved wall, windows, seat backs.
 *  `view` is drawn in each window (sky). Origin = top-left of the 1920x1080 frame. */
export const Cabin: React.FC<{ id: string; f: number; sky: string; sky2: string; night?: number; x0?: number; x1?: number; cloudsSpeed?: number }> = ({
  id, f, sky, sky2, night = 0, x0 = -900, x1 = 2900, cloudsSpeed = 2,
}) => {
  const winXs = Array.from({ length: Math.ceil((x1 - x0) / 300) }, (_, i) => x0 + 150 + i * 300);
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-w`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={sky} />
          <stop offset="1" stopColor={sky2} />
        </linearGradient>
        <linearGradient id={`${id}-wall`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={mixHex(C.jetShade, C.nightTop, night * 0.6)} />
          <stop offset="0.5" stopColor={mixHex(C.jetWhite, C.nightTop, night * 0.5)} />
          <stop offset="1" stopColor={mixHex(C.jetShade, C.nightTop, night * 0.6)} />
        </linearGradient>
      </defs>
      <rect x={x0} y={-400} width={x1 - x0} height={1600} fill={`url(#${id}-wall)`} />
      {/* overhead bins */}
      <path d={`M${x0},-60 L${x1},-60 L${x1},120 Q${(x0 + x1) / 2},150 ${x0},120 Z`} fill={mixHex(C.jetWhite, C.nightTop, night * 0.55)} />
      {winXs.map((x, i) => <rect key={`b${i}`} x={x - 148} y={-50} width={4} height={160} fill={C.jetShade} />)}
      <rect x={x0} y={110} width={x1 - x0} height={10} fill={C.steelDark} opacity={0.25} />
      {Array.from({ length: Math.ceil((x1 - x0) / 150) }, (_, i) => <circle key={`l${i}`} cx={x0 + 75 + i * 150} cy={136} r={5} fill={C.windowGlow} opacity={0.5 + 0.4 * night} />)}
      {/* windows with the moving sky */}
      {winXs.map((x, i) => (
        <g key={i}>
          <rect x={x - 66} y={240} width={132} height={186} rx={60} fill={mixHex(C.jetShade, C.nightTop, night * 0.5)} />
          <defs>
            <clipPath id={`${id}-c${i}`}>
              <rect x={x - 50} y={256} width={100} height={154} rx={46} />
            </clipPath>
          </defs>
          <g clipPath={`url(#${id}-c${i})`}>
            <rect x={x - 50} y={256} width={100} height={154} fill={`url(#${id}-w)`} />
            {[0, 1].map((k) => {
              const cx = x - 50 + ((rand(i, k + 3) * 200 - f * cloudsSpeed) % 260 + 260) % 260 - 60;
              return <ellipse key={k} cx={cx} cy={330 + k * 40} rx={50} ry={14} fill={C.cloud} opacity={0.7 - night * 0.4} />;
            })}
            {night > 0.3 && Array.from({ length: 4 }, (_, k) => <circle key={`s${k}`} cx={x - 40 + rand(i * 5 + k, 7) * 80} cy={270 + rand(i * 5 + k, 8) * 60} r={1.6} fill={C.star} />)}
          </g>
          <rect x={x - 50} y={256} width={100} height={30} rx={14} fill={C.jetShade} opacity={0.9} />
          <Gleam x={x} night={night} />
        </g>
      ))}
      {/* side panel and armrest line */}
      <rect x={x0} y={520} width={x1 - x0} height={18} fill={mixHex(C.jetShade, C.nightTop, night * 0.5)} />
    </g>
  );
};
const Gleam: React.FC<{ x: number; night: number }> = ({ x, night }) => <path d={`M${x - 36},300 Q${x - 36},270 ${x - 10},266`} stroke="#FFF" strokeWidth={4} opacity={0.4 - night * 0.2} fill="none" />;

/** Airliner seat seen from the side, facing right. Origin = floor point under the seat front. */
export const SeatSide: React.FC<{ s?: number; color?: string }> = ({ s = 1, color = C.steelBlue }) => (
  <g transform={`scale(${s})`}>
    <rect x={-150} y={-150} width={170} height={56} rx={20} fill={color} />
    <path d="M-170,-150 Q-196,-320 -150,-420 L-110,-420 Q-120,-300 -112,-150 Z" fill={shade(color, 0.08)} />
    <rect x={-176} y={-430} width={80} height={60} rx={20} fill={C.jetWhite} opacity={0.85} />
    <rect x={-120} y={-94} width={12} height={94} fill={C.steelDark} />
    <rect x={-40} y={-94} width={12} height={94} fill={C.steelDark} />
    <rect x={-150} y={-180} width={150} height={14} rx={6} fill={shade(color, -0.2)} />
  </g>
);

/** Industrial robot arm. Origin = base. a1/a2/a3 joint angles (deg). */
export const RobotArm: React.FC<{ s?: number; a1?: number; a2?: number; a3?: number; spark?: number; f?: number; color?: string }> = ({
  s = 1, a1 = -20, a2 = 60, a3 = 30, spark = 0, f = 0, color = C.robotOrange,
}) => (
  <g transform={`scale(${s})`}>
    <rect x={-60} y={-30} width={120} height={30} rx={6} fill={C.steelDark} />
    <rect x={-40} y={-70} width={80} height={44} rx={10} fill={shade(color, -0.2)} />
    <g transform={`translate(0,-70) rotate(${a1})`}>
      <rect x={-22} y={-240} width={44} height={250} rx={20} fill={color} />
      <rect x={-22} y={-240} width={12} height={250} rx={6} fill="#FFF" opacity={0.2} />
      <circle r={30} fill={shade(color, -0.3)} />
      <g transform={`translate(0,-230) rotate(${a2})`}>
        <circle r={26} fill={shade(color, -0.3)} />
        <rect x={-18} y={-200} width={36} height={206} rx={16} fill={color} />
        <rect x={-18} y={-200} width={10} height={206} rx={5} fill="#FFF" opacity={0.2} />
        <g transform={`translate(0,-196) rotate(${a3})`}>
          <circle r={18} fill={C.steelDark} />
          <rect x={-10} y={-60} width={20} height={60} fill={C.steel} />
          <path d="M-20,-60 L-26,-90 M20,-60 L26,-90" stroke={C.steelDark} strokeWidth={8} strokeLinecap="round" />
          {spark > 0 && (
            <g transform="translate(0,-92)">
              <circle r={16} fill={C.plumeCore} opacity={spark} />
              {Array.from({ length: 8 }, (_, i) => {
                const a = (i / 8) * Math.PI * 2 + f * 0.3;
                const d = 20 + 30 * ((f * 0.7 + i * 13) % 10) / 10;
                return <line key={i} x1={0} y1={0} x2={Math.cos(a) * d} y2={Math.sin(a) * d} stroke={C.plume} strokeWidth={3} opacity={spark} />;
              })}
            </g>
          )}
        </g>
      </g>
    </g>
  </g>
);

/** Big white factory tent (sprung structure). Origin = ground centre. */
export const BigTent: React.FC<{ w?: number; h?: number; s?: number; open?: number; glow?: number }> = ({ w = 1400, h = 520, s = 1, open = 1, glow = 0.6 }) => (
  <g transform={`scale(${s})`}>
    <path d={`M${-w / 2},0 L${-w / 2},${-h * 0.45} Q0,${-h * 1.25} ${w / 2},${-h * 0.45} L${w / 2},0 Z`} fill={C.tentWhite} />
    {Array.from({ length: 11 }, (_, i) => {
      const x = -w / 2 + (i * w) / 10;
      return <path key={i} d={`M${x},0 L${x},${-h * 0.45 - Math.sin((i / 10) * Math.PI) * h * 0.55}`} stroke={C.tentShade} strokeWidth={6} />;
    })}
    <path d={`M${-w / 2},${-h * 0.45} Q0,${-h * 1.25} ${w / 2},${-h * 0.45}`} stroke={C.tentShade} strokeWidth={10} fill="none" />
    <path d={`M${-w / 2 + 30},${-h * 0.5} Q${-w * 0.3},${-h * 0.95} ${-w * 0.05},${-h * 1.03}`} stroke="#FFF" strokeWidth={14} opacity={0.5} fill="none" />
    {/* open end showing the lit line */}
    <rect x={-w * 0.3} y={-h * 0.42 * open} width={w * 0.6} height={h * 0.42 * open} fill={C.stageMid} />
    <rect x={-w * 0.3} y={-h * 0.42 * open} width={w * 0.6} height={h * 0.42 * open} fill={C.windowGlow} opacity={0.35 * glow} />
  </g>
);

// ───────────────────────────────────────── small props
export const XmasTree: React.FC<{ s?: number; f: number }> = ({ s = 1, f }) => (
  <g transform={`scale(${s})`}>
    <rect x={-40} y={-40} width={80} height={40} rx={6} fill={C.xmasRed} />
    <rect x={-10} y={-70} width={20} height={34} fill={C.woodDeep} />
    {[0, 1, 2, 3].map((i) => (
      <path key={i} d={`M${-150 + i * 30},${-60 - i * 90} L0,${-200 - i * 90} L${150 - i * 30},${-60 - i * 90} Z`} fill={i % 2 ? C.xmasGreen : shade(C.xmasGreen, -0.1)} />
    ))}
    {Array.from({ length: 22 }, (_, i) => {
      const t = rand(i, 3);
      const yy = -80 - t * 330;
      const half = 140 * (1 - t * 0.85);
      const x = (rand(i, 4) * 2 - 1) * half * 0.8;
      const on = 0.5 + 0.5 * Math.sin(f / 9 + i * 1.7);
      const col = [C.windowGlow, C.xmasRed, C.screenGlow, C.domeGold][i % 4];
      return (
        <g key={i}>
          <circle cx={x} cy={yy} r={14} fill={col} opacity={0.25 * on} />
          <circle cx={x} cy={yy} r={6} fill={col} opacity={0.6 + 0.4 * on} />
        </g>
      );
    })}
    <path d="M0,-470 L10,-444 L36,-444 L15,-428 L23,-402 L0,-418 L-23,-402 L-15,-428 L-36,-444 L-10,-444 Z" fill={C.domeGold} />
  </g>
);

/** Glass jar with `n` coins inside. Origin = base centre. */
export const Jar: React.FC<{ s?: number; n?: number; label?: boolean }> = ({ s = 1, n = 0 }) => (
  <g transform={`scale(${s})`}>
    <ellipse cx={0} cy={2} rx={84} ry={10} fill="#000" opacity={0.2} />
    {Array.from({ length: n }, (_, i) => (
      <g key={i} transform={`translate(${(rand(i, 2) - 0.5) * 80},${-14 - i * 14})`}>
        <ellipse rx={34} ry={9} fill={C.brassDark} />
        <ellipse cy={-4} rx={34} ry={9} fill={C.brass} />
        <ellipse cy={-4} rx={20} ry={4} fill={C.brassLight} opacity={0.6} />
      </g>
    ))}
    <path d="M-70,-200 L-70,-20 Q-70,0 -50,0 L50,0 Q70,0 70,-20 L70,-200 Z" fill={C.screenGlow} opacity={0.18} />
    <path d="M-70,-200 L-70,-20 Q-70,0 -50,0 L50,0 Q70,0 70,-20 L70,-200" stroke={C.chrome} strokeWidth={4} fill="none" opacity={0.7} />
    <rect x={-76} y={-222} width={152} height={26} rx={8} fill={C.steel} />
    <path d="M-50,-180 L-50,-40" stroke="#FFF" strokeWidth={8} opacity={0.4} strokeLinecap="round" />
  </g>
);

/** Half-circle gauge; `v` 0..1. Origin = needle pivot. */
export const Dial: React.FC<{ s?: number; v: number; good?: string; bad?: string }> = ({ s = 1, v, good = C.chartUp, bad = C.chartDown }) => (
  <g transform={`scale(${s})`}>
    <path d="M-150,0 A150,150 0 0 1 150,0 Z" fill={C.teeBlack} />
    {Array.from({ length: 10 }, (_, i) => {
      const a0 = Math.PI + (i / 10) * Math.PI;
      const a1 = Math.PI + ((i + 1) / 10) * Math.PI;
      return <path key={i} d={`M${Math.cos(a0) * 130},${Math.sin(a0) * 130} A130,130 0 0 1 ${Math.cos(a1) * 130},${Math.sin(a1) * 130} L${Math.cos(a1) * 96},${Math.sin(a1) * 96} A96,96 0 0 0 ${Math.cos(a0) * 96},${Math.sin(a0) * 96} Z`} fill={mixHex(bad, good, i / 9)} stroke={C.teeBlack} strokeWidth={3} />;
    })}
    <g transform={`rotate(${-90 + 180 * v})`}>
      <path d="M-8,0 L0,-120 L8,0 Z" fill={C.label} />
    </g>
    <circle r={16} fill={C.steel} />
  </g>
);

/** An original round blue songbird (not any company's mark). Origin = body centre, facing right. */
export const Bird: React.FC<{ s?: number; f: number; flap?: number; seed?: number }> = ({ s = 1, f, flap = 0, seed = 1 }) => {
  const w = flap > 0 ? Math.sin(f / 3 + seed) * 40 * flap : 0;
  return (
    <g transform={`scale(${s})`}>
      <path d={`M-10,-6 Q-60,${-40 - w} -90,${-10 - w * 1.2} Q-50,0 -10,10 Z`} fill={C.birdBlueDark} />
      <ellipse cx={0} cy={0} rx={52} ry={42} fill={C.birdBlue} />
      <ellipse cx={-8} cy={14} rx={34} ry={22} fill={C.snowBlue} opacity={0.8} />
      <path d={`M-40,-10 Q-70,${10 - w} -96,${-4 - w}`} stroke={C.birdBlueDark} strokeWidth={14} strokeLinecap="round" fill="none" />
      <path d="M-46,0 L-80,-14 L-76,10 Z" fill={C.birdBlueDark} />
      <circle cx={22} cy={-12} r={10} fill="#FFF" />
      <circle cx={25} cy={-12} r={5} fill={C.ink} />
      <path d="M46,-2 L66,4 L46,10 Z" fill={C.mustard} />
    </g>
  );
};

/** Smartphone; children drawn on the screen (screen is 120x220, centred). */
export const Phone: React.FC<{ s?: number; children?: React.ReactNode; glow?: number }> = ({ s = 1, children, glow = 1 }) => (
  <g transform={`scale(${s})`}>
    <rect x={-72} y={-130} width={144} height={260} rx={22} fill={C.teeBlack} />
    <rect x={-60} y={-110} width={120} height={220} rx={10} fill={C.screenBlue} />
    <g opacity={glow}>{children}</g>
    <rect x={-20} y={-122} width={40} height={6} rx={3} fill={C.teeBlackShade} />
  </g>
);

/** Whiteboard with marker diagrams (shapes and arrows, no words). Origin = centre. */
export const Whiteboard: React.FC<{ w?: number; h?: number; draw?: number; kind?: "bank" | "pay" | "rocket" | "plan" }> = ({ w = 520, h = 320, draw = 1, kind = "bank" }) => {
  const dash = (len: number) => ({ strokeDasharray: len, strokeDashoffset: len * (1 - clamp(draw)) });
  return (
    <g>
      <rect x={-w / 2 - 12} y={-h / 2 - 12} width={w + 24} height={h + 24} rx={8} fill={C.chrome} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={4} fill={C.shirtWhite} />
      <rect x={-w / 2} y={h / 2 + 8} width={w} height={10} rx={4} fill={C.steel} />
      {kind === "bank" && (
        <g stroke={C.blueprint} strokeWidth={6} fill="none" strokeLinecap="round">
          <path d={`M${-w * 0.3},${h * 0.1} L${-w * 0.3},${-h * 0.15} L${-w * 0.18},${-h * 0.3} L${-w * 0.06},${-h * 0.15} L${-w * 0.06},${h * 0.1} Z`} style={dash(400)} />
          <path d={`M${-w * 0.02},0 L${w * 0.14},0`} stroke={C.tickerRed} style={dash(100)} />
          <rect x={w * 0.16} y={-h * 0.2} width={w * 0.2} height={h * 0.34} rx={6} style={dash(400)} />
          <path d={`M${w * 0.18},${-h * 0.05} L${w * 0.34},${-h * 0.05} M${w * 0.18},${h * 0.04} L${w * 0.3},${h * 0.04}`} style={dash(200)} />
        </g>
      )}
      {kind === "pay" && (
        <g stroke={C.chartUp} strokeWidth={6} fill="none" strokeLinecap="round">
          <circle cx={-w * 0.25} cy={0} r={h * 0.18} style={dash(400)} />
          <circle cx={w * 0.25} cy={0} r={h * 0.18} style={dash(400)} />
          <path d={`M${-w * 0.12},${-h * 0.05} Q0,${-h * 0.25} ${w * 0.12},${-h * 0.05}`} style={dash(300)} />
          <path d={`M${w * 0.12},${h * 0.05} Q0,${h * 0.25} ${-w * 0.12},${h * 0.05}`} style={dash(300)} />
        </g>
      )}
      {kind === "rocket" && (
        <g stroke={C.blueprint} strokeWidth={5} fill="none" strokeLinecap="round">
          <path d={`M0,${-h * 0.4} L${w * 0.05},${-h * 0.25} L${w * 0.05},${h * 0.3} L${-w * 0.05},${h * 0.3} L${-w * 0.05},${-h * 0.25} Z`} style={dash(600)} />
          <path d={`M${-w * 0.35},${-h * 0.2} L${-w * 0.15},${-h * 0.2} M${-w * 0.35},0 L${-w * 0.15},0 M${-w * 0.35},${h * 0.2} L${-w * 0.15},${h * 0.2}`} stroke={C.tickerRed} style={dash(300)} />
          <path d={`M${w * 0.15},${h * 0.25} L${w * 0.35},${-h * 0.25}`} stroke={C.chartUp} style={dash(300)} />
        </g>
      )}
      {kind === "plan" && (
        <g stroke={C.blueprint} strokeWidth={6} fill="none" strokeLinecap="round">
          <path d={`M${-w * 0.38},${h * 0.3} L${-w * 0.38},${h * 0.1} L${-w * 0.1},${h * 0.1} L${-w * 0.1},${-h * 0.08} L${w * 0.16},${-h * 0.08} L${w * 0.16},${-h * 0.28} L${w * 0.4},${-h * 0.28}`} style={dash(900)} />
        </g>
      )}
    </g>
  );
};

/** The pixel space game on a monitor: a ship, invaders, shots. Drawn in a w x h box centred. */
export const PixelGame: React.FC<{ f: number; w?: number; h?: number; on?: number }> = ({ f, w = 300, h = 220, on = 1 }) => {
  const px = w / 40;
  const shipX = Math.sin(f / 30) * w * 0.3;
  return (
    <g opacity={on}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} fill={C.spaceTop} />
      {Array.from({ length: 14 }, (_, i) => <rect key={i} x={-w / 2 + rand(i, 3) * w} y={-h / 2 + ((rand(i, 4) * h + f * 1.5) % h)} width={px * 0.4} height={px * 0.4} fill={C.star} />)}
      {Array.from({ length: 6 }, (_, i) => {
        const x = -w * 0.35 + i * w * 0.14 + Math.sin(f / 20) * w * 0.05;
        const y = -h * 0.3 + (i % 2) * px * 3;
        return (
          <g key={`a${i}`} transform={`translate(${x},${y})`}>
            <rect x={-px * 1.5} y={-px} width={px * 3} height={px * 2} fill={C.gpuGreen} />
            <rect x={-px * 2} y={0} width={px} height={px} fill={C.gpuGreen} />
            <rect x={px} y={0} width={px} height={px} fill={C.gpuGreen} />
            <rect x={-px * 0.8} y={-px * 0.5} width={px * 0.6} height={px * 0.6} fill={C.spaceTop} />
            <rect x={px * 0.2} y={-px * 0.5} width={px * 0.6} height={px * 0.6} fill={C.spaceTop} />
          </g>
        );
      })}
      <g transform={`translate(${shipX},${h * 0.32})`}>
        <rect x={-px * 2} y={0} width={px * 4} height={px} fill={C.screenGlow} />
        <rect x={-px} y={-px} width={px * 2} height={px} fill={C.screenGlow} />
        <rect x={-px * 0.5} y={-px * 2} width={px} height={px} fill={C.label} />
      </g>
      {Array.from({ length: 3 }, (_, i) => {
        const t = ((f + i * 20) % 60) / 60;
        return <rect key={`s${i}`} x={Math.sin((f - t * 60 + i * 20) / 30) * w * 0.3 - px * 0.2} y={h * 0.3 - t * h * 0.6} width={px * 0.4} height={px * 1.4} fill={C.plume} />;
      })}
    </g>
  );
};

/** Charging stall. Origin = ground. */
export const ChargerStall: React.FC<{ s?: number; f: number; on?: number }> = ({ s = 1, f, on = 1 }) => (
  <g transform={`scale(${s})`}>
    <rect x={-34} y={-210} width={68} height={210} rx={30} fill={C.evWhite} />
    <rect x={-34} y={-210} width={68} height={70} rx={30} fill={C.evRed} />
    <rect x={-20} y={-120} width={8} height={90} rx={4} fill={C.screenGlow} opacity={0.4 + 0.5 * on * (0.5 + 0.5 * Math.sin(f / 12))} />
    <path d="M30,-90 Q90,-80 100,-20" stroke={C.teeBlack} strokeWidth={10} fill="none" strokeLinecap="round" />
  </g>
);

/** Concentric radio waves for over-the-air updates. Origin = source. */
export const Waves: React.FC<{ f: number; s?: number; on?: number; color?: string }> = ({ f, s = 1, on = 1, color = C.screenGlow }) => (
  <g transform={`scale(${s})`} opacity={on}>
    {[0, 1, 2, 3].map((i) => {
      const t = ((f / 40 + i / 4) % 1);
      return <path key={i} d={`M${-60 - t * 140},${-20 - t * 60} Q0,${-110 - t * 180} ${60 + t * 140},${-20 - t * 60}`} stroke={color} strokeWidth={8} fill="none" strokeLinecap="round" opacity={(1 - t) * 0.9} />;
    })}
  </g>
);

/** Confetti rain. */
export const Confetti: React.FC<{ f: number; t0: number; x0: number; x1: number; y0: number; y1: number; n?: number; seed?: number }> = ({ f, t0, x0, x1, y0, y1, n = 80, seed = 9 }) => {
  if (f < t0) return null;
  const cols = [C.mustard, C.tickerRed, C.screenGlow, C.chartUp, C.label, C.jacaranda];
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const t = f - t0 - rand(i, seed) * 40;
        if (t < 0) return null;
        const y = y0 + t * (2.2 + rand(i, seed + 1) * 2);
        if (y > y1) return null;
        const x = x0 + rand(i, seed + 2) * (x1 - x0) + 30 * Math.sin(t / 14 + i);
        return <rect key={i} x={x} y={y} width={14} height={8} fill={cols[i % cols.length]} transform={`rotate(${t * 8 + i * 30} ${x} ${y})`} />;
      })}
    </g>
  );
};

/** Open briefcase full of banknotes. Origin = base centre. */
export const Briefcase: React.FC<{ s?: number; open?: number }> = ({ s = 1, open = 1 }) => (
  <g transform={`scale(${s})`}>
    <ellipse cx={0} cy={4} rx={170} ry={14} fill="#000" opacity={0.22} />
    <rect x={-150} y={-100 - 96 * open} width={300} height={96 * open + 10} rx={12} fill={shade(C.leather, 0.15)} />
    <rect x={-136} y={-88 - 96 * open} width={272} height={Math.max(0, 96 * open - 18)} rx={8} fill={C.leatherShade} opacity={open} />
    <rect x={-150} y={-100} width={300} height={100} rx={12} fill={C.leather} />
    {open > 0.3 &&
      Array.from({ length: 6 }, (_, i) => (
        <g key={i} transform={`translate(${-110 + (i % 3) * 80},${-110 - Math.floor(i / 3) * 18})`}>
          <rect x={-36} y={-12} width={72} height={30} rx={3} fill={C.money} />
          <rect x={-36} y={-12} width={72} height={6} fill={C.moneyLight} />
          <rect x={-6} y={-12} width={12} height={30} fill={C.paper} opacity={0.8} />
        </g>
      ))}
    <rect x={-30} y={-118} width={60} height={14} rx={6} fill={C.brass} opacity={1 - open} />
  </g>
);

/** Hospital bed. Origin = floor under the bed centre. */
export const HospitalBed: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <rect x={-300} y={-160} width={600} height={26} rx={8} fill={C.steel} />
    {[-280, 270].map((x, i) => <rect key={i} x={x} y={-150} width={12} height={150} fill={C.steelDark} />)}
    <rect x={-320} y={-320} width={20} height={190} rx={8} fill={C.steel} />
    {[-290, 290].map((x, i) => <circle key={`w${i}`} cx={x} cy={-8} r={10} fill={C.teeBlack} />)}
    <rect x={-300} y={-200} width={600} height={46} rx={18} fill={C.shirtWhite} />
  </g>
);

/** Concrete stairs rising to the right. Origin = bottom-left. */
export const Stairs: React.FC<{ n?: number; step?: number; rise?: number; color?: string }> = ({ n = 8, step = 90, rise = 48, color = C.stone }) => (
  <g>
    {Array.from({ length: n }, (_, i) => (
      <g key={i}>
        <rect x={i * step} y={-(i + 1) * rise} width={(n - i) * step} height={rise} fill={shade(color, -0.04 * (i % 2))} />
        <rect x={i * step} y={-(i + 1) * rise} width={(n - i) * step} height={6} fill="#FFF" opacity={0.25} />
      </g>
    ))}
    <path d={`M0,-90 L${n * step},${-n * rise - 90}`} stroke={C.steelDark} strokeWidth={8} strokeLinecap="round" />
    {Array.from({ length: n / 2 }, (_, i) => <rect key={`p${i}`} x={i * step * 2 + 20} y={-i * rise * 2 - 90} width={6} height={90} fill={C.steelDark} />)}
  </g>
);

/** Dumpster / skip. Origin = ground centre. */
export const Skip: React.FC<{ s?: number; color?: string }> = ({ s = 1, color = C.hazard }) => (
  <g transform={`scale(${s})`}>
    <path d="M-300,-220 L300,-220 L250,0 L-250,0 Z" fill={color} />
    <path d="M-300,-220 L300,-220 L296,-200 L-296,-200 Z" fill={shade(color, 0.2)} />
    {[-150, 0, 150].map((x) => <rect key={x} x={x - 8} y={-200} width={16} height={200} fill={shade(color, -0.2)} />)}
    {[-200, 200].map((x) => <circle key={x} cx={x} cy={4} r={16} fill={C.teeBlack} />)}
  </g>
);

/** Brain-computer chip (a coin-sized implant) with threads. Origin = centre. */
export const BrainChip: React.FC<{ s?: number; f: number; glow?: number }> = ({ s = 1, f, glow = 1 }) => (
  <g transform={`scale(${s})`}>
    <path d="M-110,0 Q-120,-90 -40,-110 Q0,-140 50,-112 Q120,-100 116,-10 Q120,70 50,90 Q0,110 -50,92 Q-120,80 -110,0 Z" fill={C.coralBlouse} />
    {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M${-90 + i * 34},-90 Q${-70 + i * 34},0 ${-90 + i * 34},80`} stroke={shade(C.coralBlouse, -0.2)} strokeWidth={5} fill="none" />)}
    <circle cx={10} cy={-10} r={34} fill={C.chrome} />
    <circle cx={10} cy={-10} r={22} fill={C.steel} />
    <circle cx={10} cy={-10} r={50} fill={C.screenGlow} opacity={0.25 * glow * (0.6 + 0.4 * Math.sin(f / 10))} />
  </g>
);

/** Tunnel boring machine face. Origin = centre. */
export const BorerFace: React.FC<{ r?: number; f: number; spin?: number }> = ({ r = 200, f, spin = 1 }) => (
  <g>
    <circle r={r * 1.15} fill={C.stoneDark} />
    <circle r={r} fill={C.hazard} />
    <g transform={`rotate(${f * 2 * spin})`}>
      {Array.from({ length: 6 }, (_, i) => <rect key={i} x={-10} y={-r} width={20} height={r} fill={shade(C.hazard, -0.3)} transform={`rotate(${i * 60})`} />)}
      {Array.from({ length: 18 }, (_, i) => <circle key={`c${i}`} cx={Math.cos(i) * r * (0.3 + (i % 3) * 0.22)} cy={Math.sin(i) * r * (0.3 + (i % 3) * 0.22)} r={12} fill={C.steelDark} />)}
    </g>
    <circle r={r * 0.16} fill={C.steelDark} />
  </g>
);

/** Chat speech bubble from the assistant (dots, no words). Origin = centre. */
export const ChatBubble: React.FC<{ w?: number; h?: number; f: number; color?: string; dots?: boolean; lines?: number }> = ({ w = 260, h = 120, f, color = C.label, dots = true, lines = 0 }) => (
  <g>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2.6} fill={color} />
    <path d={`M${-w / 2 + 30},${h / 2 - 10} L${-w / 2 + 10},${h / 2 + 30} L${-w / 2 + 70},${h / 2 - 6} Z`} fill={color} />
    {dots && [-1, 0, 1].map((d) => <circle key={d} cx={d * 40} cy={0} r={12} fill={C.steelDark} opacity={0.4 + 0.6 * clamp(Math.sin(f / 8 - d))} />)}
    {Array.from({ length: lines }, (_, i) => <rect key={i} x={-w / 2 + 30} y={-h / 2 + 26 + i * 24} width={(w - 60) * (i === lines - 1 ? 0.6 : 1)} height={10} rx={5} fill={C.steelDark} opacity={0.35} />)}
  </g>
);

/** A wall calendar page with crossed-off day boxes (no words). Origin = centre. */
export const CalendarGrid: React.FC<{ w?: number; h?: number; crossed?: number; ring?: number; color?: string }> = ({ w = 200, h = 220, crossed = 0, ring = -1, color = C.tickerRed }) => (
  <g>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={8} fill={C.paper} />
    <rect x={-w / 2} y={-h / 2} width={w} height={h * 0.2} rx={8} fill={color} />
    {Array.from({ length: 28 }, (_, i) => {
      const cx = -w / 2 + 18 + (i % 7) * ((w - 36) / 6);
      const cy = -h / 2 + h * 0.3 + Math.floor(i / 7) * ((h * 0.62) / 4);
      return (
        <g key={i}>
          <rect x={cx - 9} y={cy - 9} width={18} height={18} rx={3} fill={C.paperShade} />
          {i < crossed && <path d={`M${cx - 7},${cy - 7} L${cx + 7},${cy + 7} M${cx + 7},${cy - 7} L${cx - 7},${cy + 7}`} stroke={C.ink} strokeWidth={3} opacity={0.7} />}
          {i === ring && <circle cx={cx} cy={cy} r={15} fill="none" stroke={color} strokeWidth={4} />}
        </g>
      );
    })}
  </g>
);

/** Stock-style trading board with a moving line and candles (no numbers). Origin = centre. */
export const TradeBoard: React.FC<{ w?: number; h?: number; f: number; trend?: number; t?: number; seed?: number }> = ({ w = 700, h = 360, f, trend = 1, t = 1, seed = 3 }) => {
  const n = 28;
  const pts = Array.from({ length: n }, (_, i) => {
    const u = i / (n - 1);
    const base = trend >= 0 ? u * u : 1 - u * 0.95;
    return [-w / 2 + 40 + u * (w - 80), h / 2 - 40 - (h - 90) * clamp(0.08 + 0.84 * Math.abs(trend) * base + 0.06 * noise1(i * 0.7, seed))] as const;
  });
  const vis = Math.max(2, Math.floor(n * clamp(t)));
  const col = trend >= 0 ? C.tickerGreen : C.tickerRed;
  return (
    <g>
      <rect x={-w / 2 - 14} y={-h / 2 - 14} width={w + 28} height={h + 28} rx={14} fill={C.stageDark} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={6} fill={C.stageMid} />
      {Array.from({ length: 5 }, (_, i) => <rect key={i} x={-w / 2} y={-h / 2 + (i + 1) * (h / 6)} width={w} height={2} fill={C.screenGlow} opacity={0.08} />)}
      {pts.slice(0, vis).map(([x, y], i) => (i % 2 === 0 ? <rect key={`c${i}`} x={x - 6} y={y - 10} width={12} height={22} rx={2} fill={col} opacity={0.35} /> : null))}
      <path d={`M${pts.slice(0, vis).map(([x, y]) => `${x},${y}`).join(" L")}`} stroke={col} strokeWidth={8} fill="none" strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={pts[vis - 1][0]} cy={pts[vis - 1][1]} r={12 + 3 * Math.sin(f / 6)} fill={col} />
    </g>
  );
};

/** Raw material block (metal ingot or carbon sheet). Origin = base centre. */
export const Ingot: React.FC<{ s?: number; color: string; hi?: string; weave?: boolean }> = ({ s = 1, color, hi, weave }) => (
  <g transform={`scale(${s})`}>
    <ellipse cx={0} cy={2} rx={90} ry={10} fill="#000" opacity={0.2} />
    <path d="M-80,0 L-60,-60 L60,-60 L80,0 Z" fill={color} />
    <path d="M-60,-60 L60,-60 L50,-74 L-50,-74 Z" fill={hi ?? shade(color, 0.25)} />
    <path d="M-50,-50 L-30,-50" stroke="#FFF" strokeWidth={6} opacity={0.4} strokeLinecap="round" />
    {weave && Array.from({ length: 6 }, (_, i) => <path key={i} d={`M${-70 + i * 26},-4 L${-50 + i * 26},-58`} stroke="#FFF" strokeWidth={3} opacity={0.15} />)}
  </g>
);

/** Price tag on a string (no text); `w` scales its size. Origin = hole. */
export const PriceTag: React.FC<{ w?: number; color?: string }> = ({ w = 1, color = C.paper }) => (
  <g transform={`scale(${w})`}>
    <path d="M0,0 L40,-30 L200,-30 L200,30 L40,30 Z" fill={color} />
    <circle cx={30} cy={0} r={8} fill={C.ink} opacity={0.6} />
    {[0, 1, 2].map((i) => <rect key={i} x={70 + i * 40} y={-8} width={26} height={16} rx={4} fill={C.ink} opacity={0.35} />)}
  </g>
);

/** Stack of share certificates. Origin = base centre. */
export const ShareStack: React.FC<{ s?: number; n?: number }> = ({ s = 1, n = 6 }) => (
  <g transform={`scale(${s})`}>
    {Array.from({ length: n }, (_, i) => (
      <g key={i} transform={`translate(${(rand(i, 4) - 0.5) * 12},${-i * 10}) rotate(${(rand(i, 5) - 0.5) * 4})`}>
        <rect x={-110} y={-10} width={220} height={10} fill={C.paperShade} />
        <rect x={-110} y={-14} width={220} height={6} fill={C.paper} />
      </g>
    ))}
    <g transform={`translate(0,${-n * 10 - 70})`}>
      <rect x={-110} y={-60} width={220} height={130} rx={4} fill={C.paper} />
      <rect x={-96} y={-46} width={192} height={102} rx={2} fill="none" stroke={C.moneyDark} strokeWidth={4} />
      <circle cx={60} cy={26} r={18} fill={C.tickerRed} opacity={0.8} />
      {[0, 1, 2].map((i) => <rect key={i} x={-78} y={-26 + i * 22} width={i === 2 ? 70 : 120} height={8} rx={4} fill={C.moneyDark} opacity={0.5} />)}
    </g>
  </g>
);

/** Plain door that can swing shut (`open` 0 closed .. 1 open). Origin = bottom-left corner. */
export const ShopDoor: React.FC<{ w?: number; h?: number; open?: number; color?: string }> = ({ w = 140, h = 260, open = 0, color = C.woodDark }) => (
  <g>
    <rect x={-8} y={-h - 8} width={w + 16} height={h + 8} fill={shade(color, -0.3)} />
    <rect x={0} y={-h} width={w} height={h} fill={C.stageDark} />
    <g transform={`translate(0,0) scale(${1 - 0.8 * open},1)`}>
      <rect x={0} y={-h} width={w} height={h} fill={color} />
      <rect x={16} y={-h + 20} width={w - 32} height={h * 0.4} rx={4} fill={C.screenBlue} opacity={0.6} />
      <circle cx={w - 20} cy={-h / 2} r={7} fill={C.brass} />
    </g>
  </g>
);

/** A floating gold coin flipping; origin = centre. */
export const FlipCoin: React.FC<{ r?: number; f: number; seed?: number }> = ({ r = 30, f, seed = 1 }) => {
  const sx = Math.cos(f / 6 + seed);
  return (
    <g transform={`scale(${Math.abs(sx) * 0.9 + 0.1},1)`}>
      <circle r={r} fill={C.brassDark} />
      <circle r={r * 0.86} fill={sx > 0 ? C.brass : C.brassLight} />
      <circle r={r * 0.6} fill="none" stroke={C.brassDark} strokeWidth={3} opacity={0.6} />
    </g>
  );
};

/** Pile of gold coins (a mound). Origin = base centre. */
export const CoinMound: React.FC<{ w?: number; h?: number; seed?: number }> = ({ w = 600, h = 240, seed = 2 }) => (
  <g>
    <path d={`M${-w / 2},0 Q${-w / 4},${-h * 0.9} 0,${-h} Q${w / 4},${-h * 0.9} ${w / 2},0 Z`} fill={C.brassDark} />
    {Array.from({ length: Math.round(w / 9) }, (_, i) => {
      const u = rand(i, seed) * 2 - 1;
      const top = -h * (1 - u * u) * 0.98;
      const y = top * rand(i, seed + 1) * 0.95 + top * 0.05;
      return (
        <g key={i} transform={`translate(${u * w * 0.48},${y})`}>
          <ellipse rx={22} ry={7} fill={C.brassDark} />
          <ellipse cy={-3} rx={22} ry={7} fill={rand(i, seed + 2) > 0.5 ? C.brass : C.brassLight} />
        </g>
      );
    })}
  </g>
);

/** Open book held at the chest, pages fanning slightly. Origin = spine bottom centre. */
export const OpenBook: React.FC<{ s?: number; f?: number; cover?: string; art?: "rocket" | "planet" | "text" }> = ({ s = 1, f = 0, cover = C.blueprint, art = "text" }) => (
  <g transform={`scale(${s})`}>
    <path d="M0,0 L-118,-14 L-120,-150 L0,-136 Z" fill={shade(cover, -0.1)} />
    <path d="M0,0 L118,-14 L120,-150 L0,-136 Z" fill={cover} />
    <path d="M0,-6 L-108,-20 L-110,-146 L0,-132 Z" fill={C.paper} />
    <path d="M0,-6 L108,-20 L110,-146 L0,-132 Z" fill={shade(C.paper, -0.04)} />
    {Array.from({ length: 6 }, (_, i) => (
      <g key={i}>
        <rect x={-96} y={-120 + i * 16} width={78} height={5} rx={2} fill={C.ink} opacity={0.18} transform={`skewY(7)`} />
        {!(art !== "text" && i < 4) && <rect x={18} y={-130 + i * 16} width={78} height={5} rx={2} fill={C.ink} opacity={0.18} transform={`skewY(-7)`} />}
      </g>
    ))}
    {art === "rocket" && (
      <g transform="translate(58,-96) rotate(-12)">
        <path d="M0,-34 Q10,-16 8,14 L-8,14 Q-10,-16 0,-34 Z" fill={C.tickerRed} />
        <path d="M-8,10 L-16,22 L-8,18 Z M8,10 L16,22 L8,18 Z" fill={C.blueprint} />
        <path d="M-4,16 Q0,28 4,16 Z" fill={C.plume} />
      </g>
    )}
    {art === "planet" && (
      <g transform="translate(58,-96)">
        <circle r={22} fill={C.marsRed} />
        <ellipse rx={36} ry={8} fill="none" stroke={C.mustard} strokeWidth={4} transform="rotate(-18)" />
      </g>
    )}
    {/* a page turning */}
    <path d={`M0,-6 Q${50 + 30 * Math.sin(f / 30)},${-30} ${80 + 20 * Math.sin(f / 30)},-24 L${82 + 20 * Math.sin(f / 30)},-150 Q50,-150 0,-136 Z`} fill={C.paper} opacity={0.6 * (0.5 + 0.5 * Math.sin(f / 30))} />
  </g>
);

/** Magazine with cover art (rocket over a grid; no words). Origin = centre. */
export const Magazine: React.FC<{ s?: number; open?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <rect x={-104} y={-140} width={216} height={290} rx={4} fill="#000" opacity={0.2} />
    <rect x={-110} y={-146} width={220} height={290} rx={4} fill={C.mustard} />
    <rect x={-96} y={-96} width={192} height={220} fill={C.spaceTop} />
    {Array.from({ length: 6 }, (_, i) => <rect key={i} x={-96} y={-70 + i * 34} width={192} height={2} fill={C.gpuGreen} opacity={0.3} />)}
    <g transform="translate(0,20) rotate(20)">
      <path d="M0,-70 Q20,-30 16,30 L-16,30 Q-20,-30 0,-70 Z" fill={C.label} />
      <path d="M-16,22 L-34,46 L-16,38 Z M16,22 L34,46 L16,38 Z" fill={C.tickerRed} />
      <path d="M-10,34 Q0,70 10,34 Z" fill={C.plume} />
    </g>
    <rect x={-96} y={-136} width={192} height={30} rx={3} fill={C.tickerRed} />
    {Array.from({ length: 5 }, (_, i) => <circle key={`s${i}`} cx={-70 + i * 36} cy={-56 + (i % 2) * 20} r={3} fill={C.star} />)}
  </g>
);

/** Small passport booklet. Origin = centre. */
export const Passport: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <rect x={-34} y={-46} width={68} height={92} rx={6} fill={C.royalRed} />
    <rect x={-34} y={-46} width={8} height={92} rx={3} fill={C.lacquer} />
    <circle cx={4} cy={-8} r={16} fill="none" stroke={C.domeGold} strokeWidth={4} />
    <rect x={-14} y={20} width={36} height={6} rx={3} fill={C.domeGold} />
  </g>
);

/** Army helmet. Origin = rim centre. */
export const Helmet: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <path d="M-90,0 Q-90,-90 0,-96 Q90,-90 90,0 Z" fill={C.oliveCloth} />
    <path d="M-110,0 L110,0 L100,12 L-100,12 Z" fill={shade(C.oliveCloth, -0.25)} />
    <path d="M-60,-50 Q-30,-80 10,-84" stroke="#FFF" strokeWidth={8} opacity={0.25} fill="none" strokeLinecap="round" />
  </g>
);

/** Ambulance-style flashing light bar. Origin = centre. */
export const FlashBar: React.FC<{ f: number; s?: number }> = ({ f, s = 1 }) => {
  // smooth alternation (no stepped frames)
  const a = 0.5 + 0.5 * Math.sin(f / 5);
  return (
    <g transform={`scale(${s})`}>
      <rect x={-70} y={-16} width={140} height={32} rx={14} fill={C.steelDark} />
      <rect x={-64} y={-12} width={60} height={24} rx={10} fill={C.tickerRed} opacity={0.35 + 0.65 * a} />
      <rect x={4} y={-12} width={60} height={24} rx={10} fill={C.screenBlue} opacity={1 - 0.65 * a} />
      <circle cx={-34} cy={0} r={90} fill={C.tickerRed} opacity={0.04 + 0.14 * a} />
      <circle cx={34} cy={0} r={90} fill={C.screenGlow} opacity={0.18 - 0.14 * a} />
    </g>
  );
};

/** Rugby goal posts. Origin = base centre. */
export const RugbyPosts: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    {[-120, 120].map((x) => <rect key={x} x={x - 7} y={-560} width={14} height={560} fill={C.shirtWhite} />)}
    <rect x={-120} y={-200} width={240} height={12} fill={C.shirtWhite} />
    {[-120, 120].map((x) => <rect key={`p${x}`} x={x - 16} y={-150} width={32} height={150} rx={6} fill={C.royalRed} />)}
  </g>
);

/** Rugby ball. Origin = centre. */
export const RugbyBall: React.FC<{ s?: number; rot?: number }> = ({ s = 1, rot = 0 }) => (
  <g transform={`rotate(${rot}) scale(${s})`}>
    <ellipse rx={40} ry={24} fill={C.brownCloth} />
    <path d="M-20,-4 L20,-4" stroke={C.shirtWhite} strokeWidth={4} />
    {[-12, -4, 4, 12].map((x) => <path key={x} d={`M${x},-9 L${x},1`} stroke={C.shirtWhite} strokeWidth={3} />)}
    <ellipse cx={-14} cy={-10} rx={12} ry={5} fill="#FFF" opacity={0.2} />
  </g>
);
