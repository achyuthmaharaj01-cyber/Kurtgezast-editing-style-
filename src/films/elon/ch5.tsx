// Chapter 5: Mars. NASA's missing timeline, Mars Oasis, the price of rockets, Moscow, the flight
// home spreadsheet, SpaceX is born. Sentences 52-69.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Camera, Layer } from "../../components/camera/Camera";
import { Character } from "../../components/character/Character";
import { Act } from "../../components/character/types";
import { Glow, Motes } from "../../components/fx/fx";
import { Cash, Coin } from "../../components/props/biz";
import { Plant, Rug, SkyMix } from "../../sets/kit";
import { C, SPR } from "../../style/tokens";
import { E, clamp, mixHex, rand, shade, spr, tween } from "../../lib/anim";
import { EShot, walker } from "./shot";
import { T, at, moves } from "./tl";
import { CrossOut } from "../buffett/sets";
import { ELON_EXEC, EX } from "./cast";
import { Beam, ChairBack, Haze, Jet, LightPool, Monitor, Papers, Table3D, Teacup, Steam } from "../jensen/world";
import { Globe, Greenhouse, MarsDisc, MarsGround, Plume, Rocket, Stars } from "./space";
import { Cabin, Dial, Ingot, PriceTag, Waves } from "./things";
import { CityView, NightSky, RoomBack, RoomFloor, SnowView } from "./sets";
import { SovietOffice, seatY } from "./ch1";

// ───────────────────────────────────────── S26 eyes on Mars (52-54)
const marsK = (T: T) =>
  moves([
    at(0, 1300, 200, 1.7),
    at(T.find(52, "Elon") - 20, 960, 520, 1.12, 90),
    at(T.find(53, "website") - 16, 1140, 470, 1.55, 50),
    at(T.s(54) - 10, 900, 520, 1.3, 30),
  ]);

const MarsNight: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = marsK(T);
  const tW = T.find(53, "website");
  const tN = T.s(54);
  const sy = seatY(800, 1.3);
  const elon: Act = {
    seed: 501,
    expr: [[0, "curious"], [T.find(52, "Mars"), "happy"], [tW, "earnest"], [tN, "shocked"], [tN + 40, "scheming"]],
    gest: [[0, "think"], [T.find(52, "Mars") - 10, "point"], [tW - 20, "type"], [tN, "shrug"], [tN + 60, "think"]],
    look: [[0, 0.7, -0.6], [tW - 20, 0.5, 0.3], [tN, 0, 0], [tN + 40, 0.7, -0.6]],
    turn: [[0, 0.6], [tN, 0], [tN + 40, 0.5]],
    hop: [tN + 2],
  };
  // the website: a page with a search bar and an empty timeline (dots with nothing on them)
  const page = (
    <g>
      <rect x={-110} y={-70} width={220} height={140} fill={C.label} />
      <rect x={-110} y={-70} width={220} height={22} fill={C.blueprint} />
      <circle cx={-92} cy={-59} r={7} fill={C.label} />
      <rect x={-80} y={-38} width={160} height={14} rx={7} fill={C.paperShade} />
      <path d="M-90,20 L90,20" stroke={C.ink} strokeWidth={3} strokeDasharray="6 8" opacity={0.4} />
      {[-80, -40, 0, 40, 80].map((x) => <circle key={x} cx={x} cy={20} r={6} fill="none" stroke={C.ink} strokeWidth={3} opacity={0.4} />)}
      <circle cx={80} cy={20} r={10} fill={C.marsRed} opacity={0.8} />
    </g>
  );
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="mn" focus={1} dof={[[0, 1.4], [T.find(52, "Elon") - 20, 0.2]]}>
        <Layer depth={0.2} name="sky">
          <NightSky id="mn-ns" f={f} />
          <g transform="translate(1350,260)">
            <Glow id="mn-mg" x={0} y={0} r={260} color={C.marsRed} opacity={0.35} />
            <MarsDisc id="mn-m" r={110} f={f} />
          </g>
        </Layer>
        <Layer depth={0.85} name="wall">
          <RoomBack id="mnw" f={f} wall={C.wallBlue} night={0.8} wins={[{ x: 900, y: 60, w: 900, h: 520, cols: 3, rows: 2 }]} frame={C.teeBlack} panels="slats" lamps={0}>
            <g transform="translate(300,250)">
              <rect x={-150} y={-120} width={300} height={240} rx={6} fill={mixHex(C.woodDark, C.nightTop, 0.3)} />
              <rect x={-136} y={-106} width={272} height={212} fill={C.spaceTop} />
              <g transform="translate(0,90)"><Rocket kind="f1" id="mn-post" s={0.45} /></g>
            </g>
          </RoomBack>
        </Layer>
        <Layer depth={0.92} name="floor">
          <RoomFloor id="mnf" color={C.slateBlue} dark={C.slateDark} kind="carpet" night={0.7} pool={C.screenGlow} poolO={0.15} />
          <ChairBack x={900} y={820} s={0.95} office seat={C.teeBlack} />
        </Layer>
        <Layer depth={1} name="desk">
          <Character design={ELON_EXEC} act={elon} f={f} x={900} y={sy} scale={1.3} legs={false} />
          <Table3D x={1000} y={950} w={900} d={130} h={230} color={C.woodDeep} top={C.woodDark}>
            <Monitor x={150} y={-30} w={240} h={150} s={1} id="mn-mon">{page}</Monitor>
            <g transform="translate(-260,-40)"><Teacup s={0.7} /></g>
            <Steam x={-260} y={-80} f={f} s={0.5} />
          </Table3D>
          <Glow id="mn-scr" x={1150} y={720} r={260} color={C.screenGlow} opacity={0.3} />
        </Layer>
        <Layer depth={1.4} name="fg">
          <Plant x={-200} y={1160} s={1.8} f={f} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S27 Mars Oasis, on the living-room TV (55-57)
