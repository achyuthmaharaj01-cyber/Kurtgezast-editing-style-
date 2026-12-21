// Chapter 11, the modern leader (sentences 117-131). The creator steps back from the chaos; an
// executive arrives; the numbers say chocolate pays for the spectacle; the studio lot grows around
// a plain star on a plinth (no mascot, no streaming or bank logos: plain lowercase words only).
import React from "react";
import { E, clamp, rand, shade } from "../../lib/anim";
import { Beats } from "./beat";
import { Callout } from "../putin/callout";
import { PillCharacter, PillDesign, pillHead, stroll } from "../putin/rig";
import { Planes, stage } from "../putin/sets";
import { Bloom, Floor, Motes2, Shot, VGrad, drift, shake, zAt } from "../putin/shot";
import { Citizen, HAIRS, InsertHand } from "../putin/things";
import { CounterOnPlinth, FilmCamera } from "./ch01";
import { ChocBar } from "./ch03";
import { COOK, Folder, Hairnet, factory } from "./ch09";
import { CREW, HOUSENBOLD, J6 } from "./cast";
import { CH, P } from "./palette";
import { Calendar, Check, Confetti, FitWord, FlyingBills, Odometer, Phone } from "./props";
import { counterStage, screenInsert, tableTop, warehouse } from "./sets";

const M = CH.modern;

export const EXEC = (i: number): PillDesign => ({ ...CREW(i + 1), id: `mexec${i}`, outfit: "suit", cloth: ["#22304F", "#3B3F4A", "#2F4B7C", "#4A3F3A"][i % 4], shirt: "#EEF1F4", pants: ["#22304F", "#3B3F4A", "#2F4B7C", "#4A3F3A"][i % 4], shoes: P.shoe });
const YOUNG = (i: number): PillDesign => ({ ...CREW(i + 6), id: `young${i}`, outfit: "tshirt", cloth: ["#E2574C", "#3FA34D", "#F2C14E", "#7B5FC0"][i % 4], shirt: ["#E2574C", "#3FA34D", "#F2C14E", "#7B5FC0"][i % 4], pants: "#2B3242" });

// ------------------------------------------------------------------ props
/** A plain five-point star, centred. */
export const Star: React.FC<{ r?: number; color?: string }> = ({ r = 100, color = M.gold }) => {
  const pts = Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r * 0.45 : r;
    return `${Math.cos(a) * rr},${Math.sin(a) * rr}`;
  }).join(" ");
  return (
    <g>
      <polygon points={pts} fill={color} />
      <polygon points={pts} fill="#FFFFFF" opacity={0.18} transform={`scale(0.7) translate(${-r * 0.08},${-r * 0.1})`} />
    </g>
  );
};

/** The star on a stepped plinth, origin = plinth base centre. */
const StarPlinth: React.FC<{ s?: number; f: number; id: string }> = ({ s = 1, f, id }) => (
  <g transform={`scale(${s})`}>
    <rect x={-180} y={-40} width={360} height={40} rx={6} fill="#D9D2C3" />
    <rect x={-130} y={-260} width={260} height={220} rx={6} fill="#E9E2D0" />
    <rect x={-130} y={-260} width={50} height={220} fill="#FFFFFF" opacity={0.25} />
    <rect x={-160} y={-290} width={320} height={34} rx={6} fill="#D9D2C3" />
    <Bloom id={`${id}-st`} x={0} y={-470} r={260} color={M.gold} o={0.35 + 0.08 * Math.sin(f / 25)} />
    <g transform={`translate(0,-470) rotate(${4 * Math.sin(f / 60)})`}><Star r={170} /></g>
  </g>
);

/** A sound stage: a big box with a curved roof and a roll-up door. Origin = base centre. */
const SoundStage: React.FC<{ w?: number; h?: number; lit?: number; c?: string; seed: number }> = ({ w = 520, h = 360, lit = 0, c = "#E9E2D0", seed }) => (
  <g>
    <path d={`M${-w / 2},0 L${-w / 2},${-h} Q0,${-h - 90} ${w / 2},${-h} L${w / 2},0 Z`} fill={c} />
    <path d={`M${-w / 2},${-h} Q0,${-h - 90} ${w / 2},${-h} L${w / 2},${-h + 22} Q0,${-h - 68} ${-w / 2},${-h + 22} Z`} fill={shade(c, -0.15)} />
    <rect x={-w / 2} y={-h} width={w * 0.1} height={h} fill="#FFFFFF" opacity={0.18} />
    {Array.from({ length: 5 }, (_, i) => <rect key={i} x={-w / 2 + 20} y={-h + 60 + i * 50} width={w - 40} height={3} fill={shade(c, -0.08)} />)}
    <rect x={-w * 0.22} y={-h * 0.62} width={w * 0.44} height={h * 0.62} fill={shade(c, -0.35)} />
    <rect x={-w * 0.22} y={-h * 0.62} width={w * 0.44} height={h * 0.62} fill="#FFD98A" opacity={0.85 * lit} />
    {Array.from({ length: 8 }, (_, i) => <rect key={`d${i}`} x={-w * 0.22} y={-h * 0.62 + i * (h * 0.62) / 8} width={w * 0.44} height={2} fill="#000" opacity={0.12} />)}
    <rect x={w * 0.28} y={-140} width={46} height={140} rx={4} fill={shade(c, -0.3)} />
    <circle cx={w * 0.38} cy={-170} r={9} fill={lit > 0.5 ? "#E2574C" : "#8A8F99"} opacity={0.6 + 0.4 * rand(seed, 3)} />
  </g>
);

const Palm: React.FC<{ s?: number; f: number; seed: number; c?: string }> = ({ s = 1, f, seed, c = "#2E4A3A" }) => (
  <g transform={`scale(${s})`}>
    <path d="M-10,0 Q-30,-200 10,-420 L26,-420 Q-6,-200 14,0 Z" fill={shade(c, -0.1)} />
    <g transform={`translate(18,-420) rotate(${3 * Math.sin(f / 50 + seed)})`}>
      {Array.from({ length: 7 }, (_, i) => {
        const a = -170 + i * 28;
        return <path key={i} d="M0,0 Q90,-50 190,30 Q90,-20 0,12 Z" fill={c} transform={`rotate(${a + 90})`} />;
      })}
    </g>
  </g>
);

/** A plain water tower with no lettering. Origin = base centre. */
const WaterTower: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    {[-80, -26, 26, 80].map((x) => <rect key={x} x={x - 6} y={-300} width={12} height={300} fill="#5A606C" />)}
    <path d="M-80,-120 L80,-220 M80,-120 L-80,-220" stroke="#5A606C" strokeWidth={6} />
    <rect x={-130} y={-480} width={260} height={180} rx={20} fill="#C9CED8" />
    <rect x={-130} y={-480} width={50} height={180} fill="#FFFFFF" opacity={0.25} />
    <path d="M-150,-480 L0,-560 L150,-480 Z" fill="#9AA3B5" />
  </g>
);

const GolfCart: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <rect x={-200} y={-250} width={400} height={20} rx={8} fill="#F1EFEA" />
    <rect x={-180} y={-232} width={12} height={150} fill="#9AA3B5" />
    <rect x={168} y={-232} width={12} height={150} fill="#9AA3B5" />
    <path d="M-220,-90 L220,-90 L240,-20 L-240,-20 Z" fill="#F1EFEA" />
    <rect x={-120} y={-140} width={200} height={50} rx={10} fill="#2F4B7C" />
    {[-150, 150].map((x) => <g key={x}><circle cx={x} cy={-10} r={46} fill="#22252E" /><circle cx={x} cy={-10} r={18} fill="#9AA3B5" /></g>)}
  </g>
);

const LampPost: React.FC<{ s?: number; f: number; id: string; on?: number }> = ({ s = 1, f, id, on = 1 }) => (
  <g transform={`scale(${s})`}>
    <rect x={-10} y={-620} width={20} height={620} fill="#2B3242" />
    <rect x={-30} y={-20} width={60} height={20} rx={6} fill="#2B3242" />
    <path d="M0,-620 Q40,-660 90,-640" stroke="#2B3242" strokeWidth={14} fill="none" />
    <ellipse cx={96} cy={-622} rx={34} ry={18} fill="#2B3242" />
    <ellipse cx={96} cy={-608} rx={22} ry={8} fill="#FFE2A0" opacity={on} />
    <Bloom id={`${id}-lp`} x={96} y={-600} r={160} color="#FFE2A0" o={0.35 * on * (0.95 + 0.05 * Math.sin(f / 9))} />
  </g>
);

/** A modern office chair seen from the front. */
const Chair: React.FC<{ c?: string }> = ({ c = "#2B3242" }) => (
  <g>
    <rect x={-70} y={-260} width={140} height={170} rx={30} fill={c} />
    <rect x={-80} y={-100} width={160} height={30} rx={12} fill={shade(c, 0.1)} />
    <rect x={-8} y={-70} width={16} height={50} fill="#5A606C" />
    <path d="M-70,-10 L70,-10" stroke="#5A606C" strokeWidth={10} strokeLinecap="round" />
  </g>
);

/** The long boardroom table, top edge at -180. */
export const HQTable: React.FC<{ w?: number }> = ({ w = 1500 }) => (
  <g>
    <rect x={-w / 2} y={-180} width={w} height={30} rx={10} fill="#E9E6E0" />
    <rect x={-w / 2} y={-180} width={w} height={8} rx={4} fill="#FFFFFF" opacity={0.6} />
    <rect x={-w / 2 + 30} y={-150} width={w - 60} height={150} fill="#C9CED8" />
    <rect x={-w / 2 + 30} y={-150} width={w - 60} height={14} fill="#000" opacity={0.1} />
  </g>
);

