// Chapter 4, struggle and breakthrough (sentences 31-40): the 3 a.m. grind, the slow crawl to
// 100,000, a near-empty fridge, January 9, 2017 and the 40-hour count, the 24-hour upload limit,
// the counter roaring past 30,000,000, and effort as a magnet for attention.
import React from "react";
import { E, clamp, lerp, mixHex, rand, shade } from "../../lib/anim";
import { Beats } from "./beat";
import { FONT } from "../../style/tokens";
import { PillCharacter, PillDesign, pillHead } from "../putin/rig";
import { Planes, stage } from "../putin/sets";
import { Bloom, Floor, MiniClock, Motes2, Shot, VGrad, drift } from "../putin/shot";
import { Citizen, CITIZEN_COLORS, HAIRS, InsertHand } from "../putin/things";
import { CounterOnPlinth } from "./ch01";
import { J3 } from "./cast";
import { CH, P } from "./palette";
import { Calendar, Confetti, FitWord, ProgressBar, roll } from "./props";
import { BED, bedroom, counterStage, screenInsert, tableTop } from "./sets";

const G = CH.grind;

// ------------------------------------------------------------------ small props
/** A wall clock, origin = centre; hour hand angle from `h` hours, minute hand from the fraction. */
const WallClock: React.FC<{ r?: number; h: number; blur?: number }> = ({ r = 120, h, blur = 0 }) => {
  const ha = (h % 12) * 30;
  const ma = (h % 1) * 360;
  return (
    <g>
      <circle r={r + 14} fill="#3A3F52" />
      <circle r={r} fill="#F7F1E3" />
      {Array.from({ length: 12 }, (_, i) => <rect key={i} x={-4} y={-r + 10} width={8} height={i % 3 ? 14 : 26} rx={3} fill="#3A3F52" transform={`rotate(${i * 30})`} />)}
      {blur > 0 && <circle r={r * 0.82} fill="#3A3F52" opacity={0.08 * blur} />}
      <rect x={-7} y={-r * 0.5} width={14} height={r * 0.56} rx={7} fill="#22252E" transform={`rotate(${ha})`} />
      <rect x={-4} y={-r * 0.8} width={8} height={r * 0.86} rx={4} fill="#22252E" transform={`rotate(${ma})`} opacity={1 - 0.5 * blur} />
      <circle r={12} fill="#E2574C" />
    </g>
  );
};

/** An energy-drink can, origin = bottom centre. */
const Can: React.FC<{ s?: number; c?: string; tip?: number }> = ({ s = 1, c = "#3FA34D", tip = 0 }) => (
  <g transform={`rotate(${tip}) scale(${s})`}>
    <rect x={-22} y={-80} width={44} height={80} rx={8} fill={c} />
    <rect x={-22} y={-80} width={44} height={10} rx={5} fill="#C9CED8" />
    <rect x={-14} y={-60} width={10} height={50} rx={5} fill="#FFFFFF" opacity={0.25} />
  </g>
);

/** A camera on a tripod pointing right, origin = floor between the legs. */
const TripodCam: React.FC<{ f: number; rec?: number }> = ({ f, rec = 1 }) => (
  <g>
    {[-70, 0, 70].map((dx, i) => <path key={i} d={`M0,-330 L${dx},0`} stroke="#2B2F3A" strokeWidth={14} strokeLinecap="round" />)}
    <rect x={-12} y={-380} width={24} height={60} fill="#2B2F3A" />
    <g transform="translate(0,-420)">
      <rect x={-90} y={-60} width={170} height={110} rx={18} fill="#30343F" />
      <rect x={70} y={-40} width={70} height={70} rx={14} fill="#22252E" />
      <circle cx={140} cy={-5} r={30} fill="#1A1C22" />
      <circle cx={140} cy={-5} r={16} fill="#36C2F0" opacity={0.5} />
      <circle cx={-60} cy={-34} r={10} fill="#E2574C" opacity={rec * (0.5 + 0.5 * Math.round((Math.sin(f / 12) + 1) / 2))} />
      <rect x={-80} y={-90} width={60} height={30} rx={8} fill="#3A3F52" />
    </g>
  </g>
);