const TVX = 960;
const TVY = 430;
const TVW = 600;
const TVH = 340;
const oasisK = (T: T) =>
  moves([
    at(0, TVX, TVY, 3.2),
    at(T.find(55, "stunt") - 10, TVX + 25, TVY - 15, 3.42, 60),
    at(T.find(56, "buy") - 10, TVX - 20, TVY + 10, 3.22, 60),
    // beats inside the screen so the long hold never goes calm
    at(T.find(56, "greenhouse") - 20, TVX, TVY + 20, 3.55, 70),
    at(T.find(56, "photos") - 10, TVX - 30, TVY, 3.35, 60),
    at(T.find(57, "image") - 16, TVX, TVY - 10, 3.0, 60),
    at(T.find(57, "excitement") - 40, 960, 560, 1.12, 90),
  ]);

const Oasis: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = oasisK(T);
  const tR = T.find(56, "rocket");
  const tL = T.find(56, "land");
  const tG = T.find(56, "green");
  const tE = T.find(57, "excitement");
  const arc = clamp((f - tR + 30) / 60);
  const land = clamp((f - tL + 10) / 40);
  const grow = clamp((f - tG + 20) / 60);
  const fam = (seed: number, d: number): Act => ({
    seed,
    expr: [[0, "curious"], [tE - 30 + d, "shocked"], [tE + d, "joy"]],
    gest: [[0, "clasp"], [tE + d, "cheer"]],
    look: [[0, 0, -0.4]],
    turn: [[0, d % 2 ? 0.2 : -0.2]],
    hop: [tE + d, tE + 40 + d],
  });
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="oa" focus={1}>
        <Layer depth={1} name="room">
          <RoomBack id="oaw" f={f} wall={C.wallRose} night={0.35} wins={[{ x: 1500, y: 120, w: 400, h: 380, cols: 2, rows: 2 }]} panels="wainscot" lamps={0}>
            <g transform="translate(300,260)">
              <rect x={-110} y={-80} width={220} height={160} rx={6} fill={C.woodDark} />
              <rect x={-98} y={-68} width={196} height={136} fill={C.skyDayBottom} />
            </g>
          </RoomBack>
          <RoomFloor id="oaf" color={C.floor} dark={C.floorDark} kind="boards" night={0.3} />
          {/* the TV */}
          <rect x={TVX - TVW / 2 - 30} y={TVY - TVH / 2 - 30} width={TVW + 60} height={TVH + 60} rx={24} fill={C.teeBlack} />
          <svg x={TVX - TVW / 2} y={TVY - TVH / 2} width={TVW} height={TVH} viewBox="0 0 1920 1088" preserveAspectRatio="xMidYMid slice">
            <rect width={1920} height={1088} fill={C.marsSky} />
            <MarsGround id="oa-mg" y={700} f={f} x0={0} x1={1920} />
            <g transform="translate(1500,200)"><Globe id="oa-e" r={50} f={f} /></g>
            {/* the cheap rocket arriving */}
            {arc > 0 && arc < 1 && (
              <g transform={`translate(${tween(arc, 0, 1, 200, 900)},${tween(arc, 0, 1, -200, 620, E.outCubic)}) rotate(${180 + 20 * (1 - arc)})`}>
                <Plume f={f} s={0.3} p={1} />
                <Rocket kind="missile" id="oa-r" s={0.3} />
              </g>
            )}
            {land > 0 && (
              <g transform={`translate(960,${tween(land, 0, 1, 500, 760, E.outBack)})`}>
                <Greenhouse s={1.6} grow={grow} f={f} />
              </g>
            )}
            <g transform="translate(1200,380)"><Waves f={f} s={1} on={grow} color={C.screenGlow} /></g>
          </svg>
          <rect x={TVX - TVW / 2} y={TVY - TVH / 2} width={TVW} height={TVH} fill="#FFF" opacity={0.05} />
          <rect x={TVX - 80} y={TVY + TVH / 2 + 30} width={160} height={60} fill={C.teeBlack} />
          <rect x={TVX - 300} y={TVY + TVH / 2 + 90} width={600} height={180} rx={10} fill={C.woodDark} />
          <Glow id="oa-tvg" x={TVX} y={TVY} r={520} color={C.marsRed} opacity={0.25} />
          {/* the family on the sofa, back of the room */}
          <g transform="translate(960,1000)">
            <rect x={-520} y={-200} width={1040} height={160} rx={50} fill={C.teal} />
            <rect x={-560} y={-90} width={1120} height={100} rx={36} fill={shade(C.teal, -0.15)} />
          </g>
          <Character design={EX.buyer1} act={fam(511, 0)} f={f} x={640} y={1010} scale={1.2} legs={false} facing={1} />
          <Character design={EX.kid1} act={fam(512, 6)} f={f} x={960} y={990} scale={1.15} legs={false} />
          <Character design={EX.buyer2} act={fam(513, 12)} f={f} x={1280} y={1010} scale={1.2} legs={false} facing={-1} />
          <g transform="translate(960,1080)">
            <rect x={-560} y={-60} width={1120} height={120} rx={36} fill={shade(C.teal, -0.1)} />
          </g>
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S28 the price of an American rocket (58-59)
const priceK = (T: T) =>
  moves([
    at(0, 960, 540, 1.05),
    at(T.find(59, "rockets") - 10, 1100, 420, 1.2, 50),
    at(T.find(59, "expensive") - 10, 1000, 520, 1.02, 30),
  ]);

