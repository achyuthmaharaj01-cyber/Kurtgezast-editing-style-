// Chapter 1: cold open (breakfast, Cokes, the house, the fortune), "never built a gadget",
// "so boring", title, birth in 1930 Omaha, dinner-table stock talk. Sentences 0-14.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Camera, Layer } from "../../components/camera/Camera";
import { Character } from "../../components/character/Character";
import { Act } from "../../components/character/types";
import { Motes, LightShaft, Glow } from "../../components/fx/fx";
import { BigText, Counter, Drop, Pop, fmtMoney } from "../../components/info";
import { BreakfastBag, Certificate, ColaBottle, ContactShadow, FruitPhone, Lectern, Newspaper, Stamp, CalendarCard } from "../../components/props/biz";
import { Books, Lamp } from "../../components/props/props";
import { ColumnBuilding, Counter as ShopCounter, Desk, Fence, Frame, Hills, House, Lamppost, PendantLamp, Plant, RoomWall, Rug, Shelf, Sky, Skyline, Street, Tree, Window, Chair } from "../../sets/kit";
import { C, FONT, SPR } from "../../style/tokens";
import { E, clamp, mixHex, noise1, spr, tween } from "../../lib/anim";
import { BShot, Desat } from "./shot";
import { T, at, moves, scr } from "./tl";
import { BuffettHouse, CarSide, Check, CrossOut, Kiosk, Overlay, Tag, Thought, Zzz } from "./sets";
import { EXTRAS, HOWARD, WARREN_KID, WARREN_OLD } from "./cast";

const GY = 905;

/* ───────────────────────── S01 Omaha street ───────────────────────── */
const KIOSK_X = 430;
const CAR_X = 1020;
const CAR_S = 1.45;
const HOUSE_X = 2760;

const omahaK = (T: T) =>
  moves([
    at(0, 880, 640, 1.6),
    at(T.s(1) - 8, 1010, 600, 1.55, 44),
    at(T.s(2) - 16, HOUSE_X, 575, 1.12, 32),
    at(T.s(3) - 6, 1880, 480, 0.74, 120),
  ]);

const SEASONS: [string, string][] = [
  [C.pine, C.pineLight],
  [C.brick, C.mustard],
  [C.cloudShade, C.cloud],
  [C.apronGreen, C.pineLight],
];
const seasonCol = (t: number): [string, string] => {
  const i = Math.floor(t) % 4;
  const j = (i + 1) % 4;
  const u = E.inOutSine(clamp((t % 1) * 1.5 - 0.25));
  return [mixHex(SEASONS[i][0], SEASONS[j][0], u), mixHex(SEASONS[i][1], SEASONS[j][1], u)];
};