/** A clapperboard with one big number. Centred. `snap` 0..1 closes the clapper. */
const Clapper: React.FC<{ n: string; snap: number; s?: number }> = ({ n, snap, s = 1 }) => {
  const stripes = (y: number) => Array.from({ length: 6 }, (_, i) => <path key={i} d={`M${-200 + i * 70},${y} l40,0 l-30,46 l-40,0 Z`} fill="#F1EFEA" />);
  return (
    <g transform={`scale(${s})`}>
      <rect x={-210} y={-100} width={420} height={300} rx={14} fill="#000" opacity={0.25} transform="translate(12,16)" />
      <rect x={-210} y={-100} width={420} height={300} rx={14} fill="#22252E" />
      <rect x={-210} y={-100} width={420} height={46} fill="#2E323E" />
      <g>{stripes(-100)}</g>
      <rect x={-180} y={-30} width={360} height={3} fill="#5A606C" />
      <FitWord x={0} y={150} text={n} w={300} size={180} color="#F1EFEA" weight={800} />
      <g transform={`translate(-210,-100) rotate(${-28 * (1 - snap)})`}>
        <rect x={0} y={-50} width={420} height={46} rx={6} fill="#22252E" />
        <g transform="translate(210,-50)">{stripes(0)}</g>
      </g>
    </g>
  );
};

// ------------------------------------------------------------------ sets
/** The new headquarters: a glass wall over a dusk skyline, a chart screen, a carpeted floor. */
export const hq = (f: number, id: string, opt: { screen?: React.ReactNode; dusk?: number; scr?: boolean } = {}): Planes & { floor: number } => {
  const { screen, dusk = 1, scr = true } = opt;
  const floor = 905;
  return {
    bg: M.navy,
    floor,
    far: (
      <g>
        <VGrad id={`${id}-sky`} y={-600} h={1500} top={shade(M.navy, -0.1)} bottom={dusk ? "#E9A15A" : M.blue} />
        <Bloom id={`${id}-sun`} x={1500} y={760} r={900} color="#FFB36B" o={0.45 * dusk} />
        {Array.from({ length: 30 }, (_, i) => {
          const x = -700 + i * 125 + 40 * rand(i, 2);
          const h = 260 + 380 * rand(i, 5);
          const c = shade("#1E2A4A", 0.12 * rand(i, 9));
          return (
            <g key={i}>
              <rect x={x} y={900 - h} width={110} height={h + 200} fill={c} />
              {Array.from({ length: Math.floor(h / 46) }, (_, j) => Array.from({ length: 3 }, (_, q) => (
                rand(i * 31 + j * 7 + q, 4) > 0.55 ? <rect key={`${j}-${q}`} x={x + 14 + q * 32} y={900 - h + 20 + j * 46} width={18} height={24} fill="#FFD98A" opacity={0.55 + 0.3 * Math.sin(f / 70 + i + j)} /> : null
              )))}
            </g>
          );
        })}
      </g>
    ),
    back: (
      <g>
        {/* glass wall frame */}
        <rect x={-900} y={-600} width={3800} height={640} fill="#1B2438" />
        <rect x={-900} y={40} width={3800} height={14} fill="#8A93A8" />
        {Array.from({ length: 16 }, (_, i) => <rect key={i} x={-760 + i * 280} y={40} width={16} height={floor - 40} fill="#3B4560" />)}
        <rect x={-900} y={380} width={3800} height={10} fill="#3B4560" />
        {Array.from({ length: 8 }, (_, i) => <path key={`r${i}`} d={`M${-600 + i * 560},60 L${-420 + i * 560},60 L${-760 + i * 560},${floor} L${-940 + i * 560},${floor} Z`} fill="#FFFFFF" opacity={0.04} />)}
        {/* ceiling lights */}
        {Array.from({ length: 8 }, (_, i) => <rect key={`c${i}`} x={-400 + i * 400} y={-10} width={220} height={12} rx={6} fill="#F4F1EA" opacity={0.8} />)}
        {/* chart screen on a dark panel */}
        {scr && (
          <g>
            <rect x={600} y={100} width={720} height={420} rx={14} fill="#121826" />
            <rect x={620} y={120} width={680} height={380} rx={8} fill="#0E1424" />
            <Bloom id={`${id}-scr`} x={960} y={310} r={520} color="#5B8BD0" o={0.25} />
            <g transform="translate(960,310)">{screen}</g>
          </g>
        )}
        {/* plants */}
        {[180, 1740].map((x, i) => (
          <g key={`p${i}`} transform={`translate(${x},${floor})`}>
            <path d="M-60,0 L-50,-110 L50,-110 L60,0 Z" fill="#E9E6E0" />
            {Array.from({ length: 9 }, (_, k) => <ellipse key={k} cx={0} cy={-200} rx={26} ry={110} fill={k % 2 ? "#3FA34D" : "#2E7D3A"} transform={`rotate(${-70 + k * 17 + 2 * Math.sin(f / 60 + k)},0,-110)`} />)}
          </g>
        ))}
      </g>
    ),
    mid: (
      <g>
        <rect x={-900} y={floor} width={3800} height={800} fill="#2B3450" />
        <Floor id={`${id}-fl`} y={floor} color="#323C5A" kind="carpet" />
      </g>
    ),
    fg: (
      <g>
        {/* a glass of water and a laptop lid at the frame edges */}
        <g transform="translate(-60,1150)">
          <path d="M-60,-200 L60,-200 L48,0 L-48,0 Z" fill="#D5E6F2" opacity={0.55} />
          <path d="M-54,-120 L54,-120 L48,0 L-48,0 Z" fill="#9CC8E6" opacity={0.5} />
          <rect x={-60} y={-200} width={16} height={200} fill="#FFFFFF" opacity={0.4} />
        </g>
        <g transform="translate(2020,1120) rotate(-12)">
          <rect x={-260} y={-160} width={520} height={320} rx={20} fill="#C9CED8" />
          <rect x={-260} y={-160} width={520} height={20} rx={10} fill="#FFFFFF" opacity={0.4} />
        </g>
      </g>
    ),
  };
};

/** The studio lot at sunset: water tower, palms, rows of sound stages. */
const lot = (f: number, id: string, opt: { lit?: number[]; rows?: boolean; star?: boolean } = {}): Planes & { floor: number } => {
  const { lit = [], rows = true, star = false } = opt;
  const floor = 860;
  return {
    bg: "#2F4B7C",
    floor,
    far: (
      <g>
        <VGrad id={`${id}-sky`} y={-900} h={1800} top="#2F4B7C" bottom="#F6B26B" />
        <Bloom id={`${id}-sun`} x={1500} y={560} r={700} color="#FFD98A" o={0.55} />
        <circle cx={1500} cy={560} r={90} fill="#FFE7B0" />
        {Array.from({ length: 6 }, (_, i) => <ellipse key={i} cx={-300 + i * 520 + 30 * Math.sin(f / 200 + i)} cy={120 + 60 * rand(i, 3)} rx={180} ry={26} fill="#F8D2A8" opacity={0.45} />)}
        <path d={`M-900,640 ${Array.from({ length: 24 }, (_, i) => `L${-900 + i * 170},${560 + 50 * Math.sin(i * 1.3)}`).join(" ")} L3000,640 L3000,900 L-900,900 Z`} fill="#B07A6A" opacity={0.6} />
      </g>
    ),
    back: (
      <g>
        <g transform="translate(-120,700)"><WaterTower s={0.9} /></g>
        {[-260, 120, 2000, 2300].map((x, i) => <g key={i} transform={`translate(${x},720)`}><Palm s={0.9 + 0.2 * rand(i, 2)} f={f} seed={i} /></g>)}
        {rows && Array.from({ length: 7 }, (_, i) => (
          <g key={`s${i}`} transform={`translate(${-500 + i * 460},700)`}>
            <SoundStage w={400} h={280} seed={i} lit={lit[i] ?? 0} c={i % 2 ? "#E9E2D0" : "#DCD3C0"} />
          </g>
        ))}
        <rect x={-900} y={700} width={3800} height={300} fill="#C9B48A" />
      </g>
    ),
    mid: (
      <g>
        {rows && Array.from({ length: 5 }, (_, i) => (
          <g key={`m${i}`} transform={`translate(${-220 + i * 600 + (i >= 2 ? 0 : 0)},${floor - 40})`}>
            {(i !== 2 || !star) && <SoundStage w={520} h={360} seed={i + 9} lit={lit[i + 7] ?? 0} c={i % 2 ? "#F1EAD8" : "#E9E2D0"} />}
          </g>
        ))}
        <rect x={-900} y={floor - 40} width={3800} height={900} fill="#D9C7A0" />
        <rect x={-900} y={floor - 40} width={3800} height={8} fill="#FFFFFF" opacity={0.3} />
        {Array.from({ length: 30 }, (_, i) => <rect key={`l${i}`} x={-900 + i * 140} y={floor + 60} width={80} height={8} rx={4} fill="#F1EAD8" opacity={0.7} />)}
      </g>
    ),
    fg: (
      <g>
        <g transform="translate(-120,1180)"><LampPost s={1.25} f={f} id={`${id}-l`} /></g>
        <g transform="translate(2040,1160)"><GolfCart s={1.1} /></g>
      </g>
    ),
  };
};

