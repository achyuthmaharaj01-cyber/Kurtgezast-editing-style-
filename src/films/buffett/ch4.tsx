// Chapter 4: the partnership, cigar butts, the $31,500 house, shutting the fund, and the petty
// Berkshire Hathaway story. Sentences 61-90.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Camera, Layer } from "../../components/camera/Camera";
import { Character } from "../../components/character/Character";
import { Act } from "../../components/character/types";
import { Motes, Glow, LightShaft, Flame } from "../../components/fx/fx";
import { BigText, Bars, Counter, Drop, FitText, Pop, LineChart, fmtMoney, DrawArrow } from "../../components/info";
import { Certificate, Cigar, Coin, CoffeeCup, ContactShadow, Newspaper, Stamp, CoinStack } from "../../components/props/biz";
import { Books, Lamp } from "../../components/props/props";
import { Desk, Door, Factory, Frame, Hills, PendantLamp, Plant, RoomWall, Shelf, Sky, Smoke, Street, Tree, Window, Chair, Skyline } from "../../sets/kit";
import { C, FONT, SPR } from "../../style/tokens";
import { E, clamp, mixHex, noise1, tween } from "../../lib/anim";
import { BShot } from "./shot";
import { T, at, moves } from "./tl";
import { BuffettHouse, CrossOut, Overlay, Tag, Zzz, headAt } from "./sets";
import { DORIS, EXTRAS, HOWARD, STANTON, WARREN_MID, WARREN_YOUNG } from "./cast";

const GY = 905;

/* ───────────────────────── S17 the partnership ───────────────────────── */
const Jar: React.FC<{ fill: number; label: string }> = ({ fill, label }) => (
  <g>
    <ContactShadow rx={130} y={4} />
    <rect x={-110} y={-300} width={220} height={300} rx={40} fill={C.bottleGlass} opacity={0.5} />
    <clipPath id="jar-clip"><rect x={-104} y={-294} width={208} height={290} rx={36} /></clipPath>
    <g clipPath="url(#jar-clip)">
      <rect x={-110} y={-290 * fill} width={220} height={300} fill={C.brass} />
      {Array.from({ length: 10 }, (_, i) => (
        <ellipse key={i} cx={-90 + (i % 5) * 45} cy={-290 * fill + 8 + Math.floor(i / 5) * 18} rx={22} ry={8} fill={C.brassDark} opacity={0.6} />
      ))}
    </g>
    <rect x={-80} y={-330} width={160} height={36} rx={10} fill={C.woodDark} />
    <rect x={-100} y={-200} width={200} height={70} rx={8} fill={C.paper} />
    <FitText text={label} x={0} y={-165} w={176} size={30} fill={C.inkSoft} />
    <path d="M-80,-270 L-80,-40" stroke="#FFF" strokeWidth={12} opacity={0.25} strokeLinecap="round" />
  </g>
);

const partK = (T: T) =>
  moves([
    at(0, 760, 540, 1.12),
    at(T.s(62) - 6, 860, 600, 1.45, 40),
    at(T.s(64) - 6, 1420, 650, 1.5, 50),
    at(T.s(66) - 6, 1640, 440, 1.15, 60),
    at(T.find(66, "twenty") - 8, 1780, 420, 1.32, 70),
    at(T.s(67) - 6, 1620, 450, 1.12, 50),
    at(T.s(68) - 6, 1700, 470, 1.1, 50),
    at(T.s(69) - 8, 1560, 560, 1.22, 30),
  ]);