const Omaha: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = omahaK(T);
  const carIn = tween(f, 0, 120, 1, 0, E.outCubic);
  const carX = CAR_X + carIn * 1000;
  const roll = ((carX - CAR_X) / 46 / CAR_S) * 57.3;
  const dusk = tween(f, T.s(3) - 6, T.s(3) + 110, 0, 1, E.inOutSine);
  const seasonT = tween(f, T.find(2, "same"), T.e(2) + 20, 0, 4, E.linear);
  const [tc, tl] = seasonCol(seasonT);
  const warren: Act = {
    seed: 101,
    expr: [[0, "neutral"], [T.find(0, "breakfast") - 10, "happy"], [T.s(1), "joy"], [T.s(1) + 40, "happy"]],
    gest: [[0, "rest"]],
    look: [[0, -1, 0], [T.s(1) - 10, 0.1, -0.1]],
    turn: [[0, -0.55], [T.s(1) - 14, 0.1]],
  };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="omaha" float={0.8}>
        <Layer depth={0.08} name="sky">
          <Sky id="om-day" mode="day" f={f} sun={[600, 120]} x0={-1600} x1={4600} />
          <g opacity={dusk}>
            <Sky id="om-dusk" mode="dusk" f={f} sun={[900, 520]} x0={-1600} x1={4600} />
          </g>
        </Layer>
        <Layer depth={0.35} name="far">
          <Hills y={790} color={mixHex(C.hillShade, C.duskBottom, dusk * 0.35)} seed={3} amp={80} x0={-1600} x1={5200} />
          <Skyline y={800} seed={4} color={mixHex(C.slateBlue, C.duskTop, dusk * 0.4)} f={f} x0={300} x1={2500} hmin={110} hmax={330} />
          <g opacity={dusk}>
            <Skyline y={800} seed={4} color={mixHex(C.slateBlue, C.duskTop, 0.4)} lit f={f} x0={300} x1={2500} hmin={110} hmax={330} />
          </g>
        </Layer>
        <Layer depth={0.7} name="mid">
          <Hills y={880} color={mixHex(C.hill, C.duskBottom, dusk * 0.3)} seed={8} amp={40} x0={-1600} x1={5200} />
          <House x={1520} y={870} w={380} h={230} f={f} wall={C.wallCream} roof={C.roofSlate} lit={dusk > 0.5} />
          <House x={3900} y={870} w={420} h={250} f={f} wall={C.timberWhite} roof={C.brickWall} door={C.teal} lit={dusk > 0.5} />
          <Tree x={-100} y={880} s={1.1} f={f} seed={2} color={tc} light={tl} />
          <Tree x={2050} y={880} s={1.25} f={f} seed={5} color={tc} light={tl} />
          <Tree x={3420} y={880} s={1.1} f={f} seed={7} kind="pine" />
        </Layer>
        <Layer depth={1} name="street">
          <Street y={GY} x0={-1600} x1={5600} />
          <Kiosk x={KIOSK_X} y={GY} f={f} />
          <BuffettHouse x={HOUSE_X} y={GY} f={f} lit={dusk} />
          <Tree x={HOUSE_X - 560} y={GY} s={1.35} f={f} seed={9} color={tc} light={tl} />
          <Tree x={HOUSE_X + 560} y={GY} s={1.2} f={f} seed={11} color={tc} light={tl} />
          <CarSide x={carX} y={GY + 40} s={CAR_S} color={C.slateBlue} roll={roll}>
            <Character design={WARREN_OLD} act={warren} f={f} x={-50} y={-6} scale={0.58} shadow={false} />
          </CarSide>
          <Drop f={f} at={T.find(0, "breakfast")} x={CAR_X - 190} y={GY - 190} h={120}>
            <BreakfastBag s={0.55} />
          </Drop>
          {[0, 1, 2, 3, 4].map((i) => (
            <Drop key={i} f={f} at={T.find(1, "five") - 4 + i * 6} x={CAR_X - 100 + i * 50} y={GY + 40 - 186 * CAR_S} h={220}>
              <ColaBottle s={0.5} />
            </Drop>
          ))}
        </Layer>
        <Layer depth={1.32} name="fg">
          <Lamppost id="om-lamp" x={1840} y={1040} s={1.4} f={f} lit={dusk > 0.4} />
          <Fence x0={3250} x1={4300} y={1060} />
        </Layer>
      </Camera>
      <Overlay>
        <rect width={1920} height={1080} fill={C.duskTop} opacity={0.18 * dusk} style={{ mixBlendMode: "multiply" }} />
        <Counter f={f} at={T.find(0, "three") - 6} dur={50} from={0} to={3.17} format={(v) => fmtMoney(v, 2)} x={1310} y={300} size={120} out={T.s(1) + 30} />
        <BigText f={f} at={T.find(1, "five")} out={T.e(1) + 20} text="×5 a day" x={1500} y={330} size={84} />
        <Tag f={f} at={T.find(2, "house")} hold={170} text="same house" k={k} wx={HOUSE_X} wy={GY - 560} dx={-330} dy={-60} />
        <Counter f={f} at={T.find(2, "seventy") - 24} dur={70} from={0} to={70} format={(v) => `~${Math.round(v)} years`} x={1350} y={950} size={96} out={T.s(3) + 20} />
        <Counter f={f} at={T.find(3, "150") - 4} dur={80} from={0} to={150} format={(v) => `$${Math.round(v)} billion`} x={960} y={250} size={130} />
      </Overlay>
    </AbsoluteFill>
  );
};

/* ───────────────────────── S02 the study: no gadget, no startup, no viral ───────────────────────── */
const Rocket: React.FC = () => (
  <g>
    <path d="M0,-70 Q30,-40 26,20 L-26,20 Q-30,-40 0,-70 Z" fill={C.cream} />
    <circle cx={0} cy={-18} r={12} fill={C.slateBlue} />
    <path d="M-26,0 L-44,30 L-24,22 Z M26,0 L44,30 L24,22 Z" fill={C.royalRed} />
    <path d="M-14,22 Q0,52 14,22 Z" fill={C.mustard} />
  </g>
);
const Viral: React.FC = () => (
  <g>
    <path d="M0,30 C-60,-10 -40,-60 0,-30 C40,-60 60,-10 0,30 Z" fill={C.heart} />
    <text x={0} y={70} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill={C.ink}>1M</text>
  </g>
);

