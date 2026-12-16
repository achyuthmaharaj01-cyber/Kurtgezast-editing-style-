// Chapter 1: cold open. The empire at night, the Moscow laugh, Christmas Eve, the honeymoon vote.
// Sentences 0-5.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Camera, Layer } from "../../components/camera/Camera";
import { Character } from "../../components/character/Character";
import { Act } from "../../components/character/types";
import { Motes } from "../../components/fx/fx";
import { Cash } from "../../components/props/biz";
import { Plant, Hills, SkyMix } from "../../sets/kit";
import { C, SPR } from "../../style/tokens";
import { E, clamp, fbm, mixHex, rand, shade, spr, tween } from "../../lib/anim";
import { EShot, say, walker } from "./shot";
import { T, at, moves } from "./tl";
import { Overlay, Tag, headAt } from "../buffett/sets";
import { ELON, ELON_00S, ELON_EXEC, EX } from "./cast";
import { Beam, ChairBack, Haze, Jet, LightPool, Rack, Table3D, Papers, Teacup, Steam, Monitor } from "../jensen/world";
import { Glow } from "../../components/fx/fx";
import { Billow, Capsule, LaunchTower, Pad, Plume, Rocket, Sat, Stars } from "./space";
import { CalendarGrid, EV, Jar, XmasTree } from "./things";
import { CityView, NightSky, RoomBack, RoomFloor, SnowView } from "./sets";

/** y (feet) for a character seated behind a table whose top's back edge is at `back`. */
export const seatY = (back: number, s: number) => back + 92 * s;

// ───────────────────────────────────────── S01 empire (0)
/** The valley of the empire below the cliff: pad + rocket, winding road + car, AI halls. */
const Valley: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const tR = T.find(0, "rockets");
  const tC = T.find(0, "electric");
  const tA = T.find(0, "artificial");
  const lift = clamp((f - tR) / 150);
  const ry = -Math.pow(lift, 2.2) * 1100;
  const ign = clamp((f - tR + 30) / 20);
  const car = clamp((f - tC + 30) / 260);
  const ai = clamp((f - tA + 6) / 30);
  const road = "M-1400,840 C-600,812 -200,806 300,800 S1100,770 1500,776 S2400,800 3400,770";
  return (
    <g>
      {/* valley floor with fields and lit farms */}
      <path d="M-1400,712 Q960,690 3400,712 L3400,1500 L-1400,1500 Z" fill={mixHex(C.nightTop, C.pineDark, 0.4)} />
      {Array.from({ length: 14 }, (_, i) => (
        <path key={i} d={`M${-1300 + i * 340},${740 + (i % 3) * 22} l200,-8 l40,30 l-220,10 Z`} fill={mixHex(C.nightTop, C.grassDark, 0.3 + 0.1 * (i % 2))} />
      ))}
      {Array.from({ length: 30 }, (_, i) => <circle key={`h${i}`} cx={-1300 + rand(i, 61) * 4600} cy={730 + rand(i, 62) * 120} r={3} fill={C.windowGlow} opacity={0.5 + 0.4 * Math.sin(f / 25 + i)} />)}
      <path d={road} stroke={C.slateDark} strokeWidth={34} fill="none" />
      <path d={road} stroke={C.chalkLine} strokeWidth={3} strokeDasharray="26 26" fill="none" opacity={0.45} />
      {/* launch site (left) */}
      <g transform="translate(260,770) scale(0.8)">
        <LightPool id="em-padl" x={0} y={0} rx={300} ry={40} color={C.windowGlow} o={0.3} />
        <g transform="translate(100,0)">
          <LaunchTower h={560} s={0.55} f={f} w={90} />
        </g>
        {[-240, -300].map((x, i) => (
          <g key={i}>
            <rect x={x} y={-90} width={46} height={90} fill={C.slateDark} />
            <rect x={x + 8} y={-70} width={30} height={10} fill={C.windowGlow} opacity={0.6} />
          </g>
        ))}
        <Pad w={300} s={0.6} scorch={lift} />
        <g transform={`translate(0,${-8 + ry})`}>
          <Plume f={f} s={0.45} p={ign} len={1 + lift * 0.8} />
          <Rocket kind="f9" id="em-r" s={0.45} scorch={lift * 0.5} />
        </g>
        <Billow f={f} t={clamp((f - tR + 20) / 90)} s={0.5} o={1 - clamp((f - tR - 200) / 120)} />
      </g>
      {/* the electric car on the road with its beams */}
      <g transform={`translate(${tween(car, 0, 1, 520, 1420, E.inOutSine)},${tween(car, 0, 1, 796, 774)})`}>
        <EV kind="sedan" s={0.2} color={C.evRed} roll={car * 1400} lights={1} />
      </g>
      {/* AI halls (right): racks inside a glass pavilion */}
      <g transform="translate(1780,770) scale(0.72)">
        <rect x={-300} y={-280} width={600} height={280} rx={14} fill={mixHex(C.nightTop, C.steelBlue, 0.3)} />
        <rect x={-300} y={-292} width={600} height={18} rx={8} fill={shade(C.steelBlue, 0.2)} />
        {[-210, -70, 70, 210].map((x, i) => (
          <Rack key={i} x={x} y={-10} f={f} s={0.42} h={560} seed={i + 2} light={ai > 0.5 ? C.screenGlow : C.steelDark} />
        ))}
        <Glow id="em-ai" x={0} y={-140} r={460} color={C.screenGlow} opacity={0.4 * ai} />
        {ai > 0 && <rect x={-5} y={-1300} width={10} height={1010} fill={C.screenGlow} opacity={0.3 * ai} />}
      </g>
    </g>
  );
};