const Partnership: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = partK(T);
  const fill = tween(f, T.find(61, "105,100") - 30, T.find(61, "friends") + 20, 0.05, 0.85, E.inOutSine);
  const cigar = T.find(64, "cigar");
  const warren: Act = {
    seed: 250,
    expr: [[0, "earnest"], [T.find(61, "partnership"), "happy"], [T.s(62), "curious"], [T.s(63), "nervous"], [T.s(63) + 50, "happy"], [cigar, "scheming"], [T.s(65), "proud"], [T.s(66), "earnest"], [T.find(66, "twenty"), "happy"], [T.s(67), "joy"], [T.s(68), "curious"], [T.s(69), "proud"]],
    gest: [[0, "rest"], [T.find(61, "partnership"), "present"], [T.s(63) - 10, "show"], [T.s(64), "rest"], [cigar + 10, "show"], [T.s(65), "hips"], [T.s(66), "presentL"], [T.s(67) - 6, "cheer"], [T.s(67) + 70, "presentL"], [T.s(68), "point"], [T.s(69), "shrug"]],
    look: [[0, -0.6, 0], [T.s(62), 0, 0], [cigar + 10, 0.4, -0.6], [T.s(66), 1, -0.4]],
    turn: [[0, -0.3], [T.s(62), 0], [T.s(66), 0.45], [T.s(67), 0.1], [T.s(68), 0.45]],
    hop: [T.s(67) - 4],
  };
  const fam = [HOWARD, DORIS, EXTRAS.friend, EXTRAS.investorA];
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="part" float={0.8}>
        <Layer depth={0.85} name="wall">
          <RoomWall id="pt" x0={-900} x1={3200} wb={770} wall={C.wallCream} seams="stripes" wainscot={C.wainscot} />
          <Window id="pt-w" x={300} y={320} w={240} h={300} mode="day" f={f} curtain={C.sage} />
          <Frame x={840} y={250} w={340} h={150} color={C.woodDark}>
            <rect x={-150} y={-55} width={300} height={110} rx={4} fill="none" stroke={C.brassDark} strokeWidth={2} />
            <FitText text="buffett partnership ltd." x={0} y={-10} w={270} size={30} fill={C.inkSoft} />
            <rect x={-70} y={18} width={140} height={3} fill={C.brassDark} opacity={0.7} />
            <FitText text="omaha" x={0} y={36} w={200} size={16} weight={800} fill={C.inkSoft} opacity={0.75} />
          </Frame>
          <g opacity={1 - clamp((f - T.s(68) + 30) / 30)}>
            <LineChart f={f} at={T.s(66) - 10} dur={T.find(66, "twenty") - T.s(66) + 40} x={1700} y={380} w={820} h={480} title="1957 – 1969"
              points={[[0, 0.05], [0.2, 0.12], [0.4, 0.22], [0.6, 0.38], [0.8, 0.6], [1, 0.92]]}
              labels={[{ t: 0.8, text: "+29.5% / yr", dy: -60 }]} />
          </g>
        </Layer>
        <Layer depth={1} name="room">
          {fam.map((d, i) => {
            const t = T.find(61, "family") - 20 + i * 14;
            const a: Act = { seed: 260 + i, expr: [[0, "curious"], [t, "happy"]], gest: [[0, "rest"], [t, "present"], [t + 50, "rest"]], look: [[0, 1, 0.2]], turn: [[0, 0.4]] };
            return <Character key={i} design={d} act={a} f={f} x={-120 + i * 170} y={GY + 30 + (i % 2) * 14} scale={d.kind === "child" ? 1.45 : 1.35} />;
          })}
          <Character design={WARREN_YOUNG} act={warren} f={f} x={1020} y={GY + 30} scale={1.5} wallShadow={{ dx: 60, dy: -40 }} />
          <g transform={`translate(640,${GY + 30})`}>
            <rect x={-140} y={-130} width={280} height={130} fill={C.wood} />
            <rect x={-150} y={-140} width={300} height={20} rx={6} fill={C.woodLight} />
            <g transform="translate(0,-140)"><Jar fill={fill} label="partners" /></g>
          </g>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <Drop key={i} f={f} at={T.find(61, "105,100") - 24 + i * 8} x={600 + (i % 3) * 30} y={GY - 410} h={260} out={T.find(61, "105,100") + 30 + i * 8}>
              <Coin r={22} spin={f / 5 + i} />
            </Drop>
          ))}
          <Drop f={f} at={T.find(63, "hundred") - 6} x={690} y={GY - 420} h={200} out={T.s(64)}>
            <Coin r={10} spin={f / 4} />
          </Drop>
          <Pop f={f} at={cigar - 4} x={1360} y={GY + 20}>
            <Cigar s={1.3} f={f} butt />
          </Pop>
          <Pop f={f} at={T.find(64, "ugly") - 4} out={T.s(66) - 10} x={1560} y={GY - 300}>
            <g transform="scale(0.6)"><Factory x={0} y={0} w={300} h={180} f={f} color={C.stone} /></g>
            <g filter="url(#info-shadow)"><FitText text="ugly + cheap" x={0} y={60} w={300} size={34} vc={false} /></g>
          </Pop>
          <g opacity={clamp((f - T.s(68) + 14) / 30)}>
            <Bars f={f} at={T.s(67) + 10} x={1700} y={GY - 60} maxH={420} barW={180} gap={150} bars={[
              { label: "buffett", value: 1.7, color: C.chartUp, text: "$1.7M" },
              { label: "the dow", value: 0.25, color: C.slateBlue, text: f > T.find(69, "250,000") - 6 ? "$250k" : "?" },
            ]} />
          </g>
        </Layer>
        <Layer depth={1.05} name="air">
          <Motes f={f} n={20} seed={21} color={C.glowWarm} />
        </Layer>
      </Camera>
      <Overlay>
        <BigText f={f} at={T.find(61, "1956")} out={T.find(61, "105,100") - 16} text="1956 · age 25" x={1460} y={190} size={76} />
        <Counter f={f} at={T.find(61, "105,100") - 10} dur={70} from={0} to={105100} format={(v) => fmtMoney(v)} x={1460} y={190} size={100} out={T.s(62) + 20} />
        <BigText f={f} at={T.find(63, "hundred") - 10} out={T.s(64) + 10} text="$100" x={860} y={240} size={70} color={C.mustard} />
        <BigText f={f} at={T.find(65, "ridiculously") - 6} out={T.s(66)} text="it worked." x={1200} y={200} size={90} color={C.chartUp} />
        <BigText f={f} at={T.find(67, "hundred") - 6} out={T.e(67) + 10} text="$100,000 to $1.7 million" x={960} y={95} size={74} />
      </Overlay>
    </AbsoluteFill>
  );
};