/** A living room at night: TV on a console, shelves, a lamp, a window on a quiet street. */
const living = (f: number, id: string, tv: React.ReactNode): Planes => ({
  bg: "#2A2230",
  far: (
    <g>
      <rect x={-900} y={-600} width={3800} height={2400} fill="#3A2E3A" />
      {Array.from({ length: 30 }, (_, i) => <rect key={i} x={-900 + i * 130} y={-600} width={60} height={1500} fill="#FFFFFF" opacity={0.025} />)}
      {/* window: night street */}
      <g transform="translate(1520,180)">
        <rect x={0} y={0} width={360} height={420} fill="#141A33" />
        <rect x={0} y={300} width={360} height={120} fill="#22263A" />
        {[40, 170, 280].map((x, i) => <g key={i}><rect x={x} y={220 - 30 * i} width={70} height={110 + 30 * i} fill="#2A2F45" /><rect x={x + 22} y={250 - 30 * i} width={20} height={24} fill="#FFD98A" opacity={0.7} /></g>)}
        <rect x={120} y={150} width={8} height={200} fill="#5A606C" />
        <Bloom id={`${id}-sl`} x={124} y={150} r={90} color="#FFE2A0" o={0.5} />
        <rect x={-14} y={-14} width={388} height={448} fill="none" stroke="#5A4A4A" strokeWidth={28} />
        <rect x={172} y={0} width={14} height={420} fill="#5A4A4A" />
      </g>
    </g>
  ),
  back: (
    <g>
      {/* shelves */}
      {[0, 1, 2].map((r) => (
        <g key={r} transform={`translate(80,${200 + r * 150})`}>
          <rect x={0} y={0} width={340} height={14} fill="#6B4A33" />
          {Array.from({ length: 9 }, (_, i) => <rect key={i} x={10 + i * 34} y={-90 + 20 * rand(i, r)} width={26} height={90 - 20 * rand(i, r)} fill={["#E2574C", "#2F80ED", "#F2C14E", "#3FA34D", "#9AA3B5"][(i + r) % 5]} opacity={0.85} />)}
        </g>
      ))}
      {/* lamp */}
      <g transform="translate(1420,760)">
        <rect x={-6} y={-300} width={12} height={300} fill="#3A2C25" />
        <path d="M-70,-300 L70,-300 L50,-380 L-50,-380 Z" fill="#F4E3C3" />
        <Bloom id={`${id}-lamp`} x={0} y={-320} r={260} color="#FFD98A" o={0.45} />
      </g>
      {/* console and TV */}
      <rect x={480} y={720} width={960} height={120} rx={10} fill="#5A4030" />
      <rect x={480} y={720} width={960} height={12} rx={6} fill="#FFFFFF" opacity={0.12} />
      <rect x={950} y={690} width={20} height={40} fill="#22252E" />
      <rect x={560} y={240} width={800} height={460} rx={16} fill="#111318" />
      <g transform="translate(960,470)">{tv}</g>
      <Bloom id={`${id}-tv`} x={960} y={500} r={900} color="#8FB8FF" o={0.22 + 0.06 * Math.sin(f / 7)} />
      <rect x={-900} y={840} width={3800} height={600} fill="#4A3A40" />
      <Floor id={`${id}-fl`} y={840} color="#54424A" kind="carpet" />
    </g>
  ),
});

/** A tiny game show on a TV: lights and a crowd of plain dots. Centred, 760 x 420. */
const TinyShow: React.FC<{ f: number; id: string }> = ({ f, id }) => (
  <g>
    <defs><clipPath id={`${id}-cl`}><rect x={-380} y={-210} width={760} height={420} rx={8} /></clipPath></defs>
    <g clipPath={`url(#${id}-cl)`}>
      <rect x={-380} y={-210} width={760} height={420} fill="#3A2C40" />
      {Array.from({ length: 7 }, (_, i) => {
        const a = 0.35 * Math.sin(f / 30 + i);
        return <path key={i} d={`M${-300 + i * 100},-210 L${-300 + i * 100 + 200 * Math.sin(a) - 30},210 L${-300 + i * 100 + 200 * Math.sin(a) + 30},210 Z`} fill="#FFE9B0" opacity={0.16} />;
      })}
      <rect x={-380} y={70} width={760} height={140} fill="#2A2030" />
      {Array.from({ length: 4 }, (_, r) => Array.from({ length: 22 }, (_, i) => (
        <g key={`${r}-${i}`} transform={`translate(${-360 + i * 34 + (r % 2) * 17},${90 + r * 30 + 2 * Math.sin(f / 8 + i)})`}>
          <circle r={9} fill={["#C98F6A", "#8A5A3C", "#E8B793", "#5A3A28"][(i + r) % 4]} />
          <rect x={-5} y={10} width={10} height={8} fill="#F7F9FB" />
        </g>
      )))}
      <circle cx={0} cy={-40} r={60} fill={M.gold} opacity={0.85} />
      <circle cx={0} cy={-40} r={40} fill="#FFF3C4" opacity={0.6 + 0.3 * Math.sin(f / 6)} />
    </g>
  </g>
);

/** Foreground sofa back with three heads seen from behind. `lean` 0..1. */
const SofaBack: React.FC<{ f: number; lean: number }> = ({ f, lean }) => (
  <g>
    {[[620, 1.05, "#3A2C25"], [960, 0.8, "#9C7650"], [1300, 1.0, "#1E1A18"]].map(([x, s, hair], i) => {
      const y = 900 - 30 * lean + 4 * Math.sin(f / 40 + i);
      return (
        <g key={i} transform={`translate(${x as number},${y}) scale(${s as number})`}>
          <ellipse cx={0} cy={120} rx={120} ry={90} fill="#1E1A22" />
          <ellipse cx={0} cy={0} rx={82} ry={92} fill={hair as string} />
          <ellipse cx={-30} cy={-30} rx={30} ry={40} fill="#FFFFFF" opacity={0.08} />
        </g>
      );
    })}
    <path d="M-300,1000 Q960,930 2220,1000 L2220,1300 L-300,1300 Z" fill="#5B3A4A" />
    <path d="M-300,1000 Q960,930 2220,1000 L2220,1030 Q960,960 -300,1030 Z" fill="#FFFFFF" opacity={0.08} />
  </g>
);

const nameplate = (text: string) => (
  <g>
    <rect x={-360} y={-90} width={720} height={180} rx={14} fill="#000" opacity={0.25} transform="translate(14,18)" />
    <rect x={-360} y={-90} width={720} height={180} rx={14} fill="#5A4030" />
    <rect x={-320} y={-60} width={640} height={120} rx={8} fill="#D8DCE3" />
    <rect x={-320} y={-60} width={640} height={20} rx={8} fill="#FFFFFF" opacity={0.5} />
    <FitWord x={0} y={22} text={text} w={560} size={64} color={P.ink} weight={800} />
  </g>
);

/** A leather briefcase seen from above, handle at the top. Origin = centre. */
const Briefcase: React.FC<{ latch: number }> = ({ latch }) => (
  <g>
    <rect x={-480} y={-280} width={960} height={600} rx={40} fill="#000" opacity={0.25} transform="translate(18,24)" />
    <rect x={-480} y={-280} width={960} height={600} rx={40} fill="#6B4A33" />
    <rect x={-450} y={-250} width={900} height={540} rx={28} fill="none" stroke="#5A3C28" strokeWidth={6} strokeDasharray="14 10" />
    <rect x={-480} y={-280} width={960} height={40} rx={20} fill="#FFFFFF" opacity={0.1} />
    <path d="M-120,-280 L-120,-360 Q-120,-400 -80,-400 L80,-400 Q120,-400 120,-360 L120,-280" stroke="#4A3022" strokeWidth={36} fill="none" />
    {[-300, 300].map((x) => (
      <g key={x} transform={`translate(${x},-250)`}>
        <rect x={-50} y={-30} width={100} height={60} rx={10} fill="#C9A24A" />
        <rect x={-30} y={-14 - 20 * latch} width={60} height={28} rx={6} fill="#E8C46A" />
      </g>
    ))}
  </g>
);

/** A luggage tag on a string from (0,0) to (dx,len); the tag hangs upright there and swings a little. */
const Tag: React.FC<{ text: string; dx: number; ang: number; len?: number; w?: number }> = ({ text, dx, ang, len = 160, w = 380 }) => (
  <g>
    <path d={`M0,0 Q${dx * 0.4},${len * 0.2} ${dx},${len}`} stroke="#F1EFEA" strokeWidth={6} fill="none" />
    <g transform={`translate(${dx},${len}) rotate(${ang})`}>
      <path d={`M${-w / 2},20 L${-w / 2 + 40},-20 L${w / 2},-20 L${w / 2},120 L${-w / 2 + 40},120 L${-w / 2},80 Z`} fill="#000" opacity={0.2} transform="translate(10,14)" />
      <path d={`M${-w / 2},20 L${-w / 2 + 40},-20 L${w / 2},-20 L${w / 2},120 L${-w / 2 + 40},120 L${-w / 2},80 Z`} fill="#F4EBD9" />
      <circle cx={-w / 2 + 40} cy={50} r={12} fill="#C9B48A" />
      <FitWord x={30} y={70} text={text} w={w - 120} size={56} color={P.ink} weight={800} />
    </g>
  </g>
);