const empireK = (T: T) =>
  moves([
    at(0, 760, 600, 1.7),
    at(T.find(0, "empire") - 10, 900, 560, 1.0, 120),
    at(T.find(0, "rockets") - 10, 760, 520, 1.06, 60),
    at(T.find(0, "satellites") - 6, 900, 470, 1.04, 50),
    at(T.find(0, "artificial") - 6, 1120, 540, 1.08, 50),
  ]);

const EX0 = 760;
const Empire: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = empireK(T);
  const tS = T.find(0, "satellites");
  const tR = T.find(0, "rockets");
  const tA = T.find(0, "artificial");
  const elon: Act = {
    seed: 101,
    expr: [[0, "neutral"], [20, "scheming"], [T.find(0, "empire"), "proud"], [tA, "scheming"]],
    gest: [[0, "hips"], [tR - 30, "fold"], [tS - 20, "hips"]],
    look: [[0, 0.1, 0], [T.find(0, "empire"), -0.4, 0.4], [tR, -0.8, 0.2], [T.find(0, "electric"), 0.2, 0.5], [tS, 0.1, -0.8], [tA, 0.8, 0.3]],
    turn: [[0, 0.15], [T.find(0, "empire"), -0.2], [tA, 0.3]],
  };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="emp" focus={1}>
        <Layer depth={0.06} name="sky">
          <NightSky id="em-sky" f={f} />
          <g transform="translate(240,40)">
            <circle r={210} fill={C.moon} opacity={0.08} />
            <circle r={120} fill={C.moon} opacity={0.12} />
            <circle r={64} fill={C.moon} />
            <circle cx={-18} cy={-10} r={12} fill={C.moonShade} opacity={0.5} />
            <circle cx={20} cy={16} r={8} fill={C.moonShade} opacity={0.5} />
          </g>
        </Layer>
        <Layer depth={0.14} name="orbit">
          {Array.from({ length: 9 }, (_, i) => {
            const x = -800 + (f - tS + 40) * 7 + i * 150;
            const y = 140 + Math.sin((x + 400) / 900) * 60 - i * 6;
            return (
              <g key={i} transform={`translate(${x},${y})`} opacity={clamp((f - tS + 40) / 30)}>
                <Sat s={0.16} rot={8} glow={1} />
                <circle r={4} fill={C.star} />
              </g>
            );
          })}
          <g transform={`translate(${1500 + f * 0.3},-40)`}>
            <Capsule s={0.16} />
          </g>
        </Layer>
        <Layer depth={0.3} name="mountains">
          <Hills y={640} color={mixHex(C.nightTop, C.slateBlue, 0.25)} seed={11} amp={260} x0={-1400} x1={3400} />
          {Array.from({ length: 7 }, (_, i) => {
            const x = -1100 + i * 650 + rand(i, 2) * 200;
            const h = 280 + rand(i, 3) * 180;
            return (
              <g key={i}>
                <path d={`M${x - 360},680 L${x},${680 - h} L${x + 380},680 Z`} fill={mixHex(C.nightTop, C.slateBlue, 0.42)} />
                <path d={`M${x - 90},${680 - h * 0.75} L${x},${680 - h} L${x + 95},${680 - h * 0.74} L${x + 40},${680 - h * 0.8} L${x - 10},${680 - h * 0.7} Z`} fill={mixHex(C.snow, C.nightTop, 0.35)} />
              </g>
            );
          })}
          <Haze id="em-h" y0={460} y1={760} color={C.nightBottom} o={0.45} />
          <ellipse cx={2400} cy={700} rx={700} ry={120} fill={C.windowGlow} opacity={0.12} />
        </Layer>
        <Layer depth={0.55} name="valley">
          <Valley f={f} T={T} />
        </Layer>
        <Layer depth={1} name="cliff">
          {/* the promontory: a flat lit top under Elon, a sheer face dropping away on the right */}
          <path d={`M-900,1400 L-900,960 Q-200,930 ${EX0 - 330},900 Q${EX0 - 160},880 ${EX0},880 Q${EX0 + 180},882 ${EX0 + 300},905 L${EX0 + 360},980 L${EX0 + 420},1100 L${EX0 + 470},1400 Z`} fill={mixHex(C.stoneDark, C.nightTop, 0.5)} />
          <path d={`M${EX0 + 300},905 L${EX0 + 360},980 L${EX0 + 420},1100 L${EX0 + 470},1400 L${EX0 + 520},1400 L${EX0 + 440},1080 Z`} fill={mixHex(C.stoneDark, C.nightTop, 0.7)} />
          <path d={`M-200,930 Q${EX0 - 330},900 ${EX0 - 160},884 Q${EX0},878 ${EX0 + 180},882 Q${EX0 + 260},892 ${EX0 + 300},905`} stroke={mixHex(C.stone, C.screenGlow, 0.2)} strokeWidth={6} fill="none" opacity={0.5} />
          {Array.from({ length: 7 }, (_, i) => (
            <path key={i} d={`M${EX0 - 500 + i * 140},${960 + (i % 3) * 40} l60,-8 l30,26 l-80,6 Z`} fill={mixHex(C.stoneDark, C.nightTop, 0.25)} />
          ))}
          {Array.from({ length: 12 }, (_, i) => {
            const x = EX0 - 600 + i * 70;
            const h = 30 + rand(i, 9) * 40;
            return <path key={`g${i}`} d={`M${x},${905 + (i % 4) * 6} q${6 + 6 * fbm(f / 70 + i, 3)},${-h} ${14},${-h - 8}`} stroke={mixHex(C.grassDark, C.nightTop, 0.5)} strokeWidth={6} strokeLinecap="round" fill="none" />;
          })}
          <Character design={ELON} act={elon} f={f} x={EX0} y={884} scale={1.2} />
          <Glow id="em-rim" x={EX0 + 120} y={640} r={260} color={C.screenGlow} opacity={0.1 * (1 + clamp((f - tA) / 40))} />
        </Layer>
        <Layer depth={1.4} name="fg">
          {Array.from({ length: 26 }, (_, i) => {
            const x = i < 13 ? -500 + i * 40 : 2250 + (i - 13) * 40;
            const h = 120 + 90 * rand(i, 7);
            const sw = 10 * fbm(f / 80 + i * 0.3, 2);
            return <path key={i} d={`M${x},1300 Q${x + sw},${1300 - h * 0.6} ${x + sw * 2 + 10},${1300 - h}`} stroke={mixHex(C.pineDark, C.nightTop, 0.6)} strokeWidth={14} strokeLinecap="round" fill="none" />;
          })}
        </Layer>
      </Camera>
      <Overlay>
        <Tag f={f} at={T.find(0, "Elon") + 6} hold={T.find(0, "empire") - T.find(0, "Elon") + 10} text="Elon Musk" k={k} {...headAt(EX0, 884, 1.2)} dx={300} dy={0} r={110} />
      </Overlay>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S02 Moscow, 2001 (1)