/* ───────────────────────── S18 the $31,500 house ───────────────────────── */
const SEAS: [string, string][] = [
  [C.pine, C.pineLight],
  [C.brick, C.mustard],
  [C.cloudShade, C.cloud],
  [C.apronGreen, C.pineLight],
];
const House58: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = moves([at(0, 960, 560, 1.25), at(T.s(71) - 10, 960, 520, 1.0, 120)]);
  const st = tween(f, T.s(71) - 20, T.e(71) + 60, 0, 4, E.linear);
  const i = Math.floor(st) % 4;
  const u = E.inOutSine(clamp((st % 1) * 1.5 - 0.25));
  const tc = mixHex(SEAS[i][0], SEAS[(i + 1) % 4][0], u);
  const tl = mixHex(SEAS[i][1], SEAS[(i + 1) % 4][1], u);
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="h58" float={0.6}>
        <Layer depth={0.08} name="sky"><Sky id="h58s" mode="day" f={f * 6} sun={[1500, 150]} /></Layer>
        <Layer depth={0.5} name="far">
          <Hills y={830} color={C.hillShade} seed={31} />
          <Tree x={300} y={830} s={0.9} f={f} color={tc} light={tl} seed={3} />
          <Tree x={1700} y={830} s={0.9} f={f} color={tc} light={tl} seed={4} />
        </Layer>
        <Layer depth={1} name="street">
          <Street y={GY} />
          <BuffettHouse x={960} y={GY} f={f} lit={0} />
          <Tree x={380} y={GY} s={1.3} f={f} color={tc} light={tl} seed={5} />
          <Tree x={1560} y={GY} s={1.2} f={f} color={tc} light={tl} seed={6} />
        </Layer>
      </Camera>
      <Overlay>
        <BigText f={f} at={T.find(70, "1958")} text="1958" x={500} y={200} size={84} />
        <Counter f={f} at={T.find(70, "31,500") - 10} dur={50} from={0} to={31500} format={(v) => fmtMoney(v)} x={1400} y={200} size={100} />
        <Counter f={f} at={T.s(71) - 20} dur={T.e(71) - T.s(71) + 80} from={1958} to={2026} format={(v) => String(Math.round(v))} x={1450} y={330} size={80} color={C.mustard} />
      </Overlay>
    </AbsoluteFill>
  );
};

