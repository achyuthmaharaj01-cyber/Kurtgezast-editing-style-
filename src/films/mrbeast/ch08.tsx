// The mid-roll (sentence 74) and chapter 8, rival and counterpunch (sentences 75-87): the summit
// and its crown, the creator from Sweden against the music label from India, the billboards, the
// label's 100 million, the long climb, passing both rivals, the post, and 500 million live.
import React from "react";
import { E, clamp, rand, shade } from "../../lib/anim";
import { Beats } from "./beat";
import { Callout } from "../putin/callout";
import { PillCharacter, pillHead, stroll } from "../putin/rig";
import { Planes } from "../putin/sets";
import { Bloom, Motes2, Shot, VGrad, drift, zAt } from "../putin/shot";
import { Citizen, InsertHand } from "../putin/things";
import { PoleFlag } from "../putin/flags";
import { CounterOnPlinth } from "./ch01";
import { EyeIcon } from "./ch04";
import { calendarInsert } from "./ch07";
import { CREW, J4, J5, PEWDS } from "./cast";
import { CH, P } from "./palette";
import { Avatar, BellButton, Calendar, Confetti, Crown, FitWord, GlassCase, Laptop, Phone, roll } from "./props";
import { counterStage, screenInsert, tableTop, warehouse } from "./sets";

const R = CH.rival;
const MR = CH.midroll;
const TS = "#7B5FC0"; // the label's violet-blue (the rival palette's purple, lifted)

// ------------------------------------------------------------------ shared sky
const nightSky = (f: number, id: string, dawn = 0) => (
  <g>
    <VGrad id={`${id}-sky`} y={-900} h={1900} top="#070A18" bottom="#2A2452" />
    <g opacity={dawn}>
      <VGrad id={`${id}-dawn`} y={-900} h={1900} top="#141A3A" bottom="#E08A5A" />
    </g>
    {Array.from({ length: 110 }, (_, i) => {
      const x = -800 + rand(i, 31) * 3600;
      const y = -700 + rand(i, 32) * 1300;
      const tw = 0.45 + 0.55 * Math.abs(Math.sin(f / (30 + rand(i, 33) * 40) + i));
      return <circle key={i} cx={x} cy={y} r={1.4 + rand(i, 34) * 2.4} fill="#FFFFFF" opacity={tw * (0.8 - dawn * 0.5) * clamp((640 - y) / 400)} />;
    })}
    <Bloom id={`${id}-hz`} x={1300} y={760} r={1100} color={dawn > 0 ? "#F7B267" : "#6B4FA0"} o={0.25 + dawn * 0.3} ry={380} />
  </g>
);

const ranges = (id: string, y: number, c1: string, c2: string, seed: number) => (
  <g>
    <path d={`M-1000,${y} ${Array.from({ length: 22 }, (_, k) => `L${-1000 + k * 200},${y - 90 - 170 * rand(k, seed)}`).join(" ")} L3400,${y} L3400,1800 L-1000,1800 Z`} fill={c1} />
    {Array.from({ length: 22 }, (_, k) => {
      const px = -1000 + k * 200, py = y - 90 - 170 * rand(k, seed);
      return <path key={k} d={`M${px - 34},${py + 40} L${px},${py} L${px + 30},${py + 36} L${px + 10},${py + 30} L${px - 8},${py + 46} Z`} fill="#C9D3DE" opacity={0.35} />;
    })}
    <path d={`M-1000,${y + 90} ${Array.from({ length: 16 }, (_, k) => `L${-1000 + k * 280},${y + 20 - 120 * rand(k, seed + 7)}`).join(" ")} L3400,${y + 90} L3400,1800 L-1000,1800 Z`} fill={c2} />
  </g>
);

// ------------------------------------------------------------------ sets
/** The summit seen whole: one great peak with a crown on a plinth at the top. Peak = (960, 300). */
const summitWide = (f: number, id: string, opt: { dawn?: number; crown?: number; ropes?: boolean } = {}): Planes & { peak: [number, number] } => {
  const { dawn = 0, crown = 1, ropes = false } = opt;
  const glint = Math.max(0, Math.sin(f / 26)) ** 8;
  return {
    bg: R.night,
    peak: [960, 300],
    far: (
      <g>
        {nightSky(f, id, dawn)}
        {ranges(id, 760, "#1A2042", "#20284E", 3)}
      </g>
    ),
    back: (
      <g>
        <path d="M-700,1500 L420,700 L640,560 L800,430 L960,300 L1110,420 L1300,540 L1560,720 L2700,1500 Z" fill="#2B3260" />
        <path d="M960,300 L1110,420 L1300,540 L1560,720 L2700,1500 L1400,1500 L1180,900 L1080,560 Z" fill="#3A4479" />
        <path d="M960,300 L800,430 L640,560 L700,600 L860,520 L930,600 Z" fill="#232A52" />
        {[[700, 760, 900, 640], [1180, 700, 1320, 820], [520, 960, 760, 840], [1240, 980, 1480, 1060]].map(([a, b, c, d], i) => (
          <path key={i} d={`M${a},${b} L${c},${d}`} stroke="#1E2448" strokeWidth={6} strokeLinecap="round" opacity={0.7} />
        ))}
        <path d="M850,400 L960,300 L1080,410 L1040,404 L1010,440 L980,410 L950,446 L918,408 L886,430 Z" fill={R.paper} />
        <path d="M960,300 L1080,410 L1040,404 L1010,440 L980,410 Z" fill="#FFFFFF" opacity={0.5} />
        {Array.from({ length: 30 }, (_, i) => (
          <circle key={i} cx={420 + rand(i, 41) * 1100} cy={700 + rand(i, 42) * 500} r={4 + rand(i, 43) * 10} fill="#20264C" opacity={0.6} />
        ))}
      </g>
    ),
    mid: (
      <g>
        {ropes && (
          <g fill="none" strokeLinecap="round">
            <path d="M960,280 Q700,600 260,1160" stroke={R.red} strokeWidth={8} />
            <path d="M960,280 Q1240,620 1680,1160" stroke={TS} strokeWidth={8} />
          </g>
        )}
        {crown > 0 && (
          <g>
            <Bloom id={`${id}-cr`} x={960} y={240} r={260} color={R.gold} o={0.45 * crown} />
            <rect x={920} y={262} width={80} height={44} rx={6} fill="#5A5F7A" />
            <rect x={908} y={256} width={104} height={14} rx={6} fill="#7A809C" />
            <g transform="translate(960,230)" opacity={crown}><Crown s={0.36} color={R.gold} glint={glint} /></g>
          </g>
        )}
      </g>
    ),
    fg: (
      <g>
        <path d="M-400,1200 L-100,980 L160,1040 L380,1200 Z" fill="#111530" />
        <path d="M1560,1200 L1800,1010 L2040,1060 L2300,1200 Z" fill="#111530" />
        <path d="M-100,980 L0,1000 L60,990 L160,1040 L60,1030 L-20,1020 Z" fill={R.paper} opacity={0.5} />
      </g>
    ),
  };
};