const MOS_BACK = 760;
const MS = 1.3;
const moscowK = (T: T) =>
  moves([
    at(0, 1180, 360, 1.5),
    at(T.find(1, "buy") - 30, 960, 560, 1.12, 70),
    at(T.find(1, "laughed") - 16, 1180, 560, 1.4, 40),
    at(T.find(1, "room") - 20, 860, 560, 1.15, 50),
  ]);

export const SovietOffice: React.FC<{ f: number; id: string }> = ({ f, id }) => (
  <g>
    <RoomBack id={id} f={f} wall={C.sage} wins={[{ x: 820, y: 80, w: 760, h: 470, cols: 3, rows: 2 }]} frame={shade(C.woodDark, -0.1)} panels="wainscot" lamps={5} lampColor={C.windowWarm}>
      {/* heavy curtains, a framed landscape, a wall clock, a filing cabinet */}
      {[760, 1580].map((x, i) => (
        <g key={i}>
          <rect x={x - 50} y={40} width={110} height={560} rx={10} fill={C.royalRed} />
          {Array.from({ length: 4 }, (_, j) => <rect key={j} x={x - 40 + j * 26} y={40} width={6} height={560} fill={C.lacquer} opacity={0.5} />)}
        </g>
      ))}
      <g transform="translate(300,200)">
        <rect x={-150} y={-100} width={300} height={200} rx={6} fill={C.brassDark} />
        <rect x={-136} y={-86} width={272} height={172} fill={C.skyDayBottom} />
        <path d="M-136,40 L-60,-20 L0,20 L70,-40 L136,20 L136,86 L-136,86 Z" fill={C.pine} />
        <path d="M-136,60 Q0,30 136,70 L136,86 L-136,86 Z" fill={C.snow} />
      </g>
      <g transform="translate(2000,240)">
        <circle r={70} fill={C.paper} stroke={C.brassDark} strokeWidth={10} />
        <path d={`M0,0 L0,-48`} stroke={C.ink} strokeWidth={6} strokeLinecap="round" transform={`rotate(${f / 4})`} />
        <path d={`M0,0 L32,0`} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
      </g>
      <g transform="translate(2300,700)">
        <rect x={-110} y={-420} width={220} height={420} rx={6} fill={C.steelDark} />
        {[0, 1, 2, 3].map((i) => (
          <g key={i}>
            <rect x={-96} y={-406 + i * 102} width={192} height={92} rx={4} fill={C.steel} />
            <rect x={-30} y={-370 + i * 102} width={60} height={12} rx={6} fill={C.steelDark} />
          </g>
        ))}
      </g>
    </RoomBack>
  </g>
);

