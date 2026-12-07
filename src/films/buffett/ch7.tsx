// Chapter 7: Apple, the breakfast lifestyle, giving it away, the ending. Sentences 156-175.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Camera, Layer } from "../../components/camera/Camera";
import { Character } from "../../components/character/Character";
import { Act, CharacterDesign } from "../../components/character/types";
import { Motes, Glow, LightShaft } from "../../components/fx/fx";
import { BigText, Bars, Counter, Drop, Pop } from "../../components/info";
import { BreakfastBag, CandyBox, Cheque, Coin, CoffeeCup, ColaBottle, ContactShadow, FruitPhone, Lectern, Certificate } from "../../components/props/biz";
import { Books, Lamp } from "../../components/props/props";
import { Counter as ShopCounter, Desk, Frame, Hills, Lamppost, PendantLamp, Plant, RoomWall, Shelf, Sky, Street, Tree, Window, Chair } from "../../sets/kit";
import { C, FONT, SPR } from "../../style/tokens";
import { E, clamp, mixHex, noise1, tween } from "../../lib/anim";
import { BShot } from "./shot";
import { T, at, moves } from "./tl";
import { BuffettHouse, CarSide, DRIVER, CrossOut, Kiosk, Overlay, Tag, Thought } from "./sets";
import { ASTRID, EXTRAS, MUNGER, WARREN_KID, WARREN_OLD } from "./cast";

const GY = 905;
const SUCCESSOR: CharacterDesign = { ...EXTRAS.trader, id: "successor", hair: "short", hairColor: C.hairDark, hairShade: C.hairDarkShade, browColor: C.hairDark, overlayColor: C.suitCharcoal, overlayShade: C.suitCharcoalDark, tie: C.tieNavy, skin: C.skinPeach };

/* ───────────────────────── S38 Apple: See's Candies with a camera ───────────────────────── */
const appleK = (T: T) =>
  moves([
    at(0, 960, 540, 1.15),
    at(T.s(157) - 6, 1100, 500, 1.05, 50),
    at(T.s(159) - 6, 1350, 560, 1.1, 50),
    at(T.s(160) - 6, 900, 520, 1.35, 40),
  ]);

const AppleShot: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = appleK(T);
  const warren: Act = {
    seed: 500,
    expr: [[0, "curious"], [T.find(156, "apple"), "happy"], [T.s(157), "proud"], [T.s(158), "earnest"], [T.s(159), "happy"], [T.s(160), "joy"]],
    gest: [[0, "rest"], [T.find(156, "bought") - 6, "present"], [T.s(158), "shrug"], [T.s(159), "present"], [T.s(160), "presentL"]],
    look: [[0, 0.4, -0.4], [T.s(157), 0, 0], [T.s(159), 1, 0], [T.s(160), -0.6, -0.4]],
    turn: [[0, 0.1], [T.s(159), 0.45], [T.s(160), -0.2]],
  };
  const fans = [EXTRAS.studentA, EXTRAS.investorA, EXTRAS.friend, EXTRAS.studentB];
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="apple" float={0.8}>
        <Layer depth={0.85} name="wall">
          <RoomWall id="ap" x0={-900} x1={2900} wb={770} wall={C.wallBlue} seams="stripes" wainscot={C.wainscot} />
          <Window id="ap-w" x={300} y={320} w={240} h={300} mode="day" f={f} curtain={C.royalRed} />
        </Layer>
        <Layer depth={1} name="room">
          <Character design={WARREN_OLD} act={warren} f={f} x={760} y={GY + 30} scale={1.5} wallShadow={{ dx: -60, dy: -40 }}
            rightProp={f > T.find(156, "bought") - 6 && f < T.s(160) ? <g transform="translate(0,-30)"><FruitPhone s={0.55} glow={0.5 + 0.5 * Math.sin(f / 10)} /></g> : undefined} />
          {fans.map((d, i) => {
            const st = T.s(159) + i * 10;
            const a: Act = { seed: 510 + i, expr: [[0, "neutral"], [st, "joy"]], gest: [[0, "rest"], [st, "hold"]], look: [[0, 0, 0.6]], turn: [[0, -0.2]] };
            return (
              <g key={i}>
                <Character design={d} act={a} f={f} x={1300 + i * 190} y={GY + 30 + (i % 2) * 12} scale={1.35} rightProp={f > st ? <g transform="translate(0,-20)"><FruitPhone s={0.35} glow={0.6} /></g> : undefined} />
                {f > st + 10 && (
                  <g transform={`translate(${1300 + i * 190},${GY - 470 - ((f - st) % 90) * 0.8})`} opacity={Math.sin((((f - st) % 90) / 90) * Math.PI)}>
                    <path d="M0,16 C-30,-6 -20,-30 0,-14 C20,-30 30,-6 0,16 Z" fill={C.heart} />
                  </g>
                )}
              </g>
            );
          })}
          <Pop f={f} at={T.find(158, "tech") - 6} out={T.s(159) + 10} x={1150} y={GY - 520}>
            <text textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={90} fill={C.label} filter="url(#info-shadow)">tech</text>
            <g transform="translate(0,-30)"><CrossOut f={f} at={T.find(158, "tech") + 6} /></g>
          </Pop>
          <Pop f={f} at={T.find(160, "camera") - 20} x={1150} y={GY - 330}>
            <CandyBox s={1.3} />
            <g transform="translate(0,-70)">
              <circle r={44} fill={C.ink} />
              <circle r={30} fill={C.slateBlue} />
              <circle cx={-10} cy={-10} r={9} fill="#FFF" opacity={0.6} />
            </g>
          </Pop>
        </Layer>
        <Layer depth={1.05} name="air"><Motes f={f} n={16} seed={27} color={C.glowWarm} /></Layer>
      </Camera>
      <Overlay>
        <BigText f={f} at={T.find(156, "2016")} out={T.s(157)} text="2016: finally, tech" x={1250} y={200} size={80} />
        <Counter f={f} at={T.find(157, "174") - 24} dur={80} from={31} to={174} format={(v) => `$${Math.round(v)} billion`} x={1250} y={200} size={110} out={T.s(158)} color={C.chartUp} />
        <BigText f={f} at={T.find(157, "31") - 6} out={T.find(157, "174") - 40} text="$31 billion in" x={1250} y={200} size={90} color={C.mustard} />
        <BigText f={f} at={T.find(159, "love") - 6} out={T.s(160)} text="loved. never left." x={1300} y={200} size={80} />
        <BigText f={f} at={T.find(160, "camera") - 6} out={T.e(160) + 40} text="see's candies with a camera" x={1000} y={200} size={76} color={C.mustard} />
      </Overlay>
    </AbsoluteFill>
  );
};

