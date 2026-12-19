// Chapter 3: Y Combinator's first class, Loopt, the carriers, the keynote, the power brokers.
// Sentences 24-42.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Camera, Layer } from "../../components/camera/Camera";
import { Character } from "../../components/character/Character";
import { Act } from "../../components/character/types";
import { Glow, Motes } from "../../components/fx/fx";
import { Cash, CoinStack } from "../../components/props/biz";
import { Gear } from "../../components/props/props";
import { Hills, House, Sky, Street, Tree } from "../../sets/kit";
import { C } from "../../style/tokens";
import { E, clamp, mixHex, rand, shade, spr, tween } from "../../lib/anim";
import { EShot, say, walker } from "./shot";
import { T, at, moves } from "./tl";
import { AX, GRAHAM, SAM, SAM_LOOPT } from "./cast";
import { Beam, ChairBack, Crowd, Haze, LightPool, Palm, Papers, Table3D } from "../jensen/world";
import { RoomBack, RoomFloor } from "../elon/sets";
import { FlashBar, Phone } from "../elon/things";
import { Art, Bookcase, Cabinet, CityFar, CoatStand, Countryside, Dress, Flock, FloorPlant, GroundDetail, Pavement, Radiator, Socket, StreetDress } from "./dress";
import { FlipPhone, LoopIcon, MapScreen, TearPad, Tower, fadeIn, popIn } from "./props";

/** A small open laptop seen from the side-front. Origin = base centre. */
export const Laptop: React.FC<{ s?: number; glow?: number; color?: string }> = ({ s = 1, glow = 1, color = C.chrome }) => (
  <g transform={`scale(${s})`}>
    <path d="M-70,0 L70,0 L80,10 L-80,10 Z" fill={shade(color, -0.2)} />
    <path d="M-62,0 L-56,-90 L56,-90 L62,0 Z" fill={color} />
    <path d="M-54,-8 L-49,-82 L49,-82 L54,-8 Z" fill={C.screenBlue} opacity={0.5 + 0.5 * glow} />
  </g>
);

// ───────────────────────────────────────── S13 the first class (24-25)
const ycK = (T: T) =>
  moves([
    at(0, 960, 470, 0.98),
    at(T.find(24, "incubator") - 30, 1000, 520, 1.35, 90),
    at(T.find(24, "first") - 20, 1060, 560, 1.12, 60),
    at(T.s(25) - 10, 1240, 520, 1.55, 50),
  ]);
const YC: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = ycK(T);
  const tSu = T.find(24, "summer");
  const tIn = T.find(24, "incubator");
  const tFi = T.find(24, "first");
  const t19 = T.find(25, "19");
  const inside = clamp((f - tIn + 10) / 40);
  const seats = [AX.founder1, AX.founder2, AX.founder3, AX.founder4, AX.student3];
  const sam: Act = { seed: 301, expr: [[0, "earnest"], [t19 - 10, "joy"]], gest: [[0, "type"], [t19 - 10, "cheer"]], look: [[0, 0.3, 0.4], [t19 - 10, -0.2, -0.1]], turn: [[0, 0.2], [t19, 0]], hop: [t19] };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="yc" focus={1}>
        <Layer depth={0.05} name="sky">
          <Sky id="yc-sky" mode="day" f={f} sun={[1600, 120]} clouds={4} />
        </Layer>
        <Layer depth={0.85} name="room">
          {/* inside: plain walls, a whiteboard, a fan */}
          <RoomBack id="ycw" f={f} wall={C.wallCream} panels="brick" lamps={3} x0={-900} x1={3000} wins={[{ x: 1400, y: 60, w: 380, h: 340, cols: 2, rows: 2 }]}>
            <rect x={300} y={80} width={560} height={300} rx={10} fill={C.chrome} />
            <rect x={314} y={94} width={532} height={272} fill={C.shirtWhite} />
            {Array.from({ length: 5 }, (_, i) => <rect key={i} x={340 + i * 100} y={150} width={70} height={60} rx={6} fill="none" stroke={[C.teal, C.royalRed, C.mustard, C.plum, C.navyCloth][i]} strokeWidth={5} />)}
            <path d="M340,300 L800,250" stroke={C.chartUp} strokeWidth={8} strokeLinecap="round" />
            <g transform="translate(1100,120)">
              <rect x={-6} y={0} width={12} height={60} fill={C.steelDark} />
              <g transform={`translate(0,70) rotate(${f * 14})`}>
                {[0, 120, 240].map((a) => <ellipse key={a} rx={70} ry={14} fill={C.steel} transform={`rotate(${a}) translate(40,0)`} />)}
              </g>
            </g>
            <Dress theme="startup" f={f} id="yc-d" x0={-900} x1={3000} seed={2} clear={[[270, 890], [1000, 1200], [1370, 1810]]} />
            <Radiator x={1590} />
          </RoomBack>
          {/* outside: the summer street, fading as we go in */}
          <g opacity={1 - inside}>
            <rect x={-1400} y={-600} width={4800} height={2000} fill={C.skyDayTop} opacity={0.0} />
            <House x={960} y={720} w={1300} h={620} f={f} wall={C.brick} roof={C.roofSlate} door={C.teal} chimney={false} />
            <Street y={720} x0={-1400} x1={3400} />
            {[-200, 2100].map((x, i) => <Tree key={i} x={x} y={720} s={1.3} f={f} seed={80 + i} />)}
          </g>
        </Layer>
        <Layer depth={0.92} name="floor">
          <g opacity={inside}><RoomFloor id="ycf" color={C.woodLight} dark={C.wood} kind="boards" /></g>
        </Layer>
        <Layer depth={1} name="action">
          <g opacity={inside}>
            <Table3D x={720} y={905} w={900} d={90} h={210} color={C.steelDark} top={C.steel} legs>
              {[-300, -100, 100, 300].map((x, i) => <g key={i} transform={`translate(${x},-46)`}><Laptop s={0.8} /></g>)}
            </Table3D>
            {seats.map((d, i) => {
              const on = spr(f, tFi - 20 + i * 7);
              const x = [360, 560, 760, 960, 1600][i];
              return on > 0.02 ? (
                <g key={d.id} opacity={Math.min(1, on)}>
                  <Character design={d} act={{ seed: 310 + i, expr: [[0, i % 2 ? "happy" : "curious"]], gest: [[0, "type"]], look: [[0, 0.3, 0.4]], turn: [[0, 0.2]] }} f={f} x={x} y={i < 4 ? 830 : 905} scale={i < 4 ? 1.0 : 1.1} legs={i >= 4} />
                </g>
              ) : null;
            })}
            <Table3D x={720} y={905} w={900} d={10} h={150} color={C.steelDark} top={C.steel} legs={false} />
            <Character design={SAM_LOOPT} act={sam} f={f} x={1240} y={905} scale={1.2} />
          </g>
          <Glow id="yc-sun" x={1700} y={300} r={420} color={C.windowGlow} opacity={0.25 * inside} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S14 the pitch, a yes, the dropout (26-28)
