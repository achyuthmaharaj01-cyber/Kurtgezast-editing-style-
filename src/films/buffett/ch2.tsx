// Chapter 2: the profitable strange kid. Coke resale, paper route, first tax return, pinball
// franchise. Sentences 15-30.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Camera, Layer } from "../../components/camera/Camera";
import { Character } from "../../components/character/Character";
import { Act, CharacterDesign } from "../../components/character/types";
import { Motes, Glow } from "../../components/fx/fx";
import { BigText, Counter, Drop, Pop, fmtMoney, DrawArrow } from "../../components/info";
import { Bicycle, Coin, ColaBottle, ColaCrate, ContactShadow, Newspaper, Pinball, Stamp, TaxForm, CoinStack } from "../../components/props/biz";
import { Books, Lamp, PocketWatch } from "../../components/props/props";
import { ColumnBuilding, Counter as ShopCounter, Desk, Frame, Hills, House, Lamppost, PendantLamp, RoomWall, Shelf, Sky, Street, Tree, Window, Fence, Chair } from "../../sets/kit";
import { C, FONT, SPR } from "../../style/tokens";
import { E, clamp, noise1, tween } from "../../lib/anim";
import { BShot } from "./shot";
import { T, at, moves, scr } from "./tl";
import { Overlay, Tag, Thought } from "./sets";
import { EXTRAS, GRANDPA, WARREN_KID, WARREN_PAPERBOY, WARREN_TEEN } from "./cast";

const GY = 905;

const KID_A: CharacterDesign = { ...WARREN_KID, id: "kidA", hair: "braids", hairColor: C.hairDark, hairShade: C.hairDarkShade, browColor: C.hairDark, skin: C.skinDeep, overlay: "dress", overlayColor: C.royalRed, overlayShade: "#6A2420", iris: "brown" };
const KID_B: CharacterDesign = { ...WARREN_KID, id: "kidB", hair: "spiky", hairColor: C.hairBlond, hairShade: "#B4853F", browColor: "#9C7234", skin: C.skinPeach, overlay: "none", shirt: C.teal, shirtShade: C.tealDark, iris: "green" };
const KID_C: CharacterDesign = { ...WARREN_KID, id: "kidC", hair: "bob", hairColor: C.hairAuburn, hairShade: C.hairAuburnDark, browColor: C.hairAuburnDark, skin: C.skinWarm, overlay: "dress", overlayColor: C.sage, overlayShade: C.apronGreenDark };
const KID_PJ: CharacterDesign = { ...WARREN_KID, id: "kidPJ", hair: "swoop", hairColor: C.hairBrown, skin: C.skinTan, overlay: "none", shirt: C.wallBlue, shirtShade: C.slateBlue, pants: C.wallBlue, iris: "brown" };

/* ───────────────────────── S07 grandpa's grocery + the bottle stand ───────────────────────── */
const groceryK = (T: T) =>
  moves([
    at(0, 900, 560, 1.18),
    at(T.s(16) - 6, 760, 600, 1.4, 50),
    at(T.find(17, "grandfather") - 10, 900, 560, 1.25, 50),
    at(T.find(17, "sold") - 14, 2350, 560, 1.22, 40),
    at(T.s(18) - 6, 2350, 520, 1.05, 60),
    at(T.s(20) - 10, 3250, 600, 1.35, 44),
  ]);