/* ───────────────────────── S19 1969: shutting the fund ───────────────────────── */
const closeK = (T: T) =>
  moves([
    at(0, 960, 520, 1.0),
    at(T.s(73) - 6, 600, 560, 1.35, 40),
    at(T.s(74) - 6, 1000, 540, 1.15, 40),
    at(T.s(75) - 2, 760, 560, 1.55, 18),
    at(T.s(76) - 4, 960, 540, 1.1, 50),
  ]);

const CloseFund: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = closeK(T);
  const shut = T.find(72, "shut");
  const warren: Act = {
    seed: 270,
    expr: [[0, "neutral"], [shut, "earnest"], [T.s(73), "tired"], [T.s(75), "proud"], [T.s(76), "happy"]],
    gest: [[0, "rest"], [shut - 10, "present"], [T.s(73), "shrug"], [T.s(74), "rest"], [T.s(75), "hips"], [T.s(76), "clasp"]],
    look: [[0, 1, 0], [T.s(73), -1, 0], [T.s(75) - 4, 0, 0]],
    turn: [[0, 0.4], [T.s(73), -0.4], [T.s(75) - 4, 0]],
  };
  const crowd = [EXTRAS.trader, EXTRAS.investorA, EXTRAS.investorB];
  const signRot = tween(f, shut, shut + 30, 90, 0, E.outBack);
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="close" float={0.8}>
        <Layer depth={0.08} name="sky"><Sky id="cl-s" mode="day" f={f} /></Layer>
        <Layer depth={0.4} name="far">
          <Skyline y={760} seed={8} color={C.slateBlue} f={f} hmin={200} hmax={520} />
        </Layer>
        <Layer depth={1} name="street">
          <Street y={GY} />
          <g transform={`translate(560,${GY})`}>
            <rect x={-360} y={-520} width={720} height={520} fill={C.brickWall} />
            <rect x={-380} y={-560} width={760} height={60} rx={8} fill={C.woodDark} />
            <FitText text="buffett partnership" x={0} y={-530} w={700} size={38} fill={C.cream} />
            <rect x={-300} y={-420} width={320} height={240} fill={C.slateBlue} />
            {/* empty "bargain" shelves */}
            <rect x={-290} y={-330} width={300} height={10} fill={C.wood} />
            <rect x={-290} y={-240} width={300} height={10} fill={C.wood} />
            <FitText text="bargains" x={-140} y={-380} w={280} size={28} fill={C.cream} opacity={0.9} />
            <Door x={190} y={0} w={170} h={330} color={C.teal} />
            <g transform={`translate(190,-240) rotate(${signRot})`} opacity={clamp((f - shut) / 6)}>
              <path d="M-40,-60 L0,-90 L40,-60" stroke={C.ink} strokeWidth={3} fill="none" />
              <rect x={-70} y={-60} width={140} height={60} rx={8} fill={C.royalRed} />
              <FitText text="closed" x={0} y={-30} w={120} size={30} fill={C.cream} />
            </g>
          </g>
          <Character design={WARREN_YOUNG} act={warren} f={f} x={980} y={GY + 20} scale={1.5} />
          {crowd.map((d, i) => {
            const a: Act = { seed: 280 + i, expr: [[0, "joy"], [shut + 10, "shocked"], [T.s(74), "angry"]], gest: [[0, "cheer"], [shut + 10, "shrug"], [T.s(74), "point"]], look: [[0, -1, 0]], turn: [[0, -0.4]], hop: [10 + i * 20] };
            return <Character key={i} design={d} act={a} f={f} x={1380 + i * 200} y={GY + 30 + (i % 2) * 12} scale={1.4} />;
          })}
          <Pop f={f} at={T.find(73, "bargains") - 4} out={T.s(74) + 10} x={420} y={GY - 300}>
            <CrossOut f={f} at={T.find(73, "left")} s={1.2} />
          </Pop>
        </Layer>
      </Camera>
      <Overlay>
        <BigText f={f} at={T.find(72, "1969")} out={shut} text="1969: markets booming" x={1300} y={190} size={74} color={C.chartUp} />
        {[0, 1, 2, 3].map((i) => (
          <Pop key={i} f={f} at={T.find(72, "booming") - 10 + i * 8} out={shut + 10} x={1050 + i * 180} y={300 - (i % 2) * 40}>
            <path d="M0,-46 L34,-6 L13,-6 L13,40 L-13,40 L-13,-6 L-34,-6 Z" fill={C.chartUp} stroke={C.ink} strokeOpacity={0.25} strokeWidth={4} strokeLinejoin="round" />
          </Pop>
        ))}
        <BigText f={f} at={T.s(74)} out={T.s(75)} text="who quits while winning?" x={960} y={190} size={80} />
        <Tag f={f} at={T.s(75)} hold={100} text="this guy." k={k} {...headAt(980, GY + 20, 1.5)} dx={340} dy={-210} size={70} r={120} />
      </Overlay>
    </AbsoluteFill>
  );
};

