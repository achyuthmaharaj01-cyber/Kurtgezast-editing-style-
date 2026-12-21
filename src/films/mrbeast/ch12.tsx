// Chapter 12, the controversies and the response (sentences 132-138). Critics hold pictograms, not
// words; the snack kit is a generic box with one plain word; the two partners are silhouettes only;
// the lawsuit and the paid review are documents; the response is shown beside them. The Ghana school
// is drawn with backpacks on hooks and no children (BIBLE §5).
import React from "react";
import { E, clamp, rand, shade } from "../../lib/anim";
import { Beats } from "./beat";
import { PillCharacter, PillDesign, stroll } from "../putin/rig";
import { PoleFlag } from "../putin/flags";
import { gview } from "../putin/globe";
import { Planes, stage } from "../putin/sets";
import { Bloom, Floor, Motes2, Shot, VGrad, drift, shake } from "../putin/shot";
import { InsertHand } from "../putin/things";
import { CounterOnPlinth } from "./ch01";
import { Thumb } from "./ch03";
import { Folder } from "./ch09";
import { Cot, desertStage } from "./ch10";
import { EXEC, hq } from "./ch11";
import { CREW, J6 } from "./cast";
import { MB_PLACE, WGlobe } from "./geo";
import { CH, P } from "./palette";
import { Calendar, Check, FitWord, Odometer, Phone, PriceTag } from "./props";
import { counterStage, tableTop } from "./sets";

const C = CH.contro;

const PARENT = (i: number): PillDesign => ({ ...CREW(i + 2), id: `parent${i}`, outfit: i % 2 ? "cardigan" : "jacket", cloth: ["#7A8C6E", "#B5651D", "#5B7A99", "#8E6C8A"][i % 4], shirt: "#F1EFEA", pants: "#3B4252" });
const VILLAGER = (i: number): PillDesign => ({ ...CREW(i + 2), id: `vil${i}`, skin: [P.skinDeep, P.skinBrown, P.skinDeep, P.skinBrown][i % 4], outfit: "tshirt", cloth: ["#E2574C", "#F2C14E", "#3FA34D", "#2F80ED"][i % 4], shirt: ["#E2574C", "#F2C14E", "#3FA34D", "#2F80ED"][i % 4], pants: "#3B4252" });

// ------------------------------------------------------------------ props
/** A placard on a stick with a pictogram (no words). Origin = the grip. */
const Placard: React.FC<{ icon: "down" | "hook" | "loud" | "coin"; c?: string }> = ({ icon, c = "#F1EFEA" }) => (
  <g>
    <rect x={-6} y={-260} width={12} height={270} fill="#A87650" />
    <rect x={-110} y={-400} width={220} height={160} rx={12} fill={c} />
    <rect x={-110} y={-400} width={220} height={18} rx={9} fill="#FFFFFF" opacity={0.4} />
    <g transform="translate(0,-320)">
      {icon === "down" && <g fill={C.cool}><rect x={-46} y={-40} width={26} height={56} rx={6} /><path d="M-14,-40 L30,-40 Q44,-40 42,-26 L36,10 Q34,20 22,20 L10,20 L14,44 Q14,56 2,52 L-14,16 Z" /></g>}
      {icon === "hook" && <g fill="none" stroke={C.cool} strokeWidth={10} strokeLinecap="round"><path d="M0,-50 L0,20 Q0,46 -24,46 Q-46,46 -46,22" /><path d="M-46,22 L-34,30" /></g>}
      {icon === "loud" && <g fill={C.cool}><path d="M-50,-16 L-26,-16 L4,-42 L4,42 L-26,16 L-50,16 Z" />{[0, 1, 2].map((i) => <path key={i} d={`M${18 + i * 16},-${20 + i * 10} Q${34 + i * 20},0 ${18 + i * 16},${20 + i * 10}`} stroke={C.cool} strokeWidth={7} fill="none" />)}</g>}
      {icon === "coin" && <g><circle r={44} fill={M2.gold} /><circle r={30} fill="none" stroke="#C9A24A" strokeWidth={6} /></g>}
    </g>
  </g>
);
const M2 = CH.modern;

/** A plain lunch-kit box seen from above: a tray of compartments under a clear lid, one word. */
const LunchKit: React.FC<{ s?: number; word?: boolean; lid?: number }> = ({ s = 1, word = true, lid = 1 }) => (
  <g transform={`scale(${s})`}>
    <rect x={-300} y={-200} width={600} height={400} rx={30} fill="#000" opacity={0.25} transform="translate(14,18)" />
    <rect x={-300} y={-200} width={600} height={400} rx={30} fill="#F2C14E" />
    <rect x={-270} y={-110} width={250} height={280} rx={18} fill="#E9B840" />
    <rect x={0} y={-110} width={270} height={130} rx={18} fill="#E9B840" />
    <rect x={0} y={40} width={270} height={130} rx={18} fill="#E9B840" />
    {Array.from({ length: 6 }, (_, i) => <circle key={i} cx={-200 + (i % 2) * 110} cy={-50 + Math.floor(i / 2) * 80} r={36} fill="#E8C98A" />)}
    {Array.from({ length: 4 }, (_, i) => <rect key={`c${i}`} x={30 + (i % 2) * 120} y={-90 + Math.floor(i / 2) * 50} width={90} height={36} rx={6} fill="#FFE08A" />)}
    <rect x={40} y={70} width={190} height={70} rx={14} fill="#E2574C" />
    <rect x={-300} y={-200} width={600} height={400} rx={30} fill="#D5E6F2" opacity={0.25 * lid} />
    {word && (
      <g>
        <rect x={-180} y={-190} width={360} height={84} rx={16} fill="#2F80ED" />
        <FitWord x={0} y={-132} text="lunchly" w={300} size={56} color="#FFFFFF" weight={800} />
      </g>
    )}
  </g>
);