/* ───────────────────────── S39 the three numbers ───────────────────────── */
const kitchenK = (T: T) =>
  moves([
    at(0, 960, 540, 1.1),
    at(T.s(162) - 6, 960, 480, 1.15, 50),
    at(T.s(163) - 6, 1200, 600, 1.45, 50),
  ]);

const Kitchen: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = kitchenK(T);
  const nums = ["2.61", "2.95", "3.17"];
  const pick = T.find(163, "cup");
  const warren: Act = {
    seed: 520,
    expr: [[0, "happy"], [T.s(162), "earnest"], [T.find(162, "three", 8), "scheming"], [T.s(163), "happy"]],
    gest: [[0, "rest"], [T.find(162, "told"), "present"], [T.find(162, "two"), "show"], [T.s(163), "rest"]],
    talk: [[T.find(162, "two"), T.e(162)]],
    look: [[0, 1, 0]],
    turn: [[0, 0.45]],
  };
  const astrid: Act = {
    seed: 521,
    expr: [[0, "happy"], [T.s(163), "earnest"], [pick + 30, "joy"]],
    gest: [[0, "clasp"], [T.s(163), "hold"], [pick + 40, "clasp"]],
    look: [[0, -1, 0], [T.s(163), 0, 0.6]],
    turn: [[0, -0.45], [T.s(163), -0.1]],
  };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="kit" float={0.8}>
        <Layer depth={0.85} name="wall">
          <RoomWall id="kt" x0={-900} x1={2900} wb={770} wall={C.wallCream} seams="plain" wainscot={C.shirtWhite} tiles />
          <Window id="kt-w" x={960} y={320} w={300} h={280} mode="day" f={f} curtain={C.mustard} />
          <Shelf x={1550} y={360} w={420}>
            {[0, 1, 2, 3].map((i) => <g key={i} transform={`translate(${-150 + i * 100},0)`}><CoffeeCup s={0.7} f={f} /></g>)}
          </Shelf>
          <PendantLamp id="kt-l" x={960} y={-80} f={f} color={C.mustard} />
        </Layer>
        <Layer depth={1} name="room">
          <Character design={WARREN_OLD} act={warren} f={f} x={640} y={GY + 30} scale={1.5} wallShadow={{ dx: -60, dy: -40 }} />
          <Character design={ASTRID} act={astrid} f={f} x={1280} y={GY + 30} scale={1.45} wallShadow={{ dx: 60, dy: -40 }} />
          <ShopCounter x={1250} y={GY + 40} w={500} h={170} color={C.wood} top={C.cream} />
          <g transform={`translate(1200,${GY - 130})`}><CoffeeCup s={1.3} f={f} /></g>
          {[0, 1, 2, 3, 4].map((i) => (
            <Drop key={i} f={f} at={pick + i * 8} x={1200 + (i % 2) * 8} y={GY - 200} h={160} out={pick + 60 + i * 8}>
              <Coin r={16} spin={f / 4 + i} />
            </Drop>
          ))}
        </Layer>
        <Layer depth={1.05} name="air"><Motes f={f} n={16} seed={28} color={C.glowWarm} /></Layer>
      </Camera>
      <Overlay>
        <BigText f={f} at={T.s(161)} out={T.s(162)} text="the lifestyle" x={960} y={200} size={90} />
        {nums.map((n, i) => {
          const at0 = T.find(162, ["two", "ninety", "seventeen"][i]) - 6;
          return (
            <Pop key={i} f={f} at={at0} out={T.s(163) + 30} x={560 + i * 400} y={220}>
              <rect x={-150} y={-80} width={300} height={160} rx={22} fill={C.cream} />
              <text y={28} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={80} fill={C.inkSoft}>${n}</text>
            </Pop>
          );
        })}
        <BigText f={f} at={T.find(163, "breakfast") - 10} out={T.e(163) + 40} text="exact change = today's breakfast" x={960} y={200} size={66} />
      </Overlay>
    </AbsoluteFill>
  );
};

