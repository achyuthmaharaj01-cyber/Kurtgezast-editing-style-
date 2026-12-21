// Chapter 7, defending the moat (sentences 61-73): copycats, the scale no solo creator could
// afford, Team Trees and Team Seas, Beast Philanthropy, the arena challenge, dubbing into many
// languages, multi-language audio tracks, and 80 percent of viewers outside the United States.
import React from "react";
import { E, clamp, rand, shade } from "../../lib/anim";
import { Beats } from "./beat";
import { Callout } from "../putin/callout";
import { PillCharacter, PillDesign, pillHead, stroll } from "../putin/rig";
import { Planes, stage } from "../putin/sets";
import { Bloom, Floor, Motes2, Sheet, Shot, VGrad, drift, zAt } from "../putin/shot";
import { Citizen, CITIZEN_COLORS, HAIRS, InsertHand } from "../putin/things";
import { PoleFlag } from "../putin/flags";
import { CounterOnPlinth } from "./ch01";
import { Thumb } from "./ch03";
import { CREW, J5, ROBER } from "./cast";
import { MB_PLACE, WGlobe } from "./geo";
import { gview } from "../putin/globe";
import { CH, P } from "./palette";
import { Calendar, CashStack, FitWord, Monitor, roll } from "./props";
import { counterStage, screenInsert, tableTop, warehouse } from "./sets";

const M = CH.moat;

// ------------------------------------------------------------------ helpers
export const calendarInsert = (lf: number, dur: number, id: string, lines: string[], wood = "#8A6A4E") => {
  const S = tableTop(lf, id, { wood, light: "#FFE9C2" });
  const k = drift(dur, [960, 540, 1.02], [960, 540, 1.1]);
  const land = E.outBack(clamp((lf - 4) / 20));
  return (
    <Shot f={lf} k={k} id={id} bg={S.bg} far={S.far} back={S.back}>
      <g transform={`translate(960,${250 - (1 - land) * 120}) rotate(${-3 + (1 - land) * 8}) scale(1.7)`} opacity={clamp(land * 3)}>
        <rect x={-140} y={16} width={300} height={340} rx={14} fill="#000" opacity={0.2} />
        <Calendar lines={lines} />
      </g>
    </Shot>
  );
};

/** A sapling, origin = ground; g 0..1 grows it. */
const Sapling: React.FC<{ g?: number; s?: number }> = ({ g = 1, s = 1 }) => (
  <g transform={`scale(${s})`}>
    <path d={`M0,0 L0,${-90 * g}`} stroke="#6E4E3A" strokeWidth={8} strokeLinecap="round" />
    <g transform={`translate(0,${-90 * g}) scale(${g})`}>
      <ellipse cx={-22} cy={-10} rx={26} ry={14} fill="#3FA34D" transform="rotate(-30,-22,-10)" />
      <ellipse cx={22} cy={-20} rx={26} ry={14} fill="#4FB85A" transform="rotate(30,22,-20)" />
      <ellipse cx={0} cy={-34} rx={16} ry={26} fill="#3FA34D" />
    </g>
  </g>
);

const shovel = <g transform="rotate(180) translate(0,-20)"><rect x={-6} y={-200} width={12} height={240} rx={5} fill="#8A6A4E" /><path d="M-30,40 L30,40 L24,100 Q0,124 -24,100 Z" fill="#9AA3B5" /></g>;

/** A plain stack of boxes (a food-bank box), origin = bottom centre. */
const FoodBox: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <rect x={-60} y={-80} width={120} height={80} rx={6} fill="#C9A27A" />
    <rect x={-60} y={-80} width={120} height={14} fill="#B08A62" />
    <rect x={-40} y={-108} width={14} height={34} rx={5} fill="#3FA34D" />
    <circle cx={6} cy={-92} r={16} fill="#E2574C" />
    <rect x={22} y={-104} width={26} height={30} rx={6} fill="#F2C14E" />
  </g>
);

const boxProp = <g transform="rotate(180) translate(0,-40)"><FoodBox s={0.8} /></g>;

/** A mic with a pop filter, origin = stand base. */
const StudioMic: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <rect x={-6} y={-400} width={12} height={400} fill="#3A3F52" />
    <path d="M0,-400 L-160,-520" stroke="#3A3F52" strokeWidth={12} />
    <g transform="translate(-170,-540)">
      <rect x={-44} y={-90} width={88} height={160} rx={44} fill="#6F7686" />
      {Array.from({ length: 6 }, (_, i) => <rect key={i} x={-40} y={-70 + i * 22} width={80} height={6} rx={3} fill="#5A606C" />)}
      <rect x={-40} y={60} width={80} height={30} rx={8} fill="#3A3F52" />
    </g>
    <g transform="translate(-300,-560)">
      <path d="M90,40 L30,20" stroke="#3A3F52" strokeWidth={6} />
      <ellipse rx={70} ry={86} fill="#22252E" opacity={0.75} />
      <ellipse rx={70} ry={86} fill="none" stroke="#3A3F52" strokeWidth={8} />
    </g>
  </g>
);

/** A dubbing booth: a window into a small room with an actor at a mic and a screen. */
const Booth: React.FC<{ f: number; x: number; d: PillDesign; seed: number; tint: string }> = ({ f, x, d, seed, tint }) => {
  const id = `booth-${seed}`;
  return (
    <g transform={`translate(${x},0)`}>
      <defs>
        <clipPath id={id}><rect x={-220} y={180} width={440} height={560} rx={14} /></clipPath>
      </defs>
      <rect x={-240} y={160} width={480} height={600} rx={20} fill="#2B2F3A" />
      <g clipPath={`url(#${id})`}>
        <rect x={-220} y={180} width={440} height={560} fill={tint} />
        {Array.from({ length: 6 }, (_, r) => Array.from({ length: 6 }, (_, c) => <path key={`${r}-${c}`} d={`M${-220 + c * 76},${180 + r * 96} l38,48 l-38,48 l-38,-48 Z`} fill="#000" opacity={0.08} />))}
        <g transform="translate(110,320)"><rect x={-90} y={-60} width={180} height={110} rx={8} fill="#121826" /><g transform="scale(0.5)"><Thumb seed={4} w={320} h={180} /></g></g>
        <PillCharacter d={{ ...d, headset: "on" }} f={f} x={-40} y={900} scale={1.15} facing={1} shadow={false}
          act={{ seed, expr: [[0, "earnest"], [60 + seed * 5, "joy"], [140, "happy"]], gest: [[0, "explain"], [50 + seed * 9, "explainHi"], [120, "fist"]], talk: [[0, 400]], look: [[0, 0.7, -0.2]], turn: [[0, 0.3]] }} />
        <g transform="translate(110,760)"><StudioMic s={0.5} /></g>
        <path d="M-220,180 L-60,180 L-220,500 Z" fill="#FFFFFF" opacity={0.08} />
      </g>
      <circle cx={170} cy={140} r={16} fill="#E2574C" opacity={0.6 + 0.4 * Math.sin(f / 8 + seed)} />
    </g>
  );
};