const PZ = [960, 3500];
const pitchK = (T: T) =>
  moves([
    at(0, PZ[0], 520, 1.06),
    at(T.find(26, "map") - 20, PZ[0] + 180, 420, 1.3, 60),
    at(T.s(27) - 6, PZ[0] - 200, 500, 1.15, 40),
    at(T.s(28) - 10, PZ[1], 520, 1.06, 30),
    at(T.find(28, "degree") - 10, PZ[1] + 100, 560, 1.22, 50),
    at(T.find(28, "all") - 10, PZ[1] + 300, 520, 1.08, 50),
  ]);
const Pitch: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = pitchK(T);
  const tPi = T.find(26, "pitched");
  const tFr = T.find(26, "friends");
  const tYe = T.find(27, "yes");
  const tDr = T.find(28, "dropped");
  const tDe = T.find(28, "degree");
  const tAl = T.find(28, "all");
  const check = popIn(f, tYe - 6, 26);
  const w = walker(f, tDr - 10, tAl + 50, PZ[1] - 480, PZ[1] + 420, 1.2);
  const sam: Act = { seed: 321, expr: [[0, "earnest"], [tFr, "joy"], [tYe, "proud"]], gest: [[0, "present"], [tPi, "explainHi"], [tFr, "presentL"], [tYe, "cheer"]], look: [[0, -0.6, 0], [tPi, 0.6, 0], [tFr, -0.6, -0.3], [tYe, 0.5, 0]], turn: [[0, 0.3], [tFr, -0.2], [tYe, 0.3]], talk: [say(T, 26, 0)], gesticulate: [[tPi, tFr]], hop: [tYe + 4] };
  const co = (seed: number): Act => ({ seed, expr: [[0, "happy"], [tYe, "joy"]], gest: [[0, "clasp"], [tYe, "cheer"]], look: [[0, -0.6, -0.2]], turn: [[0, -0.2]], hop: [tYe + 8] });
  const pg: Act = { seed: 324, expr: [[0, "curious"], [tFr, "happy"], [tYe - 10, "proud"]], gest: [[0, "think"], [tYe - 12, "point"]], look: [[0, -0.5, -0.2], [tYe, -0.6, 0]], turn: [[0, -0.3]], talk: [[tYe - 4, tYe + 30]] };
  const samW: Act = { seed: 325, expr: [[0, "earnest"], [tDe, "scheming"], [tAl, "joy"]], gest: [[0, "carry"], [tAl, "cheer"]], look: [[0, 0.6, 0], [tDe, -0.6, 0], [tAl, 0.5, -0.2]], turn: [[0, 0.3]] };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="pi" focus={1}>
        <Layer depth={0.05} name="sky">
          <Sky id="pi-sky" mode="day" f={f} sun={[3600, 150]} x0={-1400} x1={5600} clouds={5} />
        </Layer>
        <Layer depth={0.45} name="campus">
          <g transform={`translate(${PZ[1] - (PZ[1] - 960) * 0.55},700)`}>
            <rect x={-1500} y={-380} width={3000} height={380} fill={C.sandstone} />
            <rect x={-1540} y={-420} width={3080} height={50} fill={C.redTile} />
            {Array.from({ length: 11 }, (_, i) => (
              <path key={i} d={`M${-1350 + i * 270},0 L${-1350 + i * 270},-200 A100,100 0 0 1 ${-1150 + i * 270},-200 L${-1150 + i * 270},0 Z`} fill={C.sandstoneDark} />
            ))}
            {[-900, 900].map((x, i) => <Palm key={i} x={x} y={0} s={1.0} f={f} seed={i + 11} lean={i ? 1 : -1} />)}
          </g>
        </Layer>
        <Layer depth={0.85} name="room">
          <RoomBack id="piw" f={f} wall={C.wallBlue} panels="none" lamps={3} x0={-900} x1={2300}>
            <rect x={300} y={40} width={1320} height={560} rx={14} fill={C.teeBlack} />
            <g transform="translate(960,320)"><MapScreen w={1280} h={520} f={f} pins={clamp((f - tFr + 30) / 40) * 7} id="pi-map" /></g>
            <Bookcase x={-260} seed={21} f={f} />
            <FloorPlant x={160} f={f} seed={21} kind="fiddle" pot={C.cream} />
            <FloorPlant x={1770} f={f} seed={22} kind="snake" pot={C.brick} />
            <Cabinet x={2050} color={C.steel} n={4} />
            <Socket x={400} y={640} />
          </RoomBack>
        </Layer>
        <Layer depth={0.92} name="floor">
          <RoomFloor id="pif" color={C.wood} dark={C.woodDark} kind="boards" x1={2300} />
          <rect x={2300} y={700} width={4000} height={800} fill={C.sandstoneDark} />
          <rect x={2300} y={860} width={4000} height={40} fill={shade(C.sandstoneDark, -0.12)} />
        </Layer>
        <Layer depth={1} name="action">
          <Character design={AX.founder1} act={co(322)} f={f} x={460} y={905} scale={1.15} />
          <Character design={AX.founder3} act={co(323)} f={f} x={640} y={905} scale={1.15} />
          <Character design={SAM_LOOPT} act={sam} f={f} x={880} y={905} scale={1.2} />
          <Character design={GRAHAM} act={pg} f={f} x={1500} y={905} scale={1.2} facing={-1} />
          <g transform={`translate(1220,330) scale(${check})`}>
            <circle r={150} fill={C.chartUp} />
            <path d="M-70,0 L-20,52 L76,-56" stroke={C.shirtWhite} strokeWidth={30} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <Glow id="pi-ck" x={0} y={0} r={300} color={C.chartUp} opacity={0.35} />
          </g>
          {/* the empty diploma frame on an easel */}
          <g transform={`translate(${PZ[1] - 120},905)`}>
            <path d="M-80,0 L-20,-330 M80,0 L20,-330 M0,-330 L0,0" stroke={C.woodDark} strokeWidth={10} />
            <rect x={-130} y={-330} width={260} height={190} rx={6} fill={C.woodDark} />
            <rect x={-112} y={-312} width={224} height={154} fill={C.paperShade} opacity={0.4} />
            <rect x={-90} y={-290} width={180} height={110} fill="none" stroke={C.paperShade} strokeWidth={4} strokeDasharray="14 10" />
          </g>
          <Character design={SAM_LOOPT} act={samW} f={f} x={w.x} y={905} scale={1.2} walk={w.walk} facing={1} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S15 the problem: 2005 (29-32)