/* ───────────────────────── S40 the drive-thru ───────────────────────── */
const driveK = (T: T) =>
  moves([
    at(0, 880, 640, 1.5),
    at(T.s(165) - 6, 900, 560, 1.15, 50),
    at(T.s(166) - 6, 1100, 560, 1.25, 50),
  ]);

const Drive: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = driveK(T);
  const quarter = tween(f, T.find(166, "quarter") - 10, T.find(166, "quarter") + 30, 0, 1, E.inOutSine);
  const warren: Act = {
    seed: 530,
    expr: [[0, "happy"], [T.find(164, "down"), "scheming"], [T.s(165), "joy"], [T.s(166), "proud"]],
    gest: [[0, "rest"]],
    look: [[0, -1, 0], [T.s(165), 0.1, 0]],
    turn: [[0, -0.55], [T.s(165), 0.1]],
  };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="drive" float={0.8}>
        <Layer depth={0.08} name="sky"><Sky id="dr-s" mode="day" f={f} sun={[600, 120]} /></Layer>
        <Layer depth={0.5} name="far"><Hills y={820} color={C.hill} seed={81} /></Layer>
        <Layer depth={1} name="street">
          <Street y={GY} />
          <Kiosk x={430} y={GY} f={f} />
          <CarSide x={1020} y={GY + 40} s={1.45} color={C.slateBlue}>
            <Character design={WARREN_OLD} act={warren} f={f} x={DRIVER.x} y={DRIVER.y} scale={DRIVER.scale} shadow={false} />
          </CarSide>
          <Pop f={f} at={T.find(164, "cheaper") - 6} x={830} y={GY - 230}><BreakfastBag s={0.45} /></Pop>
          {/* a quarter of warren is cola */}
          <g transform={`translate(1650,${GY - 280})`} opacity={clamp((f - T.s(166) + 10) / 12)}>
            <circle r={150} fill={C.cream} />
            {quarter > 0.001 && <path d={`M0,0 L0,-150 A150,150 0 0 1 ${150 * Math.sin(quarter * Math.PI / 2)},${-150 * Math.cos(quarter * Math.PI / 2)} Z`} fill={C.cola} />}
            <circle r={150} fill="none" stroke={C.woodDark} strokeWidth={6} />
            <g transform="translate(70,-60)"><ColaBottle s={0.5} /></g>
          </g>
        </Layer>
      </Camera>
      <Overlay>
        <Pop f={f} at={T.find(164, "down") - 6} out={T.s(165)} x={1380} y={250}>
          <rect x={-200} y={-90} width={400} height={180} rx={22} fill={C.cream} />
          <text y={-10} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill={C.chartDown}>market ↓</text>
          <text y={56} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={60} fill={C.inkSoft}>$2.61</text>
        </Pop>
        <BigText f={f} at={T.find(165, "six-year-old") - 6} out={T.find(165, "lowest") - 6} text="“I eat like a six-year-old”" x={960} y={200} size={74} />
        <BigText f={f} at={T.find(165, "lowest") - 6} out={T.s(166)} text="lowest death rate of any age" x={960} y={200} size={70} color={C.mustard} />
        <BigText f={f} at={T.find(166, "quarter") - 6} out={T.e(166) + 40} text="¼ coca-cola" x={1650} y={180} size={90} color={C.cola} />
      </Overlay>
    </AbsoluteFill>
  );
};