/** A ledge on the mountain: rocky ground with snow, the peak far off. Floor = 880 (+slope*x). */
const ledge = (f: number, id: string, opt: { dawn?: number; slope?: number; peakX?: number; crown?: boolean; tall?: boolean } = {}): Planes & { floor: number; yAt: (x: number) => number } => {
  const { dawn = 0.2, slope = 0, peakX = 1500, crown = true, tall = false } = opt;
  const floor = 880;
  const yAt = (x: number) => floor - slope * (x - 960);
  const pk = tall ? 120 : 260;
  return {
    bg: R.night,
    floor,
    yAt,
    far: (
      <g>
        {nightSky(f, id, dawn)}
        <path d={`M${peakX - 900},900 L${peakX - 200},${pk + 150} L${peakX},${pk} L${peakX + 220},${pk + 170} L${peakX + 900},900 Z`} fill="#2B3260" />
        <path d={`M${peakX - 90},${pk + 70} L${peakX},${pk} L${peakX + 100},${pk + 80} L${peakX + 40},${pk + 70} L${peakX},${pk + 96} Z`} fill={R.paper} opacity={0.85} />
        {crown && <g transform={`translate(${peakX},${pk - 18})`}><Bloom id={`${id}-pc`} x={0} y={0} r={90} color={R.gold} o={0.6} /><Crown s={0.12} color={R.gold} /></g>}
        {ranges(id, 820, "#1D2448", "#232B54", 9)}
      </g>
    ),
    back: (
      <g>
        <path d={`M-900,${yAt(-900) - 120} Q-300,${yAt(-300) - 300} 200,${yAt(200) - 160} T1400,${yAt(1400) - 200} T2900,${yAt(2900) - 140} L2900,1600 L-900,1600 Z`} fill="#2A3058" />
        {Array.from({ length: 9 }, (_, i) => {
          const x = -600 + i * 380 + 60 * rand(i, 5);
          const y = yAt(x) - 40;
          return (
            <g key={i}>
              <path d={`M${x - 90},${y} L${x - 40},${y - 110 - 60 * rand(i, 6)} L${x + 30},${y - 80} L${x + 100},${y} Z`} fill="#343B6A" />
              <path d={`M${x - 50},${y - 100 - 60 * rand(i, 6)} L${x - 40},${y - 110 - 60 * rand(i, 6)} L${x + 30},${y - 80} L${x + 10},${y - 70} Z`} fill={R.paper} opacity={0.4} />
            </g>
          );
        })}
      </g>
    ),
    mid: (
      <g>
        <path d={`M-1000,${yAt(-1000)} L2900,${yAt(2900)} L2900,1700 L-1000,1700 Z`} fill="#3C4472" />
        <path d={`M-1000,${yAt(-1000)} L2900,${yAt(2900)} L2900,${yAt(2900) + 26} L-1000,${yAt(-1000) + 26} Z`} fill={R.paper} opacity={0.75} />
        {Array.from({ length: 40 }, (_, i) => {
          const x = -800 + i * 100 + 40 * rand(i, 11);
          return <ellipse key={i} cx={x} cy={yAt(x) + 60 + 140 * rand(i, 12)} rx={14 + 22 * rand(i, 13)} ry={6 + 6 * rand(i, 14)} fill="#2E355E" opacity={0.8} />;
        })}
        {Array.from({ length: 24 }, (_, i) => {
          const x = -800 + i * 160 + 60 * rand(i, 15);
          return <path key={`s${i}`} d={`M${x},${yAt(x) + 8} q30,-14 60,0`} stroke="#FFFFFF" strokeWidth={4} fill="none" opacity={0.35} />;
        })}
      </g>
    ),
    fg: (
      <g>
        <path d="M-300,1180 L-60,1020 L180,1060 L320,1180 Z" fill="#141834" />
        <path d="M1640,1180 L1860,1030 L2080,1070 L2260,1180 Z" fill="#141834" />
      </g>
    ),
  };
};

/** The music label's headquarters at night: a violet glass tower, a rooftop word sign. */
const tower = (f: number, id: string, opt: { crownUp?: number; flagUp?: number; dawn?: number } = {}): Planes & { roof: number } => {
  const { crownUp = 0, flagUp = 0, dawn = 0 } = opt;
  const roof = 170;
  return {
    bg: R.night,
    roof,
    far: (
      <g>
        {nightSky(f, id, dawn)}
        {Array.from({ length: 26 }, (_, i) => {
          const x = -900 + i * 150, h = 160 + 260 * rand(i, 51), w = 110 + 30 * rand(i, 52);
          return (
            <g key={i}>
              <rect x={x} y={960 - h} width={w} height={h + 400} fill={i % 2 ? "#161B38" : "#1A2042"} />
              {Array.from({ length: 12 }, (_, j) => (
                <rect key={j} x={x + 14 + (j % 3) * 32} y={980 - h + Math.floor(j / 3) * 46} width={18} height={24} fill={R.gold} opacity={rand(i * 12 + j, 53) > 0.55 ? 0.55 : 0.08} />
              ))}
            </g>
          );
        })}
      </g>
    ),
    back: (
      <g>
        {/* the blue flag on its mast behind the roof (rises above the tower) */}
        {flagUp > 0 && (
          <g transform={`translate(1180,${roof - 40 - 500 * E.outCubic(flagUp)})`}>
            <rect x={-5} y={0} width={10} height={900} fill="#C9CED8" />
            <circle cx={0} cy={-6} r={10} fill={R.gold} />
            <path d={`M5,6 Q90,${-6 + 10 * Math.sin(f / 9)} 170,${10 + 6 * Math.sin(f / 9)} L170,${110 + 6 * Math.sin(f / 9)} Q90,${96 + 10 * Math.sin(f / 9 + 1)} 5,106 Z`} fill={R.blue} />
            <path d={`M5,6 Q90,${-6 + 10 * Math.sin(f / 9)} 170,${10 + 6 * Math.sin(f / 9)} L170,${30 + 6 * Math.sin(f / 9)} Q90,${16 + 10 * Math.sin(f / 9)} 5,26 Z`} fill="#FFFFFF" opacity={0.15} />
          </g>
        )}
        <Bloom id={`${id}-tw`} x={960} y={500} r={900} color={TS} o={0.3} />
        {/* stepped crown of the building */}
        <rect x={820} y={roof - 50} width={280} height={60} fill="#2A2350" />
        <rect x={760} y={roof} width={400} height={60} fill="#30285C" />
        <rect x={680} y={roof + 60} width={560} height={1100} fill="#2E2758" />
        <rect x={680} y={roof + 60} width={560} height={1100} fill={TS} opacity={0.22} />
        {Array.from({ length: 16 }, (_, r) => Array.from({ length: 8 }, (_, c) => {
          const on = rand(r * 8 + c, 61) > 0.35;
          return <rect key={`${r}-${c}`} x={706 + c * 66} y={roof + 90 + r * 54} width={48} height={36} rx={3} fill={on ? "#BFB2F2" : "#3B3370"} opacity={on ? 0.55 + 0.25 * Math.sin(f / 50 + r + c) : 1} />;
        }))}
        {[680, 1210].map((x) => <rect key={x} x={x} y={roof + 60} width={30} height={1100} fill="#241E48" />)}
        <rect x={680} y={roof + 60} width={140} height={1100} fill="#FFFFFF" opacity={0.05} />
        {/* the rooftop word sign (plain lettering, no logo) */}
        <rect x={812} y={roof - 140} width={10} height={90} fill="#3A3F52" />
        <rect x={1098} y={roof - 140} width={10} height={90} fill="#3A3F52" />
        <rect x={760} y={roof - 230} width={400} height={110} rx={14} fill="#1B1638" />
        <rect x={760} y={roof - 230} width={400} height={110} rx={14} fill={TS} opacity={0.35} />
        <FitWord x={960} y={roof - 150} text="t-series" w={340} size={74} color="#F4EEFF" weight={800} />
        {/* the crown rising on a rooftop mast */}
        {crownUp > 0 && (
          <g>
            <rect x={952} y={roof - 230 - 90 * crownUp} width={16} height={90 * crownUp} fill="#8A8FA8" />
            <g transform={`translate(960,${roof - 280 - 90 * crownUp})`}>
              <Bloom id={`${id}-cg`} x={0} y={0} r={260} color={R.gold} o={0.55 * crownUp} />
              <Crown s={0.75} color={R.gold} glint={Math.max(0, Math.sin(f / 22)) ** 6} />
            </g>
          </g>
        )}
      </g>
    ),
    mid: (
      <g>
        <rect x={-900} y={1060} width={3800} height={600} fill="#1A1E38" />
        <rect x={-900} y={1060} width={3800} height={10} fill="#2C3256" />
        <rect x={860} y={980} width={200} height={90} fill="#BFB2F2" opacity={0.6} />
        <rect x={956} y={980} width={8} height={90} fill="#2E2758" />
        <g transform="translate(1440,1060)">
          <rect x={-150} y={-90} width={300} height={90} rx={10} fill="#4A4F66" />
          <rect x={-150} y={-90} width={300} height={14} rx={7} fill="#5E6480" />
          <FitWord x={0} y={-30} text="india" w={230} size={52} color="#F4EEFF" weight={700} />
        </g>
        <PoleFlag id="in" x={1640} y={1060} pole={300} w={160} h={104} f={f} />
        {[420, 520].map((x, i) => (
          <g key={x}>
            <rect x={x} y={860} width={8} height={200} fill="#3A3F52" />
            <circle cx={x + 4} cy={856} r={14} fill="#FFE9B8" />
            <Bloom id={`${id}-lp${i}`} x={x + 4} y={856} r={90} color="#FFE9B8" o={0.4} />
          </g>
        ))}
      </g>
    ),
    fg: (
      <g>
        {[-120, 40, 200, 1720, 1880, 2040].map((x, i) => <ellipse key={i} cx={x} cy={1100} rx={110} ry={70} fill="#10142A" />)}
      </g>
    ),
  };
};

