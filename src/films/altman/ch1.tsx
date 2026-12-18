// Chapter 1: the hook. Sentences 0-6.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Camera, Layer } from "../../components/camera/Camera";
import { Character } from "../../components/character/Character";
import { Act } from "../../components/character/types";
import { Glow, Motes } from "../../components/fx/fx";
import { Hills } from "../../sets/kit";
import { C } from "../../style/tokens";
import { E, clamp, fbm, mixHex, rand, shade, tween } from "../../lib/anim";
import { EShot, say, walker } from "./shot";
import { T, at, moves } from "./tl";
import { Overlay, Tag, headAt } from "../buffett/sets";
import { AX, SAM, SAM_KID, SAM_LOOPT, SAM_STANFORD, SAM_TEEN, SAM_YC } from "./cast";
import { Beam, ChairBack, Crowd, Haze, LightPool, Papers, Table3D } from "../jensen/world";
import { NightSky, RoomBack, RoomFloor } from "../elon/sets";
import { Orb } from "../elon/ch10";
import { Bookcase, Cabinet, FloorPlant, LabBench, Vent } from "./dress";
import { CallTile, FlipPhone, LoopIcon, PhoneSea, ShareTray, TearPad, Tower, fadeIn, popIn } from "./props";

// ───────────────────────────────────────── S01 the crowd and the empty tray (0)
const SX = 620;
const crowdK = (T: T) =>
  moves([
    at(0, 1560, 700, 1.15),
    at(T.find(0, "900") - 20, 1350, 640, 0.98, 110),
    at(T.find(0, "tool") - 16, 1700, 580, 1.1, 60),
    at(T.find(0, "man") - 24, SX + 200, 640, 1.15, 70),
    at(T.find(0, "zero") - 10, SX + 260, 700, 1.4, 60),
    at(T.find(0, "company") - 6, SX + 380, 640, 1.18, 60),
  ]);