const QZ = [960, 3200, 5600];
const probK = (T: T) =>
  moves([
    at(0, QZ[0], 520, 1.06),
    at(T.find(29, "massive") - 10, QZ[0], 470, 0.95, 40),
    at(T.s(30) - 10, QZ[0] + 400, 460, 1.3, 40),
    at(T.s(31) - 20, QZ[1], 500, 1.0, 40),
    at(T.find(31, "away") - 30, QZ[1] + 650, 500, 1.0, 70),
    at(T.s(32) - 20, QZ[2], 520, 1.06, 40),
    at(T.find(32, "flip") - 20, QZ[2] + 300, 560, 1.3, 50),
    at(T.find(32, "tiny") - 10, QZ[2] + 380, 520, 1.6, 50),
  ]);
const Problem: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = probK(T);
  const tMa = T.find(29, "massive");
  const t05 = T.find(30, "2005");
  const tIp = T.find(31, "iPhone");
  const tAw = T.find(31, "away");
  const tNo = T.find(32, "no");
  const tFl = T.find(32, "flip");
  const tTi = T.find(32, "tiny");
  const drop = clamp((f - tMa + 20) / 24);
  const bounce = (t: number) => (t < 0.7 ? (t / 0.7) ** 2 : 1 - 0.12 * Math.sin(((t - 0.7) / 0.3) * Math.PI));
  const by = -900 + 900 * bounce(drop);
  const shake = drop > 0.9 && f < tMa + 30 ? 6 * Math.sin(f * 2.4) : 0;
  const future = fadeIn(f, tIp, 30);
  const sam: Act = { seed: 331, expr: [[0, "curious"], [tMa, "shocked"], [t05, "nervous"]], gest: [[0, "hips"], [tMa, "sides"], [t05, "think"]], look: [[0, 0.5, 0], [tMa, 0.6, -0.4], [t05, 0.7, -0.3]], turn: [[0, 0.3]] };
  const sam2: Act = { seed: 332, expr: [[0, "curious"], [tAw, "sad"]], gest: [[0, "rest"], [tIp, "point"], [tAw + 10, "shrug"]], look: [[0, 0.7, -0.1]], turn: [[0, 0.4]] };
  const sam3: Act = { seed: 333, expr: [[0, "nervous"], [tTi, "tired"]], gest: [[0, "shrug"], [tFl - 10, "show"]], look: [[0, -0.5, 0], [tTi, -0.7, -0.4]], turn: [[0, -0.3]] };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="pb" focus={1}>
        <Layer depth={0.05} name="sky">
          <Sky id="pb-sky" mode="dusk" f={f} sun={[2600, 420]} x0={-1400} x1={6800} clouds={5} />
        </Layer>
        <Layer depth={0.35} name="far">
          <Hills y={640} color={mixHex(C.mtnFarShade, C.duskBottom, 0.4)} seed={13} amp={150} x0={-1400} x1={6800} />
          <Haze id="pb-h" y0={500} y1={720} color={C.duskBottom} o={0.4} />
          <Flock f={f} x0={-1400} x1={6800} y={160} n={6} seed={8} />
        </Layer>
        <Layer depth={0.6} name="fields">
          <rect x={-1400} y={800} width={8600} height={700} fill={mixHex(C.grass, C.duskBottom, 0.35)} />
          <Countryside f={f} y={810} x0={-1400} x1={7200} seed={13} dusk={1} turbines={false} />
        </Layer>
        <Layer depth={1} name="ground">
          <g transform={`translate(0,${shake})`}>
            <rect x={-1000} y={880} width={8000} height={600} fill={C.dirt} />
            <rect x={-1000} y={880} width={8000} height={20} fill={shade(C.dirt, 0.1)} />
            <GroundDetail f={f} x0={-1000} x1={7000} y0={950} y1={1130} seed={14} n={150} night={0.2} />
            {/* the boulder */}
            <g transform={`translate(${QZ[0] + 330},${880 + by})`}>
              <ellipse cy={0} rx={260} ry={30} fill="#000" opacity={0.25 * drop} />
              <path d="M-240,0 Q-280,-200 -120,-330 Q40,-400 180,-300 Q290,-200 250,0 Z" fill={C.stoneDark} />
              <path d="M-160,-260 Q-40,-340 120,-300" stroke={C.stone} strokeWidth={20} fill="none" strokeLinecap="round" opacity={0.6} />
            </g>
            {drop > 0.9 && f < tMa + 50 && Array.from({ length: 8 }, (_, i) => <circle key={i} cx={QZ[0] + 330 + (i - 3.5) * 70 * (1 + (f - tMa) / 20)} cy={870 - Math.abs(Math.sin(i)) * 40} r={30} fill={C.dirt} opacity={1 - (f - tMa) / 50} />)}
            {/* a wall calendar on a post */}
            <g transform={`translate(${QZ[0] + 700},880) scale(${popIn(f, t05 - 10, 24)})`}>
              <rect x={-8} y={-460} width={16} height={460} fill={C.woodDark} />
              <g transform="translate(0,-480) scale(0.9)"><TearPad torn={0} color={C.royalRed} /></g>
            </g>
            {/* a long road to a future phone on a pedestal, two road markers */}
            <path d={`M${QZ[1] - 300},900 L${QZ[1] + 1300},900`} stroke={C.slate} strokeWidth={60} />
            {[0, 1].map((i) => (
              <g key={i} transform={`translate(${QZ[1] + 300 + i * 400},880)`} opacity={fadeIn(f, tAw - 20 + i * 12, 20)}>
                <rect x={-8} y={-150} width={16} height={150} fill={C.shirtWhite} />
                <rect x={-40} y={-190} width={80} height={60} rx={8} fill={C.hazard} />
              </g>
            ))}
            <g transform={`translate(${QZ[1] + 1200},880)`} opacity={0.4 + 0.6 * future}>
              <rect x={-90} y={-160} width={180} height={160} fill={C.steel} />
              <g transform="translate(0,-300)"><Phone s={0.9} glow={future}><rect x={-50} y={-90} width={100} height={180} fill={C.screenGlow} opacity={0.35} /></Phone></g>
              <Glow id="pb-fut" x={0} y={-300} r={260} color={C.screenGlow} opacity={0.4 * future} />
            </g>
            {/* an empty app shelf and a table of chunky flip phones */}
            <g transform={`translate(${QZ[2] - 200},880)`}>
              <rect x={-320} y={-520} width={640} height={520} fill={C.woodDark} />
              {[0, 1, 2].map((i) => <rect key={i} x={-300} y={-500 + i * 170} width={600} height={150} fill={shade(C.woodDark, -0.25)} />)}
              {[0, 1, 2].map((i) => <rect key={`s${i}`} x={-300} y={-360 + i * 170} width={600} height={14} fill={C.wood} />)}
              {fadeIn(f, tNo - 10, 20) > 0 && <path d="M-250,-450 L250,-50 M250,-450 L-250,-50" stroke={C.tickerRed} strokeWidth={18} strokeLinecap="round" opacity={fadeIn(f, tNo - 10, 20) * 0.8} />}
            </g>
            <Table3D x={QZ[2] + 380} y={905} w={520} d={90} h={200} color={C.woodDark} top={C.wood}>
              {[-180, -60, 60, 180].map((x, i) => <g key={i} transform={`translate(${x},-60) scale(${0.45 * popIn(f, tFl - 10 + i * 6, 20)})`}><FlipPhone color={[C.steel, C.royalRed, C.navyCloth, C.chromeDark][i]} /></g>)}
            </Table3D>
          </g>
          <Character design={SAM_LOOPT} act={sam} f={f} x={QZ[0] - 220} y={905} scale={1.2} />
          <Character design={SAM_LOOPT} act={sam2} f={f} x={QZ[1] - 200} y={905} scale={1.2} />
          <Character design={SAM_LOOPT} act={sam3} f={f} x={QZ[2] + 130} y={905} scale={1.2} facing={-1} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S16 the carriers (33-35)