const Grocery: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = groceryK(T);
  const buy = T.find(17, "quarter");
  const sell = T.find(17, "sold");
  const nickel = T.find(17, "nickel");
  const kid: Act = {
    seed: 120,
    expr: [[0, "scheming"], [T.s(16), "proud"], [buy - 20, "curious"], [buy + 10, "happy"], [sell, "earnest"], [T.s(18), "proud"], [T.s(19), "joy"]],
    gest: [[0, "rest"], [T.s(16), "hips"], [buy - 24, "rest"], [buy - 10, "hold"], [sell, "present"], [T.s(18), "hips"], [T.s(19), "cheer"], [T.s(19) + 50, "hips"]],
    look: [[0, 0.1, 0], [T.find(17, "grandfather") - 20, -0.9, -0.3], [sell, 0.9, 0], [T.s(18), 0, 0]],
    turn: [[0, 0.1], [T.find(17, "grandfather") - 20, -0.5], [sell, 0.45], [T.s(18), 0.05]],
    hop: [T.s(19) + 2],
  };
  // kid walks from the counter to the stand during the whip (hidden by motion blur)
  const kidX = tween(f, sell - 14, sell + 26, 1080, 2150, E.inOutCubic);
  const grandpa: Act = {
    seed: 121,
    expr: [[0, "happy"], [buy - 30, "earnest"], [buy, "happy"]],
    gest: [[0, "clasp"], [buy - 34, "present"], [buy + 30, "clasp"]],
    look: [[0, 0.7, 0.3]],
    turn: [[0, 0.4]],
  };
  const buyers: [CharacterDesign, number][] = [
    [KID_A, 2450],
    [KID_B, 2620],
    [KID_C, 2790],
  ];
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="groc" float={0.8}>
        <Layer depth={0.85} name="back">
          <Sky id="gr-sky" mode="day" f={f} x0={1600} x1={4600} sun={[3400, 120]} />
          <Hills y={760} color={C.hill} seed={4} x0={1600} x1={4600} />
          <House x={2500} y={780} w={360} h={220} f={f} wall={C.timberWhite} />
          <House x={3300} y={780} w={340} h={210} f={f} wall={C.wallCream} roof={C.brickWall} door={C.teal} />
          <Tree x={2900} y={790} s={1.05} f={f} seed={6} />
          <Tree x={3800} y={790} s={1.05} f={f} seed={8} />
          <RoomWall id="gr" x0={-900} x1={1720} wb={770} wall={C.wallOchre} seams="planks" wainscot={C.wood} />
          <rect x={1700} y={-500} width={60} height={1300} fill={C.woodDark} />
          <Shelf x={600} y={280} w={700}>
            {[0, 1, 2, 3, 4, 5, 6].map((i) => (
              <g key={i} transform={`translate(${-300 + i * 100},0)`}>
                <rect x={-30} y={-70} width={60} height={70} rx={6} fill={[C.brick, C.mustard, C.teal, C.sage, C.royalRed, C.cream, C.slateBlue][i]} />
                <rect x={-30} y={-50} width={60} height={20} fill={C.cream} opacity={0.6} />
              </g>
            ))}
          </Shelf>
          <Shelf x={600} y={480} w={700}>
            {[0, 1, 2, 3, 4].map((i) => (
              <g key={i} transform={`translate(${-280 + i * 140},0)`}>
                <ColaCrate s={0.45} n={6} />
              </g>
            ))}
          </Shelf>
          <g transform="translate(1250,180)">
            <rect x={-170} y={-50} width={340} height={100} rx={12} fill={C.woodDark} />
            <text x={0} y={18} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={46} fill={C.cream}>grocery</text>
          </g>
        </Layer>
        <Layer depth={1} name="room">
          <Street y={GY + 20} x0={1720} x1={4600} />
          <Character design={GRANDPA} act={grandpa} f={f} x={560} y={GY - 40} scale={1.45} />
          <ShopCounter x={600} y={GY + 30} w={720} h={250} color={C.wood} top={C.woodLight} />
          <Pop f={f} at={buy - 30} x={760} y={GY - 220}>
            <ColaCrate s={0.7} n={6} />
          </Pop>
          <Pop f={f} at={buy} x={880} y={GY - 260} cfg={SPR.bouncy}>
            <Coin r={34} spin={f / 6} />
          </Pop>
          {/* the bottle stand outside */}
          <g transform={`translate(2250,${GY + 30})`}>
            <rect x={-190} y={-170} width={380} height={170} fill={C.wood} />
            <rect x={-210} y={-190} width={420} height={26} rx={6} fill={C.woodLight} />
            <rect x={-190} y={-430} width={16} height={260} fill={C.woodDark} />
            <rect x={174} y={-430} width={16} height={260} fill={C.woodDark} />
            <rect x={-200} y={-460} width={400} height={70} rx={8} fill={C.cream} />
            <text x={0} y={-412} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={44} fill={C.brick}>cola 5¢</text>
          </g>
          <Character design={WARREN_KID} act={kid} f={f} x={kidX} y={GY + 30} scale={1.4} />
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const t = nickel - 30 + i * 12;
            const gone = t + 40;
            const bx = tween(f, gone, gone + 26, 2160 + i * 34, 2440 + (i % 3) * 170, E.inOutCubic);
            const by = tween(f, gone, gone + 26, GY - 160, GY - 230, E.inOutCubic);
            return (
              <g key={i} opacity={f > gone + 30 ? clamp(1 - (f - gone - 30) / 14) : 1}>
                <Drop f={f} at={sell - 4 + i * 5} x={bx} y={by} h={160}>
                  <ColaBottle s={0.42} />
                </Drop>
              </g>
            );
          })}
          {buyers.map(([d, x], i) => {
            const a: Act = {
              seed: 130 + i,
              expr: [[0, "curious"], [nickel - 20 + i * 24, "joy"], [nickel + 40 + i * 24, "happy"]],
              gest: [[0, "rest"], [nickel - 24 + i * 24, "hold"], [nickel + 50 + i * 24, "rest"]],
              look: [[0, -0.8, 0]],
              turn: [[0, -0.4]],
              hop: [nickel - 20 + i * 24],
            };
            return <Character key={i} design={d} act={a} f={f} x={x} y={GY + 40 + (i % 2) * 12} scale={1.3} />;
          })}
          {/* bedtime vignette: a kid in pyjamas bargaining */}
          <g transform={`translate(3300,${GY + 30})`}>
            <rect x={-220} y={-110} width={440} height={110} rx={20} fill={C.wallBlue} />
            <rect x={-240} y={-180} width={60} height={180} rx={14} fill={C.woodDark} />
            <ellipse cx={-130} cy={-120} rx={70} ry={30} fill={C.cream} />
          </g>
          <Character
            design={KID_PJ}
            act={{ seed: 140, expr: [[0, "nervous"], [T.find(20, "negotiating"), "earnest"]], gest: [[0, "clasp"], [T.find(20, "negotiating"), "present"]], talk: [[T.find(20, "negotiating"), T.e(20) + 30]], look: [[0, 0, -0.2]], turn: [[0, 0.1]] }}
            f={f}
            x={3230}
            y={GY + 40}
            scale={1.3}
          />
          <Pop f={f} at={T.find(20, "bedtime") - 10} x={3420} y={420}>
            <Thought x={0} y={0} r={110} tail={[-1, 1]}>
              <text y={-6} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill={C.ink}>5 more</text>
              <text y={32} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill={C.ink}>minutes?</text>
            </Thought>
          </Pop>
        </Layer>
        <Layer depth={1.05} name="air">
          <Motes f={f} n={20} seed={12} color={C.glowWarm} />
        </Layer>
      </Camera>
      <Overlay>
        <BigText f={f} at={T.find(16, "profitable")} out={T.s(17) + 10} text="a very profitable strange kid" x={960} y={170} size={70} />
        <Tag f={f} at={T.find(17, "grandfather")} hold={100} text="grandpa's store" k={k} wx={560} wy={GY - 470} dx={-240} dy={-80} />
        <BigText f={f} at={buy} out={sell} text="6 bottles = 25¢" x={1220} y={190} size={72} />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <BigText key={i} f={f} at={nickel - 18 + i * 12} out={T.s(18) - 4} text="5¢" x={760 + i * 80} y={240 - (i % 2) * 30} size={56} color={C.mustard} />
        ))}
        <BigText f={f} at={T.s(18)} out={T.s(20) - 10} text="25¢ → 30¢" x={960} y={170} size={80} />
        <BigText f={f} at={T.find(18, "twenty")} out={T.s(20) - 10} text="+20%" x={960} y={280} size={110} color={C.chartUp} />
        <BigText f={f} at={T.s(19)} out={T.s(20) - 10} text="age 6" x={1540} y={320} size={64} />
      </Overlay>
    </AbsoluteFill>
  );
};