/** A night highway with billboards in perspective. */
const highway = (f: number, id: string): Planes & { floor: number } => {
  const floor = 900;
  return {
    bg: R.night,
    floor,
    far: (
      <g>
        {nightSky(f, id, 0)}
        {ranges(id, 800, "#171C3A", "#1C2246", 17)}
      </g>
    ),
    back: (
      <g>
        {Array.from({ length: 34 }, (_, i) => {
          const x = -900 + i * 120, h = 60 + 120 * rand(i, 71);
          return <rect key={i} x={x} y={floor - 60 - h} width={100} height={h + 80} fill="#141832" />;
        })}
      </g>
    ),
    mid: (
      <g>
        <rect x={-1200} y={floor} width={4400} height={800} fill="#1C2038" />
        <rect x={-1200} y={floor + 40} width={4400} height={180} fill="#2A2E44" />
        {Array.from({ length: 40 }, (_, i) => <rect key={i} x={-1200 + i * 120 - ((f * 2) % 120)} y={floor + 126} width={60} height={8} rx={4} fill={R.gold} opacity={0.6} />)}
        <rect x={-1200} y={floor + 36} width={4400} height={6} fill="#9AA3B5" opacity={0.5} />
      </g>
    ),
    fg: (
      <g>
        <rect x={-1200} y={1040} width={4400} height={30} fill="#3A3F52" />
        {Array.from({ length: 30 }, (_, i) => <rect key={i} x={-1200 + i * 160} y={1010} width={12} height={60} fill="#3A3F52" />)}
      </g>
    ),
  };
};

/** A billboard on legs: red face, two plain lines. Origin = bottom of the legs. */
const Billboard: React.FC<{ on: number; s?: number; f: number; id: string }> = ({ on, s = 1, f, id }) => (
  <g transform={`scale(${s})`}>
    <rect x={-150} y={-260} width={18} height={260} fill="#3A3F52" />
    <rect x={132} y={-260} width={18} height={260} fill="#3A3F52" />
    <rect x={-60} y={-200} width={120} height={10} fill="#3A3F52" />
    <rect x={-300} y={-500} width={600} height={250} rx={8} fill="#2A2E3C" />
    <rect x={-288} y={-488} width={576} height={226} rx={4} fill={shade(R.red, -0.5 + 0.5 * on)} />
    <g opacity={0.25 + 0.75 * on}>
      <FitWord x={0} y={-400} text="subscribe to" w={460} size={58} color="#FFFFFF" weight={700} />
      <FitWord x={0} y={-310} text="pewdiepie" w={500} size={92} color="#FFFFFF" weight={800} />
    </g>
    {[-200, 0, 200].map((x) => (
      <g key={x}>
        <path d={`M${x - 20},-250 L${x + 20},-250 L${x + 8},-236 L${x - 8},-236 Z`} fill="#5A6078" />
        <path d={`M${x},-240 L${x - 90},-480 L${x + 90},-480 Z`} fill="#FFF4DC" opacity={0.035 * on} />
      </g>
    ))}
    <Bloom id={`${id}-bb`} x={0} y={-375} r={520} color={R.red} o={0.35 * on} ry={260} />
    {on > 0 && on < 1 && <rect x={-288} y={-488} width={576} height={226} fill="#FFFFFF" opacity={0.25 * Math.abs(Math.sin(f * 1.3))} />}
  </g>
);

/** A small car in side view with headlights. Origin = road contact, facing +x. */
const Car: React.FC<{ color: string; s?: number }> = ({ color, s = 1 }) => (
  <g transform={`scale(${s})`}>
    <path d="M-120,-30 L-110,-70 L-60,-74 L-30,-110 L60,-110 L100,-72 L130,-64 L134,-30 Z" fill={color} />
    <path d="M-20,-100 L50,-100 L80,-72 L-40,-72 Z" fill="#9FC2E0" opacity={0.6} />
    {[-70, 80].map((x) => <g key={x}><circle cx={x} cy={-24} r={24} fill="#1E1F26" /><circle cx={x} cy={-24} r={10} fill="#8A8FA8" /></g>)}
    <path d="M134,-56 L520,-100 L520,0 L134,-40 Z" fill="#FFF4DC" opacity={0.14} />
    <circle cx={130} cy={-52} r={8} fill="#FFF4DC" />
    <rect x={-124} y={-60} width={10} height={14} rx={3} fill="#E2574C" />
  </g>
);