const STUDY_W = 960;
const studyK = (T: T) =>
  moves([
    at(0, STUDY_W, 560, 1.18),
    at(T.s(5) - 10, STUDY_W + 40, 540, 1.24, 60),
    at(T.s(6) - 10, STUDY_W - 30, 530, 1.3, 60),
  ]);

export const StudySet: React.FC<{ f: number; mode?: "day" | "dusk" | "night"; id: string }> = ({ f, mode = "dusk", id }) => (
  <g>
    <RoomWall id={id} x0={-900} x1={2900} wb={770} wall={C.wallCream} seams="stripes" stripe={C.wallCreamDark} wainscot={C.wainscot} />
    <Window id={`${id}-w`} x={460} y={360} w={300} h={340} mode={mode} f={f} curtain={C.royalRed} />
    <Shelf x={1400} y={300} w={460}>
      <Books x={-200} y={0} n={9} seed={4} />
    </Shelf>
    <Shelf x={1400} y={500} w={460}>
      <Books x={-200} y={0} n={8} seed={7} />
    </Shelf>
    <Frame x={960} y={260} w={220} h={160} color={C.woodDark}>
      <Certificate w={170} h={110} title="public speaking" sub="certificate" />
    </Frame>
    <Rug x={960} y={930} rx={720} ry={70} />
  </g>
);

const Study: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = studyK(T);
  const warren: Act = {
    seed: 102,
    expr: [[0, "neutral"], [T.find(4, "gadget"), "earnest"], [T.s(6), "happy"]],
    gest: [[0, "rest"], [T.find(4, "gadget") + 8, "shrug"], [T.s(5) + 30, "rest"], [T.s(6) + 10, "hips"]],
    look: [[0, -0.4, -0.6], [T.s(5), 0.3, -0.6], [T.s(6), 0.6, -0.5], [T.e(6), 0, 0]],
    turn: [[0, -0.2], [T.s(5), 0], [T.s(6), 0.25]],
  };
  const items: [number, string, number][] = [
    [4, "gadget", 640],
    [5, "startup", 960],
    [6, "viral", 1280],
  ];
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="study" float={0.8}>
        <Layer depth={0.85} name="wall">
          <StudySet f={f} id="st1" />
        </Layer>
        <Layer depth={1} name="room">
          <Desk x={1450} y={GY} w={420} h={170} />
          <Lamp x={1560} y={GY - 170} s={1} f={f} />
          <Character design={WARREN_OLD} act={warren} f={f} x={960} y={GY + 20} scale={1.5} wallShadow={{ dx: -60, dy: -40 }} />
          {items.map(([sk, word, x], i) => {
            const a = T.s(sk) - 4;
            return (
              <Pop key={i} f={f} at={a} x={x} y={300 + (i === 1 ? -30 : 0)} cfg={SPR.bouncy}>
                <Thought x={0} y={0} r={105} tail={[i === 0 ? 1 : i === 2 ? -1 : 0, 1]}>
                  {i === 0 && <FruitPhone s={0.55} />}
                  {i === 1 && <Rocket />}
                  {i === 2 && <Viral />}
                  <CrossOut f={f} at={T.find(sk, word) + 4} s={0.9} />
                </Thought>
              </Pop>
            );
          })}
        </Layer>
        <Layer depth={1.05} name="air">
          <Motes f={f} n={26} seed={3} color={C.glowWarm} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

/* ───────────────────────── S03 the boring lecture ───────────────────────── */
const hallK = (T: T) =>
  moves([
    at(0, 760, 520, 1.25),
    at(T.find(7, "boring") - 30, 900, 500, 1.15, 50),
    at(T.find(7, "most") - 6, 1640, 560, 1.3, 36),
    at(T.s(8) - 4, 1250, 540, 0.98, 70),
  ]);

const AUD = [EXTRAS.studentA, EXTRAS.investorA, EXTRAS.studentB, EXTRAS.investorB, EXTRAS.friend];