/** A four-leaf clover, origin = centre. */
const Clover: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <path d="M0,40 Q20,160 -30,240" stroke="#2E7D4F" strokeWidth={18} fill="none" strokeLinecap="round" />
    {[0, 90, 180, 270].map((a) => (
      <g key={a} transform={`rotate(${a + 45})`}>
        <path d="M0,0 C-70,-40 -80,-130 -20,-130 C0,-130 0,-110 0,-100 C0,-110 0,-130 20,-130 C80,-130 70,-40 0,0 Z" fill="#3FA34D" />
        <path d="M0,-10 L0,-100" stroke="#2E7D4F" strokeWidth={6} />
      </g>
    ))}
  </g>
);

/** A horseshoe magnet opening downward, origin = centre of the bend. */
export const Magnet: React.FC<{ s?: number; glow?: number; id: string }> = ({ s = 1, glow = 0, id }) => (
  <g transform={`scale(${s})`}>
    {glow > 0 && <Bloom id={`${id}-mg`} x={0} y={180} r={420} color={G.gold} o={0.45 * glow} />}
    <path d="M-150,200 L-150,0 A150,150 0 0 1 150,0 L150,200" stroke="#E2574C" strokeWidth={110} fill="none" />
    <path d="M-185,60 L-185,0 A185,185 0 0 1 -60,-175" stroke="#FFFFFF" strokeWidth={14} fill="none" opacity={0.25} strokeLinecap="round" />
    <rect x={-205} y={200} width={110} height={90} fill="#C9CED8" />
    <rect x={95} y={200} width={110} height={90} fill="#C9CED8" />
    <rect x={-205} y={200} width={110} height={16} fill="#FFFFFF" opacity={0.4} />
    <rect x={95} y={200} width={110} height={16} fill="#FFFFFF" opacity={0.4} />
  </g>
);

/** A glowing eye icon: the attention token. */
export const EyeIcon: React.FC<{ s?: number; o?: number }> = ({ s = 1, o = 1 }) => (
  <g transform={`scale(${s})`} opacity={o}>
    <circle r={34} fill={G.gold} opacity={0.3} />
    <path d="M-26,0 Q0,-24 26,0 Q0,24 -26,0 Z" fill="#FFFFFF" />
    <circle r={9} fill={P.pupil} />
  </g>
);