/* ───────────────────────── S20 teaser: the stock that would define him ───────────────────────── */
const Teaser: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = { x: [[0, 0] as [number, number]], y: [[0, -20] as [number, number]], z: [[0, 1.0] as [number, number], [500, 1.25, E.inOutSine] as [number, number, (t: number) => number]] };
  const lit = tween(f, T.s(77) + 10, T.s(77) + 60, 0, 1, E.inOutSine);
  return (
    <AbsoluteFill style={{ background: C.vignette }}>
      <Camera f={f} k={k} id="teaser" float={0.6}>
        <Layer depth={0.85} name="bg">
          <rect x={-800} y={-600} width={3600} height={2400} fill={mixHex(C.vignette, C.royalRed, 0.25)} />
          <LightShaft id="ts-l" x1={960} y1={-300} w1={140} x2={960} y2={900} w2={700} color={C.glowWarm} opacity={0.4 * lit} f={f} />
        </Layer>
        <Layer depth={1} name="cert">
          <Glow id="ts-g" x={960} y={540} r={500} color={C.glowWarm} opacity={0.5 * lit} f={f} />
          <g transform={`translate(960,${540 + 6 * Math.sin(f / 40)}) rotate(${-3 + 2 * Math.sin(f / 70)})`} opacity={0.2 + 0.8 * lit}>
            <Certificate w={720} h={460} title="berkshire hathaway" sub="stock certificate · 1962" />
          </g>
        </Layer>
        <Layer depth={1.05} name="air"><Motes f={f} n={30} seed={22} color={C.glowWarm} /></Layer>
      </Camera>
      <Overlay>
        <BigText f={f} at={T.find(77, "gloriously") - 6} text="gloriously petty" x={960} y={920} size={90} color={C.mustard} />
      </Overlay>
    </AbsoluteFill>
  );
};

/* ───────────────────────── S21 the textile mill + the 12.5 cents ───────────────────────── */
const millK = (T: T) =>
  moves([
    at(0, 960, 500, 0.95),
    at(T.find(78, "buying") - 10, 900, 520, 1.08, 90),
    at(T.s(79) - 6, 960, 520, 1.1, 60),
    at(T.s(80) - 6, 1500, 600, 1.4, 50),
    at(T.s(81) - 6, 1350, 560, 1.3, 40),
    at(T.s(82) - 4, 1100, 600, 1.55, 24),
  ]);