const KZ = [960, 3400];
const carK = (T: T) =>
  moves([
    at(0, KZ[0], 380, 0.9),
    at(T.find(33, "carriers") - 30, KZ[0] + 100, 430, 1.0, 80),
    at(T.s(34) - 20, KZ[1], 520, 1.05, 30),
    at(T.find(34, "sitting") - 10, KZ[1] - 140, 510, 1.13, 50),
    at(T.find(34, "persuading") - 10, KZ[1] - 300, 500, 1.2, 60),
    at(T.find(34, "millions") - 10, KZ[1] + 300, 470, 1.02, 60),
    at(T.s(35) - 10, KZ[1] + 400, 420, 1.4, 50),
  ]);
const Carriers: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = carK(T);
  const tDe = T.find(33, "deals");
  const tCa = T.find(33, "carriers");
  const tSi = T.find(34, "sitting");
  const tPe = T.find(34, "persuading");
  const tMi = T.find(34, "millions");
  const tLo = T.find(35, "Loopt");
  const w = walker(f, 10, tDe + 30, KZ[0] - 600, KZ[0] - 80, 1.0);
  const sig = (f % 90) / 90;
  const icon = popIn(f, tLo - 14, 30);
  const sam: Act = { seed: 341, expr: [[0, "curious"], [tCa, "scheming"]], gest: [[0, "carry"], [tCa, "hips"]], look: [[0, 0.4, -0.8], [tCa, 0.3, -0.9]], turn: [[0, 0.3]] };
  const samB: Act = { seed: 342, expr: [[0, "earnest"], [tPe, "happy"], [tMi, "proud"]], gest: [[0, "explain"], [tPe, "explainHi"], [tMi, "present"]], look: [[0, 0.6, 0]], turn: [[0, 0.3]], talk: [[tSi, T.e(34)]], gesticulate: [[tPe, T.e(34)]] };
  const ex = (seed: number, d: number): Act => ({ seed, expr: [[0, "neutral"], [tSi, "scheming"], [tPe + d, "curious"], [tMi + d, "happy"]], gest: [[0, "fold"], [tPe + d, "think"], [tMi + d, "clasp"]], look: [[0, -0.6, 0]], turn: [[0, -0.3]], lean: [[tPe + d, 0], [tPe + d + 30, 6]] });
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="ca" focus={1}>
        <Layer depth={0.05} name="sky">
          <Sky id="ca-sky" mode="day" f={f} x0={-1400} x1={5200} clouds={6} />
        </Layer>
        <Layer depth={0.22} name="cityfar"><CityFar id="ca-cf" f={f} y={730} x0={-1400} x1={5200} seed={3} color={mixHex(C.steelBlue, C.skyDayBottom, 0.45)} /></Layer>
        <Layer depth={0.4} name="towers">
          {/* two giant carrier headquarters, each crowned with a cell mast */}
          {[[-150, C.teal], [1500, C.mustard]].map(([x, col], i) => (
            <g key={i} transform={`translate(${x},720)`}>
              <Tower w={620} h={1000} color={mixHex(C.steelBlue, col as string, 0.18)} lit={0.55} seed={i + 2} crown={col as string} />
              <g transform="translate(0,-1030)">
                <path d="M-60,0 L0,-360 L60,0 Z M-40,-120 L40,-120 M-30,-220 L30,-220" stroke={C.steelDark} strokeWidth={10} fill="none" />
                {[1, 2, 3].map((r) => <circle key={r} cy={-360} r={(r + sig) * 70} fill="none" stroke={col as string} strokeWidth={8} opacity={0.6 * (1 - (r + sig) / 4)} />)}
              </g>
            </g>
          ))}
        </Layer>
        <Layer depth={0.85} name="board">
          <g transform={`translate(${KZ[1] - (KZ[1] - 960) * 0.15},0)`}>
            <path d="M-1300,-600 L1500,-600 L1500,720 L-1300,720 Z" fill={C.wainscotDark} />
            <rect x={-1300} y={-600} width={2800} height={1320} fill={C.suitNavy} opacity={0.35} />
            {/* the wall of phones lighting up */}
            {Array.from({ length: 36 }, (_, i) => {
              const on = clamp((f - tMi + 20 - (i % 12) * 3 - Math.floor(i / 12) * 6) / 14);
              return (
                <g key={i} transform={`translate(${200 + (i % 12) * 90},${120 + Math.floor(i / 12) * 140})`}>
                  <rect x={-28} y={-50} width={56} height={100} rx={10} fill={C.teeBlack} />
                  <rect x={-22} y={-42} width={44} height={60} rx={4} fill={mixHex(C.slateDark, C.teal, on)} />
                  {on > 0.5 && <circle cx={0} cy={-12} r={12} fill="none" stroke={C.shirtWhite} strokeWidth={4} />}
                </g>
              );
            })}
          </g>
        </Layer>
        <Layer depth={0.92} name="floor">
          <rect x={-1400} y={700} width={3700} height={800} fill={C.stone} />
          <Pavement x0={-1400} x1={2300} y={760} h={60} />
          <StreetDress id="ca-sd" f={f} x0={-1400} x1={2300} y={712} seed={6} s={0.7} lamps />
          <RoomFloor id="caf" color={C.rugRed} dark={shade(C.rugRed, -0.3)} kind="carpet" x0={2300} x1={5200} />
        </Layer>
        <Layer depth={1} name="action">
          <Character design={SAM_LOOPT} act={sam} f={f} x={w.x} y={905} scale={0.9} walk={w.walk} />
          {[KZ[1] - 520, KZ[1] - 280, KZ[1] - 40].map((x, i) => <ChairBack key={i} x={x} y={800} s={1.0} office seat={C.leather} />)}
          <Character design={AX.exec1} act={ex(343, 0)} f={f} x={KZ[1] - 520} y={862} scale={1.2} legs={false} facing={-1} />
          <Character design={AX.exec2} act={ex(344, 8)} f={f} x={KZ[1] - 280} y={862} scale={1.2} legs={false} facing={-1} />
          <Character design={AX.exec3} act={ex(345, 16)} f={f} x={KZ[1] - 40} y={862} scale={1.2} legs={false} facing={-1} />
          <Character design={SAM_LOOPT} act={samB} f={f} x={KZ[1] - 780} y={905} scale={1.2} />
          <Table3D x={KZ[1] - 280} y={910} w={900} d={130} h={260} color={C.woodDeep} top={C.wood}>
            <g transform="translate(-280,-56)"><Papers s={0.7} rot={-4} /></g>
            <g transform="translate(0,-60) scale(0.3)"><FlipPhone color={C.steel} /></g>
            <g transform="translate(260,-56)"><Papers s={0.7} rot={5} /></g>
          </Table3D>
          <g transform={`translate(${KZ[1] + 400},420) scale(${icon})`}>
            <LoopIcon s={1.4} glow={1} />
          </g>
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S17 the dream on paper (36-37)
const dreamK = (T: T) =>
  moves([
    at(0, 960, 560, 1.3),
    at(T.find(36, "dream") - 20, 960, 480, 1.0, 80),
    at(T.find(37, "raised") - 10, 1260, 460, 1.12, 60),
    at(T.find(37, "elite") - 10, 1500, 400, 1.06, 70),
    at(T.find(37, "Sequoia") - 10, 1420, 430, 1.14, 60),
  ]);