const Price: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = priceK(T);
  const tX = T.find(59, "expensive");
  const tag = spr(f, tX - 6, SPR.bouncy);
  const elon: Act = {
    seed: 521,
    expr: [[0, "curious"], [T.find(58, "problem"), "earnest"], [tX, "shocked"], [tX + 50, "tired"]],
    gest: [[0, "hips"], [T.find(59, "rockets"), "point"], [tX, "cheer"], [tX + 50, "sides"]],
    look: [[0, 0.6, -0.7], [tX, 0.6, -0.4]],
    turn: [[0, 0.5]],
    hop: [tX + 2],
    lean: [[tX, -10], [tX + 30, 0]],
  };
  const sales: Act = { seed: 522, expr: [[0, "scheming"]], gest: [[0, "present"], [tX + 20, "hips"]], look: [[0, -0.8, 0]], turn: [[0, -0.4]] };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="pc" focus={1}>
        <Layer depth={0.6} name="hangar">
          <rect x={-1200} y={-600} width={4400} height={1400} fill={mixHex(C.steelBlue, C.slateDark, 0.4)} />
          {Array.from({ length: 12 }, (_, i) => <rect key={i} x={-1200 + i * 380} y={-600} width={16} height={1400} fill={C.steelDark} />)}
          {Array.from({ length: 6 }, (_, i) => <path key={`t${i}`} d={`M${-1200 + i * 760},-200 L${-820 + i * 760},-600 L${-440 + i * 760},-200`} stroke={C.steelDark} strokeWidth={10} fill="none" />)}
          <Beam id="pc-b" x={1240} y={-600} w0={200} w1={700} h={1300} color={C.windowGlow} o={0.18} />
        </Layer>
        <Layer depth={0.92} name="floor">
          <rect x={-1200} y={700} width={4400} height={700} fill={C.marble} />
          <rect x={-1200} y={700} width={4400} height={10} fill={C.marbleShade} />
          <LightPool id="pc-lp" x={1240} y={760} rx={500} ry={60} color={C.windowGlow} o={0.35} />
        </Layer>
        <Layer depth={1} name="action">
          {/* the rocket on a plinth with a very big price tag */}
          <g transform="translate(1240,860)">
            <rect x={-220} y={-60} width={440} height={60} rx={10} fill={C.marbleShade} />
            <g transform="translate(0,-60)"><Rocket kind="booster" id="pc-r" s={0.95} /></g>
            <path d={`M60,-500 Q140,-480 ${180},-460`} stroke={C.ink} strokeWidth={4} fill="none" />
            <g transform={`translate(180,-460) rotate(${10 + 6 * Math.sin(f / 30)}) scale(${0.6 + 1.6 * tag})`}>
              <PriceTag w={1} color={C.mustard} />
            </g>
          </g>
          <Character design={ELON_EXEC} act={elon} f={f} x={720} y={905} scale={1.3} />
          <Character design={EX.trader2} act={sales} f={f} x={1640} y={905} scale={1.3} facing={-1} />
        </Layer>
        <Layer depth={1.4} name="fg">
          <rect x={-700} y={-400} width={280} height={1800} fill={C.steelDark} />
          <Plant x={2320} y={1170} s={1.9} f={f} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S29 Moscow (60-63)