const Mill: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = millK(T);
  const warren: Act = {
    seed: 290,
    expr: [[0, "earnest"], [T.s(79), "scheming"], [T.find(80, "eleven"), "happy"], [T.s(81), "curious"], [T.find(81, "thirty-seven"), "shocked"], [T.s(82), "angry"]],
    gest: [[0, "rest"], [T.s(79), "present"], [T.find(80, "agreed"), "show"], [T.s(81), "hold"], [T.s(82), "fist"]],
    look: [[0, 0.8, -0.3], [T.s(80), 1, 0], [T.s(82), 0, 0]],
    turn: [[0, 0.3], [T.s(80), 0.45], [T.s(82), 0.05]],
  };
  const stanton: Act = {
    seed: 291,
    expr: [[0, "neutral"], [T.find(80, "agreed"), "happy"], [T.s(81), "scheming"]],
    gest: [[0, "clasp"], [T.find(80, "agreed"), "show"], [T.s(81), "present"], [T.s(82), "clasp"]],
    talk: [[T.find(80, "agreed"), T.e(80)]],
    look: [[0, -1, 0]],
    turn: [[0, -0.45]],
  };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="mill" float={0.8}>
        <Layer depth={0.08} name="sky"><Sky id="ml-s" mode="day" f={f} clouds={5} /></Layer>
        <Layer depth={0.45} name="far">
          <Hills y={820} color={C.hillShade} seed={41} />
          <rect x={-1400} y={820} width={4800} height={80} fill={C.wallBlue} />
        </Layer>
        <Layer depth={0.75} name="mill">
          <Factory x={520} y={880} w={900} h={360} f={f} />
          <Smoke x={760} y={330} f={f} s={1.2} />
          <g transform="translate(520,560)">
            <rect x={-300} y={-40} width={600} height={80} rx={10} fill={C.woodDark} />
            <FitText text="berkshire hathaway" x={0} y={0} w={560} size={40} fill={C.cream} />
          </g>
          <Tree x={-200} y={890} s={1.1} f={f} kind="pine" seed={3} />
          <Tree x={1180} y={890} s={1.0} f={f} kind="pine" seed={4} />
        </Layer>
        <Layer depth={1} name="yard">
          <Street y={GY} road={C.stone} walk={C.stone} />
          <Character design={WARREN_YOUNG} act={warren} f={f} x={1100} y={GY + 20} scale={1.5} />
          <Character design={STANTON} act={stanton} f={f} x={1650} y={GY + 20} scale={1.5} />
          <Pop f={f} at={T.find(81, "official") - 4} x={1430} y={GY - 520} rot={-6}>
            <rect x={-170} y={-120} width={340} height={240} fill={C.paper} />
            <FitText text="official offer" x={0} y={-80} w={290} size={30} fill={C.inkSoft} />
            <FitText text="$11.375" x={0} y={-10} w={290} size={60} fill={C.inkSoft} />
            <path d="M-120,60 L120,60 M-120,84 L60,84" stroke={C.paperShade} strokeWidth={6} />
          </Pop>
        </Layer>
      </Camera>
      <Overlay>
        <Tag f={f} at={T.find(78, "berkshire")} hold={160} text="new england textiles" k={k} wx={330} wy={500} dx={380} dy={-250} depth={0.75} r={14} size={58} arrive="v" />
        <BigText f={f} at={T.find(78, "1962")} out={T.find(78, "berkshire")} text="1962" x={1500} y={200} size={90} />
        <BigText f={f} at={T.find(78, "eight") - 6} out={T.s(79) + 10} text="~$8 a share" x={1450} y={200} size={90} color={C.mustard} />
        <BigText f={f} at={T.find(79, "simple")} out={T.s(80) - 6} text="plan: sell back at a profit" x={960} y={180} size={74} />
        <BigText f={f} at={T.find(80, "eleven") - 6} out={T.s(81) + 10} text="$11.50" x={1400} y={200} size={110} color={C.chartUp} />
        <BigText f={f} at={T.s(82)} out={T.e(82) + 40} text="12½¢ less" x={640} y={210} size={120} color={C.chartDown} />
      </Overlay>
    </AbsoluteFill>
  );
};

/* ───────────────────────── S22 taking control ───────────────────────── */
const Pie: React.FC<{ p: number; r: number }> = ({ p, r }) => {
  const a = Math.min(0.9999, p) * Math.PI * 2;
  const x = Math.sin(a) * r;
  const y = -Math.cos(a) * r;
  return (
    <g>
      <circle r={r} fill={C.cream} />
      {p > 0.001 && <path d={`M0,0 L0,${-r} A${r},${r} 0 ${a > Math.PI ? 1 : 0} 1 ${x},${y} Z`} fill={C.chartUp} />}
      <circle r={r} fill="none" stroke={C.woodDark} strokeWidth={6} />
    </g>
  );
};

const controlK = (T: T) =>
  moves([
    at(0, 760, 560, 1.35),
    at(T.s(84) - 6, 1000, 520, 1.1, 50),
    at(T.s(85) - 6, 860, 560, 1.4, 50),
  ]);

