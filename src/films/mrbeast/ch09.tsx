// Chapter 9, the first big mistake (sentences 88-103): the ad-revenue ceiling, the delivery-only
// burger chain in borrowed kitchens, the mall opening, raw patties and soggy fries, the lawsuit and
// the countersuit, the lesson, then the in-house chocolate brand on store shelves.
import React from "react";
import { E, clamp, rand, shade } from "../../lib/anim";
import { Beats } from "./beat";
import { PillCharacter, PillDesign, pillHead, stroll } from "../putin/rig";
import { Planes, stage } from "../putin/sets";
import { Bloom, Floor, Motes2, Sheet, Shot, VGrad, drift, shake } from "../putin/shot";
import { Citizen, InsertHand } from "../putin/things";
import { LL, Proj } from "../putin/globe";
import { gview } from "../putin/globe";
import { CounterOnPlinth } from "./ch01";
import { ChocBar, store } from "./ch03";
import { calendarInsert } from "./ch07";
import { CREW, J5 } from "./cast";
import { WGlobe } from "./geo";
import { CH, P } from "./palette";
import { Calendar, FitWord, Phone, roll } from "./props";
import { BED, bedroom, counterStage, screenInsert, tableTop } from "./sets";

const N = CH.mistake;

// ------------------------------------------------------------------ cast helpers
export const COOK = (i: number): PillDesign => ({ ...CREW(i + 3), id: `cook${i}`, outfit: "coat", cloth: "#F4F1EA", shirt: "#E9E6E0", pants: "#3B4252" });
const LAWYER = (i: number): PillDesign => ({ ...CREW(i + 1), id: `law${i}`, outfit: "suit", cloth: ["#2B3242", "#3B3F4A", "#4A3F3A"][i % 3], shirt: "#EEF1F4", pants: ["#2B3242", "#3B3F4A", "#4A3F3A"][i % 3], shoes: P.shoe });
const RIDER = (i: number): PillDesign => ({ ...CREW(i + 5), id: `rider${i}`, outfit: "jacket", cloth: ["#E2574C", "#2F80ED", "#3FA34D"][i % 3], pants: "#2B3242" });

/** A white cook's cap at a head (wx, wy, r). */
const CookCap: React.FC<{ wx: number; wy: number; r: number }> = ({ wx, wy, r }) => (
  <g transform={`translate(${wx},${wy - r * 0.78})`}>
    <rect x={-r * 0.8} y={-r * 0.25} width={r * 1.6} height={r * 0.35} rx={r * 0.1} fill="#FFFFFF" />
    <ellipse cx={0} cy={-r * 0.5} rx={r * 0.85} ry={r * 0.45} fill="#F4F1EA" />
  </g>
);

/** A light hairnet cap at a head. */
export const Hairnet: React.FC<{ wx: number; wy: number; r: number }> = ({ wx, wy, r }) => (
  <path d={`M${wx - r * 0.98},${wy - r * 0.25} Q${wx},${wy - r * 1.5} ${wx + r * 0.98},${wy - r * 0.25} Q${wx},${wy - r * 0.55} ${wx - r * 0.98},${wy - r * 0.25} Z`} fill="#DDE7F0" opacity={0.92} />
);

// ------------------------------------------------------------------ props
/** A burger, origin = bottom centre; `raw` turns the patty pink; `melt` 0..1 slumps it. */
const Burger: React.FC<{ s?: number; raw?: number; melt?: number }> = ({ s = 1, raw = 0, melt = 0 }) => (
  <g transform={`scale(${s},${s * (1 - 0.55 * melt)})`}>
    <path d="M-120,0 Q-120,-30 -110,-34 L110,-34 Q120,-30 120,0 Z" fill="#D9A15A" />
    <rect x={-128} y={-62} width={256} height={30} rx={14} fill={raw ? "#E79AA0" : "#6B3E2A"} />
    {raw > 0 && <rect x={-110} y={-56} width={220} height={8} rx={4} fill="#F4C3C6" />}
    <path d={`M-130,-62 L130,-62 L${120 + 12 * melt},-48 L${90 + 20 * melt},${-58 + 30 * melt} L60,-48 L20,${-60 + 40 * melt} L-20,-48 L-60,${-58 + 20 * melt} L-100,-48 Z`} fill="#F2C14E" />
    <path d="M-124,-72 Q-60,-62 0,-72 Q60,-62 124,-72 L120,-62 L-120,-62 Z" fill="#7BA05B" />
    <path d="M-122,-72 Q-122,-170 0,-176 Q122,-170 122,-72 Z" fill="#E0A85E" />
    <path d="M-100,-110 Q-80,-160 0,-164 Q-60,-150 -84,-104 Z" fill="#FFFFFF" opacity={0.2} />
    {[-60, -20, 30, 70, 0, -40, 50].map((x, i) => <ellipse key={i} cx={x} cy={-130 - (i % 3) * 12} rx={5} ry={3} fill="#FFF4E0" />)}
  </g>
);

/** A carton of fries, origin = bottom centre; `limp` 0..1 droops them. */
const Fries: React.FC<{ s?: number; limp?: number; color?: string }> = ({ s = 1, limp = 0, color = N.neon }) => (
  <g transform={`scale(${s})`}>
    {Array.from({ length: 9 }, (_, i) => {
      const x = -60 + i * 15;
      const a = limp * (i % 2 ? 50 : -50) * (0.6 + 0.4 * rand(i, 3));
      return <rect key={i} x={-7} y={-150 - 20 * rand(i, 4)} width={14} height={140} rx={6} fill={limp ? "#D9C27A" : "#F2C14E"} transform={`translate(${x},-40) rotate(${a},0,-10)`} />;
    })}
    <path d="M-80,-100 L80,-100 L64,0 L-64,0 Z" fill={color} />
    <path d="M-80,-100 Q0,-70 80,-100 L76,-84 Q0,-56 -76,-84 Z" fill={shade(color, -0.2)} />
  </g>
);

/** A cardboard box, origin = bottom centre; `lid` 0..1 lifts it; a plain word on the front. */
const Box: React.FC<{ word?: string; lid?: number; w?: number; h?: number }> = ({ word, lid = 0, w = 520, h = 340 }) => (
  <g>
    <rect x={-w / 2} y={-h} width={w} height={h} rx={10} fill="#C9A27A" />
    <rect x={-w / 2} y={-h} width={w * 0.18} height={h} fill="#FFFFFF" opacity={0.08} />
    <rect x={-w * 0.06} y={-h} width={w * 0.12} height={h * 0.35} fill="#E6D3A8" opacity={0.7} />
    {word && <FitWord x={0} y={-h * 0.38} text={word} w={w * 0.7} size={h * 0.24} color="#5B3A29" weight={800} />}
    <g transform={`translate(0,${-h - 220 * lid}) rotate(${-8 * lid})`}>
      <rect x={-w / 2 - 14} y={-44} width={w + 28} height={50} rx={8} fill="#B08A62" />
      <rect x={-w * 0.06} y={-44} width={w * 0.12} height={50} fill="#E6D3A8" opacity={0.7} />
    </g>
  </g>
);

/** A pen, nib at (0, 0), angled; colour. */
const Pen: React.FC<{ color?: string; rot?: number }> = ({ color = "#2F80ED", rot = 35 }) => (
  <g transform={`rotate(${rot})`}>
    <path d="M-10,-6 L10,-6 L0,10 Z" fill="#3A3F52" transform="rotate(180) translate(0,-2)" />
    <rect x={-14} y={-240} width={28} height={232} rx={9} fill={color} />
    <rect x={-14} y={-240} width={28} height={50} rx={9} fill={shade(color, -0.25)} />
  </g>
);

/** A delivery bag (plain). Origin = bottom centre. */
const Bag: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <rect x={-50} y={-90} width={100} height={90} rx={6} fill="#D9B98A" />
    <path d="M-50,-90 L-36,-104 L36,-104 L50,-90 Z" fill="#C9A27A" />
    <path d="M-20,-96 Q0,-130 20,-96" stroke="#8A6A4E" strokeWidth={6} fill="none" />
    <circle cx={0} cy={-46} r={18} fill={N.neon} opacity={0.85} />
  </g>
);