const Hall: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = hallK(T);
  const sleep = T.find(7, "sit");
  const wake = T.find(8, "sit") - 6;
  const warren: Act = {
    seed: 103,
    expr: [[0, "earnest"], [T.find(7, "boring"), "happy"], [T.s(8), "happy"]],
    gest: [[0, "present"], [T.find(7, "boring") - 10, "point"], [T.find(7, "most"), "present"], [T.s(8), "presentL"]],
    talk: [[10, T.find(7, "boring") + 30]],
    look: [[0, 0.8, 0], [T.s(8), 0, 0]],
    turn: [[0, 0.45], [T.s(8), 0.1]],
  };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="hall" float={0.8}>
        <Layer depth={0.85} name="wall">
          <RoomWall id="hall" x0={-900} x1={3400} wb={760} wall={C.wallBlue} seams="planks" wainscot={C.wainscot} />
          <g transform="translate(900,330)">
            <rect x={-430} y={-200} width={860} height={400} rx={16} fill={C.woodDark} />
            <rect x={-410} y={-180} width={820} height={360} rx={8} fill={C.chalk} />
            <g opacity={clamp((f - (T.find(7, "boring") - 60)) / 10)}>
              <text x={-370} y={-90} fontFamily={FONT} fontWeight={900} fontSize={56} fill={C.chalkLine}>how to get rich:</text>
            </g>
            {["1. buy good companies", "2. wait", "3. keep waiting"].map((ln, i) => (
              <g key={i} opacity={clamp((f - (T.find(7, "boring") - 46 + i * 14)) / 10) * 0.85}>
                <text x={-370} y={i * 70} fontFamily={FONT} fontWeight={900} fontSize={46} fill={C.chalkLine}>{ln}</text>
              </g>
            ))}
            <Pop f={f} at={T.find(7, "boring")} x={240} y={60} from={2.4} cfg={SPR.snap}>
              <Stamp text="boring" s={1.5} />
            </Pop>
          </g>
          <PendantLamp id="hall-l1" x={300} y={-60} f={f} />
          <PendantLamp id="hall-l2" x={1900} y={-60} f={f} />
        </Layer>
        <Layer depth={1} name="room">
          <g transform={`translate(560,${GY})`}>
            <Lectern s={1.1} />
          </g>
          <Character design={WARREN_OLD} act={warren} f={f} x={420} y={GY + 10} scale={1.45} wallShadow={{ dx: -50, dy: -40 }} />
          {AUD.map((d, i) => {
            const x = 1250 + i * 190;
            const awake = i === 0 ? wake : 1e9;
            const a: Act = {
              seed: 200 + i,
              expr: [[0, "neutral"], [sleep + i * 8, "tired"], [awake, "shocked"], [awake + 30, "curious"]],
              gest: [[0, "rest"], [sleep + i * 8, "clasp"], [awake, "rest"]],
              look: [[0, -0.9, 0], [sleep + i * 8, -0.3, 0.8], [awake, 0, 0]],
              turn: [[0, -0.5], [awake + 4, 0.1]],
              hop: i === 0 ? [awake] : [],
            };
            return (
              <g key={i}>
                <Chair x={x} y={GY + 40 + (i % 2) * 24} s={0.9} />
                <Character design={d} act={a} f={f} x={x} y={GY + 40 + (i % 2) * 24} scale={1.25} />
                <Zzz x={x + 40} y={GY - 360 + (i % 2) * 24} f={f} start={sleep + i * 8} seed={i + 1} />
              </g>
            );
          })}
        </Layer>
        <Layer depth={1.05} name="air">
          <Motes f={f} n={24} seed={8} color={C.glowWarm} />
        </Layer>
      </Camera>
      <Overlay>
        <BigText f={f} at={T.find(7, "biggest")} out={T.find(7, "boring") - 50} text={"one of the biggest\nempires in history"} x={1420} y={140} size={70} />
      </Overlay>
    </AbsoluteFill>
  );
};

/* ───────────────────────── S04 title over dusk Omaha ───────────────────────── */
const skyK = (z0: number, z1: number, dur: number) => ({ x: [[0, 0] as [number, number], [dur, 30, E.inOutSine] as [number, number, (t: number) => number]], y: [[0, -40] as [number, number]], z: [[0, z0] as [number, number], [dur, z1, E.inOutSine] as [number, number, (t: number) => number]] });