/* ───────────────────────── S41 giving it away ───────────────────────── */
const giveK = (T: T) =>
  moves([
    at(0, 960, 540, 1.05),
    at(T.s(168) - 6, 1150, 480, 1.2, 50),
    at(T.s(169) - 6, 960, 500, 1.05, 50),
    at(T.s(170) - 6, 1300, 470, 1.1, 50),
  ]);

const Giving: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = giveK(T);
  const pie = tween(f, T.find(170, "99") - 10, T.find(170, "charity") + 10, 0, 0.99, E.inOutSine);
  const warren: Act = {
    seed: 540,
    expr: [[0, "earnest"], [T.s(168), "proud"], [T.s(169), "happy"], [T.s(170), "joy"]],
    gest: [[0, "rest"], [T.find(168, "pledged"), "present"], [T.s(169), "show"], [T.s(170), "chest"]],
    look: [[0, 1, -0.3], [T.s(170), 0, 0]],
    turn: [[0, 0.45], [T.s(170), 0]],
  };
  const crowd = [EXTRAS.studentA, EXTRAS.investorA, EXTRAS.senatorB, EXTRAS.studentB, EXTRAS.friend];
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="give" float={0.8}>
        <Layer depth={0.85} name="wall">
          <RoomWall id="gv" x0={-900} x1={2900} wb={760} wall={C.plum} seams="planks" wainscot={null} floor={C.wood} floorDark={C.woodDark} />
          <LightShaft id="gv-l" x1={1100} y1={-300} w1={160} x2={1100} y2={900} w2={800} color={C.glowWarm} opacity={0.3} f={f} />
          <g transform="translate(1600,330)" opacity={clamp((f - T.s(170) + 10) / 14)}>
            <circle r={190} fill={C.cream} />
            {pie > 0.001 && <path d={`M0,0 L0,-190 A190,190 0 ${pie > 0.5 ? 1 : 0} 1 ${190 * Math.sin(pie * Math.PI * 2)},${-190 * Math.cos(pie * Math.PI * 2)} Z`} fill={C.heart} />}
            <circle r={190} fill="none" stroke={C.woodDark} strokeWidth={8} />
            <text y={24} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={84} fill={C.cream}>{Math.round(pie * 100)}%</text>
          </g>
        </Layer>
        <Layer depth={1} name="stage">
          <Character design={WARREN_OLD} act={warren} f={f} x={640} y={GY + 20} scale={1.5} />
          <g transform={`translate(860,${GY + 10})`}><Lectern s={1.05} /></g>
          <Pop f={f} at={T.find(168, "36.1") - 10} out={T.s(169) + 20} x={1250} y={GY - 300} rot={-4}>
            <Cheque amount="$36.1 billion" to="gates foundation" w={640} h={260} />
          </Pop>
          <Pop f={f} at={T.find(169, "giving") - 6} out={T.s(170) + 20} x={1250} y={GY - 330}>
            <Certificate w={460} h={320} title="the giving pledge" sub="2010" />
          </Pop>
          {Array.from({ length: 8 }, (_, i) => {
            const st = T.find(170, "charity") + i * 8;
            if (f < st) return null;
            const p = ((f - st) % 100) / 100;
            return (
              <g key={i} transform={`translate(${1200 + i * 90 + 20 * Math.sin(f / 20 + i)},${GY - 200 - p * 400})`} opacity={Math.sin(p * Math.PI)}>
                <path d="M0,16 C-30,-6 -20,-30 0,-14 C20,-30 30,-6 0,16 Z" fill={C.heart} />
              </g>
            );
          })}
        </Layer>
        <Layer depth={1.25} name="crowd">
          {crowd.map((d, i) => (
            <g key={i} transform={`translate(${200 + i * 380},${1260})`}>
              <ellipse cx={0} cy={-80} rx={70} ry={78} fill={C.ink} opacity={0.8} />
              <rect x={-90} y={-30} width={180} height={140} rx={60} fill={C.ink} opacity={0.8} />
            </g>
          ))}
        </Layer>
      </Camera>
      <Overlay>
        <BigText f={f} at={T.find(167, "money") - 10} out={T.s(168)} text="what he did with it" x={960} y={200} size={84} />
        <BigText f={f} at={T.find(168, "2006")} out={T.find(168, "36.1") - 10} text="2006" x={1250} y={200} size={90} />
        <BigText f={f} at={T.find(168, "biggest") - 6} out={T.s(169)} text="the biggest charitable gift ever" x={1100} y={190} size={66} color={C.mustard} />
        <BigText f={f} at={T.find(170, "99") - 10} out={T.e(170) + 40} text="promised to charity" x={1500} y={600} size={60} />
      </Overlay>
    </AbsoluteFill>
  );
};