const Crowd01: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = crowdK(T);
  const t9 = T.find(0, "900");
  const tTo = T.find(0, "tool");
  const tMa = T.find(0, "man");
  const tZe = T.find(0, "zero");
  const tCo = T.find(0, "company");
  const sea = clamp((f - t9 + 30) / 120);
  const lab = clamp((f - tTo + 10) / 30);
  const tray = popIn(f, tZe - 4, 26);
  const sam: Act = {
    seed: 101,
    expr: [[0, "neutral"], [tMa, "earnest"], [tZe + 10, "scheming"], [tCo + 20, "happy"]],
    gest: [[0, "fold"], [tZe - 20, "think"], [tCo, "presentL"]],
    look: [[0, 0.7, 0.2], [tMa, 0.2, 0], [tZe, 0.6, 0.5], [tCo, 0.8, 0.1]],
    turn: [[0, 0.35], [tMa, 0.1], [tZe, 0.3]],
  };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="cr" focus={1}>
        <Layer depth={0.06} name="sky">
          <NightSky id="cr-sky" f={f} />
          <g transform="translate(1700,60)">
            <circle r={190} fill={C.moon} opacity={0.07} />
            <circle r={58} fill={C.moon} />
            <circle cx={-16} cy={-8} r={11} fill={C.moonShade} opacity={0.5} />
          </g>
        </Layer>
        <Layer depth={0.25} name="far">
          <Hills y={640} color={mixHex(C.nightTop, C.slateBlue, 0.25)} seed={4} amp={200} x0={-1400} x1={3600} />
          <Haze id="cr-h" y0={480} y1={720} color={C.nightBottom} o={0.4} />
        </Layer>
        <Layer depth={0.5} name="valley">
          <path d="M-1400,690 Q1000,660 3600,690 L3600,1500 L-1400,1500 Z" fill={mixHex(C.nightTop, C.pineDark, 0.35)} />
          {/* the lab on the far side of the valley with its beam */}
          <g transform="translate(1900,700)">
            <rect x={-6} y={-1400} width={12} height={1100} fill={C.screenGlow} opacity={0.25 * lab} />
            <Tower w={260} h={330} color={mixHex(C.steelBlue, C.nightTop, 0.3)} lit={0.5} seed={3} night={0.6} />
            <g transform="translate(240,0)"><Tower w={200} h={220} color={mixHex(C.slateBlue, C.nightTop, 0.3)} lit={0.4} seed={5} night={0.6} /></g>
            <g transform={`translate(0,-420) scale(${0.6 + 0.4 * lab})`}><Orb r={70} f={f} color={C.screenGlow} /></g>
            <Glow id="cr-lab" x={0} y={-300} r={520} color={C.screenGlow} opacity={0.35 * lab} />
          </g>
          {/* 900 million screens light up, front to back */}
          <rect x={-1400} y={700} width={5000} height={420} fill={C.screenGlow} opacity={0.08 * sea} />
          <PhoneSea f={f} x0={-1300} x1={3500} y0={716} y1={1120} n={1100} on={sea} seed={7} />
          {/* streams of light flowing from the crowd to the lab */}
          {Array.from({ length: 14 }, (_, i) => {
            const p = ((f * 0.006 + rand(i, 3)) % 1);
            const x0 = -900 + rand(i, 4) * 4000;
            return <circle key={i} cx={tween(p, 0, 1, x0, 1900)} cy={tween(p, 0, 1, 980, 380) - Math.sin(p * Math.PI) * 160} r={6} fill={C.screenGlow} opacity={0.7 * lab * Math.sin(p * Math.PI)} />;
          })}
        </Layer>
        <Layer depth={1} name="ridge">
          <path d={`M-900,1400 L-900,930 Q${SX - 400},900 ${SX - 100},880 Q${SX + 200},872 ${SX + 520},890 Q${SX + 700},905 ${SX + 760},960 L${SX + 820},1400 Z`} fill={mixHex(C.stoneDark, C.nightTop, 0.5)} />
          <path d={`M${SX - 500},900 Q${SX},876 ${SX + 520},890`} stroke={mixHex(C.stone, C.screenGlow, 0.3)} strokeWidth={6} fill="none" opacity={0.45} />
          {Array.from({ length: 12 }, (_, i) => {
            const x = SX - 560 + i * 90;
            const h = 30 + rand(i, 9) * 40;
            return <path key={i} d={`M${x},${900 + (i % 3) * 6} q${6 + 6 * fbm(f / 70 + i, 3)},${-h} ${14},${-h - 8}`} stroke={mixHex(C.grassDark, C.nightTop, 0.5)} strokeWidth={6} strokeLinecap="round" fill="none" />;
          })}
          <Character design={SAM} act={sam} f={f} x={SX} y={884} scale={1.2} />
          {/* the empty share tray on a small plinth */}
          <g transform={`translate(${SX + 330},884)`}>
            <rect x={-100} y={-90} width={200} height={90} fill={mixHex(C.stoneDark, C.nightTop, 0.2)} />
            <rect x={-112} y={-102} width={224} height={16} fill={mixHex(C.stone, C.nightTop, 0.3)} />
            <g transform={`translate(0,-100) scale(${0.85 * tray})`}><ShareTray /></g>
            <Glow id="cr-tr" x={0} y={-160} r={220} color={C.windowGlow} opacity={0.35 * tray} />
          </g>
          <Glow id="cr-rim" x={SX + 140} y={640} r={300} color={C.screenGlow} opacity={0.12 + 0.12 * lab} />
        </Layer>
        <Layer depth={1.4} name="fg">
          {Array.from({ length: 22 }, (_, i) => {
            const x = i < 11 ? -600 + i * 40 : 2400 + (i - 11) * 40;
            const h = 120 + 90 * rand(i, 7);
            const sw = 10 * fbm(f / 80 + i * 0.3, 2);
            return <path key={i} d={`M${x},1300 Q${x + sw},${1300 - h * 0.6} ${x + sw * 2 + 10},${1300 - h}`} stroke={mixHex(C.pineDark, C.nightTop, 0.6)} strokeWidth={14} strokeLinecap="round" fill="none" />;
          })}
        </Layer>
      </Camera>
      <Overlay>
        <Tag f={f} at={tMa + 4} hold={tZe - tMa + 30} text="Sam Altman" k={k} {...headAt(SX, 884, 1.2)} dx={-300} dy={-40} r={110} />
      </Overlay>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S02 the app nobody used (1)