const Moscow01: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = moscowK(T);
  const tL = T.find(1, "laughed");
  const tOut = T.find(1, "room") - 30;
  const w = walker(f, tOut, tOut + 90, 520, 120, 1.35);
  const elon: Act = {
    seed: 111,
    expr: [[0, "earnest"], [T.find(1, "buy"), "earnest"], [tL + 6, "shocked"], [tL + 50, "sad"]],
    gest: [[0, "rest"], [T.find(1, "buy") - 20, "present"], [tL, "rest"], [tOut, "rest"]],
    look: [[0, 0.8, 0], [tL + 6, 0.8, -0.1], [tOut, -0.8, 0.2]],
    turn: [[0, 0.5], [tOut, -0.6]],
    talk: [[T.find(1, "buy") - 10, T.find(1, "rocket") + 30]],
  };
  const laugh = (seed: number, d: number): Act => ({
    seed,
    expr: [[0, "neutral"], [T.find(1, "buy") + 20, "curious"], [tL - 4 + d, "joy"]],
    gest: [[0, "clasp"], [tL - 4 + d, "chest"], [tL + 40 + d, "shrug"], [tL + 100 + d, "chest"]],
    look: [[0, -0.8, 0], [tL + d, -0.3, -0.4]],
    turn: [[0, -0.5]],
    hop: [tL + d, tL + 26 + d, tL + 56 + d],
    lean: [[0, 0], [tL + d, -10], [tL + 30 + d, 6], [tL + 60 + d, -8], [tL + 100 + d, 0]],
  });
  const sy = seatY(MOS_BACK, MS);
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="mos1" dof={[[0, 2.5], [T.find(1, "buy") - 30, 0], [tL - 10, 2]]} focus={1}>
        <Layer depth={0.3} name="view">
          <SnowView id="mos1v" f={f} x={1200} />
        </Layer>
        <Layer depth={0.85} name="wall">
          <SovietOffice f={f} id="mos1w" />
        </Layer>
        <Layer depth={0.92} name="floor">
          <RoomFloor id="mos1f" color={C.floor} dark={C.floorDark} kind="boards" />
          {[1050, 1300, 1550].map((x, i) => <ChairBack key={i} x={x} y={800} s={1} color={C.woodDark} />)}
        </Layer>
        <Layer depth={1} name="desk">
          <Character design={EX.russian3} act={laugh(112, 0)} f={f} x={1050} y={sy} scale={MS} legs={false} facing={-1} />
          <Character design={EX.russian1} act={laugh(113, 8)} f={f} x={1300} y={sy} scale={MS * 1.04} legs={false} facing={-1} />
          <Character design={EX.russian2} act={laugh(114, 16)} f={f} x={1550} y={sy} scale={MS} legs={false} facing={-1} />
          <Table3D x={1300} y={MOS_BACK + 150} w={1000} d={150} h={300} color={C.woodDeep} top={C.woodDark}>
            <g transform="translate(-320,-56)"><Papers s={0.9} rot={-5} /></g>
            <g transform="translate(330,-40)"><Teacup s={0.85} /></g>
            <Steam x={330} y={-80} f={f} s={0.6} />
            {/* the rocket model on its stand */}
            <g transform="translate(-40,-70)">
              <rect x={-60} y={-8} width={120} height={16} rx={6} fill={C.brassDark} />
              <g transform={`translate(0,-8) rotate(${tL < f ? 6 * Math.sin((f - tL) / 6) * Math.exp(-(f - tL) / 80) : 0})`}>
                <Rocket kind="missile" id="mos1m" s={0.42} />
              </g>
            </g>
          </Table3D>
          <Character design={ELON_EXEC} act={elon} f={f} x={w.x} y={900} scale={1.35} walk={f > tOut ? w.walk : undefined} />
        </Layer>
        <Layer depth={1.4} name="fg">
          <rect x={-700} y={-400} width={260} height={1800} fill={shade(C.woodDeep, -0.2)} />
          <Plant x={2350} y={1150} s={1.8} f={f} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S03 Christmas Eve, broke (2-3)