/* ───────────────────────── S08 the paper route ───────────────────────── */
const ROUTE = [600, 1200, 1800, 2400, 3000, 3600, 4300];
const routeK = (T: T) => {
  const a = T.s(21) - 30;
  const b = T.e(22) + 30;
  return {
    x: [
      [0, 300 - 960],
      [a + 40, 300 - 960, E.inOutSine],
      [b, 4300 - 960, E.inOutSine],
    ] as [number, number, ((t: number) => number)?][],
    y: [[0, 600 - 540]] as [number, number][],
    z: [
      [0, 1.15],
      [b, 1.05, E.inOutSine],
    ] as [number, number, ((t: number) => number)?][],
  };
};

const PaperRoute: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = routeK(T);
  const a = T.s(21) - 30;
  const b = T.e(22) + 30;
  const bx = tween(f, a + 40, b, 300, 4300, E.inOutSine) + 120;
  const roll = (bx / 60) * 57.3;
  const bob = 4 * Math.sin(f / 5);
  const boy: Act = {
    seed: 150,
    expr: [[0, "happy"], [T.find(22, "senators"), "curious"], [T.find(22, "justice"), "shocked"], [T.find(22, "justice") + 40, "happy"]],
    gest: [[0, "hold"], [T.s(22), "wave"], [T.s(22) + 40, "hold"], [T.find(22, "senators"), "wave"], [T.find(22, "senators") + 40, "hold"], [T.find(22, "justice"), "wave"], [T.find(22, "justice") + 40, "hold"]],
    look: [[0, 0.6, 0], [T.find(22, "senators"), 0, 0]],
    turn: [[0, 0.5], [T.find(22, "senators"), 0.1]],
  };
  const senators = [EXTRAS.senatorA, EXTRAS.senatorB, EXTRAS.senatorC, EXTRAS.senatorA, EXTRAS.senatorB, EXTRAS.senatorC];
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="route" float={0.6}>
        <Layer depth={0.05} name="sky">
          <Sky id="rt-sky" mode="day" f={f} sun={[1500, 160]} x0={-1400} x1={5200} />
        </Layer>
        <Layer depth={0.3} name="capitol">
          <Hills y={780} color={C.hillShade} seed={21} x0={-1400} x1={5200} />
          <ColumnBuilding x={1400} y={780} w={700} h={300} dome cols={8} color={C.marble} />
          <rect x={2600} y={480} width={44} height={300} fill={C.marbleShade} />
          <path d="M2600,480 L2622,400 L2644,480 Z" fill={C.marbleShade} />
        </Layer>
        <Layer depth={0.75} name="houses">
          <Hills y={880} color={C.hill} seed={22} amp={30} x0={-1400} x1={6200} />
          {ROUTE.map((x, i) => (
            <g key={i}>
              <House x={x} y={870} w={360} h={240} f={f} wall={[C.timberWhite, C.wallCream, C.brickWall, C.stone][i % 4]} roof={i % 2 ? C.roofSlate : C.brickWall} porch dormer={i % 2 === 0} />
              <Tree x={x + 300} y={872} s={0.9} f={f} seed={40 + i} />
            </g>
          ))}
        </Layer>
        <Layer depth={1} name="street">
          <Street y={GY + 20} x0={-1400} x1={6200} />
          {ROUTE.slice(0, 6).map((x, i) => {
            const thrown = T.s(22) + i * 44;
            const p = clamp((f - thrown) / 24);
            const px = x * 0.75 + 960 * 0.25 + (1 - p) * 80;
            if (f < thrown) return null;
            return (
              <g key={i} transform={`translate(${px},${GY + 20 - 60 * Math.sin(p * Math.PI)}) rotate(${p * 540})`}>
                <Newspaper rolled w={70} h={22} />
              </g>
            );
          })}
          <g transform={`translate(${bx},${GY + 20 + bob * 0.2})`}>
            <Bicycle s={1.15} roll={roll} color={C.royalRed} />
            <Character design={WARREN_PAPERBOY} act={boy} f={f} x={-30} y={-90 + bob} scale={1.15} />
            <rect x={20} y={-200 + bob} width={60} height={50} rx={6} fill={C.paperShade} />
          </g>
        </Layer>
        <Layer depth={1.35} name="fg">
          <Fence x0={-400} x1={1400} y={1120} />
          <Lamppost id="rt-l" x={2600} y={1160} s={1.5} f={f} />
          <Fence x0={3400} x1={5600} y={1120} />
        </Layer>
      </Camera>
      <Overlay>
        <BigText f={f} at={T.find(22, "washington")} out={T.find(22, "senators") - 10} text="the washington post" x={960} y={170} size={70} />
        {senators.map((_, i) => (
          <BigText key={i} f={f} at={T.find(22, "senators") - 6 + i * 6} out={T.e(22) + 10} text="senator" x={260 + i * 280} y={260 + (i % 2) * 40} size={40} />
        ))}
        <BigText f={f} at={T.find(22, "supreme")} out={T.e(22) + 30} text="+ a supreme court justice" x={960} y={170} size={66} color={C.mustard} />
      </Overlay>
    </AbsoluteFill>
  );
};