const MB = 760;
const MSc = 1.3;
const mosK = (T: T) =>
  moves([
    at(0, 1100, 260, 1.1),
    at(T.find(60, "Moscow") - 10, 1000, 380, 1.0, 70),
    at(T.s(61) - 20, 1300, 560, 1.2, 60),
    at(T.find(62, "demanded") - 10, 1380, 520, 1.35, 50),
    at(T.find(62, "offered") - 16, 900, 540, 1.3, 40),
    at(T.s(63) - 10, 1100, 560, 1.12, 40),
  ]);

const Moscow: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = mosK(T);
  const tIn = T.s(61) - 60;
  const tD = T.find(62, "demanded");
  const tO = T.find(62, "offered");
  const tL = T.find(63, "laughed");
  const tWk = T.find(63, "walked");
  const jet = clamp((f - 10) / 200);
  const sy = seatY(MB, MSc);
  const ew = walker(f, tWk - 6, tWk + 80, 760, 100, 1.3);
  const elon: Act = {
    seed: 531,
    expr: [[0, "earnest"], [T.find(61, "naive"), "nervous"], [tO - 10, "scheming"], [tL + 6, "shocked"], [tL + 40, "angry"]],
    gest: [[0, "hold"], [tO - 10, "present"], [tO + 60, "fold"], [tWk, "rest"]],
    look: [[0, 0.8, 0], [tWk, -0.8, 0.2]],
    turn: [[0, 0.5], [tWk, -0.6]],
    talk: [[tO - 6, T.e(62)]],
  };
  const off = (seed: number, d: number): Act => ({
    seed,
    expr: [[0, "neutral"], [T.find(61, "naive") + d, "scheming"], [tD, "earnest"], [tO + 30, "shocked"], [tL + d, "joy"]],
    gest: [[0, "clasp"], [tD + d, "present"], [tD + 60, "clasp"], [tL + d, "chest"], [tL + 40 + d, "shrug"]],
    look: [[0, -0.8, 0], [tL + d, -0.3, -0.4]],
    turn: [[0, -0.5]],
    hop: [tL + d, tL + 26 + d],
    lean: [[0, 0], [tL + d, -10], [tL + 30 + d, 6], [tL + 60 + d, 0]],
    talk: d === 8 ? [[tD - 4, tD + 70]] : [],
  });
  // the offer on the table: one rocket for the bag, then two rockets for the same bag
  const one = spr(f, tD + 4, SPR.bouncy);
  const two = spr(f, tO + 30, SPR.bouncy);
  const shrink = tL > 0 ? clamp((f - tWk - 30) / 20) : 0;
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="ms" focus={1} dof={[[0, 0], [T.s(61) - 20, 1.6]]}>
        <Layer depth={0.3} name="view">
          <SnowView id="msv" f={f} x={1200} />
          <g transform={`translate(${tween(jet, 0, 1, -200, 2400)},${tween(jet, 0, 1, 80, 260)}) rotate(6)`} opacity={1 - clamp((f - tIn) / 30)}>
            <Jet s={0.5} f={f} stripe={C.teal} />
          </g>
        </Layer>
        <Layer depth={0.85} name="wall">
          <g opacity={clamp((f - tIn + 30) / 40)}>
            <SovietOffice f={f} id="msw" />
          </g>
        </Layer>
        <Layer depth={0.92} name="floor">
          <g opacity={clamp((f - tIn + 30) / 40)}>
            <RoomFloor id="msf" color={C.floor} dark={C.floorDark} kind="boards" />
            {[1050, 1300, 1550].map((x, i) => <ChairBack key={i} x={x} y={800} s={1} color={C.woodDark} />)}
          </g>
        </Layer>
        <Layer depth={1} name="desk">
          <g opacity={clamp((f - tIn + 10) / 30)}>
            <Character design={EX.russian3} act={off(532, 0)} f={f} x={1050} y={sy} scale={MSc} legs={false} facing={-1} />
            <Character design={EX.russian1} act={off(533, 8)} f={f} x={1300} y={sy} scale={MSc * 1.04} legs={false} facing={-1} />
            <Character design={EX.russian2} act={off(534, 16)} f={f} x={1550} y={sy} scale={MSc} legs={false} facing={-1} />
            <Table3D x={1300} y={MB + 150} w={1000} d={150} h={300} color={C.woodDeep} top={C.woodDark}>
              <g transform="translate(-380,-56)"><Papers s={0.9} rot={-5} /></g>
              {/* one model rocket ... and then two */}
              <g transform={`translate(${-80},-60) scale(${one * (1 - shrink)})`}>
                <rect x={-60} y={-8} width={120} height={16} rx={6} fill={C.brassDark} />
                <g transform="translate(0,-8)"><Rocket kind="missile" id="ms-m1" s={0.36} /></g>
              </g>
              <g transform={`translate(${40},-60) scale(${two * (1 - shrink)})`}>
                <rect x={-60} y={-8} width={120} height={16} rx={6} fill={C.brassDark} />
                <g transform="translate(0,-8)"><Rocket kind="missile" id="ms-m2" s={0.36} /></g>
              </g>
              {/* the same bag of cash in both deals */}
              <g transform={`translate(260,-50) scale(${spr(f, tD + 14, SPR.bouncy) * (1 - shrink)})`}>
                <Cash w={120} h={56} n={5} />
              </g>
            </Table3D>
            <Character design={ELON_EXEC} act={elon} f={f} x={ew.x} y={905} scale={1.3} walk={f > tWk - 6 ? ew.walk : undefined} />
          </g>
        </Layer>
        <Layer depth={1.4} name="fg">
          <rect x={-700} y={-400} width={260} height={1800} fill={shade(C.woodDeep, -0.2)} opacity={clamp((f - tIn) / 30)} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S30 the flight-home spreadsheet (64-67)