const flipK = (T: T) =>
  moves([
    at(0, 900, 520, 1.32),
    at(T.find(1, "dropped") - 14, 1000, 540, 1.18, 60),
    at(T.find(1, "phone") - 20, 1180, 500, 1.5, 60),
    at(T.find(1, "nobody") - 10, 1100, 580, 1.25, 70),
  ]);
const FlipApp: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = flipK(T);
  const tTw = T.find(1, "Twenty");
  const tDr = T.find(1, "dropped");
  const tPh = T.find(1, "phone");
  const tAl = T.find(1, "almost");
  const tNo = T.find(1, "nobody");
  const back = clamp((f - tTw) / 70) * 5;
  const lift = E.inOutCubic(clamp((f - tPh + 26) / 30));
  const weed = clamp((f - tNo + 20) / 150);
  const sam: Act = {
    seed: 111,
    expr: [[0, "curious"], [tDr, "proud"], [tPh, "joy"], [tNo + 10, "nervous"]],
    gest: [[0, "type"], [tDr - 10, "cheer"], [tPh - 30, "show"], [tNo + 20, "shrug"]],
    look: [[0, 0.3, 0.4], [tDr, -0.3, -0.2], [tPh, 0.5, -0.1], [tNo, -0.5, 0.3]],
    turn: [[0, 0.3], [tPh, 0.4]],
    hop: [tDr + 4],
  };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="fl" focus={1}>
        <Layer depth={0.05} name="sky"><NightSky id="fl-sky" f={f} /></Layer>
        <Layer depth={0.85} name="wall">
          <RoomBack id="flw" f={f} wall={C.wallBlue} night={0.75} panels="slats" lamps={0} wins={[{ x: 1240, y: 80, w: 420, h: 380, cols: 2, rows: 2 }]} x0={-900} x1={3000}>
            {/* college pennant (no words) and a tear-off pad flying back in time */}
            <path d="M260,120 L520,170 L260,220 Z" fill={C.royalRed} />
            <rect x={250} y={110} width={14} height={120} fill={C.woodDark} />
            <g transform="translate(820,250) scale(0.55)"><TearPad torn={back} color={C.teal} pages={8} /></g>
            <rect x={1240} y={80} width={420} height={380} fill={C.nightTop} opacity={0.3} />
            {/* a shelf of books and a sketch of a phone pinned to a cork board */}
            <rect x={560} y={430} width={420} height={16} fill={C.woodDark} />
            {Array.from({ length: 11 }, (_, i) => <rect key={i} x={570 + i * 30 + (i > 6 ? 30 : 0)} y={430 - 70 - (i % 3) * 12} width={24} height={70 + (i % 3) * 12} rx={3} fill={[C.royalRed, C.teal, C.mustard, C.navyCloth, C.sage][i % 5]} />)}
            <rect x={960} y={180} width={220} height={170} rx={8} fill={C.woodLight} />
            <rect x={980} y={196} width={90} height={120} fill={C.paper} transform="rotate(-4 1025 256)" />
            <rect x={1000} y={214} width={50} height={40} rx={4} fill={C.screenBlue} opacity={0.5} transform="rotate(-4 1025 256)" />
            <rect x={1090} y={200} width={70} height={60} fill={C.parchment} transform="rotate(5 1125 230)" />
            <circle cx={1025} cy={200} r={7} fill={C.tickerRed} />
            <circle cx={1125} cy={204} r={7} fill={C.teal} />
          </RoomBack>
          <g transform="translate(1450,270)">
            {Array.from({ length: 16 }, (_, i) => <circle key={i} cx={-180 + rand(i, 2) * 360} cy={-170 + rand(i, 3) * 330} r={2 + rand(i, 4) * 2} fill={C.star} opacity={0.5 + 0.4 * Math.sin(f / 20 + i)} />)}
          </g>
        </Layer>
        <Layer depth={0.92} name="floor">
          <RoomFloor id="flf" color={C.wood} dark={C.woodDark} kind="boards" night={0.6} pool={C.windowGlow} poolO={0.22} />
          {/* bunk bed on the left */}
          <g transform="translate(150,820)">
            <rect x={-200} y={-520} width={24} height={520} fill={C.woodDark} />
            <rect x={176} y={-520} width={24} height={520} fill={C.woodDark} />
            <rect x={-200} y={-330} width={400} height={60} rx={10} fill={C.navyCloth} />
            <rect x={-200} y={-70} width={400} height={60} rx={10} fill={C.royalRed} />
            <rect x={-170} y={-360} width={110} height={40} rx={16} fill={C.shirtWhite} />
          </g>
        </Layer>
        <Layer depth={1} name="desk">
          <LightPool id="fl-lp" x={1000} y={760} rx={380} ry={60} color={C.windowGlow} o={0.35} />
          <Character design={SAM_STANFORD} act={sam} f={f} x={980} y={905} scale={1.25} />
          <Table3D x={1300} y={905} w={520} d={90} h={240} color={C.woodDark} top={C.wood}>
            <g transform="translate(-160,-46)"><Papers s={0.7} rot={-5} /></g>
            {/* desk lamp */}
            <g transform="translate(180,-40)">
              <rect x={-40} y={-8} width={80} height={10} rx={5} fill={C.steelDark} />
              <path d="M0,-6 L-30,-140 L40,-180" stroke={C.steelDark} strokeWidth={10} fill="none" strokeLinecap="round" />
              <path d="M20,-200 L90,-160 L60,-130 Z" fill={C.mustard} />
            </g>
          </Table3D>
          <Glow id="fl-lamp" x={1520} y={720} r={260} color={C.windowGlow} opacity={0.35} />
          {/* the phone, lifted up to the camera */}
          <g transform={`translate(${tween(lift, 0, 1, 1120, 1260)},${tween(lift, 0, 1, 840, 520)}) scale(${0.5 + 0.55 * lift})`}>
            <FlipPhone s={1} color={C.steel}>
              <rect x={-46} y={-35} width={92} height={70} fill={C.teal} opacity={0.4} />
              <g transform="scale(0.36)"><LoopIcon /></g>
              {/* the lone user dot */}
              <circle cx={30} cy={22} r={5} fill={C.chartUp} opacity={clamp((f - tAl) / 16)} />
            </FlipPhone>
          </g>
          {/* a tumbleweed rolls past on "nobody" */}
          {weed > 0 && weed < 1 && (
            <g transform={`translate(${tween(weed, 0, 1, -200, 2400)},${880 - Math.abs(Math.sin(weed * 18)) * 30}) rotate(${weed * 900})`}>
              {Array.from({ length: 9 }, (_, i) => <ellipse key={i} rx={44} ry={16} fill="none" stroke={C.sandstoneDark} strokeWidth={4} transform={`rotate(${i * 20})`} />)}
            </g>
          )}
        </Layer>
        <Layer depth={1.4} name="fg">
          <rect x={2050} y={-300} width={260} height={1700} fill={mixHex(C.woodDark, C.nightTop, 0.5)} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S03 fired on a call, back in five days (2-3)
