// Chapter 10, the crisis (sentences 104-116). Handled per BIBLE §5: the co-host appears only as an
// empty chair, a closing door and a sealed folder; the law firm's findings are two stamps quoting the
// script; the former employee is a blank avatar; the reality-show lawsuit is a folder, then the
// team's stated causes and its review. No message text, no misconduct depicted.
import React from "react";
import { E, clamp, rand, shade } from "../../lib/anim";
import { Beats } from "./beat";
import { PillCharacter, PillDesign, stroll } from "../putin/rig";
import { Planes } from "../putin/sets";
import { Bloom, Floor, Motes2, Sheet, Shot, VGrad, drift, shake } from "../putin/shot";
import { Citizen, HAIRS, InsertHand } from "../putin/things";
import { CounterOnPlinth } from "./ch01";
import { Envelope } from "./ch05";
import { Bib, calendarInsert } from "./ch07";
import { CREW, J5 } from "./cast";
import { CH, P } from "./palette";
import { Avatar, Calendar, FitWord, Phone, PlayCard } from "./props";
import { BED, bedroom, counterStage, screenInsert, tableTop } from "./sets";

const C = CH.crisis;

const EXEC = (i: number): PillDesign => ({ ...CREW(i + 2), id: `exec${i}`, outfit: "suit", cloth: ["#2B3242", "#3B3F4A", "#2E3A4E", "#4A3F3A"][i % 4], shirt: "#EEF1F4", pants: ["#2B3242", "#3B3F4A", "#2E3A4E", "#4A3F3A"][i % 4], shoes: P.shoe });

// ------------------------------------------------------------------ props
/** A rubber-stamp impression with fitted words. Centred. `ink` 0..1 lands it. */
const Stamp: React.FC<{ text: string; w: number; size?: number; color?: string; rot?: number; ink?: number }> = ({ text, w, size = 64, color = C.crimson, rot = -6, ink = 1 }) => {
  const s = 1 + 0.6 * (1 - E.outCubic(ink));
  return (
    <g transform={`rotate(${rot}) scale(${s})`} opacity={clamp(ink * 2)}>
      <rect x={-w / 2} y={-size * 0.95} width={w} height={size * 1.7} rx={12} fill="none" stroke={color} strokeWidth={8} />
      <rect x={-w / 2 + 12} y={-size * 0.95 + 12} width={w - 24} height={size * 1.7 - 24} rx={6} fill="none" stroke={color} strokeWidth={3} />
      <FitWord x={0} y={size * 0.34} text={text} w={w - 60} size={size} color={color} weight={800} />
    </g>
  );
};

/** A storm cloud, centred. */
const Cloud: React.FC<{ s?: number; c?: string }> = ({ s = 1, c = "#2A2F40" }) => (
  <g transform={`scale(${s})`}>
    {[[-140, 20, 110], [-40, -20, 140], [90, 0, 120], [190, 30, 90], [0, 50, 150]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill={c} />)}
    <ellipse cx={30} cy={90} rx={300} ry={50} fill={shade(c, -0.15)} />
  </g>
);

/** A lightning bolt from (0,0) downward, length L. */
const Bolt: React.FC<{ L: number; seed: number; o: number }> = ({ L, seed, o }) => {
  const pts = Array.from({ length: 9 }, (_, i) => `${(i % 2 ? 1 : -1) * (20 + 40 * rand(i, seed))},${(i / 8) * L}`);
  return (
    <g opacity={o}>
      <polyline points={pts.join(" ")} fill="none" stroke="#FFFFFF" strokeWidth={10} strokeLinejoin="round" />
      <polyline points={pts.join(" ")} fill="none" stroke="#CFE6FF" strokeWidth={26} strokeLinejoin="round" opacity={0.35} />
    </g>
  );
};

/** A generic striped studio tent, origin = bottom centre. */
const Tent: React.FC<{ f: number; dark?: number }> = ({ f, dark = 0 }) => (
  <g>
    <path d="M-420,0 L-420,-220 L0,-460 L420,-220 L420,0 Z" fill={shade("#F1EFEA", -0.35 * dark)} />
    {Array.from({ length: 8 }, (_, i) => (
      <path key={i} d={`M${-420 + i * 105},-220 L0,-460 L${-420 + (i + 0.5) * 105},-220 Z`} fill={shade(P.beastBlue, -0.35 * dark)} />
    ))}
    {Array.from({ length: 8 }, (_, i) => <rect key={`w${i}`} x={-420 + i * 105} y={-220} width={52} height={220} fill={shade(P.beastBlue, -0.35 * dark)} opacity={0.9} />)}
    <path d="M-80,0 L-80,-150 Q0,-190 80,-150 L80,0 Z" fill="#1E2230" />
    <rect x={-4} y={-560} width={8} height={110} fill="#3A3F52" />
    <path d={`M4,-556 Q40,${-562 + 6 * Math.sin(f / 6)} 80,${-552 + 5 * Math.sin(f / 6)} L80,${-512 + 5 * Math.sin(f / 6)} Q40,${-522 + 6 * Math.sin(f / 6)} 4,-516 Z`} fill={P.beastBlue} />
    {[-420, 420].map((x) => <path key={x} d={`M${x},-220 L${x * 1.4},0`} stroke="#9AA3B5" strokeWidth={4} />)}
  </g>
);

/** A cot, origin = floor centre. */
export const Cot: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <rect x={-130} y={-60} width={260} height={30} rx={10} fill="#6E7A5A" />
    <rect x={-130} y={-60} width={260} height={8} rx={4} fill="#FFFFFF" opacity={0.2} />
    {[-110, 110].map((x) => <path key={x} d={`M${x},-30 L${x - 20},0 M${x},-30 L${x + 20},0`} stroke="#3A3F52" strokeWidth={6} />)}
    <rect x={-120} y={-80} width={70} height={24} rx={10} fill="#E9E2D0" />
  </g>
);

/** A wooden supply crate, origin = bottom centre. */
const Crate: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <rect x={-80} y={-140} width={160} height={140} rx={6} fill="#A87650" />
    <rect x={-80} y={-140} width={160} height={16} fill="#C08A60" />
    <path d="M-80,-124 L80,0 M80,-124 L-80,0" stroke="#8A5E3E" strokeWidth={10} />
    <rect x={-80} y={-140} width={160} height={140} rx={6} fill="none" stroke="#8A5E3E" strokeWidth={10} />
  </g>
);

/** A thick rulebook (closed), origin = bottom centre. */
const Rulebook: React.FC<{ s?: number; color?: string }> = ({ s = 1, color = "#3C4256" }) => (
  <g transform={`scale(${s})`}>
    <rect x={-120} y={-50} width={240} height={50} rx={6} fill="#F1EFEA" />
    {Array.from({ length: 6 }, (_, i) => <rect key={i} x={-116} y={-44 + i * 7} width={232} height={2} fill="#C9CED8" />)}
    <rect x={-126} y={-56} width={252} height={12} rx={4} fill={color} />
    <rect x={-126} y={-4} width={252} height={10} rx={4} fill={color} />
    <rect x={-130} y={-56} width={14} height={62} rx={4} fill={shade(color, -0.2)} />
  </g>
);