const OmahaSkyline: React.FC<{ f: number; era: "now" | "1930"; dusk: number }> = ({ f, era, dusk }) => {
  const old = era === "1930";
  return (
    <>
      <Layer depth={0.05} name="sky">
        <Sky id={`os-${era}`} mode={dusk > 0.5 ? "dusk" : "day"} f={f} sun={[1300, 560]} x0={-1400} x1={3400} clouds={7} />
      </Layer>
      <Layer depth={0.3} name="far">
        <Hills y={800} color={old ? C.hillShade : mixHex(C.hillShade, C.duskTop, 0.35)} seed={12} amp={70} />
        <Skyline y={810} seed={old ? 21 : 4} color={old ? C.stone : mixHex(C.slateBlue, C.duskTop, 0.4)} lit={!old} f={f} x0={200} x1={1800} hmin={old ? 80 : 140} hmax={old ? 240 : 480} />
      </Layer>
      <Layer depth={0.6} name="mid">
        <Hills y={900} color={old ? C.hill : mixHex(C.hill, C.duskBottom, 0.3)} seed={13} amp={50} />
        {[-300, 250, 1500, 2100].map((x, i) => (
          <House key={i} x={x} y={900} w={300 + (i % 2) * 80} h={190} f={f} wall={i % 2 ? C.wallCream : C.timberWhite} roof={old ? C.roofSlate : C.roofSlate} lit={!old} chimney={i % 2 === 0} />
        ))}
        {[-60, 760, 1200, 1800].map((x, i) => (
          <Tree key={i} x={x} y={905} s={0.95} f={f} seed={30 + i} />
        ))}
      </Layer>
    </>
  );
};

const Title: React.FC<{ f: number; T: T }> = ({ f, T }) => (
  <AbsoluteFill>
    <Camera f={f} k={skyK(1.08, 1.0, 400)} id="title" float={0.6}>
      <OmahaSkyline f={f} era="now" dusk={1} />
      <Layer depth={1} name="ground">
        <Street y={1010} />
        <Lamppost id="t-l1" x={300} y={1010} s={1.2} lit f={f} />
        <Lamppost id="t-l2" x={1650} y={1010} s={1.2} lit f={f} />
      </Layer>
    </Camera>
    <Overlay>
      <BigText f={f} at={T.s(9) + 2} out={T.e(9) + 6} text="how warren buffett" x={960} y={400} size={92} />
      <BigText f={f} at={T.find(9, "actually")} out={T.e(9) + 10} text="actually built his empire" x={960} y={510} size={104} color={C.mustard} />
    </Overlay>
  </AbsoluteFill>
);

/* ───────────────────────── S05 Omaha, 1930 ───────────────────────── */
const BREAD = [EXTRAS.investorA, EXTRAS.trader, EXTRAS.barber, EXTRAS.investorB, EXTRAS.friend];

const y1930K = (T: T) =>
  moves([
    at(0, 960, 470, 1.0),
    at(T.s(11) - 10, 1260, 600, 1.2, 70),
    at(T.s(12) - 6, 520, 680, 1.6, 34),
  ]);

const Omaha1930: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = y1930K(T);
  const kid: Act = {
    seed: 105,
    expr: [[0, "curious"], [T.s(12), "nervous"], [T.s(12) + 50, "happy"]],
    gest: [[0, "rest"], [T.s(12) - 4, "shrug"], [T.e(12) + 30, "rest"]],
    look: [[0, 0.8, 0], [T.s(12) - 8, 0, 0]],
    turn: [[0, 0.4], [T.s(12) - 10, 0]],
  };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="y1930" float={0.6}>
        <OmahaSkyline f={f} era="1930" dusk={0} />
        <Layer depth={1} name="street">
          <Street y={1010} road={C.slateDark} />
          <g transform="translate(1500,1010)">
            <rect x={-260} y={-380} width={520} height={380} fill={C.brickWall} />
            <rect x={-200} y={-300} width={400} height={170} fill={C.slateBlue} />
            <rect x={-290} y={-420} width={580} height={60} rx={6} fill={C.woodDark} />
            <text x={0} y={-378} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill={C.cream}>free soup</text>
            <rect x={-60} y={-120} width={120} height={120} fill={C.woodDark} />
          </g>
          {BREAD.map((d, i) => {
            const a: Act = { seed: 300 + i, expr: [[0, i % 2 ? "sad" : "tired"]], gest: [[0, i % 2 ? "clasp" : "rest"]], look: [[0, 0.7, 0.3]], turn: [[0, 0.5]] };
            return <Character key={i} design={d} act={a} f={f} x={1130 - i * 150} y={1020 + (i % 2) * 10} scale={1.15} />;
          })}
          <g transform="translate(470,1010)">
            <rect x={-70} y={-24} width={240} height={24} fill={C.stone} />
            <Character design={WARREN_KID} act={kid} f={f} x={40} y={-20} scale={1.3} />
          </g>
          <ColumnBuilding x={-500} y={1010} w={520} h={380} color={C.stone} cols={5} />
        </Layer>
        <Layer depth={1.3} name="fg">
          <Lamppost id="y30-l" x={850} y={1150} s={1.5} f={f} />
        </Layer>
      </Camera>
      <Desat amount={0.6} />
      <Overlay>
        <Pop f={f} at={T.find(10, "august") - 6} out={T.s(11) + 10} x={1500} y={280}>
          <CalendarCard text="aug 30, 1930" s={1.2} />
        </Pop>
        <Tag f={f} at={T.find(10, "omaha")} hold={140} text="omaha, nebraska" k={k} wx={900} wy={760} dx={-260} dy={-200} />
        <BigText f={f} at={T.find(11, "great")} out={T.s(12) + 4} text="the great depression" x={960} y={180} size={80} />
        <BigText f={f} at={T.s(12)} out={T.e(12) + 60} text="great timing, warren." x={1180} y={250} size={76} color={C.mustard} />
      </Overlay>
    </AbsoluteFill>
  );
};