// ------------------------------------------------------------------ hillside, beach, food bank, arena
const hillside = (f: number, id: string, opt: { rows?: number } = {}): Planes & { floor: number } => {
  const floor = 880;
  const { rows = 0 } = opt;
  return {
    bg: "#BFE0EA",
    floor,
    far: (
      <g>
        <VGrad id={`${id}-sky`} y={-700} h={1600} top="#8FC3E6" bottom="#E6F2E0" />
        <Bloom id={`${id}-sun`} x={1500} y={220} r={600} color="#FFF4DC" o={0.5} />
        <path d="M-900,620 Q-300,440 300,600 T1500,560 T2900,600 L2900,1400 L-900,1400 Z" fill="#7FA88A" />
      </g>
    ),
    back: (
      <g>
        <path d="M-900,760 Q0,560 900,720 T2900,700 L2900,1400 L-900,1400 Z" fill="#5E9A5A" />
        {Array.from({ length: 6 }, (_, r) => Array.from({ length: 30 }, (_, c) => {
          const x = -700 + c * 120 + (r % 2) * 60;
          const y = 730 + r * 26 - 40 * Math.sin((x + 900) / 600);
          return <g key={`${r}-${c}`} transform={`translate(${x},${y})`} opacity={clamp(rows * 6 - r - c / 30)}><Sapling s={0.35} /></g>;
        }))}
      </g>
    ),
    mid: (
      <g>
        <path d={`M-900,${floor} Q600,${floor - 60} 1300,${floor} T2900,${floor - 20} L2900,1600 L-900,1600 Z`} fill="#6BA05A" />
        {Array.from({ length: 30 }, (_, i) => <path key={i} d={`M${-700 + i * 130},${floor + 40 + (i % 3) * 30} l6,-18 l6,18`} stroke="#4E8A44" strokeWidth={4} fill="none" />)}
      </g>
    ),
    fg: (
      <g>
        {[0, 1, 2, 3, 4].map((i) => <ellipse key={i} cx={-60 + i * 90} cy={1080} rx={80} ry={60} fill="#3E7A3A" />)}
        {[0, 1, 2, 3].map((i) => <ellipse key={i} cx={1760 + i * 90} cy={1090} rx={80} ry={60} fill="#3E7A3A" />)}
      </g>
    ),
  };
};

const beach = (f: number, id: string): Planes & { floor: number } => {
  const floor = 900;
  return {
    bg: "#F6C9A0",
    floor,
    far: (
      <g>
        <VGrad id={`${id}-sky`} y={-700} h={1500} top="#9EB6D8" bottom="#F6C9A0" />
        <Bloom id={`${id}-sun`} x={1400} y={560} r={500} color="#FFE2A0" o={0.6} />
        <circle cx={1400} cy={600} r={80} fill="#FFE9B8" />
      </g>
    ),
    back: (
      <g>
        <rect x={-900} y={600} width={3800} height={300} fill="#3FA0B0" />
        {Array.from({ length: 24 }, (_, i) => <path key={i} d={`M${-800 + (i % 8) * 460 + 30 * Math.sin(f / 30 + i)},${640 + Math.floor(i / 8) * 70} q30,-10 60,0`} stroke="#FFFFFF" strokeWidth={4} fill="none" opacity={0.5} />)}
        <path d={`M-900,${780 + 10 * Math.sin(f / 40)} Q0,${760} 900,${790 + 10 * Math.sin(f / 35)} T2900,780 L2900,900 L-900,900 Z`} fill="#E9F2F2" opacity={0.6} />
      </g>
    ),
    mid: (
      <g>
        <rect x={-900} y={800} width={3800} height={900} fill="#EED8A8" />
        {Array.from({ length: 40 }, (_, i) => <circle key={i} cx={-800 + rand(i, 1) * 3600} cy={820 + rand(i, 2) * 300} r={3} fill="#D9BF8A" />)}
        {/* bits of trash still on the sand */}
        {Array.from({ length: 10 }, (_, i) => <rect key={`t${i}`} x={-600 + i * 360 + rand(i, 3) * 100} y={900 + rand(i, 4) * 120} width={24} height={12} rx={4} fill={["#9AA3B5", "#3FA0B0", "#E2574C"][i % 3]} transform={`rotate(${rand(i, 5) * 90},${-600 + i * 360},${900})`} />)}
      </g>
    ),
    fg: <g>{[0, 1, 2].map((i) => <path key={i} d={`M${-100 + i * 60},1100 q20,-120 50,-180`} stroke="#B8A070" strokeWidth={10} fill="none" />)}</g>,
  };
};

const foodbank = (f: number, id: string, opt: { bay?: boolean } = {}): Planes & { floor: number } => {
  const floor = 920;
  return {
    bg: "#E9E2D0",
    floor,
    far: <rect x={-900} y={-600} width={3800} height={2400} fill="#D9CFB6" />,
    back: (
      <g>
        <rect x={-900} y={-300} width={3800} height={floor + 300} fill="#C9C2B0" />
        {Array.from({ length: 12 }, (_, i) => <rect key={i} x={-900 + i * 340} y={-300} width={10} height={floor + 300} fill="#B8B09C" />)}
        {/* steel shelving full of boxes */}
        {[-300, 380, 1500].map((x, j) => (
          <g key={x}>
            {[0, 1, 2, 3].map((r) => <rect key={r} x={x} y={200 + r * 170} width={560} height={14} fill="#8A93A8" />)}
            {[0, 1].map((c) => <rect key={c} x={x + c * 546} y={180} width={14} height={floor - 180} fill="#8A93A8" />)}
            {[0, 1, 2].map((r) => Array.from({ length: 4 }, (_, c) => <g key={`${r}-${c}`} transform={`translate(${x + 80 + c * 130},${200 + (r + 1) * 170})`}><FoodBox s={0.8} /></g>))}
          </g>
        ))}
        {/* the sign */}
        {!opt.bay && (
          <g transform="translate(960,90)">
            <rect x={-330} y={-60} width={660} height={120} rx={16} fill={M.forest} />
            <FitWord x={0} y={22} text="beast philanthropy" w={580} size={62} color="#FFFFFF" weight={800} />
          </g>
        )}
        {opt.bay && (
          <g>
            <rect x={300} y={160} width={1300} height={floor - 160} fill="#3A3F52" />
            <rect x={320} y={180} width={1260} height={floor - 180} fill="#F2E7CF" />
            <Bloom id={`${id}-day`} x={960} y={500} r={900} color="#FFFFFF" o={0.5} />
          </g>
        )}
      </g>
    ),
    mid: <Floor id={`${id}-fl`} y={floor} color="#B8AE9E" kind="concrete" />,
    fg: (
      <g>
        <rect x={-200} y={1000} width={700} height={200} fill="#5A4636" />
        {[0, 1, 2].map((i) => <g key={i} transform={`translate(${-60 + i * 170},1000)`}><FoodBox /></g>)}
      </g>
    ),
  };
};

