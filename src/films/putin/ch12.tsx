// Chapter 12, today: 2024-2026 (sentences 153-158). Slate, steel and frost, one warm lamp.
// Sensitive: Navalny's death is shown only as a memorial and an empty colony at polar night.
import React from "react";
import { E, clamp, rand, shade, tween } from "../../lib/anim";
import { Beats } from "./beat";
import { COLLEAGUE, JOURNALIST, NAVALNY, P8, VOTER, WORKER } from "./cast";
import { FlagDefs, PoleFlag } from "./flags";
import { Globe, LL, PLACE, gview, mapProjector } from "./globe";
import { CH, P } from "./palette";
import { PillCharacter, pillHead, stroll } from "./rig";
import { deskTop, mapTable, stage } from "./sets";
import { Callout } from "./callout";
import { factory } from "./ch02";
import { Tank } from "./ch04";
import { Candle, Flowers } from "./ch08";
import { snowSquare } from "./ch10";
import { Bust, Citizen, CITIZEN_COLORS, HAIRS, InsertHand } from "./things";
import { Bloom, Chandelier, Embers, Floor, Shot, SnowFall, VGrad, Wall, Word, YearCard, drift, path, zAt } from "./shot";

const C = CH.today;

// ------------------------------------------------------------------ kit
/** A glass ballot box on a stand (origin = floor centre). */
export const GlassBox: React.FC<{ f: number; fill?: number; seed?: number }> = ({ f, fill = 0.4, seed = 1 }) => (
  <g>
    <ellipse cx={0} cy={6} rx={170} ry={16} fill={P.contact} opacity={0.35} />
    <rect x={-150} y={-90} width={300} height={90} fill={C.steel} />
    <rect x={-150} y={-90} width={300} height={10} fill={shade(C.steel, 0.2)} />
    <rect x={-130} y={-400} width={260} height={310} rx={8} fill="#D8E6F2" opacity={0.45} />
    {Array.from({ length: Math.round(14 * fill) }, (_, i) => (
      <rect key={i} x={-110 + (i % 6) * 36} y={-130 - Math.floor(i / 6) * 22} width={48} height={30} fill="#F6F2E8"
        transform={`rotate(${(rand(i, seed) - 0.5) * 50},${-86 + (i % 6) * 36},${-115 - Math.floor(i / 6) * 22})`} />
    ))}
    <rect x={-130} y={-400} width={260} height={310} rx={8} fill="none" stroke="#B4C6D6" strokeWidth={6} />
    <rect x={-136} y={-420} width={272} height={26} rx={6} fill={C.steel} />
    <rect x={-56} y={-414} width={112} height={12} rx={4} fill={C.slate} />
    <rect x={-120} y={-390} width={30} height={290} fill="#FFFFFF" opacity={0.18 + 0.04 * Math.sin(f / 40)} />
  </g>
);

/** A curtained voting booth (origin = floor centre). */
const Booth: React.FC<{ f: number; seed?: number; color?: string }> = ({ f, seed = 1, color = C.steel }) => (
  <g>
    <ellipse cx={0} cy={4} rx={150} ry={12} fill={P.contact} opacity={0.3} />
    <rect x={-130} y={-430} width={260} height={30} rx={6} fill={shade(color, -0.2)} />
    {[-124, 118].map((x) => <rect key={x} x={x} y={-400} width={6} height={400} fill={shade(color, -0.3)} />)}
    <path d={`M-120,-400 L120,-400 L${116 + 4 * Math.sin(f / 50 + seed)},-30 Q60,-18 0,-30 Q-60,-18 ${-116 + 4 * Math.sin(f / 60 + seed)},-30 Z`} fill={color} />
    {Array.from({ length: 6 }, (_, i) => <rect key={i} x={-100 + i * 40} y={-396} width={8} height={360} fill={shade(color, -0.12)} opacity={0.7} />)}
  </g>
);

/** An observer's clipboard (hand prop, origin = palm). */
const Clipboard: React.FC<{ mark?: number }> = ({ mark = 0 }) => (
  <g transform="translate(-34,-90)">
    <rect width={68} height={92} rx={6} fill="#8A6A4A" />
    <rect x={6} y={10} width={56} height={76} rx={3} fill="#F4F0E6" />
    <rect x={22} y={2} width={24} height={12} rx={4} fill="#5A6070" />
    {[24, 38, 52].map((y) => <rect key={y} x={12} y={y} width={40} height={5} rx={2} fill="#B8B0A0" />)}
    {mark > 0 && <path d={`M14,64 l${30 * mark},${16 * mark} M44,64 l${-30 * mark},${16 * mark}`} stroke={C.red} strokeWidth={5} strokeLinecap="round" />}
  </g>
);

/** An artillery shell on its side (origin = centre). */
const Shell: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <rect x={-60} y={-22} width={90} height={44} rx={4} fill="#A88A4A" />
    <rect x={-60} y={-22} width={90} height={12} fill="#C9A86A" opacity={0.7} />
    <path d="M30,-22 L60,-22 Q100,-12 104,0 Q100,12 60,22 L30,22 Z" fill="#6A7060" />
    <rect x={24} y={-22} width={10} height={44} fill="#8A5A3A" />
    <rect x={-66} y={-24} width={10} height={48} rx={3} fill="#8A7040" />
  </g>
);