const flyK = (T: T) =>
  moves([
    at(0, 960, 540, 1.15),
    at(T.find(64, "spreadsheet") - 20, 1160, 600, 1.5, 50),
    at(T.find(65, "materials") - 20, 1060, 420, 1.12, 50),
    at(T.s(66) - 10, 1200, 420, 1.15, 50),
    at(T.find(66, "tiny") - 10, 1080, 450, 1.24, 50),
    at(T.find(66, "sticker") - 10, 1020, 430, 1.14, 50),
    at(T.find(67, "colleagues") - 20, 1060, 560, 1.12, 50),
  ]);

const FlightHome: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = flyK(T);
  const tS = T.find(64, "spreadsheet");
  const tM = [T.find(65, "aluminum"), T.find(65, "titanium"), T.find(65, "copper"), T.find(65, "carbon")];
  const tC = T.s(66);
  const tB = T.find(67, "build");
  const fill = clamp((f - tS) / 120);
  const bars = clamp((f - tC) / 40);
  const sy = 905 - 30;
  const elon: Act = {
    seed: 541,
    expr: [[0, "tired"], [tS, "earnest"], [tM[0], "curious"], [tC + 30, "scheming"], [T.find(67, "turned"), "joy"]],
    gest: [[0, "type"], [tM[0] - 10, "explainHi"], [tC, "point"], [T.find(67, "turned"), "present"]],
    look: [[0, 0.3, 0.6], [tM[0], 0.4, -0.6], [tC, 0.6, -0.4], [T.find(67, "turned"), -0.8, 0]],
    turn: [[0, 0.3], [T.find(67, "turned"), -0.6]],
    talk: [[T.find(67, "said"), T.e(67)]],
    hop: [tB],
  };
  const col = (seed: number, d: number): Act => ({
    seed,
    expr: [[0, "tired"], [T.find(67, "turned") + d, "curious"], [tB + d, "shocked"]],
    gest: [[0, "fold"], [tB + d, "cheer"]],
    look: [[0, 0.8, 0]],
    turn: [[0, 0.5]],
  });
  const mats = [
    { c: C.steel, hi: C.chrome, weave: false },
    { c: C.stainlessDark, hi: C.stainlessHi, weave: false },
    { c: C.brick, hi: C.mustard, weave: false },
    { c: C.teeBlack, hi: C.teeCharcoal, weave: true },
  ];
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="fh" focus={1}>
        <Layer depth={0.85} name="cabin">
          <Cabin id="fhc" f={f} sky={C.duskTop} sky2={C.duskBottom} night={0.4} />
        </Layer>
        <Layer depth={1} name="seats">
          {[560, 820, 1300].map((x) => (
            <g key={x}>
              <rect x={x - 120} y={520} width={240} height={380} rx={40} fill={C.steelBlue} />
              <rect x={x - 90} y={500} width={180} height={70} rx={24} fill={C.paper} opacity={0.9} />
            </g>
          ))}
          <Character design={EX.engineer1} act={col(542, 0)} f={f} x={560} y={sy} scale={1.2} legs={false} />
          <Character design={EX.engineer3} act={col(543, 8)} f={f} x={820} y={sy} scale={1.2} legs={false} />
          <Character design={ELON_EXEC} act={elon} f={f} x={1300} y={sy} scale={1.26} legs={false} facing={-1} />
          {[560, 820, 1300].map((x) => <rect key={x} x={x - 140} y={850} width={280} height={110} rx={30} fill={shade(C.steelBlue, -0.12)} />)}
          {/* tray table with the laptop spreadsheet */}
          <g transform="translate(1180,800)">
            <rect x={-150} y={-10} width={300} height={20} rx={6} fill={C.steel} />
            <path d="M-90,-10 L-80,-130 L80,-130 L90,-10 Z" fill={C.chromeDark} />
            <rect x={-74} y={-122} width={148} height={104} fill={C.paper} />
            {Array.from({ length: 6 }, (_, r) =>
              Array.from({ length: 4 }, (_, c) => {
                const i = r * 4 + c;
                return <rect key={i} x={-70 + c * 36} y={-118 + r * 17} width={33} height={14} fill={i / 24 < fill ? (c === 3 ? C.chartUp : C.paperShade) : C.label} />;
              }),
            )}
            <Glow id="fh-lt" x={0} y={-70} r={160} color={C.screenGlow} opacity={0.25} />
          </g>
          {/* the raw materials float up */}
          {mats.map((m, i) => {
            const p = spr(f, tM[i] - 4, SPR.bouncy) * (1 - clamp((f - tC - 10) / 20));
            if (p < 0.01) return null;
            return (
              <g key={i} transform={`translate(${880 + i * 200},${300 + 8 * Math.sin(f / 20 + i)}) scale(${p})`}>
                <circle r={84} fill={C.label} opacity={0.9} />
                <Ingot s={0.6} color={m.c} hi={m.hi} weave={m.weave} />
              </g>
            );
          })}
          {/* sticker price against the metal */}
          {bars > 0 && (
            <g transform="translate(1000,620)" opacity={1 - clamp((f - T.s(67) - 10) / 20)}>
              <rect x={0} y={-460 * bars} width={140} height={460 * bars} rx={10} fill={C.mustard} />
              <g transform={`translate(70,${-460 * bars - 50})`}><PriceTag w={0.5} color={C.mustard} /></g>
              <rect x={200} y={-20 * bars} width={140} height={20 * bars} rx={6} fill={C.steel} />
              <g transform={`translate(270,${-20 * bars - 50}) scale(${bars})`}><Ingot s={0.3} color={C.steel} hi={C.chrome} /></g>
              <rect x={-20} y={0} width={380} height={6} fill={C.label} />
            </g>
          )}
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S31 SpaceX is born (68-69)
const sxK = (T: T) =>
  moves([
    at(0, 960, 540, 1.1),
    at(T.find(68, "incorporated") - 10, 960, 500, 1.0, 60),
    at(T.find(69, "poured") - 10, 1200, 480, 1.08, 60),
    at(T.find(69, "chance") - 20, 1560, 400, 1.4, 50),
  ]);