const arena = (f: number, id: string): Planes & { floor: number } => {
  const floor = 700;
  return {
    bg: "#1E2240",
    floor,
    far: (
      <g>
        <VGrad id={`${id}-sky`} y={-800} h={1600} top="#141830" bottom="#2E3460" />
        {[200, 960, 1720].map((x, i) => (
          <g key={x}>
            <rect x={x - 8} y={-100} width={16} height={360} fill="#3A3F52" />
            <rect x={x - 90} y={-160} width={180} height={80} rx={10} fill="#3A3F52" />
            {[0, 1, 2, 3].map((k) => <circle key={k} cx={x - 60 + k * 40} cy={-120} r={14} fill="#FFFBE6" />)}
            <path d={`M${x - 90},-90 L${x - 400},900 L${x + 400},900 L${x + 90},-90 Z`} fill="#FFFBE6" opacity={0.05} />
            <Bloom id={`${id}-fl${i}`} x={x} y={-120} r={300} color="#FFFBE6" o={0.4} />
          </g>
        ))}
      </g>
    ),
    back: (
      <g>
        {/* stands */}
        {Array.from({ length: 8 }, (_, r) => <rect key={r} x={-900} y={260 + r * 50} width={3800} height={44} fill={shade("#3A4070", r * 0.04)} />)}
        {Array.from({ length: 8 }, (_, r) => Array.from({ length: 70 }, (_, c) => <circle key={`${r}-${c}`} cx={-880 + c * 56 + (r % 2) * 28} cy={275 + r * 50} r={9} fill={CITIZEN_COLORS[(r + c) % 7]} opacity={0.6} />))}
        <rect x={-900} y={floor - 40} width={3800} height={40} fill="#22264A" />
      </g>
    ),
    mid: (
      <g>
        <rect x={-900} y={floor} width={3800} height={900} fill="#C9A77A" />
        {Array.from({ length: 12 }, (_, i) => <rect key={i} x={-900} y={floor + 30 + i * 60} width={3800} height={4} fill="#B8966A" />)}
        <rect x={-200} y={floor + 120} width={2320} height={10} fill="#F4F1EA" opacity={0.7} />
      </g>
    ),
  };
};

/** A tiny contestant with a plain numbered bib. */
export const Bib: React.FC<{ n: number; f: number; s?: number; look?: number }> = ({ n, f, s = 1, look = 0 }) => (
  <g>
    <Citizen f={f} seed={n} s={s} color={["#5F6B7A", "#6F7F95", "#7E8794", "#857C8E"][n % 4]} skin={[P.skinWarm, P.skinTan, P.skinBrown, P.skinDeep][n % 4][1]} hair={HAIRS[n % 6]} look={look} />
    <rect x={-14 * s} y={-60 * s} width={28 * s} height={20 * s} rx={3 * s} fill="#F7F9FB" />
  </g>
);