/* ───────────────────────── S06 dinner table: stocks, not baseball ───────────────────────── */
const dinnerK = (T: T) =>
  moves([
    at(0, 960, 560, 1.15),
    at(T.find(13, "stockbroker") - 20, 760, 520, 1.32, 50),
    at(T.s(14) - 6, 1000, 520, 1.12, 60),
    at(T.find(14, "warren") - 10, 1250, 560, 1.34, 50),
  ]);

const BaseballIcon: React.FC = () => (
  <g>
    <circle r={44} fill={C.cream} />
    <path d="M-30,-32 Q-10,0 -30,32 M30,-32 Q10,0 30,32" stroke={C.royalRed} strokeWidth={4} fill="none" />
  </g>
);
const MiniChart: React.FC<{ f: number; at: number }> = ({ f, at }) => {
  const p = clamp(tween(f, at, at + 40, 0, 1, E.outCubic));
  const L = 170;
  return (
    <g>
      <path d="M-55,40 L-55,-40 M-55,40 L60,40" stroke={C.inkSoft} strokeWidth={5} strokeLinecap="round" />
      <path d="M-50,30 L-20,10 L5,20 L30,-15 L55,-35" stroke={C.chartUp} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={L} strokeDashoffset={L * (1 - p)} />
    </g>
  );
};