/** A scooter (side view, facing +x). Origin = ground. */
const Scooter: React.FC<{ color: string }> = ({ color }) => (
  <g>
    {[-70, 80].map((x) => <g key={x}><circle cx={x} cy={-30} r={30} fill="#1E1F26" /><circle cx={x} cy={-30} r={12} fill="#8A8FA8" /></g>)}
    <path d="M-110,-60 L40,-60 L70,-150 L90,-150 L100,-60 L110,-50 L-100,-50 Z" fill={color} />
    <rect x={-110} y={-110} width={110} height={30} rx={12} fill="#2B3242" />
    <rect x={66} y={-170} width={50} height={12} rx={6} fill="#3A3F52" />
    <circle cx={108} cy={-140} r={9} fill="#FFF4DC" />
  </g>
);

/** A thick document folder, centred; a plain label. */
export const Folder: React.FC<{ label?: string; w?: number; h?: number; color?: string; thick?: number }> = ({ label, w = 620, h = 440, color = "#E7C98A", thick = 6 }) => (
  <g>
    {Array.from({ length: thick }, (_, i) => <rect key={i} x={-w / 2 + 6} y={-h / 2 + 10 + i * 6} width={w - 12} height={h} rx={10} fill={i % 2 ? "#F4F1EA" : "#E9E6E0"} />)}
    <path d={`M${-w / 2},${-h / 2} L${-w / 2 + 180},${-h / 2} L${-w / 2 + 210},${-h / 2 - 34} L${-w / 2 + 360},${-h / 2 - 34} L${-w / 2 + 380},${-h / 2} L${w / 2},${-h / 2} L${w / 2},${h / 2} L${-w / 2},${h / 2} Z`} fill={color} />
    <rect x={-w / 2} y={-h / 2} width={w} height={20} fill="#FFFFFF" opacity={0.18} />
    {label && (
      <g>
        <rect x={-w * 0.36} y={-60} width={w * 0.72} height={120} rx={10} fill="#FFFFFF" />
        <FitWord x={0} y={24} text={label} w={w * 0.64} size={70} color={P.ink} weight={800} />
      </g>
    )}
  </g>
);