/** Two pennants on sticks, one red and one blue, crossed (no text). Centred. */
const Pennants: React.FC<{ f: number }> = ({ f }) => (
  <g>
    {[[-1, R.red], [1, R.blue]].map(([d, c]) => {
      const dd = d as number;
      return (
        <g key={dd} transform={`rotate(${dd * 22})`}>
          <rect x={-7} y={-300} width={14} height={520} rx={6} fill="#8A6A4E" />
          <path d={`M7,-290 L307,${-230 + 4 * Math.sin(f / 12 + dd)} L7,-170 Z`} fill={c as string} transform={dd < 0 ? "scale(-1,1)" : undefined} />
          <circle cx={0} cy={-300} r={14} fill="#E9E2D0" />
        </g>
      );
    })}
    <circle cx={0} cy={60} r={18} fill="#C7353A" />
    <circle cx={-4} cy={56} r={6} fill="#FFFFFF" opacity={0.6} />
  </g>
);

/** A walking pack on the back. Drawn behind a character facing +x. */
const Pack: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <rect x={-60} y={-90} width={90} height={150} rx={26} fill="#C96A3B" />
    <rect x={-60} y={-90} width={90} height={40} rx={20} fill="#A9552C" />
    <rect x={-52} y={10} width={74} height={40} rx={12} fill="#A9552C" />
    <rect x={-78} y={-110} width={110} height={30} rx={15} fill="#6E7FA8" />
  </g>
);

/** A tall pole with a plain red banner, held upright (rightProp: origin = palm). */
const bannerPole = (f: number) => (
  <g transform="translate(0,20)">
    <rect x={-7} y={-520} width={14} height={600} rx={6} fill="#8A6A4E" />
    <path d={`M7,-510 Q120,${-530 + 18 * Math.sin(f / 5)} 240,${-500 + 12 * Math.sin(f / 5)} L240,${-340 + 12 * Math.sin(f / 5 + 1)} Q120,${-370 + 18 * Math.sin(f / 5 + 1)} 7,-350 Z`} fill={R.red} />
    <path d={`M7,-510 Q120,${-530 + 18 * Math.sin(f / 5)} 240,${-500 + 12 * Math.sin(f / 5)} L240,${-470 + 12 * Math.sin(f / 5)} Q120,${-500 + 18 * Math.sin(f / 5)} 7,-480 Z`} fill="#FFFFFF" opacity={0.18} />
  </g>
);

/** A crown held in the hand (rightProp: origin = palm). */
const heldCrown = (f: number) => <g transform="translate(0,-60)"><Crown s={0.55} color={R.gold} glint={Math.max(0, Math.sin(f / 18)) ** 6} /></g>;