export const CH07: Beats = {
  // dozens of copycats in identical bright hoodies line up, mimicking one pose
  s61: (lf, { dur }) => {
    const S = stage(lf, "st61", { top: M.indigo, bottom: "#4A5AA0", floor: "#1E2550", cards: ["#33407A", "#26346B"], spot: [960, 200], spotColor: M.cream, skyline: "none", floorY: 860 });
    const k = drift(dur, [700, 540, 1.04], [1240, 540, 1.06]);
    const poses = ["explainHi", "point", "cheer", "headHands", "fist"] as const;
    return (
      <Shot f={lf} k={k} id="st61" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg} air={<Motes2 f={lf} n={20} o={0.3} />}>
        {Array.from({ length: 9 }, (_, i) => {
          const d: PillDesign = { ...CREW(i), id: `copy${i}`, outfit: "hoodie", cloth: P.beastBlue, clothShade: P.beastBlueShade, shirt: "#F4F1EA", pants: P.denim, number: undefined };
          const lag = i * 4;
          return (
            <PillCharacter key={i} d={d} f={lf} x={160 + i * 200} y={960 + (i % 2) * 24} scale={1.0} facing={1}
              act={{ seed: 611 + i, expr: [[0, "happy"], [80 + lag, "joy"]], gest: poses.map((g, j) => [j * 36 + lag, g] as [number, (typeof poses)[number]]), look: [[0, 0, -0.1]] }} />
          );
        })}
      </Shot>
    );
  },

  // a thumbnail grid: every thumbnail the same shocked face and arrow
  s62: (lf, { dur }) => {
    const S = screenInsert(lf, "si62", { screen: "#EEF1F5" });
    const k = drift(dur, [960, 480, 1.0], [960, 480, 1.08]);
    return (
      <Shot f={lf} k={k} id="si62" bg={S.bg} far={S.far} back={S.back} fg={S.fg}>
        {Array.from({ length: 12 }, (_, i) => {
          const x = 330 + (i % 4) * 420, y = 220 + Math.floor(i / 4) * 250;
          const p = E.outBack(clamp((lf - i * 4) / 16));
          return (
            <g key={i} transform={`translate(${x},${y}) scale(${p * 1.12})`}>
              <Thumb w={320} h={180} seed={i % 6} circles={0} />
              <path d="M130,70 L60,10 M60,10 L60,40 M60,10 L90,10" stroke="#E2574C" strokeWidth={10} strokeLinecap="round" fill="none" />
            </g>
          );
        })}
      </Shot>
    );
  },

  // fast jump-cut frames flicker in a monitor; stacks of fake cash beside it
  "s62.frantic": (lf, { dur }) => {
    const S = tableTop(lf, "tt62", { wood: "#3A3F52", light: "#9AB6D8", dark: 0.3 });
    const k = drift(dur, [960, 520, 1.04], [960, 520, 1.12]);
    const step = Math.floor(lf / 8);
    const u = (lf % 8) / 8;
    const cols = ["#E2574C", "#2F80ED", "#FFD23F", "#3FA34D", "#C46BD8", "#1FA2A6"];
    return (
      <Shot f={lf} k={k} id="tt62" bg={S.bg} far={S.far} back={S.back}>
        <g transform="translate(860,700)">
          <Monitor id="mn62" w={900} h={520}>
            <rect x={-450} y={-260} width={900} height={520} fill={cols[step % 6]} />
            <rect x={-450} y={-260} width={900} height={520} fill={cols[(step + 1) % 6]} opacity={clamp((u - 0.7) * 3.3)} />
            <g transform={`translate(${-120 + (step % 3) * 60},0) scale(${1.6 + (step % 2) * 0.3})`}><Thumb seed={step % 6} w={320} h={180} /></g>
            {[0, 1, 2].map((i) => <path key={i} d={`M${-380 + i * 40},${-200 + ((lf * 9 + i * 120) % 400)} l40,0`} stroke="#FFFFFF" strokeWidth={6} opacity={0.5} />)}
          </Monitor>
        </g>
        {[0, 1, 2].map((i) => (
          <g key={i} transform={`translate(${1380 + i * 130},${880 - i * 10})`}>
            <CashStack n={6 + i * 2} w={160} color="#B7D3A0" />
          </g>
        ))}
      </Shot>
    );
  },

  // the production grows: cranes, a full-size build, crowds of crew; the creator small in the middle
  s63: (lf, { dur }) => {
    const S = warehouse(lf, "wh63", { door: 1, warm: 1, sets: true });
    const k = drift(dur, [960, 700, 1.24], [960, 470, 0.96]);
    const jib = 20 * Math.sin(lf / 60);
    return (
      <Shot f={lf} k={k} id="wh63" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg} air={<Motes2 f={lf} n={30} o={0.35} />}>
        {/* camera crane */}
        <g transform={`translate(1500,${S.floor})`}>
          <rect x={-60} y={-40} width={120} height={40} rx={8} fill="#2B2F3A" />
          <rect x={-10} y={-300} width={20} height={260} fill="#3A3F52" />
          <g transform={`translate(0,-300) rotate(${-20 + jib})`}>
            <rect x={-500} y={-10} width={640} height={20} rx={8} fill="#3A3F52" />
            <rect x={100} y={-30} width={60} height={60} rx={8} fill="#22252E" />
            <g transform="translate(-500,0)"><rect x={-50} y={-30} width={80} height={56} rx={8} fill="#30343F" /><circle cx={-50} cy={0} r={18} fill="#22252E" /></g>
          </g>
        </g>
        {Array.from({ length: 10 }, (_, i) => {
          const w = stroll(lf, i * 9, dur, 100 + i * 190, 100 + i * 190 + (i % 2 ? -260 : 260), 60);
          return <PillCharacter key={i} d={CREW(i + 3)} f={lf} x={w.x} y={S.floor + 20 + (i % 3) * 18} scale={0.55} facing={w.facing as 1 | -1} walk={w.walk} act={{ seed: 630 + i, gest: [[0, i % 3 ? "carry" : "point"]] }} />;
        })}
        <PillCharacter d={J5} f={lf} x={960} y={S.floor + 60} scale={0.62} facing={1} act={{ seed: 640, expr: [[0, "proud"]], gest: [[0, "explainHi"], [120, "point"]], look: [[0, 0.3, -0.4]] }} />
      </Shot>
    );
  },

  s64: (lf, { dur }) => calendarInsert(lf, dur, "tt64", ["october", "2019"]),

  // two creators on a hillside with a sapling crate; Mark Rober grins and hands a shovel over
  "s64.mark": (lf, { dur, T }) => {
    const S = hillside(lf, "hs64");
    const k = drift(dur, [960, 600, 1.1], [960, 600, 1.2]);
    const tM = T.find(64, "Mark") - 4;
    const given = lf > 90;
    const sc = 1.2;
    const hd = pillHead(ROBER, 1180, S.floor + 50, sc);
    return (
      <Shot f={lf} k={k} id="hs64" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg} air={<Motes2 f={lf} n={16} o={0.3} />}>
        <g transform={`translate(960,${S.floor + 70})`}>
          <rect x={-110} y={-90} width={220} height={90} rx={8} fill="#A87650" />
          {[-70, 0, 70].map((x) => <g key={x} transform={`translate(${x},-80)`}><Sapling s={0.7} /></g>)}
          <rect x={-110} y={-50} width={220} height={12} fill="#8A5E3E" />
        </g>
        <PillCharacter d={ROBER} f={lf} x={1180} y={S.floor + 50} scale={sc} facing={-1} rightProp={given ? undefined : shovel}
          act={{ seed: 641, expr: [[0, "happy"], [40, "joy"]], gest: [[0, "rest"], [30, "handshake"], [100, "explainHi"]], look: [[0, -0.8, 0]] }} />
        <PillCharacter d={J5} f={lf} x={700} y={S.floor + 50} scale={sc} facing={1} rightProp={given ? shovel : undefined}
          act={{ seed: 642, expr: [[0, "happy"], [100, "joy"]], gest: [[0, "rest"], [70, "handshake"], [110, "hold"]], look: [[0, 0.8, 0]] }} />
        <Callout f={lf} at={tM} text="mark rober" x={hd.wx} y={hd.wy} r={hd.r} side={1} tone="dark" z={zAt(k, tM)} />
      </Shot>
    );
  },

  // motif C: the counter reads $20,000,000; a sapling sprouts beside it
  "s64.raising": (lf, { dur, T }) => {
    const S = counterStage(lf, "cs64", { top: "#0E2A1E", bottom: M.forest, cards: ["#1E4A34", "#16402C", "#123424"], floor: "#0E2418", spot: "#9EE0B2", lights: M.gold });
    const k = drift(dur, [960, 520, 1.0], [960, 500, 1.06]);
    const t1 = T.find(64, "million") - 4;
    const v = Math.round(roll(lf, Math.max(0, t1 - 80), t1, 0, 20000000));
    const settle = clamp((lf - t1) / 24);
    return (
      <Shot f={lf} k={k} id="cs64" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg} air={<Motes2 f={lf} n={24} o={0.3} color="#9EE0B2" />}>
        <CounterOnPlinth x={860} y={460} s={1.0} value={v} digits={8} prefix="$" id="od64" glow={settle} />
        <g transform="translate(1620,900)">
          <ellipse cx={0} cy={0} rx={110} ry={24} fill="#5A4636" />
          <Sapling g={E.outBack(clamp((lf - t1) / 40))} s={2.2} />
        </g>
      </Shot>
    );
  },

  // hills fill with rows of planted saplings; volunteers tiny
  "s64.plant": (lf, { dur }) => {
    const S = hillside(lf, "hs64p", { rows: clamp(lf / (dur - 20)) });
    const k = drift(dur, [960, 640, 1.08], [960, 520, 0.98]);
    return (
      <Shot f={lf} k={k} id="hs64p" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg}>
        {Array.from({ length: 8 }, (_, i) => (
          <PillCharacter key={i} d={CREW(i + 20)} f={lf} x={200 + i * 220} y={S.floor + 30 + (i % 2) * 30} scale={0.5} facing={i % 2 ? -1 : 1} rightProp={i % 2 ? shovel : undefined}
            act={{ seed: 650 + i, expr: [[0, "happy"]], gest: [[0, i % 2 ? "hold" : "carry"], [60 + i * 7, "point"]], look: [[0, 0, 0.5]] }} />
        ))}
      </Shot>
    );
  },

  // a beach cleanup at dawn; a calendar "october 2021" on a lifeguard tower; volunteers fill sacks
  s65: (lf, { dur }) => {
    const S = beach(lf, "bc65");
    const k = drift(dur, [760, 560, 1.04], [1160, 560, 1.06]);
    return (
      <Shot f={lf} k={k} id="bc65" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg} air={<Motes2 f={lf} n={16} o={0.3} color="#FFE2A0" />}>
        <g transform="translate(1540,860)">
          {[-90, 90].map((x) => <path key={x} d={`M${x},0 L${x * 0.6},-300`} stroke="#F4F1EA" strokeWidth={16} />)}
          <rect x={-120} y={-420} width={240} height={130} rx={10} fill="#E2574C" />
          <path d="M-140,-420 L0,-500 L140,-420 Z" fill="#C7353A" />
          <g transform="translate(-60,-410) scale(0.36)"><Calendar lines={["october", "2021"]} /></g>
        </g>
        {Array.from({ length: 5 }, (_, i) => (
          <g key={i}>
            <PillCharacter d={CREW(i + 4)} f={lf} x={260 + i * 260} y={S.floor + 60 + (i % 2) * 40} scale={0.95} facing={i % 2 ? -1 : 1}
              act={{ seed: 660 + i, expr: [[0, "happy"]], gest: Array.from({ length: 6 }, (_, j) => [j * 40 + i * 9, j % 2 ? "hold" : "wash"] as [number, "hold" | "wash"]), look: [[0, 0.3, 0.8]] }} />
            <g transform={`translate(${260 + i * 260 + (i % 2 ? -80 : 80)},${S.floor + 70 + (i % 2) * 40})`}>
              <path d="M-40,0 Q-50,-90 -20,-110 L20,-110 Q50,-90 40,0 Z" fill="#3A3F52" />
              <path d="M-20,-110 Q0,-130 20,-110" stroke="#22252E" strokeWidth={6} fill="none" />
            </g>
          </g>
        ))}
      </Shot>
    );
  },

  // the counter reads $30,000,000; a net lifts trash from the water
  "s65.raised": (lf, { dur, T }) => {
    const S = counterStage(lf, "cs65", { top: "#0A2A3A", bottom: M.teal, cards: ["#14465A", "#103A4C", "#0C2E3E"], floor: "#0A2430", spot: "#9EE0E6", lights: M.gold });
    const k = drift(dur, [960, 480, 1.0], [960, 500, 1.06]);
    const t1 = T.find(65, "million") - 4;
    const v = Math.round(roll(lf, Math.max(0, t1 - 80), t1, 0, 30000000));
    const settle = clamp((lf - t1) / 24);
    const lift = E.inOutCubic(clamp((lf - t1 - 10) / 80));
    return (
      <Shot f={lf} k={k} id="cs65" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg}>
        <CounterOnPlinth x={960} y={340} s={0.9} value={v} digits={8} prefix="$" id="od65" glow={settle} />
        <rect x={-900} y={880} width={3800} height={400} fill="#1FA2A6" opacity={0.85} />
        {Array.from({ length: 20 }, (_, i) => <path key={i} d={`M${-600 + i * 180 + 20 * Math.sin(lf / 20 + i)},${900 + (i % 3) * 30} q30,-10 60,0`} stroke="#FFFFFF" strokeWidth={4} fill="none" opacity={0.5} />)}
        <g transform={`translate(1660,${1000 - lift * 280}) scale(1.5)`}>
          <path d="M-140,-40 L0,-200 L140,-40 M0,-200 L0,-900" stroke="#3A3F52" strokeWidth={6} fill="none" />
          <circle cx={0} cy={-200} r={10} fill="#3A3F52" />
          <path d="M-140,-40 Q0,120 140,-40 Z" fill="#F4F1EA" opacity={0.3} />
          {Array.from({ length: 8 }, (_, i) => <path key={i} d={`M${-140 + i * 40},-40 Q${-100 + i * 30},60 0,80`} stroke="#3A3F52" strokeWidth={3} fill="none" />)}
          {Array.from({ length: 7 }, (_, i) => <rect key={`t${i}`} x={-80 + (i % 4) * 40} y={-10 + Math.floor(i / 4) * 30} width={34} height={20} rx={6} fill={["#9AA3B5", "#E2574C", "#F2C14E", "#C9CED8"][i % 4]} transform={`rotate(${i * 25},${-63 + (i % 4) * 40},0)`} />)}
        </g>
      </Shot>
    );
  },

  // a food bank: he passes boxes down a line of volunteers; a sign "beast philanthropy"
  s66: (lf, { dur }) => {
    const S = foodbank(lf, "fb66");
    const k = drift(dur, [960, 540, 1.02], [960, 560, 1.12]);
    const xs = [520, 820, 1120, 1420];
    const ds: PillDesign[] = [J5, CREW(6), CREW(9), CREW(14)];
    return (
      <Shot f={lf} k={k} id="fb66" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg} air={<Motes2 f={lf} n={16} o={0.25} />}>
        {xs.map((x, i) => {
          const phase = Math.floor((lf + i * 20) / 40) % 2;
          return (
            <PillCharacter key={i} d={ds[i]} f={lf} x={x} y={S.floor + 50} scale={1.1} facing={phase ? 1 : -1} rightProp={boxProp}
              act={{ seed: 670 + i, expr: [[0, i === 0 ? "joy" : "happy"]], gest: [[0, "carry"]], look: [[0, phase ? 0.6 : -0.6, 0]], turn: Array.from({ length: 10 }, (_, j) => [j * 40 - i * 20, j % 2 ? 0.3 : -0.3] as [number, number]) }} />
          );
        })}
      </Shot>
    );
  },

  // the loading bay: a truck being filled; a calendar "september 2020"
  "s66.dedicated": (lf, { dur }) => {
    const S = foodbank(lf, "fb66d", { bay: true });
    const k = drift(dur, [960, 560, 1.12], [960, 540, 1.0]);
    return (
      <Shot f={lf} k={k} id="fb66d" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg}>
        {/* the truck backed into the bay */}
        <g transform={`translate(960,${S.floor})`}>
          <rect x={-480} y={-520} width={960} height={460} rx={14} fill="#F4F1EA" />
          <rect x={-450} y={-490} width={900} height={400} fill="#3A3F52" />
          {Array.from({ length: Math.min(18, Math.floor(lf / 8)) }, (_, i) => <g key={i} transform={`translate(${-380 + (i % 6) * 150},${-90 - Math.floor(i / 6) * 110})`}><FoodBox s={1.1} /></g>)}
          {[-380, 380].map((x) => <circle key={x} cx={x} cy={-40} r={50} fill="#22252E" />)}
        </g>
        {[0, 1, 2].map((i) => {
          const w = stroll(lf, i * 30, dur, 1700 + i * 80, 1300, 90);
          return <PillCharacter key={i} d={CREW(i + 15)} f={lf} x={w.x} y={S.floor + 60} scale={0.95} facing={-1} walk={w.walk} rightProp={boxProp} act={{ seed: 680 + i, expr: [[0, "happy"]], gest: [[0, "carry"]] }} />;
        })}
        <g transform="translate(200,220) scale(0.9)"><Calendar lines={["september", "2020"]} /></g>
      </Shot>
    );
  },

  s67: (lf, { dur }) => calendarInsert(lf, dur, "tt67", ["november", "2021"], "#5A4636"),

  // a vast arena with contestants in plain numbered bibs on a giant playing field
  "s67.recreated": (lf, { dur }) => {
    const S = arena(lf, "ar67");
    const k = drift(dur, [960, 560, 1.0], [960, 700, 1.08]);
    return (
      <Shot f={lf} k={k} id="ar67" bg={S.bg} far={S.far} back={S.back} mid={S.mid}>
        {Array.from({ length: 12 }, (_, r) => Array.from({ length: 38 }, (_, c) => {
          const n = r * 38 + c + 1;
          if (n > 456) return null;
          const s = 0.32 + r * 0.035;
          return <g key={n} transform={`translate(${-120 + c * 58 + (r % 2) * 29 + r * 6},${S.floor + 60 + r * 30})`}><Bib n={n} f={lf} s={s} /></g>;
        }))}
      </Shot>
    );
  },

  // a cost counter spins to $3,500,000
  s68: (lf, { dur, T }) => {
    const S = counterStage(lf, "cs68", { top: "#2A0E14", bottom: M.crimson, cards: ["#5A1A24", "#4A141E", "#3A1018"], floor: "#240A10", spot: "#F6C6C7", lights: M.gold });
    const k = drift(dur, [960, 500, 1.08], [960, 500, 1.16]);
    const t1 = T.find(68, "3.5") + 10;
    const v = Math.round(roll(lf, 10, t1, 0, 3500000) / 1000) * 1000;
    return (
      <Shot f={lf} k={k} id="cs68" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg} air={<Motes2 f={lf} n={20} o={0.3} />}>
        <CounterOnPlinth x={960} y={460} s={1.1} value={v} digits={7} prefix="$" id="od68" glow={clamp((lf - t1) / 24)} housing="#5A1A24" />
      </Shot>
    );
  },

  // a sponsor card "brawl stars" paper-clipped to the budget
  "s68.backed": (lf, { dur }) => {
    const S = tableTop(lf, "tt68", { wood: "#5A4636", light: "#FFE9C2" });
    const k = drift(dur, [960, 540, 1.04], [960, 540, 1.1]);
    const snap = E.outBack(clamp((lf - 16) / 16));
    return (
      <Shot f={lf} k={k} id="tt68" bg={S.bg} far={S.far} back={S.back}>
        <g transform="translate(600,180) rotate(-4)">
          <Sheet w={640} h={780} lines={16} seed={5} />
        </g>
        <g transform={`translate(${1080 + (1 - snap) * 600},${330}) rotate(${6 + (1 - snap) * 20})`} opacity={clamp(snap * 3)}>
          <rect x={-250} y={-90} width={500} height={180} rx={18} fill="#000" opacity={0.2} transform="translate(8,10)" />
          <rect x={-250} y={-90} width={500} height={180} rx={18} fill={M.gold} />
          <rect x={-232} y={-72} width={464} height={144} rx={12} fill="none" stroke="#FFFFFF" strokeWidth={4} opacity={0.6} />
          <FitWord x={0} y={22} text="brawl stars" w={420} size={70} color="#1D2333" weight={800} />
        </g>
        <g transform={`translate(800,${230}) rotate(-8)`} opacity={snap > 0.9 ? 1 : 0}>
          <path d="M0,0 L0,120 Q0,150 24,150 Q48,150 48,120 L48,20 Q48,0 34,0 Q20,0 20,20 L20,110" stroke="#C9CED8" strokeWidth={8} fill="none" strokeLinecap="round" />
        </g>
      </Shot>
    );
  },

  // a glass vault filling with cash: "$456,000"; contestants look up
  "s68.with": (lf, { dur, T }) => {
    const S = arena(lf, "ar68");
    const k = drift(dur, [960, 520, 1.0], [960, 480, 1.1]);
    const fill = E.inOutCubic(clamp(lf / (dur - 30)));
    const t4 = T.find(68, "456") - 10;
    return (
      <Shot f={lf} k={k} id="ar68" bg={S.bg} far={S.far} back={S.back} mid={S.mid}>
        {/* a glass vault hanging above the field */}
        <g transform="translate(960,200)">
          <path d="M-200,-400 L-200,-260 M200,-400 L200,-260" stroke="#3A3F52" strokeWidth={8} />
          <g transform="translate(0,260)">
            <defs><clipPath id="ar68-v"><rect x={-260} y={-500} width={520} height={500} /></clipPath></defs>
            <g clipPath="url(#ar68-v)">
              {Array.from({ length: 30 }, (_, i) => {
                const y = -i * 18;
                if (y < -500 * fill) return null;
                return <g key={i} transform={`translate(${-180 + (i % 3) * 180},${y})`}><CashStack n={1} w={170} color="#7FB77E" /></g>;
              })}
            </g>
            <rect x={-260} y={-500} width={520} height={500} fill="#CFE6F2" opacity={0.15} />
            <rect x={-260} y={-500} width={520} height={500} fill="none" stroke="#E6F4FA" strokeWidth={8} opacity={0.8} />
            <path d="M-220,-470 L-160,-470 L-240,-120 Z" fill="#FFFFFF" opacity={0.15} />
            <rect x={-280} y={0} width={560} height={40} rx={8} fill="#3A3F52" />
            <Bloom id="ar68-g" x={0} y={-250} r={500} color={M.gold} o={0.3 * fill} />
          </g>
          <g transform="translate(0,370)" opacity={clamp((lf - t4) / 14)}>
            <rect x={-200} y={-50} width={400} height={100} rx={16} fill={M.gold} />
            <FitWord x={0} y={22} text="$456,000" w={340} size={64} color="#1D2333" weight={800} />
          </g>
        </g>
        {Array.from({ length: 5 }, (_, r) => Array.from({ length: 22 }, (_, c) => {
          const n = r * 22 + c + 7;
          const x = -100 + c * 100 + (r % 2) * 50, s = 0.6 + r * 0.1;
          return <g key={n} transform={`translate(${x},${S.floor + 120 + r * 70})`}><Bib n={n} f={lf} s={s} look={(960 - x) / 1200} /></g>;
        }))}
      </Shot>
    );
  },

  // motif C: the counter rolls past 700,000,000 views
  s69: (lf, { dur, T }) => {
    const S = counterStage(lf, "cs69", { top: "#0D1230", bottom: "#26346B", lights: M.gold });
    const k = drift(dur, [960, 640, 1.14], [960, 480, 0.98]);
    const t1 = T.find(69, "700") + 6;
    const v = Math.round(roll(lf, 0, t1, 0, 700000000));
    return (
      <Shot f={lf} k={k} id="cs69" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg} air={<Motes2 f={lf} n={30} o={0.4} color={M.gold} />}>
        <CounterOnPlinth x={960} y={460} s={1.1} value={v} digits={9} id="od69" glow={clamp((lf - t1) / 24)} />
      </Shot>
    );
  },

  // a microphone and a pop filter; a speech bubble splits into many
  s70: (lf, { dur, T }) => {
    const S = stage(lf, "st70", { top: "#1A1E36", bottom: "#3A3060", floor: "#141830", cards: ["#2A2A50", "#222244"], spot: [760, 200], spotColor: "#E9E2F6", skyline: "none", floorY: 900 });
    const k = drift(dur, [900, 520, 1.06], [960, 520, 1.12]);
    const tL = T.find(70, "language") - 30;
    const split = E.inOutCubic(clamp((lf - tL) / 50));
    const cols = ["#E2574C", "#F2C14E", "#3FA34D", "#2F80ED", "#C46BD8", "#1FA2A6", "#F28C38"];
    return (
      <Shot f={lf} k={k} id="st70" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg} air={<Motes2 f={lf} n={20} o={0.3} />}>
        <g transform="translate(860,1000)"><StudioMic s={1.2} /></g>
        {cols.map((c, i) => {
          const a = -Math.PI / 2 + (i - 3) * 0.42;
          const r = 380 * split;
          const x = 1120 + Math.cos(a) * r * 1.3, y = 420 + Math.sin(a) * r * 0.8 + 200 * split;
          const s = 1 - 0.45 * split;
          return (
            <g key={i} transform={`translate(${x},${y + 6 * Math.sin(lf / 20 + i)}) scale(${s})`} opacity={i === 3 ? 1 : clamp(split * 3)}>
              <path d="M-140,-80 Q-140,-120 -100,-120 L100,-120 Q140,-120 140,-80 L140,40 Q140,80 100,80 L-40,80 L-90,130 L-80,80 L-100,80 Q-140,80 -140,40 Z" fill={split > 0.05 ? c : "#F4F1EA"} />
              {[0, 1, 2].map((k2) => <rect key={k2} x={-100} y={-80 + k2 * 44} width={k2 === 2 ? 120 : 200} height={18} rx={9} fill="#FFFFFF" opacity={0.6} />)}
            </g>
          );
        })}
      </Shot>
    );
  },

  // a calendar "july 2021" and a script page
  s71: (lf, { dur }) => {
    const S = tableTop(lf, "tt71", { wood: "#8A6A4E", light: "#FFE9C2" });
    const k = drift(dur, [960, 540, 1.02], [960, 540, 1.1]);
    return (
      <Shot f={lf} k={k} id="tt71" bg={S.bg} far={S.far} back={S.back}>
        <g transform="translate(900,200) rotate(4)"><Sheet w={600} h={760} lines={18} seed={8} /></g>
        <g transform="translate(560,200) rotate(-5) scale(1.3)"><Calendar lines={["july", "2021"]} /></g>
      </Shot>
    );
  },

  // a row of booths: voice actors dub the same scene
  "s71.spanish": (lf, { dur }) => {
    const k = drift(dur, [760, 520, 1.0], [1260, 520, 1.02]);
    const tints = ["#3A4A6C", "#4A3A5C", "#3A5A4A", "#5C4A3A", "#3A4A5C"];
    return (
      <Shot f={lf} k={k} id="bt71" bg="#1A1E2C"
        far={<rect x={-900} y={-600} width={3800} height={2400} fill="#1A1E2C" />}
        back={<g><rect x={-900} y={-600} width={3800} height={2400} fill="#262B3C" />{Array.from({ length: 30 }, (_, i) => <rect key={i} x={-900 + i * 130} y={-600} width={4} height={2400} fill="#1E2232" />)}<rect x={-900} y={800} width={3800} height={600} fill="#1A1E2C" /></g>}>
        {[0, 1, 2, 3, 4].map((i) => <Booth key={i} f={lf + i * 11} x={-80 + i * 520} d={CREW(i + 30)} seed={i + 1} tint={tints[i]} />)}
      </Shot>
    );
  },

  // a voice actor near the mic, nods and smiles
  "s71.using": (lf, { dur }) => {
    const k = drift(dur, [960, 520, 1.0], [960, 520, 1.05]);
    const d = { ...CREW(32), headset: "on" as const };
    return (
      <Shot f={lf} k={k} id="vo71" bg="#3A5A4A"
        far={<rect x={-900} y={-600} width={3800} height={2400} fill="#3A5A4A" />}
        back={<g>{Array.from({ length: 10 }, (_, r) => Array.from({ length: 16 }, (_, c) => <path key={`${r}-${c}`} d={`M${-200 + c * 160},${-100 + r * 150} l80,75 l-80,75 l-80,-75 Z`} fill="#000" opacity={0.1} />))}<Bloom id="vo71-l" x={600} y={300} r={800} color="#FFE9C2" o={0.25} /></g>}>
        <PillCharacter d={d} f={lf} x={760} y={1320} scale={2.3} facing={1} act={{ seed: 711, expr: [[0, "earnest"], [30, "joy"]], gest: [[0, "rest"]], talk: [[0, 50]], look: [[0, 0.7, 0]], turn: [[0, 0.35]], hop: [40] }} />
        <g transform="translate(1620,1340)"><StudioMic s={1.6} /></g>
      </Shot>
    );
  },

  // a generic player with an audio-track menu of flags; a calendar "february 2023"
  s72: (lf, { dur }) => {
    const S = screenInsert(lf, "si72", { screen: "#121826" });
    const k = drift(dur, [960, 480, 1.0], [1100, 470, 1.08]);
    const open = E.outCubic(clamp((lf - 40) / 24));
    const pick = Math.min(4, Math.floor(clamp((lf - 90) / 120) * 5));
    const rows: { c: string[] }[] = [
      { c: ["#B22234", "#FFFFFF", "#3C3B6E"] },
      { c: ["#AA151B", "#F1BF00", "#AA151B"] },
      { c: ["#FF9933", "#FFFFFF", "#138808"] },
      { c: ["#FFFFFF", "#BC002D", "#FFFFFF"] },
      { c: ["#007A3D", "#FFFFFF", "#000000"] },
    ];
    return (
      <Shot f={lf} k={k} id="si72" bg={S.bg} far={S.far} back={S.back} fg={S.fg}>
        <rect x={160} y={110} width={1600} height={720} rx={10} fill="#3A4A70" />
        <g transform="translate(700,440) scale(2.2)"><Thumb seed={1} w={320} h={180} /></g>
        <rect x={160} y={790} width={1600} height={10} fill="#5A606C" />
        <rect x={160} y={790} width={600} height={10} fill="#E2574C" />
        <g transform={`translate(1360,${230 + (1 - open) * 40})`} opacity={open}>
          <rect x={-20} y={-30} width={400} height={520} rx={18} fill="#1E2638" opacity={0.95} />
          {rows.map((r, i) => (
            <g key={i} transform={`translate(30,${30 + i * 94})`}>
              {i === pick && <rect x={-30} y={-26} width={380} height={84} rx={12} fill="#2F80ED" opacity={0.35} />}
              <rect x={0} y={0} width={90} height={30} fill={r.c[0]} />
              {i === 3 ? <circle cx={45} cy={15} r={10} fill={r.c[1]} /> : <><rect x={0} y={10} width={90} height={10} fill={r.c[1]} /><rect x={0} y={20} width={90} height={10} fill={r.c[2]} /></>}
              <rect x={120} y={6} width={160} height={18} rx={9} fill="#5A606C" />
              {i === pick && <path d="M310,14 l14,14 l26,-30" stroke="#FFFFFF" strokeWidth={6} fill="none" strokeLinecap="round" />}
            </g>
          ))}
        </g>
        <path d={`M${1400 + pick * 10},${290 + pick * 94} l0,60 l16,-14 l12,26 l10,-6 l-12,-24 l20,-2 Z`} fill="#FFFFFF" stroke="#22252E" strokeWidth={3} opacity={open} />
        <g transform="translate(1195,540) rotate(-6) scale(0.55)"><Calendar lines={["february", "2023"]} /></g>
      </Shot>
    );
  },

  // the creator on a showcase stage, spotlight; he waves
  "s72.mrbeast": (lf, { dur }) => {
    const S = stage(lf, "st72", { top: "#120F26", bottom: "#2A2A60", floor: "#1A1A40", cards: ["#2A2A60", "#222250"], spot: [960, 300], spotColor: "#FFF4DC", skyline: "none", floorY: 860 });
    const k = drift(dur, [960, 560, 1.04], [960, 540, 1.14]);
    return (
      <Shot f={lf} k={k} id="st72" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg} air={<Motes2 f={lf} n={30} o={0.4} />}>
        <path d="M800,-200 L1120,-200 L1280,1000 L640,1000 Z" fill="#FFF4DC" opacity={0.12} />
        <ellipse cx={960} cy={980} rx={300} ry={50} fill="#FFF4DC" opacity={0.25} />
        {/* a big screen behind with the player and flag rows */}
        <g transform="translate(960,320)">
          <rect x={-420} y={-220} width={840} height={440} rx={14} fill="#121826" />
          <g transform="scale(2)"><Thumb seed={1} w={320} h={180} /></g>
        </g>
        <PillCharacter d={J5} f={lf} x={960} y={1000} scale={1.25} facing={1} act={{ seed: 721, expr: [[0, "happy"], [40, "joy"]], gest: [[0, "wave"], [70, "explainHi"]], look: [[0, 0, 0]] }} />
      </Shot>
    );
  },

  // GLOBE: viewer dots light across the globe outside the US
  s73: (lf, { dur }) => {
    const v = gview(lf, [[0, -40, 25, 1200], [dur + 30, 10, 20, 420]], E.inOutCubic);
    return <WGlobe f={lf} {...v} night id="g-s73" sparks={clamp(lf / (dur * 0.8))} hl={{ "840": "#1B2640" }} />;
  },

  // an "80%" ring fills around the globe
  "s73.80": (lf, { dur, T }) => {
    const t8 = T.find(73, "80") - 30;
    const p = E.inOutCubic(clamp((lf - t8) / 60)) * 0.8;
    const R = 380, rr = R + 70;
    const L = 2 * Math.PI * rr;
    return (
      <WGlobe f={lf} lon={20 + lf * 0.03} lat={20} R={R} night id="g-s73b" sparks={1} hl={{ "840": "#1B2640" }}
        extra={() => (
          <g>
            <circle cx={960} cy={540} r={rr} fill="none" stroke="#FFFFFF" strokeWidth={26} opacity={0.12} />
            <circle cx={960} cy={540} r={rr} fill="none" stroke={M.gold} strokeWidth={26} strokeDasharray={`${L * p} ${L}`} strokeLinecap="round" transform="rotate(-90,960,540)" />
            <g opacity={clamp((lf - t8 - 40) / 20)} transform="translate(1520,240)">
              <rect x={-130} y={-70} width={260} height={140} rx={24} fill={M.gold} />
              <FitWord x={0} y={30} text="80%" w={200} size={96} color="#1D2333" weight={800} />
            </g>
          </g>
        )} />
    );
  },
};