/* ───────────────────────── S09 first tax return ───────────────────────── */
const taxK = (T: T) =>
  moves([
    at(0, 960, 560, 1.15),
    at(T.s(24) - 6, 1180, 600, 1.45, 44),
    at(T.s(25) - 6, 1000, 560, 1.22, 50),
    at(T.s(26) - 6, 900, 540, 1.32, 50),
  ]);

const Taxes: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = taxK(T);
  const teen: Act = {
    seed: 160,
    expr: [[0, "earnest"], [T.s(24), "nervous"], [T.find(25, "deducted"), "scheming"], [T.s(26), "angry"], [T.find(26, "every"), "proud"]],
    gest: [[0, "hold"], [T.find(25, "bicycle") - 10, "point"], [T.find(25, "watch") - 6, "presentL"], [T.s(26), "fist"], [T.find(26, "every"), "hips"]],
    look: [[0, 0.5, 0.6], [T.find(25, "bicycle"), 1, 0], [T.find(25, "watch"), -1, 0], [T.s(26), 0, 0]],
    turn: [[0, 0.3], [T.find(25, "bicycle"), 0.5], [T.find(25, "watch"), -0.4], [T.s(26), 0]],
  };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="tax" float={0.8}>
        <Layer depth={0.85} name="wall">
          <RoomWall id="tx" x0={-900} x1={2900} wb={770} wall={C.wallBlue} seams="plain" wainscot={C.wainscot} />
          <Window id="tx-w" x={400} y={330} w={260} h={300} mode="night" f={f} curtain={C.slateBlue} />
          <Frame x={1500} y={280} w={180} h={130}>
            <Newspaper w={120} h={90} title="the post" />
          </Frame>
          <Glow id="tx-g" x={1260} y={560} r={420} color={C.glowWarm} opacity={0.35} f={f} />
        </Layer>
        <Layer depth={1} name="room">
          <Character design={WARREN_TEEN} act={teen} f={f} x={880} y={GY + 20} scale={1.5} wallShadow={{ dx: -70, dy: -40 }} />
          <Desk x={1250} y={GY + 20} w={520} h={180} />
          <Lamp x={1430} y={GY - 160} s={1} f={f} />
          <g transform={`translate(1180,${GY - 175}) rotate(-6)`}>
            <TaxForm w={200} h={130} owed="" />
          </g>
          <Pop f={f} at={T.find(25, "bicycle") - 4} x={560} y={GY - 40}>
            <Bicycle s={0.75} color={C.royalRed} />
            <g transform="translate(0,-170)">
              <Pop f={f} at={T.find(25, "bicycle") + 14} from={2.2} cfg={SPR.snap}>
                <Stamp text="deducted" s={0.8} />
              </Pop>
            </g>
          </Pop>
          <Pop f={f} at={T.find(25, "watch") - 4} x={1480} y={400}>
            <PocketWatch f={f} id="tx-watch" s={1.1} />
            <g transform="translate(0,120)">
              <Pop f={f} at={T.find(25, "watch") + 14} from={2.2} cfg={SPR.snap}>
                <Stamp text="deducted" s={0.8} />
              </Pop>
            </g>
          </Pop>
        </Layer>
        <Layer depth={1.05} name="air">
          <Motes f={f} n={18} seed={14} color={C.glowWarm} />
        </Layer>
      </Camera>
      <Overlay>
        <BigText f={f} at={T.find(23, "fourteen")} out={T.e(23) + 30} text="age 14" x={1500} y={190} size={80} />
        <Pop f={f} at={T.find(23, "tax") - 2} out={T.s(25) - 4} x={1400} y={560}>
          <TaxForm w={280} h={360} owed="$7" />
        </Pop>
        <BigText f={f} at={T.find(24, "seven")} out={T.s(25) - 4} text="owed: $7" x={1400} y={300} size={80} color={C.mustard} />
        <BigText f={f} at={T.find(26, "irs")} out={T.e(26) + 30} text="fighting the irs for every dollar" x={960} y={170} size={66} />
      </Overlay>
    </AbsoluteFill>
  );
};