// ------------------------------------------------------------------ beats
export const CH11: Beats = {
  // dusk at the new office: the creator rolls up the old blueprints while the room empties
  s117: (lf, { dur }) => {
    const S = hq(lf, "hq117", { scr: false });
    const k = drift(dur, [960, 560, 1.04], [960, 560, 1.14]);
    const roll = E.inOutCubic(clamp((lf - 50) / 120));
    const picked = false;
    const rollProp = <g transform="translate(0,-10)"><rect x={-150} y={-20} width={300} height={40} rx={20} fill="#5B8BD0" /><rect x={-150} y={-20} width={300} height={10} rx={5} fill="#FFFFFF" opacity={0.3} /><ellipse cx={150} cy={0} rx={10} ry={20} fill="#3E6BB0" /></g>;
    const leaver = stroll(lf, 0, dur, 1400, 2300, 90);
    return (
      <Shot f={lf} k={k} id="hq117" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg} air={<Motes2 f={lf} n={18} o={0.25} color="#FFE2B0" />}>
        {[420, 600].map((x, i) => <g key={i} transform={`translate(${x},${S.floor})`}><Chair /></g>)}
        <g transform={`translate(${380},${S.floor + 10})`}>
          {[0, 1].map((i) => <g key={i} transform={`translate(${i * 70 - 30},${-i * 80})`}><rect x={-80} y={-80} width={160} height={80} rx={6} fill="#C9A27A" /><rect x={-80} y={-80} width={160} height={14} fill="#A87650" /></g>)}
        </g>
        <PillCharacter d={CREW(3)} f={lf} x={leaver.x} y={S.floor} scale={0.95} facing={1} walk={leaver.walk}
          act={{ seed: 1171, expr: [[0, "neutral"]], gest: [[0, "carry"]], look: [[0, 0.6, 0]] }} />
        <PillCharacter d={J6} f={lf} x={1060} y={S.floor} scale={1.2} facing={-1} rightProp={picked ? rollProp : undefined}
          act={{ seed: 1172, expr: [[0, "earnest"], [120, "neutral"], [200, "proud"]], gest: [[0, "explain"], [176, "present"]], look: [[0, -0.3, 0.6], [190, 0.2, -0.1]], turn: [[0, -0.2]] }} />
        <g transform="translate(960,1060)"><HQTable w={1300} /></g>
        {!picked && (
          <g transform="translate(860,890)">
            <path d={`M${-300 + 560 * roll},-6 L260,-6 L290,30 L${-270 + 560 * roll},30 Z`} fill="#3E6BB0" />
            {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M${Math.max(-260 + i * 90, -300 + 560 * roll)},-2 L${Math.max(-240 + i * 90, -300 + 560 * roll)},26`} stroke="#9CC0EE" strokeWidth={2} />)}
            <rect x={-310 + 560 * roll} y={-14} width={30 + 10 * roll} height={50} rx={14} fill="#5B8BD0" />
          </g>
        )}
      </Shot>
    );
  },

  // a desk plate "night media" lifted off the desk; a calendar "may 2024"
  s118: (lf, { dur, T }) => {
    const S = tableTop(lf, "tt118", { wood: "#5A4636", light: "#FFE2B0" });
    const k = drift(dur, [960, 540, 1.02], [960, 540, 1.1]);
    const tS = Math.max(30, T.find(118, "split") - 6);
    const lift = E.inOutCubic(clamp((lf - tS) / 90));
    const handIn = E.outCubic(clamp((lf - (tS - 30)) / 26));
    const land = E.outBack(clamp((lf - 6) / 20));
    return (
      <Shot f={lf} k={k} id="tt118" bg={S.bg} far={S.far} back={S.back}>
        <g transform={`translate(1500,${170 - (1 - land) * 120}) rotate(${4 - (1 - land) * 8}) scale(1.05)`} opacity={clamp(land * 3)}>
          <rect x={-140} y={16} width={300} height={340} rx={14} fill="#000" opacity={0.2} />
          <Calendar lines={["may", "2024"]} />
        </g>
        <rect x={340} y={650} width={760} height={30} rx={12} fill="#000" opacity={0.25 * (1 - lift)} />
        <g transform={`translate(${720},${560 - 520 * lift}) scale(${1 + 0.25 * lift}) rotate(${-4 + 10 * lift})`}>{nameplate("night media")}</g>
        <InsertHand x={720} y={420 - 520 * lift - 500 * (1 - handIn)} rot={180} shape="pinch" sleeve="#2B3242" cuff="#EEF1F4" skin={P.skinWarm} s={1.0} />
      </Shot>
    );
  },

  // the new executive arrives and shakes the creator's hand
  s119: (lf, { dur, T }) => {
    const S = hq(lf, "hq119", { screen: <g><rect x={-300} y={-140} width={600} height={280} rx={6} fill="#14203A" /><path d="M-260,100 L-140,40 L-20,60 L100,-20 L240,-90" stroke="#5B8BD0" strokeWidth={8} fill="none" /></g> });
    const k = drift(dur, [960, 520, 1.1], [960, 520, 1.18]);
    const tJ = Math.max(6, T.find(119, "Jeffrey"));
    const hx = 1150, jx = 780, sc = 1.2;
    const hd = pillHead(HOUSENBOLD, hx, S.floor, sc);
    return (
      <Shot f={lf} k={k} id="hq119" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg} air={<Motes2 f={lf} n={18} o={0.25} color="#FFE2B0" />}>
        <PillCharacter d={J6} f={lf} x={jx} y={S.floor} scale={sc} facing={1}
          act={{ seed: 1191, expr: [[0, "happy"]], gest: [[0, "rest"], [10, "handshake"]], look: [[0, 0.8, 0]] }} />
        <PillCharacter d={HOUSENBOLD} f={lf} x={hx} y={S.floor} scale={sc} facing={-1}
          act={{ seed: 1192, expr: [[0, "earnest"], [60, "happy"]], gest: [[0, "rest"], [4, "handshake"]], look: [[0, -0.8, 0]], turn: [[0, -0.2]] }} />
        <Callout f={lf} at={tJ} text="jeffrey housenbold" x={hd.wx} y={hd.wy} r={hd.r} side={1} tone="light" z={zAt(k, tJ)} />
      </Shot>
    );
  },

  // his briefcase: a tag reading "shutterfly" swings into view; the latch clicks
  "s119.the": (lf, { dur }) => {
    const S = tableTop(lf, "tt119a", { wood: "#3B2F2A", light: "#FFE2B0" });
    const k = drift(dur, [880, 420, 1.28], [880, 420, 1.36]);
    const swing = 34 * Math.exp(-lf / 40) * Math.cos(lf / 7);
    const latch = E.outBack(clamp((lf - 40) / 10));
    const sh = shake(lf, 46, 4, 10);
    return (
      <Shot f={lf} k={k} id="tt119a" bg={S.bg} far={S.far} back={S.back}>
        <g transform={`translate(${960 + (sh.x ?? 0)},${640 + (sh.y ?? 0)})`}>
          <Briefcase latch={latch} />
          <g transform="translate(-90,-380)"><Tag text="shutterfly" dx={-200} ang={swing * 0.3} len={240} /></g>
        </g>
      </Shot>
    );
  },

  // wider: a second tag, "softbank", on the other side of the handle
  "s119.and": (lf, { dur }) => {
    const S = tableTop(lf, "tt119b", { wood: "#3B2F2A", light: "#FFE2B0" });
    const k = drift(dur, [960, 480, 1.0], [960, 480, 1.06]);
    const swing = 40 * Math.exp(-lf / 40) * Math.cos(lf / 7);
    return (
      <Shot f={lf} k={k} id="tt119b" bg={S.bg} far={S.far} back={S.back}>
        <g transform="translate(960,640)">
          <Briefcase latch={1} />
          <g transform="translate(-90,-380)"><Tag text="shutterfly" dx={-200} ang={2 * Math.sin(lf / 30)} len={240} /></g>
          <g transform="translate(90,-380)"><Tag text="softbank" dx={200} ang={swing * 0.3} len={240} /></g>
        </g>
      </Shot>
    );
  },

  // a door plate "ceo, beast industries" is screwed on; a calendar "september 2024"; he adjusts his cuffs
  "s119.naming": (lf, { dur }) => {
    const floor = 905;
    const k = drift(dur, [1000, 520, 1.0], [1040, 520, 1.08]);
    const slide = E.outCubic(clamp((lf - 8) / 24));
    const turn = E.outCubic(clamp((lf - 34) / 60));
    return (
      <Shot f={lf} k={k} id="cor119" bg="#2B3450"
        far={<g><rect x={-900} y={-600} width={3800} height={2400} fill="#C9CED8" />{Array.from({ length: 14 }, (_, i) => <rect key={i} x={-800 + i * 300} y={-600} width={4} height={1600} fill="#B5BBC7" />)}<Bloom id="cor119-l" x={900} y={200} r={1100} color="#FFFFFF" o={0.35} /></g>}
        back={
          <g>
            <rect x={-900} y={floor - 30} width={3800} height={30} fill="#9AA3B5" />
            <rect x={-900} y={floor} width={3800} height={800} fill="#5A606C" />
            <Floor id="cor119-fl" y={floor} color="#646B7A" kind="tile" />
            {/* door */}
            <rect x={380} y={floor - 680} width={400} height={680} fill="#5A4030" />
            <rect x={400} y={floor - 660} width={360} height={660} fill="#7A5A40" />
            <rect x={430} y={floor - 620} width={300} height={260} rx={6} fill="#B9D3E6" opacity={0.6} />
            <circle cx={720} cy={floor - 330} r={16} fill="#C9A24A" />
            {/* the calendar on the wall */}
            <g transform="translate(1400,170) rotate(2) scale(0.78)">
              <rect x={-140} y={16} width={300} height={340} rx={14} fill="#000" opacity={0.18} />
              <Calendar lines={["september", "2024"]} />
            </g>
          </g>
        }
      >
        <g transform={`translate(${1050 + 400 * (1 - slide)},430)`} opacity={clamp(slide * 2)}>
          <rect x={-190} y={-70} width={380} height={140} rx={10} fill="#000" opacity={0.2} transform="translate(8,10)" />
          <rect x={-190} y={-70} width={380} height={140} rx={10} fill="#2B3242" />
          <rect x={-170} y={-50} width={340} height={100} rx={6} fill="#E5E5E5" />
          <FitWord x={0} y={14} text="ceo, beast industries" w={300} size={40} color={P.ink} weight={800} />
          {[[-172, -52], [172, -52], [-172, 52], [172, 52]].map(([x, y], i) => (
            <g key={i} transform={`translate(${x},${y}) rotate(${turn * 720 + i * 40})`}>
              <circle r={9} fill="#9AA3B5" />
              <rect x={-7} y={-1.5} width={14} height={3} fill="#5A606C" />
            </g>
          ))}
        </g>
        <PillCharacter d={HOUSENBOLD} f={lf} x={1600} y={floor} scale={1.35} facing={-1}
          act={{ seed: 1193, expr: [[0, "neutral"], [80, "proud"]], gest: [[0, "clasp"], [70, "rest"], [100, "clasp"]], look: [[0, -0.7, 0], [90, 0, 0.5], [130, -0.6, -0.1]] }} />
      </Shot>
    );
  },

  // the creator's playground: slides, a foam pit, a cash cannon firing, a bouncing crew
  s120: (lf, { dur }) => {
    const S = warehouse(lf, "wh120", { door: 0.3, sets: false });
    const k = drift(dur, [760, 520, 1.0], [1160, 520, 1.04]);
    const shots = [30, 100, 160];
    const recoil = shots.reduce((a, t) => a + (lf >= t ? Math.exp(-(lf - t) / 6) * (lf - t < 30 ? 1 : 0) : 0), 0);
    return (
      <Shot f={lf} k={k} id="wh120" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg} air={<Motes2 f={lf} n={30} o={0.35} color="#FFE2A0" />}>
        {/* slides */}
        {[[260, "#E2574C"], [1720, "#F2C14E"]].map(([x, c], i) => (
          <g key={i} transform={`translate(${x as number},${S.floor})`}>
            <rect x={-30} y={-460} width={24} height={460} fill="#9AA3B5" />
            <rect x={110} y={-460} width={24} height={460} fill="#9AA3B5" />
            <rect x={-40} y={-470} width={190} height={20} rx={8} fill="#C9CED8" />
            <path d="M120,-460 Q300,-420 340,-200 Q370,-40 520,0 L470,0 Q330,-60 300,-200 Q260,-400 80,-440 Z" fill={c as string} />
          </g>
        ))}
        {/* foam pit */}
        <g transform={`translate(960,${S.floor})`}>
          <rect x={-340} y={-130} width={680} height={130} rx={14} fill="#2F80ED" />
          {Array.from({ length: 34 }, (_, i) => {
            const bx = -310 + (i % 12) * 54 + 10 * rand(i, 2);
            const by = -150 - Math.floor(i / 12) * 34 - 14 * Math.abs(Math.sin(lf / 9 + i));
            return <rect key={i} x={bx} y={by} width={48} height={40} rx={8} fill={["#F2C14E", "#E2574C", "#3FA34D", "#FFFFFF", "#7B5FC0"][i % 5]} transform={`rotate(${20 * rand(i, 5) - 10},${bx + 24},${by + 20})`} />;
          })}
          <rect x={-340} y={-40} width={680} height={40} fill="#1F6AD0" />
        </g>
        {/* crew bouncing in front */}
        {[540, 1380].map((x, i) => (
          <PillCharacter key={i} d={CREW(i + 4)} f={lf} x={x} y={S.floor + 60} scale={1.0} facing={i ? -1 : 1}
            act={{ seed: 1201 + i, expr: [[0, "joy"]], gest: [[0, "cheer"]], look: [[0, i ? -0.5 : 0.5, -0.3]], hop: [10 + i * 20, 70 + i * 20, 130 + i * 20, 190] }} />
        ))}
        {/* the cash cannon */}
        <g transform={`translate(${1180 - 20 * recoil},${S.floor + 50})`}>
          <g transform="rotate(-30)">
            <rect x={-40} y={-50} width={300} height={100} rx={40} fill="#3A3F52" />
            <rect x={220} y={-60} width={60} height={120} rx={20} fill="#2A2E38" />
            <rect x={-40} y={-50} width={300} height={18} rx={9} fill="#FFFFFF" opacity={0.15} />
          </g>
          <circle cx={0} cy={40} r={46} fill="#22252E" />
          <circle cx={0} cy={40} r={18} fill="#9AA3B5" />
        </g>
        {shots.map((t, i) => <FlyingBills key={i} f={lf} t0={t} x={1420} y={S.floor - 40} n={16} seed={i + 3} spread={1.2} dir={1} fade={110} />)}
      </Shot>
    );
  },

  // the same pieces, tidied into rows like a studio lot
  "s120.into": (lf, { dur }) => {
    const S = lot(lf, "lt120", { lit: [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0] });
    const k = drift(dur, [960, 620, 1.0], [960, 480, 0.94]);
    return <Shot f={lf} k={k} id="lt120" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg} air={<Motes2 f={lf} n={20} o={0.3} color="#FFE2B0" />} />;
  },

  // an investor folder (no logos) opens; a calendar "2025"
  s121: (lf, { dur, T }) => {
    const S = tableTop(lf, "tt121", { wood: "#4A3A30", light: "#FFE2B0" });
    const k = drift(dur, [960, 540, 1.02], [960, 540, 1.1]);
    const tO = Math.max(40, T.find(121, "showed") - 40);
    const open = E.inOutCubic(clamp((lf - tO) / 40));
    const land = E.outBack(clamp((lf - 4) / 20));
    return (
      <Shot f={lf} k={k} id="tt121" bg={S.bg} far={S.far} back={S.back}>
        <g transform={`translate(1560,${160 - (1 - land) * 120}) rotate(${5 - (1 - land) * 8})`} opacity={clamp(land * 3)}>
          <rect x={-140} y={16} width={300} height={340} rx={14} fill="#000" opacity={0.2} />
          <Calendar lines={["2025"]} />
        </g>
        <g transform="translate(820,600) rotate(-3)">
          {/* inner pages: a bar chart and lines */}
          <rect x={-330} y={-240} width={660} height={480} rx={10} fill="#F7F5F0" />
          {Array.from({ length: 6 }, (_, i) => <rect key={i} x={-280} y={-190 + i * 34} width={360 + 120 * rand(i, 3)} height={10} rx={5} fill="#C9CED8" />)}
          {[0, 1, 2, 3].map((i) => <rect key={`b${i}`} x={-260 + i * 120} y={180 - [120, 60, 150, 90][i] * open} width={70} height={[120, 60, 150, 90][i] * open} rx={6} fill={[M.blue, "#E2574C", M.choc, M.gold][i]} />)}
          <g transform={`translate(-330,0) scale(${1 - 2 * open},1)`}>
            <g transform="translate(330,0)"><Folder w={660} h={480} color={open > 0.5 ? "#C9A86A" : "#E7C98A"} thick={6} /></g>
          </g>
        </g>
        <InsertHand x={1240 - 500 * open} y={900 - 40 * open} rot={-40} shape="pinch" sleeve="#2B3242" cuff="#EEF1F4" skin={P.skinFair} />
      </Shot>
    );
  },

  // executives lean in as the chart screen's revenue bar grows
  s122: (lf, { dur }) => {
    const g = E.outCubic(clamp((lf - 20) / 100));
    const S = hq(lf, "hq122", {
      dusk: 0,
      screen: (
        <g>
          <rect x={-300} y={150} width={600} height={4} fill="#3B4560" />
          {Array.from({ length: 4 }, (_, i) => <rect key={i} x={-300} y={150 - i * 70} width={600} height={2} fill="#3B4560" />)}
          <rect x={-60} y={150 - 280 * g} width={120} height={280 * g} rx={8} fill="#5B8BD0" />
          <rect x={-60} y={150 - 280 * g} width={30} height={280 * g} rx={8} fill="#FFFFFF" opacity={0.2} />
        </g>
      ),
    });
    const k = drift(dur, [960, 500, 1.04], [960, 480, 1.1]);
    const xs = [360, 590, 1330, 1560];
    return (
      <Shot f={lf} k={k} id="hq122" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg}>
        {xs.map((x, i) => (
          <PillCharacter key={i} d={EXEC(i)} f={lf} x={x} y={S.floor} scale={1.0} facing={i < 2 ? 1 : -1}
            act={{ seed: 1221 + i, expr: [[0, "neutral"], [40 + i * 8, "curious"]], gest: [[0, "clasp"], [60 + i * 10, "rest"]], look: [[0, i < 2 ? 0.8 : -0.8, -0.6]], turn: [[0, i < 2 ? 0.3 : -0.3]] }} />
        ))}
        <g transform="translate(960,1080)"><HQTable w={1600} /></g>
      </Shot>
    );
  },

  // the revenue bar settles at "$473,000,000"
  "s122.roughly": (lf, { dur }) => {
    const S = screenInsert(lf, "si122", { screen: "#101830", glow: "#5B8BD0" });
    const k = drift(dur, [960, 480, 1.0], [960, 470, 1.06]);
    const g = E.outBack(clamp((lf - 6) / 60));
    const lab = E.outCubic(clamp((lf - 50) / 20));
    const H = 520;
    return (
      <Shot f={lf} k={k} id="si122" bg={S.bg} far={S.far} back={S.back} fg={S.fg}>
        {Array.from({ length: 6 }, (_, i) => <rect key={i} x={260} y={820 - i * 110} width={1400} height={2} fill="#2A3A5E" />)}
        <rect x={260} y={820} width={1400} height={5} fill="#5A6B90" />
        <rect x={840} y={820 - H * g} width={240} height={H * g} rx={12} fill="#5B8BD0" />
        <rect x={840} y={820 - H * g} width={60} height={H * g} rx={12} fill="#FFFFFF" opacity={0.18} />
        <g opacity={lab} transform={`translate(960,${820 - H - 70 + 20 * (1 - lab)})`}>
          <rect x={-300} y={-62} width={600} height={100} rx={16} fill="#F4EBD9" />
          <FitWord x={0} y={8} text="$473,000,000" w={540} size={64} color={P.ink} weight={800} />
        </g>
      </Shot>
    );
  },

  // the media bar sinks below zero: "nearly -$80,000,000"
  s123: (lf, { dur, T }) => {
    const S = screenInsert(lf, "si123", { screen: "#101830", glow: "#5B8BD0" });
    const k = drift(dur, [960, 500, 1.04], [960, 520, 1.0]);
    const tL = Math.max(20, T.find(123, "lost") - 50);
    const sink = E.inOutCubic(clamp((lf - tL) / 45));
    const lab = E.outCubic(clamp((lf - tL - 35) / 18));
    const zero = 420;
    return (
      <Shot f={lf} k={k} id="si123" bg={S.bg} far={S.far} back={S.back} fg={S.fg}>
        {Array.from({ length: 4 }, (_, i) => <rect key={i} x={260} y={zero - 70 - i * 80} width={1400} height={2} fill="#2A3A5E" />)}
        <rect x={340} y={zero - 300} width={220} height={300} rx={12} fill="#5B8BD0" opacity={0.35} />
        <rect x={260} y={zero} width={1400} height={5} fill="#8A9AC0" />
        <rect x={900} y={zero + 5} width={240} height={280 * sink} rx={12} fill="#E2574C" />
        <rect x={900} y={zero + 5} width={60} height={280 * sink} rx={12} fill="#FFFFFF" opacity={0.15} />
        <g opacity={lab} transform={`translate(1020,${zero + 380 - 20 * (1 - lab)})`}>
          <rect x={-330} y={-62} width={660} height={100} rx={16} fill="#F4EBD9" />
          <FitWord x={0} y={8} text="nearly -$80,000,000" w={600} size={58} color="#B23A30" weight={800} />
        </g>
      </Shot>
    );
  },

  // the chocolate line running at full speed, the workers smiling
  s124: (lf, { dur }) => {
    const S = factory(lf, "fc124");
    const k = drift(dur, [1100, 520, 1.06], [900, 520, 1.1]);
    const xs = [420, 1000, 1560];
    return (
      <Shot f={lf} k={k} id="fc124" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg} air={<Motes2 f={lf} n={16} o={0.25} color="#FFFFFF" />}>
        {xs.map((x, i) => (
          <PillCharacter key={i} d={COOK(i + 2)} f={lf} x={x} y={S.belt + 110} scale={1.0} facing={i === 2 ? -1 : 1}
            act={{ seed: 1241 + i, expr: [[0, "happy"], [50 + i * 15, "joy"]], gest: [[0, "show"], [70 + i * 15, "rest"]], look: [[0, 0, 0.6]] }} />
        ))}
        {xs.map((x, i) => {
          const hd = pillHead(COOK(i + 2), x, S.belt + 110, 1.0);
          return <Hairnet key={`h${i}`} wx={hd.wx} wy={hd.wy} r={hd.r} />;
        })}
        <rect x={-900} y={S.belt} width={3800} height={40} rx={10} fill="#3A3F52" />
        <rect x={-900} y={S.belt + 40} width={3800} height={200} fill="#8A8FA8" />
        <rect x={-900} y={S.belt + 40} width={3800} height={12} fill="#C9CED8" />
        {Array.from({ length: 50 }, (_, i) => <rect key={`r${i}`} x={-900 + i * 80 - ((lf * 7) % 80)} y={S.belt + 8} width={40} height={6} rx={3} fill="#5A606C" />)}
        {Array.from({ length: 30 }, (_, i) => {
          const x = -800 + i * 130 + ((lf * 7) % 130);
          return <g key={i} transform={`translate(${x},${S.belt - 30}) rotate(90)`}><ChocBar w={60} h={110} word="feastables" color={[M.blue, "#E2574C", M.green, M.gold][i % 4]} /></g>;
        })}
      </Shot>
    );
  },

  // the counter: "$250,000,000" in sales
  "s124.pulled": (lf, { dur, T }) => {
    const S = counterStage(lf, "cs124", { top: "#2A1C16", bottom: "#5B3A29", cards: ["#6B4A33", "#5A3C28", "#4A3022"], floor: "#2A1C16", spot: "#C98F6A", lights: M.gold });
    const k = drift(dur, [960, 520, 1.0], [960, 520, 1.06]);
    const t1 = Math.max(60, T.find(124, "sales"));
    const v = Math.round(250000000 * E.outCubic(clamp((lf - 6) / Math.max(30, t1 - 6))) / 1000000) * 1000000;
    return (
      <Shot f={lf} k={k} id="cs124" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg}>
        {[-1, 1].map((sgn) => (
          <g key={sgn} transform={`translate(${960 + sgn * 620},860)`}>
            {Array.from({ length: 5 }, (_, i) => <g key={i} transform={`translate(${(i % 2) * 30 * sgn},${-40 - i * 64}) rotate(90)`}><ChocBar w={56} h={220} word="feastables" color={[M.blue, "#E2574C", M.green, M.gold, M.blue][i]} /></g>)}
          </g>
        ))}
        <CounterOnPlinth x={960} y={330} s={0.62} value={v} digits={9} prefix="$" id="od124" glow={clamp((lf - t1) / 20)} />
      </Shot>
    );
  },

  // a smaller gold counter: "$20,000,000+" in profit
  "s124.and": (lf, { dur, T }) => {
    const S = counterStage(lf, "cs124b", { top: "#2A1C16", bottom: "#5B3A29", cards: ["#6B4A33", "#5A3C28", "#4A3022"], floor: "#2A1C16", spot: M.gold, lights: M.gold });
    const k = drift(dur, [960, 500, 1.12], [960, 500, 1.2]);
    const t1 = Math.max(50, T.find(124, "profit"));
    const v = Math.round(20000000 * E.outCubic(clamp((lf - 6) / Math.max(30, t1 - 6))) / 100000) * 100000;
    return (
      <Shot f={lf} k={k} id="cs124b" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg}>
        <g transform="translate(960,500) scale(0.62)">
          <rect x={-140} y={150} width={280} height={400} fill="#6B4A1E" />
          <rect x={-200} y={520} width={400} height={40} rx={8} fill="#8A6A1E" />
          <Odometer id="od124b" value={v} digits={8} prefix="$" suffix="+" housing="#8A6A1E" wheel="#FFF3C4" glow={clamp((lf - t1) / 20)} />
        </g>
      </Shot>
    );
  },

  // a chocolate bar on a pulley lifts a giant film camera into the air
  s125: (lf, { dur }) => {
    const S = stage(lf, "st125", { top: "#2A1C16", bottom: "#5B3A29", floor: "#3A2A20", cards: ["#6B4A33", "#5A3C28"], spot: [960, 380], spotColor: "#FFE2B0", skyline: "none", floorY: 860 });
    const k = drift(dur, [960, 600, 1.0], [960, 470, 1.04]);
    const p = E.inOutCubic(clamp((lf - 20) / (dur - 50)));
    const lx = 560, rx = 1360, py = 120;
    const barY = 360 + 380 * p;
    const camY = 820 - 380 * p;
    return (
      <Shot f={lf} k={k} id="st125" bg={S.bg} far={S.far} back={S.back} mid={S.mid}>
        <rect x={300} y={py - 70} width={1320} height={30} rx={10} fill="#3A2C25" />
        {[lx, rx].map((x) => (
          <g key={x} transform={`translate(${x},${py}) rotate(${p * 360 * (x === lx ? 1 : -1)})`}>
            <circle r={70} fill="#5A606C" />
            <circle r={52} fill="#3A3F52" />
            <rect x={-4} y={-52} width={8} height={104} fill="#5A606C" />
            <circle r={12} fill="#C9A24A" />
          </g>
        ))}
        <path d={`M${lx - 70},${barY - 120} L${lx - 70},${py} M${lx},${py - 70} L${rx},${py - 70} M${rx + 70},${py} L${rx + 70},${camY - 330}`} stroke="#C9B48A" strokeWidth={8} fill="none" />
        <path d={`M${lx},${py - 70} A70,70 0 0,0 ${lx - 70},${py}`} stroke="#C9B48A" strokeWidth={8} fill="none" />
        <path d={`M${rx},${py - 70} A70,70 0 0,1 ${rx + 70},${py}`} stroke="#C9B48A" strokeWidth={8} fill="none" />
        <g transform={`translate(${lx - 70},${barY}) rotate(90)`}><ChocBar w={200} h={460} word="feastables" color={M.blue} /></g>
        <ellipse cx={rx + 70} cy={872} rx={300 - 120 * p} ry={26} fill="#000" opacity={0.3 - 0.15 * p} />
        <g transform={`translate(${rx + 50},${camY}) scale(0.8)`}>
          <path d="M20,-370 L-160,-250 M20,-370 L200,-250" stroke="#C9B48A" strokeWidth={8} />
          <FilmCamera f={lf} />
        </g>
      </Shot>
    );
  },

  // a family on a sofa watching a game show; a calendar "december 2024"
  s126: (lf, { dur, T }) => {
    const S = living(lf, "lv126", <TinyShow f={lf} id="lv126s" />);
    const k = drift(dur, [960, 560, 1.0], [960, 540, 1.1]);
    const lean = E.inOutCubic(clamp((lf - 60) / 80));
    const tD = Math.max(20, T.find(126, "December") - 20);
    const land = E.outBack(clamp((lf - tD) / 20));
    return (
      <Shot f={lf} k={k} id="lv126" bg={S.bg} far={S.far} back={S.back} fg={<SofaBack f={lf} lean={lean} />}>
        <g transform={`translate(1640,${-160 + 840 * land - 840 + 840}) scale(0.6) rotate(3)`} opacity={clamp(land * 3)}>
          <rect x={-140} y={16} width={300} height={340} rx={14} fill="#000" opacity={0.2} />
          <Calendar lines={["december", "2024"]} />
        </g>
      </Shot>
    );
  },

  // the counter: "50,000,000" viewers, and a calendar page "25" for the days
  "s126.and": (lf, { dur, T }) => {
    const S = counterStage(lf, "cs126", { top: M.navy, bottom: M.blue, cards: ["#2B3A75", "#1E2A5A", "#151E45"] });
    const k = drift(dur, [960, 520, 1.0], [960, 520, 1.06]);
    const t1 = Math.max(40, T.find(126, "viewers"));
    const t2 = Math.max(t1 + 10, T.find(126, "25") - 6);
    const v = Math.round(50000000 * E.outCubic(clamp((lf - 6) / Math.max(30, t1 - 6))) / 100000) * 100000;
    const land = E.outBack(clamp((lf - t2) / 20));
    return (
      <Shot f={lf} k={k} id="cs126" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg}>
        <CounterOnPlinth x={800} y={330} s={0.58} value={v} digits={8} id="od126" glow={clamp((lf - t1) / 20)} />
        <g transform={`translate(1580,${300 - (1 - land) * 140}) rotate(${4 - 8 * (1 - land)}) scale(0.95)`} opacity={clamp(land * 3)}>
          <rect x={-140} y={16} width={300} height={340} rx={14} fill="#000" opacity={0.25} />
          <Calendar lines={["25"]} />
        </g>
      </Shot>
    );
  },

  // a winners' podium: the show's screen on the top step
  "s126.becoming": (lf, { dur }) => {
    const S = stage(lf, "st126", { top: M.navy, bottom: M.blue, floor: "#1E2A4A", cards: ["#2B3A75", "#22305A"], spot: [960, 360], spotColor: "#FFE9B0", skyline: "none", floorY: 860 });
    const k = drift(dur, [960, 640, 1.08], [960, 500, 1.0]);
    const rise = E.outBack(clamp((lf - 10) / 30));
    const steps: [number, number, number][] = [[960, 380, 1], [560, 240, 0], [1360, 170, 0]];
    return (
      <Shot f={lf} k={k} id="st126" bg={S.bg} far={S.far} back={S.back} mid={S.mid} air={<Confetti f={lf} t0={40} n={90} seed={12} />}>
        {steps.map(([x, h, top], i) => (
          <g key={i} transform={`translate(${x},880)`}>
            <rect x={-200} y={-h} width={400} height={h} fill={top ? "#E9E2D0" : "#C9CED8"} />
            <rect x={-200} y={-h} width={400} height={16} fill="#FFFFFF" opacity={0.4} />
            <rect x={-200} y={-h} width={60} height={h} fill="#FFFFFF" opacity={0.15} />
            <g transform={`translate(0,${-h - 10 - (top ? 30 * rise : 0)})`}>
              <rect x={-150} y={-190} width={300} height={190} rx={12} fill="#111318" />
              {top ? (
                <g>
                  <g transform="translate(0,-95) scale(0.36)"><TinyShow f={lf} id="st126s" /></g>
                  <Bloom id="st126-g" x={0} y={-95} r={320} color={M.gold} o={0.4 * rise} />
                </g>
              ) : (
                <rect x={-136} y={-176} width={272} height={162} rx={6} fill="#3A3F52" />
              )}
            </g>
          </g>
        ))}
        <g transform={`translate(960,${880 - 380 - 260 - 30 * rise}) scale(${0.5 * rise})`}><Star r={70} /></g>
      </Shot>
    );
  },

  // season clapperboards "2" and "3" snap; a calendar "december 2026"
  s127: (lf, { dur }) => {
    const S = tableTop(lf, "tt127", { wood: "#3B2F2A", light: "#FFE2B0" });
    const k = drift(dur, [960, 560, 1.02], [960, 560, 1.08]);
    const s1 = E.outCubic(clamp((lf - 22) / 6)), s2 = E.outCubic(clamp((lf - 52) / 6));
    const land = E.outBack(clamp((lf - 4) / 20));
    return (
      <Shot f={lf} k={k} id="tt127" bg={S.bg} far={S.far} back={S.back}>
        <g transform={`translate(1600,${150 - (1 - land) * 120}) rotate(${5 - (1 - land) * 8}) scale(0.85)`} opacity={clamp(land * 3)}>
          <rect x={-140} y={16} width={300} height={340} rx={14} fill="#000" opacity={0.2} />
          <Calendar lines={["december", "2026"]} />
        </g>
        <g transform="translate(560,640) rotate(-6)"><Clapper n="2" snap={s1} s={1.1} /></g>
        <g transform="translate(1100,700) rotate(5)"><Clapper n="3" snap={s2} s={1.1} /></g>
      </Shot>
    );
  },

  // sound stages light up one by one across the lot; crew bustle
  "s127.into": (lf, { dur }) => {
    const lit = Array.from({ length: 12 }, (_, i) => E.outCubic(clamp((lf - 10 - i * 14) / 16)));
    const S = lot(lf, "lt127", { lit });
    const k = drift(dur, [760, 560, 1.12], [1160, 560, 1.12]);
    return (
      <Shot f={lf} k={k} id="lt127" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg} air={<Motes2 f={lf} n={20} o={0.3} color="#FFE2B0" />}>
        {Array.from({ length: 9 }, (_, i) => {
          const dir = i % 2 ? 1 : -1;
          const x = ((i * 300 + dir * lf * 2.2) % 2600 + 2600) % 2600 - 300;
          return (
            <g key={i} transform={`translate(${x},${S.floor + 40 + 30 * (i % 3)}) scale(${dir},1)`}>
              <Citizen s={0.95} f={lf} seed={i + 40} color={["#2F4B7C", "#E2574C", "#3FA34D", "#5A606C"][i % 4]} skin={[P.skinWarm, P.skinTan, P.skinBrown, P.skinFair][i % 4][1]} hair={HAIRS[i % 6]} />
            </g>
          );
        })}
      </Shot>
    );
  },

  // investors pour coins into a big jar labelled "$5,000,000,000"
  s128: (lf, { dur }) => {
    const S = hq(lf, "hq128", { scr: false });
    const k = drift(dur, [960, 540, 1.02], [960, 530, 1.1]);
    const fill = E.inOutSine(clamp((lf - 20) / (dur - 40)));
    const jx = 960, jy = S.floor - 10;
    return (
      <Shot f={lf} k={k} id="hq128" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg}>
        {[0, 1, 2, 3].map((i) => {
          const x = [420, 640, 1280, 1500][i];
          return (
            <PillCharacter key={i} d={EXEC(i + 1)} f={lf} x={x} y={S.floor} scale={1.05} facing={i < 2 ? 1 : -1}
              act={{ seed: 1281 + i, expr: [[0, "happy"], [90 + i * 20, "joy"]], gest: [[0, i % 2 ? "presentL" : "present"], [60 + i * 20, "show"]], look: [[0, i < 2 ? 0.8 : -0.8, 0.2]] }} />
          );
        })}
        {/* coins arcing into the jar */}
        {Array.from({ length: 26 }, (_, i) => {
          const side = i % 2 ? 1 : -1;
          const t = ((lf + i * 9) % 50) / 50;
          const sx = jx + side * 300, sy = 560;
          const x = sx + (jx - sx) * t;
          const y = sy - 120 * Math.sin(Math.PI * t) + 180 * t * t;
          return lf > 10 ? <ellipse key={i} cx={x + 20 * rand(i, 3) - 10} cy={y} rx={16} ry={16 * Math.abs(Math.cos(lf / 5 + i))} fill={M.gold} opacity={t < 0.95 ? 1 : 0} /> : null;
        })}
        <g transform={`translate(${jx},${jy})`}>
          <rect x={-200} y={-380} width={400} height={380} rx={60} fill="#D5E6F2" opacity={0.35} />
          <rect x={-190} y={-370 * fill - 10} width={380} height={370 * fill} rx={50} fill={M.gold} />
          {Array.from({ length: 20 }, (_, i) => <ellipse key={i} cx={-160 + (i % 7) * 52} cy={-10 - 370 * fill + 16 + Math.floor(i / 7) * 22} rx={24} ry={8} fill="#FFE08A" opacity={fill > 0.05 ? 1 : 0} />)}
          <rect x={-200} y={-380} width={400} height={380} rx={60} fill="none" stroke="#FFFFFF" strokeWidth={6} opacity={0.6} />
          <rect x={-150} y={-420} width={300} height={50} rx={14} fill="#B5BBC7" />
          <rect x={-170} y={-250} width={340} height={90} rx={12} fill="#F4EBD9" />
          <FitWord x={0} y={-192} text="$5,000,000,000" w={300} size={44} color={P.ink} weight={800} />
          <rect x={-170} y={-370} width={40} height={340} rx={20} fill="#FFFFFF" opacity={0.25} />
        </g>
      </Shot>
    );
  },

  // a check "bitmine" for "$200,000,000"; a calendar "january 2026"
  "s128.including": (lf, { dur }) => {
    const S = tableTop(lf, "tt128", { wood: "#4A3A30", light: "#FFE2B0" });
    const k = drift(dur, [960, 560, 1.02], [960, 560, 1.1]);
    const slide = E.outCubic(clamp((lf - 6) / 30));
    const land = E.outBack(clamp((lf - 40) / 20));
    return (
      <Shot f={lf} k={k} id="tt128" bg={S.bg} far={S.far} back={S.back}>
        <g transform={`translate(1580,${130 - (1 - land) * 120}) rotate(${4 - (1 - land) * 8}) scale(0.8)`} opacity={clamp(land * 3)}>
          <rect x={-140} y={16} width={300} height={340} rx={14} fill="#000" opacity={0.2} />
          <Calendar lines={["january", "2026"]} />
        </g>
        <g transform={`translate(${860 - 900 * (1 - slide)},640) rotate(${-4 + 6 * (1 - slide)}) scale(1.4)`}>
          <Check amount="$200,000,000" memo="bitmine" w={760} h={320} id="chk128" />
        </g>
        <InsertHand x={860 - 900 * (1 - slide) - 470} y={930} rot={45} shape="flat" sleeve="#2B3242" cuff="#EEF1F4" skin={P.skinFair} />
      </Shot>
    );
  },

  // a giant phone docks into the company building like a puzzle piece; a calendar "february 2026"
  s129: (lf, { dur }) => {
    const S = stage(lf, "st129", { top: M.navy, bottom: M.blue, floor: "#1E2A4A", cards: ["#2B3A75", "#22305A"], spot: [960, 400], spotColor: "#CFE0FF", skyline: "none", floorY: 880 });
    const k = drift(dur, [1000, 520, 1.0], [1080, 520, 1.04]);
    const dock = E.inOutCubic(clamp((lf - 20) / 90));
    const click = clamp((lf - 110) / 20);
    const sh = shake(lf, 110, 6, 14);
    const bx = 800;
    return (
      <Shot f={lf} k={k} id="st129" bg={S.bg} far={S.far} back={S.back} mid={S.mid}>
        <g transform="translate(330,170) rotate(-3) scale(0.72)">
          <rect x={-140} y={16} width={300} height={340} rx={14} fill="#000" opacity={0.25} />
          <Calendar lines={["february", "2026"]} />
        </g>
        <g transform={`translate(${sh.x ?? 0},${sh.y ?? 0})`}>
          {/* the company building with a phone-shaped notch */}
          <path d={`M${bx - 260},880 L${bx - 260},160 L${bx + 260},160 L${bx + 260},360 L${bx + 140},360 L${bx + 140},700 L${bx + 260},700 L${bx + 260},880 Z`} fill="#E9E2D0" />
          <rect x={bx - 260} y={160} width={60} height={720} fill="#FFFFFF" opacity={0.25} />
          {Array.from({ length: 9 }, (_, r) => Array.from({ length: 4 }, (_, c) => (
            (c < 3 || r < 2 || r > 6) ? <rect key={`${r}-${c}`} x={bx - 220 + c * 110} y={200 + r * 76} width={70} height={46} rx={4} fill="#2F4B7C" opacity={0.75} /> : null
          )))}
          <rect x={bx - 280} y={140} width={560} height={30} rx={6} fill="#C9B48A" />
          {/* the phone */}
          <g transform={`translate(${bx + 260 + 640 * (1 - dock)},530) rotate(${20 * (1 - dock)})`}>
            <rect x={-124} y={-170} width={250} height={340} rx={30} fill="#1E1F26" />
            <rect x={-106} y={-152} width={214} height={304} rx={20} fill={M.green} />
            {[0, 1, 2].map((i) => <rect key={i} x={-80} y={-110 + i * 70} width={160} height={40} rx={10} fill="#FFFFFF" opacity={0.6} />)}
          </g>
          <Bloom id="st129-c" x={bx + 200} y={530} r={360} color="#FFFFFF" o={0.5 * click * (1 - click)} />
        </g>
      </Shot>
    );
  },

  // a phone screen: "step" and "7,000,000+ users"; a thumb taps
  "s129.teen": (lf, { dur }) => {
    const S = tableTop(lf, "tt129", { wood: "#3B2F2A", light: "#CFE0FF" });
    const k = drift(dur, [960, 540, 1.04], [960, 540, 1.12]);
    const tap = (t: number) => Math.exp(-Math.max(0, lf - t) / 8) * (lf >= t ? 1 : 0);
    const press = tap(70) + tap(140);
    const ripple = ((lf - 70) % 70) / 30;
    return (
      <Shot f={lf} k={k} id="tt129" bg={S.bg} far={S.far} back={S.back}>
        <g transform="translate(960,540) rotate(-4)">
          <Phone id="ph129" w={480} h={940} screen="#F4F5F8">
            <rect x={-240} y={-470} width={480} height={240} fill={M.green} />
            <FitWord x={0} y={-300} text="step" w={300} size={110} color="#FFFFFF" weight={800} />
            <rect x={-200} y={-180} width={400} height={150} rx={20} fill="#FFFFFF" />
            <FitWord x={0} y={-90} text="7,000,000+ users" w={360} size={44} color={P.ink} weight={800} />
            {[0, 1, 2].map((i) => (
              <g key={i} transform={`translate(0,${40 + i * 120})`}>
                <rect x={-200} y={-46} width={400} height={92} rx={18} fill="#FFFFFF" />
                <circle cx={-150} cy={0} r={26} fill={[M.gold, M.blue, "#E2574C"][i]} />
                <rect x={-100} y={-16} width={200 + 60 * rand(i, 4)} height={14} rx={7} fill="#C9CED8" />
                <rect x={-100} y={8} width={120} height={10} rx={5} fill="#E1E4EA" />
              </g>
            ))}
            {lf > 70 && ripple < 1 && <circle cx={60} cy={160} r={20 + 60 * ripple} fill="none" stroke={M.green} strokeWidth={6} opacity={1 - ripple} />}
          </Phone>
        </g>
        <InsertHand x={1120 + 10 * (1 - press)} y={760 - 20 * press} rot={-35} shape="point" sleeve="#7B5FC0" cuff="#7B5FC0" skin={P.skinTan} s={1.0 - 0.03 * press} />
      </Shot>
    );
  },

  // the gate of a new lot: "watchtime studios"; a calendar "december 2026"; the gate opens
  s130: (lf, { dur, T }) => {
    const S = lot(lf, "lt130", { lit: [1, 1, 0, 1, 0, 1, 1, 0, 1, 1, 0, 1] });
    const k = drift(dur, [960, 380, 1.0], [960, 560, 1.06]);
    const tG = Math.max(40, T.find(130, "launched") - 10);
    const open = E.inOutCubic(clamp((lf - tG) / 60));
    const gx = 960, gy = S.floor + 120;
    return (
      <Shot f={lf} k={k} id="lt130" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg}>
        <g transform={`translate(${gx},${gy})`}>
          {/* pillars and arch */}
          {[-460, 460].map((x) => <g key={x}><rect x={x - 50} y={-560} width={100} height={560} fill="#E9E2D0" /><rect x={x - 50} y={-560} width={20} height={560} fill="#FFFFFF" opacity={0.3} /><rect x={x - 66} y={-590} width={132} height={40} rx={6} fill="#C9B48A" /></g>)}
          <path d="M-460,-560 Q0,-760 460,-560" stroke="#2B3242" strokeWidth={24} fill="none" />
          <rect x={-360} y={-720} width={720} height={120} rx={18} fill="#2B3242" />
          <rect x={-340} y={-700} width={680} height={80} rx={12} fill="#F4EBD9" />
          <FitWord x={0} y={-645} text="watchtime studios" w={620} size={56} color={P.ink} weight={800} />
          {/* gatehouse with the calendar */}
          <rect x={540} y={-300} width={300} height={300} fill="#DCD3C0" />
          <rect x={530} y={-320} width={320} height={30} rx={6} fill="#C9B48A" />
          <g transform="translate(690,-280) scale(0.6)"><rect x={-140} y={16} width={300} height={340} rx={14} fill="#000" opacity={0.2} /><Calendar lines={["december", "2026"]} /></g>
          {/* the two gate leaves */}
          {[-1, 1].map((sgn) => (
            <g key={sgn} transform={`translate(${sgn * 410},0) scale(${1 - 0.85 * open},1)`}>
              <g transform={`translate(${-sgn * 205},0)`}>
                <rect x={-205} y={-300} width={410} height={16} fill="#2B3242" />
                <rect x={-205} y={-20} width={410} height={16} fill="#2B3242" />
                {Array.from({ length: 9 }, (_, i) => <rect key={i} x={-200 + i * 50} y={-300} width={10} height={300} fill="#2B3242" />)}
              </g>
            </g>
          ))}
        </g>
      </Shot>
    );
  },

  // new young creators walk onto the sound stages, waving
  "s130.build": (lf, { dur }) => {
    const S = lot(lf, "lt130b", { lit: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1] });
    const k = drift(dur, [960, 560, 1.18], [960, 540, 1.06]);
    return (
      <Shot f={lf} k={k} id="lt130b" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg} air={<Motes2 f={lf} n={20} o={0.3} color="#FFE2B0" />}>
        {[0, 1, 2, 3].map((i) => {
          const w = stroll(lf, 0, dur, 200 + i * 260, 640 + i * 300, 70);
          return (
            <PillCharacter key={i} d={YOUNG(i)} f={lf} x={w.x} y={S.floor + 120 + (i % 2) * 40} scale={0.95} facing={1} walk={w.walk}
              act={{ seed: 1301 + i, expr: [[0, "happy"], [40 + i * 10, "joy"]], gest: [[0, "rest"], [30 + i * 18, "wave"], [110 + i * 6, "rest"]], look: [[0, 0.3, 0], [40 + i * 10, 0.6, 0.3]] }} />
          );
        })}
      </Shot>
    );
  },

  // the executive sketches a studio plan around a star on a whiteboard
  s131: (lf, { dur }) => {
    const S = hq(lf, "hq131", { scr: false, dusk: 0 });
    const k = drift(dur, [1000, 480, 1.12], [1020, 470, 1.2]);
    const draw = (t0: number, len = 30) => clamp((lf - t0) / len);
    const box = (x: number, y: number, t0: number) => {
      const p = draw(t0, 18);
      return <rect key={`${x}-${y}`} x={x - 60} y={y - 40} width={120} height={80} rx={6} fill="none" stroke="#2F4B7C" strokeWidth={8} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} />;
    };
    const sp = draw(10, 30);
    return (
      <Shot f={lf} k={k} id="hq131" bg={S.bg} far={S.far} back={S.back} mid={S.mid}>
        <g transform="translate(760,470)">
          <rect x={-470} y={-300} width={940} height={580} rx={14} fill="#B5BBC7" />
          <rect x={-450} y={-280} width={900} height={540} rx={8} fill="#FAFAF7" />
          <rect x={-450} y={-280} width={900} height={30} fill="#FFFFFF" opacity={0.6} />
          <g transform={`scale(${sp})`} opacity={clamp(sp * 3)}><Star r={70} /></g>
          {[[-280, -170], [0, -190], [280, -170], [-320, 30], [320, 30], [-280, 190], [0, 200], [280, 190]].map(([x, y], i) => box(x, y, 40 + i * 12))}
          {[[-280, -170], [0, -190], [280, -170], [-320, 30], [320, 30], [-280, 190], [0, 200], [280, 190]].map(([x, y], i) => {
            const p = draw(50 + i * 12, 16);
            return <line key={`l${i}`} x1={0} y1={0} x2={x * 0.62 * p} y2={y * 0.62 * p} stroke={M.gold} strokeWidth={6} strokeDasharray="10 10" opacity={p > 0 ? 1 : 0} />;
          })}
        </g>
        <PillCharacter d={HOUSENBOLD} f={lf} x={1500} y={S.floor} scale={1.25} facing={-1}
          act={{ seed: 1311, expr: [[0, "earnest"], [90, "proud"]], gest: [[0, "explainHi"], [70, "point"], [130, "explain"]], look: [[0, -0.8, -0.2], [120, -0.2, 0]], turn: [[0, -0.3]] }} />
      </Shot>
    );
  },

  // the whole lot from above: sound stages built around a star on a plinth
  "s131.walt": (lf, { dur }) => {
    const S = lot(lf, "lt131", { lit: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], star: true });
    const k = drift(dur, [960, 640, 1.06], [960, 460, 0.96]);
    return (
      <Shot f={lf} k={k} id="lt131" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg} air={<Motes2 f={lf} n={24} o={0.35} color="#FFE2B0" />}>
        <g transform={`translate(980,${S.floor + 10})`}><StarPlinth s={0.85} f={lf} id="lt131p" /></g>
      </Shot>
    );
  },
};