const xmasK = (T: T) =>
  moves([
    at(0, 980, 540, 1.1),
    at(T.find(2, "broke") - 30, 760, 600, 1.45, 60),
    at(T.s(3) - 10, 980, 560, 1.15, 60),
    at(T.find(3, "friends") - 6, 1050, 580, 1.3, 50),
  ]);

export const NightOffice: React.FC<{ f: number; id: string; night?: number }> = ({ f, id, night = 1 }) => (
  <RoomBack id={id} f={f} wall={C.wallBlue} night={night} wins={[{ x: 1000, y: 70, w: 820, h: 480, cols: 4, rows: 1 }]} frame={C.teeBlack} panels="slats" lamps={6} lampColor={C.windowWarm}>
    {/* string of festive lights along the window head */}
    {Array.from({ length: 22 }, (_, i) => {
      const x = 990 + i * 40;
      const y = 62 + 16 * Math.sin((i / 21) * Math.PI * 3) ** 2;
      const col = [C.xmasRed, C.windowGlow, C.xmasGreen, C.screenGlow][i % 4];
      return <circle key={i} cx={x} cy={y} r={7} fill={col} opacity={0.6 + 0.4 * Math.sin(f / 10 + i)} />;
    })}
    {/* whiteboard with rocket and car sketches (no words), bookshelf */}
    <g transform="translate(360,250)">
      <rect x={-250} y={-150} width={500} height={300} rx={6} fill={C.chrome} />
      <rect x={-238} y={-138} width={476} height={276} fill={mixHex(C.shirtWhite, C.nightTop, 0.25)} />
      <path d="M-150,80 L-150,-60 L-130,-100 L-110,-60 L-110,80 Z" stroke={C.blueprint} strokeWidth={5} fill="none" />
      <path d="M-20,60 Q10,0 80,0 Q140,0 170,60 Z" stroke={C.tickerRed} strokeWidth={5} fill="none" />
      <circle cx={20} cy={66} r={14} stroke={C.tickerRed} strokeWidth={5} fill="none" />
      <circle cx={140} cy={66} r={14} stroke={C.tickerRed} strokeWidth={5} fill="none" />
    </g>
    <g transform="translate(760,170)">
      <CalendarGrid w={170} h={190} crossed={23} ring={23} />
    </g>
    <g transform="translate(2200,180)">
      <rect x={-160} y={-100} width={320} height={520} rx={6} fill={mixHex(C.woodDark, C.nightTop, 0.3)} />
      {[0, 1, 2, 3].map((r) => (
        <g key={r}>
          <rect x={-150} y={-90 + r * 128} width={300} height={10} fill={mixHex(C.wood, C.nightTop, 0.3)} />
          {Array.from({ length: 9 }, (_, i) => (
            <rect key={i} x={-140 + i * 30} y={-80 + r * 128} width={22} height={100 - (i % 3) * 14} rx={3} fill={mixHex([C.royalRed, C.teal, C.mustard, C.blueprint][(i + r) % 4], C.nightTop, 0.35)} />
          ))}
        </g>
      ))}
    </g>
  </RoomBack>
);