// ------------------------------------------------------------------ night kitchen
const nightKitchen = (f: number, id: string, opt: { fridge?: number } = {}): Planes & { floor: number; fridgeX: number } => {
  const floor = 920;
  const fridgeX = 520;
  const { fridge = 1 } = opt;
  return {
    bg: "#1B2030",
    floor,
    fridgeX,
    far: <rect x={-900} y={-600} width={3800} height={2400} fill="#1B2030" />,
    back: (
      <g>
        <rect x={-900} y={-600} width={3800} height={floor + 600} fill="#2A2F45" />
        {/* tiled backsplash */}
        {Array.from({ length: 8 }, (_, r) => Array.from({ length: 30 }, (_, c) => <rect key={`${r}-${c}`} x={800 + c * 60} y={420 + r * 40} width={56} height={36} rx={4} fill={shade("#3A4058", (r + c) % 2 ? 0.03 : -0.03)} />))}
        {/* cupboards */}
        {[0, 1, 2, 3].map((i) => <rect key={i} x={860 + i * 300} y={110} width={280} height={260} rx={10} fill="#353B52" stroke="#2A2F45" strokeWidth={8} />)}
        {/* window: night street light */}
        <rect x={1300} y={420} width={340} height={260} fill="#0D1220" />
        <Bloom id={`${id}-st`} x={1560} y={460} r={180} color="#FFB25A" o={0.35} />
        <rect x={1300} y={420} width={340} height={260} fill="none" stroke="#4A5068" strokeWidth={14} />
        <rect x={1466} y={420} width={10} height={260} fill="#4A5068" />
      </g>
    ),
    mid: (
      <g>
        <Floor id={`${id}-fl`} y={floor} color="#2B3045" kind="tile" />
        {/* counter */}
        <rect x={780} y={700} width={1600} height={floor - 700} fill="#3A4058" />
        <rect x={760} y={680} width={1640} height={30} rx={6} fill="#8A93A8" />
        {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={810 + i * 310} y={730} width={290} height={170} rx={8} fill="#353B52" />)}
        {/* fridge: the open door glows */}
        <rect x={fridgeX - 190} y={180} width={380} height={floor - 180} rx={24} fill="#C9CED8" />
        <rect x={fridgeX - 170} y={200} width={340} height={floor - 220} rx={14} fill="#F4F8FB" opacity={fridge} />
        <Bloom id={`${id}-fr`} x={fridgeX} y={520} r={520} color="#E9F6FF" o={0.45 * fridge} />
        {[360, 520, 680].map((y) => <rect key={y} x={fridgeX - 170} y={y} width={340} height={10} fill="#C9D3DE" opacity={fridge} />)}
        {/* one lonely item: a half bottle of ketchup */}
        <g transform={`translate(${fridgeX + 70},520)`} opacity={fridge}>
          <rect x={-20} y={-90} width={40} height={90} rx={12} fill="#E2574C" />
          <rect x={-10} y={-110} width={20} height={24} rx={4} fill="#F4F1EA" />
        </g>
        {/* the open door swung toward us */}
        <path d={`M${fridgeX - 190},180 L${fridgeX - 330},150 L${fridgeX - 330},${floor + 30} L${fridgeX - 190},${floor}`} fill="#B8BEC9" />
        <rect x={fridgeX - 300} y={420} width={20} height={200} rx={10} fill="#8A93A8" />
      </g>
    ),
    fg: (
      <g>
        <rect x={1500} y={1010} width={900} height={60} rx={8} fill="#22263A" />
        <rect x={1540} y={1070} width={30} height={200} fill="#22263A" />
      </g>
    ),
  };
};

/** A coin jar, origin = bottom centre; `coins` how many sit at the bottom. */
const CoinJar: React.FC<{ coins?: number; f: number }> = ({ coins = 5, f }) => (
  <g>
    <rect x={-80} y={-200} width={160} height={200} rx={30} fill="#BFE3F2" opacity={0.45} />
    <rect x={-70} y={-230} width={140} height={36} rx={8} fill="#8A93A8" />
    {Array.from({ length: coins }, (_, i) => <ellipse key={i} cx={-40 + (i % 4) * 26} cy={-16 - Math.floor(i / 4) * 12} rx={22} ry={8} fill={i % 2 ? P.gold : P.goldDeep} />)}
    <rect x={-60} y={-180} width={18} height={150} rx={9} fill="#FFFFFF" opacity={0.35 + 0.1 * Math.sin(f / 20)} />
  </g>
);