/* ───────────────────────── S42 the handover ───────────────────────── */
const handK = (T: T) =>
  moves([
    at(0, 960, 540, 1.1),
    at(T.find(172, "munger") - 10, 1450, 380, 1.5, 50),
    at(T.s(173) - 6, 960, 540, 1.15, 50),
  ]);

const Handover: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = handK(T);
  const hand = T.find(173, "handed");
  const warren: Act = {
    seed: 550,
    expr: [[0, "neutral"], [T.find(172, "munger"), "sad"], [T.s(173), "earnest"], [hand + 30, "happy"]],
    gest: [[0, "clasp"], [T.find(172, "munger"), "clasp"], [hand - 10, "present"], [hand + 90, "clasp"]],
    look: [[0, 0.6, -0.6], [T.s(173), 1, 0]],
    turn: [[0, 0.3], [T.s(173), 0.45]],
  };
  const abel: Act = { seed: 551, expr: [[0, "earnest"], [hand + 20, "proud"]], gest: [[0, "rest"], [hand, "present"], [hand + 60, "hold"]], look: [[0, -1, 0]], turn: [[0, -0.45]] };
  const mungerAct: Act = { seed: 552, expr: [[0, "happy"]], gest: [[0, "rest"]], look: [[0, 0, 0]], turn: [[0, 0.1]] };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="hand" float={0.7}>
        <Layer depth={0.85} name="wall">
          <RoomWall id="hd" x0={-900} x1={2900} wb={770} wall={C.wallGreen} seams="stripes" wainscot={C.woodDark} />
          <Window id="hd-w" x={420} y={320} w={260} h={300} mode="dusk" f={f} curtain={C.royalRed} />
          <Frame x={1450} y={380} w={260} h={300} color={C.brassDark} mat={C.paper}>
            <g transform="translate(0,140)"><Character design={MUNGER} act={mungerAct} f={f} x={0} y={0} scale={0.72} shadow={false} /></g>
          </Frame>
          <Glow id="hd-g" x={1450} y={380} r={260} color={C.glowWarm} opacity={0.35} f={f} />
        </Layer>
        <Layer depth={1} name="room">
          <Character design={WARREN_OLD} act={warren} f={f} x={760} y={GY + 30} scale={1.5} wallShadow={{ dx: -60, dy: -40 }} />
          <Character design={SUCCESSOR} act={abel} f={f} x={1180} y={GY + 30} scale={1.5} wallShadow={{ dx: 60, dy: -40 }} />
          <Pop f={f} at={hand} x={970} y={GY - 360}>
            <rect x={-60} y={-12} width={120} height={24} rx={12} fill={C.brass} />
            <circle cx={-60} r={26} fill="none" stroke={C.brass} strokeWidth={10} />
            <text y={70} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={32} fill={C.label} filter="url(#info-shadow)">ceo</text>
          </Pop>
        </Layer>
        <Layer depth={1.05} name="air"><Motes f={f} n={16} seed={29} color={C.glowWarm} /></Layer>
      </Camera>
      <Overlay>
        <BigText f={f} at={T.s(171)} out={T.s(172)} text="the ending" x={960} y={200} size={90} />
        <BigText f={f} at={T.find(172, "november") - 6} out={T.s(173)} text="charlie munger · nov 2023 · age 99" x={960} y={180} size={64} />
        <Tag f={f} at={T.find(173, "greg")} hold={160} text="greg abel" k={k} wx={1180} wy={GY - 470} dx={280} dy={-120} />
        <BigText f={f} at={T.find(173, "january") - 6} out={T.find(173, "stepped")} text="ceo: jan 1, 2026" x={960} y={190} size={74} color={C.mustard} />
        <BigText f={f} at={T.find(173, "stepped") - 6} out={T.e(173) + 30} text="chairman: stepped down that september" x={960} y={190} size={60} />
      </Overlay>
    </AbsoluteFill>
  );
};