const Broke: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = xmasK(T);
  const tF = T.find(3, "borrow") - 20;
  const fw = walker(f, tF - 40, tF + 50, 1900, 1280, 1.3);
  const give = T.find(3, "friends") + 10;
  const elon: Act = {
    seed: 121,
    expr: [[0, "tired"], [T.find(2, "broke") - 10, "sad"], [T.s(3), "nervous"], [give + 10, "earnest"], [give + 60, "happy"]],
    gest: [[0, "think"], [T.find(2, "broke"), "clasp"], [give - 20, "handshake"], [give + 60, "chest"]],
    look: [[0, 0, 0.6], [T.find(2, "broke"), -0.2, 0.7], [tF - 10, 0.8, -0.1]],
    turn: [[0, 0.1], [tF, 0.5]],
    lean: [[0, 14], [tF, 2]],
  };
  const friend: Act = {
    seed: 122,
    expr: [[0, "earnest"], [give, "happy"]],
    gest: [[0, "rest"], [give - 30, "handshake"], [give + 70, "rest"]],
    look: [[0, -0.8, 0.1]],
    turn: [[0, -0.5]],
  };
  const handoff = clamp((f - give) / 24);
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="xm" dof={[[0, 0], [T.find(2, "broke") - 30, 2.2], [T.s(3) - 10, 0]]} focus={1}>
        <Layer depth={0.3} name="view">
          <CityView id="xmv" f={f} mode="night" seed={14} />
        </Layer>
        <Layer depth={0.85} name="wall">
          <NightOffice f={f} id="xmw" />
          <Motes f={f} area={[600, 100, 1300, 540]} n={12} seed={5} opacity={0.3} />
        </Layer>
        <Layer depth={0.92} name="floor">
          <RoomFloor id="xmf" color={C.slateBlue} dark={C.slateDark} kind="carpet" night={0.6} pool={C.windowWarm} poolO={0.12} />
          <g transform="translate(260,760)">
            <XmasTree s={1.05} f={f} />
            <Glow id="xm-tg" x={0} y={-250} r={300} color={C.windowWarm} opacity={0.22} />
          </g>
        </Layer>
        <Layer depth={1} name="desk">
          <Character design={ELON_00S} act={elon} f={f} x={760} y={seatY(800, 1.3)} scale={1.3} legs={false} />
          <Table3D x={760} y={950} w={760} d={150} h={260} color={C.woodDeep} top={C.woodDark}>
            <Monitor x={-200} y={-40} w={240} h={150} s={0.9} id="xmmon" screen={mixHex(C.screenBlue, C.nightTop, 0.3)} />
            {/* desk lamp pool */}
            <g transform="translate(240,-40)">
              <rect x={-40} y={-8} width={80} height={10} rx={4} fill={C.steelDark} />
              <path d="M0,-8 L-20,-120 L40,-150" stroke={C.steelDark} strokeWidth={8} fill="none" />
              <path d="M20,-170 L80,-150 L60,-120 Z" fill={C.steelDark} />
            </g>
            <LightPool id="xm-lp" x={160} y={-40} rx={240} ry={40} color={C.windowWarm} o={0.4} />
            <g transform="translate(40,-36)"><Jar s={0.55} n={1} /></g>
          </Table3D>
          <Character design={EX.friend} act={friend} f={f} x={fw.x} y={905} scale={1.3} walk={fw.walk} facing={-1} />
          {/* the cash passing hands */}
          {f > give - 30 && (
            <g transform={`translate(${tween(handoff, 0, 1, fw.x - 150, 960)},${tween(handoff, 0, 1, 690, 720)}) rotate(${-8 + handoff * 12})`}>
              <Cash w={90} h={44} n={3} />
            </g>
          )}
        </Layer>
        <Layer depth={1.4} name="fg">
          <rect x={2500} y={-400} width={300} height={1800} fill={mixHex(C.woodDeep, C.nightTop, 0.5)} />
          <Plant x={-220} y={1160} s={1.8} f={f} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S04 the honeymoon vote (4-5)