const Dream: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = dreamK(T);
  const tPa = T.find(36, "paper");
  const tDr = T.find(36, "dream");
  const tRa = T.find(37, "raised");
  const tEl = T.find(37, "elite");
  const glowD = fadeIn(f, tDr - 10, 40);
  const sam: Act = { seed: 351, expr: [[0, "curious"], [tDr, "joy"], [tRa, "proud"]], gest: [[0, "hold"], [tDr, "cheer"], [tRa + 30, "present"]], look: [[0, 0.2, 0.4], [tDr, 0.5, -0.6], [tRa, 0.6, -0.4]], turn: [[0, 0.2]] };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="dr" focus={1}>
        <Layer depth={0.05} name="sky">
          <Sky id="dr-sky" mode="dusk" f={f} sun={[1500, 300]} x0={-1400} x1={3600} clouds={6} />
          <rect x={-1400} y={-1200} width={5000} height={3000} fill={C.plum} opacity={0.15 * glowD} />
        </Layer>
        <Layer depth={0.35} name="hill">
          {/* the hill of venture firms */}
          <path d="M600,760 Q1500,360 2600,760 Z" fill={mixHex(C.hill, C.duskBottom, 0.3)} />
          {[[1200, 600, C.marble], [1550, 470, C.wallCream], [1900, 560, C.sandstone]].map(([x, y, col], i) => (
            <g key={i} transform={`translate(${x},${y})`}>
              <rect x={-130} y={-140} width={260} height={140} fill={col as string} />
              <path d="M-150,-140 L0,-210 L150,-140 Z" fill={C.roofSlate} />
              {[-80, -26, 26, 80].map((cx) => <rect key={cx} x={cx - 12} y={-130} width={24} height={130} fill={shade(col as string, -0.12)} />)}
              <Glow id={`dr-f${i}`} x={0} y={-80} r={200} color={C.windowGlow} opacity={0.3 * glowD} />
            </g>
          ))}
          <Haze id="dr-h" y0={560} y1={780} color={C.duskBottom} o={0.35} />
        </Layer>
        <Layer depth={1} name="action">
          <rect x={-1000} y={880} width={4000} height={600} fill={mixHex(C.grassDark, C.duskBottom, 0.2)} />
          <GroundDetail f={f} x0={-1000} x1={3000} y0={940} y1={1120} seed={15} n={110} night={0.3} />
          {/* the paper plan he holds becomes a dream cloud */}
          <g transform={`translate(760,${560 - 140 * glowD})`} opacity={fadeIn(f, tPa - 10, 20)}>
            {[-90, 0, 90, -40, 50].map((x, i) => <circle key={i} cx={x} cy={i > 2 ? -60 : 0} r={80} fill={C.shirtWhite} opacity={0.85} />)}
            <g transform="translate(0,-20) scale(0.6)"><LoopIcon /></g>
          </g>
          {/* money floating down from the hill */}
          {Array.from({ length: 10 }, (_, i) => {
            const t0 = tRa - 10 + i * 9;
            const p = clamp((f - t0) / 120);
            return p > 0 ? (
              <g key={i} transform={`translate(${tween(p, 0, 1, 1500 + (i - 5) * 60, 760 + (i - 5) * 30, E.inOutSine)},${tween(p, 0, 1, 400, 860, E.inOutSine) - Math.sin(p * Math.PI) * 120}) rotate(${(rand(i, 2) - 0.5) * 30})`}>
                <Cash w={110} h={52} n={3} />
              </g>
            ) : null;
          })}
          <g transform="translate(1000,905)" opacity={fadeIn(f, tEl, 30)}><CoinStack n={Math.floor(clamp((f - tEl) / 100) * 14)} r={36} /></g>
          <Character design={SAM_LOOPT} act={sam} f={f} x={760} y={905} scale={1.2} />
          <Motes f={f} n={50} seed={5} color={C.windowGlow} area={[400, 100, 1600, 800]} opacity={0.5 * glowD} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S18 the 2008 keynote (38)