// ------------------------------------------------------------------ beats
export const CH08: Beats = {
  // MID-ROLL: a warm desk by day; the laptop shows a generic bell; a finger taps it and it rings
  s74: (lf, { dur }) => {
    const k = drift(dur, [960, 560, 1.0], [960, 520, 1.14]);
    const tap = 150;
    const press = lf > tap - 8 && lf < tap + 8 ? 1 - Math.abs(lf - tap) / 8 : 0;
    const rung = clamp((lf - tap) / 10);
    const reach = E.inOutCubic(clamp((lf - 70) / 70)) - E.inOutCubic(clamp((lf - tap - 30) / 60)) * 0.6;
    return (
      <Shot
        f={lf}
        k={k}
        id="mr74"
        bg={MR.cream}
        far={
          <g>
            <rect x={-900} y={-600} width={3800} height={2400} fill={MR.sand} />
            <Bloom id="mr74-sun" x={1500} y={260} r={900} color="#FFF4DC" o={0.7} />
            <g transform="translate(1260,80)">
              <rect x={0} y={0} width={520} height={420} rx={10} fill="#FFFFFF" />
              <rect x={14} y={14} width={240} height={392} fill="#BFE0F2" />
              <rect x={266} y={14} width={240} height={392} fill="#BFE0F2" />
              <path d="M14,300 Q140,250 254,290 L254,406 L14,406 Z" fill="#9CC79A" />
              <path d="M266,290 Q380,240 506,280 L506,406 L266,406 Z" fill="#9CC79A" />
            </g>
            <path d="M1300,500 L1820,500 L2100,1100 L1500,1100 Z" fill="#FFF4DC" opacity={0.25} />
            <g transform="translate(140,160)">
              <rect x={0} y={0} width={300} height={220} rx={8} fill={MR.leather} />
              <rect x={16} y={16} width={268} height={188} rx={4} fill={MR.cream} />
              <circle cx={150} cy={110} r={60} fill={MR.blue} opacity={0.3} />
            </g>
          </g>
        }
        back={
          <g>
            <rect x={-900} y={560} width={3800} height={30} fill={shade(MR.leather, -0.2)} />
            <rect x={-900} y={590} width={3800} height={1200} fill={MR.leather} />
            <rect x={-900} y={590} width={3800} height={18} fill="#FFFFFF" opacity={0.12} />
            <g transform="translate(260,590)">
              <rect x={-60} y={-150} width={120} height={150} rx={20} fill={MR.cream} />
              <path d="M-40,-150 Q0,-260 40,-150 Z" fill="#7BA05B" />
              <path d="M-10,-150 Q-60,-230 -80,-190 Q-40,-170 -10,-150 Z" fill="#6E9450" />
            </g>
            <g transform="translate(1620,590)">
              <rect x={-90} y={-24} width={180} height={24} rx={4} fill="#C0504D" />
              <rect x={-80} y={-48} width={160} height={24} rx={4} fill="#2F80ED" />
              <rect x={-86} y={-70} width={172} height={22} rx={4} fill="#E7CFA0" />
            </g>
          </g>
        }
        mid={
          <g transform="translate(960,860)">
            <Laptop id="mr74-lap" w={900} h={560} glow={0.4} screen="#F6EEDC" body="#8C8F99">
              <rect x={-420} y={-540} width={840} height={60} fill="#E7CFA0" />
              {[0, 1, 2].map((i) => <rect key={i} x={-380 + i * 90} y={-520} width={60} height={20} rx={10} fill="#FFFFFF" opacity={0.7} />)}
              <g transform="translate(0,-260)">
                <circle r={140 + 30 * rung * Math.abs(Math.sin(lf / 9))} fill={MR.blue} opacity={0.12 + 0.12 * rung} />
                <g transform={`scale(${1 - 0.1 * press})`}>
                  <BellButton s={1.5} ring={rung} f={lf} color={rung > 0 ? MR.red : MR.blue} />
                </g>
              </g>
            </Laptop>
          </g>
        }
        air={<Motes2 f={lf} n={18} o={0.25} color="#FFF4DC" />}
      >
        <InsertHand x={1060 + 520 * (1 - reach)} y={680 + 420 * (1 - reach) - 10 * press} rot={-35} shape="point" sleeve={MR.blue} cuff="#F4F1EA" skin={P.skinWarm} s={0.9} />
      </Shot>
    );
  },

  // the summit at dawn: one peak, a crown on a plinth at the very top
  s75: (lf, { dur }) => {
    const S = summitWide(lf, "sm75", { dawn: 0.5 });
    const k = drift(dur, [960, 640, 0.92], [960, 480, 1.0]);
    return <Shot f={lf} k={k} id="sm75" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg} air={<Motes2 f={lf} n={24} o={0.3} color="#FFFFFF" />} />;
  },

  // the crown glints on its cushion
  "s75.where": (lf, { dur, T }) => {
    const k = drift(dur, [960, 520, 1.0], [960, 500, 1.1]);
    const tK = T.find(75, "king") - 6;
    const gl = clamp(1 - Math.abs(lf - tK - 10) / 24);
    return (
      <Shot
        f={lf}
        k={k}
        id="cr75"
        bg={R.night}
        far={<g>{nightSky(lf, "cr75", 0.5)}{ranges("cr75", 900, "#1A2042", "#20284E", 5)}</g>}
        back={
          <g>
            <Bloom id="cr75-b" x={960} y={480} r={700} color={R.gold} o={0.35 + 0.25 * gl} />
            {Array.from({ length: 8 }, (_, i) => (
              <path key={i} d={`M960,470 L${960 + Math.cos((i / 8) * Math.PI * 2 + lf / 200) * 1400},${470 + Math.sin((i / 8) * Math.PI * 2 + lf / 200) * 1400}`} stroke={R.gold} strokeWidth={60} opacity={0.04 + 0.04 * gl} />
            ))}
          </g>
        }
        mid={
          <g>
            <path d="M600,1200 L700,720 L1220,720 L1320,1200 Z" fill="#4A4F6A" />
            <rect x={660} y={690} width={600} height={50} rx={10} fill="#5E6480" />
            <rect x={660} y={690} width={600} height={12} rx={6} fill="#FFFFFF" opacity={0.15} />
            <ellipse cx={960} cy={680} rx={250} ry={50} fill={R.red} />
            <ellipse cx={960} cy={664} rx={230} ry={40} fill={shade(R.red, 0.15)} />
            {[-230, 230].map((x) => <circle key={x} cx={960 + x} cy={690} r={16} fill={R.gold} />)}
            <g transform="translate(960,540)"><Crown s={2.2} color={R.gold} glint={gl} /></g>
          </g>
        }
        air={<Motes2 f={lf} n={30} o={0.45} color={R.gold} />}
      />
    );
  },

  // a calendar "2018"; a red pennant and a blue pennant crossed beside it
  s76: (lf, { dur }) => {
    const S = tableTop(lf, "tt76", { wood: "#5A4636", light: "#F7D9A8" });
    const k = drift(dur, [960, 540, 1.02], [960, 540, 1.1]);
    const land = E.outBack(clamp((lf - 4) / 20));
    const pin = E.outBack(clamp((lf - 50) / 24));
    return (
      <Shot f={lf} k={k} id="tt76" bg={S.bg} far={S.far} back={S.back}>
        <g transform={`translate(640,${230 - (1 - land) * 120}) rotate(-4) scale(1.5)`} opacity={clamp(land * 3)}>
          <Calendar lines={["2018"]} />
        </g>
        <g transform={`translate(1330,${560 - (1 - pin) * 80}) scale(1.05)`} opacity={clamp(pin * 3)}>
          <Pennants f={lf} />
        </g>
      </Shot>
    );
  },

  // the creator from Sweden on one side of the summit, arms crossed, grinning
  "s76.swedish": (lf, { dur, T }) => {
    const S = ledge(lf, "lg76", { dawn: 0.3, peakX: 1500 });
    const k = drift(dur, [880, 640, 1.18], [880, 620, 1.28]);
    const tP = T.find(76, "PewDiePie") - 4;
    const sc = 1.45;
    const hd = pillHead(PEWDS, 760, S.floor + 40, sc);
    return (
      <Shot f={lf} k={k} id="lg76" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg} air={<Motes2 f={lf} n={20} o={0.3} color="#FFFFFF" />}>
        <PoleFlag id="se" x={420} y={S.floor + 30} pole={300} w={150} h={96} f={lf} />
        <g transform={`translate(1110,${S.floor + 34})`}>
          <rect x={-8} y={-190} width={16} height={190} fill="#6E4E3A" />
          <path d="M-120,-200 L110,-200 L140,-160 L110,-120 L-120,-120 Z" fill="#A87650" />
          <path d="M-120,-200 L110,-200 L124,-180 L-120,-180 Z" fill="#FFFFFF" opacity={0.15} />
          <FitWord x={-6} y={-145} text="sweden" w={200} size={46} color="#FFF8EC" weight={700} />
        </g>
        <PillCharacter d={PEWDS} f={lf} x={760} y={S.floor + 40} scale={sc} facing={1}
          act={{ seed: 761, expr: [[0, "happy"], [50, "scheming"], [90, "joy"]], gest: [[0, "rest"], [20, "fold"]], look: [[0, 0.4, -0.1], [70, -0.2, 0]], turn: [[0, 0.25]] }} />
        <Callout f={lf} at={tP} text="pewdiepie" x={hd.wx} y={hd.wy} r={hd.r} side={-1} tone="light" z={zAt(k, tP)} />
      </Shot>
    );
  },

  // the music label's headquarters on the other side: a tower, a word sign, a plaque, a flag
  "s76.indian": (lf, { dur }) => {
    const S = tower(lf, "tw76");
    const k = drift(dur, [1040, 520, 0.82], [1040, 440, 0.86]);
    return <Shot f={lf} k={k} id="tw76" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg} air={<Motes2 f={lf} n={16} o={0.25} color="#BFB2F2" />} />;
  },

  // both sides climb toward the crown on ropes
  "s76.for": (lf, { dur }) => {
    const S = summitWide(lf, "sm76", { dawn: 0.3, ropes: true });
    const k = drift(dur, [960, 560, 1.45], [960, 620, 1.12]);
    const qp = (t: number, a: number[], b: number[], c: number[]) => [(1 - t) ** 2 * a[0] + 2 * (1 - t) * t * b[0] + t * t * c[0], (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * b[1] + t * t * c[1]];
    const up = lf / dur;
    const L = qp(0.55 - 0.08 * up, [960, 280], [700, 600], [260, 1160]);
    return (
      <Shot f={lf} k={k} id="sm76" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg} air={<Motes2 f={lf} n={20} o={0.3} color="#FFFFFF" />}>
        <PillCharacter d={PEWDS} f={lf} x={L[0]} y={L[1] + 30} scale={0.42} facing={1}
          act={{ seed: 762, expr: [[0, "earnest"]], gest: [[0, "raise"], [40, "hold"], [80, "raise"], [120, "hold"]], look: [[0, 0.5, -0.8]] }} />
        {[0, 1, 2].map((i) => {
          const p = qp(0.5 + i * 0.1 - 0.08 * up, [960, 280], [1240, 620], [1680, 1160]);
          return <g key={i} transform={`translate(${p[0]},${p[1] + 34})`}><Citizen s={0.5} color={TS} skin={[P.skinTan[1], P.skinBrown[1], P.skinWarm[1]][i]} f={lf} seed={i + 4} look={-0.6} /></g>;
        })}
      </Shot>
    );
  },

  // the creator sprints in with a red banner on a pole
  s77: (lf, { dur }) => {
    const S = ledge(lf, "lg77", { dawn: 0.3, peakX: 1600 });
    const k = drift(dur, [960, 600, 1.12], [1000, 600, 1.22]);
    const w = stroll(lf, 0, 70, -300, 900, 200);
    return (
      <Shot f={lf} k={k} id="lg77" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg} air={<Motes2 f={lf} n={20} o={0.3} color="#FFFFFF" />}>
        <PillCharacter d={J4} f={lf} x={w.x} y={S.floor + 70} scale={1.6} facing={1} walk={w.walk} rightProp={bannerPole(lf)}
          act={{ seed: 771, expr: [[0, "earnest"], [76, "angry"], [100, "proud"]], gest: [[0, "hold"]], look: [[0, 0.8, -0.2]], turn: [[0, 0.3]] }} />
        {lf < 80 && Array.from({ length: 6 }, (_, i) => (
          <ellipse key={i} cx={w.x - 120 - i * 50} cy={S.floor + 60 - 10 * rand(i, 3)} rx={30 - i * 3} ry={14 - i} fill={R.paper} opacity={0.4 * (1 - i / 6) * clamp((80 - lf) / 20)} />
        ))}
      </Shot>
    );
  },

  // a night highway: three billboards light up one by one; cars pass
  s78: (lf, { dur, T }) => {
    const S = highway(lf, "hw78");
    const k = drift(dur, [760, 520, 1.0], [1160, 520, 1.0]);
    const tB = T.find(78, "billboards") - 10;
    return (
      <Shot f={lf} k={k} id="hw78" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg}>
        <circle cx={1500} cy={150} r={60} fill="#F4EEDC" opacity={0.9} /><Bloom id="hw78-m" x={1500} y={150} r={260} color="#F4EEDC" o={0.3} />
        {[[380, 1.0], [1080, 1.12], [1780, 1.0]].map(([x, s], i) => {
          const on = clamp((lf - tB - i * 40) / 14);
          return <g key={i} transform={`translate(${x},${S.floor + 10})`}><Billboard on={on} s={s} f={lf} id={`hw78-${i}`} /></g>;
        })}
        {[0, 1, 2, 3].map((i) => {
          const x = -400 + ((lf * (9 + i * 2) + i * 700) % 3000);
          return <g key={i} transform={`translate(${x},${S.floor + 100 + (i % 2) * 70})`}><Car color={["#E2574C", "#9AA3B5", "#F2C14E", "#4F7CAC"][i]} s={0.8 + (i % 2) * 0.15} /></g>;
        })}
      </Shot>
    );
  },

  // the label's counter rolls to 100,000,000; a calendar "april 2019"
  s79: (lf, { dur, T }) => {
    const S = counterStage(lf, "cs79", { top: "#120E26", bottom: "#3A2C6A", cards: ["#2E2458", "#261E4A", "#1E183C"], floor: "#140F2A", spot: "#CFC2FF", lights: R.gold });
    const k = drift(dur, [960, 520, 1.0], [960, 500, 1.06]);
    const t1 = T.find(79, "2019") - 4;
    const v = Math.round(roll(lf, 6, t1, 98000000, 100000000));
    const settle = clamp((lf - t1) / 24);
    return (
      <Shot f={lf} k={k} id="cs79" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg} air={<Motes2 f={lf} n={20} o={0.3} color="#CFC2FF" />}>
        <CounterOnPlinth x={800} y={420} s={0.95} value={v} digits={9} id="od79" glow={settle} housing="#3A2C6A" />
        <g transform={`translate(1560,${300 + (1 - E.outBack(clamp((lf - 20) / 20))) * -400}) rotate(5) scale(0.95)`}>
          <Calendar lines={["april", "2019"]} />
        </g>
      </Shot>
    );
  },

  // the tower raises the crown on its roof
  "s79.becoming": (lf, { dur }) => {
    const up = E.inOutCubic(clamp((lf - 30) / 120));
    const S = tower(lf, "tw79", { crownUp: up });
    const k = drift(dur, [960, 600, 0.86], [960, 120, 0.88]);
    return <Shot f={lf} k={k} id="tw79" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg} air={<Motes2 f={lf} n={24} o={0.3} color={R.gold} />} />;
  },

  // the crown behind glass in the tower lobby; tear-off pages fly as years pass
  s80: (lf, { dur }) => {
    const k = drift(dur, [960, 540, 1.0], [960, 520, 1.12]);
    const per = 40;
    const n = Math.floor(lf / per);
    return (
      <Shot
        f={lf}
        k={k}
        id="lb80"
        bg="#1A1636"
        far={
          <g>
            <rect x={-900} y={-600} width={3800} height={2400} fill="#221C44" />
            {Array.from({ length: 16 }, (_, i) => <rect key={i} x={-600 + i * 220} y={-400} width={20} height={1400} fill="#2C2456" />)}
            <Bloom id="lb80-b" x={960} y={420} r={800} color={TS} o={0.35} />
          </g>
        }
        back={
          <g>
            <rect x={-900} y={860} width={3800} height={800} fill="#2A2350" />
            <rect x={-900} y={860} width={3800} height={8} fill="#4A3F80" />
            {Array.from({ length: 14 }, (_, i) => <rect key={i} x={-700 + i * 260} y={880} width={240} height={400} fill="#FFFFFF" opacity={0.03} />)}
            <g transform="translate(320,170)">
              <Calendar lines={[""]} under={[""]} flip={E.inCubic(clamp(((lf % per) - per * 0.4) / (per * 0.6)))} head={TS} />
            </g>
            {Array.from({ length: Math.min(n, 6) }, (_, i) => {
              const age = lf - (n - i) * per;
              const x = 330 + age * 9, y = 340 + age * 2 + age * age * 0.05;
              return <rect key={i} x={x - 70} y={y - 80} width={140} height={160} rx={10} fill="#F7F1E3" opacity={clamp((44 - age) / 14)} transform={`rotate(${age * 3},${x},${y})`} />;
            })}
          </g>
        }
        mid={
          <g transform="translate(1100,860)">
            <rect x={-200} y={-360} width={400} height={360} fill="#3A3F52" />
            <rect x={-200} y={-360} width={60} height={360} fill="#FFFFFF" opacity={0.06} />
            <g transform="translate(0,-360)">
              <GlassCase w={300} h={300} o={1}>
                <Bloom id="lb80-cg" x={0} y={-140} r={220} color={R.gold} o={0.5} />
                <g transform="translate(0,-130)"><Crown s={0.9} color={R.gold} glint={Math.max(0, Math.sin(lf / 30)) ** 8} /></g>
              </GlassCase>
            </g>
          </g>
        }
        air={<Motes2 f={lf} n={16} o={0.25} color="#CFC2FF" />}
      />
    );
  },

  // the creator keeps climbing, pack on his back, eyes up
  s81: (lf, { dur }) => {
    const S = ledge(lf, "lg81", { dawn: 0.45, slope: 0.22, peakX: 1500 });
    const k = drift(dur, [900, 520, 1.0], [1040, 470, 1.04]);
    const w = stroll(lf, 0, dur, 380, 1280, 110);
    const y = S.yAt(w.x) + 40;
    const sc = 1.15;
    return (
      <Shot f={lf} k={k} id="lg81" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg} air={<Motes2 f={lf} n={20} o={0.3} color="#FFFFFF" />}>
        <g transform={`translate(${w.x - 40 * sc},${y - 250 * sc})`}><Pack s={sc} /></g>
        <PillCharacter d={J5} f={lf} x={w.x} y={y} scale={sc} facing={1} walk={w.walk}
          act={{ seed: 811, expr: [[0, "earnest"], [80, "proud"]], gest: [[0, "rest"]], look: [[0, 0.6, -0.6]], turn: [[0, 0.3]] }} />
      </Shot>
    );
  },

  "s82": (lf, { dur }) => calendarInsert(lf, dur, "ci82", ["november", "2022"], "#5A4636"),

  // he passes the creator from Sweden on the slope; they bump fists
  "s82.passed": (lf, { dur }) => {
    const S = ledge(lf, "lg82", { dawn: 0.55, slope: 0.12, peakX: 1550 });
    const k = drift(dur, [1000, 540, 1.0], [1150, 520, 1.06]);
    const a = stroll(lf, 0, 80, 360, 1010, 120);
    const b = stroll(lf, 130, dur, 1010, 1640, 120);
    const jx = lf < 130 ? a.x : b.x;
    const walk = lf < 130 ? a.walk : b.walk;
    const sc = 1.2;
    return (
      <Shot f={lf} k={k} id="lg82" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg} air={<Motes2 f={lf} n={20} o={0.3} color="#FFFFFF" />}>
        <g transform={`translate(${jx - 40 * sc},${S.yAt(jx) + 60 - 250 * sc})`}><Pack s={sc} /></g>
        <PillCharacter d={J5} f={lf} x={jx} y={S.yAt(jx) + 60} scale={sc} facing={1} walk={walk}
          act={{ seed: 822, expr: [[0, "earnest"], [86, "joy"], [140, "happy"]], gest: [[0, "rest"], [80, "handshake"], [128, "rest"]], look: [[0, 0.7, 0], [160, 0.6, -0.5]] }} />
        <g transform={`translate(1270,${S.yAt(1270) + 120})`}>
          <path d="M-170,30 L-140,-70 L120,-90 L180,0 L160,30 Z" fill="#4A5180" />
          <path d="M-140,-70 L120,-90 L140,-70 L-120,-56 Z" fill={R.paper} opacity={0.55} />
        </g>
        <PillCharacter d={PEWDS} f={lf} x={1270} y={S.yAt(1270) + 150} scale={1.1} sit={1} facing={lf < 150 ? -1 : 1}
          act={{ seed: 821, expr: [[0, "happy"], [100, "joy"], [160, "proud"]], gest: [[0, "rest"], [80, "handshake"], [130, "rest"], [170, "wave"]], look: [[0, -0.6, -0.4], [150, 0.6, -0.5]] }} />
      </Shot>
    );
  },

  "s83": (lf, { dur }) => calendarInsert(lf, dur, "ci83", ["june 1,", "2024"], "#5A4636"),

  // his blue flag rises above the label's tower
  "s83.mrbeast": (lf, { dur }) => {
    const S = tower(lf, "tw83", { crownUp: 1, flagUp: E.inOutCubic(clamp((lf - 6) / 80)), dawn: 0.2 });
    const k = drift(dur, [1040, 380, 0.84], [1060, 40, 0.84]);
    return <Shot f={lf} k={k} id="tw83" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg} air={<Motes2 f={lf} n={16} o={0.25} color="#BFB2F2" />} />;
  },

  // at the top of the peak he lifts the crown, awed
  "s83.claim": (lf, { dur, T }) => {
    const S = ledge(lf, "lg83", { dawn: 0.8, peakX: 2600, crown: false });
    const k = drift(dur, [960, 560, 1.12], [960, 520, 1.24]);
    const tT = T.find(83, "top") - 20;
    const lift = lf > tT;
    return (
      <Shot f={lf} k={k} id="lg83" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg} air={<Motes2 f={lf} n={30} o={0.4} color={R.gold} />}>
        <Bloom id="lg83-g" x={1040} y={380} r={600} color={R.gold} o={lift ? 0.45 : 0.2} />
        <g transform={`translate(1110,${S.floor + 40})`}>
          <rect x={-70} y={-150} width={140} height={150} rx={8} fill="#5A5F7A" />
          <rect x={-84} y={-160} width={168} height={20} rx={8} fill="#7A809C" />
          {!lift && <g transform="translate(0,-210)"><Crown s={0.55} color={R.gold} glint={Math.max(0, Math.sin(lf / 18)) ** 6} /></g>}
        </g>
        <PillCharacter d={J5} f={lf} x={900} y={S.floor + 50} scale={1.45} facing={1} rightProp={lift ? heldCrown(lf) : undefined}
          act={{ seed: 831, expr: [[0, "curious"], [tT - 10, "shocked"], [tT + 40, "joy"]], gest: [[0, "rest"], [tT - 16, "point"], [tT, "raise"]], look: [[0, 0.7, 0.1], [tT, 0.4, -0.9]], turn: [[0, 0.35]], hop: [tT + 50] }} />
      </Shot>
    );
  },

  // a phone post: "we have finally avenged pewdiepie"; a thumb taps send
  s84: (lf, { dur }) => {
    const S = tableTop(lf, "tt84", { wood: "#3B2F2A", light: "#F7D9A8" });
    const k = drift(dur, [960, 540, 0.96], [960, 540, 1.02]);
    const l1 = "we have finally", l2 = "avenged pewdiepie";
    const n = Math.floor(clamp((lf - 20) / 130) * (l1.length + l2.length));
    const s1 = l1.slice(0, Math.min(n, l1.length)), s2 = l2.slice(0, Math.max(0, n - l1.length));
    const tap = 180;
    const press = clamp(1 - Math.abs(lf - tap) / 8);
    const sent = clamp((lf - tap) / 16);
    const reach = E.inOutCubic(clamp((lf - 120) / 50)) - 0.5 * E.inOutCubic(clamp((lf - tap - 16) / 40));
    return (
      <Shot f={lf} k={k} id="tt84" bg={S.bg} far={S.far} back={S.back}>
        <g transform="translate(960,560)">
          <Phone id="tt84-ph" w={540} h={940}>
            <rect x={-260} y={-470} width={520} height={110} fill="#E8ECF4" />
            <g transform="translate(-170,-260)"><Avatar r={46} bg="#2F80ED" fg="#BFD8FA" /></g>
            <rect x={-100} y={-290} width={200} height={22} rx={11} fill="#9AA3B5" />
            <rect x={-100} y={-252} width={120} height={16} rx={8} fill="#C9CED8" />
            <g transform={`translate(0,${-30 * sent})`}>
              <rect x={-220} y={-190} width={440} height={240} rx={20} fill={sent > 0 ? "#FFFFFF" : "#F4F5F8"} stroke="#D5DAE3" strokeWidth={3} />
              <FitWord x={-190} y={-110} text={s1} w={400} size={38} anchor="start" color={P.ink} weight={700} />
              <FitWord x={-190} y={-40} text={s2} w={400} size={38} anchor="start" color={P.ink} weight={700} />
              {sent > 0 && [0, 1, 2].map((i) => <rect key={i} x={-190 + i * 140} y={10} width={40} height={20} rx={6} fill="#C9CED8" />)}
              {sent > 0 && <path d={`M${170},-2 c-10,-14 -32,-6 -26,10 l26,22 l26,-22 c6,-16 -16,-24 -26,-10 Z`} fill="#E2574C" transform={`scale(${1 + 0.4 * Math.sin(clamp((lf - tap - 20) / 20) * Math.PI)})`} transform-origin="170 10" opacity={clamp((lf - tap - 16) / 8)} />}
            </g>
            <g transform={`translate(160,${340}) scale(${1 - 0.12 * press})`}>
              <circle r={60} fill="#2F80ED" />
              <path d="M-26,4 L28,-22 L12,30 L2,8 Z" fill="#FFFFFF" />
            </g>
          </Phone>
        </g>
        <InsertHand x={1200 + 520 * (1 - reach)} y={1010 + 320 * (1 - reach) - 8 * press} rot={-35} shape="point" sleeve="#2F80ED" cuff="#F4F1EA" skin={P.skinWarm} s={0.9} />
      </Shot>
    );
  },

  // he sets the crown down on a rock and strides on toward a taller peak
  s85: (lf, { dur }) => {
    const S = ledge(lf, "lg85", { dawn: 0.9, slope: 0.1, peakX: 1700, tall: true, crown: false });
    const k = drift(dur, [860, 540, 1.02], [1080, 530, 1.04]);
    const w = stroll(lf, 10, dur, 760, 1320, 120);
    return (
      <Shot f={lf} k={k} id="lg85" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg} air={<Motes2 f={lf} n={20} o={0.3} color="#FFFFFF" />}>
        <g transform={`translate(480,${S.yAt(480) + 40})`}>
          <path d="M-110,0 L-80,-90 L40,-110 L110,-40 L100,0 Z" fill="#4A5180" />
          <path d="M-80,-90 L40,-110 L60,-90 L-60,-76 Z" fill={R.paper} opacity={0.6} />
          <g transform="translate(-10,-150)"><Bloom id="lg85-c" x={0} y={0} r={140} color={R.gold} o={0.4} /><Crown s={0.45} color={R.gold} glint={Math.max(0, Math.sin(lf / 20)) ** 6} /></g>
        </g>
        <g transform={`translate(${w.x - 40 * 1.1},${S.yAt(w.x) + 50 - 250 * 1.1})`}><Pack s={1.1} /></g>
        <PillCharacter d={J5} f={lf} x={w.x} y={S.yAt(w.x) + 50} scale={1.1} facing={1} walk={w.walk}
          act={{ seed: 851, expr: [[0, "proud"]], gest: [[0, "rest"]], look: [[0, 0.7, -0.7]], turn: [[0, 0.3]] }} />
      </Shot>
    );
  },

  "s86": (lf, { dur }) => calendarInsert(lf, dur, "ci86", ["june 12,", "2026"], "#5A4636"),

  // the giant counter rolls to 500,000,000; confetti; the crew cheers
  "s86.became": (lf, { dur, T }) => {
    const S = warehouse(lf, "wh86", { warm: 1 });
    const k = drift(dur, [960, 560, 0.96], [960, 470, 1.0]);
    const t1 = T.find(86, "500") - 4;
    const v = Math.round(roll(lf, Math.max(0, t1 - 90), t1, 499990000, 500000000));
    const settle = clamp((lf - t1) / 24);
    const xs = [220, 400, 580, 1340, 1520, 1700];
    return (
      <Shot f={lf} k={k} id="wh86" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg} air={<Motes2 f={lf} n={24} o={0.3} color={R.gold} />}>
        <Bloom id="wh86-b" x={960} y={400} r={900} color={R.gold} o={0.15 + 0.3 * settle} />
        <CounterOnPlinth x={960} y={330} s={1.15} value={v} digits={9} id="od86" glow={settle} />
        {xs.map((x, i) => (
          <PillCharacter key={i} d={CREW(i)} f={lf} x={x} y={S.floor + 60 + (i % 2) * 30} scale={0.9} facing={x < 960 ? 1 : -1}
            act={{ seed: 860 + i, expr: [[0, "curious"], [t1, "joy"]], gest: [[0, "rest"], [t1 + 2 + i * 3, "cheer"]], look: [[0, x < 960 ? 0.6 : -0.6, -0.7]], hop: [t1 + 6 + i * 5] }} />
        ))}
        {lf >= t1 && <Confetti f={lf} t0={t1} n={160} seed={86} />}
      </Shot>
    );
  },

  // a livestream viewer badge "600,000+ watching"; chat rows scroll
  s87: (lf, { dur }) => {
    const S = screenInsert(lf, "si87", { screen: "#121826" });
    const k = drift(dur, [860, 470, 1.18], [760, 420, 1.32]);
    const pop = E.outBack(clamp((lf - 10) / 20));
    return (
      <Shot f={lf} k={k} id="si87" bg={S.bg} far={S.far} back={S.back} fg={S.fg}>
        <rect x={160} y={110} width={1160} height={720} rx={10} fill="#2A2E44" />
        <Bloom id="si87-st" x={740} y={420} r={500} color={R.gold} o={0.35} />
        <g transform="translate(740,330) scale(0.5)">
          <CounterOnPlinth x={0} y={0} s={1} value={500000000} digits={9} id="od87" glow={1} />
        </g>
        <Confetti f={lf + 200} t0={0} n={60} seed={87} x0={160} x1={1320} y0={110} y1={830} />
        <g transform={`translate(200,150) scale(${pop})`}>
          <rect x={0} y={0} width={520} height={84} rx={42} fill="#C7353A" />
          <circle cx={46} cy={42} r={14} fill="#FFFFFF" opacity={0.6 + 0.4 * Math.sin(lf / 8)} />
          <g transform="translate(100,42)"><EyeIcon s={0.5} /></g>
          <FitWord x={150} y={58} text="600,000+ watching" w={340} size={42} anchor="start" color="#FFFFFF" weight={700} />
        </g>
        <rect x={1340} y={110} width={420} height={720} rx={10} fill="#1A1E2E" />
        <g>
          {Array.from({ length: 14 }, (_, i) => {
            const y = 820 - ((lf * 2.2 + i * 60) % 840);
            if (y < 120 || y > 800) return null;
            return (
              <g key={i}>
                <circle cx={1380} cy={y} r={16} fill={["#2F80ED", "#E2574C", "#F2C14E", "#3FA34D", "#B98AE0"][i % 5]} />
                <rect x={1410} y={y - 8} width={80 + 200 * rand(i, 88)} height={16} rx={8} fill="#5A606C" />
              </g>
            );
          })}
        </g>
        <rect x={160} y={790} width={1160} height={10} fill="#C7353A" />
      </Shot>
    );
  },
};