const honK = (T: T) =>
  moves([
    at(0, 960, 560, 1.12),
    at(T.find(4, "voted") - 20, 1040, 600, 1.3, 50),
    at(T.find(4, "honeymoon") - 30, 1400, 300, 1.55, 60),
    at(T.s(5) - 10, 1260, 170, 1.9, 110),
  ]);

const Honeymoon: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = honK(T);
  const tV = T.find(4, "voted");
  const tH = T.find(4, "honeymoon");
  const jet = clamp((f - tH + 90) / 300);
  const dusk = clamp((f - T.s(5) + 40) / 140);
  const member = (seed: number, d: number, hand: boolean): Act => ({
    seed,
    expr: [[0, "neutral"], [tV - 10 + d, hand ? "scheming" : "nervous"]],
    gest: [[0, "clasp"], [tV + d, hand ? "raise" : "fold"], [tV + 150 + d, "clasp"]],
    look: [[0, d % 2 ? 0.6 : -0.6, 0], [tV + d, 0, -0.2]],
    turn: [[0, d % 2 ? 0.4 : -0.4]],
  });
  const sy = seatY(760, 1.25);
  const chairSpin = 6 * Math.sin(f / 30);
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="hon" focus={1} dof={[[0, 0], [tH - 30, 1.5]]}>
        <Layer depth={0.12} name="sky">
          <SkyMix id="hon-sky" from="day" to="night" t={dusk} f={f} x0={-1600} x1={3600} sun={[600, 200]} clouds={6} />
          <Stars f={f} x0={-1600} x1={3600} y0={-1600} y1={500} n={240} o={dusk} />
          <g transform={`translate(${tween(jet, 0, 1, 400, 2300)},${tween(jet, 0, 1, 260, 120)})`}>
            <Jet s={0.36} f={f} stripe={C.teal} />
            <path d="M-200,0 L-900,30" stroke={C.cloud} strokeWidth={10} opacity={0.4} strokeLinecap="round" />
          </g>
          {/* a rocket's arc rising into the night on the title line */}
          {dusk > 0.2 && (
            <path d={`M1700,600 Q1500,${200 - dusk * 300} 1150,${-260 - dusk * 300}`} stroke={C.plume} strokeWidth={6} fill="none" strokeLinecap="round" strokeDasharray="1200" strokeDashoffset={1200 * (1 - clamp((dusk - 0.2) / 0.7))} opacity={0.8} />
          )}
        </Layer>
        <Layer depth={0.3} name="sea">
          <rect x={-1400} y={560} width={4800} height={800} fill={mixHex(C.ocean, C.nightTop, dusk * 0.7)} />
          {Array.from({ length: 30 }, (_, i) => <rect key={i} x={-1400 + rand(i, 2) * 4800} y={600 + rand(i, 3) * 200} width={60 + rand(i, 4) * 80} height={3} fill={C.oceanFoam} opacity={0.3} />)}
          <Haze id="hon-h" y0={420} y1={660} color={C.skyDayBottom} o={0.5 * (1 - dusk)} />
        </Layer>
        <Layer depth={0.85} name="wall">
          <RoomBack id="honw" f={f} wall={C.wallCream} night={dusk * 0.6} wins={[{ x: 520, y: 40, w: 1700, h: 540, cols: 5, rows: 1 }]} frame={C.steelDark} panels="none" lamps={6}>
            <g transform="translate(230,300)">
              <rect x={-120} y={-160} width={240} height={320} rx={6} fill={C.woodDark} />
              <rect x={-106} y={-146} width={212} height={292} fill={C.blueprint} />
              <path d="M-80,100 L-20,20 L20,60 L80,-60" stroke={C.chartUp} strokeWidth={10} fill="none" strokeLinecap="round" />
            </g>
          </RoomBack>
        </Layer>
        <Layer depth={0.92} name="floor">
          <RoomFloor id="honf" color={C.rugRed} dark={shade(C.rugRed, -0.3)} kind="carpet" night={dusk * 0.4} />
          {[620, 860, 1100, 1340].map((x, i) => <ChairBack key={i} x={x} y={800} s={0.95} office seat={C.teeBlack} />)}
          {/* the empty chair at the head, turned away */}
          <g transform={`translate(1640,800) rotate(${chairSpin} 0 -200)`}>
            <ChairBack x={0} y={0} s={1.05} office seat={C.leather} />
          </g>
        </Layer>
        <Layer depth={1} name="table">
          <Character design={EX.board1} act={member(131, 0, true)} f={f} x={620} y={sy} scale={1.25} legs={false} />
          <Character design={EX.board2} act={member(132, 9, true)} f={f} x={860} y={sy} scale={1.25} legs={false} />
          <Character design={EX.board3} act={member(133, 17, true)} f={f} x={1100} y={sy} scale={1.25} legs={false} facing={-1} />
          <Character design={EX.investor1} act={member(134, 25, true)} f={f} x={1340} y={sy} scale={1.25} legs={false} facing={-1} />
          <Table3D x={1000} y={910} w={1400} d={150} h={300} color={C.woodDeep} top={C.wood}>
            <g transform="translate(-380,-56)"><Papers s={0.8} rot={-4} /></g>
            <g transform="translate(-140,-56)"><Papers s={0.8} rot={3} n={3} /></g>
            <g transform="translate(120,-56)"><Papers s={0.8} rot={-2} /></g>
            <g transform="translate(360,-56)"><Papers s={0.8} rot={5} n={4} /></g>
          </Table3D>
        </Layer>
        <Layer depth={1.4} name="fg">
          <rect x={-700} y={-400} width={300} height={1800} fill={C.steelDark} />
          <Plant x={2300} y={1150} s={1.9} f={f} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

export const CH1: EShot[] = [
  { id: "empire", first: 0, render: (f, T) => <Empire f={f} T={T} /> },
  { id: "moscowCold", first: 1, trans: () => ({ type: "whip", dur: 26, dir: 1 }), render: (f, T) => <Moscow01 f={f} T={T} /> },
  { id: "broke", first: 2, trans: () => ({ type: "whip", dur: 26, dir: -1 }), render: (f, T) => <Broke f={f} T={T} /> },
  { id: "honeymoon", first: 4, trans: () => ({ type: "whip", dur: 26, dir: 1 }), render: (f, T) => <Honeymoon f={f} T={T} /> },
];

export { SPR, spr, Haze, Pad, Billow };