// ------------------------------------------------------------------ sets
/** The bright studio tent on a hill; a storm rolls in (storm 0..1). Tent base = (1100, 780). */
const hillTent = (f: number, id: string, opt: { storm?: number; flash?: number } = {}): Planes => {
  const { storm = 0, flash = 0 } = opt;
  return {
    bg: "#9EC8E6",
    far: (
      <g>
        <VGrad id={`${id}-day`} y={-800} h={1700} top="#7FB6E0" bottom="#E6F2F8" />
        <g opacity={storm}>
          <VGrad id={`${id}-st`} y={-800} h={1700} top="#141824" bottom="#4A5068" />
        </g>
        <Bloom id={`${id}-sun`} x={1500} y={160} r={500} color="#FFF4DC" o={0.6 * (1 - storm)} />
        <circle cx={1500} cy={160} r={70} fill="#FFF4DC" opacity={1 - storm} />
        <rect x={-900} y={-800} width={3800} height={2400} fill="#FFFFFF" opacity={0.5 * flash} />
        <path d="M-900,700 Q-200,560 500,660 T1900,620 T2900,660 L2900,1400 L-900,1400 Z" fill={shade("#7FA88A", -0.45 * storm)} />
      </g>
    ),
    back: (
      <g>
        {Array.from({ length: 7 }, (_, i) => {
          const x = -1200 + i * 420 + storm * 900;
          return <g key={i} transform={`translate(${x},${-40 + 80 * rand(i, 5)})`} opacity={clamp(storm * 1.6)}><Cloud s={1 + 0.4 * rand(i, 6)} c={i % 2 ? "#262A38" : "#30364A"} /></g>;
        })}
        {Array.from({ length: 6 }, (_, i) => (
          <path key={`r${i}`} d={`M${-600 + i * 520 + ((f * 4) % 120)},${200} l-60,600`} stroke="#9AA3B5" strokeWidth={3} opacity={clamp(storm * 2 - 1) * 0.5} />
        ))}
      </g>
    ),
    mid: (
      <g>
        <path d="M-900,860 Q300,620 1100,700 T2900,820 L2900,1500 L-900,1500 Z" fill={shade("#6BA05A", -0.5 * storm)} />
        <g transform="translate(1100,780)"><Tent f={f} dark={storm} /></g>
        {Array.from({ length: 14 }, (_, i) => <path key={i} d={`M${-700 + i * 260},${900 + (i % 3) * 40} l8,-24 l8,24`} stroke={shade("#4E8A44", -0.5 * storm)} strokeWidth={5} fill="none" />)}
      </g>
    ),
    fg: (
      <g>
        {[-60, 40, 140].map((x, i) => <ellipse key={i} cx={x} cy={1090} rx={110} ry={70} fill={shade("#3E7A3A", -0.55 * storm)} />)}
      </g>
    ),
  };
};

/** A hallway in perspective; the door at the far end closes (door 0 = open, 1 = shut). */
const hallway = (f: number, id: string, door: number): Planes => {
  const dw = 220 * (1 - door);
  return {
    bg: "#262A38",
    far: (
      <g>
        <rect x={-900} y={-600} width={3800} height={2400} fill="#2E3242" />
        {/* walls in perspective */}
        <path d="M-600,-200 L760,300 L760,780 L-600,1300 Z" fill="#3C4256" />
        <path d="M2520,-200 L1160,300 L1160,780 L2520,1300 Z" fill="#363B4E" />
        <path d="M-600,-200 L2520,-200 L1160,300 L760,300 Z" fill="#2A2F40" />
        <path d="M-600,1300 L2520,1300 L1160,780 L760,780 Z" fill="#4A4F66" />
        {[0.25, 0.5, 0.75].map((t, i) => {
          const y0 = -200 + 500 * t, x0 = -600 + 1360 * t;
          return <rect key={i} x={x0 - 30} y={y0 + 20} width={60} height={10} rx={5} fill="#FFE9B8" opacity={0.5} />;
        })}
        {[0.2, 0.45, 0.7].map((t, i) => {
          const x = -600 + 1360 * t, top = -200 + 500 * t, bot = 1300 - 520 * t;
          return <path key={`d${i}`} d={`M${x},${top + (bot - top) * 0.25} L${x + 90 * (1 - t)},${top + (bot - top) * 0.28} L${x + 90 * (1 - t)},${bot - 30 * (1 - t)} L${x},${bot} Z`} fill="#2A2F40" />;
        })}
      </g>
    ),
    back: (
      <g>
        {/* the far door: light through the gap */}
        <rect x={850} y={430} width={220} height={350} fill="#1E2230" />
        <rect x={850} y={430} width={dw} height={350} fill="#FFE2B0" />
        <path d={`M850,780 L${850 + dw},780 L${960 + dw * 3},1300 L760,1300 Z`} fill="#FFE2B0" opacity={0.25 * (1 - door)} />
        <rect x={850 + dw} y={430} width={220 - dw} height={350} fill="#4A4F66" />
        <circle cx={1050} cy={610} r={8} fill="#9AA3B5" opacity={door} />
        <rect x={840} y={420} width={240} height={14} fill="#2A2F40" />
      </g>
    ),
  };
};

/** A law-firm review room: glass door lettering, long tables, archive boxes. */
const reviewRoom = (f: number, id: string, opt: { door?: boolean } = {}): Planes & { floor: number } => {
  const { door = true } = opt;
  const floor = 900;
  return {
    bg: "#E6E8EC",
    floor,
    far: (
      <g>
        <rect x={-900} y={-600} width={3800} height={2400} fill="#D5DAE3" />
        {Array.from({ length: 12 }, (_, i) => <rect key={i} x={-800 + i * 340} y={120} width={300} height={560} fill="#C9CED8" />)}
        {Array.from({ length: 12 }, (_, i) => Array.from({ length: 5 }, (_, r) => (
          <rect key={`${i}-${r}`} x={-790 + i * 340} y={140 + r * 110} width={280} height={90} fill={["#E9E2D0", "#DCC9A8", "#E6DAC4"][(i + r) % 3]} />
        )))}
        <Bloom id={`${id}-l`} x={960} y={200} r={1100} color="#FFFFFF" o={0.5} />
      </g>
    ),
    back: (
      <g>
        <rect x={-900} y={floor} width={3800} height={800} fill="#B8BEC9" />
        <Floor id={`${id}-fl`} y={floor} color="#C3C8D1" kind="carpet" />
        {door && (
          <g transform="translate(1500,140)">
            <rect x={0} y={0} width={420} height={760} fill="#CFE6F2" opacity={0.55} />
            <rect x={0} y={0} width={420} height={760} fill="none" stroke="#9AA3B5" strokeWidth={12} />
            <rect x={30} y={360} width={10} height={120} rx={5} fill="#9AA3B5" />
            <FitWord x={210} y={260} text="quinn emanuel" w={340} size={50} color="#2B3242" weight={700} />
          </g>
        )}
      </g>
    ),
  };
};

/** A long review table (origin = floor centre), stacked paper. */
const LongTable: React.FC<{ w?: number; f: number; seed: number }> = ({ w = 1400, f, seed }) => (
  <g>
    <rect x={-w / 2} y={-200} width={w} height={26} rx={6} fill="#8A8F99" />
    <rect x={-w / 2 + 30} y={-174} width={20} height={174} fill="#5A606C" />
    <rect x={w / 2 - 50} y={-174} width={20} height={174} fill="#5A606C" />
    {Array.from({ length: Math.floor(w / 110) }, (_, i) => {
      const h = 20 + 60 * rand(i, seed) + 10 * Math.sin(f / 40 + i);
      return <rect key={i} x={-w / 2 + 30 + i * 110} y={-200 - h} width={86} height={h} fill={i % 3 ? "#F4F1EA" : "#E9E6E0"} />;
    })}
  </g>
);