const FZ = [960, 3500];
const firedK = (T: T) =>
  moves([
    at(0, FZ[0], 540, 1.0),
    at(T.find(2, "board") - 20, FZ[0] - 120, 520, 1.12, 60),
    at(T.find(2, "fired") - 10, FZ[0] + 210, 660, 1.5, 40),
    at(T.s(3) - 20, FZ[1] - 600, 520, 1.15, 30),
    at(T.find(3, "walked") - 20, FZ[1], 540, 1.0, 50),
    at(T.find(3, "powerful") - 20, FZ[1] + 100, 480, 1.16, 70),
  ]);
const BOARD = [AX.board1, AX.board2, AX.board3, AX.exec3];
const Fired: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = firedK(T);
  const tBo = T.find(2, "board");
  const tFi = T.find(2, "fired");
  const tFv = T.find(3, "Five");
  const tWa = T.find(3, "walked");
  const tPo = T.find(3, "powerful");
  const off = clamp((f - tFi) / 18);
  const torn = clamp((f - tFv + 10) / 80) * 5;
  const doors = E.inOutCubic(clamp((f - tWa + 40) / 40));
  const w = walker(f, tWa - 10, tWa + 90, FZ[1] + 500, FZ[1] + 120, 1.25);
  const lit = clamp((f - tPo + 20) / 50);
  const member = (seed: number, d: number): Act => ({
    seed,
    expr: [[0, "neutral"], [tBo + d, "angry"]],
    gest: [[0, "rest"], [tFi + d, "fold"]],
    look: [[0, 0.1, 0.1], [tBo, 0.4, 0.2]],
    turn: [[0, 0.1]],
  });
  const samCall: Act = {
    seed: 121,
    expr: [[0, "earnest"], [tFi, "shocked"]],
    gest: [[0, "rest"]],
    look: [[0, 0, 0], [tFi, -0.4, 0.3]],
  };
  const sam: Act = {
    seed: 122,
    expr: [[0, "neutral"], [tWa + 50, "proud"], [tPo, "scheming"]],
    gest: [[0, "rest"], [tPo - 10, "fold"]],
    look: [[0, -0.6, 0], [tPo, -0.2, -0.1]],
    turn: [[0, -0.3]],
  };
  const tiles = [
    [-560, -230], [0, -230], [560, -230],
    [-280, 230], [280, 230],
  ];
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="fd" focus={1}>
        <Layer depth={0.85} name="wall">
          <RoomBack id="fdw" f={f} wall={C.stageDark} night={0.2} panels="glass" lamps={0} x0={-900} x1={5200} />
          {/* a big tear-off pad: five pages fly */}
          <g transform={`translate(${FZ[1] - 600 - (FZ[1] - 960) * 0.15},400) scale(1.1)`}><TearPad torn={torn} color={C.tickerRed} /></g>
          {/* the glass double doors */}
          <g transform={`translate(${FZ[1] + 300 - (FZ[1] - 960) * 0.15},700)`}>
            <rect x={-330} y={-640} width={660} height={640} fill={C.windowGlow} opacity={0.5 + 0.3 * doors} />
            {[-1, 1].map((d) => (
              <g key={d} transform={`translate(${d * 330},0) scale(${1 - doors * 0.82},1)`}>
                <rect x={d < 0 ? 0 : -330} y={-640} width={330} height={640} fill={C.screenBlue} opacity={0.55} />
                <rect x={d < 0 ? 0 : -330} y={-640} width={330} height={640} fill="none" stroke={C.chrome} strokeWidth={14} />
              </g>
            ))}
          </g>
        </Layer>
        <Layer depth={0.92} name="floor">
          <RoomFloor id="fdf" color={C.stageMid} dark={C.stageDark} kind="tiles" night={0.2} x0={-900} x1={5200} />
          <LightPool id="fd-lp" x={FZ[1] + 140} y={900} rx={500} ry={80} color={C.spot} o={0.4 * lit} />
        </Layer>
        <Layer depth={0.9} name="call">
          {/* the video call fills a big wall screen */}
          <g transform={`translate(${FZ[0]},500) scale(0.8)`}>
            <rect x={-900} y={-470} width={1800} height={940} rx={30} fill={C.teeBlack} />
            {tiles.map(([x, y], i) => {
              const isSam = i === 4;
              const d = isSam ? SAM : BOARD[i];
              return (
                <g key={i} transform={`translate(${x},${y})`}>
                  <CallTile w={520} h={420} id={`fd-t${i}`} off={isSam ? off : 0} color={[C.slateBlue, C.steelBlue, C.plum, C.tealDark, C.navyCloth][i]}>
                    <rect x={-260} y={60} width={520} height={160} fill="#000" opacity={0.15} />
                    <Character design={d} act={isSam ? samCall : member(130 + i, i * 6)} f={f} x={0} y={300} scale={1.15} legs={false} shadow={false} />
                  </CallTile>
                </g>
              );
            })}
          </g>
        </Layer>
        <Layer depth={1} name="action">
          <Crowd f={f} x0={FZ[1] - 900} x1={FZ[1] - 250} y={760} rows={2} s={1.0} cheer={lit} seed={4} dark={0.25} />
          <Crowd f={f} x0={FZ[1] + 480} x1={FZ[1] + 1100} y={760} rows={2} s={1.0} cheer={lit} seed={6} dark={0.25} />
          <Character design={SAM} act={sam} f={f} x={w.x} y={905} scale={1.25 + 0.1 * lit} walk={w.walk} facing={-1} />
          <Glow id="fd-sam" x={FZ[1] + 120} y={560} r={420} color={C.spot} opacity={0.4 * lit} />
          {Array.from({ length: 5 }, (_, i) => <Beam key={i} id={`fd-b${i}`} x={FZ[1] - 500 + i * 250} y={-200} w0={30} w1={260} h={1100} color={C.spot} o={0.12 * lit} />)}
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S04 not the scientist; the race (4-5)
const RZ = [960, 3600];
const raceK = (T: T) =>
  moves([
    at(0, RZ[0], 520, 1.1),
    at(T.find(4, "scientist") - 10, RZ[0] - 220, 470, 1.3, 50),
    at(T.find(4, "invented") - 10, RZ[0] + 340, 500, 1.2, 50),
    at(T.s(5) - 20, RZ[1], 470, 1.05, 30),
    at(T.find(5, "center") - 10, RZ[1], 520, 1.25, 50),
    at(T.find(5, "race") - 20, RZ[1], 430, 0.92, 80),
  ]);