const keyK = (T: T) =>
  moves([
    at(0, 960, 470, 0.92),
    at(T.find(38, "stage") - 20, 900, 520, 1.12, 80),
    at(T.find(38, "show") - 20, 1180, 420, 1.3, 70),
  ]);
const Keynote: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = keyK(T);
  const tSt = T.find(38, "stage");
  const tSh = T.find(38, "show");
  const tBr = T.find(38, "brand");
  const ph = popIn(f, tSh - 10, 30);
  const sam: Act = { seed: 361, expr: [[0, "earnest"], [tSh, "joy"], [tBr, "proud"]], gest: [[0, "explain"], [tSh - 10, "presentL"], [tBr + 20, "explainHi"]], look: [[0, 0, 0.2], [tSh, 0.6, -0.3], [tBr + 20, 0, 0.1]], turn: [[0, 0], [tSh, 0.3], [tBr + 20, 0]], talk: [[0, T.e(38) + 20]], gesticulate: [[0, tSh - 20]] };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="kn" focus={1}>
        <Layer depth={0.85} name="stage">
          <RoomBack id="knw" f={f} wall={C.teeBlack} panels="none" lamps={0} />
          <rect x={460} y={-100} width={1400} height={760} rx={20} fill={C.nightTop} />
          <g transform={`translate(1160,280) scale(${ph})`}>
            <Phone s={1.9}>
              <g transform="scale(0.11)"><MapScreen w={1000} h={1800} f={f} pins={6} id="kn-map" /></g>
            </Phone>
          </g>
          <Glow id="kn-scr" x={1160} y={280} r={640} color={C.screenGlow} opacity={0.18 * ph} />
          {[-1, 1].map((d) => <Beam key={d} id={`kn-b${d}`} x={720 + d * 200} y={-300} w0={30} w1={300} h={1100} color={C.spot} o={0.18} tilt={-d * 10} />)}
        </Layer>
        <Layer depth={0.92} name="floor">
          <RoomFloor id="knf" color={C.stageMid} dark={C.stageDark} kind="boards" pool={C.spot} poolO={0.4} />
        </Layer>
        <Layer depth={1} name="action">
          <Character design={SAM_LOOPT} act={sam} f={f} x={700} y={860} scale={1.15} />
          <Glow id="kn-sam" x={700} y={600} r={300} color={C.spot} opacity={0.3} />
        </Layer>
        <Layer depth={1.3} name="audience">
          <Crowd f={f} x0={-600} x1={2600} y={960} rows={2} s={1.6} seed={22} dark={0.75} phones={0.3} cheer={0.3 * fadeIn(f, tSh, 30)} />
          {[[200, 860], [1500, 880], [900, 900]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={30} fill="#FFF" opacity={Math.max(0, Math.sin(f / (7 + i) + i * 2) - 0.85) * 5} />
          ))}
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S19 the room of power brokers (39-42)
const BZ = [960, 3300];
const brokK = (T: T) =>
  moves([
    at(0, BZ[0], 520, 1.0),
    at(T.find(39, "closely") - 20, BZ[0] - 80, 470, 1.5, 50),
    at(T.s(40) - 10, BZ[0] + 300, 520, 1.15, 50),
    at(T.s(41) - 20, BZ[1], 520, 1.0, 30),
    at(T.find(41, "believe") - 20, BZ[1] + 60, 480, 1.18, 60),
    at(T.s(42) - 20, BZ[1] - 520, 500, 1.3, 60),
    at(T.find(42, "today") - 20, BZ[1] - 520, 520, 1.12, 60),
  ]);