/** The memorial portrait (origin = frame top-left). */
const PORTRAIT = { w: 300, h: 380 };
const Memorial: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <rect x={14} y={20} width={PORTRAIT.w} height={PORTRAIT.h} fill={P.contact} opacity={0.4} />
    <rect x={-22} y={-22} width={PORTRAIT.w + 44} height={PORTRAIT.h + 44} rx={6} fill="#2A2420" />
    <clipPath id="mem-clip"><rect width={PORTRAIT.w} height={PORTRAIT.h} /></clipPath>
    <rect width={PORTRAIT.w} height={PORTRAIT.h} fill="#8FA8BE" />
    <g clipPath="url(#mem-clip)"><Bust d={NAVALNY} f={f} w={PORTRAIT.w} h={PORTRAIT.h} seed={1551} expr="earnest" /></g>
    {/* black mourning ribbon across the corner */}
    <path d={`M${PORTRAIT.w - 90},-22 L${PORTRAIT.w + 22},-22 L${PORTRAIT.w + 22},90 Z`} fill="#141414" />
  </g>
);

// ------------------------------------------------------------------ sets
/** A 2024 polling hall: wainscot walls, booths, posters, glass boxes. */
const pollHall = (f: number, id: string): { bg: string; far: React.ReactNode; back: React.ReactNode; mid: React.ReactNode } => ({
  bg: C.slate,
  far: <rect x={-1400} y={-900} width={4800} height={3000} fill="#8C98A6" />,
  back: (
    <g>
      <Wall id={`${id}-w`} y0={-400} floor={880} color="#BFC9D4" lower="#7C8A9A" kind="wainscot" />
      {/* tall windows with winter light */}
      {[-260, 2180].map((x) => (
        <g key={x}>
          <rect x={x - 130} y={60} width={260} height={560} rx={8} fill="#E8EEF4" />
          <rect x={x - 4} y={60} width={8} height={560} fill="#A8B4C2" />
          <rect x={x - 130} y={330} width={260} height={8} fill="#A8B4C2" />
          <Bloom id={`${id}-wl${x}`} x={x} y={340} r={420} color="#F4F8FF" o={0.35} />
        </g>
      ))}
      {/* his two posters (portraits on a tricolour band) */}
      {[300, 1620].map((x, i) => (
        <g key={x} transform={`translate(${x - 130},150)`}>
          <rect x={10} y={14} width={260} height={340} fill={P.contact} opacity={0.25} />
          <clipPath id={`${id}-pc${i}`}><rect width={260} height={340} /></clipPath>
          <rect width={260} height={340} fill="#D8E2EC" />
          <g clipPath={`url(#${id}-pc${i})`}><Bust d={P8} f={0} w={260} h={300} seed={1530 + i} expr="neutral" look={i ? -0.2 : 0.2} /></g>
          {[P.flagWhite, P.flagBlue, P.flagRed].map((c, j) => <rect key={j} y={300 + j * 14} width={260} height={14} fill={c} />)}
        </g>
      ))}
      <g transform="translate(830,110)"><YearCard year="2024" sub="march" w={260} h={210} color={C.red} /></g>
      {/* booths along the back wall */}
      {[560, 790, 1360].map((x, i) => <g key={x} transform={`translate(${x},880) scale(0.9)`}><Booth f={f} seed={i} /></g>)}
    </g>
  ),
  mid: <Floor id={`${id}-f`} y={880} color="#8A8478" kind="tile" />,
});