const Race: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = raceK(T);
  const tNo = T.find(4, "not");
  const tIn = T.find(4, "invented");
  const tCe = T.find(5, "center");
  const tBi = T.find(5, "biggest");
  const tRa = T.find(5, "race");
  const draw = clamp((f - 10) / 140);
  const go = clamp((f - tBi + 30) / 40);
  const sci: Act = { seed: 141, expr: [[0, "curious"], [tIn, "proud"]], gest: [[0, "point"], [tIn - 10, "explainHi"]], look: [[0, 0.6, -0.4], [tIn, -0.4, 0]], turn: [[0, 0.4]] };
  const sci2: Act = { seed: 142, expr: [[0, "earnest"], [tIn + 10, "happy"]], gest: [[0, "think"], [tIn, "present"]], look: [[0, -0.6, -0.4]], turn: [[0, -0.3]] };
  const samA: Act = { seed: 143, expr: [[0, "happy"], [tNo, "earnest"]], gest: [[0, "fold"], [tNo + 4, "shrug"], [tIn + 30, "fold"]], look: [[0, -0.7, 0], [tNo, 0.1, 0]], turn: [[0, -0.4], [tNo, 0]] };
  const samB: Act = { seed: 144, expr: [[0, "neutral"], [tCe, "scheming"], [tRa, "proud"]], gest: [[0, "rest"], [tCe - 10, "hips"], [tRa, "presentL"]], look: [[0, 0.5, 0], [tRa, -0.6, 0.3]], turn: [[0, 0.1]] };
  const racers = [C.screenGlow, C.tickerRed, C.mustard, C.chartUp, C.plum, C.shirtWhite];
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="rc" focus={1}>
        <Layer depth={0.2} name="sky">
          <rect x={-1400} y={-1200} width={6800} height={3000} fill={C.nightTop} />
          <NightSky id="rc-sky" f={f} />
        </Layer>
        <Layer depth={0.85} name="wall">
          {/* lab with chalkboards: zone A */}
          <RoomBack id="rcw" f={f} wall={C.wallGreen} night={0.1} panels="wainscot" lamps={3} x0={-900} x1={2400}>
            {[[560, 300], [1300, 300]].map(([x, y], b) => (
              <g key={b} transform={`translate(${x},${y})`}>
                <rect x={-330} y={-200} width={660} height={400} rx={10} fill={C.woodDark} />
                <rect x={-310} y={-180} width={620} height={360} fill={C.slate} />
                {/* a neural net drawn in chalk */}
                {[0, 1, 2, 3].map((c) =>
                  Array.from({ length: c % 3 === 0 ? 3 : 4 }, (_, r) => {
                    const cx = -220 + c * 150;
                    const cy = -90 + r * 60 + (c % 3 === 0 ? 30 : 0);
                    const on = clamp(draw * 5 - c - b * 0.5);
                    return (
                      <g key={`${c}-${r}`} opacity={on}>
                        {c < 3 && Array.from({ length: (c + 1) % 3 === 0 ? 3 : 4 }, (_, r2) => (
                          <path key={r2} d={`M${cx},${cy} L${cx + 150},${-90 + r2 * 60 + ((c + 1) % 3 === 0 ? 30 : 0)}`} stroke={C.chalk} strokeWidth={2.5} opacity={0.5} />
                        ))}
                        <circle cx={cx} cy={cy} r={16} fill={C.chalk} />
                      </g>
                    );
                  }),
                )}
              </g>
            ))}
            <LabBench id="rc-lb1" x={560} f={f} w={520} seed={2} />
            <LabBench id="rc-lb2" x={1300} f={f} w={520} seed={5} />
            <Cabinet x={-60} n={4} />
            <FloorPlant x={1830} f={f} seed={3} kind="snake" pot={C.slateBlue} />
            <Bookcase x={2150} seed={4} f={f} color={C.woodDark} />
            <Vent x={930} y={-40} />
          </RoomBack>
          {/* the stadium stands of zone B */}
          <g transform={`translate(${RZ[1] - (RZ[1] - 960) * 0.15},640)`}>
            <path d="M-1300,0 L-1100,-380 L1100,-380 L1300,0 Z" fill={mixHex(C.slateDark, C.nightTop, 0.3)} />
            <Crowd f={f} x0={-1050} x1={1050} y={-330} rows={4} s={0.62} cheer={go} seed={9} dark={0.55} phones={0.2} />
            {[-900, -300, 300, 900].map((x, i) => (
              <g key={i} transform={`translate(${x},-640)`}>
                <rect x={-8} y={0} width={16} height={260} fill={C.steelDark} />
                <rect x={-70} y={-30} width={140} height={40} rx={8} fill={C.chrome} />
                <Glow id={`rc-fl${i}`} x={0} y={-10} r={160} color={C.spot} opacity={0.5} />
              </g>
            ))}
          </g>
        </Layer>
        <Layer depth={0.92} name="floor">
          <RoomFloor id="rcf" color={C.wood} dark={C.woodDark} kind="boards" x1={2400} />
          {/* the oval track */}
          <g transform={`translate(${RZ[1]},850)`}>
            <ellipse rx={1500} ry={260} fill={C.grassDark} />
            <ellipse rx={1400} ry={230} fill="none" stroke={C.royalRed} strokeWidth={80} />
            <ellipse rx={1400} ry={230} fill="none" stroke={C.shirtWhite} strokeWidth={3} strokeDasharray="30 30" opacity={0.6} />
            <ellipse rx={1150} ry={160} fill={C.grass} />
          </g>
        </Layer>
        <Layer depth={1} name="action">
          <Character design={AX.scientist1} act={sci} f={f} x={420} y={905} scale={1.2} />
          <Character design={AX.scientist2} act={sci2} f={f} x={1460} y={905} scale={1.2} facing={-1} />
          <Character design={SAM} act={samA} f={f} x={980} y={905} scale={1.2} />
          {/* glowing racers circling the track */}
          {racers.map((c, i) => {
            const a = f * (0.012 + i * 0.0015) * go + i * 1.05;
            const x = RZ[1] + Math.cos(a) * 1400;
            const y = 850 + Math.sin(a) * 230;
            const s = 0.75 + 0.25 * Math.sin(a);
            return (
              <g key={i} transform={`translate(${x},${y - 60 * s}) scale(${s})`} opacity={clamp((f - T.s(5) + 40) / 20)}>
                <ellipse cx={-Math.sin(a) * 110} cy={10} rx={150} ry={24} fill={c} opacity={0.3 * go} />
                <circle r={74} fill={c} />
                <circle r={110} fill={c} opacity={0.18} />
                <circle cx={-20} cy={-22} r={22} fill="#FFF" opacity={0.6} />
              </g>
            );
          })}
          {/* Sam on a podium in the infield */}
          <g transform={`translate(${RZ[1]},930)`}>
            <rect x={-170} y={-110} width={340} height={110} fill={C.steel} />
            <rect x={-180} y={-122} width={360} height={20} fill={C.chrome} />
          </g>
          <Character design={SAM} act={samB} f={f} x={RZ[1]} y={808} scale={1.1} />
          <Glow id="rc-sp" x={RZ[1]} y={600} r={380} color={C.spot} opacity={0.3 * clamp((f - tCe + 20) / 40)} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S05 title (6)