const Dinner: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = dinnerK(T);
  const howard: Act = {
    seed: 106,
    expr: [[0, "earnest"], [T.find(13, "stockbroker"), "proud"], [T.s(14), "earnest"]],
    gest: [[0, "hold"], [T.find(13, "congressman") - 10, "present"], [T.s(14) + 20, "hold"]],
    talk: [[T.s(14), T.e(14)]],
    look: [[0, 0.3, 0.3], [T.find(13, "stockbroker"), 0, 0], [T.s(14), 1, 0.1]],
    turn: [[0, 0.3], [T.find(13, "stockbroker"), 0.05], [T.s(14), 0.5]],
  };
  const kid: Act = {
    seed: 107,
    expr: [[0, "neutral"], [T.find(14, "warren"), "curious"], [T.find(14, "stocks"), "joy"]],
    gest: [[0, "rest"], [T.find(14, "stocks"), "clasp"]],
    look: [[0, -1, -0.2]],
    turn: [[0, -0.45]],
    hop: [T.find(14, "stocks") + 4],
  };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="dinner" float={0.8}>
        <Layer depth={0.85} name="wall">
          <RoomWall id="dn" x0={-900} x1={2900} wb={770} wall={C.wallGreen} seams="stripes" wainscot={C.wainscot} />
          <Window id="dn-w" x={960} y={330} w={280} h={300} mode="dusk" f={f} curtain={C.mustard} />
          <Frame x={420} y={300} w={200} h={150}>
            <Pop f={f} at={T.find(13, "congressman")} from={0.6}>
              <ColumnBuilding x={0} y={50} w={150} h={90} dome cols={4} steps={false} />
            </Pop>
          </Frame>
          <Plant x={1700} y={770} f={f} s={1.1} />
          <PendantLamp id="dn-l" x={960} y={-80} f={f} color={C.brass} />
        </Layer>
        <Layer depth={1} name="room">
          <Character design={HOWARD} act={howard} f={f} x={700} y={GY + 10} scale={1.5} wallShadow={{ dx: -60, dy: -40 }}
            rightProp={<g transform="translate(60,30) rotate(-14)"><Newspaper w={120} h={150} title="stocks" /></g>} />
          <Character design={WARREN_KID} act={kid} f={f} x={1250} y={GY + 40} scale={1.45} wallShadow={{ dx: 60, dy: -40 }} />
          <g transform={`translate(960,${GY + 70})`}>
            <rect x={-600} y={-120} width={1200} height={30} rx={10} fill={C.woodLight} />
            <rect x={-600} y={-92} width={1200} height={220} fill={C.wood} />
            <ellipse cx={-180} cy={-128} rx={70} ry={14} fill={C.shirtWhite} />
            <ellipse cx={180} cy={-128} rx={70} ry={14} fill={C.shirtWhite} />
          </g>
          <Pop f={f} at={T.find(14, "baseball") - 4} out={T.find(14, "warren") + 20} x={1560} y={380}>
            <Thought x={0} y={0} r={90} tail={[-1, 1]}>
              <BaseballIcon />
              <CrossOut f={f} at={T.find(14, "warren") - 6} s={0.8} />
            </Thought>
          </Pop>
          <Pop f={f} at={T.find(14, "stocks") - 6} x={1180} y={330}>
            <Thought x={0} y={0} r={110} tail={[0.3, 1]}>
              <MiniChart f={f} at={T.find(14, "stocks")} />
            </Thought>
          </Pop>
        </Layer>
        <Layer depth={1.05} name="air">
          <Motes f={f} n={22} seed={5} color={C.glowWarm} />
        </Layer>
      </Camera>
      <Overlay>
        <Tag f={f} at={T.find(13, "howard")} hold={T.find(13, "stockbroker") - T.find(13, "howard") + 10} text="dad: howard" k={k} wx={700} wy={GY - 400} dx={-260} dy={-110} />
        <Tag f={f} at={T.find(13, "stockbroker")} hold={T.find(13, "congressman") - T.find(13, "stockbroker")} text="stockbroker" k={k} wx={700} wy={GY - 400} dx={-260} dy={-110} />
        <Tag f={f} at={T.find(13, "congressman")} hold={110} text="congressman" k={k} wx={420} wy={300} dx={300} dy={-130} depth={0.85} />
        <BigText f={f} at={T.find(14, "baseball")} out={T.find(14, "warren") + 10} text="other kids" x={1560} y={190} size={60} />
      </Overlay>
    </AbsoluteFill>
  );
};

/* ───────────────────────── registry ───────────────────────── */
export const CH1: BShot[] = [
  { id: "omaha", first: 0, render: (f, T) => <Omaha f={f} T={T} /> },
  {
    id: "study",
    first: 4,
    trans: ({ T, f }) => {
      const p = scr(omahaK(T), f + 20, HOUSE_X + 200, GY - 200);
      return { type: "push", dur: 40, x: p.x, y: p.y, scaleA: 6, scaleB: 1.3 };
    },
    render: (f, T) => <Study f={f} T={T} />,
  },
  { id: "hall", first: 7, trans: () => ({ type: "whip", dur: 28, dir: 1 }), render: (f, T) => <Hall f={f} T={T} /> },
  { id: "title", first: 9, trans: () => ({ type: "whip", dur: 30, dir: -1, vertical: true }), render: (f, T) => <Title f={f} T={T} /> },
  { id: "y1930", first: 10, trans: () => ({ type: "dissolveZoom", dur: 44, scaleA: 1.04, scaleB: 0.97 }), render: (f, T) => <Omaha1930 f={f} T={T} /> },
  {
    id: "dinner",
    first: 13,
    trans: ({ T, f }) => {
      const p = scr(y1930K(T), f + 20, 510, 1010 - 20 - 230);
      return { type: "push", dur: 40, x: p.x, y: p.y, scaleA: 5, scaleB: 1.3 };
    },
    render: (f, T) => <Dinner f={f} T={T} />,
  },
];

void Glow;
void LightShaft;
void ContactShadow;
void ShopCounter;
void Check;
void spr;
void noise1;