// ------------------------------------------------------------------ US masks for the globe
const US: LL[] = [
  [-124.7, 48.4], [-123.9, 46], [-124.2, 42], [-122.4, 37.8], [-117.1, 32.5], [-114.7, 32.7], [-111, 31.3], [-108.2, 31.3], [-106.5, 31.8], [-104.5, 29.6],
  [-103, 29], [-101.4, 29.8], [-99.5, 27.5], [-97.2, 25.9], [-97.4, 27.8], [-94.7, 29.4], [-90, 29.2], [-89.4, 30.2], [-85.4, 29.7], [-84, 30.1],
  [-82.7, 27.9], [-81.7, 25.4], [-80.1, 25.8], [-80.6, 28.4], [-81.4, 30.7], [-79.2, 33.2], [-75.5, 35.2], [-76.3, 37], [-74, 40.5], [-70, 41.7],
  [-70.7, 43], [-67, 44.8], [-67.8, 47.1], [-69.2, 47.4], [-71.5, 45], [-74.9, 45], [-76.5, 44], [-79, 43.3], [-82.6, 41.7], [-83.5, 42],
  [-82.5, 45.3], [-84.6, 46.5], [-88, 48], [-89.6, 48], [-95.2, 49], [-123, 49],
];
const inPoly = (p: LL, poly: LL[]) => {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if (yi > p[1] !== yj > p[1] && p[0] < ((xj - xi) * (p[1] - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
};
const usPoints = (n: number, seed: number): LL[] => {
  const out: LL[] = [];
  for (let i = 0; out.length < n && i < n * 20; i++) {
    // weighted toward the east and the coasts (where people live)
    const u = rand(i, seed), v = rand(i, seed + 1);
    const lon = -124 + 57 * Math.pow(u, 0.75);
    const lat = 25.5 + 23 * v;
    if (inPoly([lon, lat], US)) out.push([lon, lat]);
  }
  return out;
};
const PTS300 = usPoints(300, 91);
const PTS_STORE = usPoints(900, 103);

const dots = (pr: Proj, pts: LL[], f: number, t0: number, span: number, color: string, r = 6) => (
  <g>
    {pts.map((p, i) => {
      const t = t0 + (i / pts.length) * span;
      const a = clamp((f - t) / 10);
      if (a <= 0) return null;
      const q = pr(p);
      if (!q.vis) return null;
      const pop = 1 + 0.8 * Math.max(0, 1 - (f - t) / 16);
      return (
        <g key={i}>
          <circle cx={q.x} cy={q.y} r={r * 2.4 * pop} fill={color} opacity={0.18 * a} />
          <circle cx={q.x} cy={q.y} r={r * pop} fill={color} opacity={a} />
        </g>
      );
    })}
  </g>
);

// ------------------------------------------------------------------ sets
/** A ghost kitchen line: tiled wall, hood, grills with flames, a hanging plain sign. */
const kitchen = (f: number, id: string, opt: { sign?: boolean; warm?: number; card?: boolean } = {}): Planes & { floor: number } => {
  const { sign = true, warm = 1, card = false } = opt;
  const floor = 900;
  return {
    bg: "#2B2A2E",
    floor,
    far: (
      <g>
        <rect x={-1000} y={-600} width={4000} height={2400} fill="#3A3A40" />
        {Array.from({ length: 18 }, (_, r) => Array.from({ length: 40 }, (_, c) => (
          <rect key={`${r}-${c}`} x={-900 + c * 100 + (r % 2) * 50} y={-200 + r * 52} width={96} height={48} rx={4} fill={(r + c) % 7 === 0 ? "#4A4A52" : "#43434A"} />
        )))}
        <Bloom id={`${id}-w`} x={960} y={420} r={1100} color={N.peach} o={0.25 * warm} />
      </g>
    ),
    back: (
      <g>
        {/* the long steel hood */}
        <path d="M-900,240 L2900,240 L2800,360 L-800,360 Z" fill="#9AA3B5" />
        <rect x={-900} y={230} width={3800} height={16} fill="#C9CED8" />
        {Array.from({ length: 14 }, (_, i) => <rect key={i} x={-760 + i * 280} y={300} width={180} height={14} rx={6} fill="#6B7180" />)}
        {/* shelves with containers */}
        <rect x={-900} y={470} width={3800} height={14} fill="#8A8FA8" />
        {Array.from({ length: 30 }, (_, i) => (
          <rect key={i} x={-860 + i * 130} y={400 + (i % 3) * 8} width={90} height={70 - (i % 3) * 8} rx={6} fill={["#C9CED8", N.peach, "#9AA3B5", "#E9E2D0"][i % 4]} opacity={0.9} />
        ))}
        {/* the ticket rail */}
        <rect x={300} y={540} width={1320} height={10} fill="#C9CED8" />
        {Array.from({ length: 9 }, (_, i) => <rect key={i} x={340 + i * 140 + 4 * Math.sin(f / 30 + i)} y={550} width={70} height={110} fill="#FFF4E0" transform={`rotate(${3 * Math.sin(f / 40 + i)},${375 + i * 140},550)`} />)}
        {card && (
          <g transform="translate(1660,560) rotate(4)">
            <rect x={-110} y={-10} width={220} height={260} rx={8} fill="#FFFFFF" />
            <rect x={-110} y={-10} width={220} height={40} rx={8} fill={N.neon} />
            {Array.from({ length: 6 }, (_, i) => <rect key={i} x={-84} y={56 + i * 30} width={120 + 40 * rand(i, 9)} height={10} rx={5} fill="#C9CED8" />)}
            <circle cx={0} cy={-6} r={10} fill="#E2574C" />
          </g>
        )}
        {sign && (
          <g transform="translate(960,120)">
            <rect x={-4} y={-200} width={8} height={90} fill="#3A3F52" />
            <rect x={-300} y={-110} width={600} height={140} rx={20} fill="#2B2A2E" />
            <rect x={-290} y={-100} width={580} height={120} rx={14} fill={N.neon} opacity={0.15 + 0.05 * Math.sin(f / 7)} />
            <FitWord x={0} y={-20} text="mrbeast burger" w={520} size={72} color="#FFE3DE" weight={800} />
            <Bloom id={`${id}-sg`} x={0} y={-40} r={420} color={N.neon} o={0.35} ry={160} />
          </g>
        )}
      </g>
    ),
    mid: (
      <g>
        <rect x={-900} y={700} width={3800} height={1000} fill="#5A606C" />
        <rect x={-900} y={700} width={3800} height={18} fill="#C9CED8" />
        {/* grills with flames */}
        {Array.from({ length: 8 }, (_, i) => {
          const x = -460 + i * 440;
          return (
            <g key={i}>
              <rect x={x - 160} y={680} width={320} height={30} rx={6} fill="#2B2A2E" />
              {Array.from({ length: 7 }, (_, k) => <rect key={k} x={x - 150 + k * 46} y={684} width={30} height={6} rx={3} fill="#6B7180" />)}
              {Array.from({ length: 4 }, (_, k) => {
                const fl = 14 + 10 * Math.abs(Math.sin(f / 5 + k * 1.7 + i));
                return <path key={`fl${k}`} d={`M${x - 120 + k * 80},684 q10,${-fl} 20,0 q10,${-fl * 0.7} 20,0`} fill="#F7B267" opacity={0.9} />;
              })}
              {[0, 1].map((k) => <ellipse key={`p${k}`} cx={x - 60 + k * 120} cy={676} rx={42} ry={12} fill="#6B3E2A" />)}
            </g>
          );
        })}
        <rect x={-900} y={floor} width={3800} height={800} fill="#4A4A52" />
        {Array.from({ length: 30 }, (_, i) => <rect key={i} x={-900 + i * 140} y={floor} width={2} height={400} fill="#3A3A40" />)}
      </g>
    ),
    fg: (
      <g>
        <rect x={-900} y={990} width={3800} height={200} fill="#8A8FA8" />
        <rect x={-900} y={990} width={3800} height={12} fill="#C9CED8" />
        {Array.from({ length: 10 }, (_, i) => <ellipse key={i} cx={-400 + i * 420} cy={990} rx={60} ry={10} fill="#FFFFFF" opacity={0.12} />)}
      </g>
    ),
  };
};

/** A mall atrium under a glass roof: balconies, escalators, a plain word sign. */
const mall = (f: number, id: string, opt: { sign?: boolean } = {}): Planes & { floor: number } => {
  const { sign = true } = opt;
  const floor = 900;
  return {
    bg: "#E9EEF2",
    floor,
    far: (
      <g>
        <VGrad id={`${id}-sky`} y={-900} h={1500} top="#8FC3E6" bottom="#DDEFF7" />
        {/* the glass roof */}
        {Array.from({ length: 16 }, (_, i) => <path key={i} d={`M${-900 + i * 260},-700 L${960 + (i - 7.5) * 120},200`} stroke="#FFFFFF" strokeWidth={10} opacity={0.7} />)}
        {Array.from({ length: 6 }, (_, i) => <path key={`h${i}`} d={`M-900,${-560 + i * 140} Q960,${-460 + i * 140} 2900,${-560 + i * 140}`} stroke="#FFFFFF" strokeWidth={8} fill="none" opacity={0.6} />)}
        <Bloom id={`${id}-sun`} x={960} y={-200} r={1300} color="#FFFFFF" o={0.5} />
      </g>
    ),
    back: (
      <g>
        {[0, 1, 2].map((lv) => {
          const y = 200 + lv * 230;
          return (
            <g key={lv}>
              <rect x={-900} y={y} width={3800} height={230} fill={["#F4EEE6", "#EDE5DA", "#E6DCCF"][lv]} />
              {Array.from({ length: 16 }, (_, i) => (
                <g key={i}>
                  <rect x={-860 + i * 240} y={y + 40} width={200} height={170} rx={6} fill={["#FFE3B8", "#CFE6F2", "#F7D1CF", "#DDEDD2", "#E6DAF2"][(i + lv) % 5]} />
                  <rect x={-850 + i * 240} y={y + 50} width={180} height={24} rx={4} fill={["#C46BD8", N.blue, N.neon, "#3FA34D", N.peach][(i * 2 + lv) % 5]} opacity={0.75} />
                </g>
              ))}
              <rect x={-900} y={y + 210} width={3800} height={20} fill="#C9CED8" />
              <rect x={-900} y={y + 196} width={3800} height={8} fill="#FFFFFF" opacity={0.8} />
            </g>
          );
        })}
        {sign && (
          <g transform="translate(960,90)">
            <rect x={-420} y={-80} width={840} height={150} rx={75} fill="#FFFFFF" />
            <rect x={-420} y={-80} width={840} height={150} rx={75} fill="none" stroke={N.blue} strokeWidth={8} />
            <FitWord x={0} y={24} text="american dream" w={700} size={84} color={N.blue} weight={800} />
          </g>
        )}
        {/* escalators */}
        <path d="M200,900 L620,430 L680,430 L260,900 Z" fill="#9AA3B5" />
        <path d="M1300,900 L1720,430 L1780,430 L1360,900 Z" fill="#9AA3B5" />
      </g>
    ),
    mid: (
      <g>
        <rect x={-900} y={floor} width={3800} height={800} fill="#DCD6CC" />
        <Floor id={`${id}-fl`} y={floor} color="#E6E0D6" kind="tile" />
      </g>
    ),
    fg: (
      <g>
        {[-120, 2040].map((x) => (
          <g key={x} transform={`translate(${x},1080)`}>
            <rect x={-100} y={-140} width={200} height={140} rx={10} fill="#8A6A4E" />
            <ellipse cx={0} cy={-170} rx={140} ry={80} fill="#5E9A5A" />
          </g>
        ))}
      </g>
    ),
  };
};

/** The restaurant front inside the mall: glass doors, a plain sign; `crack` 0..1. */
const ShopFront: React.FC<{ f: number; crack?: number; id: string }> = ({ f, crack = 0, id }) => (
  <g>
    <rect x={-520} y={-560} width={1040} height={560} fill="#2B2A2E" />
    <rect x={-480} y={-380} width={960} height={380} fill="#F7E3C4" opacity={0.85} />
    {[-240, 0, 240].map((x) => <rect key={x} x={x - 4} y={-380} width={8} height={380} fill="#2B2A2E" />)}
    {Array.from({ length: 6 }, (_, i) => <ellipse key={i} cx={-400 + i * 160} cy={-200} rx={40} ry={60} fill={N.choc} opacity={0.15} />)}
    <rect x={-500} y={-540} width={1000} height={140} rx={16} fill="#1E1D22" />
    <FitWord x={0} y={-445} text="mrbeast burger" w={860} size={92} color="#FFE3DE" weight={800} />
    <Bloom id={`${id}-sg`} x={0} y={-470} r={600} color={N.neon} o={0.4} ry={180} />
    {crack > 0 && (
      <g stroke="#FFFFFF" strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.95}>
        <path d={`M-60,-540 L-30,${-540 + 40 * clamp(crack * 3)} L-70,${-540 + 80 * clamp(crack * 2)} L-20,${-540 + 140 * clamp(crack * 1.4)}`} />
        <path d={`M-30,-500 L${-30 + 80 * clamp(crack * 2 - 0.5)},${-480 + 10 * clamp(crack * 2 - 0.5)}`} />
        <path d={`M-70,-460 L${-70 - 90 * clamp(crack * 2 - 0.8)},${-440 + 30 * clamp(crack * 2 - 0.8)}`} />
      </g>
    )}
    <rect x={-520} y={-8} width={1040} height={8} fill="#1E1D22" />
    {Array.from({ length: 6 }, (_, i) => <circle key={i} cx={-450 + i * 180} cy={-555} r={8} fill="#FFE9B8" opacity={0.7 + 0.3 * Math.sin(f / 6 + i)} />)}
  </g>
);

/** A courtroom: panelled wood, the bench, two tables. */
const court = (f: number, id: string): Planes & { floor: number } => {
  const floor = 900;
  return {
    bg: "#3B2A22",
    floor,
    far: (
      <g>
        <rect x={-900} y={-600} width={3800} height={2400} fill="#5A3E2E" />
        {Array.from({ length: 20 }, (_, i) => (
          <g key={i}>
            <rect x={-860 + i * 200} y={-200} width={170} height={760} rx={6} fill="#6B4A36" />
            <rect x={-848 + i * 200} y={-188} width={146} height={300} rx={6} fill="#74513B" />
            <rect x={-848 + i * 200} y={140} width={146} height={400} rx={6} fill="#74513B" />
          </g>
        ))}
        <rect x={-900} y={560} width={3800} height={30} fill="#4A3428" />
        <Bloom id={`${id}-l`} x={960} y={200} r={900} color="#FFE2B0" o={0.35} />
        <circle cx={960} cy={60} r={90} fill="#C9A86A" />
        <circle cx={960} cy={60} r={70} fill="#B08E52" />
        <path d="M960,10 L960,110 M910,60 L1010,60" stroke="#8A6E3A" strokeWidth={8} />
      </g>
    ),
    back: (
      <g>
        <rect x={560} y={330} width={800} height={420} fill="#4A3428" />
        <rect x={540} y={310} width={840} height={40} rx={8} fill="#6B4A36" />
        <rect x={560} y={350} width={800} height={14} fill="#FFFFFF" opacity={0.06} />
        <rect x={800} y={190} width={320} height={140} rx={10} fill="#2B2420" />
        <g transform="translate(1250,300)">
          <rect x={-60} y={-14} width={80} height={20} rx={6} fill="#6E4E3A" />
          <rect x={-10} y={-70} width={12} height={60} fill="#8A6A4E" transform="rotate(-30)" />
        </g>
      </g>
    ),
    mid: (
      <g>
        <rect x={-900} y={floor} width={3800} height={800} fill="#6B4A36" />
        <Floor id={`${id}-fl`} y={floor} color="#7A5A44" kind="parquet" />
        <rect x={-900} y={760} width={3800} height={22} fill="#8A6A4E" />
        {Array.from({ length: 40 }, (_, i) => <rect key={i} x={-900 + i * 100} y={782} width={14} height={118} fill="#7A5A44" />)}
      </g>
    ),
    fg: <g />,
  };
};

/** A lawyers' table (origin = floor centre) with paper stacks. */
const LawTable: React.FC<{ w?: number; papers?: number }> = ({ w = 520, papers = 3 }) => (
  <g>
    <rect x={-w / 2} y={-170} width={w} height={26} rx={6} fill="#8A6A4E" />
    <rect x={-w / 2 + 20} y={-144} width={w - 40} height={144} fill="#6E4E3A" />
    <rect x={-w / 2 + 20} y={-144} width={w - 40} height={14} fill="#000" opacity={0.15} />
    {Array.from({ length: papers }, (_, i) => <rect key={i} x={-w / 2 + 40 + i * 90} y={-190 - (i % 2) * 10} width={74} height={20 + (i % 2) * 10} fill="#F4F1EA" />)}
  </g>
);

/** A small office with a desk front heaped with printouts. */
const office = (f: number, id: string, opt: { night?: boolean } = {}): Planes & { floor: number; deskFront: React.ReactNode } => {
  const { night = true } = opt;
  const floor = 905;
  return {
    bg: "#2A2F45",
    floor,
    far: (
      <g>
        <rect x={-900} y={-600} width={3800} height={2400} fill={night ? "#3C4256" : "#C9D3DE"} />
        <g transform="translate(1180,140)">
          <rect x={0} y={0} width={560} height={420} rx={8} fill="#1E2230" />
          {Array.from({ length: 14 }, (_, i) => <rect key={i} x={10} y={12 + i * 29} width={540} height={18} rx={4} fill={night ? "#59607A" : "#E9EEF2"} />)}
          <Bloom id={`${id}-cty`} x={280} y={300} r={300} color="#F7B267" o={0.25} />
        </g>
        <g transform="translate(260,200)">
          <rect x={0} y={0} width={300} height={220} rx={6} fill="#F4F1EA" />
          {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={30 + i * 50} y={180 - [60, 90, 70, 120, 140][i]} width={34} height={[60, 90, 70, 120, 140][i]} fill={N.blue} opacity={0.6} />)}
        </g>
        <Bloom id={`${id}-lamp`} x={700} y={500} r={700} color="#FFE2B0" o={0.3} />
      </g>
    ),
    back: (
      <g>
        <rect x={-900} y={floor} width={3800} height={800} fill="#2E3242" />
        <Floor id={`${id}-fl`} y={floor} color="#363B4E" kind="carpet" />
      </g>
    ),
    deskFront: (
      <g>
        <rect x={420} y={820} width={1080} height={30} rx={8} fill="#6E4E3A" />
        <rect x={450} y={850} width={1020} height={200} fill="#5A4030" />
        {Array.from({ length: 22 }, (_, i) => (
          <rect key={i} x={440 + (i % 11) * 92 + 10 * rand(i, 2)} y={780 - Math.floor(i / 11) * 22 - 10 * rand(i, 3)} width={86} height={44} fill={i % 3 ? "#F4F1EA" : "#FFE3DE"} transform={`rotate(${-12 + 24 * rand(i, 4)}},${480 + (i % 11) * 92},800)`} />
        ))}
        {Array.from({ length: 10 }, (_, i) => <rect key={`m${i}`} x={470 + i * 98} y={792 - Math.floor(i / 5) * 18} width={60} height={8} rx={4} fill={N.neon} opacity={0.7} />)}
      </g>
    ),
  };
};

/** A chocolate factory line: tanks, pipes, a conveyor of wrapped bars. */
export const factory = (f: number, id: string): Planes & { floor: number; belt: number } => {
  const floor = 900, belt = 720;
  return {
    bg: "#E9EEF2",
    floor,
    belt,
    far: (
      <g>
        <rect x={-900} y={-600} width={3800} height={2400} fill="#DCE6EE" />
        {Array.from({ length: 12 }, (_, i) => <rect key={i} x={-800 + i * 340} y={-100} width={280} height={180} rx={10} fill="#BFD8EA" />)}
        <Bloom id={`${id}-l`} x={960} y={200} r={1200} color="#FFFFFF" o={0.5} />
      </g>
    ),
    back: (
      <g>
        {[-300, 260, 1660, 2220].map((x, i) => (
          <g key={i}>
            <rect x={x} y={180} width={260} height={480} rx={40} fill="#C9CED8" />
            <rect x={x} y={180} width={70} height={480} rx={30} fill="#FFFFFF" opacity={0.4} />
            <ellipse cx={x + 130} cy={180} rx={130} ry={28} fill="#E9EEF2" />
            <circle cx={x + 130} cy={360} r={34} fill="#9AA3B5" />
            <path d={`M${x + 130},360 l0,-20`} stroke="#E2574C" strokeWidth={5} transform={`rotate(${30 * Math.sin(f / 40 + i)},${x + 130},360)`} />
          </g>
        ))}
        <path d="M-900,140 L2900,140" stroke="#9AA3B5" strokeWidth={30} />
        <path d="M560,140 L560,420 Q560,470 610,470 L900,470" stroke="#9AA3B5" strokeWidth={30} fill="none" />
        <path d="M1360,140 L1360,420" stroke="#9AA3B5" strokeWidth={30} />
        {/* the chocolate waterfall into the moulder */}
        <path d={`M880,470 Q900,${520 + 6 * Math.sin(f / 6)} 900,640 L940,640 Q940,${520} 920,470 Z`} fill={N.choc} />
        <rect x={800} y={600} width={300} height={90} rx={12} fill="#9AA3B5" />
        <rect x={800} y={600} width={300} height={20} rx={10} fill="#C9CED8" />
      </g>
    ),
    mid: (
      <g>
        <rect x={-900} y={floor} width={3800} height={800} fill="#C9CED8" />
        <Floor id={`${id}-fl`} y={floor} color="#D5DAE3" kind="tile" />
      </g>
    ),
    fg: <g />,
  };
};

// ------------------------------------------------------------------ beats
export const CH09: Beats = {
  // night: the creator alone at the laptop; ad-revenue bars stop under a dashed ceiling line
  s88: (lf, { dur }) => {
    const n = 10;
    const graph = (
      <g>
        <rect x={-150} y={-200} width={300} height={190} fill="#121826" />
        <path d="M-136,-150 L136,-150" stroke={N.neon} strokeWidth={5} strokeDasharray="12 8" />
        {Array.from({ length: n }, (_, i) => {
          const hh = Math.min(118, 10 + Math.pow(i / n, 1.6) * 170) * E.outCubic(clamp((lf - i * 8) / 40));
          return <rect key={i} x={-130 + i * 26} y={-24 - hh} width={20} height={hh} rx={3} fill={hh >= 117 ? N.peach : P.monitor} />;
        })}
      </g>
    );
    const S = bedroom(lf, "bd88", { mode: "mogul", screen: graph, lapGlow: 1.2 });
    const k = drift(dur, [1000, 560, 1.06], [980, 560, 1.22]);
    return (
      <Shot f={lf} k={k} id="bd88" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg}>
        {S.laptop}
        <PillCharacter d={J5} f={lf} x={BED.chairX} y={BED.floor} scale={1.25} sit={1} facing={-1} tint={[P.monitor, 0.06]}
          act={{ seed: 881, expr: [[0, "curious"], [90, "earnest"], [140, "sad"]], gest: [[0, "rest"], [60, "think"]], look: [[0, -0.8, 0.3], [160, -0.6, -0.3]], turn: [[0, -0.35]] }} />
        {S.deskFront}
      </Shot>
    );
  },

  // a bar chart rises and stops hard against a pane of glass
  s89: (lf, { dur, T }) => {
    const S = screenInsert(lf, "si89", { screen: "#121826" });
    const k = drift(dur, [960, 500, 1.0], [960, 420, 1.08]);
    const tC = T.find(89, "never") - 6;
    const hit = clamp((lf - tC) / 12);
    const shk = shake(lf, tC + 6, 6, 18);
    return (
      <Shot f={lf} k={k} id="si89" bg={S.bg} far={S.far} back={S.back} fg={S.fg}>
        <g transform={`translate(${shk.x ?? 0},0)`}>
          {Array.from({ length: 9 }, (_, i) => {
            const target = 120 + i * 70;
            const hh = Math.min(400, target * E.outCubic(clamp((lf - i * 10) / 60)));
            return (
              <g key={i}>
                <rect x={360 + i * 140} y={820 - hh} width={96} height={hh} rx={8} fill={hh >= 399 ? N.peach : N.blue} />
                <rect x={360 + i * 140} y={820 - hh} width={24} height={hh} rx={8} fill="#FFFFFF" opacity={0.12} />
              </g>
            );
          })}
          <rect x={260} y={380} width={1400} height={40} rx={6} fill="#CFE6F2" opacity={0.35} />
          <rect x={260} y={380} width={1400} height={8} rx={4} fill="#FFFFFF" opacity={0.7} />
          {hit > 0 && (
            <g stroke="#FFFFFF" strokeWidth={4} fill="none" opacity={0.9}>
              {[1200, 1340, 1480].map((x, i) => <path key={i} d={`M${x},420 l${-30 * hit},-30 M${x},420 l${34 * hit},-26 M${x},420 l${8 * hit},-38`} />)}
            </g>
          )}
          <rect x={300} y={820} width={1320} height={8} rx={4} fill="#5A606C" />
        </g>
      </Shot>
    );
  },

  // a cardboard box marked "products"; two hands lift the lid and light spills out
  s90: (lf, { dur }) => {
    const S = stage(lf, "st90", { top: "#3A2A22", bottom: "#6B4A36", floor: "#4A3428", cards: ["#5A3E2E", "#4A3428"], spot: [960, 420], spotColor: N.cream, skyline: "none", floorY: 860 });
    const k = drift(dur, [960, 600, 1.1], [960, 580, 1.2]);
    const lid = E.inOutCubic(clamp((lf - 50) / 50));
    return (
      <Shot f={lf} k={k} id="st90" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg} air={<Motes2 f={lf} n={20} o={0.3} color={N.cream} />}>
        <Bloom id="st90-in" x={960} y={560} r={500} color="#FFE9B8" o={0.6 * lid} />
        <g transform="translate(960,900)"><Box word="products" lid={lid} /></g>
        <InsertHand x={660 - 10 * lid} y={540 - 220 * lid} rot={60} sleeve={P.beastBlue} cuff="#F4F1EA" skin={P.skinWarm} s={0.8} />
        <InsertHand x={1260 + 10 * lid} y={540 - 220 * lid} rot={-60} sleeve={P.beastBlue} cuff="#F4F1EA" skin={P.skinWarm} s={0.8} flip />
      </Shot>
    );
  },

  // a calendar "december 2020" and a contract "virtual dining concepts"; a pen signs
  s91: (lf, { dur }) => {
    const S = tableTop(lf, "tt91", { wood: "#5A4636", light: "#F7D9A8" });
    const k = drift(dur, [960, 540, 1.02], [980, 560, 1.1]);
    const land = E.outBack(clamp((lf - 4) / 20));
    const sign = clamp((lf - 90) / 70);
    const sx = 1030 + 380 * sign, sy = 860 + 20 * Math.sin(sign * 18);
    return (
      <Shot f={lf} k={k} id="tt91" bg={S.bg} far={S.far} back={S.back}>
        <g transform={`translate(470,${230 - (1 - land) * 120}) rotate(-5) scale(1.2)`} opacity={clamp(land * 3)}>
          <Calendar lines={["december", "2020"]} />
        </g>
        <g transform="translate(900,130) rotate(3)">
          <Sheet w={640} h={860} lines={0} seed={2} />
          <FitWord x={320} y={110} text="virtual dining concepts" w={560} size={52} color={P.ink} weight={800} />
          <rect x={60} y={140} width={520} height={6} rx={3} fill={N.neon} />
          {Array.from({ length: 12 }, (_, i) => <rect key={i} x={60} y={190 + i * 38} width={420 + 100 * rand(i, 7)} height={12} rx={6} fill="#C9CED8" />)}
          <rect x={100} y={760} width={440} height={4} fill="#9AA3B5" />
          <path d={`M110,740 ${Array.from({ length: 24 }, (_, i) => `q${9},${i % 2 ? 26 : -26} ${18},0`).join(" ")}`} stroke={N.blue} strokeWidth={6} fill="none" strokeLinecap="round" strokeDasharray={`${1200 * sign} 2000`} />
        </g>
        <g transform={`translate(${sx},${sy})`}><Pen color={N.blue} /></g>
        <InsertHand x={sx + 140} y={sy - 190} rot={-145} sleeve={P.beastBlue} cuff="#F4F1EA" skin={P.skinWarm} s={0.8} shape="pinch" />
      </Shot>
    );
  },

  // the ghost kitchen: cooks at grills under a plain sign "mrbeast burger"
  "s91.mrbeast": (lf, { dur }) => {
    const S = kitchen(lf, "kt91");
    const k = drift(dur, [760, 520, 1.0], [1160, 520, 1.02]);
    const xs = [120, 560, 1000, 1440, 1880];
    return (
      <Shot f={lf} k={k} id="kt91" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg} air={<Motes2 f={lf} n={20} o={0.25} color={N.peach} />}>
        {xs.map((x, i) => {
          const hd = pillHead(COOK(i), x, S.floor + 30, 1.0);
          return (
            <g key={i}>
              <PillCharacter d={COOK(i)} f={lf} x={x} y={S.floor + 30} scale={1.0} facing={i % 2 ? -1 : 1} back
                act={{ seed: 910 + i, gest: [[0, "wash"], [40 + i * 10, "type"], [100 + i * 8, "wash"]] }} />
              <CookCap wx={hd.wx} wy={hd.wy} r={hd.r} />
            </g>
          );
        })}
      </Shot>
    );
  },

  // 300 kitchens light up across the United States
  "s91.operating": (lf, { dur, T }) => {
    const v = gview(lf, [[0, -96, 40, 900], [dur, -92, 38, 1200]], E.inOutSine);
    const t0 = T.find(91, "300") - 50;
    return (
      <WGlobe f={lf} {...v} night id="g-s91" hl={{ "840": "#2C3E66" }}
        extra={(pr) => dots(pr, PTS300, lf, t0, 90, N.neon, 5)} />
    );
  },

  // delivery riders stream out of the back door with bags
  s92: (lf, { dur }) => {
    const floor = 900;
    const k = drift(dur, [960, 540, 1.04], [1000, 540, 1.14]);
    return (
      <Shot
        f={lf}
        k={k}
        id="al92"
        bg="#1E2230"
        far={
          <g>
            <VGrad id="al92-sky" y={-700} h={1400} top="#141A33" bottom="#3C4256" />
            {Array.from({ length: 14 }, (_, i) => <rect key={i} x={-800 + i * 300} y={-100 - 200 * rand(i, 4)} width={260} height={1000} fill="#262C40" />)}
          </g>
        }
        back={
          <g>
            {Array.from({ length: 22 }, (_, r) => Array.from({ length: 40 }, (_, c) => (
              <rect key={`${r}-${c}`} x={-900 + c * 100 + (r % 2) * 50} y={0 + r * 42} width={94} height={38} rx={3} fill={(r * 7 + c) % 9 === 0 ? "#7A3A32" : "#6B342E"} />
            )))}
            <rect x={220} y={380} width={300} height={520} fill="#FFE9B8" />
            <Bloom id="al92-d" x={370} y={640} r={600} color="#FFE2B0" o={0.55} />
            <rect x={200} y={360} width={340} height={24} fill="#3A3F52" />
            <path d={`M520,380 L620,400 L620,900 L520,900 Z`} fill="#4A4F66" />
            <g transform="translate(370,330)">
              <rect x={-150} y={-60} width={300} height={60} rx={10} fill="#2B2A2E" />
              <circle cx={0} cy={-30} r={18} fill={N.neon} />
            </g>
            {[1100, 1500].map((x) => <rect key={x} x={x} y={300} width={180} height={160} rx={6} fill="#2B2A2E" />)}
            <rect x={1700} y={600} width={160} height={300} rx={10} fill="#3A6A4E" />
          </g>
        }
        mid={
          <g>
            <rect x={-900} y={floor} width={3800} height={800} fill="#3A3F52" />
            <rect x={-900} y={floor} width={3800} height={10} fill="#5A606C" />
            {Array.from({ length: 20 }, (_, i) => <rect key={i} x={-900 + i * 200} y={floor + 90} width={100} height={8} rx={4} fill="#F2C14E" opacity={0.5} />)}
          </g>
        }
        air={<Motes2 f={lf} n={14} o={0.2} color="#FFE2B0" />}
      >
        {[0, 1, 2, 3, 4].map((i) => {
          const t = lf - i * 40;
          const x = 380 + Math.max(0, t) * 11 + (t > 0 ? 0 : -2000);
          if (x < 0 || x > 2600) return null;
          const y = floor + 40 + (i % 2) * 50;
          return (
            <g key={i}>
              <g transform={`translate(${x},${y})`}><Scooter color={["#E2574C", "#2F80ED", "#3FA34D"][i % 3]} /></g>
              <g transform={`translate(${x - 70},${y - 108})`}><Bag s={0.9} /></g>
              <PillCharacter d={RIDER(i)} f={lf} x={x + 10} y={y - 40} scale={0.72} sit={1} facing={1}
                act={{ seed: 920 + i, expr: [[0, "joy"]], gest: [[0, "hold"]], look: [[0, 0.8, 0]] }} />
              {Array.from({ length: 4 }, (_, j) => <rect key={j} x={x - 220 - j * 60} y={y - 120 + j * 20} width={80 - j * 15} height={6} rx={3} fill="#FFFFFF" opacity={0.25} />)}
            </g>
          );
        })}
      </Shot>
    );
  },

  // the counter: 1,000,000 burgers, then 1,000 locations
  "s92.and": (lf, { dur, T }) => {
    const S = counterStage(lf, "cs92", { top: "#2A1416", bottom: "#7A2E2A", cards: ["#5A2420", "#4A1E1A", "#3A1814"], floor: "#24100E", spot: "#FFD9CF", lights: N.peach });
    const k = drift(dur, [960, 520, 1.02], [960, 500, 1.08]);
    const tL = T.find(92, "1,000") - 20;
    const sw = clamp((lf - tL) / 16);
    const v = sw < 0.5 ? Math.round(roll(lf, 0, 40, 990000, 1000000)) : Math.round(roll(lf, tL + 8, tL + 50, 0, 1000));
    return (
      <Shot f={lf} k={k} id="cs92" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg} air={<Motes2 f={lf} n={20} o={0.3} color={N.peach} />}>
        <g transform={`translate(0,${-30 * Math.sin(sw * Math.PI)})`}>
          <g opacity={1 - sw}><CounterOnPlinth x={860} y={440} s={1.0} value={sw < 1 ? Math.round(roll(lf, 0, 40, 990000, 1000000)) : 1000000} digits={7} id="od92" glow={clamp(lf / 40)} /></g>
          <g opacity={sw}><CounterOnPlinth x={860} y={440} s={1.0} value={sw > 0 ? v : 0} digits={4} id="od92b" glow={clamp((lf - tL - 50) / 20)} /></g>
        </g>
        <g transform="translate(1600,620)">
          <g opacity={1 - sw} transform={`scale(${1 - 0.3 * sw})`}><Burger s={1.2} /></g>
          <g opacity={sw} transform={`translate(0,-120) scale(${0.7 + 0.3 * sw})`}>
            <path d="M0,120 C-30,60 -90,20 -90,-40 A90,90 0 1 1 90,-40 C90,20 30,60 0,120 Z" fill={N.neon} />
            <circle cx={0} cy={-40} r={36} fill="#FFFFFF" />
          </g>
        </g>
      </Shot>
    );
  },

  "s93": (lf, { dur }) => calendarInsert(lf, dur, "ci93", ["september", "2022"], "#5A4636"),

  // a huge mall atrium under a glass roof; a sign "american dream"
  "s93.american": (lf, { dur }) => {
    const S = mall(lf, "ml93");
    const k = drift(dur, [960, 300, 0.92], [960, 520, 1.0]);
    return (
      <Shot f={lf} k={k} id="ml93" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg} air={<Motes2 f={lf} n={20} o={0.3} color="#FFFFFF" />}>
        {Array.from({ length: 60 }, (_, i) => (
          <g key={i} transform={`translate(${-200 + rand(i, 61) * 2400 + 30 * Math.sin(lf / 60 + i)},${S.floor + 20 + rand(i, 62) * 140})`}>
            <Citizen s={0.45 + rand(i, 63) * 0.15} color={["#2F80ED", "#E2574C", "#3FA34D", "#F2C14E", "#7A7F87", "#C46BD8"][i % 6]} skin={[P.skinWarm[1], P.skinTan[1], P.skinBrown[1], P.skinFair[1], P.skinDeep[1]][i % 5]} f={lf} seed={i} eyes={false} />
          </g>
        ))}
      </Shot>
    );
  },

  // thousands of fans flood toward the restaurant front, phones up
  "s93.thousands": (lf, { dur }) => {
    const S = mall(lf, "ml93b", { sign: false });
    const k = drift(dur, [960, 500, 1.18], [960, 560, 1.0]);
    const flow = lf * 1.6;
    return (
      <Shot f={lf} k={k} id="ml93b" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg}>
        <g transform="translate(960,860) scale(0.9)"><ShopFront f={lf} id="ml93b-sf" /></g>
        {Array.from({ length: 7 }, (_, r) => Array.from({ length: 26 }, (_, c) => {
          const i = r * 26 + c;
          const x = -400 + c * 110 + (r % 2) * 55 + (c < 13 ? 1 : -1) * Math.min(160, flow * 0.3) * (1 - r / 8);
          const y = 900 + r * 40;
          const s = 0.55 + r * 0.06;
          const up = rand(i, 77) > 0.6;
          return (
            <g key={i} transform={`translate(${x},${y + 4 * Math.sin(lf / 7 + i)})`}>
              <Citizen s={s} color={["#2F80ED", "#E2574C", "#3FA34D", "#F2C14E", "#7A7F87", "#C46BD8", "#2F80ED"][i % 7]} skin={[P.skinWarm[1], P.skinTan[1], P.skinBrown[1], P.skinFair[1], P.skinDeep[1]][i % 5]} f={lf} seed={i} eyes={false} look={0} />
              {up && <g transform={`translate(${24 * s},${-170 * s}) rotate(10)`}><rect x={-12 * s} y={-40 * s} width={24 * s} height={40 * s} rx={4} fill="#1E1F26" /><rect x={-9 * s} y={-36 * s} width={18 * s} height={30 * s} fill="#BFE0F2" opacity={0.7 + 0.3 * Math.sin(lf / 5 + i)} /></g>}
            </g>
          );
        }))}
      </Shot>
    );
  },

  // a snap punch-in: a hairline crack runs through the sign
  s94: (lf, { dur }) => {
    const S = mall(lf, "ml94", { sign: false });
    const z = 1.6 + 0.5 * E.outCubic(clamp(lf / 14)) + 0.05 * (lf / dur);
    const k = { x: [[0, 0]] as [number, number][], y: [[0, -120]] as [number, number][], z: [[0, z]] as [number, number][] };
    const crack = E.outCubic(clamp((lf - 30) / 50));
    return (
      <Shot f={lf} k={k} id="ml94" bg={S.bg} far={S.far} back={S.back} mid={S.mid}>
        <g transform="translate(960,860) scale(0.9)"><ShopFront f={lf} crack={crack} id="ml94-sf" /></g>
      </Shot>
    );
  },

  // in a far-away kitchen the cooks ignore the recipe card and shrug
  s95: (lf, { dur }) => {
    const S = kitchen(lf, "kt95", { sign: false, warm: 0.4, card: true });
    const k = drift(dur, [880, 540, 1.04], [1180, 540, 1.08]);
    const xs = [540, 980, 1420];
    return (
      <Shot f={lf} k={k} id="kt95" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg} air={<Motes2 f={lf} n={16} o={0.2} color="#C9CED8" />}>
        {xs.map((x, i) => {
          const hd = pillHead(COOK(i + 4), x, S.floor + 30, 1.05);
          return (
            <g key={i}>
              <PillCharacter d={COOK(i + 4)} f={lf} x={x} y={S.floor + 30} scale={1.05} facing={i === 2 ? -1 : 1}
                act={{ seed: 950 + i, expr: [[0, "tired"], [80 + i * 20, "neutral"]], gest: [[0, "rest"], [60 + i * 30, "shrug"], [150 + i * 20, "rest"]], look: [[0, i === 2 ? -0.6 : 0.6, 0.2]], turn: [[0, i === 2 ? -0.2 : 0.2]] }} />
              <CookCap wx={hd.wx} wy={hd.wy} r={hd.r} />
            </g>
          );
        })}
        <g transform="translate(1680,990)"><Fries s={0.8} limp={1} color="#7A7F87" /></g>
      </Shot>
    );
  },

  // phone posts: a pink patty, limp fries; a thumb scrolls
  s96: (lf, { dur }) => {
    const S = tableTop(lf, "tt96", { wood: "#3B2F2A", light: "#F7D9A8" });
    const k = drift(dur, [960, 540, 0.98], [960, 540, 1.04]);
    const sc = E.inOutCubic(clamp((lf - 30) / 120)) * 560;
    const posts = [0, 1, 2, 3];
    const drag = clamp((lf - 30) / 120);
    return (
      <Shot f={lf} k={k} id="tt96" bg={S.bg} far={S.far} back={S.back}>
        <g transform="translate(960,560)">
          <Phone id="tt96-ph" w={540} h={940}>
            <g transform={`translate(0,${-sc})`}>
              {posts.map((i) => (
                <g key={i} transform={`translate(0,${-300 + i * 420})`}>
                  <rect x={-230} y={-160} width={460} height={400} rx={18} fill="#FFFFFF" stroke="#D5DAE3" strokeWidth={3} />
                  <circle cx={-190} cy={-120} r={22} fill={["#9AA3B5", "#C46BD8", "#3FA34D", "#F2C14E"][i]} />
                  <rect x={-156} y={-130} width={140} height={16} rx={8} fill="#C9CED8" />
                  <rect x={-210} y={-80} width={420} height={280} rx={12} fill={i % 2 ? "#EDE6DA" : "#F7E9E4"} />
                  <g transform="translate(0,170)">{i % 2 === 0 ? <Burger s={1.1} raw={1} /> : <Fries s={1.2} limp={1} />}</g>
                </g>
              ))}
            </g>
          </Phone>
        </g>
        <InsertHand x={1170} y={880 - 300 * drag} rot={-40} shape="point" sleeve="#2F80ED" cuff="#F4F1EA" skin={P.skinWarm} s={0.85} />
      </Shot>
    );
  },

  // the creator pushes back from a desk heaped with complaint printouts, arms crossed
  s97: (lf, { dur }) => {
    const S = office(lf, "of97");
    const k = drift(dur, [960, 580, 1.08], [960, 560, 1.18]);
    const back = E.inOutCubic(clamp((lf - 40) / 40));
    return (
      <Shot f={lf} k={k} id="of97" bg={S.bg} far={S.far} back={S.back}>
        <g transform={`translate(${960 + 30 * back},${S.floor})`}>
          <rect x={-120} y={-360} width={240} height={300} rx={30} fill="#2B2F3E" />
          <rect x={-10} y={-60} width={20} height={50} fill="#3A3F52" />
          {[-60, 0, 60].map((x) => <circle key={x} cx={x} cy={-6} r={10} fill="#1E1F26" />)}
        </g>
        <PillCharacter d={J5} f={lf} x={960 + 30 * back} y={S.floor - 20} scale={1.3} sit={1} facing={1}
          act={{ seed: 971, expr: [[0, "tired"], [40, "angry"], [120, "earnest"]], gest: [[0, "type"], [40, "fold"]], look: [[0, 0, 0.4], [60, 0, 0]] }} />
        {S.deskFront}
      </Shot>
    );
  },

  // a courtroom: his lawyer files a thick folder at the bench
  s98: (lf, { dur }) => {
    const S = court(lf, "ct98");
    const k = drift(dur, [800, 560, 1.0], [1120, 560, 1.04]);
    const w = stroll(lf, 10, 90, 520, 760, 110);
    const put = lf > 100;
    return (
      <Shot f={lf} k={k} id="ct98" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg} air={<Motes2 f={lf} n={18} o={0.25} color="#FFE2B0" />}>
        {put && <g transform="translate(860,300) scale(0.3)"><Folder thick={6} /></g>}
        <PillCharacter d={LAWYER(0)} f={lf} x={w.x} y={S.floor + 10} scale={0.95} facing={1} walk={w.walk} rightProp={put ? undefined : <g transform="translate(0,-40) scale(0.3)"><Folder thick={6} /></g>}
          act={{ seed: 981, expr: [[0, "earnest"], [100, "proud"]], gest: [[0, "hold"], [92, "present"], [130, "rest"]], look: [[0, 0.6, -0.2]] }} />
        <g transform="translate(360,1010)"><LawTable /></g>
        <g transform="translate(1560,1010)"><LawTable /></g>
        {[0, 1].map((i) => (
          <PillCharacter key={i} d={LAWYER(i + 1)} f={lf} x={1460 + i * 200} y={S.floor + 60} scale={0.95} facing={-1}
            act={{ seed: 982 + i, expr: [[0, "neutral"], [80, "nervous"]], gest: [[0, "rest"], [90, "fold"]], look: [[0, -0.6, 0]] }} />
        ))}
      </Shot>
    );
  },

  // the countersuit folder "$100,000,000" slams down
  s99: (lf, { dur, T }) => {
    const S = tableTop(lf, "tt99", { wood: "#5A4636", light: "#F7D9A8" });
    const t1 = Math.max(16, T.find(99, "100") - 10);
    const drop = E.inCubic(clamp((lf - (t1 - 18)) / 18));
    const sh = shake(lf, t1, 14, 24);
    const k = drift(dur, [960, 540, 1.02], [960, 540, 1.1]);
    return (
      <Shot f={lf} k={k} id="tt99" bg={S.bg} far={S.far} back={S.back}>
        <g transform={`translate(${(sh.x ?? 0)},${sh.y ?? 0})`}>
          {[0, 1, 2].map((i) => <rect key={i} x={340 + i * 520} y={760 + 30 * rand(i, 2)} width={300} height={200} fill="#F4F1EA" transform={`rotate(${-8 + 8 * i},${490 + i * 520},860)`} opacity={0.9} />)}
          <g transform={`translate(960,${540 - 700 * (1 - drop)}) rotate(${-3 + 6 * (1 - drop)}) scale(${1 + 0.3 * (1 - drop)})`}>
            <rect x={-300} y={-200} width={620} height={460} rx={12} fill="#000" opacity={0.25 * drop} transform="translate(20,30)" />
            <Folder label="$100,000,000" w={640} h={460} color="#E7C98A" thick={8} />
          </g>
          {lf > t1 && Array.from({ length: 10 }, (_, i) => {
            const a = (i / 10) * Math.PI * 2, d = 360 + (lf - t1) * 8;
            return <ellipse key={i} cx={960 + Math.cos(a) * d} cy={560 + Math.sin(a) * d * 0.6} rx={30} ry={14} fill="#FFFFFF" opacity={0.35 * clamp(1 - (lf - t1) / 30)} />;
          })}
        </g>
      </Shot>
    );
  },

  // the two lawyer tables glare across the aisle; both sides point
  "s99.accusing": (lf, { dur }) => {
    const S = court(lf, "ct99");
    const k = drift(dur, [960, 600, 1.1], [960, 600, 1.2]);
    return (
      <Shot f={lf} k={k} id="ct99" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg}>
        <PillCharacter d={LAWYER(0)} f={lf} x={640} y={S.floor + 40} scale={1.15} facing={1}
          act={{ seed: 991, expr: [[0, "angry"]], gest: [[0, "rest"], [20, "point"]], look: [[0, 0.8, 0]] }} />
        <PillCharacter d={LAWYER(1)} f={lf} x={1280} y={S.floor + 40} scale={1.15} facing={-1}
          act={{ seed: 992, expr: [[0, "angry"], [80, "scheming"]], gest: [[0, "rest"], [40, "point"]], look: [[0, -0.8, 0]] }} />
        <g transform="translate(400,1080)"><LawTable w={600} /></g>
        <g transform="translate(1520,1080)"><LawTable w={600} /></g>
      </Shot>
    );
  },

  // a burger with a little blue flag melts away
  s100: (lf, { dur }) => {
    const S = stage(lf, "st100", { top: "#2A2F45", bottom: "#4A4F66", floor: "#2E3242", cards: ["#3C4256", "#33384C"], spot: [960, 420], spotColor: N.cream, skyline: "none", floorY: 860 });
    const k = drift(dur, [960, 560, 1.2], [960, 560, 1.3]);
    const melt = E.inOutCubic(clamp((lf - 20) / (dur - 30)));
    return (
      <Shot f={lf} k={k} id="st100" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg}>
        <ellipse cx={960} cy={760} rx={340} ry={60} fill="#E9E2D0" />
        <ellipse cx={960} cy={752} rx={300} ry={46} fill="#F7F1E3" />
        <ellipse cx={960} cy={752} rx={180 + 140 * melt} ry={26 + 16 * melt} fill="#7A7F87" opacity={0.5 * melt} />
        <g transform="translate(960,750)" opacity={1 - 0.3 * melt}><Burger s={1.6} melt={melt} /></g>
        <g transform={`translate(${1010 + 30 * melt},${750 - 300 * (1 - 0.55 * melt)}) rotate(${50 * melt})`}>
          <rect x={-3} y={-120} width={6} height={130} fill="#C9A27A" />
          <path d="M3,-118 L80,-100 L3,-80 Z" fill={N.blue} />
        </g>
      </Shot>
    );
  },

  // a note: "never lend your name to a product you do not control"; a pen underlines
  s101: (lf, { dur }) => {
    const S = tableTop(lf, "tt101", { wood: "#5A4636", light: "#F7D9A8" });
    const k = drift(dur, [960, 540, 1.0], [960, 560, 1.08]);
    const u = clamp((lf - 120) / 50);
    const px = 600 + 700 * u, py = 820;
    return (
      <Shot f={lf} k={k} id="tt101" bg={S.bg} far={S.far} back={S.back}>
        <g transform="translate(460,160) rotate(-2)">
          <rect x={10} y={14} width={1000} height={760} fill="#000" opacity={0.2} />
          <rect x={0} y={0} width={1000} height={760} fill="#FFF3B0" />
          <rect x={0} y={0} width={1000} height={70} fill="#F2D86A" />
          {Array.from({ length: 9 }, (_, i) => <rect key={i} x={0} y={140 + i * 70} width={1000} height={3} fill="#E6CF7A" />)}
          <FitWord x={500} y={270} text="never lend your name" w={860} size={84} color={P.ink} weight={700} />
          <FitWord x={500} y={420} text="to a product you" w={860} size={84} color={P.ink} weight={700} />
          <FitWord x={500} y={570} text="do not control" w={860} size={92} color={N.neon} weight={800} />
          <path d={`M180,620 Q500,${640} 830,614`} stroke={N.neon} strokeWidth={10} fill="none" strokeLinecap="round" strokeDasharray={`${700 * u} 1000`} />
        </g>
        <g transform={`translate(${px},${py})`}><Pen color={N.neon} rot={145} /></g>
        <InsertHand x={px + 130} y={py + 180} rot={-45} sleeve={P.beastBlue} cuff="#F4F1EA" skin={P.skinWarm} s={0.8} shape="pinch" />
      </Shot>
    );
  },

  // a bright chocolate line: wrappers read "feastables"; workers in hairnets; calendar "january 2022"
  s102: (lf, { dur }) => {
    const S = factory(lf, "fc102");
    const k = drift(dur, [760, 520, 1.0], [1160, 520, 1.02]);
    const xs = [300, 1200, 1700];
    return (
      <Shot f={lf} k={k} id="fc102" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg} air={<Motes2 f={lf} n={16} o={0.25} color="#FFFFFF" />}>
        <g transform="translate(1480,210) rotate(4) scale(0.8)"><Calendar lines={["january", "2022"]} /></g>
        {xs.map((x, i) => (
          <PillCharacter key={i} d={COOK(i + 7)} f={lf} x={x} y={S.belt + 110} scale={1.0} facing={i === 0 ? 1 : -1}
            act={{ seed: 1020 + i, expr: [[0, "happy"]], gest: [[0, "rest"], [40 + i * 30, "show"], [120 + i * 20, "rest"]], look: [[0, 0, 0.6]] }} />
        ))}
        {xs.map((x, i) => {
          const hd = pillHead(COOK(i + 7), x, S.belt + 110, 1.0);
          return <Hairnet key={`h${i}`} wx={hd.wx} wy={hd.wy} r={hd.r} />;
        })}
        <rect x={-900} y={S.belt} width={3800} height={40} rx={10} fill="#3A3F52" />
        <rect x={-900} y={S.belt + 40} width={3800} height={200} fill="#8A8FA8" />
        <rect x={-900} y={S.belt + 40} width={3800} height={12} fill="#C9CED8" />
        {Array.from({ length: 50 }, (_, i) => <rect key={`r${i}`} x={-900 + i * 80 - ((lf * 3) % 80)} y={S.belt + 8} width={40} height={6} rx={3} fill="#5A606C" />)}
        {Array.from({ length: 24 }, (_, i) => {
          const x = -800 + i * 170 + ((lf * 3) % 170);
          return <g key={i} transform={`translate(${x},${S.belt - 30}) rotate(90)`}><ChocBar w={60} h={150} word="feastables" color={[N.blue, N.neon, "#3FA34D", "#F2C14E"][i % 4]} /></g>;
        })}
      </Shot>
    );
  },

  // the creator places a bar on a supermarket shelf, proud
  s103: (lf, { dur }) => {
    const S = store(lf, "st103", { word: "feastables" });
    const k = drift(dur, [960, 560, 1.06], [1000, 560, 1.16]);
    const placed = lf > 120;
    return (
      <Shot f={lf} k={k} id="st103" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg}>
        {S.shelf}
        <PillCharacter d={J5} f={lf} x={1240} y={S.floor + 60} scale={1.25} facing={-1} rightProp={placed ? undefined : <g transform="translate(0,-40) scale(-1,1)"><ChocBar w={60} h={100} word="feastables" color={N.blue} /></g>}
          act={{ seed: 1031, expr: [[0, "happy"], [120, "proud"]], gest: [[0, "show"], [90, "point"], [130, "hips"]], look: [[0, -0.7, 0.1], [140, 0.2, -0.1]], turn: [[0, -0.3], [140, 0]] }} />
      </Shot>
    );
  },

  // store pins bloom across the map: "30,000" stores
  "s103.eventually": (lf, { dur, T }) => {
    const v = gview(lf, [[0, -96, 40, 1100], [dur, -94, 38, 1000]], E.inOutSine);
    const t0 = 0;
    const tN = T.find(103, "30") - 10;
    return (
      <WGlobe f={lf} {...v} night id="g-s103" hl={{ "840": "#2C3E66" }}
        extra={(pr) => (
          <g>
            {dots(pr, PTS_STORE, lf, t0, Math.max(60, tN), "#F2C14E", 3.4)}
            <g opacity={clamp((lf - tN) / 16)} transform="translate(1560,200)">
              <rect x={-170} y={-70} width={340} height={140} rx={24} fill="#F2C14E" />
              <FitWord x={0} y={30} text="30,000" w={280} size={96} color={P.ink} weight={800} />
            </g>
          </g>
        )} />
    );
  },
};