/* ───────────────────────── S10 the pinball franchise ───────────────────────── */
const pinK = (T: T) =>
  moves([
    at(0, 960, 560, 1.2),
    at(T.find(27, "pinball") - 10, 1300, 560, 1.45, 50),
    at(T.s(28) - 6, 1500, 520, 0.9, 70),
    at(T.s(30) - 6, 960, 580, 1.3, 50),
  ]);

const Barber: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = pinK(T);
  const teen: Act = {
    seed: 170,
    expr: [[0, "earnest"], [T.find(27, "pinball"), "happy"], [T.s(28), "proud"], [T.s(29), "joy"], [T.s(30), "proud"]],
    gest: [[0, "rest"], [T.find(27, "barbershop"), "present"], [T.s(28), "hips"], [T.s(29), "cheer"], [T.s(30), "hips"]],
    look: [[0, 0.6, 0], [T.s(29), 0, 0]],
    turn: [[0, 0.4], [T.s(29), 0.05]],
    hop: [T.find(29, "twelve")],
  };
  const pal: Act = {
    seed: 171,
    expr: [[0, "happy"], [T.s(29), "joy"]],
    gest: [[0, "rest"], [T.s(29), "cheer"], [T.s(30), "rest"]],
    look: [[0, -0.6, 0], [T.s(29), 0, 0]],
    turn: [[0, -0.3]],
    hop: [T.find(29, "twelve") + 6],
  };
  const barber: Act = { seed: 172, expr: [[0, "curious"], [T.find(27, "barbershop"), "happy"]], gest: [[0, "hold"]], look: [[0, -0.5, 0]], turn: [[0, -0.4]] };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="pin" float={0.8}>
        <Layer depth={0.85} name="wall">
          <RoomWall id="pn" x0={-1200} x1={3600} wb={770} wall={C.wallRose} seams="stripes" wainscot={C.wainscot} tiles />
          <g transform="translate(1900,330)">
            <rect x={-200} y={-160} width={400} height={300} rx={20} fill={C.brassDark} />
            <rect x={-180} y={-140} width={360} height={260} rx={14} fill={C.wallBlue} opacity={0.75} />
            <path d="M-120,-100 L-60,-120" stroke="#FFF" strokeWidth={8} opacity={0.3} strokeLinecap="round" />
          </g>
          <g transform="translate(400,250)">
            <rect x={-26} y={-120} width={52} height={240} rx={26} fill={C.shirtWhite} />
            {[0, 1, 2, 3].map((i) => (
              <path key={i} d={`M-26,${-100 + ((i * 60 + f * 0.8) % 240)} L26,${-130 + ((i * 60 + f * 0.8) % 240)}`} stroke={C.royalRed} strokeWidth={14} />
            ))}
          </g>
          <g transform="translate(900,170)">
            <rect x={-180} y={-46} width={360} height={92} rx={12} fill={C.woodDark} />
            <text x={0} y={16} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={44} fill={C.cream}>barber</text>
          </g>
        </Layer>
        <Layer depth={1} name="room">
          <g transform={`translate(1900,${GY + 20})`}>
            <rect x={-26} y={-110} width={52} height={110} fill={C.steel} />
            <rect x={-110} y={-230} width={220} height={120} rx={20} fill={C.royalRed} />
            <rect x={-90} y={-380} width={180} height={160} rx={20} fill={C.royalRed} />
            <rect x={-130} y={-250} width={40} height={120} rx={14} fill={C.steel} />
            <rect x={90} y={-250} width={40} height={120} rx={14} fill={C.steel} />
          </g>
          <Character design={EXTRAS.barber} act={barber} f={f} x={2250} y={GY + 20} scale={1.45} />
          <g transform={`translate(1250,${GY + 20})`}>
            <Pinball s={1.25} f={f} />
          </g>
          <Character design={WARREN_TEEN} act={teen} f={f} x={820} y={GY + 30} scale={1.45} />
          <Character design={EXTRAS.friend} act={pal} f={f} x={560} y={GY + 40} scale={1.4} />
          <Pop f={f} at={T.find(29, "twelve") - 4} x={700} y={GY - 520}>
            <CoinStack n={7} r={34} />
          </Pop>
        </Layer>
        <Layer depth={1.05} name="air">
          <Motes f={f} n={18} seed={15} color={C.glowWarm} />
        </Layer>
      </Camera>
      <Overlay>
        <BigText f={f} at={T.find(27, "twenty")} out={T.s(28) - 6} text="$25" x={1360} y={220} size={110} color={C.mustard} />
        {[0, 1, 2].map((i) => (
          <Pop key={i} f={f} at={T.find(28, "three") - 6 + i * 12} out={T.s(29) + 10} x={520 + i * 440} y={210}>
            <rect x={-150} y={-70} width={300} height={140} rx={20} fill={C.cream} />
            <text x={0} y={-20} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill={C.inkSoft}>location {i + 1}</text>
            <g transform="translate(0,58) scale(0.28)">
              <Pinball f={f} />
            </g>
          </Pop>
        ))}
        <Counter f={f} at={T.find(29, "twelve") - 10} dur={60} from={25} to={1200} format={(v) => fmtMoney(v)} x={1350} y={230} size={120} out={T.s(30) + 10} />
        <BigText f={f} at={T.find(30, "franchise") - 10} out={T.e(30) + 40} text="a teenage franchise" x={1250} y={200} size={80} />
      </Overlay>
    </AbsoluteFill>
  );
};

/* ───────────────────────── registry ───────────────────────── */
export const CH2: BShot[] = [
  { id: "grocery", first: 15, trans: () => ({ type: "whip", dur: 28, dir: 1 }), render: (f, T) => <Grocery f={f} T={T} /> },
  { id: "paperroute", first: 21, trans: () => ({ type: "whip", dur: 30, dir: 1 }), render: (f, T) => <PaperRoute f={f} T={T} /> },
  { id: "taxes", first: 23, trans: () => ({ type: "iris", dur: 40, x: 960, y: 520 }), render: (f, T) => <Taxes f={f} T={T} /> },
  { id: "pinball", first: 27, trans: () => ({ type: "whip", dur: 28, dir: 1 }), render: (f, T) => <Barber f={f} T={T} /> },
];

void ContactShadow;
void DrawArrow;
void Books;
void Chair;
void PendantLamp;
void Lamppost;
void noise1;
void scr;