/** Arctic penal colony at polar night (no people). */
const colony = (f: number, id: string, opt: { near?: boolean } = {}) => ({
  bg: "#0E1430",
  far: (
    <g>
      <VGrad id={`${id}-s`} y={-700} h={1700} top="#070B1E" bottom="#2E3B55" />
      {Array.from({ length: 70 }, (_, i) => (
        <circle key={i} cx={-400 + rand(i, 1) * 2800} cy={-300 + rand(i, 2) * 800} r={1 + rand(i, 3) * 1.8} fill="#E8EEF8" opacity={0.3 + 0.5 * (0.5 + 0.5 * Math.sin(f / 26 + i))} />
      ))}
      {/* a faint aurora */}
      {[0, 1, 2].map((k) => (
        <path key={k} d={`M-600,${160 + k * 40} ${Array.from({ length: 9 }, (_, j) => `Q${-400 + j * 400},${60 + k * 40 + 90 * Math.sin(j + f / 90 + k)} ${-200 + j * 400},${160 + k * 40}`).join(" ")}`}
          stroke={["#5FD3A0", "#7FE0C0", "#8AA8E8"][k]} strokeWidth={60 - k * 14} fill="none" opacity={0.12 + 0.05 * Math.sin(f / 50 + k)} strokeLinecap="round" />
      ))}
      <path d="M-1200,760 Q0,700 1200,740 Q2400,780 3400,720 L3400,1200 L-1200,1200 Z" fill="#3A4660" />
    </g>
  ),
  back: (
    <g>
      <rect x={-1200} y={780} width={4600} height={700} fill="#C9D3E0" />
      {/* barracks with a few lit windows */}
      {[-300, 420, 1160, 1880].map((x, i) => (
        <g key={x} transform={`translate(${x},780)`}>
          <rect x={0} y={-150} width={560} height={150} fill="#4A5468" />
          <path d="M-20,-150 L280,-220 L580,-150 Z" fill="#E8EEF4" />
          {Array.from({ length: 6 }, (_, j) => <rect key={j} x={40 + j * 85} y={-110} width={44} height={50} fill={rand(j, i + 3) < 0.35 ? "#F2D98C" : "#2A3244"} />)}
        </g>
      ))}
      {/* the watchtower with a sweeping lamp */}
      <g transform="translate(1500,780)">
        {[-60, 60].map((x) => <rect key={x} x={x - 8} y={-420} width={16} height={420} fill="#2A3244" transform={`rotate(${x > 0 ? -4 : 4},${x},0)`} />)}
        {[-120, -240, -340].map((y) => <rect key={y} x={-66} y={y} width={132} height={10} fill="#2A3244" />)}
        <rect x={-90} y={-520} width={180} height={110} fill="#3A4458" />
        <rect x={-74} y={-500} width={148} height={46} fill="#F2D98C" opacity={0.7} />
        <path d="M-110,-520 L0,-580 L110,-520 Z" fill="#E8EEF4" />
        <g transform={`rotate(${-20 + 30 * Math.sin(f / 70)},0,-470)`}>
          <path d="M0,-470 L-900,-160 L-700,40 Z" fill="#F4F0D8" opacity={0.12} />
        </g>
      </g>
      {/* the double fence with wire loops */}
      {[0, 1].map((r) => (
        <g key={r}>
          {Array.from({ length: 26 }, (_, i) => <rect key={i} x={-1200 + i * 180} y={830 + r * 60 - 150} width={8} height={150} fill="#2A3244" />)}
          {[0, 50, 100].map((y) => <rect key={y} x={-1200} y={830 + r * 60 - 150 + y} width={4600} height={3} fill="#2A3244" />)}
          <path d={`M-1200,${830 + r * 60 - 160} ${Array.from({ length: 120 }, (_, i) => `q20,-20 40,0`).join(" ")}`} stroke="#5A6478" strokeWidth={3} fill="none" />
        </g>
      ))}
    </g>
  ),
  mid: <path d="M-1400,980 Q960,940 3600,990 L3600,1600 L-1400,1600 Z" fill="#E4EAF2" />,
});