/** A cartoon cheese wedge with green spots. Centred. */
const Cheese: React.FC<{ s?: number; mold?: number }> = ({ s = 1, mold = 1 }) => (
  <g transform={`scale(${s})`}>
    <path d="M-120,60 L120,60 L120,-20 L-120,-60 Z" fill="#F2C14E" />
    <path d="M-120,-60 L120,-20 L60,-70 Z" fill="#FFE08A" />
    {[[-70, 10], [20, 30], [80, 0]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={12} fill="#D9A83A" />)}
    {[[-40, -10, 20], [50, 20, 16], [-90, 40, 14], [90, 40, 10]].map(([x, y, r], i) => <circle key={`m${i}`} cx={x} cy={y} r={r * mold} fill="#6E9E4A" opacity={0.85} />)}
  </g>
);

/** A cocoa tree with pods on the trunk. Origin = base. */
const CocoaTree: React.FC<{ s?: number; f: number; seed: number }> = ({ s = 1, f, seed }) => (
  <g transform={`scale(${s})`}>
    <path d="M-16,0 Q-22,-160 -6,-300 L14,-300 Q2,-160 16,0 Z" fill="#6B4A33" />
    <g transform={`rotate(${1.5 * Math.sin(f / 70 + seed)},0,-300)`}>
      {[[-90, -330, 120], [60, -360, 130], [0, -420, 120], [-30, -300, 100], [100, -300, 90]].map(([x, y, r], i) => <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.7} fill={i % 2 ? "#3F7A3A" : "#2E6630"} />)}
    </g>
    {[[-14, -120, "#E8A33D"], [14, -170, "#C9632E"], [-12, -220, "#E8C04A"]].map(([x, y, c], i) => (
      <ellipse key={`p${i}`} cx={x as number} cy={y as number} rx={16} ry={30} fill={c as string} transform={`rotate(${i % 2 ? 20 : -20},${x},${y})`} />
    ))}
  </g>
);

/** A small backpack on a hook. Origin = hook. */
const Pack: React.FC<{ c: string; f: number; seed: number }> = ({ c, f, seed }) => (
  <g transform={`rotate(${2 * Math.sin(f / 50 + seed)})`}>
    <circle r={6} fill="#5A606C" />
    <path d="M-30,10 Q0,-14 30,10" stroke={shade(c, -0.3)} strokeWidth={8} fill="none" />
    <rect x={-46} y={8} width={92} height={110} rx={26} fill={c} />
    <rect x={-32} y={60} width={64} height={44} rx={12} fill={shade(c, -0.15)} />
    <rect x={-46} y={8} width={20} height={110} rx={10} fill="#FFFFFF" opacity={0.15} />
  </g>
);

/** A water drop icon. Centred. */
const Drop: React.FC<{ s?: number; c?: string }> = ({ s = 1, c = "#5BB8F0" }) => (
  <g transform={`scale(${s})`}>
    <path d="M0,-90 Q60,-10 60,30 Q60,90 0,90 Q-60,90 -60,30 Q-60,-10 0,-90 Z" fill={c} />
    <ellipse cx={-22} cy={30} rx={12} ry={24} fill="#FFFFFF" opacity={0.45} />
  </g>
);

// ------------------------------------------------------------------ sets
/** The split stage: cool critics on the left, warm on the right. */
const splitStage = (f: number, id: string, warmO = 1, all = false): Planes & { floor: number } => {
  const floor = 860;
  const coolC = all ? shade(C.warm, -0.25) : C.cool, coolF = all ? shade(C.warm, -0.55) : "#22304A";
  return {
    bg: "#1E2A3A",
    floor,
    far: (
      <g>
        <rect x={-900} y={-600} width={1860} height={2400} fill={coolC} />
        <rect x={960} y={-600} width={1960} height={2400} fill={shade(C.warm, -0.25)} opacity={warmO} />
        <rect x={960} y={-600} width={1960} height={2400} fill={C.cool} opacity={1 - warmO} />
        <Bloom id={`${id}-c`} x={440} y={400} r={800} color={C.frost} o={0.3} />
        <Bloom id={`${id}-w`} x={1480} y={400} r={800} color="#FFD98A" o={0.35 * warmO} />
      </g>
    ),
    back: (
      <g>
        {[0, 1].map((r) => (
          <path key={r} d={`M-900,${700 + r * 60} ${Array.from({ length: 26 }, (_, k) => `L${-900 + k * 160},${640 + r * 60 - 120 * rand(k, r + 3)}`).join(" ")} L3000,${700 + r * 60} L3000,1400 L-900,1400 Z`} fill={r ? "#22304A" : "#2B3B58"} opacity={0.8} />
        ))}
        {!all && <rect x={952} y={-600} width={16} height={1470} fill="#F1EFEA" opacity={0.25} />}
      </g>
    ),
    mid: (
      <g>
        <rect x={-900} y={floor} width={1860} height={800} fill={coolF} />
        <rect x={960} y={floor} width={1960} height={800} fill={shade(C.warm, -0.55)} opacity={warmO} />
        <rect x={960} y={floor} width={1960} height={800} fill="#22304A" opacity={1 - warmO} />
        <rect x={-900} y={floor} width={3800} height={10} fill="#FFFFFF" opacity={0.15} />
      </g>
    ),
  };
};