const Control: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = controlK(T);
  const out = T.find(84, "stanton");
  const sx = tween(f, out, out + 80, 1500, 2350, E.inOutSine);
  const pie = tween(f, T.find(84, "bought"), T.find(84, "control") + 20, 0.1, 0.55, E.inOutSine);
  const warren: Act = {
    seed: 300,
    expr: [[0, "scheming"], [T.s(84), "earnest"], [T.find(84, "control"), "proud"], [T.s(85), "scheming"]],
    gest: [[0, "hips"], [T.s(84), "present"], [T.find(84, "control"), "fist"], [T.s(85), "show"]],
    look: [[0, 0, 0], [out, 1, 0], [T.s(85), 0, -0.4]],
    turn: [[0, 0], [out, 0.4], [T.s(85), 0]],
  };
  const stanton: Act = { seed: 301, expr: [[0, "neutral"], [T.find(84, "control"), "shocked"], [out, "sad"]], gest: [[0, "clasp"], [out, "rest"]], look: [[0, -1, 0], [out, 1, 0.2]], turn: [[0, -0.4], [out, 0.6]] };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="ctl" float={0.8}>
        <Layer depth={0.85} name="wall">
          <RoomWall id="ct" x0={-900} x1={3000} wb={770} wall={C.wallGreen} seams="planks" wainscot={C.woodDark} />
          <Window id="ct-w" x={200} y={320} w={260} h={300} mode="day" f={f} />
          <Door x={2000} y={770} w={200} h={380} color={C.woodDark} />
          <Frame x={1650} y={300} w={240} h={170} color={C.woodDark}>
            {/* a small landscape painting: no words on the wall behind the captions */}
            <rect x={-100} y={-65} width={200} height={130} fill={C.duskTop} />
            <rect x={-100} y={-5} width={200} height={70} fill={C.sage} />
            <path d="M-100,10 Q-40,-30 20,5 Q60,-20 100,0 L100,65 L-100,65 Z" fill={C.pine} />
            <circle cx={50} cy={-35} r={14} fill={C.mustard} />
          </Frame>
        </Layer>
        <Layer depth={1} name="room">
          <Character design={WARREN_MID} act={warren} f={f} x={760} y={GY + 20} scale={1.5} wallShadow={{ dx: -60, dy: -40 }} />
          <Character design={STANTON} act={stanton} f={f} x={sx} y={GY + 20} scale={1.5} />
          <Pop f={f} at={T.find(84, "bought") - 6} x={1180} y={GY - 520}>
            <Pie p={pie} r={120} />
            <g filter="url(#info-shadow)"><FitText text={f > T.find(84, "control") ? "control" : "shares"} x={0} y={170} w={260} size={40} vc={false} /></g>
          </Pop>
          {[0, 1, 2, 3, 4].map((i) => (
            <Drop key={i} f={f} at={T.find(84, "bought") + i * 9} x={980 + (i % 2) * 20} y={GY - 10 - i * 26} h={200}>
              <rect x={-80} y={-22} width={160} height={22} rx={3} fill={i % 2 ? C.paper : C.paperShade} />
            </Drop>
          ))}
        </Layer>
      </Camera>
      <Overlay>
        <BigText f={f} at={T.find(83, "mature")} out={T.s(84)} text="the mature thing" x={1200} y={200} size={84} />
        <BigText f={f} at={T.find(84, "1965") - 6} out={T.s(85)} text="stanton: out (1965)" x={1300} y={200} size={74} />
        <BigText f={f} at={T.find(85, "twelve") - 6} out={T.e(85) + 40} text="all over 12½¢" x={640} y={200} size={96} color={C.mustard} />
      </Overlay>
    </AbsoluteFill>
  );
};

/* ───────────────────────── S23 the dumbest stock / a grudge ───────────────────────── */
const grudgeK = (T: T) =>
  moves([
    at(0, 960, 540, 1.1),
    at(T.s(88) - 6, 760, 500, 1.0, 60),
    at(T.s(89) - 6, 960, 520, 0.92, 60),
    at(T.s(90) - 6, 1300, 600, 1.35, 50),
  ]);