// ------------------------------------------------------------------ beats
export const CH12: Beats = {
  // March 2024: the polling hall, voters queue to the glass boxes
  s153: (lf, { dur }) => {
    const S = pollHall(lf, "ph153");
    const k = drift(dur, [960, 560, 1.02], [1010, 580, 1.1]);
    const w = stroll(lf, 10, 120, 300, 700, 110);
    const drop = tween(lf, 130, 170, 0, 1, E.inCubic);
    return (
      <Shot f={lf} k={k} id="ph153" bg={S.bg} far={S.far} back={S.back} mid={S.mid}>
        {[860, 1160].map((x, i) => <g key={x} transform={`translate(${x},990)`}><GlassBox f={lf} fill={0.5 + 0.2 * i} seed={i + 2} /></g>)}
        <g transform={`translate(${830 - 30 * drop},${600 + 170 * drop})`} opacity={lf < 130 || drop >= 1 ? 0 : 1}><rect x={-26} y={-34} width={52} height={68} rx={4} fill="#F6F2E8" /></g>
        <PillCharacter d={VOTER(171)} f={lf} x={w.x} y={1000} scale={1.05} walk={w.walk} facing={1}
          act={{ seed: 1531, expr: [[0, "neutral"]], gest: [[0, "rest"], [110, "present"], [175, "rest"]], look: [[0, 0.8, 0.2]] }} />
        {[1450, 1620, 1790].map((x, i) => (
          <PillCharacter key={x} d={VOTER(172 + i)} f={lf} x={x} y={1010} scale={1.0} facing={-1}
            act={{ seed: 1532 + i, expr: [[0, i === 1 ? "tired" : "neutral"]], gest: [[0, i === 2 ? "fold" : "rest"]], look: [[0, -0.7, 0.1]] }} />
        ))}
      </Shot>
    );
  },

  // the result board swings to 87%
  "s153.official": (lf, { dur, T }) => {
    const t87 = Math.max(24, T.find(153, "87") - 4);
    const v = tween(lf, 6, t87 + 6, 0, 87, E.inOutCubic);
    const k = drift(dur, [960, 540, 1.04], [960, 540, 1.12]);
    const W = 1300;
    return (
      <Shot f={lf} k={k} id="rb153" bg={C.slate}
        far={<g><rect x={-1200} y={-800} width={4600} height={2600} fill={C.slate} /><Bloom id="rb153-g" x={960} y={520} r={1000} color={C.blueGrey} o={0.25} /></g>}
        back={
          <g transform="translate(960,540)">
            <rect x={-W / 2 - 60} y={-330} width={W + 120} height={620} rx={30} fill="#1E2430" />
            <rect x={-W / 2 - 40} y={-310} width={W + 80} height={580} rx={22} fill="#252C3A" />
            {Array.from({ length: 30 }, (_, i) => <circle key={i} cx={-W / 2 - 20 + (i * (W + 40)) / 29} cy={-290} r={6} fill={C.lamp} opacity={0.4 + 0.5 * (0.5 + 0.5 * Math.sin(lf / 6 + i))} />)}
          </g>
        }>
        <g transform="translate(960,540)">
          <Word x={0} y={-90} text={`${Math.round(v)}%`} size={210} weight={800} color={C.frost} />
          <rect x={-W / 2} y={30} width={W} height={90} rx={45} fill="#3A4250" />
          <rect x={-W / 2} y={30} width={Math.max(90, W * (v / 100))} height={90} rx={45} fill={C.red} />
          {[0, 25, 50, 75, 100].map((t) => <rect key={t} x={-W / 2 + (W * t) / 100 - 2} y={130} width={4} height={24} fill={C.blueGrey} />)}
          <Word x={0} y={220} text="official result" size={44} weight={600} color={C.blueGrey} />
        </g>
      </Shot>
    );
  },

  // the victory stage on a snowy square: a restrained wave to the flags
  "s153.the2": (lf, { dur }) => {
    const S = snowSquare(lf, "ss153");
    const k = drift(dur, [960, 600, 1.2], [960, 590, 1.28]);
    return (
      <Shot f={lf} k={k} id="ss153" bg={S.bg} far={S.far}
        back={
          <g>
            <FlagDefs />
            <rect x={-1200} y={700} width={4600} height={800} fill="#D8E0EA" />
            {/* the stage riser and its tricolour skirt */}
            <rect x={380} y={860} width={1160} height={60} fill="#3A4250" />
            {[P.flagWhite, P.flagBlue, P.flagRed].map((c, j) => <rect key={j} x={380} y={920 + j * 40} width={1160} height={40} fill={c} />)}
            <rect x={380} y={850} width={1160} height={14} fill={shade("#3A4250", 0.2)} />
            {[520, 1400].map((x, i) => <PoleFlag key={x} id="ru" x={x} y={860} pole={420} w={210} h={140} f={lf + i * 30} wave={0.5} />)}
          </g>
        }
        fg={
          <g>
            {/* the crowd in the foreground: heads, hats and little flags */}
            {Array.from({ length: 14 }, (_, i) => (
              <g key={i} transform={`translate(${-300 + i * 190 + 30 * rand(i, 2)},${1280 + 40 * rand(i, 3)})`}>
                <Citizen s={3.0} f={lf} seed={1540 + i} color={shade(CITIZEN_COLORS[i % 7], -0.35)} hair={HAIRS[(i * 5) % HAIRS.length]} skin={P.skinFair[2]} eyes={false} />
                {rand(i, 5) < 0.55 && <PoleFlag id="ru" x={40} y={-260} pole={180} w={110} h={72} f={lf + i * 9} wave={0.7} />}
              </g>
            ))}
          </g>
        }
        air={<SnowFall f={lf} n={60} seed={15} o={0.7} />}>
        <PillCharacter d={P8} f={lf} x={960} y={862} scale={1.1}
          act={{ seed: 1533, expr: [[0, "neutral"], [40, "proud"]], gest: [[0, "rest"], [30, "wave"], [110, "rest"]], look: [[0, 0, 0.3]] }} />
      </Shot>
    );
  },

  // observers shake their heads; the blinds come down on the hall
  s154: (lf, { dur }) => {
    const S = stage(lf, "st154", { top: C.slate, bottom: C.steel, floor: "#262C38", cards: ["#3A4458", "#323B4E"], skyline: "none", spotColor: C.frost });
    const k = drift(dur, [860, 580, 1.08], [1080, 570, 1.16]);
    const blind = tween(lf, 120, 240, 0, 1, E.inOutCubic);
    const shake = (t0: number): [number, number][] => [[0, 0.2], [t0, 0.2], [t0 + 12, -0.35], [t0 + 26, 0.35], [t0 + 40, -0.3], [t0 + 54, 0.25], [t0 + 70, 0.1]];
    const WX = 1080, WY = 160, WW = 620, WH = 620;
    return (
      <Shot f={lf} k={k} id="st154" bg={S.bg} far={S.far}
        back={
          <g>
            {S.back}
            {/* the window onto the polling hall */}
            <rect x={WX - 30} y={WY - 30} width={WW + 60} height={WH + 60} rx={10} fill="#C9D3DE" />
            <clipPath id="st154-w"><rect x={WX} y={WY} width={WW} height={WH} /></clipPath>
            <g clipPath="url(#st154-w)">
              <rect x={WX} y={WY} width={WW} height={WH} fill="#BFC9D4" />
              <rect x={WX} y={WY + WH * 0.7} width={WW} height={WH * 0.3} fill="#8A8478" />
              {[WX + 140, WX + 360].map((x, i) => <g key={x} transform={`translate(${x},${WY + WH * 0.72}) scale(0.7)`}><Booth f={lf} seed={i + 4} /></g>)}
              <g transform={`translate(${WX + 520},${WY + WH * 0.75}) scale(0.55)`}><GlassBox f={lf} fill={0.7} /></g>
              {/* venetian blinds */}
              {Array.from({ length: 16 }, (_, i) => {
                const y = WY + i * (WH / 16) * blind;
                return <rect key={i} x={WX} y={y - 6} width={WW} height={(WH / 16) * blind + 4} fill={i % 2 ? "#D8DEE9" : "#C9D0DC"} opacity={blind > 0.01 ? 1 : 0} />;
              })}
              <rect x={WX} y={WY - 6 + WH * blind} width={WW} height={14} fill="#8A94A4" />
            </g>
            <rect x={WX + WW / 2 - 4} y={WY} width={8} height={WH} fill="#C9D3DE" opacity={1 - blind} />
            <rect x={WX + WW - 40} y={WY} width={4} height={WH * blind + 40} fill="#8A94A4" />
          </g>
        }
        mid={S.mid}>
        {[[600, JOURNALIST, 20], [880, COLLEAGUE, 44]].map(([x, d, t0], i) => (
          <PillCharacter key={i} d={d as typeof JOURNALIST} f={lf} x={x as number} y={960} scale={1.3} facing={1}
            rightProp={<Clipboard mark={clamp((lf - 90 - i * 20) / 20)} />}
            act={{ seed: 1541 + i, expr: [[0, "neutral"], [(t0 as number) + 10, i ? "tired" : "sad"]], gest: [[0, "hold"]], look: [[0, 0.5, 0.3], [60, 0.2, 0.6], [150, 0.8, -0.1]], turn: shake(t0 as number) }} />
        ))}
      </Shot>
    );
  },

  // the ballot: one candidate's line is taped over
  s155: (lf, { dur, T }) => {
    const S = deskTop(lf, "dt155", { wood: "#4A4E58", leather: "#2E3440", light: C.frost });
    const tb = Math.max(20, T.find(155, "barred") - 30);
    const tape = tween(lf, tb, tb + 40, 0, 1, E.inOutCubic);
    const k = drift(dur, [960, 540, 1.05], [960, 560, 1.14]);
    const rowY = (i: number) => -250 + i * 120;
    return (
      <Shot f={lf} k={k} id="dt155" bg={S.bg} far={S.far} back={S.back}>
        <g transform="translate(960,540) rotate(-4)">
          <rect x={-300} y={-380} width={620} height={780} rx={8} fill={P.contact} opacity={0.25} transform="translate(14,18)" />
          <rect x={-310} y={-390} width={620} height={780} rx={8} fill="#F6F2E8" />
          <rect x={-260} y={-350} width={520} height={34} rx={8} fill="#C9B89A" />
          {[0, 1, 2, 3, 4].map((i) => (
            <g key={i} transform={`translate(-260,${rowY(i)})`}>
              <rect width={70} height={70} rx={6} fill="none" stroke="#3A2A1E" strokeWidth={6} />
              <rect x={100} y={14} width={330 - (i % 3) * 40} height={18} rx={6} fill="#B8A888" />
              <rect x={100} y={44} width={210} height={12} rx={6} fill="#D9CDB4" />
            </g>
          ))}
          {/* the tape strip over row 2 */}
          <g transform={`translate(-290,${rowY(2) - 16})`}>
            <rect width={580 * tape} height={102} fill="#D9C79A" opacity={0.95} />
            <rect width={580 * tape} height={102} fill="#FFFFFF" opacity={0.15} />
            {tape > 0.02 && <path d={`M${580 * tape},0 l-8,12 l8,12 l-8,12 l8,12 l-8,12 l8,12 l-8,12 l8,12`} fill="none" stroke="#C4B282" strokeWidth={3} />}
          </g>
        </g>
        <InsertHand x={960 - 290 + 580 * tape} y={540 + rowY(2) + 40} rot={-70} sleeve={C.steel} cuff={P.shirt} shape="flat" s={1.2} len={900} />
      </Shot>
    );
  },

  // the memorial: his portrait, flowers and candles
  "s155.opposition": (lf, { dur, T }) => {
    const k = drift(dur, [960, 560, 1.12], [960, 540, 1.2]);
    const fx = 810, fy = 180;
    const hd = pillHead(NAVALNY, fx + PORTRAIT.w / 2, fy + PORTRAIT.h * 1.85, PORTRAIT.h / 230);
    const tN = Math.max(8, T.find(155, "alexei") - 6);
    return (
      <Shot f={lf} k={k} id="mm155" bg="#141820"
        far={<g><rect x={-1200} y={-800} width={4600} height={2600} fill="#1E2430" /><Bloom id="mm155-g" x={960} y={700} r={900} color="#FFB25A" o={0.22} /></g>}
        back={
          <g>
            {/* granite wall and pavement */}
            <rect x={-1200} y={-600} width={4600} height={1500} fill="#3A3E48" />
            {Array.from({ length: 14 }, (_, i) => <rect key={i} x={-1200} y={-600 + i * 110} width={4600} height={4} fill="#2E323A" />)}
            <rect x={-1200} y={880} width={4600} height={600} fill="#2A2E36" />
          </g>
        }>
        <g transform={`translate(${fx},${fy})`}><Memorial f={lf} /></g>
        {/* the easel legs */}
        <path d={`M${fx + 40},${fy + PORTRAIT.h + 22} L${fx - 20},900 M${fx + PORTRAIT.w - 40},${fy + PORTRAIT.h + 22} L${fx + PORTRAIT.w + 20},900`} stroke="#2A2420" strokeWidth={16} />
        {Array.from({ length: 16 }, (_, i) => <Flowers key={i} x={640 + i * 42 + 20 * rand(i, 3)} y={940 + 30 * rand(i, 4)} seed={i + 30} s={1.1} rot={(rand(i, 2) - 0.5) * 70} />)}
        {Array.from({ length: 9 }, (_, i) => <Candle key={i} x={600 + i * 90} y={1000 + 20 * (i % 2)} f={lf} h={50 + 20 * rand(i, 6)} seed={1550 + i} />)}
        <Callout f={lf} at={tN} text="alexei navalny" x={hd.wx} y={hd.wy} r={hd.r} side={-1} z={zAt(k, tN)} tone="light" size={52} />
      </Shot>
    );
  },

  // the Arctic colony at polar night
  "s155.died": (lf, { dur }) => {
    const S = colony(lf, "co155");
    const k = drift(dur, [960, 560, 1.0], [1060, 560, 1.06]);
    return <Shot f={lf} k={k} id="co155" bg={S.bg} far={S.far} back={S.back} mid={S.mid} air={<SnowFall f={lf} n={90} seed={21} o={0.8} wind={1.4} />} />;
  },

  // flowers laid on the snow by the fence
  "s155.weeks": (lf, { dur }) => {
    const k = drift(dur, [960, 600, 1.0], [960, 640, 1.08]);
    const land = tween(lf, 30, 80, 0, 1, E.outCubic);
    return (
      <Shot f={lf} k={k} id="fl155" bg="#1A2238"
        far={<g><VGrad id="fl155-s" y={-700} h={1600} top="#0E1430" bottom="#3A4A66" /><path d="M-1200,640 Q960,600 3200,650 L3200,1200 L-1200,1200 Z" fill="#4A5874" /></g>}
        back={
          <g>
            {/* the chain-link fence */}
            <rect x={-1200} y={160} width={4600} height={10} fill="#5A6478" />
            {Array.from({ length: 12 }, (_, i) => <rect key={i} x={-600 + i * 360} y={150} width={14} height={760} fill="#4A5468" />)}
            <pattern id="fl155-mesh" width={44} height={44} patternUnits="userSpaceOnUse"><path d="M0,22 L22,0 L44,22 L22,44 Z" fill="none" stroke="#7A869C" strokeWidth={3} /></pattern>
            <rect x={-1200} y={170} width={4600} height={720} fill="url(#fl155-mesh)" opacity={0.7} />
            <path d={`M-1200,150 ${Array.from({ length: 120 }, () => "q20,-22 40,0").join(" ")}`} stroke="#8A94A8" strokeWidth={4} fill="none" />
          </g>
        }
        mid={<g><path d="M-1400,860 Q960,820 3600,870 L3600,1600 L-1400,1600 Z" fill="#E4EAF2" /><path d="M-1400,860 Q960,820 3600,870" stroke="#FFFFFF" strokeWidth={10} fill="none" opacity={0.6} /></g>}
        air={<SnowFall f={lf} n={70} seed={23} o={0.75} />}>
        {Array.from({ length: 7 }, (_, i) => <Flowers key={i} x={700 + i * 80 + 20 * rand(i, 7)} y={950 + 26 * rand(i, 8)} seed={i + 50} s={1.6} rot={-80 + 20 * rand(i, 9)} />)}
        <g opacity={clamp(land * 3)}><Flowers x={1060} y={860 + 100 * land} seed={61} s={1.7} rot={-90 + 40 * (1 - land)} /></g>
        <g transform="translate(860,1000)"><rect x={-26} y={-60} width={52} height={60} rx={8} fill="#C9DCE8" opacity={0.5} /><Candle x={0} y={-6} f={lf} h={40} seed={1559} /></g>
      </Shot>
    );
  },

  // motif C mirrored: the old man behind the tall Kremlin window, 2026
  s156: (lf, { dur }) => {
    const k = drift(dur, [960, 520, 0.92], [960, 505, 0.99]);
    return (
      <Shot f={lf} k={k} id="wn156" bg="#1E1416"
        far={
          <g>
            <rect x={-900} y={-700} width={3800} height={2600} fill="#5A2A2A" />
            {Array.from({ length: 30 }, (_, i) => <rect key={i} x={-900 + i * 130} y={-700} width={40} height={2600} fill="#642E2E" opacity={0.7} />)}
            <Chandelier id="wn156-ch" x={620} y={-40} s={1.1} f={lf} />
            <Bloom id="wn156-lamp" x={1500} y={260} r={700} color={C.lamp} o={0.4} />
            <g transform="translate(1420,140)"><YearCard year="2026" w={240} h={220} color={C.red} /></g>
          </g>
        }
        fg={
          <g>
            {/* stone window frame (wider than the boy's) with frost */}
            <path fillRule="evenodd" fill="#C9BFAE" d="M-1100,-800 L3100,-800 L3100,2000 L-1100,2000 Z M80,-120 L1840,-120 L1840,1220 L80,1220 Z" />
            <rect x={940} y={-120} width={40} height={1340} fill="#C9BFAE" />
            <rect x={80} y={380} width={1760} height={30} fill="#C9BFAE" />
            {[[80, -120], [1840, -120], [80, 1220], [1840, 1220]].map(([x, y], i) => (
              <g key={i}>
                <Bloom id={`wn156-fr${i}`} x={x} y={y} r={380} color="#FFFFFF" o={0.6} />
                {Array.from({ length: 8 }, (_, j) => {
                  const a = Math.atan2(540 - y, 960 - x) + (j - 3.5) * 0.17;
                  const L = 110 + 80 * rand(j + i * 8, 4);
                  return <path key={j} d={`M${x + Math.cos(a) * 60},${y + Math.sin(a) * 60} l${Math.cos(a) * L},${Math.sin(a) * L}`} stroke="#FFFFFF" strokeWidth={2.5} fill="none" opacity={0.5} strokeLinecap="round" />;
                })}
              </g>
            ))}
          </g>
        }
        air={<SnowFall f={lf} n={70} seed={56} size={1.4} o={0.85} />}>
        <PillCharacter d={P8} f={lf} x={1280} y={1400} scale={2.5} shadow={false}
          act={{ seed: 1561, expr: [[0, "tired"]], gest: [[0, "behind"]], look: [[0, -0.15, -0.4], [110, -0.35, -0.5]] }} armsBack />
      </Shot>
    );
  },

  // mirror of the father's factory: shells and armour on the line
  s157: (lf, { dur }) => {
    const S = factory(lf, "fc157");
    const k = drift(dur, [860, 720, 1.15], [1160, 700, 1.22]);
    const belt = (lf * 3) % 260;
    return (
      <Shot f={lf} k={k} id="fc157" bg={S.bg} far={S.far} back={<g>{S.back}{[300, 1300, 2300].map((x, i) => <g key={x} transform={`translate(${x - ((lf * 1.2) % 1000)},860) scale(0.5)`}><Tank f={lf} color="#5A6447" seed={i} /></g>)}</g>} mid={S.mid}
        air={<Embers f={lf} n={40} x0={700} x1={1500} y0={560} y1={820} color={C.lamp} />}>
        {/* the line workers stand behind the conveyor housing */}
        {[[520, 1], [860, -1], [1240, 1], [1580, -1]].map(([x, fc], i) => (
          <PillCharacter key={i} d={{ ...WORKER, id: `wk157${i}` }} f={lf} x={x} y={1010} scale={1.05} facing={fc as 1 | -1}
            act={{ seed: 1571 + i, expr: [[0, i % 2 ? "tired" : "neutral"]], gest: [[0, "type"]], look: [[0, 0.3 * (fc as number), 0.7]] }} />
        ))}
        <rect x={-600} y={900} width={3200} height={260} fill="#3A3430" />
        <rect x={-600} y={890} width={3200} height={14} fill="#5A5048" />
        {Array.from({ length: 30 }, (_, i) => <circle key={i} cx={-600 + i * 110 + (belt % 110)} cy={950} r={14} fill="#2A2420" />)}
        {Array.from({ length: 12 }, (_, i) => <rect key={`l${i}`} x={-560 + i * 300} y={1000} width={180} height={12} rx={6} fill="#4A4440" />)}
        {Array.from({ length: 14 }, (_, i) => <g key={i} transform={`translate(${-500 + i * 260 + belt},868)`}><Shell s={1.0} /></g>)}
        <Bloom id="fc157-sp" x={1100} y={840} r={140} color={C.lamp} o={0.4 + 0.3 * Math.sin(lf / 2.5)} />
      </Shot>
    );
  },

  // calendar pages 2022 to 2026 pinned along a trench map
  s158: (lf, { dur }) => {
    const center: LL = [34.5, 48.4];
    const scale = 4600;
    const front: LL[] = [[36.3, 50.35], [37.6, 49.7], [38.1, 49.0], [37.9, 48.55], [37.6, 48.15], [37.2, 47.85], [36.7, 47.72], [35.9, 47.45], [35.0, 47.4], [33.9, 47.0], [33.3, 46.75], [32.6, 46.55]];
    const pr = mapProjector(center, scale, 960, 540);
    const pts = front.map(pr);
    const d = pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
    const S = mapTable(lf, "mt158", { center, scale, fine: true, hl: { "804": "#E8D8B8", "643": "#C9A88A" }, extra: () => (
      <g>
        <path d={d} stroke="#5A4A30" strokeWidth={14} fill="none" strokeLinejoin="round" opacity={0.8} />
        <path d={d} stroke="#8A7A4A" strokeWidth={6} fill="none" strokeDasharray="18 10" strokeLinejoin="round" />
      </g>
    ) });
    const k = drift(dur, [1000, 560, 1.0], [1060, 520, 1.08]);
    return (
      <Shot f={lf} k={k} id="mt158" bg={S.bg} far={S.far} back={S.back} mid={S.mid}>
        {[2022, 2023, 2024, 2025, 2026].map((y, i) => {
          const t = clamp((lf - 10 - i * 22) / 16);
          return (
            <g key={y} transform={`translate(${380 + i * 300},${150 - 40 * (1 - t)}) rotate(${(rand(i, 3) - 0.5) * 10})`} opacity={t}>
              <g transform="translate(-100,-20)"><YearCard year={`${y}`} w={200} h={170} color={y === 2026 ? C.red : C.steel} /></g>
              <circle cx={0} cy={-10} r={12} fill={P.stampRed} />
            </g>
          );
        })}
      </Shot>
    );
  },

  // the ledger's binding splits; coins spill
  "s158.straining": (lf, { dur }) => {
    const S = deskTop(lf, "dt158", { wood: "#5A3A24", leather: "#2E3A4A" });
    const split = tween(lf, 8, 40, 0, 1, E.inCubic);
    const k = drift(dur, [960, 540, 1.1], [960, 560, 1.18]);
    return (
      <Shot f={lf} k={k} id="dt158" bg={S.bg} far={S.far} back={S.back}>
        <g transform="translate(960,520)">
          {[-1, 1].map((s) => (
            <g key={s} transform={`translate(${s * 60 * split},${18 * split}) rotate(${s * 6 * split})`}>
              <rect x={s < 0 ? -470 : 10} y={-300} width={460} height={600} rx={10} fill="#F4F0E6" />
              {Array.from({ length: 12 }, (_, i) => <rect key={i} x={s < 0 ? -430 : 50} y={-250 + i * 44} width={380} height={4} fill="#C9C2B4" />)}
              {Array.from({ length: 12 }, (_, i) => <rect key={`n${i}`} x={s < 0 ? -140 : 340} y={-262 + i * 44} width={80 + 30 * rand(i, s + 4)} height={12} rx={4} fill={i > 8 ? C.red : "#8A8478"} opacity={0.8} />)}
              <rect x={s < 0 ? -20 : 0} y={-300} width={20} height={600} fill="#7A2420" />
            </g>
          ))}
        </g>
        {Array.from({ length: 22 }, (_, i) => {
          const t0 = 30 + i * 1.6;
          const tt = Math.max(0, lf - t0);
          const vx = (rand(i, 2) - 0.5) * 18, vy = -10 - 8 * rand(i, 3);
          const x = 960 + vx * tt, y = Math.min(980 - 30 * rand(i, 4), 560 + vy * tt + 0.55 * tt * tt);
          return lf > t0 ? <g key={i} transform={`translate(${x},${y})`}><ellipse rx={30} ry={30 * (0.35 + 0.65 * Math.abs(Math.cos(tt / 4 + i)))} fill="#D9A53A" /><ellipse rx={20} ry={20 * (0.35 + 0.65 * Math.abs(Math.cos(tt / 4 + i)))} fill="#F2C860" /></g> : null;
        })}
      </Shot>
    );
  },

  // the globe turns east: rail and pipeline from Moscow to China
  "s158.moscow": (lf, { dur, T }) => {
    const v = gview(lf, [[0, 42, 56, 1100], [dur, 82, 49, 760]], E.inOutSine);
    const tC = Math.max(60, T.find(158, "china") - 10);
    const route: LL[] = [PLACE.moscow, [49.1, 55.8], [60.6, 56.8], [73.4, 55.0], [82.9, 55.0], [92.9, 56.0], [104.3, 52.3], [113.5, 52.0], [117.4, 49.6], [118.0, 45.0], [116.4, 39.9]];
    return (
      <Globe f={lf} {...v} id="g-s158" edge={0.3} hl={{ "643": "#C9A88A", "156": "#D8B8A0" }}
        lines={[
          { pts: route, t0: 20, t1: tC + 10, color: C.lamp, width: 10, glow: 0.6 },
          { pts: route.map(([lo, la]) => [lo + 0.9, la - 0.9] as LL), t0: 40, t1: tC + 30, color: "#5A6478", width: 6, dash: "14 8" },
        ]}
        pins={[
          { at: PLACE.moscow, t: 10, label: "moscow", flag: "ru", side: -1 },
          { at: PLACE.beijing, t: tC, label: "china", flag: "cn", side: 1 },
        ]} />
    );
  },
};