const Brokers: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = brokK(T);
  const tCl = T.find(39, "closely");
  const tSo = T.find(40, "software");
  const tUn = T.find(40, "unbeatable");
  const tWa = T.find(41, "walk");
  const tBe = T.find(41, "believe");
  const tEn = T.find(42, "engine");
  const tTo = T.find(42, "today");
  const lens = fadeIn(f, tCl - 10, 20) * (1 - fadeIn(f, T.s(40) - 10, 20));
  const meh = fadeIn(f, tUn - 10, 20);
  const w = walker(f, tWa - 20, tWa + 70, BZ[1] - 1100, BZ[1] - 520, 1.2);
  const belief = fadeIn(f, tBe - 10, 50);
  const eng = fadeIn(f, tEn - 10, 30);
  const now = fadeIn(f, tTo - 6, 24);
  const samA: Act = { seed: 371, expr: [[0, "earnest"], [tSo, "nervous"], [tUn, "sad"]], gest: [[0, "type"], [tUn - 10, "shrug"]], look: [[0, 0.5, 0.4], [tUn, -0.4, 0]], turn: [[0, 0.3]] };
  const samB: Act = { seed: 372, expr: [[0, "earnest"], [tBe, "happy"], [tEn, "proud"]], gest: [[0, "carry"], [tWa + 70, "explain"], [tBe, "explainHi"], [tEn, "hips"]], look: [[0, 0.6, 0], [tEn, -0.2, 0]], turn: [[0, 0.3], [tEn, 0]], talk: [[tWa + 70, tBe + 60]], gesticulate: [[tWa + 70, tBe + 40]] };
  const old = (seed: number, d: number): Act => ({ seed, expr: [[0, "scheming"], [tBe + d, "joy"]], gest: [[0, "fold"], [tBe + d, "clasp"]], look: [[0, -0.6, 0]], turn: [[0, -0.4]], lean: [[tBe + d, 0], [tBe + d + 30, 8]] });
  const brokers = [AX.exec1, AX.exec3, AX.exec2];
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="bk" focus={1}>
        <Layer depth={0.05} name="sky">
          <Sky id="bk-sky" mode="day" f={f} x0={-1800} x1={5200} clouds={4} />
        </Layer>
        <Layer depth={0.4} name="far">
          <Hills y={600} color={mixHex(C.hill, C.skyDayBottom, 0.3)} seed={11} amp={70} x0={-1800} x1={5200} />
        </Layer>
        <Layer depth={0.85} name="wall">
          <RoomBack id="bkw" f={f} wall={C.wallBlue} panels="wainscot" lamps={2} x0={-900} x1={2100} wins={[{ x: 1300, y: 80, w: 420, h: 380, cols: 2, rows: 2 }]}>
            <rect x={380} y={430} width={420} height={16} fill={C.woodDark} />
            {Array.from({ length: 10 }, (_, i) => <rect key={i} x={390 + i * 38} y={430 - 80 - (i % 3) * 14} width={30} height={80 + (i % 3) * 14} rx={3} fill={[C.royalRed, C.teal, C.mustard, C.navyCloth, C.sage][i % 5]} />)}
            <rect x={420} y={120} width={300} height={200} rx={8} fill={C.woodDark} />
            <g transform="translate(570,220) scale(0.7)"><MapScreen w={380} h={240} f={f} pins={3} id="bk-pm" /></g>
            <Dress theme="home" f={f} id="bk-d" x0={-900} x1={2100} seed={7} clear={[[340, 840], [1270, 1750]]} />
            <CoatStand x={150} />
            <FloorPlant x={1040} f={f} seed={31} kind="monstera" pot={C.brick} />
            <Art x={1040} y={170} w={200} h={150} kind="landscape" seed={4} />
            <Radiator x={1510} />
          </RoomBack>
          <g transform={`translate(${BZ[1] - (BZ[1] - 960) * 0.15},0)`}>
            <path d="M-1400,-600 L1600,-600 L1600,720 L-1400,720 Z" fill={C.wainscotDark} />
            {Array.from({ length: 12 }, (_, i) => <rect key={i} x={-1300 + i * 240} y={-500} width={200} height={1100} fill={C.wainscot} opacity={0.4} />)}
            {[-400, 400].map((x, i) => (
              <g key={i} transform={`translate(${x},180)`}>
                <rect x={-150} y={-120} width={300} height={220} fill={C.brassDark} />
                <rect x={-132} y={-102} width={264} height={184} fill={mixHex(C.pine, C.nightTop, 0.3)} />
              </g>
            ))}
          </g>
          {/* the engine (gears) behind him */}
          <g transform={`translate(${BZ[1] - 520 - (BZ[1] - 960) * 0.15},300)`} opacity={eng}>
            <Gear r={170} teeth={14} rot={f * 0.9} color={C.brass} hole={C.brassDark} />
            <g transform="translate(220,-120)"><Gear r={100} teeth={10} rot={-f * 1.5} color={C.brassLight} hole={C.brassDark} /></g>
            <g transform="translate(-200,130)"><Gear r={90} teeth={9} rot={-f * 1.7} color={C.brassDark} hole={C.brass} /></g>
            <Glow id="bk-eng" x={0} y={0} r={360} color={C.windowGlow} opacity={0.35} />
          </g>
        </Layer>
        <Layer depth={0.92} name="floor">
          <RoomFloor id="bkf" color={C.wood} dark={C.woodDark} kind="boards" x1={2100} />
          <RoomFloor id="bkf2" color={C.rugRed} dark={shade(C.rugRed, -0.3)} kind="carpet" x0={2100} x1={5200} />
        </Layer>
        <Layer depth={1} name="action">
          {/* his software: fine, not magic */}
          <Table3D x={BZ[0] + 160} y={905} w={420} d={80} h={210} color={C.woodDark} top={C.wood}>
            <g transform="translate(0,-40)"><Laptop s={1.2} /></g>
          </Table3D>
          <g transform={`translate(${BZ[0] + 160},560)`} opacity={meh}>
            <rect x={-90} y={-50} width={180} height={60} rx={30} fill={C.paperShade} />
            {[0, 1, 2].map((i) => <rect key={i} x={-70 + i * 50} y={-30} width={36} height={20} rx={8} fill={i === 0 ? C.mustard : C.steel} />)}
          </g>
          <Character design={SAM_LOOPT} act={samA} f={f} x={BZ[0] - 160} y={905} scale={1.2} />
          {/* the magnifying lens on "look closely" */}
          <g transform={`translate(${BZ[0] - 160},640)`} opacity={lens}>
            <circle r={260} fill="none" stroke={C.brassDark} strokeWidth={26} />
            <circle r={250} fill={C.shirtWhite} opacity={0.08} />
            <rect x={170} y={170} width={46} height={200} rx={20} fill={C.woodDark} transform="rotate(-45 190 190)" />
          </g>
          {/* leather chairs of older, richer men */}
          {brokers.map((d, i) => {
            const x = BZ[1] + 60 + i * 300;
            return (
              <g key={d.id}>
                <ChairBack x={x} y={800} s={1.05} office seat={C.leather} />
                <Character design={d} act={old(380 + i, i * 8)} f={f} x={x} y={862} scale={1.2} legs={false} facing={-1} />
                {/* threads of belief from Sam's hands to each listener */}
                {belief > 0 && <path d={`M${BZ[1] - 420},620 Q${(BZ[1] - 420 + x) / 2},${420 - i * 40} ${x},${600}`} stroke={C.windowGlow} strokeWidth={5} fill="none" strokeDasharray="1200" strokeDashoffset={1200 * (1 - belief)} opacity={0.8} />}
                <Glow id={`bk-h${i}`} x={x} y={600} r={120} color={C.windowGlow} opacity={0.4 * belief} />
              </g>
            );
          })}
          <Table3D x={BZ[1] + 360} y={915} w={1000} d={120} h={170} color={C.woodDeep} top={C.wood}>
            <g transform="translate(-300,-50)"><Papers s={0.6} rot={-5} /></g>
            <g transform="translate(250,-50)"><Papers s={0.6} rot={4} /></g>
          </Table3D>
          {/* the same skill, still running today: the young Sam becomes Sam now */}
          <g opacity={1 - now}><Character design={SAM_LOOPT} act={samB} f={f} x={w.x} y={905} scale={1.2} walk={w.walk} /></g>
          <g opacity={now}><Character design={SAM} act={samB} f={f} x={w.x} y={905} scale={1.2} /></g>
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