const SpaceXBorn: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = sxK(T);
  const tOn = T.find(68, "incorporated");
  const tP = T.find(69, "poured");
  const tCh = T.find(69, "chance");
  const lit = clamp((f - tOn) / 40);
  const build = clamp((f - tP) / 300);
  const elon: Act = {
    seed: 551,
    expr: [[0, "earnest"], [tOn, "proud"], [tP, "scheming"], [tCh, "nervous"], [tCh + 50, "scheming"]],
    gest: [[0, "rest"], [tOn - 10, "presentL"], [tP, "point"], [tCh - 10, "shrug"], [tCh + 60, "fold"]],
    look: [[0, 0.3, -0.5], [tP, 0.8, -0.3], [tCh, 0.8, -0.6], [tCh + 40, 0, 0]],
    turn: [[0, 0.2], [tP, 0.5], [tCh + 40, 0]],
    hop: [tOn + 4],
  };
  const worker = (seed: number, g: "carry" | "type" | "explain"): Act => ({ seed, expr: [[0, "earnest"]], gest: [[0, g]], look: [[0, 0.6, 0.2]], turn: [[0, 0.4]] });
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="sx" focus={1}>
        <Layer depth={0.6} name="hall">
          <rect x={-1200} y={-600} width={4400} height={1400} fill={mixHex(C.slateDark, C.steelBlue, 0.2 + 0.4 * lit)} />
          {Array.from({ length: 12 }, (_, i) => <rect key={i} x={-1200 + i * 380} y={-600} width={16} height={1400} fill={C.steelDark} />)}
          {/* rows of high-bay lights that come on in order */}
          {Array.from({ length: 10 }, (_, i) => {
            const on = clamp((f - tOn - i * 4) / 10);
            const x = -700 + i * 380;
            return (
              <g key={i}>
                <rect x={x - 60} y={-180} width={120} height={20} rx={8} fill={C.steel} />
                <ellipse cx={x} cy={-160} rx={50} ry={10} fill={C.windowGlow} opacity={on} />
                <path d={`M${x - 50},-160 L${x + 50},-160 L${x + 260},700 L${x - 260},700 Z`} fill={C.windowGlow} opacity={0.08 * on} />
              </g>
            );
          })}
        </Layer>
        <Layer depth={0.92} name="floor">
          <rect x={-1200} y={700} width={4400} height={700} fill={mixHex(C.slate, C.label, 0.3 * lit)} />
          {Array.from({ length: 14 }, (_, i) => <rect key={i} x={-1200 + i * 320} y={700} width={4} height={700} fill={C.slateDark} />)}
          <rect x={-1200} y={760} width={4400} height={10} fill={C.hazard} opacity={0.6 * lit} />
        </Layer>
        <Layer depth={1} name="action">
          {/* the rocket rising on its stand as the money pours in */}
          <g transform="translate(1100,880)">
            <rect x={-240} y={-40} width={480} height={40} rx={8} fill={C.steelDark} />
            {[-200, 200].map((x) => <rect key={x} x={x - 8} y={-700} width={16} height={660} fill={C.hazard} opacity={lit} />)}
            <g transform="translate(0,-40)">
              <defs>
                <clipPath id="sx-clip"><rect x={-200} y={-720 * build} width={400} height={720 * build + 2} /></clipPath>
              </defs>
              <g opacity={0.25}><Rocket kind="f1" id="sx-ghost" s={1.6} /></g>
              <g clipPath="url(#sx-clip)"><Rocket kind="f1" id="sx-r" s={1.6} /></g>
              <rect x={-110} y={-720 * build - 6} width={220} height={6} fill={C.fire} opacity={build > 0 && build < 1 ? 1 : 0} />
            </g>
          </g>
          {/* a stream of coins from the top, into the rocket */}
          {f > tP - 10 &&
            Array.from({ length: 18 }, (_, i) => {
              const p = ((f - tP + i * 9) % 160) / 160;
              return (
                <g key={i} transform={`translate(${1100 + 40 * Math.sin(i * 1.7)},${-200 + p * 600})`} opacity={clamp((f - tP + 10) / 20) * (1 - clamp((f - tCh - 40) / 30))}>
                  <Coin r={22} spin={f / 5 + i} />
                </g>
              );
            })}
          <Character design={EX.worker1} act={worker(552, "carry")} f={f} x={1500} y={905} scale={1.24} facing={-1} />
          <Character design={ELON_EXEC} act={elon} f={f} x={640} y={905} scale={1.3} />
          {/* his own odds: a dial that barely leaves the red */}
          {(() => {
            const p = E.inOutCubic(clamp((f - tCh + 24) / 50));
            if (p < 0.01) return null;
            return (
              <g transform={`translate(1640,340) scale(${p * 1.1})`}>
                <circle r={190} fill={C.label} opacity={0.92} />
                <g transform="translate(0,50)"><Dial s={1} v={0.1 + 0.02 * Math.sin(f / 8)} /></g>
              </g>
            );
          })()}
        </Layer>
        <Layer depth={1.4} name="fg">
          <rect x={-700} y={-400} width={280} height={1800} fill={C.steelDark} />
          <g transform="translate(2300,1200)">
            <rect x={-160} y={-200} width={320} height={200} rx={10} fill={C.woodDark} />
            <rect x={-160} y={-200} width={320} height={20} fill={C.wood} />
          </g>
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

export const CH5: EShot[] = [
  { id: "marsNight", first: 52, trans: () => ({ type: "whip", dur: 26, dir: 1 }), render: (f, T) => <MarsNight f={f} T={T} /> },
  { id: "oasis", first: 55, trans: () => ({ type: "iris", dur: 40, x: 1386, y: 247, feather: 80 }), render: (f, T) => <Oasis f={f} T={T} /> },
  { id: "price", first: 58, trans: () => ({ type: "whip", dur: 26, dir: 1 }), render: (f, T) => <Price f={f} T={T} /> },
  { id: "moscow", first: 60, trans: () => ({ type: "whip", dur: 26, dir: -1 }), render: (f, T) => <Moscow f={f} T={T} /> },
  { id: "flightHome", first: 64, trans: () => ({ type: "whip", dur: 26, dir: 1 }), render: (f, T) => <FlightHome f={f} T={T} /> },
  { id: "spacex", first: 68, trans: () => ({ type: "bloom", dur: 36, x: 960, y: 300, color: C.windowGlow }), render: (f, T) => <SpaceXBorn f={f} T={T} /> },
];

export { CrossOut, Haze, Motes, Rug, SkyMix, Stars, rand, CityView };