const ERAS = [SAM_KID, SAM_TEEN, SAM_LOOPT, SAM_YC];
const titleK = (T: T) =>
  moves([
    at(0, 960, 520, 0.95),
    at(T.find(6, "entire") - 10, 960, 560, 1.12, 90),
    at(T.find(6, "Sam") - 6, 960, 540, 1.3, 70),
  ]);
const Title: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = titleK(T);
  const tEn = T.find(6, "entire");
  const tSa = T.find(6, "Sam");
  const sam: Act = { seed: 151, expr: [[0, "neutral"], [tSa - 10, "happy"]], gest: [[0, "rest"], [tSa - 20, "presentL"]], look: [[0, 0, 0.1]], turn: [[0, 0]] };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="ti" focus={1}>
        <Layer depth={0.85} name="wall">
          <RoomBack id="tiw" f={f} wall={C.stageDark} night={0.4} panels="slats" lamps={0} />
          {[-1, 1].map((d) => <Beam key={d} id={`ti-b${d}`} x={960 + d * 520} y={-200} w0={30} w1={340} h={1100} color={C.spot} o={0.16} tilt={-d * 8} />)}
        </Layer>
        <Layer depth={0.92} name="floor">
          <RoomFloor id="tif" color={C.stageMid} dark={C.stageDark} kind="boards" night={0.4} pool={C.spot} poolO={0.3} />
        </Layer>
        <Layer depth={0.96} name="eras">
          {ERAS.map((d, i) => {
            const x = [380, 640, 1280, 1540][i];
            const on = clamp((f - (tEn - 60 + i * 14)) / 24);
            return (
              <g key={d.id} opacity={0.35 + 0.5 * on}>
                <rect x={x - 90} y={830} width={180} height={70} fill={C.slateDark} />
                <rect x={x - 96} y={822} width={192} height={14} fill={C.steel} />
                <Character design={d} act={{ seed: 160 + i, expr: [[0, "neutral"]], gest: [[0, "rest"]], look: [[0, (960 - x) / 900, 0]] }} f={f} x={x} y={828} scale={d.kind === "child" ? 0.95 : 0.8} />
                <Glow id={`ti-e${i}`} x={x} y={700} r={160} color={C.spot} opacity={0.25 * on} />
              </g>
            );
          })}
        </Layer>
        <Layer depth={1} name="action">
          <LightPool id="ti-lp" x={960} y={910} rx={320} ry={50} color={C.spot} o={0.5} />
          <Character design={SAM} act={sam} f={f} x={960} y={905} scale={1.3} />
          <Glow id="ti-g" x={960} y={600} r={420} color={C.spot} opacity={0.3} />
          <Motes f={f} n={40} seed={3} color={C.spot} area={[600, 100, 800, 800]} opacity={0.5} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

export const CH1: EShot[] = [
  { id: "crowd", first: 0, render: (f, T) => <Crowd01 f={f} T={T} /> },
  { id: "flipapp", first: 1, trans: () => ({ type: "whip", dur: 26, dir: 1 }), render: (f, T) => <FlipApp f={f} T={T} /> },
  { id: "fired", first: 2, trans: () => ({ type: "whip", dur: 26, dir: -1 }), render: (f, T) => <Fired f={f} T={T} /> },
  { id: "race", first: 4, trans: () => ({ type: "whip", dur: 26, dir: 1 }), render: (f, T) => <Race f={f} T={T} /> },
  { id: "title", first: 6, trans: () => ({ type: "push", dur: 30, x: 960, y: 540, scaleA: 1.5, scaleB: 0.8 }), render: (f, T) => <Title f={f} T={T} /> },
];

export { say, ChairBack, LoopIcon, shade };