/** A school cafeteria: tiled wall, high windows, a long table with trays. */
const cafeteria = (f: number, id: string): Planes & { floor: number } => {
  const floor = 900;
  return {
    bg: "#DDE6EA",
    floor,
    far: (
      <g>
        <rect x={-900} y={-600} width={3800} height={2400} fill="#DDE6EA" />
        {Array.from({ length: 9 }, (_, i) => (
          <g key={i}>
            <rect x={-600 + i * 400} y={40} width={260} height={200} rx={10} fill="#BFE0F2" />
            <rect x={-470 + i * 400} y={40} width={8} height={200} fill="#F1EFEA" />
            <Bloom id={`${id}-w${i}`} x={-470 + i * 400} y={300} r={260} color="#FFFFFF" o={0.3} />
          </g>
        ))}
      </g>
    ),
    back: (
      <g>
        <rect x={-900} y={360} width={3800} height={floor - 360} fill="#A9CBB8" />
        {Array.from({ length: 50 }, (_, i) => <rect key={i} x={-900 + i * 80} y={360} width={2} height={floor - 360} fill="#FFFFFF" opacity={0.35} />)}
        {Array.from({ length: 8 }, (_, j) => <rect key={`h${j}`} x={-900} y={360 + j * 70} width={3800} height={2} fill="#FFFFFF" opacity={0.35} />)}
        <rect x={-900} y={350} width={3800} height={14} fill="#7FA893" />
        <rect x={-900} y={floor} width={3800} height={800} fill="#C9CED8" />
        <Floor id={`${id}-fl`} y={floor} color="#D5DAE3" kind="tile" />
      </g>
    ),
  };
};

/** A Ghana village: warm sky, cocoa trees, houses, a new school with a porch of hooks, a well. */
const village = (f: number, id: string, opt: { school?: boolean; well?: boolean } = {}): Planes & { floor: number } => {
  const { school = true, well = true } = opt;
  const floor = 880;
  return {
    bg: "#F6C48A",
    floor,
    far: (
      <g>
        <VGrad id={`${id}-sky`} y={-800} h={1700} top="#8FC3E0" bottom="#FBE3C3" />
        <Bloom id={`${id}-sun`} x={1500} y={240} r={600} color="#FFF4C4" o={0.6} />
        {Array.from({ length: 5 }, (_, i) => <ellipse key={i} cx={-200 + i * 600 + 30 * Math.sin(f / 200 + i)} cy={140 + 50 * rand(i, 2)} rx={200} ry={30} fill="#FFFFFF" opacity={0.6} />)}
        <path d={`M-900,700 ${Array.from({ length: 24 }, (_, i) => `L${-900 + i * 170},${600 + 50 * Math.sin(i * 1.1)}`).join(" ")} L3000,700 L3000,900 L-900,900 Z`} fill="#7FA86A" opacity={0.7} />
      </g>
    ),
    back: (
      <g>
        {Array.from({ length: 12 }, (_, i) => <g key={i} transform={`translate(${-700 + i * 330 + 60 * rand(i, 4)},760)`}><CocoaTree s={0.8 + 0.3 * rand(i, 5)} f={f} seed={i} /></g>)}
        {[[-300, "#C98F6A"], [2100, "#B57A55"]].map(([x, c], i) => (
          <g key={`h${i}`} transform={`translate(${x as number},790)`}>
            <rect x={-160} y={-200} width={320} height={200} fill={c as string} />
            <path d="M-190,-200 L0,-290 L190,-200 Z" fill="#9AA3B5" />
            <rect x={-40} y={-120} width={80} height={120} fill="#5A3C28" />
          </g>
        ))}
        <rect x={-900} y={780} width={3800} height={300} fill="#D9A877" />
      </g>
    ),
    mid: (
      <g>
        {school && (
          <g transform="translate(960,860)">
            {/* the new school: a long building with a porch and a row of hooks */}
            <rect x={-560} y={-380} width={1120} height={380} fill="#F4EBD9" />
            <rect x={-560} y={-380} width={120} height={380} fill="#FFFFFF" opacity={0.25} />
            <path d="M-620,-380 L620,-380 L560,-460 L-560,-460 Z" fill="#2F80ED" />
            <path d="M-620,-380 L620,-380 L620,-366 L-620,-366 Z" fill="#1F6AD0" />
            {[-380, -140, 140, 380].map((x) => <rect key={x} x={x - 70} y={-320} width={140} height={110} rx={6} fill="#8FC3E0" />)}
            {[-380, -140, 140, 380].map((x) => <rect key={`f${x}`} x={x - 74} y={-324} width={148} height={8} fill="#C9B48A" />)}
            <rect x={-60} y={-180} width={120} height={180} fill="#5A3C28" />
            <rect x={-560} y={-196} width={1120} height={10} fill="#C9B48A" />
          </g>
        )}
        {well && (
          <g transform="translate(1520,900)">
            <rect x={-110} y={-120} width={220} height={120} rx={10} fill="#C9CED8" />
            <rect x={-110} y={-120} width={220} height={20} rx={10} fill="#E9EEF2" />
            <rect x={-10} y={-260} width={20} height={150} fill="#3A6EA5" />
            <path d="M10,-240 L90,-240 L90,-200" stroke="#3A6EA5" strokeWidth={18} fill="none" />
            <rect x={-80} y={-276} width={160} height={16} rx={8} fill="#3A6EA5" transform={`rotate(${14 * Math.sin(f / 14)},0,-268)`} />
          </g>
        )}
        <rect x={-900} y={floor} width={3800} height={800} fill="#D2A06E" />
        <Floor id={`${id}-fl`} y={floor} color="#D9A877" kind="concrete" />
      </g>
    ),
    fg: (
      <g transform={`translate(-80,-40) rotate(${2 * Math.sin(f / 60)},0,0)`}>
        <path d="M-200,80 Q200,120 420,260" stroke="#5A3C28" strokeWidth={30} fill="none" />
        {[[120, 120, "#E8A33D"], [260, 170, "#C9632E"], [340, 230, "#E8C04A"]].map(([x, y, c], i) => <ellipse key={i} cx={x as number} cy={(y as number) + 50} rx={34} ry={60} fill={c as string} />)}
        {[[40, 60], [200, 70], [330, 150]].map(([x, y], i) => <ellipse key={`l${i}`} cx={x} cy={y} rx={120} ry={46} fill="#2E6630" transform={`rotate(${-20 + i * 15},${x},${y})`} />)}
      </g>
    ),
  };
};