const Grudge: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = grudgeK(T);
  const closed = T.find(88, "1985");
  const dusk = tween(f, T.s(88), closed, 0, 1, E.inOutSine);
  const warren: Act = {
    seed: 310,
    expr: [[0, "earnest"], [T.find(87, "dumbest"), "sad"], [T.s(89), "tired"], [T.s(90), "scheming"]],
    gest: [[0, "rest"], [T.find(87, "dumbest"), "shrug"], [T.s(88), "rest"], [T.s(89), "clasp"], [T.s(90), "hips"]],
    look: [[0, 0, 0], [T.s(88), -1, -0.3], [T.s(90), 0, 0]],
    turn: [[0, 0.1], [T.s(88), -0.4], [T.s(90), 0.1]],
  };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="grudge" float={0.8}>
        <Layer depth={0.08} name="sky">
          <Sky id="gd-d" mode="day" f={f} />
          <g opacity={dusk}><Sky id="gd-k" mode="dusk" f={f} sun={[600, 600]} /></g>
        </Layer>
        <Layer depth={0.5} name="mill">
          <Hills y={820} color={mixHex(C.hillShade, C.duskTop, dusk * 0.4)} seed={51} />
          <Factory x={700} y={860} w={900} h={360} f={f} color={mixHex(C.brickWall, C.duskTop, dusk * 0.3)} />
          <g opacity={1 - dusk}><Smoke x={940} y={300} f={f} s={1.2} /></g>
          <Pop f={f} at={closed - 4} x={700} y={700} from={1.6} cfg={SPR.snap}>
            <Stamp text="closed 1985" s={1.4} />
          </Pop>
        </Layer>
        <Layer depth={1} name="yard">
          <Street y={GY} road={C.stone} walk={C.stone} />
          <Character design={WARREN_MID} act={warren} f={f} x={1300} y={GY + 20} scale={1.5} />
          {Array.from({ length: 10 }, (_, i) => {
            const st = T.find(88, "bleeding") + i * 12;
            const p = clamp((f - st) / 50);
            if (f < st || p >= 1) return null;
            return (
              <g key={i} transform={`translate(${700 + (i % 5) * 60 - p * 200},${GY - 120 + p * p * 300})`} opacity={1 - p}>
                <Coin r={20} spin={f / 4 + i} />
              </g>
            );
          })}
        </Layer>
      </Camera>
      <Overlay>
        <rect width={1920} height={1080} fill={C.duskTop} opacity={0.15 * dusk} style={{ mixBlendMode: "multiply" }} />
        <BigText f={f} at={T.s(86)} out={T.s(87) + 6} text="the kicker?" x={960} y={200} size={84} />
        <BigText f={f} at={T.find(87, "dumbest") - 6} out={T.s(88)} text="“the dumbest stock I ever bought”" x={960} y={200} size={70} color={C.mustard} />
        <Counter f={f} at={T.find(89, "200") - 10} dur={70} from={0} to={200} format={(v) => `$${Math.round(v)} billion mistake`} x={960} y={200} size={84} out={T.s(90) - 4} color={C.chartDown} />
      </Overlay>
    </AbsoluteFill>
  );
};

/* ───────────────────────── registry ───────────────────────── */
export const CH4: BShot[] = [
  { id: "partnership", first: 61, trans: () => ({ type: "whip", dur: 28, dir: 1 }), render: (f, T) => <Partnership f={f} T={T} /> },
  { id: "house58", first: 70, trans: () => ({ type: "whip", dur: 28, dir: -1 }), render: (f, T) => <House58 f={f} T={T} /> },
  { id: "closefund", first: 72, trans: () => ({ type: "whip", dur: 28, dir: 1 }), render: (f, T) => <CloseFund f={f} T={T} /> },
  { id: "teaser", first: 77, trans: () => ({ type: "iris", dur: 40, x: 960, y: 540, feather: 120 }), render: (f, T) => <Teaser f={f} T={T} /> },
  { id: "mill", first: 78, trans: () => ({ type: "bloom", dur: 40, x: 960, y: 540 }), render: (f, T) => <Mill f={f} T={T} /> },
  { id: "control", first: 83, trans: () => ({ type: "whip", dur: 28, dir: 1 }), render: (f, T) => <Control f={f} T={T} /> },
  { id: "grudge", first: 86, trans: () => ({ type: "whip", dur: 28, dir: -1 }), render: (f, T) => <Grudge f={f} T={T} /> },
];

void Flame;
void Newspaper;
void CoffeeCup;
void CoinStack;
void Books;
void Lamp;
void Desk;
void PendantLamp;
void Plant;
void Shelf;
void Chair;
void Zzz;
void DrawArrow;
void noise1;