export const CH04: Beats = {
  // motif A at 3 a.m.: cans everywhere, the teen editing with tired eyes
  s31: (lf, { dur }) => {
    const tl = (
      <g>
        {[0, 1, 2].map((r) => <rect key={r} x={-140} y={-170 + r * 36} width={280} height={26} rx={4} fill="#22304E" />)}
        {[0, 1, 2].map((r) => Array.from({ length: 4 }, (_, i) => <rect key={`${r}-${i}`} x={-140 + ((i * 90 + r * 40 - lf * 0.6) % 320 + 320) % 320 - 20} y={-168 + r * 36} width={60 + rand(i, r) * 30} height={22} rx={4} fill={[P.monitor, "#F2B33D", "#3FA34D"][r]} opacity={0.8} />))}
        <rect x={-2 + 60 * Math.sin(lf / 40)} y={-180} width={4} height={120} fill="#E2574C" />
      </g>
    );
    const S = bedroom(lf, "bd31", { mode: "grind", cans: 7, screen: tl, nameTag: <g transform="translate(1790,330)"><MiniClock r={48} hour={3} /></g> });
    const k = drift(dur, [1000, 560, 1.06], [1060, 590, 1.2]);
    return (
      <Shot f={lf} k={k} id="bd31" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg} air={<Motes2 f={lf} n={14} o={0.2} color="#BFEFFF" />}>
        {S.laptop}
        <PillCharacter d={{ ...J3, bags: 0.7 }} f={lf} x={BED.chairX} y={BED.floor} scale={1.25} sit={1} facing={-1} tint={[P.monitor, 0.1]}
          act={{ seed: 311, expr: [[0, "tired"]], gest: [[0, "type"], [80, "think"]], look: [[0, 0.7, 0.4]], turn: [[0, 0.3]] }} />
        {S.deskFront}
      </Shot>
    );
  },

  // motif C: the counter crawls to 100,000 after years of waiting
  s32: (lf, { dur, T }) => {
    const S = counterStage(lf, "cs32", { top: G.night, bottom: G.slate, cards: ["#2A2F45", "#22263A", "#1B2030"], floor: "#161A2A", spot: G.steel, lights: G.gold });
    const k = drift(dur, [960, 520, 1.0], [960, 500, 1.06]);
    const tH = T.find(32, "100,000");
    const t1 = Math.max(60, tH + 6);
    const v = Math.round(roll(lf, 0, t1, 0, 100000, (t) => t * t * t));
    const settle = clamp((lf - t1) / 30);
    return (
      <Shot f={lf} k={k} id="cs32" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg} air={<Motes2 f={lf} n={20} o={0.25} />}>
        <CounterOnPlinth x={960} y={460} s={1.25} value={v} digits={6} id="od32" glow={settle} nudge={settle > 0 ? Math.exp(-(lf - t1) / 8) * Math.sin((lf - t1) * 1.3) : 0} />
      </Shot>
    );
  },

  // a calendar page "july 2016" with a small sticker star
  "s32.which": (lf, { dur, T }) => {
    const S = tableTop(lf, "tt32", { wood: "#6A5644", light: "#F7F1E3" });
    const k = drift(dur, [960, 540, 1.06], [960, 530, 1.14]);
    const tJ = T.find(32, "July") - 10;
    const star = E.outBack(clamp((lf - tJ) / 18));
    return (
      <Shot f={lf} k={k} id="tt32" bg={S.bg} far={S.far} back={S.back}>
        <g transform="translate(960,250) rotate(-3) scale(1.7)">
          <Calendar lines={["july", "2016"]} />
          <g transform={`translate(104,64) scale(${star}) rotate(${(1 - star) * -90})`}>
            <path d="M0,-44 L12,-14 L44,-12 L18,8 L28,40 L0,22 L-28,40 L-18,8 L-44,-12 L-12,-14 Z" fill={G.gold} />
            <path d="M0,-30 L6,-12 L-8,-4 Z" fill="#FFFFFF" opacity={0.5} />
          </g>
        </g>
        <InsertHand x={1230 + 400 * clamp((lf - tJ - 20) / 30)} y={560} rot={-120} sleeve={P.navyHoodie} cuff="#E9E6E0" skin={P.skinWarm} s={0.9} shape="pinch" />
      </Shot>
    );
  },

  // a near-empty fridge; the teen checks a jar with a few coins and sighs
  s33: (lf, { dur }) => {
    const S = nightKitchen(lf, "kt33");
    const k = drift(dur, [820, 560, 1.04], [1060, 560, 1.08]);
    const x = 1160, y = S.floor + 40;
    return (
      <Shot f={lf} k={k} id="kt33" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg}>
        <g transform="translate(1500,680)">
          <CoinJar coins={5} f={lf} />
        </g>
        <PillCharacter d={{ ...J3, bags: 0.6 }} f={lf} x={x} y={y} scale={1.25} facing={1} tint={["#E9F6FF", 0.06]}
          act={{ seed: 331, expr: [[0, "curious"], [70, "sad"], [130, "tired"]], gest: [[0, "rest"], [40, "show"], [110, "shrug"], [160, "rest"]], look: [[0, 0.8, 0.3], [90, -0.8, 0], [140, 0.4, 0.5]], turn: [[0, 0.3], [90, -0.3]] }} />
      </Shot>
    );
  },

  // a calendar page lands: "january 9, 2017"
  s34: (lf, { dur, T }) => {
    const S = tableTop(lf, "tt34", { wood: "#5A4636", light: "#FFE9C2" });
    const k = drift(dur, [960, 540, 1.0], [960, 540, 1.12]);
    const tJ = T.find(34, "January") - 16;
    const land = E.outCubic(clamp((lf - tJ) / 22));
    const bump = lf > tJ + 22 ? Math.exp(-(lf - tJ - 22) / 6) * Math.sin((lf - tJ - 22) * 1.3) * 6 : 0;
    return (
      <Shot f={lf} k={k} id="tt34" bg={S.bg} far={S.far} back={S.back}>
        <g transform={`translate(${960 + (1 - land) * 300},${250 - (1 - land) * 900 + bump}) rotate(${-3 + (1 - land) * -30}) scale(${1.7 + (1 - land) * 0.4})`}>
          <rect x={-140} y={16} width={300} height={340} rx={14} fill="#000" opacity={0.25 * land} />
          <Calendar lines={["january 9,", "2017"]} />
        </g>
      </Shot>
    );
  },

  // the teen faces a camera on a tripod and starts counting on his fingers
  s35: (lf, { dur }) => {
    const S = bedroom(lf, "bd35", { mode: "lamp", cans: 2 });
    const k = drift(dur, [1000, 580, 1.02], [1060, 600, 1.16]);
    const cnt = Math.floor(lf / 22);
    const g = (["raise", "explain", "point", "explainHi"] as const)[cnt % 4];
    return (
      <Shot f={lf} k={k} id="bd35" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg} air={<Motes2 f={lf} n={14} o={0.25} />}>
        {S.laptop}
        <PillCharacter d={J3} f={lf} x={BED.chairX} y={BED.floor} scale={1.25} sit={1} facing={-1}
          act={{ seed: 351, expr: [[0, "earnest"], [120, "proud"], [190, "earnest"]], gest: [[0, "rest"], [30, g]], talk: [[30, dur - 10]], look: [[0, -0.9, 0]], turn: [[0, -0.15]] }} />
        {S.deskFront}
        <g transform={`translate(560,${BED.floor + 120})`}>
          <TripodCam f={lf} />
        </g>
      </Shot>
    );
  },

  // the wall clock spins through 40 hours; the window cycles day and night; he wears down
  s36: (lf, { dur }) => {
    const p = clamp(lf / dur);
    const h = 9 + p * 40;
    const day = 0.5 + 0.5 * Math.cos(((h - 13) / 24) * Math.PI * 2);
    const sky = mixHex("#0D1220", "#8FC3E6", day);
    const k = drift(dur, [960, 540, 1.02], [960, 540, 1.08]);
    const d: PillDesign = { ...J3, bags: 0.3 + 0.6 * p };
    const hd = pillHead(d, 1360, 1300, 2.1);
    return (
      <Shot f={lf} k={k} id="ck36" bg="#222839"
        far={<rect x={-900} y={-600} width={3800} height={2400} fill="#1B2030" />}
        back={
          <g>
            <rect x={-900} y={-600} width={3800} height={2400} fill={mixHex("#222839", "#4A5068", day * 0.6)} />
            {/* window cycling day and night */}
            <rect x={220} y={180} width={520} height={560} fill={sky} />
            <circle cx={480 + 180 * Math.cos(((h - 6) / 24) * Math.PI * 2 + Math.PI)} cy={560 - 280 * Math.max(0, Math.sin(((h - 6) / 24) * Math.PI * 2))} r={44} fill="#FFE9A0" opacity={day} />
            <circle cx={480 + 160 * Math.cos(((h + 6) / 24) * Math.PI * 2 + Math.PI)} cy={560 - 260 * Math.max(0, Math.sin(((h + 6) / 24) * Math.PI * 2))} r={34} fill="#F4F1EA" opacity={1 - day} />
            <path d="M220,740 L320,620 L400,680 L520,560 L620,660 L740,600 L740,740 Z" fill={mixHex("#141A2C", "#4E7A4A", day)} />
            <rect x={220} y={180} width={520} height={560} fill="none" stroke="#4A5068" strokeWidth={22} />
            <rect x={470} y={180} width={16} height={560} fill="#4A5068" />
            <Bloom id="ck36-w" x={480} y={460} r={600} color={sky} o={0.3 * day} />
          </g>
        }
        mid={<g transform="translate(1080,330)"><WallClock r={170} h={h} blur={clamp((p - 0.05) * 6)} /></g>}>
        <PillCharacter d={d} f={lf} x={1360} y={1300} scale={2.1} facing={-1} tint={[mixHex("#36C2F0", "#FFE9A0", day), 0.08]}
          act={{ seed: 361, expr: [[0, "earnest"], [60, "tired"]], gest: [[0, "explain"], [50, "raise"], [100, "explain"]], talk: [[0, dur]], look: [[0, -0.6, 0]], turn: [[0, -0.2]] }} />
        <g opacity={0}><circle cx={hd.wx} cy={hd.wy} r={1} /></g>
      </Shot>
    );
  },

  // the editor timeline races: fast-forward arrows along it
  s37: (lf, { dur }) => {
    const S = screenInsert(lf, "si37", { screen: "#161C2C" });
    const k = drift(dur, [960, 500, 1.04], [960, 520, 1.1]);
    const sp = lf * lf * 0.12;
    return (
      <Shot f={lf} k={k} id="si37" bg={S.bg} far={S.far} back={S.back} fg={S.fg}>
        <rect x={180} y={120} width={980} height={440} rx={10} fill="#0D1220" />
        <g transform="translate(670,340)">
          <circle r={110} fill="#2C3E66" />
          <rect x={-40} y={-200} width={80} height={60} rx={20} fill="#2C3E66" />
          <rect x={-70} y={-20} width={140} height={110} rx={30} fill="#3A4A70" />
        </g>
        <rect x={1220} y={120} width={520} height={440} rx={10} fill="#1E2638" />
        {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={1250} y={150 + i * 80} width={460} height={56} rx={8} fill="#2A3450" />)}
        {[0, 1, 2, 3].map((r) => (
          <g key={r}>
            <rect x={180} y={610 + r * 66} width={1560} height={52} rx={6} fill="#1E2638" />
            {Array.from({ length: 30 }, (_, i) => {
              const x = 180 + ((i * 190 + r * 60 - sp) % 5700 + 5700) % 5700 - 300;
              if (x > 1740 || x < -100) return null;
              return <rect key={i} x={Math.max(180, x)} y={614 + r * 66} width={Math.max(0, Math.min(1740, x + 150 + rand(i, r) * 60) - Math.max(180, x))} height={44} rx={6} fill={[P.monitor, "#F2B33D", "#3FA34D", "#C46BD8"][r]} opacity={0.85} />;
            })}
          </g>
        ))}
        {[0, 1, 2].map((i) => {
          const x = 180 + ((lf * 22 + i * 520) % 1560);
          return (
            <g key={i} transform={`translate(${x},590)`} opacity={0.9}>
              <path d="M0,-30 L36,0 L0,30 Z M36,-30 L72,0 L36,30 Z" fill="#FFFFFF" />
            </g>
          );
        })}
        <rect x={180 + ((lf * 10) % 1560)} y={590} width={6} height={300} fill="#E2574C" />
      </Shot>
    );
  },

  // an upload bar fills to the top of a 24:00:00 limit with a sliver to spare
  "s37.just": (lf, { dur, T }) => {
    const S = screenInsert(lf, "si37j", { screen: "#EEF1F5", glow: "#9AB6D8" });
    const k = drift(dur, [960, 480, 1.06], [1300, 480, 1.18]);
    const t24 = T.find(37, "24-hour") - 20;
    const p = 0.97 * E.inOutCubic(clamp((lf - 10) / (t24 + 30)));
    const x0 = 260, x1 = 1600;
    return (
      <Shot f={lf} k={k} id="si37j" bg={S.bg} far={S.far} back={S.back} fg={S.fg}>
        <rect x={x0} y={460} width={x1 - x0} height={90} rx={45} fill="#D5DBE3" />
        <rect x={x0} y={460} width={(x1 - x0) * p} height={90} rx={45} fill={P.beastBlue} />
        <rect x={x0 + 30} y={470} width={Math.max(0, (x1 - x0) * p - 60)} height={20} rx={10} fill="#FFFFFF" opacity={0.25} />
        <rect x={x1 - 6} y={360} width={12} height={290} rx={6} fill="#E2574C" />
        <g opacity={clamp((lf - t24) / 14)}>
          <rect x={x1 - 160} y={250} width={320} height={90} rx={18} fill="#E2574C" />
          <FitWord x={x1} y={312} text="24:00:00" w={270} size={58} color="#FFFFFF" weight={800} />
        </g>
        <path d={`M${x0 + (x1 - x0) * p + 10},430 L${x1 - 14},430`} stroke="#3FA34D" strokeWidth={6} strokeLinecap="round" opacity={clamp((p - 0.95) * 50)} />
      </Shot>
    );
  },

  // the views climb on the laptop; the teen sits upright, blinking
  s38: (lf, { dur }) => {
    const n = 12;
    const graph = (
      <g>
        <rect x={-150} y={-200} width={300} height={190} fill="#121826" />
        {Array.from({ length: n }, (_, i) => {
          const hh = 10 + Math.pow(i / n, 2.4) * 160 * E.outCubic(clamp((lf - i * 8) / 40));
          return <rect key={i} x={-136 + i * 23} y={-16 - hh} width={18} height={hh} rx={3} fill={i > 8 ? G.gold : P.monitor} />;
        })}
      </g>
    );
    const S = bedroom(lf, "bd38", { mode: "day", screen: graph, cans: 2 });
    const k = drift(dur, [1000, 560, 1.04], [980, 560, 1.22]);
    return (
      <Shot f={lf} k={k} id="bd38" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg}>
        {S.laptop}
        <PillCharacter d={J3} f={lf} x={BED.chairX} y={BED.floor} scale={1.25} sit={1} facing={-1} tint={[P.monitor, 0.06]}
          act={{ seed: 381, expr: [[0, "tired"], [40, "curious"], [100, "shocked"], [160, "joy"]], gest: [[0, "rest"], [90, "fist"], [150, "cheer"]], look: [[0, 0.8, 0.3]], turn: [[0, 0.35]], hop: [150] }} />
        {S.deskFront}
      </Shot>
    );
  },

  // motif C: the counter roars past 30,000,000 in a burst of gold
  "s38.and": (lf, { dur, T }) => {
    const S = counterStage(lf, "cs38", { top: "#1B1A12", bottom: "#4A3C12", cards: ["#4A3C12", "#3A2F10", "#2A220C"], floor: "#1E1A10", spot: "#FFE9A0", lights: G.gold });
    const k = drift(dur, [960, 640, 1.16], [960, 480, 0.98]);
    const t3 = T.find(38, "30") - 4;
    const t0 = Math.max(0, t3 - 70);
    const v = Math.round(roll(lf, t0, t3, 0, 30000000));
    const settle = clamp((lf - t3) / 24);
    return (
      <Shot f={lf} k={k} id="cs38" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg} air={<Motes2 f={lf} n={30} o={0.4} color={G.gold} />}>
        <Bloom id="cs38-b" x={960} y={460} r={900} color={G.gold} o={0.35 * settle} />
        <CounterOnPlinth x={960} y={460} s={1.1} value={v} digits={8} id="od38" glow={settle} housing="#5A4A1E" />
        {lf >= t3 && <Confetti f={lf} t0={t3} n={140} seed={8} />}
      </Shot>
    );
  },

  // a lucky four-leaf clover is struck through and replaced by a magnet
  s39: (lf, { dur, T }) => {
    const S = stage(lf, "st39", { top: G.night, bottom: G.slate, floor: "#1B2030", cards: ["#2A2F45", "#22263A"], spot: [960, 380], spotColor: G.cream, skyline: "none", floorY: 860 });
    const k = drift(dur, [960, 520, 1.04], [960, 520, 1.1]);
    const tS = T.find(39, "lucky") - 4;
    const tM = T.find(39, "gimmick") + 20;
    const strike = E.inOutCubic(clamp((lf - tS) / 18));
    const out = E.inCubic(clamp((lf - tM) / 22));
    const inn = E.outBack(clamp((lf - tM - 14) / 26));
    return (
      <Shot f={lf} k={k} id="st39" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg} air={<Motes2 f={lf} n={18} o={0.25} />}>
        <g transform={`translate(${960 - out * 900},${460 + out * 200}) rotate(${-out * 80})`} opacity={1 - out}>
          <Clover s={1.2} />
          <path d={`M-240,-240 L${-240 + 480 * strike},${-240 + 480 * strike}`} stroke="#E2574C" strokeWidth={40} strokeLinecap="round" />
          <path d={`M240,-240 L${240 - 480 * clamp(strike * 2 - 1)},${-240 + 480 * clamp(strike * 2 - 1)}`} stroke="#E2574C" strokeWidth={40} strokeLinecap="round" opacity={strike > 0.5 ? 1 : 0} />
        </g>
        <g transform={`translate(960,${380}) scale(${inn}) rotate(${(1 - inn) * 40})`} opacity={clamp(inn * 3)}>
          <Magnet s={1.1} glow={inn} id="st39" />
        </g>
      </Shot>
    );
  },

  // a giant magnet pulls glowing eyes from across a crowd of tiny people
  s40: (lf, { dur, T }) => {
    const S = stage(lf, "st40", { top: G.night, bottom: "#3A3420", floor: "#1B2030", cards: ["#2A2F45", "#22263A"], spot: [960, 200], spotColor: G.gold, skyline: "none", floorY: 700 });
    const k = drift(dur, [960, 460, 1.3], [960, 560, 0.92]);
    const tA = T.find(40, "magnet") - 10;
    const cols = 22, rows = 5;
    const people = Array.from({ length: cols * rows }, (_, i) => {
      const r = Math.floor(i / cols), c = i % cols;
      return { x: -260 + c * 112 + (r % 2) * 56 + rand(i, 1) * 20, y: 760 + r * 90, s: 1.2 + r * 0.18, i };
    });
    const mx = 960, my = 160;
    return (
      <Shot f={lf} k={k} id="st40" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg} air={<Motes2 f={lf} n={30} o={0.35} color={G.gold} />}>
        <g transform={`translate(${mx},${my + 6 * Math.sin(lf / 30)})`}>
          <Magnet s={0.9} glow={0.6 + 0.4 * clamp((lf - tA) / 40)} id="st40" />
        </g>
        {people.map((p) => {
          const look = clamp((mx - p.x) / 600, -1, 1);
          const turn = clamp((lf - 30 - rand(p.i, 3) * 60) / 20);
          return (
            <g key={p.i} transform={`translate(${p.x},${p.y})`}>
              <Citizen f={lf} seed={p.i} s={p.s} color={CITIZEN_COLORS[p.i % 7]} skin={[P.skinWarm, P.skinTan, P.skinBrown, P.skinDeep][p.i % 4][1]} hair={HAIRS[p.i % 6]} look={look * turn} />
            </g>
          );
        })}
        {people.filter((p) => p.i % 3 === 0).map((p) => {
          const t0 = 40 + rand(p.i, 5) * Math.max(60, tA + 40);
          const u = E.inCubic(clamp((lf - t0) / 70));
          if (lf < t0 - 10) return null;
          const sx = p.x, sy = p.y - 96 * p.s;
          const cx = (sx + mx) / 2 + (rand(p.i, 6) - 0.5) * 300, cy = Math.min(sy, my) - 120;
          const x = (1 - u) * (1 - u) * sx + 2 * (1 - u) * u * cx + u * u * mx;
          const y = (1 - u) * (1 - u) * sy + 2 * (1 - u) * u * cy + u * u * (my + 260);
          return (
            <g key={`e${p.i}`} transform={`translate(${x},${y})`}>
              <EyeIcon s={0.7 + 0.3 * (1 - u)} o={clamp((lf - t0 + 10) / 10) * (1 - clamp((u - 0.9) * 10))} />
            </g>
          );
        })}
      </Shot>
    );
  },
};