export const CH3: EShot[] = [
  { id: "yc", first: 24, trans: () => ({ type: "whip", dur: 26, dir: 1 }), render: (f, T) => <YC f={f} T={T} /> },
  { id: "pitch", first: 26, trans: () => ({ type: "whip", dur: 26, dir: -1 }), render: (f, T) => <Pitch f={f} T={T} /> },
  { id: "problem", first: 29, trans: () => ({ type: "whip", dur: 26, dir: 1 }), render: (f, T) => <Problem f={f} T={T} /> },
  { id: "carriers", first: 33, trans: () => ({ type: "whip", dur: 26, dir: -1 }), render: (f, T) => <Carriers f={f} T={T} /> },
  { id: "dream", first: 36, trans: () => ({ type: "push", dur: 30, x: 1360, y: 420, scaleA: 1.6, scaleB: 0.8 }), render: (f, T) => <Dream f={f} T={T} /> },
  { id: "keynote", first: 38, trans: () => ({ type: "whip", dur: 26, dir: 1 }), render: (f, T) => <Keynote f={f} T={T} /> },
  { id: "brokers", first: 39, trans: () => ({ type: "whip", dur: 26, dir: -1 }), render: (f, T) => <Brokers f={f} T={T} /> },
];

export { LightPool, Haze, Street };