/** The desert soundstage at night: trusses, a giant stage, a crowd of numbered bibs. */
export const desertStage = (f: number, id: string, opt: { harsh?: number } = {}): Planes & { floor: number } => {
  const { harsh = 0.5 } = opt;
  const floor = 860;
  return {
    bg: "#1E2230",
    floor,
    far: (
      <g>
        <VGrad id={`${id}-sky`} y={-800} h={1600} top="#141824" bottom="#6B4A3A" />
        <path d="M-900,700 L-500,620 L-200,660 L200,560 L600,640 L1000,600 L1400,650 L1900,580 L2400,640 L2900,610 L2900,1400 L-900,1400 Z" fill="#4A3A36" />
        {Array.from({ length: 40 }, (_, i) => <circle key={i} cx={-800 + rand(i, 2) * 3600} cy={-500 + rand(i, 3) * 800} r={1.5 + rand(i, 4) * 2} fill="#FFFFFF" opacity={0.6} />)}
      </g>
    ),
    back: (
      <g>
        {/* trusses and lights */}
        <rect x={-600} y={80} width={3120} height={40} fill="#3A3F52" />
        {Array.from({ length: 40 }, (_, i) => <path key={i} d={`M${-600 + i * 78},80 l39,40 l39,-40`} stroke="#5A606C" strokeWidth={4} fill="none" />)}
        {[-500, 2420].map((x) => <rect key={x} x={x} y={80} width={40} height={800} fill="#3A3F52" />)}
        {Array.from({ length: 12 }, (_, i) => {
          const x = -380 + i * 250;
          return (
            <g key={i}>
              <rect x={x - 20} y={120} width={40} height={40} rx={6} fill="#22252E" />
              <path d={`M${x - 14},160 L${x - 220},${floor} L${x + 220},${floor} L${x + 14},160 Z`} fill="#FFF4DC" opacity={0.06 + 0.06 * harsh} />
              <circle cx={x} cy={156} r={10} fill="#FFF4DC" opacity={0.9} />
            </g>
          );
        })}
        <rect x={-600} y={floor - 30} width={3120} height={40} fill="#5A606C" />
      </g>
    ),
    mid: (
      <g>
        <rect x={-900} y={floor} width={3800} height={800} fill="#3A3F52" />
        <Floor id={`${id}-fl`} y={floor} color="#454B60" kind="concrete" />
        <Bloom id={`${id}-h`} x={960} y={floor} r={1300} color="#FFF4DC" o={0.15 * harsh} ry={300} />
      </g>
    ),
  };
};

/** The bib crowd on the stage floor. */
const BibCrowd: React.FC<{ f: number; floor: number; rows?: number; cols?: number; s0?: number }> = ({ f, floor, rows = 14, cols = 46, s0 = 0.22 }) => (
  <g>
    {Array.from({ length: rows }, (_, r) => Array.from({ length: cols }, (_, c) => {
      const n = r * cols + c + 1;
      const s = s0 + r * 0.018;
      return <g key={n} transform={`translate(${-500 + c * 64 + (r % 2) * 32 + r * 4},${floor + 30 + r * 22})`}><Bib n={n} f={f} s={s} /></g>;
    }))}
  </g>
);

/** A boardroom with a long table seen from the front. */
const boardroom = (f: number, id: string): Planes & { floor: number } => {
  const floor = 905;
  return {
    bg: "#2A2F45",
    floor,
    far: (
      <g>
        <rect x={-900} y={-600} width={3800} height={2400} fill="#3C4256" />
        {Array.from({ length: 6 }, (_, i) => <rect key={i} x={-600 + i * 560} y={100} width={480} height={520} fill="#2A2F40" />)}
        {Array.from({ length: 6 }, (_, i) => Array.from({ length: 10 }, (_, j) => (
          <rect key={`${i}-${j}`} x={-590 + i * 560 + (j % 5) * 92} y={130 + Math.floor(j / 5) * 220} width={60} height={160} fill="#59607A" opacity={0.6} />
        )))}
        <Bloom id={`${id}-l`} x={960} y={300} r={1000} color="#FFE2B0" o={0.25} />
      </g>
    ),
    back: (
      <g>
        <rect x={-900} y={floor} width={3800} height={800} fill="#2E3242" />
        <Floor id={`${id}-fl`} y={floor} color="#363B4E" kind="carpet" />
      </g>
    ),
  };
};

const BoardTable: React.FC = () => (
  <g>
    <rect x={-700} y={-180} width={1400} height={36} rx={10} fill="#5A4030" />
    <rect x={-700} y={-180} width={1400} height={10} rx={5} fill="#FFFFFF" opacity={0.12} />
    <rect x={-660} y={-144} width={1320} height={144} fill="#4A3428" />
  </g>
);