// ------------------------------------------------------------------ beats
export const CH12: Beats = {
  // the split stage: cool critics left, warm executives right, a blank counter in the middle
  s132: (lf, { dur }) => {
    const S = splitStage(lf, "sp132");
    const k = drift(dur, [960, 560, 1.0], [960, 560, 1.08]);
    return (
      <Shot f={lf} k={k} id="sp132" bg={S.bg} far={S.far} back={S.back} mid={S.mid} air={<Motes2 f={lf} n={20} o={0.3} color="#FFFFFF" />}>
        {[0, 1].map((i) => (
          <PillCharacter key={i} d={CREW(i + 7)} f={lf} x={260 + i * 250} y={S.floor + 30} scale={0.95} facing={1}
            act={{ seed: 1321 + i, expr: [[0, "angry"]], gest: [[0, "fold"]], look: [[0, 0.6, 0]] }} />
        ))}
        {[0, 1].map((i) => (
          <PillCharacter key={`e${i}`} d={EXEC(i + 2)} f={lf} x={1410 + i * 250} y={S.floor + 30} scale={0.95} facing={-1}
            act={{ seed: 1325 + i, expr: [[0, "earnest"]], gest: [[0, "clasp"]], look: [[0, -0.6, 0]] }} />
        ))}
        <CounterOnPlinth x={960} y={300} s={0.5} value={null} digits={9} id="od132" />
      </Shot>
    );
  },

  // a thumbnail on a fishing hook dangles in front of frowning critics with pictogram placards
  s133: (lf, { dur }) => {
    const S = stage(lf, "st133", { top: "#1E2A3A", bottom: C.cool, floor: "#22304A", cards: ["#2B3B58", "#22304A"], spot: [960, 300], spotColor: C.frost, skyline: "none", floorY: 860 });
    const k = drift(dur, [960, 520, 1.04], [960, 520, 1.12]);
    const sway = 8 * Math.sin(lf / 22);
    const drop = E.outBack(clamp((lf - 4) / 30));
    return (
      <Shot f={lf} k={k} id="st133" bg={S.bg} far={S.far} back={S.back} mid={S.mid}>
        <g transform={`translate(960,${-200 + 260 * drop}) rotate(${sway},0,-200)`}>
          <path d="M0,-400 L0,240" stroke="#F1EFEA" strokeWidth={4} />
          <path d="M0,240 L0,290 Q0,330 -30,330 Q-56,330 -56,300" stroke="#C9CED8" strokeWidth={10} fill="none" strokeLinecap="round" />
          <g transform="translate(0,150) rotate(-4)"><Thumb w={420} h={236} seed={1} /></g>
        </g>
        {[0, 1, 2].map((i) => {
          const x = [330, 960, 1590][i];
          const icon = (["down", "hook", "loud"] as const)[i];
          return (
            <PillCharacter key={i} d={CREW(i + 7)} f={lf} x={x} y={1000} scale={1.1} facing={i === 2 ? -1 : 1} rightProp={i === 1 ? undefined : <g transform="rotate(180) scale(0.85)"><Placard icon={icon} /></g>}
              act={{ seed: 1331 + i, expr: [[0, "angry"], [80 + i * 10, "sad"]], gest: [[0, i === 1 ? "fold" : "raise"]], look: [[0, i === 0 ? 0.6 : i === 2 ? -0.6 : 0, -0.8]], turn: [[0, i === 1 ? 0 : i === 0 ? 0.3 : -0.3]] }} />
          );
        })}
      </Shot>
    );
  },

  // a wall of thumbnails gets louder and faster while a volume knob turns up
  "s133.pushed": (lf, { dur }) => {
    const k = drift(dur, [960, 540, 1.16], [960, 540, 1.0]);
    const up = E.inCubic(clamp(lf / dur));
    const sh = shake(lf, Math.round(dur * 0.6), 6 * up, 60);
    return (
      <Shot f={lf} k={k} id="tw133" bg="#1E2A3A" far={<rect x={-900} y={-600} width={3800} height={2400} fill="#1E2A3A" />}>
        <g transform={`translate(${sh.x ?? 0},${sh.y ?? 0})`}>
          {Array.from({ length: 6 }, (_, r) => Array.from({ length: 9 }, (_, c) => {
            const i = r * 9 + c;
            const rate = 4 + 30 * up;
            const seed = Math.floor((lf * (1 + 0.2 * rand(i, 2))) / Math.max(4, 60 - 54 * up) + i * 3);
            const pulse = 1 + 0.06 * up * Math.sin(lf / rate + i);
            return (
              <g key={i} transform={`translate(${-240 + c * 300},${40 + r * 200}) scale(${pulse})`}>
                <Thumb w={270} h={152} seed={seed} face={rand(seed, 7) > 0.4} />
              </g>
            );
          }))}
          <rect x={-900} y={-600} width={3800} height={2400} fill="#000" opacity={0.25} />
          <g transform="translate(960,540)">
            <circle r={200} fill="#000" opacity={0.3} transform="translate(10,14)" />
            {Array.from({ length: 11 }, (_, i) => {
              const a = -225 + i * 27;
              const on = i / 10 <= up + 0.05;
              return <rect key={i} x={-8} y={-250} width={16} height={36} rx={6} fill={on ? (i > 7 ? "#E2574C" : C.warm) : "#5A606C"} transform={`rotate(${a + 90})`} />;
            })}
            <circle r={190} fill="#2B3242" />
            <circle r={160} fill="#3A3F52" />
            <g transform={`rotate(${-135 + 270 * up})`}><rect x={-10} y={-150} width={20} height={70} rx={10} fill="#F1EFEA" /></g>
          </g>
        </g>
      </Shot>
    );
  },

  // a lunch-kit box "lunchly"; a calendar "late 2024"
  s134: (lf, { dur }) => {
    const S = tableTop(lf, "tt134", { wood: "#B8875A", light: "#FFE9C2" });
    const k = drift(dur, [960, 560, 1.02], [960, 560, 1.1]);
    const land = E.outBack(clamp((lf - 4) / 22));
    const cal = E.outBack(clamp((lf - 30) / 20));
    return (
      <Shot f={lf} k={k} id="tt134" bg={S.bg} far={S.far} back={S.back}>
        {[0, 1].map((i) => <rect key={i} x={140 + i * 1300} y={680} width={420} height={300} rx={20} fill="#9AA3B5" opacity={0.5} />)}
        <g transform={`translate(1560,${170 - (1 - cal) * 120}) rotate(${4 - (1 - cal) * 8}) scale(0.85)`} opacity={clamp(cal * 3)}>
          <rect x={-140} y={16} width={300} height={340} rx={14} fill="#000" opacity={0.2} />
          <Calendar lines={["late", "2024"]} />
        </g>
        <g transform={`translate(820,${600 - (1 - land) * 160}) rotate(${-4 + 4 * (1 - land)}) scale(${1.25 + 0.15 * (1 - land)})`}><LunchKit /></g>
      </Shot>
    );
  },

  // three silhouettes hold up the box like a trophy; camera flashes
  "s134.launched": (lf, { dur }) => {
    const S = stage(lf, "st134", { top: "#1E2A3A", bottom: "#3B5B7A", floor: "#22304A", cards: ["#2B3B58", "#22304A"], spot: [960, 360], spotColor: "#FFFFFF", skyline: "none", floorY: 860 });
    const k = drift(dur, [960, 520, 1.06], [960, 520, 1.14]);
    const sil: [string, number] = ["#141A26", 0.96];
    const flash = (t: number) => Math.exp(-Math.max(0, lf - t) / 4) * (lf >= t ? 1 : 0);
    const fl = flash(30) + flash(80) + flash(120);
    const xs = [540, 960, 1380];
    const ds = [CREW(0), J6, CREW(5)];
    return (
      <Shot f={lf} k={k} id="st134" bg={S.bg} far={S.far} back={S.back} mid={S.mid}>
        <Bloom id="st134-bk" x={960} y={480} r={700} color="#CFE0FF" o={0.6} />
        {xs.map((x, i) => (
          <PillCharacter key={i} d={{ ...ds[i], id: `sil${i}` }} f={lf} x={x} y={900} scale={1.15} facing={i === 2 ? -1 : 1} tint={sil} 
            act={{ seed: 1341 + i, expr: [[0, "proud"]], gest: [[0, "cheer"]], look: [[0, 0, 0]] }} />
        ))}
        <g transform={`translate(960,${330 + 8 * Math.sin(lf / 18)}) rotate(${-4 + 2 * Math.sin(lf / 25)}) scale(0.62)`}><LunchKit /></g>
        <rect x={-900} y={-600} width={3800} height={2400} fill="#FFFFFF" opacity={0.35 * fl} />
      </Shot>
    );
  },

  // two parents read the label with concern and shake their heads
  "s134.drew": (lf, { dur }) => {
    const S = cafeteria(lf, "cf134");
    const k = drift(dur, [960, 560, 1.12], [960, 560, 1.2]);
    const kit = <g transform="rotate(180) translate(0,30) scale(0.26)"><LunchKit word={false} /></g>;
    return (
      <Shot f={lf} k={k} id="cf134" bg={S.bg} far={S.far} back={S.back}>
        <PillCharacter d={PARENT(0)} f={lf} x={760} y={S.floor} scale={1.25} facing={1} rightProp={kit}
          act={{ seed: 1351, expr: [[0, "curious"], [60, "nervous"], [120, "sad"]], gest: [[0, "hold"]], look: [[0, 0.6, 0.6]], turn: [[0, 0.1], [130, -0.2], [145, 0.2], [160, -0.2], [175, 0.1]] }} />
        <PillCharacter d={PARENT(1)} f={lf} x={1160} y={S.floor} scale={1.2} facing={-1}
          act={{ seed: 1352, expr: [[0, "curious"], [50, "angry"]], gest: [[0, "rest"], [40, "hips"]], look: [[0, -0.8, 0.5]], turn: [[0, -0.2], [110, 0.2], [125, -0.2], [140, 0.1]] }} />
        <g transform="translate(960,1060)">
          <rect x={-900} y={-90} width={1800} height={30} rx={10} fill="#E9E6E0" />
          <rect x={-860} y={-60} width={1720} height={140} fill="#B5BBC7" />
          {[-600, -200, 200, 600].map((x) => <rect key={x} x={x - 140} y={-110} width={280} height={24} rx={8} fill="#9AA3B5" />)}
        </g>
      </Shot>
    );
  },

  // a phone post with a cartoon cheese icon with green spots; a thumb scrolls
  "s134.about": (lf, { dur }) => {
    const S = tableTop(lf, "tt134b", { wood: "#3B2F2A", light: "#CFE0FF" });
    const k = drift(dur, [960, 540, 1.06], [960, 540, 1.14]);
    const scroll = 260 * E.outCubic(clamp((lf - 4) / 40));
    const mold = E.outCubic(clamp((lf - 30) / 40));
    return (
      <Shot f={lf} k={k} id="tt134b" bg={S.bg} far={S.far} back={S.back}>
        <g transform="translate(960,540) rotate(3)">
          <Phone id="ph134" w={480} h={940} screen="#F4F5F8">
            <g transform={`translate(0,${260 - scroll})`}>
              {[-1, 0, 1].map((j) => (
                <g key={j} transform={`translate(0,${j * 560})`}>
                  <circle cx={-170} cy={-230} r={26} fill="#9AA3B5" />
                  <rect x={-130} y={-244} width={180} height={14} rx={7} fill="#C9CED8" />
                  <rect x={-210} y={-190} width={420} height={320} rx={20} fill={j === 0 ? "#FFF4DC" : "#E1E4EA"} />
                  {j === 0 && <g transform="translate(0,-30)"><Cheese s={1.2} mold={mold} /></g>}
                  <rect x={-210} y={150} width={300} height={14} rx={7} fill="#C9CED8" />
                </g>
              ))}
            </g>
          </Phone>
        </g>
        <InsertHand x={1100} y={820 - 60 * Math.sin(Math.min(1, lf / 40) * Math.PI)} rot={-35} shape="point" sleeve="#B5651D" cuff="#B5651D" skin={P.skinFair} />
      </Shot>
    );
  },

  // the empty desert stage, cots folded
  s135: (lf, { dur }) => {
    const S = desertStage(lf, "ds135", { harsh: 0.2 });
    const k = drift(dur, [760, 520, 1.04], [1160, 520, 1.04]);
    return (
      <Shot f={lf} k={k} id="ds135" bg={S.bg} far={S.far} back={S.back} mid={S.mid} air={<Motes2 f={lf} n={40} o={0.3} color="#F4E3C3" />}>
        {[300, 1500].map((x, j) => (
          <g key={j} transform={`translate(${x},${S.floor + 60})`}>
            {Array.from({ length: 5 }, (_, i) => <g key={i} transform={`translate(${(i % 2) * 20},${-i * 30}) scale(0.6,0.4)`}><Cot /></g>)}
          </g>
        ))}
        {Array.from({ length: 6 }, (_, i) => (
          <path key={i} d={`M${-200 + ((lf * 4 + i * 400) % 2400)},${S.floor + 40 + i * 20} q60,-20 120,0`} stroke="#F4E3C3" strokeWidth={3} fill="none" opacity={0.3} />
        ))}
      </Shot>
    );
  },

  // the lawsuit folder, still open; a calendar's blank pages flip past
  "s135.human": (lf, { dur }) => {
    const S = tableTop(lf, "tt135", { wood: "#3B2F2A", light: "#D5DEE7" });
    const k = drift(dur, [960, 540, 1.06], [960, 540, 1.12]);
    const flip = (lf % 30) / 30;
    return (
      <Shot f={lf} k={k} id="tt135" bg={S.bg} far={S.far} back={S.back}>
        <g transform="translate(800,600) rotate(-3)">
          <g transform="translate(-20,20)"><Folder w={720} h={540} color="#E7C98A" thick={3} /></g>
          <rect x={-320} y={-230} width={640} height={460} rx={10} fill="#F7F5F0" />
          {Array.from({ length: 10 }, (_, i) => <rect key={i} x={-270} y={-180 + i * 38} width={420 + 100 * rand(i, 2)} height={10} rx={5} fill="#C9CED8" />)}
        </g>
        <g transform="translate(1480,210) scale(0.8)">
          <rect x={-140} y={16} width={300} height={340} rx={14} fill="#000" opacity={0.2} />
          <rect x={-150} y={0} width={300} height={340} rx={14} fill="#F7F1E3" />
          <rect x={-150} y={0} width={300} height={82} rx={14} fill="#E2574C" />
          <g transform={`translate(0,82) scale(1,${Math.cos(flip * Math.PI)})`}>
            <rect x={-150} y={0} width={300} height={250} rx={10} fill={flip < 0.5 ? "#F7F1E3" : "#E9E2D0"} />
          </g>
          {[-90, 0, 90].map((x) => <rect key={x} x={x - 6} y={-16} width={12} height={36} rx={6} fill="#5A606C" />)}
        </g>
      </Shot>
    );
  },

  // the investigation report with a price tag tied to it and a question mark
  "s135.and": (lf, { dur }) => {
    const S = tableTop(lf, "tt135b", { wood: "#3B2F2A", light: "#D5DEE7" });
    const k = drift(dur, [960, 540, 1.02], [960, 540, 1.1]);
    const swing = 10 * Math.exp(-lf / 50) * Math.sin(lf / 8);
    return (
      <Shot f={lf} k={k} id="tt135b" bg={S.bg} far={S.far} back={S.back}>
        <g transform="translate(800,560) rotate(-2)">
          {[3, 2, 1].map((i) => <rect key={i} x={-340 + i * 8} y={-420 + i * 10} width={680} height={860} rx={10} fill={i % 2 ? "#E9E6E0" : "#F1EFEA"} />)}
          <rect x={-340} y={-420} width={680} height={860} rx={10} fill="#F7F5F0" />
          <rect x={-340} y={-420} width={680} height={100} rx={10} fill={C.cool} />
          {Array.from({ length: 14 }, (_, i) => <rect key={i} x={-280} y={-260 + i * 44} width={460 + 100 * rand(i, 6)} height={10} rx={5} fill="#C9CED8" />)}
          <circle cx={220} cy={330} r={60} fill="#C9A24A" opacity={0.85} />
          <circle cx={220} cy={330} r={44} fill="none" stroke="#FFF4C4" strokeWidth={4} />
        </g>
        <path d="M1110,200 Q1200,240 1260,300" stroke="#E9E2D0" strokeWidth={5} fill="none" />
        <g transform={`translate(1470,380) rotate(${-20 + swing})`}><PriceTag text="?" w={260} h={170} color="#F7E7B4" /></g>
      </Shot>
    );
  },

  // the executives step forward on the warm side, palms up
  s136: (lf, { dur }) => {
    const S = splitStage(lf, "sp136", 1, true);
    const k = drift(dur, [1380, 540, 1.06], [1420, 540, 1.16]);
    const step = E.inOutCubic(clamp((lf - 10) / 50));
    return (
      <Shot f={lf} k={k} id="sp136" bg={S.bg} far={S.far} back={S.back} mid={S.mid} air={<Motes2 f={lf} n={20} o={0.3} color="#FFE2A0" />}>
        {[0, 1, 2].map((i) => {
          const x = 1100 + i * 310;
          return (
            <PillCharacter key={i} d={EXEC(i + 1)} f={lf} x={x} y={S.floor + 30 + 50 * step} scale={1.05 + 0.08 * step} facing={-1}
              act={{ seed: 1361 + i, expr: [[0, "earnest"], [70, "happy"]], gest: [[0, "rest"], [50 + i * 6, "present"]], look: [[0, -0.6, 0], [80, 0, 0]] }} />
          );
        })}
      </Shot>
    );
  },

  // the counter "$40,000,000+" with a water drop and a plaque "team water"
  s137: (lf, { dur, T }) => {
    const S = counterStage(lf, "cs137", { top: "#0E2A3A", bottom: "#1F5A7A", cards: ["#1F4A66", "#183C55", "#123046"], floor: "#0E2A3A", spot: "#5BB8F0", lights: "#9CDCFF" });
    const k = drift(dur, [960, 520, 1.0], [960, 520, 1.06]);
    const t1 = Math.max(40, T.find(137, "million"));
    const v = Math.round(40000000 * E.outCubic(clamp((lf - 6) / Math.max(30, t1 - 6))) / 100000) * 100000;
    const pl = E.outBack(clamp((lf - 30) / 24));
    return (
      <Shot f={lf} k={k} id="cs137" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg}>
        <g transform="translate(960,360) scale(0.6)">
          <Odometer id="od137" value={v} digits={8} prefix="$" suffix="+" housing="#1F4A66" glow={clamp((lf - t1) / 20)} />
        </g>
        <g transform={`translate(330,${420 + 8 * Math.sin(lf / 20)})`}><Drop s={1.2} /></g>
        <g transform={`translate(960,${680 + 60 * (1 - pl)})`} opacity={clamp(pl * 2)}>
          <rect x={-260} y={-60} width={520} height={120} rx={16} fill="#E9F4FA" />
          <rect x={-260} y={-60} width={520} height={18} rx={9} fill="#FFFFFF" opacity={0.6} />
          <FitWord x={0} y={22} text="team water" w={440} size={64} color="#1F5A7A" weight={800} />
        </g>
      </Shot>
    );
  },

  // a new well in the village; people fill jugs; a calendar "2025"
  "s137.raised": (lf, { dur }) => {
    const S = village(lf, "vg137", { school: false, well: true });
    const k = drift(dur, [1240, 620, 1.1], [1240, 540, 1.0]);
    const pour = (lf % 60) / 60;
    return (
      <Shot f={lf} k={k} id="vg137" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg} air={<Motes2 f={lf} n={20} o={0.3} color="#FFF4C4" />}>
        <g transform="translate(980,620)">
          <rect x={-8} y={0} width={16} height={260} fill="#8A6A4E" />
          <g transform="translate(0,-210) scale(0.62)"><rect x={-140} y={16} width={300} height={340} rx={14} fill="#000" opacity={0.2} /><Calendar lines={["2025"]} /></g>
        </g>
        <path d={`M1610,700 L1610,${740 + 20 * pour}`} stroke="#5BB8F0" strokeWidth={10} strokeLinecap="round" />
        <g transform="translate(1610,800)"><path d="M-40,-50 L40,-50 L50,30 L-50,30 Z" fill="#F2C14E" /><rect x={-40} y={-50 + 80 * (1 - pour)} width={80} height={80 * pour} fill="#5BB8F0" opacity={0.6} /></g>
        {[0, 1, 2].map((i) => {
          const x = [1340, 1840, 2040][i];
          return (
            <PillCharacter key={i} d={VILLAGER(i)} f={lf} x={x} y={S.floor + 40} scale={1.0} facing={i ? -1 : 1}
              act={{ seed: 1371 + i, expr: [[0, "happy"], [80, "joy"]], gest: [[0, i === 0 ? "explain" : "rest"], [100, "cheer"]], look: [[0, i ? -0.6 : 0.6, 0.2]] }} />
          );
        })}
        {[0, 1].map((i) => <g key={`j${i}`} transform={`translate(${1440 + i * 500},${S.floor + 40})`}><path d="M-34,-70 L34,-70 L40,0 L-40,0 Z" fill={["#2F80ED", "#E2574C"][i]} /><rect x={-14} y={-90} width={28} height={22} rx={6} fill={["#1F6AD0", "#C9433A"][i]} /></g>)}
      </Shot>
    );
  },

  // fly-in to a pin "ghana" with its flag
  s138: (lf, { dur }) => {
    const g = MB_PLACE.ghana;
    const v = gview(lf, [[0, -30, 30, 420], [Math.round(dur * 0.8), g[0] + 3, g[1] - 1, 2300], [dur + 30, g[0] + 3.5, g[1] - 1, 2600]], E.inOutCubic);
    return <WGlobe f={lf} {...v} night={false} id="g-s138" pins={[{ at: g, t: Math.round(dur * 0.5), label: "ghana", flag: "gh", side: 1 }]} />;
  },

  // a new school among cocoa trees; small backpacks hang on hooks (no children drawn)
  "s138.aimed": (lf, { dur }) => {
    const S = village(lf, "vg138", { school: true, well: false });
    const k = drift(dur, [780, 560, 1.06], [1140, 560, 1.06]);
    const cols = ["#E2574C", "#2F80ED", "#F2C14E", "#3FA34D", "#7B5FC0", "#E8A33D", "#1FA2A6", "#E2574C"];
    return (
      <Shot f={lf} k={k} id="vg138" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg} air={<Motes2 f={lf} n={20} o={0.3} color="#FFF4C4" />}>
        {cols.map((c, i) => {
          const x = 960 - 500 + i * 140 + (i >= 4 ? 60 : -60);
          return <g key={i} transform={`translate(${x},${860 - 300})`}><Pack c={c} f={lf} seed={i} /></g>;
        })}
        {[1640, 2000].map((x, i) => <g key={i} transform={`translate(${x},${880})`}><CocoaTree s={1.1} f={lf} seed={i + 30} /></g>)}
      </Shot>
    );
  },

  // a standards team pins a checklist to the wall; they nod
  "s138.plus": (lf, { dur }) => {
    const S = hq(lf, "hq138", { scr: false, dusk: 0 });
    const k = drift(dur, [960, 520, 1.06], [960, 510, 1.14]);
    const pin = E.outBack(clamp((lf - 30) / 24));
    const ticks = (i: number) => E.outCubic(clamp((lf - 70 - i * 18) / 14));
    return (
      <Shot f={lf} k={k} id="hq138" bg={S.bg} far={S.far} back={S.back} mid={S.mid}>
        <g transform={`translate(960,${360 - 40 * (1 - pin)}) rotate(${2 - 4 * (1 - pin)})`} opacity={clamp(pin * 2)}>
          <rect x={-260} y={-230} width={520} height={460} rx={12} fill="#000" opacity={0.2} transform="translate(10,14)" />
          <rect x={-260} y={-230} width={520} height={460} rx={12} fill="#F7F5F0" />
          <rect x={-260} y={-230} width={520} height={60} rx={12} fill={C.green} />
          {[0, 1, 2, 3].map((i) => (
            <g key={i} transform={`translate(-180,${-110 + i * 90})`}>
              <rect x={-26} y={-26} width={52} height={52} rx={10} fill="none" stroke="#9AA3B5" strokeWidth={5} />
              <path d="M-14,0 L-2,14 L20,-14" stroke={C.green} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - ticks(i)} />
              <rect x={50} y={-8} width={240 + 60 * rand(i, 5)} height={16} rx={8} fill="#C9CED8" />
            </g>
          ))}
          <circle cx={0} cy={-236} r={14} fill="#E2574C" />
        </g>
        {[0, 1, 2, 3].map((i) => {
          const x = [440, 660, 1260, 1480][i];
          return (
            <PillCharacter key={i} d={EXEC(i)} f={lf} x={x} y={S.floor} scale={1.05} facing={i < 2 ? 1 : -1}
              act={{ seed: 1381 + i, expr: [[0, "earnest"], [90 + i * 10, "proud"]], gest: [[0, i === 1 ? "point" : "clasp"], [80, "rest"]], look: [[0, i < 2 ? 0.7 : -0.7, -0.4]], hop: [] }} />
          );
        })}
      </Shot>
    );
  },
};