/* ───────────────────────── S43 Dec 1, 2026 ───────────────────────── */
const nightK = (T: T) =>
  moves([
    at(0, 1160, 560, 1.4),
    at(T.find(174, "died") - 12, 1080, 520, 1.62, 150),
    at(T.s(175) - 10, 960, 520, 0.95, 140),
  ], 54, 0.02, 8);

const Night: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = nightK(T);
  // the upstairs light dims slowly as his death is spoken; the porch light stays on
  const lit = tween(f, T.find(174, "died") - 10, T.e(174) + 60, 1, 0.35, E.inOutSine);
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="night" float={0.5}>
        <Layer depth={0.06} name="sky"><Sky id="nt-s" mode="night" f={f} sun={[1500, 180]} /></Layer>
        <Layer depth={0.45} name="far">
          <Hills y={820} color={mixHex(C.hillShade, C.nightTop, 0.6)} seed={91} />
          {[200, 1700].map((x, i) => <Tree key={i} x={x} y={830} s={0.9} f={f} seed={90 + i} color={mixHex(C.pine, C.nightTop, 0.5)} light={mixHex(C.pineLight, C.nightTop, 0.5)} />)}
        </Layer>
        <Layer depth={1} name="street">
          <rect x={-1400} y={GY} width={4800} height={900} fill={mixHex(C.slate, C.nightTop, 0.4)} />
          <g transform={`translate(1060,${GY})`}><BuffettHouse x={0} y={0} f={f} lit={lit} /></g>
          <Lamppost id="nt-l" x={300} y={GY + 10} s={1.3} lit f={f} />
          <Tree x={1680} y={GY} s={1.25} f={f} seed={95} color={mixHex(C.pine, C.nightTop, 0.45)} light={mixHex(C.pineLight, C.nightTop, 0.45)} />
        </Layer>
        <Layer depth={1.05} name="air"><Motes f={f} n={24} seed={30} color={C.moon} /></Layer>
      </Camera>
      <Overlay>
        <rect width={1920} height={1080} fill={C.nightTop} opacity={0.18} style={{ mixBlendMode: "multiply" }} />
        <BigText f={f} at={T.find(174, "december") - 4} out={T.s(175) + 10} text="dec 1, 2026" x={960} y={200} size={80} />
        <BigText f={f} at={T.find(174, "96") - 6} out={T.s(175) + 10} text="warren buffett · 1930 – 2026" x={960} y={300} size={70} color={C.mustard} />
        <BigText f={f} at={T.find(175, "31,500") - 10} text="still the guy in the $31,500 house" x={960} y={200} size={70} />
      </Overlay>
    </AbsoluteFill>
  );
};

/* ───────────────────────── registry ───────────────────────── */
export const CH7: BShot[] = [
  { id: "apple", first: 156, trans: () => ({ type: "whip", dur: 28, dir: 1 }), render: (f, T) => <AppleShot f={f} T={T} /> },
  { id: "kitchen", first: 161, trans: () => ({ type: "whip", dur: 28, dir: -1 }), render: (f, T) => <Kitchen f={f} T={T} /> },
  { id: "drive", first: 164, trans: () => ({ type: "push", dur: 38, x: 960, y: 320, scaleA: 5, scaleB: 1.3 }), render: (f, T) => <Drive f={f} T={T} /> },
  { id: "giving", first: 167, trans: () => ({ type: "bloom", dur: 40, x: 960, y: 540 }), render: (f, T) => <Giving f={f} T={T} /> },
  { id: "handover", first: 171, trans: () => ({ type: "dissolveZoom", dur: 50, scaleA: 1.05, scaleB: 0.96 }), render: (f, T) => <Handover f={f} T={T} /> },
  { id: "night", first: 174, trans: () => ({ type: "dissolveZoom", dur: 60, scaleA: 1.05, scaleB: 0.96 }), render: (f, T) => <Night f={f} T={T} /> },
];

void ContactShadow;
void Books;
void Lamp;
void Desk;
void Plant;
void Chair;
void Thought;
void WARREN_KID;
void Bars;
void SPR;
void noise1;