// ------------------------------------------------------------------ beats
export const CH10: Beats = {
  // the bright studio tent on its hill; a black storm rolls in; a calendar "summer 2024"
  s104: (lf, { dur }) => {
    const storm = E.inOutSine(clamp((lf - 20) / (dur - 40)));
    const S = hillTent(lf, "ht104", { storm });
    const k = drift(dur, [960, 560, 0.96], [1000, 500, 1.02]);
    return (
      <Shot f={lf} k={k} id="ht104" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg}>
        <g transform="translate(300,140) rotate(-5) scale(0.8)"><Calendar lines={["summer", "2024"]} /></g>
      </Shot>
    );
  },

  // snap punch-in: the old laptop's screen cracks
  "s104.cracked": (lf, { dur }) => {
    const crack = E.outCubic(clamp((lf - 12) / 30));
    const S = bedroom(lf, "bd104", { mode: "storm", crack, screen: <rect x={-150} y={-200} width={300} height={190} fill="#2C3E66" opacity={0.7} /> });
    const z = 1.6 + 1.0 * E.outCubic(clamp(lf / 12)) + 0.1 * (lf / dur);
    const sh = shake(lf, 14, 12, 22);
    const k = { x: [[0, BED.lapX - 960 + sh.x]] as [number, number][], y: [[0, 640 - 540 + sh.y]] as [number, number][], z: [[0, z]] as [number, number][] };
    return (
      <Shot f={lf} k={k} id="bd104" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg}>
        {S.laptop}
        {S.deskFront}
      </Shot>
    );
  },

  // an empty co-host chair with a folded hoodie; a calendar "july 2024"
  s105: (lf, { dur }) => {
    const k = drift(dur, [960, 560, 1.02], [960, 560, 1.12]);
    return (
      <Shot
        f={lf}
        k={k}
        id="ch105"
        bg="#262A38"
        far={
          <g>
            <rect x={-900} y={-600} width={3800} height={2400} fill="#2E3242" />
            <Bloom id="ch105-sp" x={960} y={500} r={700} color="#D5DEE7" o={0.3} />
            <g transform="translate(1440,170) rotate(4) scale(0.9)"><Calendar lines={["july", "2024"]} /></g>
          </g>
        }
        back={
          <g>
            <rect x={-900} y={880} width={3800} height={800} fill="#3C4256" />
            <Floor id="ch105-fl" y={880} color="#363B4E" kind="boards" />
            <ellipse cx={960} cy={900} rx={300} ry={40} fill="#000" opacity={0.25} />
          </g>
        }
        mid={
          <g transform="translate(960,900)">
            {/* a canvas director-style chair, empty */}
            <path d="M-150,0 L-60,-260 M150,0 L60,-260 M-150,-260 L150,0 M150,-260 L-150,0" stroke="#5A4030" strokeWidth={16} strokeLinecap="round" />
            <rect x={-170} y={-290} width={340} height={40} rx={8} fill={C.slate} />
            <rect x={-150} y={-520} width={300} height={140} rx={10} fill={C.slate} />
            {[-150, 150].map((x) => <rect key={x} x={x - 8} y={-540} width={16} height={290} fill="#5A4030" />)}
            {/* the folded hoodie on the seat */}
            <rect x={-110} y={-330} width={220} height={50} rx={18} fill="#E9A5C0" />
            <rect x={-110} y={-330} width={220} height={14} rx={7} fill="#F6C6D6" />
            <path d="M-40,-310 q40,20 80,0" stroke="#D08AA8" strokeWidth={5} fill="none" />
          </g>
        }
        air={<Motes2 f={lf} n={20} o={0.25} color="#D5DEE7" />}
      />
    );
  },

  // a hallway: the door at the far end swings shut; the light narrows
  "s105.stepped": (lf, { dur }) => {
    const door = E.inOutCubic(clamp((lf - 30) / (dur - 60)));
    const S = hallway(lf, "hw105", door);
    const k = drift(dur, [960, 600, 1.2], [960, 580, 1.02]);
    return <Shot f={lf} k={k} id="hw105" bg={S.bg} far={S.far} back={S.back} air={<Motes2 f={lf} n={14} o={0.2} color="#FFE2B0" />} />;
  },

  // a sealed folder "allegations" beside a face-down phone (no message text)
  "s105.over": (lf, { dur }) => {
    const S = tableTop(lf, "tt105", { wood: "#3B2F2A", light: "#C9D3DE" });
    const k = drift(dur, [960, 540, 1.02], [960, 540, 1.1]);
    return (
      <Shot f={lf} k={k} id="tt105" bg={S.bg} far={S.far} back={S.back}>
        <g transform="translate(860,560) rotate(-3)">
          <rect x={-330} y={-230} width={660} height={460} rx={10} fill="#000" opacity={0.25} transform="translate(16,20)" />
          <rect x={-330} y={-230} width={660} height={460} rx={10} fill="#C9B48A" />
          <rect x={-330} y={-230} width={660} height={24} fill="#FFFFFF" opacity={0.18} />
          <rect x={-250} y={-70} width={500} height={110} rx={10} fill="#FFFFFF" />
          <FitWord x={0} y={8} text="allegations" w={440} size={70} color={P.ink} weight={800} />
          {/* the seal: a band and a wax disc */}
          <rect x={-330} y={110} width={660} height={36} fill={C.crimson} opacity={0.85} />
          <circle cx={0} cy={128} r={46} fill={C.crimson} />
          <circle cx={0} cy={128} r={30} fill={shade(C.crimson, -0.2)} />
        </g>
        <g transform="translate(1440,600) rotate(12)">
          <rect x={-120} y={-230} width={240} height={460} rx={34} fill="#22252E" />
          <rect x={-110} y={-220} width={220} height={440} rx={28} fill="#2E323E" />
          <circle cx={0} cy={-170} r={16} fill="#1A1C24" />
        </g>
      </Shot>
    );
  },

  // a law-firm review room; reviewers enter with archive boxes; door lettering "quinn emanuel"
  s106: (lf, { dur }) => {
    const S = reviewRoom(lf, "rr106");
    const k = drift(dur, [880, 540, 1.0], [1080, 540, 1.04]);
    return (
      <Shot f={lf} k={k} id="rr106" bg={S.bg} far={S.far} back={S.back}>
        <g transform={`translate(700,${S.floor + 40})`}><LongTable w={1000} f={lf} seed={3} /></g>
        {[0, 1, 2].map((i) => {
          const w = stroll(lf, 10 + i * 30, 160 + i * 30, 1700 + i * 60, 900 + i * 180, 100);
          return (
            <PillCharacter key={i} d={EXEC(i)} f={lf} x={w.x} y={S.floor + 80 + i * 20} scale={0.95} facing={w.facing} walk={w.walk}
              rightProp={<g transform="translate(0,-60)"><rect x={-70} y={-50} width={140} height={100} rx={6} fill="#E6DAC4" /><rect x={-70} y={-50} width={140} height={16} fill="#D5C6A8" /></g>}
              act={{ seed: 1060 + i, expr: [[0, "earnest"]], gest: [[0, "carry"]], look: [[0, -0.6, 0]] }} />
          );
        })}
      </Shot>
    );
  },

  "s107": (lf, { dur }) => calendarInsert(lf, dur, "ci107", ["november", "2024"], "#5A4636"),

  // reviewers at long tables; a counter rolls to 4,500,000 documents
  "s107.after": (lf, { dur, T }) => {
    const S = reviewRoom(lf, "rr107", { door: false });
    const k = drift(dur, [960, 520, 1.12], [960, 540, 0.98]);
    const t1 = T.find(107, "4.5") + 10;
    const v = Math.round(Math.min(4500000, 4500000 * E.outCubic(clamp(lf / Math.max(20, t1)))) / 1000) * 1000;
    return (
      <Shot f={lf} k={k} id="rr107" bg={S.bg} far={S.far} back={S.back}>
        <CounterOnPlinth x={960} y={190} s={0.62} value={v} digits={7} id="od107" glow={clamp((lf - t1) / 20)} />
        {[0, 1].map((r) => (
          <g key={r}>
            <g transform={`translate(960,${S.floor - 40 + r * 170})`}><LongTable w={1600 + r * 200} f={lf} seed={7 + r} /></g>
            {Array.from({ length: 5 }, (_, i) => (
              <PillCharacter key={i} d={EXEC(i + r * 5)} f={lf} x={360 + i * 300 + r * 60} y={S.floor - 40 + r * 170 + 10} scale={0.8 + r * 0.08} facing={1} back
                act={{ seed: 1070 + i + r * 10, gest: [[0, "type"], [40 + i * 17, "hold"], [90 + i * 11, "type"]] }} />
            ))}
          </g>
        ))}
      </Shot>
    );
  },

  // a report page; a stamp lands: "without basis"
  "s107.grooming": (lf, { dur }) => {
    const S = tableTop(lf, "tt107g", { wood: "#5A4636", light: "#F1EFEA" });
    const k = drift(dur, [960, 540, 1.12], [960, 540, 1.2]);
    const ink = clamp((lf - 22) / 10);
    return (
      <Shot f={lf} k={k} id="tt107g" bg={S.bg} far={S.far} back={S.back}>
        <g transform="translate(640,90)">
          <Sheet w={640} h={900} lines={0} seed={4} />
          {Array.from({ length: 16 }, (_, i) => <rect key={i} x={60} y={80 + i * 44} width={420 + 80 * rand(i, 6)} height={12} rx={6} fill="#C9CED8" />)}
        </g>
        <g transform="translate(960,560)"><Stamp text="without basis" w={560} size={78} color={C.crimson} ink={ink} /></g>
      </Shot>
    );
  },

  // a second stamp: "isolated workplace misconduct"
  "s107.though": (lf, { dur }) => {
    const S = tableTop(lf, "tt107t", { wood: "#5A4636", light: "#F1EFEA" });
    const k = drift(dur, [960, 540, 1.02], [960, 540, 1.08]);
    const ink = clamp((lf - 40) / 10);
    return (
      <Shot f={lf} k={k} id="tt107t" bg={S.bg} far={S.far} back={S.back}>
        <g transform="translate(560,90)">
          <Sheet w={800} h={900} lines={0} seed={4} />
          {Array.from({ length: 16 }, (_, i) => <rect key={i} x={60} y={80 + i * 44} width={520 + 100 * rand(i, 6)} height={12} rx={6} fill="#C9CED8" />)}
        </g>
        <g transform="translate(960,330)"><Stamp text="without basis" w={560} size={70} color={C.crimson} rot={-6} /></g>
        <g transform="translate(960,720)"><Stamp text="isolated workplace misconduct" w={820} size={64} color="#B5651D" rot={4} ink={ink} /></g>
      </Shot>
    );
  },

  // a video card from "dogpack404" with a blank silhouette avatar goes viral
  s108: (lf, { dur }) => {
    const S = screenInsert(lf, "si108", { screen: "#1A1E2E", glow: "#9AA3B5" });
    const k = drift(dur, [960, 480, 1.0], [960, 470, 1.1]);
    const go = clamp((lf - 50) / 120);
    return (
      <Shot f={lf} k={k} id="si108" bg={S.bg} far={S.far} back={S.back} fg={S.fg}>
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * Math.PI * 2;
          const d = 300 + 500 * go + 40 * Math.sin(lf / 20 + i);
          return <g key={i} transform={`translate(${960 + Math.cos(a) * d},${470 + Math.sin(a) * d * 0.5}) scale(${0.35 + 0.1 * go})`} opacity={clamp(go * 3 - i * 0.15)}><PlayCard w={320} h={180} bg="#3C4256" /></g>;
        })}
        <g transform="translate(960,420)">
          <PlayCard w={760} h={428} bg="#3C4256" play={1} />
          <g transform="translate(-300,290)"><Avatar r={46} bg="#9AA3B5" fg="#5A606C" /></g>
          <FitWord x={-236} y={306} text="dogpack404" w={360} size={44} anchor="start" color="#F1EFEA" weight={700} />
        </g>
      </Shot>
    );
  },

  // accusation arrows "staged?" fly toward the studio tent
  "s108.posted": (lf, { dur }) => {
    const S = hillTent(lf, "ht108", { storm: 0.85 });
    const k = drift(dur, [860, 540, 1.0], [1060, 540, 1.04]);
    return (
      <Shot f={lf} k={k} id="ht108" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg}>
        {Array.from({ length: 5 }, (_, i) => {
          const t = clamp((lf - 20 - i * 28) / 90);
          if (t <= 0) return null;
          const x = -300 + t * (1000 + i * 40), y = 220 + i * 90 + Math.sin(t * Math.PI) * -80;
          return (
            <g key={i} transform={`translate(${x},${y}) rotate(${10 - 20 * t + i * 3})`}>
              <rect x={-220} y={-8} width={220} height={16} rx={8} fill={C.crimson} />
              <path d="M0,-30 L60,0 L0,30 Z" fill={C.crimson} />
              <path d="M-220,-8 l-30,-24 l20,0 l30,24 Z M-220,8 l-30,24 l20,0 l30,-24 Z" fill="#F1EFEA" />
              <g transform="translate(-110,-40)">
                <rect x={-80} y={-34} width={160} height={52} rx={10} fill="#F1EFEA" />
                <FitWord x={0} y={4} text="staged?" w={130} size={36} color={C.crimson} weight={800} />
              </g>
            </g>
          );
        })}
      </Shot>
    );
  },

  // other creators hold magnifying glasses and poke holes in the arrows
  s109: (lf, { dur }) => {
    const S = boardroom(lf, "bdr109");
    const k = drift(dur, [960, 580, 1.08], [960, 560, 1.16]);
    const poke = (i: number) => clamp((lf - 50 - i * 30) / 12);
    return (
      <Shot f={lf} k={k} id="bdr109" bg={S.bg} far={S.far} back={S.back}>
        {[0, 1].map((i) => (
          <g key={i} transform={`translate(${760 + i * 400},${380 + i * 60}) rotate(${-6 + i * 10})`}>
            <rect x={-260} y={-14} width={300} height={28} rx={14} fill={C.crimson} />
            <path d="M40,-40 L110,0 L40,40 Z" fill={C.crimson} />
            <g transform="translate(-110,-54)">
              <rect x={-80} y={-34} width={160} height={52} rx={10} fill="#F1EFEA" />
              <FitWord x={0} y={4} text="staged?" w={130} size={36} color={C.crimson} weight={800} />
            </g>
            {[0, 1, 2].map((h) => <circle key={h} cx={-200 + h * 70} cy={0} r={11 * poke(i * 3 + h)} fill="#2A2F45" />)}
          </g>
        ))}
        {[0, 1].map((i) => (
          <PillCharacter key={i} d={CREW(i + 10)} f={lf} x={i ? 1500 : 420} y={S.floor + 40} scale={1.15} facing={i ? -1 : 1}
            rightProp={<g transform="translate(0,-40) rotate(180)"><rect x={-8} y={-10} width={16} height={90} rx={8} fill="#5A4030" /><circle cx={0} cy={-50} r={46} fill="#CFE6F2" opacity={0.6} stroke="#3A3F52" strokeWidth={10} /></g>}
            act={{ seed: 1090 + i, expr: [[0, "curious"], [100, "scheming"]], gest: [[0, "raise"]], look: [[0, i ? -0.6 : 0.6, -0.6]] }} />
        ))}
      </Shot>
    );
  },

  // the arrows still multiply across phone screens
  "s109.yet": (lf, { dur }) => {
    const S = tableTop(lf, "tt109", { wood: "#3B2F2A", light: "#C9D3DE" });
    const k = drift(dur, [960, 540, 1.02], [960, 540, 1.1]);
    return (
      <Shot f={lf} k={k} id="tt109" bg={S.bg} far={S.far} back={S.back}>
        {Array.from({ length: 7 }, (_, i) => {
          const x = 280 + (i % 4) * 460 + (i > 3 ? 230 : 0), y = i > 3 ? 760 : 330;
          const n = Math.min(6, Math.floor((lf - i * 12) / 18));
          return (
            <g key={i} transform={`translate(${x},${y}) rotate(${-8 + 16 * rand(i, 3)}) scale(0.62)`}>
              <Phone id={`tt109-p${i}`} w={300} h={560} screen="#2E323E">
                {Array.from({ length: Math.max(0, n) }, (_, j) => (
                  <g key={j} transform={`translate(${-80 + (j % 2) * 30},${-180 + j * 64}) rotate(${-12 + 24 * rand(j + i * 7, 4)})`}>
                    <rect x={-60} y={-8} width={120} height={16} rx={8} fill={C.crimson} />
                    <path d="M60,-20 L96,0 L60,20 Z" fill={C.crimson} />
                  </g>
                ))}
              </Phone>
            </g>
          );
        })}
      </Shot>
    );
  },

  // lightning strikes near the tent
  s110: (lf, { dur }) => {
    const t1 = 50;
    const flash = clamp(1 - Math.abs(lf - t1) / 8) + 0.6 * clamp(1 - Math.abs(lf - t1 - 16) / 6);
    const S = hillTent(lf, "ht110", { storm: 1, flash });
    const sh = shake(lf, t1, 18, 40);
    const k0 = drift(dur, [1060, 540, 0.94], [1060, 520, 0.98]);
    const k = { ...k0, x: (k0.x ?? []).map(([a, b, c]) => [a, b + sh.x, c] as [number, number, typeof c]), y: (k0.y ?? []).map(([a, b, c]) => [a, b + sh.y, c] as [number, number, typeof c]) };
    return (
      <Shot f={lf} k={k} id="ht110" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg}>
        <g transform="translate(1420,-160)"><Bolt L={900} seed={110} o={clamp(1 - Math.abs(lf - t1) / 10)} /></g>
      </Shot>
    );
  },

  // a contract "$100,000,000+" and the title "beast games"; a pen signs
  s111: (lf, { dur }) => {
    const S = tableTop(lf, "tt111", { wood: "#5A4636", light: "#F7D9A8" });
    const k = drift(dur, [960, 540, 1.02], [960, 560, 1.08]);
    const sign = clamp((lf - 110) / 80);
    const sx = 760 + 420 * sign, sy = 870 + 18 * Math.sin(sign * 20);
    return (
      <Shot f={lf} k={k} id="tt111" bg={S.bg} far={S.far} back={S.back}>
        <g transform="translate(600,90) rotate(-2)">
          <Sheet w={720} h={900} lines={0} seed={5} />
          <FitWord x={360} y={140} text="beast games" w={560} size={84} color={P.ink} weight={800} />
          <rect x={80} y={170} width={560} height={6} rx={3} fill={C.heat} />
          {Array.from({ length: 7 }, (_, i) => <rect key={i} x={80} y={220 + i * 40} width={480 + 80 * rand(i, 8)} height={12} rx={6} fill="#C9CED8" />)}
          <rect x={140} y={540} width={440} height={110} rx={12} fill="#FFF4DC" stroke={C.heat} strokeWidth={5} />
          <FitWord x={360} y={616} text="$100,000,000+" w={380} size={64} color={P.ink} weight={800} />
          <rect x={140} y={790} width={440} height={4} fill="#9AA3B5" />
          <path d={`M150,770 ${Array.from({ length: 22 }, (_, i) => `q${10},${i % 2 ? 24 : -24} ${20},0`).join(" ")}`} stroke={P.beastBlue} strokeWidth={6} fill="none" strokeLinecap="round" strokeDasharray={`${1100 * sign} 2000`} transform="translate(0,0)" />
        </g>
        <g transform={`translate(${sx},${sy}) rotate(35)`}>
          <path d="M-10,-6 L10,-6 L0,10 Z" fill="#3A3F52" transform="rotate(180) translate(0,-2)" />
          <rect x={-14} y={-240} width={28} height={232} rx={9} fill={P.beastBlue} />
        </g>
        <InsertHand x={sx + 140} y={sy - 190} rot={-145} sleeve={P.jacket} cuff="#F4F1EA" skin={P.skinWarm} s={0.8} shape="pinch" />
      </Shot>
    );
  },

  // a desert soundstage: 2,000 contestants in bibs, waiting
  "s111.film": (lf, { dur }) => {
    const S = desertStage(lf, "ds111", { harsh: 0.4 });
    const k = drift(dur, [960, 700, 0.98], [960, 520, 1.0]);
    return (
      <Shot f={lf} k={k} id="ds111" bg={S.bg} far={S.far} back={S.back} mid={S.mid} air={<Motes2 f={lf} n={20} o={0.3} color="#FFE2B0" />}>
        <BibCrowd f={lf} floor={S.floor} />
      </Shot>
    );
  },

  // a lawsuit folder stamped "filed", tabbed "california", a calendar "september 2024"
  s112: (lf, { dur }) => {
    const S = tableTop(lf, "tt112", { wood: "#3B2F2A", light: "#D5DEE7" });
    const k = drift(dur, [960, 540, 1.08], [960, 540, 1.16]);
    const ink = clamp((lf - 40) / 10);
    return (
      <Shot f={lf} k={k} id="tt112" bg={S.bg} far={S.far} back={S.back}>
        <g transform="translate(860,560) rotate(-2)">
          <rect x={-360} y={-250} width={720} height={500} rx={10} fill="#000" opacity={0.25} transform="translate(16,20)" />
          <rect x={-360} y={-250} width={720} height={500} rx={10} fill="#C9B48A" />
          <path d="M-360,-250 L-160,-250 L-140,-300 L120,-300 L140,-250 Z" fill="#C9B48A" />
          <FitWord x={-10} y={-262} text="california" w={230} size={38} color={P.ink} weight={700} />
          {Array.from({ length: 6 }, (_, i) => <rect key={i} x={-300} y={-170 + i * 40} width={440 + 80 * rand(i, 2)} height={12} rx={6} fill="#A8956E" />)}
          <g transform="translate(40,120)"><Stamp text="filed" w={360} size={96} color={C.crimson} rot={-8} ink={ink} /></g>
        </g>
        <g transform="translate(1520,250) rotate(5) scale(0.95)"><Calendar lines={["september", "2024"]} /></g>
      </Shot>
    );
  },

  // rows of cots in a hot hall; heat shimmer; contestants fan themselves
  s113: (lf, { dur }) => {
    const floor = 880;
    const k = drift(dur, [800, 560, 1.0], [1120, 560, 1.04]);
    return (
      <Shot
        f={lf}
        k={k}
        id="hh113"
        bg="#4A3A36"
        far={
          <g>
            <rect x={-900} y={-600} width={3800} height={2400} fill="#6B5048" />
            {Array.from({ length: 10 }, (_, i) => <rect key={i} x={-800 + i * 400} y={-300} width={40} height={1200} fill="#5A4038" />)}
            <rect x={-900} y={60} width={3800} height={30} fill="#5A4038" />
            {Array.from({ length: 8 }, (_, i) => <circle key={i} cx={-600 + i * 480} cy={140} r={18} fill="#FFE2B0" />)}
            <Bloom id="hh113-h" x={960} y={500} r={1300} color={C.heat} o={0.35} />
          </g>
        }
        back={
          <g>
            <rect x={-900} y={floor} width={3800} height={800} fill="#7A5A48" />
            <Floor id="hh113-fl" y={floor} color="#86644F" kind="concrete" />
            {Array.from({ length: 4 }, (_, r) => Array.from({ length: 12 }, (_, c) => (
              <g key={`${r}-${c}`} transform={`translate(${-700 + c * 340 + (r % 2) * 170},${floor - 120 + r * 70}) scale(${0.55 + r * 0.12})`}><Cot /></g>
            )))}
          </g>
        }
        air={
          <g>
            {Array.from({ length: 10 }, (_, i) => (
              <path key={i} d={`M${-200 + i * 260},${500 + 20 * Math.sin(lf / 15 + i)} q30,-20 60,0 t60,0 t60,0`} stroke="#FFFFFF" strokeWidth={4} fill="none" opacity={0.12} />
            ))}
          </g>
        }
      >
        {[0, 1, 2, 3, 4].map((i) => (
          <PillCharacter key={i} d={{ ...CREW(i + 3), id: `cot${i}`, outfit: "jersey", cloth: ["#5F6B7A", "#6F7F95", "#7E8794"][i % 3], shirt: "#F4F1EA" }} f={lf} x={200 + i * 380} y={floor + 120 + (i % 2) * 40} scale={0.85} sit={1} facing={i % 2 ? -1 : 1}
            act={{ seed: 1130 + i, expr: [[0, "tired"]], gest: [[0, "wave"]], look: [[0, 0, -0.3]] }} />
        ))}
      </Shot>
    );
  },

  // a small paper plate with a single sandwich; a first-aid kit
  "s113.inadequate": (lf, { dur }) => {
    const S = tableTop(lf, "tt113", { wood: "#8A6A4E", light: "#F7D9A8" });
    const k = drift(dur, [960, 540, 1.04], [960, 540, 1.12]);
    return (
      <Shot f={lf} k={k} id="tt113" bg={S.bg} far={S.far} back={S.back}>
        <g transform="translate(700,560)">
          <ellipse cx={0} cy={10} rx={260} ry={250} fill="#000" opacity={0.15} />
          <circle r={250} fill="#F1EFEA" />
          <circle r={200} fill="#E6E2D8" />
          <g transform="rotate(-10)">
            <path d="M-110,-40 L110,-40 L0,90 Z" fill="#E8C98A" />
            <path d="M-110,-40 L110,-40 L100,-26 L-100,-26 Z" fill="#7BA05B" />
            <path d="M-104,-52 L104,-52 L0,74 Z" fill="#F2DCA0" opacity={0.9} />
          </g>
        </g>
        <g transform="translate(1340,560) rotate(6)">
          <rect x={-200} y={-150} width={400} height={300} rx={24} fill="#F1EFEA" />
          <rect x={-200} y={-150} width={400} height={60} rx={24} fill="#C9CED8" />
          <rect x={-40} y={-200} width={80} height={60} rx={14} fill="none" stroke="#9AA3B5" strokeWidth={14} />
          <g fill={C.crimson} transform="translate(0,20)"><rect x={-20} y={-60} width={40} height={120} rx={4} /><rect x={-60} y={-20} width={120} height={40} rx={4} /></g>
        </g>
      </Shot>
    );
  },

  // an unpaid-wage slip with an empty amount box
  "s113.unpaid": (lf, { dur }) => {
    const S = tableTop(lf, "tt113u", { wood: "#5A4636", light: "#F7D9A8" });
    const k = drift(dur, [960, 540, 1.14], [960, 540, 1.22]);
    return (
      <Shot f={lf} k={k} id="tt113u" bg={S.bg} far={S.far} back={S.back}>
        <g transform="translate(960,540) rotate(-3)">
          <rect x={-470} y={-230} width={940} height={460} rx={14} fill="#000" opacity={0.2} transform="translate(14,18)" />
          <rect x={-470} y={-230} width={940} height={460} rx={14} fill="#EEF5EC" />
          <rect x={-470} y={-230} width={940} height={70} rx={14} fill="#B9D6B2" />
          {Array.from({ length: 4 }, (_, i) => <rect key={i} x={-420} y={-120 + i * 50} width={320 + 60 * rand(i, 3)} height={14} rx={7} fill="#B8C4B4" />)}
          <rect x={60} y={-20} width={360} height={140} rx={12} fill="#FFFFFF" stroke="#7A8C76" strokeWidth={5} strokeDasharray="16 10" />
          <circle cx={-360} cy={150} r={36} fill="none" stroke="#7A8C76" strokeWidth={5} />
          <path d="M-420,200 L420,200" stroke="#B8C4B4" strokeWidth={4} />
        </g>
      </Shot>
    );
  },

  // wide: the 2,000-person stage under harsh lights
  "s113.during": (lf, { dur }) => {
    const S = desertStage(lf, "ds113", { harsh: 1 });
    const k = drift(dur, [960, 560, 1.06], [960, 500, 0.9]);
    return (
      <Shot f={lf} k={k} id="ds113" bg={S.bg} far={S.far} back={S.back} mid={S.mid} air={<Motes2 f={lf} n={24} o={0.35} color="#FFF4DC" />}>
        <BibCrowd f={lf} floor={S.floor} rows={16} cols={50} s0={0.18} />
      </Shot>
    );
  },

  // a wall of computer screens turns blue, one after another, with sad error faces
  s114: (lf, { dur }) => {
    const S = screenInsert(lf, "si114", { screen: "#0E1220", glow: "#2F80ED" });
    const k = drift(dur, [960, 480, 1.0], [960, 470, 1.08]);
    return (
      <Shot f={lf} k={k} id="si114" bg={S.bg} far={S.far} back={S.back} fg={S.fg}>
        {Array.from({ length: 12 }, (_, i) => {
          const x = 300 + (i % 4) * 440, y = 220 + Math.floor(i / 4) * 230;
          const on = clamp((lf - 20 - i * 9) / 8);
          return (
            <g key={i} transform={`translate(${x},${y})`}>
              <rect x={-190} y={-95} width={380} height={190} rx={10} fill="#22252E" />
              <rect x={-176} y={-82} width={352} height={164} rx={6} fill={on > 0.5 ? "#1F5FBF" : "#2C3E66"} />
              {on <= 0.5 && Array.from({ length: 4 }, (_, j) => <rect key={j} x={-150} y={-60 + j * 32} width={200 + 60 * rand(i + j, 2)} height={10} rx={5} fill="#5A6B8A" />)}
              {on > 0.5 && (
                <g opacity={on}>
                  <circle cx={-90} cy={-30} r={10} fill="#FFFFFF" />
                  <circle cx={-40} cy={-30} r={10} fill="#FFFFFF" />
                  <path d="M-110,30 Q-65,-6 -20,30" stroke="#FFFFFF" strokeWidth={9} fill="none" strokeLinecap="round" />
                  {Array.from({ length: 3 }, (_, j) => <rect key={j} x={20} y={-40 + j * 30} width={110 - j * 20} height={10} rx={5} fill="#BFD8FA" opacity={0.6} />)}
                </g>
              )}
            </g>
          );
        })}
      </Shot>
    );
  },

  // heat waves outside; stacked unopened crates; crew rush
  "s114.extreme": (lf, { dur }) => {
    const floor = 880;
    const k = drift(dur, [820, 540, 1.0], [1100, 540, 1.04]);
    return (
      <Shot
        f={lf}
        k={k}
        id="ds114"
        bg="#E8A33D"
        far={
          <g>
            <VGrad id="ds114-sky" y={-700} h={1500} top="#F2C14E" bottom="#F7E1B0" />
            <circle cx={1500} cy={160} r={110} fill="#FFF4DC" />
            <Bloom id="ds114-sun" x={1500} y={160} r={700} color="#FFF4DC" o={0.7} />
            <path d="M-900,640 L-400,560 L0,600 L500,520 L1100,600 L1600,540 L2200,600 L2900,560 L2900,1400 L-900,1400 Z" fill="#D9A06A" />
          </g>
        }
        back={
          <g>
            <rect x={-900} y={floor} width={3800} height={800} fill="#E6C08A" />
            {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M${-800 + i * 340},${640 + 20 * Math.sin(lf / 12 + i)} q40,-26 80,0 t80,0 t80,0`} stroke="#FFFFFF" strokeWidth={5} fill="none" opacity={0.3} />)}
            {[[220, 0], [380, 0], [300, 1], [1500, 0], [1660, 0], [1820, 0], [1580, 1], [1740, 1], [1660, 2]].map(([x, r], i) => (
              <g key={i} transform={`translate(${x},${floor + 20 - r * 140})`}><Crate /></g>
            ))}
          </g>
        }
      >
        {[0, 1, 2].map((i) => {
          const w = stroll(lf, i * 20, dur, -200 + i * 120, 2100 + i * 60, 140);
          return <PillCharacter key={i} d={CREW(i + 12)} f={lf} x={w.x} y={floor + 90 + i * 30} scale={0.95} facing={1} walk={w.walk}
            act={{ seed: 1140 + i, expr: [[0, "nervous"]], gest: [[0, "carry"]], look: [[0, 0.8, 0]] }} />;
        })}
      </Shot>
    );
  },

  // the team at a table with a folder "review"; executives nod
  "s114.said": (lf, { dur }) => {
    const S = boardroom(lf, "bdr114");
    const k = drift(dur, [960, 580, 1.06], [960, 570, 1.16]);
    return (
      <Shot f={lf} k={k} id="bdr114" bg={S.bg} far={S.far} back={S.back}>
        {[0, 1, 2, 3].map((i) => (
          <PillCharacter key={i} d={EXEC(i)} f={lf} x={480 + i * 320} y={S.floor} scale={1.05} facing={i < 2 ? 1 : -1}
            act={{ seed: 1150 + i, expr: [[0, "earnest"]], gest: [[0, "clasp"]], look: [[0, i < 2 ? 0.4 : -0.4, 0.4]], hop: [] }} />
        ))}
        <g transform="translate(960,1000)"><BoardTable /></g>
        <g transform="translate(960,800) rotate(-2)">
          <rect x={-200} y={-50} width={400} height={100} rx={8} fill="#C9B48A" />
          <rect x={-150} y={-30} width={300} height={60} rx={8} fill="#FFFFFF" />
          <FitWord x={0} y={16} text="review" w={250} size={46} color={P.ink} weight={800} />
        </g>
      </Shot>
    );
  },

  // a golden statue of the creator with a crack across it
  s115: (lf, { dur }) => {
    const k = drift(dur, [960, 520, 1.1], [960, 500, 1.2]);
    const crack = E.outCubic(clamp((lf - 70) / 40));
    return (
      <Shot
        f={lf}
        k={k}
        id="gs115"
        bg="#1E2230"
        far={
          <g>
            <rect x={-900} y={-600} width={3800} height={2400} fill="#262A38" />
            <Bloom id="gs115-b" x={960} y={420} r={800} color="#F2C14E" o={0.35} />
          </g>
        }
        back={
          <g>
            <rect x={760} y={820} width={400} height={300} fill="#3C4256" />
            <rect x={730} y={800} width={460} height={40} rx={8} fill="#4A4F66" />
          </g>
        }
      >
        <PillCharacter d={J5} f={0} x={960} y={810} scale={1.5} facing={1} tint={["#F2C14E", 0.82]} shadow={false}
          act={{ seed: 1155, expr: [[0, "proud"]], gest: [[0, "hips"]], look: [[0, 0, 0]] }} />
        <g stroke="#1E2230" strokeWidth={6} fill="none" strokeLinecap="round" opacity={crack}>
          <path d={`M900,300 L940,${300 + 120 * crack} L910,${300 + 220 * crack} L980,${300 + 360 * crack} L950,${300 + 480 * crack}`} />
          <path d={`M940,420 L${940 + 60 * crack},${440 + 20 * crack}`} />
        </g>
      </Shot>
    );
  },

  // a small fast race car crashes into a stone wall of rulebooks
  s116: (lf, { dur }) => {
    const floor = 880;
    const t1 = 110;
    const x = Math.min(1180, -300 + lf * 13);
    const sh = shake(lf, t1, 16, 30);
    const k0 = drift(dur, [960, 560, 1.0], [1000, 560, 1.08]);
    const k = { ...k0, x: (k0.x ?? []).map(([a, b, c]) => [a, b + sh.x, c] as [number, number, typeof c]) };
    const hit = lf >= t1;
    return (
      <Shot
        f={lf}
        k={k}
        id="rw116"
        bg="#3C4256"
        far={
          <g>
            <VGrad id="rw116-sky" y={-700} h={1500} top="#262A38" bottom="#5A607A" />
            {Array.from({ length: 16 }, (_, i) => <rect key={i} x={-800 + i * 240} y={300 - 200 * rand(i, 4)} width={200} height={800} fill="#33384C" />)}
          </g>
        }
        back={
          <g>
            <rect x={-900} y={floor} width={3800} height={800} fill="#4A4F66" />
            {Array.from({ length: 30 }, (_, i) => <rect key={i} x={-900 + i * 140 - ((hit ? 0 : lf * 6) % 140)} y={floor + 70} width={70} height={8} rx={4} fill="#F1EFEA" opacity={0.4} />)}
            {/* the wall of rulebooks */}
            {Array.from({ length: 14 }, (_, r) => Array.from({ length: 4 }, (_, c) => (
              <g key={`${r}-${c}`} transform={`translate(${1420 + c * 250 + (r % 2) * 125},${floor + 10 - r * 58})`}><Rulebook color={[C.slate, C.crimson, "#2B3242", C.steel][(r + c) % 4]} /></g>
            )))}
          </g>
        }
      >
        <g transform={`translate(${x},${floor + 40}) rotate(${hit ? -8 * clamp((lf - t1) / 10) : 0},120,-40)`}>
          <path d="M-160,-30 L-140,-70 L-40,-80 L0,-120 L80,-120 L120,-80 L170,-70 L180,-30 Z" fill={P.beastBlue} />
          <rect x={-150} y={-60} width={40} height={10} fill="#FFFFFF" />
          {[-100, 120].map((wx) => <g key={wx}><circle cx={wx} cy={-24} r={30} fill="#1E1F26" /><circle cx={wx} cy={-24} r={12} fill="#8A8FA8" /></g>)}
          <path d="M10,-110 L70,-110 L90,-82 L10,-82 Z" fill="#9FC2E0" opacity={0.7} />
          {!hit && Array.from({ length: 4 }, (_, j) => <rect key={j} x={-260 - j * 70} y={-90 + j * 18} width={90 - j * 15} height={6} rx={3} fill="#FFFFFF" opacity={0.35} />)}
        </g>
        {hit && Array.from({ length: 10 }, (_, i) => {
          const a = -Math.PI / 2 + (i / 9 - 0.5) * 2.4, d = (lf - t1) * 9;
          return <ellipse key={i} cx={1380 + Math.cos(a) * d} cy={floor - 60 + Math.sin(a) * d} rx={26} ry={14} fill="#F1EFEA" opacity={0.5 * clamp(1 - (lf - t1) / 30)} />;
        })}
      </Shot>
    );
  },

  // a thick studio rulebook, pages flipping
  "s116.had": (lf, { dur }) => {
    const S = tableTop(lf, "tt116", { wood: "#3B2F2A", light: "#D5DEE7" });
    const k = drift(dur, [960, 540, 1.02], [960, 540, 1.1]);
    return (
      <Shot f={lf} k={k} id="tt116" bg={S.bg} far={S.far} back={S.back}>
        <g transform="translate(960,560)">
          <rect x={-720} y={-380} width={1440} height={800} rx={20} fill="#000" opacity={0.22} transform="translate(16,20)" />
          <rect x={-720} y={-380} width={1440} height={800} rx={20} fill={C.slate} />
          <rect x={-690} y={-360} width={680} height={760} rx={8} fill="#F1EFEA" />
          <rect x={10} y={-360} width={680} height={760} rx={8} fill="#F1EFEA" />
          {Array.from({ length: 16 }, (_, i) => <rect key={i} x={-640} y={-300 + i * 42} width={500 + 60 * rand(i, 5)} height={10} rx={5} fill="#C9CED8" />)}
          {Array.from({ length: 16 }, (_, i) => <rect key={`r${i}`} x={60} y={-300 + i * 42} width={500 + 60 * rand(i, 6)} height={10} rx={5} fill="#C9CED8" />)}
          {Array.from({ length: 3 }, (_, i) => {
            const p = ((lf + i * 18) % 54) / 54;
            const sx = Math.cos(p * Math.PI);
            return (
              <g key={`p${i}`} transform={`scale(${sx},1)`} opacity={0.95}>
                <rect x={0} y={-360} width={680} height={760} rx={8} fill={sx > 0 ? "#F7F5F0" : "#E9E6E0"} />
                {Array.from({ length: 12 }, (_, j) => <rect key={j} x={60} y={-300 + j * 52} width={480} height={10} rx={5} fill="#D5DAE3" />)}
              </g>
            );
          })}
          <rect x={-12} y={-380} width={24} height={800} fill={shade(C.slate, -0.3)} />
        </g>
      </Shot>
    );
  },
};
