// Chapter 5: the keys to Y Combinator, the startup factory, Continuity and Research, Reddit, the network. Sentences 60-72.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Camera, Layer } from "../../components/camera/Camera";
import { Character } from "../../components/character/Character";
import { Act } from "../../components/character/types";
import { Glow, Motes } from "../../components/fx/fx";
import { Coin, CoinStack } from "../../components/props/biz";
import { Gear } from "../../components/props/props";
import { Hills, Smoke, Sky } from "../../sets/kit";
import { C } from "../../style/tokens";
import { E, clamp, mixHex, rand, shade, spr, tween } from "../../lib/anim";
import { EShot, walker } from "./shot";
import { T, at, moves } from "./tl";
import { AX, GRAHAM, SAM_YC } from "./cast";
import { ChairBack, Hourglass, LightPool, Table3D } from "../jensen/world";
import { NightSky, RoomBack, RoomFloor } from "../elon/sets";
import { ChatBubble, ShareStack } from "../elon/things";
import { Tower, TearPad, fadeIn, popIn } from "./props";
import { CityFar, Countryside, Dress, GroundDetail, Pavement } from "./dress";
import { Laptop } from "./ch3";

/** A big brass key. Origin = centre of the bow. */
const Key: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <circle r={46} fill={C.brass} />
    <circle r={20} fill={shade(C.brass, 0.35)} />
    <rect x={40} y={-12} width={170} height={24} rx={8} fill={C.brass} />
    <rect x={160} y={8} width={18} height={40} rx={4} fill={C.brass} />
    <rect x={190} y={8} width={18} height={30} rx={4} fill={C.brass} />
    <path d="M-30,-28 A40,40 0 0 1 20,-38" stroke={C.mustard} strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.7} />
  </g>
);

/** A small toy rocket: a young startup coming off the line. Origin = base. */
const MiniRocket: React.FC<{ s?: number; color?: string }> = ({ s = 1, color = C.teal }) => (
  <g transform={`scale(${s})`}>
    <path d="M-22,0 L-34,14 L-20,10 Z M22,0 L34,14 L20,10 Z" fill={shade(color, 0.25)} />
    <path d="M-22,4 Q-24,-60 0,-90 Q24,-60 22,4 Z" fill={C.shirtWhite} />
    <path d="M0,-90 Q14,-76 18,-60 L-18,-60 Q-14,-76 0,-90 Z" fill={color} />
    <circle cy={-34} r={10} fill={C.screenBlue} />
    <rect x={-22} y={-6} width={44} height={10} fill={color} />
  </g>
);

/** A crate for a hard-science or energy startup. kind 0 = atom, 1 = bolt. Origin = base. */
const Crate: React.FC<{ s?: number; kind: number }> = ({ s = 1, kind }) => (
  <g transform={`scale(${s})`}>
    <rect x={-44} y={-80} width={88} height={80} rx={6} fill={C.wood} />
    <rect x={-44} y={-80} width={88} height={12} rx={4} fill={shade(C.wood, -0.1)} />
    <circle cy={-38} r={26} fill={kind ? C.mustard : C.screenBlue} opacity={0.9} />
    {kind ? (
      <path d="M4,-58 L-10,-36 L0,-36 L-6,-18 L10,-42 L0,-42 Z" fill={C.shirtWhite} />
    ) : (
      <g transform="translate(0,-38)">
        {[0, 60, 120].map((a) => <ellipse key={a} rx={18} ry={7} fill="none" stroke={C.shirtWhite} strokeWidth={3} transform={`rotate(${a})`} />)}
        <circle r={4} fill={C.shirtWhite} />
      </g>
    )}
  </g>
);

// ───────────────────────────────────────── S29 the keys (60-62)
const keysK = (T: T) =>
  moves([
    at(0, 760, 580, 1.3),
    at(T.find(60, "partner") - 20, 820, 560, 1.42, 60),
    at(T.s(61) - 10, 1080, 540, 1.2, 60),
    at(T.find(61, "keys") - 20, 1020, 560, 1.3, 50),
    at(T.s(62) - 10, 1180, 520, 1.6, 70),
  ]);
const Keys: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = keysK(T);
  const tPa = T.find(60, "partner");
  const t11 = T.find(60, "2011");
  const tSt = T.find(61, "stepped");
  const tHa = T.find(61, "handed");
  const tKe = T.find(61, "keys");
  const t28 = T.find(62, "28");
  // Graham steps down from the dais, Sam steps up
  const gw = walker(f, tSt - 10, tSt + 60, 1260, 1600, 1.2);
  const gy = tween(clamp((f - tSt - 10) / 30), 0, 1, 850, 905, E.inOutCubic);
  const sw = walker(f, tKe + 30, tKe + 110, 620, 1260, 1.2);
  const sy = tween(clamp((f - tKe - 80) / 30), 0, 1, 905, 850, E.inOutCubic);
  const key = E.inOutCubic(clamp((f - tHa) / 40));
  const half = clamp((f - tPa + 10) / 40);
  const sam: Act = { seed: 501, expr: [[0, "earnest"], [tPa, "happy"], [tHa, "shocked"], [tKe + 10, "joy"], [t28 - 20, "proud"]], gest: [[0, "type"], [tPa, "explain"], [tHa, "rest"], [tKe + 20, "hold"], [t28 - 20, "hips"]], look: [[0, 0.3, 0.4], [tPa, -0.3, 0], [tSt, 0.6, -0.2], [t28 - 20, -0.2, -0.1]], turn: [[0, 0.2], [tSt, 0.3], [t28 - 20, 0]], hop: [tKe + 14] };
  const pg: Act = { seed: 502, expr: [[0, "proud"], [tSt, "happy"]], gest: [[0, "hips"], [tSt - 10, "rest"], [tHa - 10, "present"], [tKe + 30, "wave"], [tKe + 90, "fold"]], look: [[0, -0.5, 0]], turn: [[0, -0.3]] };
  const fd = (seed: number): Act => ({ seed, expr: [[0, "curious"], [tKe + 10, "joy"]], gest: [[0, "type"], [tKe + 10, "cheer"], [tKe + 70, "type"]], look: [[0, 0.3, 0.4], [tSt, 0.6, -0.2]], turn: [[0, 0.2]] });
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="ky" focus={1}>
        <Layer depth={0.85} name="room">
          <RoomBack id="kyw" f={f} wall={C.wallCream} panels="brick" lamps={3} x0={-900} x1={3000}>
            <g transform="translate(1560,220)">
              <rect x={-150} y={-170} width={300} height={340} rx={8} fill={C.frameDark} />
              <rect x={-134} y={-154} width={268} height={308} fill={C.skyDayTop} />
              <path d="M-134,154 Q0,40 134,154 Z" fill={C.hill} />
              <g transform="translate(0,90) scale(1.3)"><MiniRocket color={C.royalRed} /></g>
            </g>
            <rect x={240} y={80} width={560} height={300} rx={10} fill={C.chrome} />
            <rect x={254} y={94} width={532} height={272} fill={C.shirtWhite} />
            {Array.from({ length: 5 }, (_, i) => <rect key={i} x={280 + i * 100} y={150} width={70} height={60} rx={6} fill="none" stroke={[C.teal, C.royalRed, C.mustard, C.plum, C.navyCloth][i]} strokeWidth={5} />)}
            <path d="M280,320 L740,260" stroke={C.chartUp} strokeWidth={8} strokeLinecap="round" />
            {/* a wall clock: half the face shaded = part-time */}
            <g transform="translate(1040,200)">
              <circle r={84} fill={C.frameDark} />
              <circle r={72} fill={C.paper} />
              <path d={`M0,0 L0,-72 A72,72 0 ${half > 0.5 ? 1 : 0} 1 ${72 * Math.sin(half * Math.PI)},${-72 * Math.cos(half * Math.PI)} Z`} fill={C.teal} opacity={0.45} />
              <rect x={-3} y={-56} width={6} height={56} rx={3} fill={C.inkSoft} transform={`rotate(${f * 0.8})`} />
              <rect x={-4} y={-38} width={8} height={38} rx={3} fill={C.ink} transform={`rotate(${f * 0.07})`} />
            </g>
            <Dress theme="startup" f={f} id="ky-d" x0={-900} x1={3000} seed={9} clear={[[220, 820], [940, 1140], [1390, 1730]]} />
          </RoomBack>
        </Layer>
        <Layer depth={0.92} name="floor"><RoomFloor id="kyf" color={C.woodLight} dark={C.wood} kind="boards" /></Layer>
        <Layer depth={1} name="action">
          {/* the president's dais */}
          <g transform="translate(1260,905)">
            <ellipse cx={0} cy={6} rx={260} ry={22} fill="#000" opacity={0.2} />
            <rect x={-230} y={-56} width={460} height={56} rx={8} fill={C.royalRed} />
            <rect x={-230} y={-56} width={460} height={12} rx={6} fill={shade(C.royalRed, -0.15)} />
            <LightPool id="ky-lp" x={0} y={-50} rx={240} ry={30} color={C.windowGlow} o={0.35} />
          </g>
          <Table3D x={360} y={905} w={600} d={90} h={200} color={C.steelDark} top={C.steel} legs>
            {[-170, 30].map((x, i) => <g key={i} transform={`translate(${x},-46)`}><Laptop s={0.8} /></g>)}
          </Table3D>
          <Character design={AX.founder1} act={fd(503)} f={f} x={180} y={905} scale={1.15} />
          <Character design={AX.founder3} act={fd(504)} f={f} x={360} y={905} scale={1.15} />
          <Character design={GRAHAM} act={pg} f={f} x={gw.x} y={gy} scale={1.2} facing={-1} walk={gw.walk} />
          <Character design={SAM_YC} act={sam} f={f} x={sw.x} y={sy} scale={1.2} walk={sw.walk} />
          {/* the key travels from Graham's hand to Sam */}
          {f > tHa - 10 && (
            <g transform={`translate(${tween(key, 0, 1, gw.x - 90, sw.x + 70)},${tween(key, 0, 1, 640, 660) - 140 * Math.sin(key * Math.PI)}) rotate(${-20 + 380 * key})`} opacity={fadeIn(f, tHa - 10, 10)}>
              <Glow id="ky-k" x={0} y={0} r={120} color={C.windowGlow} opacity={0.5} />
              <Key s={0.7} />
            </g>
          )}
          <g opacity={fadeIn(f, t11 - 20, 30) * (1 - fadeIn(f, tSt, 20))}>
            <g transform="translate(430,460)"><ChatBubble w={150} h={90} f={f} dots /></g>
          </g>
          <Motes f={f} seed={5} n={14} color={C.windowGlow} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S30 the factory that builds startups (63-66)
const facK = (T: T) =>
  moves([
    at(0, 1440, 640, 1.5),
    at(T.find(63, "missed") - 10, 1400, 600, 1.42, 50),
    at(T.find(64, "biggest") - 20, 1460, 620, 1.36, 70),
    at(T.find(65, "factory") - 30, 1000, 470, 0.94, 90),
    at(T.find(66, "rapidly") - 10, 1200, 500, 1.05, 80),
    at(T.find(66, "hard") - 20, 1460, 520, 1.2, 70),
  ]);
const Factory: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = facK(T);
  const tSa = T.find(63, "saw");
  const tMi = T.find(63, "missed");
  const tPr = T.find(64, "prize");
  const tFa = T.find(65, "factory");
  const tEx = T.find(66, "expanded");
  const tHa = T.find(66, "hard");
  const on = fadeIn(f, tFa - 30, 40);
  // belt travel with a smooth speed-up (integrated, so nothing jumps)
  const r0 = tEx;
  const ramp = f < r0 ? 0 : f < r0 + 120 ? ((f - r0) * (f - r0)) / 240 : 60 + (f - r0 - 120);
  const travel = on * (f * 2.4) + 4.2 * ramp;
  const dim = fadeIn(f, tPr - 20, 40);
  const sam: Act = { seed: 511, expr: [[0, "curious"], [tMi - 10, "scheming"], [tFa, "proud"], [tEx, "joy"]], gest: [[0, "think"], [tFa - 10, "presentL"], [tEx, "hips"], [tHa, "point"]], look: [[0, 0.6, 0], [tFa - 20, -0.6, -0.3], [tHa, 0.6, 0]], turn: [[0, 0.3], [tFa - 20, -0.3], [tHa, 0.3]] };
  const fd = (seed: number, d: number): Act => ({ seed, expr: [[0, "joy"], [tPr, "happy"], [tFa + d, "shocked"]], gest: [[0, "cheer"], [tPr, "clasp"], [tFa + d, "sides"]], look: [[0, d % 2 ? -0.4 : 0.4, -0.3], [tFa + d, -0.6, -0.5]], turn: [[0, d % 2 ? -0.3 : 0.3]] });
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="fa" focus={1}>
        <Layer depth={0.05} name="sky">
          <Sky id="fa-sky" mode="day" f={f} x0={-1800} x1={5200} clouds={4} />
        </Layer>
        <Layer depth={0.4} name="far">
          <Hills y={600} color={mixHex(C.hill, C.skyDayBottom, 0.3)} seed={87} amp={70} x0={-1800} x1={5200} />
        </Layer>
        <Layer depth={0.85} name="wall">
          <RoomBack id="faw" f={f} wall={C.slateBlue} panels="slats" lamps={5} x0={-1200} x1={3400} wins={[{ x: -500, y: 40, w: 600, h: 320, cols: 4, rows: 2 }, { x: 2200, y: 40, w: 600, h: 320, cols: 4, rows: 2 }]} />
        </Layer>
        <Layer depth={0.92} name="floor"><RoomFloor id="faf" color={C.stageMid} dark={C.stageDark} kind="tiles" x0={-1200} x1={3400} /></Layer>
        <Layer depth={0.96} name="machine">
          {/* the machine */}
          <g transform="translate(460,860)">
            <Smoke x={-160} y={-700} f={f} s={1.2} />
            <Smoke x={60} y={-740} f={f + 40} s={1} />
            {[-160, 60].map((x, i) => <rect key={i} x={x - 30} y={-720 + i * -20} width={60} height={200} rx={8} fill={C.steelDark} />)}
            <rect x={-330} y={-560} width={660} height={560} rx={40} fill={C.robotOrange} />
            <rect x={-330} y={-560} width={660} height={60} rx={30} fill={shade(C.robotOrange, -0.12)} />
            <rect x={-300} y={-90} width={600} height={90} rx={12} fill={shade(C.robotOrange, 0.2)} />
            {[[-180, -360, 100, 1], [-30, -260, 64, -1], [140, -330, 104, 1], [200, -170, 56, -1]].map(([x, y, r, d], i) => (
              <g key={i} transform={`translate(${x},${y})`}><Gear r={r} teeth={10} rot={d * (f * 1.6 + 1.6 * ramp) * (0.4 + on)} color={i % 2 ? C.brass : C.chrome} hole={shade(C.robotOrange, 0.3)} /></g>
            ))}
            {/* output chute */}
            <rect x={300} y={-440} width={140} height={110} rx={10} fill={C.steelDark} />
            <Glow id="fa-ch" x={370} y={-385} r={140} color={C.windowGlow} opacity={0.4 * on} />
            {Array.from({ length: 5 }, (_, i) => <circle key={i} cx={-240 + i * 120} cy={-500} r={14} fill={i % 2 ? C.chartUp : C.windowGlow} opacity={0.4 + 0.6 * on * (0.5 + 0.5 * Math.sin(f / 8 + i))} />)}
          </g>
          {/* the conveyor */}
          <g transform="translate(0,440)">
            <rect x={880} y={0} width={1800} height={34} rx={16} fill={C.teeBlack} />
            {Array.from({ length: 30 }, (_, i) => <circle key={i} cx={900 + i * 60} cy={17} r={10} fill={C.steel} transform={`rotate(${travel * 4} ${900 + i * 60} 17)`} />)}
            {Array.from({ length: 8 }, (_, i) => <rect key={i} x={980 + i * 220} y={34} width={22} height={386} fill={C.steelDark} />)}
            {Array.from({ length: 16 }, (_, i) => {
              const x = 880 + ((travel + i * 120) % 1920);
              const hard = f > tHa - 30 && i % 3 === 0;
              const col = [C.teal, C.royalRed, C.mustard, C.plum, C.chartUp][i % 5];
              return x < 2680 ? (
                <g key={i} transform={`translate(${x},0)`} opacity={on * clamp((x - 880) / 60)}>
                  {hard ? <Crate s={0.9} kind={(i / 3) % 2 ? 1 : 0} /> : <MiniRocket s={0.9} color={col} />}
                </g>
              ) : null;
            })}
          </g>
        </Layer>
        <Layer depth={1} name="action">
          {/* the single prize on its pedestal */}
          <g transform="translate(1500,905)">
            <rect x={-80} y={-230} width={160} height={230} rx={10} fill={C.chrome} />
            <rect x={-96} y={-246} width={192} height={24} rx={8} fill={C.steel} />
            <Glow id="fa-pz" x={0} y={-340} r={200} color={C.windowGlow} opacity={0.55 * (1 - 0.7 * dim)} />
            <g transform={`translate(0,-246) scale(${1.6 - 0.2 * dim})`}><MiniRocket color={C.mustard} /></g>
          </g>
          <Character design={AX.founder2} act={fd(512, 0)} f={f} x={1280} y={905} scale={1.15} />
          <Character design={AX.founder4} act={fd(513, 7)} f={f} x={1720} y={905} scale={1.15} facing={-1} />
          <Character design={AX.student1} act={fd(514, 13)} f={f} x={1880} y={905} scale={1.1} facing={-1} />
          <Character design={SAM_YC} act={sam} f={f} x={1040} y={905} scale={1.2} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S31 Continuity and Research (67-68)
const CZ = [960, 3500];
const contK = (T: T) =>
  moves([
    at(0, CZ[0] - 20, 560, 1.12),
    at(T.find(67, "growth") - 20, CZ[0] + 60, 500, 1.0, 70),
    at(T.find(67, "alumni") - 20, CZ[0] + 160, 440, 0.98, 60),
    at(T.s(68) - 10, CZ[1], 480, 1.0, 34),
    at(T.find(68, "long-term") - 20, CZ[1] + 80, 460, 1.18, 70),
    at(T.find(68, "startup") - 15, CZ[1] + 20, 490, 1.06, 60),
  ]);
const Continuity: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = contK(T);
  const tLa = T.find(67, "launched");
  const tGr = T.find(67, "growth");
  const tAl = T.find(67, "alumni");
  const tRe = T.find(68, "research");
  const tLo = T.find(68, "long-term");
  const fill = clamp((f - tLa + 10) / 60);
  const flow = fadeIn(f, tGr - 10, 30);
  const grow = E.inOutCubic(clamp((f - tAl + 20) / 120));
  const dome = E.inOutCubic(clamp((f - tRe + 20) / 50));
  const sam: Act = { seed: 521, expr: [[0, "earnest"], [tGr, "proud"], [tAl, "joy"]], gest: [[0, "hold"], [tGr, "presentL"], [tAl, "hips"]], look: [[0, 0.5, -0.3], [tAl, 0.6, -0.6]], turn: [[0, 0.3]] };
  const samB: Act = { seed: 522, expr: [[0, "curious"], [tLo, "happy"]], gest: [[0, "rest"], [tRe, "present"], [tLo, "think"]], look: [[0, 0.6, -0.5]], turn: [[0, 0.3]] };
  const sci = (seed: number): Act => ({ seed, expr: [[0, "curious"], [tLo, "happy"]], gest: [[0, "think"], [tLo, "explain"]], look: [[0, -0.2, -0.7]], turn: [[0, -0.2]] });
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="co" focus={1}>
        <Layer depth={0.05} name="sky">
          <NightSky id="co-sky" f={f} band={0.5} />
        </Layer>
        <Layer depth={0.3} name="far">
          <Hills y={760} color={mixHex(C.mtnFarShade, C.nightTop, 0.4)} seed={41} amp={120} x0={-1400} x1={6000} />
        </Layer>
        <Layer depth={0.6} name="fields">
          <rect x={-1400} y={820} width={8000} height={700} fill={mixHex(C.grass, C.nightTop, 0.55)} />
          <Countryside f={f} y={830} x0={-1400} x1={6600} seed={41} night={1} />
        </Layer>
        <Layer depth={1} name="ground">
          <rect x={-1000} y={880} width={7000} height={600} fill={mixHex(C.grass, C.nightTop, 0.45)} />
          <GroundDetail f={f} x0={-1000} x1={6000} y0={950} y1={1140} seed={42} n={140} night={0.8} />
          {/* zone A: the growth tank feeding grown-up alumni */}
          <g transform={`translate(${CZ[0] - 340},905)`}>
            <ellipse cx={0} cy={4} rx={200} ry={18} fill="#000" opacity={0.3} />
            <rect x={-170} y={-520} width={340} height={520} rx={60} fill={C.chrome} opacity={0.35} />
            <rect x={-150} y={-20 - 470 * fill} width={300} height={470 * fill} rx={40} fill={C.brass} opacity={0.9} />
            {Array.from({ length: 10 }, (_, i) => <g key={i} transform={`translate(${-100 + (i % 4) * 66},${-60 - Math.floor(i / 4) * 120 - (f * 0.6 + i * 30) % 60})`} opacity={fill}><Coin r={20} spin={f * 0.1 + i} /></g>)}
            <rect x={-170} y={-520} width={340} height={520} rx={60} fill="none" stroke={C.steel} strokeWidth={16} />
            <rect x={-60} y={-560} width={120} height={50} rx={10} fill={C.steelDark} />
            <Glow id="co-t" x={0} y={-260} r={300} color={C.windowGlow} opacity={0.35 * fill} />
          </g>
          {[0, 1, 2].map((i) => {
            const bx = CZ[0] + 220 + i * 300;
            const h = 200 + (220 + i * 90) * grow;
            const px = CZ[0] - 170;
            return (
              <g key={i}>
                {/* pipe */}
                <path d={`M${px},${840 - i * 20} L${bx - 60},${840 - i * 20}`} stroke={C.steelDark} strokeWidth={22} strokeLinecap="round" />
                {Array.from({ length: 4 }, (_, j) => {
                  const p = ((f * 0.012 + j / 4 + i * 0.1) % 1);
                  return <circle key={j} cx={tween(p, 0, 1, px, bx - 60)} cy={840 - i * 20} r={8} fill={C.windowGlow} opacity={flow} />;
                })}
                <g transform={`translate(${bx},880)`}>
                  <Tower w={220} h={h} color={[C.teal, C.plum, C.royalRed][i]} lit={0.5 + 0.4 * grow} seed={i + 4} night={0.3} />
                </g>
              </g>
            );
          })}
          <Character design={SAM_YC} act={sam} f={f} x={CZ[0] - 640} y={905} scale={1.2} />
          {/* zone B: the research observatory, with a long hourglass */}
          <g transform={`translate(${CZ[1] + 260},905)`}>
            <rect x={-260} y={-420} width={520} height={420} fill={C.sandstone} />
            {Array.from({ length: 3 }, (_, i) => <rect key={i} x={-200 + i * 150} y={-340} width={90} height={140} rx={45} fill={C.windowGlow} opacity={0.7} />)}
            <path d="M-280,-420 A280,260 0 0 1 280,-420 Z" fill={C.chrome} />
            <path d={`M${-40 + 0 * dome},-420 L${-40 - 60 * dome},${-640} L${40 + 60 * dome},${-640} L40,-420 Z`} fill={C.nightTop} opacity={dome} />
            <g transform={`translate(0,-560) rotate(${-40 + 10 * Math.sin(f / 60)})`} opacity={dome}>
              <rect x={-30} y={-180 * dome} width={60} height={200 * dome} rx={18} fill={C.steel} />
              <circle cy={-180 * dome} r={34} fill={C.steelDark} />
            </g>
            <rect x={-40} y={-140} width={80} height={140} rx={40} fill={C.woodDark} />
          </g>
          <g transform={`translate(${CZ[1] - 600},905)`} opacity={fadeIn(f, tLo - 20, 30)}>
            <g transform="translate(0,-150)"><Hourglass s={1.1} fill={1 - clamp((f - tLo) / 400)} f={f} /></g>
          </g>
          <Character design={AX.scientist1} act={sci(523)} f={f} x={CZ[1] - 120} y={905} scale={1.15} />
          <Character design={AX.scientist2} act={sci(524)} f={f} x={CZ[1] + 640} y={905} scale={1.15} facing={-1} />
          <Character design={SAM_YC} act={samB} f={f} x={CZ[1] - 380} y={905} scale={1.2} />
          <Motes f={f} seed={7} n={18} color={C.windowGlow} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S32 eight days at the forum (69-70)
const redK = (T: T) =>
  moves([
    at(0, 960, 540, 1.1),
    at(T.find(69, "interim") - 20, 1000, 560, 1.3, 60),
    at(T.find(69, "eight") - 20, 1180, 480, 1.4, 50),
    at(T.find(69, "shakeup") - 20, 960, 520, 1.12, 60),
    at(T.s(70) - 10, 780, 540, 1.25, 60),
    at(T.find(70, "largest") - 20, 700, 520, 1.38, 70),
  ]);
const Reddit: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = redK(T);
  const tIn = T.find(69, "interim");
  const tEi = T.find(69, "eight");
  const tLe = T.find(69, "leadership");
  const tSh = T.find(69, "shakeup");
  const tIv = T.find(70, "invested");
  const tMu = T.find(70, "multiple");
  const tLa = T.find(70, "largest");
  const torn = clamp((f - tEi + 10) / 110) * 8;
  const shake = fadeIn(f, tLe - 10, 10) * (1 - fadeIn(f, tSh + 50, 30));
  const jig = (i: number) => shake * 10 * Math.sin(f / 2.2 + i * 1.7);
  const leave = walker(f, tSh + 20, tSh + 100, 1160, 640, 1.2);
  const stacks = [tIv, tMu, tLa - 20].map((t) => spr(f, t));
  const sam: Act = { seed: 531, expr: [[0, "earnest"], [tIn, "proud"], [tEi + 40, "tired"], [tSh, "neutral"], [tIv, "scheming"], [tLa, "proud"]], gest: [[0, "rest"], [tIn, "clasp"], [tEi, "type"], [tSh + 10, "rest"], [tIv, "presentL"], [tLa, "hips"]], look: [[0, 0.2, 0.3], [tEi, 0.6, -0.4], [tSh + 20, -0.6, 0], [tIv, -0.6, -0.2]], turn: [[0, 0], [tSh + 20, -0.3]] };
  const staff = (seed: number, d: number): Act => ({ seed, expr: [[0, "happy"], [tLe + d, "shocked"], [tSh + 60, "happy"]], gest: [[0, "type"], [tLe + d, "sides"], [tSh + 60, "type"]], look: [[0, 0.3, 0.4], [tLe, 0.5, -0.2]], turn: [[0, 0.2]] });
  const nextCeo: Act = { seed: 535, expr: [[0, "neutral"], [tSh + 90, "earnest"]], gest: [[0, "rest"], [tSh + 90, "wave"]], look: [[0, -0.6, 0]], turn: [[0, -0.3]] };
  const nxt = walker(f, tSh + 40, tSh + 120, 1900, 1360, 1.2);
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="rd" focus={1}>
        <Layer depth={0.85} name="wall">
          <RoomBack id="rdw" f={f} wall={mixHex(C.robotOrange, C.wallCream, 0.55)} panels="none" lamps={4} x0={-900} x1={3000} />
          {/* a big forum screen: posts with up-arrows, no logos */}
          <g transform="translate(1180,300)">
            <rect x={-420} y={-220} width={840} height={440} rx={18} fill={C.teeBlack} />
            {Array.from({ length: 4 }, (_, i) => (
              <g key={i} transform={`translate(-380,${-180 + i * 100 + jig(i)})`}>
                <rect width={760} height={80} rx={12} fill={C.shirtWhite} opacity={0.92} />
                <path d="M30,52 L46,26 L62,52 Z" fill={C.robotOrange} />
                <rect x={30} y={56} width={32} height={8} rx={3} fill={C.steel} />
                <rect x={90} y={22} width={300 + 200 * rand(i, 2)} height={14} rx={7} fill={C.steel} />
                <rect x={90} y={46} width={200 + 120 * rand(i, 3)} height={12} rx={6} fill={C.chrome} />
              </g>
            ))}
          </g>
          <g transform="translate(260,300)"><TearPad s={1.05} torn={torn} color={C.robotOrange} pages={9} /></g>
          <Dress theme="startup" f={f} id="rd-d" x0={-900} x1={3000} seed={11} clear={[[90, 430], [740, 1620]]} />
        </Layer>
        <Layer depth={0.92} name="floor"><RoomFloor id="rdf" color={C.woodLight} dark={C.wood} kind="boards" /></Layer>
        <Layer depth={1} name="action">
          <g transform={`translate(${jig(5)},0)`}><ChairBack x={1160} y={800} s={1.1} office seat={C.leather} /></g>
          <Character design={SAM_YC} act={sam} f={f} x={leave.x} y={f < tSh + 20 ? 862 : tween(clamp((f - tSh - 20) / 16), 0, 1, 862, 905)} scale={1.2} legs={f > tSh + 20} walk={leave.walk} facing={f > tSh + 20 ? -1 : 1} />
          <Table3D x={1160} y={915} w={560} d={110} h={170} color={C.woodDeep} top={C.wood}>
            <g transform="translate(-120,-50)"><Laptop s={0.8} /></g>
          </Table3D>
          {[AX.user1, AX.user2].map((d, i) => (
            <g key={d.id} transform={`translate(${jig(i + 7)},0)`}><Character design={d} act={staff(532 + i, i * 6)} f={f} x={[1600, 1780][i]} y={905} scale={1.1} facing={-1} /></g>
          ))}
          {f > tSh + 40 && <Character design={AX.exec3} act={nextCeo} f={f} x={nxt.x} y={905} scale={1.2} facing={-1} walk={nxt.walk} />}
          {/* the shares he kept buying, round after round */}
          {stacks.map((s, i) => s > 0.01 ? <g key={i} transform={`translate(${300 + i * 150},905) scale(${s})`}><ShareStack s={0.9} n={4 + i * 3} /></g> : null)}
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S33 the network, and a door (71-72)
const NZ = [960, 3400];
const netK = (T: T) =>
  moves([
    at(0, NZ[0], 560, 1.4),
    at(T.find(71, "thirties") - 6, NZ[0] + 40, 540, 1.3, 50),
    at(T.find(71, "founder") - 20, NZ[0], 480, 1.0, 90),
    at(T.find(71, "writer") - 20, NZ[0], 440, 0.85, 80),
    at(T.s(72) + 10, NZ[1] - 300, 520, 1.0, 90),
    at(T.find(72, "biggest") - 20, NZ[1] - 40, 480, 1.02, 70),
  ]);
const Network: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = netK(T);
  const tKn = T.find(71, "knew");
  const tFo = T.find(71, "founder");
  const tWr = T.find(71, "writer");
  const tUs = T.find(72, "use");
  const tBi = T.find(72, "biggest");
  const door = E.inOutCubic(clamp((f - tBi + 10) / 60));
  const w = walker(f, tUs - 10, tBi + 40, NZ[0], NZ[1] - 420, 1.2);
  const nodes = Array.from({ length: 22 }, (_, i) => {
    const ring = i < 9 ? 0 : 1;
    const j = ring ? i - 9 : i;
    const n = ring ? 13 : 9;
    const a = (j / n) * Math.PI * 2 + (ring ? 0.2 : 0) + f * (ring ? -0.0015 : 0.002);
    const rx = ring ? 820 : 470;
    const ry = ring ? 340 : 200;
    return { x: NZ[0] + Math.cos(a) * rx, y: 470 + Math.sin(a) * ry, t: (ring ? tWr : tFo) - 20 + j * 4, check: ring === 1 && j % 2 === 0, seed: i };
  });
  const sam: Act = { seed: 541, expr: [[0, "earnest"], [tKn, "happy"], [tWr, "proud"], [tUs, "scheming"], [tBi, "curious"]], gest: [[0, "rest"], [tFo, "present"], [tWr, "explainHi"], [tUs - 20, "rest"]], look: [[0, 0, -0.4], [tFo, -0.6, -0.4], [tWr, 0.6, -0.5], [tUs, 0.7, -0.1]], turn: [[0, 0], [tUs - 20, 0.3]] };
  const ox = w.x;
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="nw" focus={1}>
        <Layer depth={0.05} name="sky"><NightSky id="nw-sky" f={f} band={0.8} /></Layer>
        <Layer depth={0.3} name="far">
          <Hills y={780} color={mixHex(C.mtnFarShade, C.nightTop, 0.55)} seed={52} amp={140} x0={-1400} x1={6000} />
        </Layer>
        <Layer depth={0.5} name="town"><CityFar id="nw-cf" f={f} y={850} x0={-1400} x1={6600} seed={52} color={mixHex(C.slateBlue, C.nightTop, 0.5)} night={1} /></Layer>
        <Layer depth={1} name="ground">
          <rect x={-1400} y={880} width={7400} height={700} fill={mixHex(C.slate, C.nightTop, 0.4)} />
          <Pavement x0={-1400} x1={6000} y={900} h={20} night={1} />
          {/* the web: founders' faces and check writers' checkbooks */}
          {nodes.map((n, i) => {
            const o = clamp((f - n.t) / 24);
            const o2 = o * (1 - fadeIn(f, tUs + 20, 50));
            const hx = ox;
            const hy = 600;
            const nb = nodes[(i + 5) % nodes.length];
            const p = (f * 0.02 + rand(i, 2)) % 1;
            return o > 0 ? (
              <g key={i} opacity={o2}>
                <path d={`M${hx},${hy} L${n.x},${n.y}`} stroke={C.windowGlow} strokeWidth={3} opacity={0.5} />
                <path d={`M${n.x},${n.y} L${nb.x},${nb.y}`} stroke={C.screenGlow} strokeWidth={2} opacity={0.3} />
                <circle cx={tween(p, 0, 1, n.x, hx)} cy={tween(p, 0, 1, n.y, hy)} r={6} fill={C.windowGlow} />
                <g transform={`translate(${n.x},${n.y}) scale(${popIn(f, n.t, 0.2)})`}>
                  {n.check ? (
                    <g>
                      <circle r={46} fill={C.nightTop} stroke={C.chartUp} strokeWidth={5} />
                      <rect x={-30} y={-18} width={60} height={36} rx={5} fill={C.money} />
                      <rect x={-22} y={-8} width={30} height={5} fill={C.moneyLight} />
                      <rect x={-22} y={4} width={44} height={4} fill={C.moneyLight} />
                    </g>
                  ) : (
                    <g>
                      <circle r={46} fill={C.nightTop} stroke={C.windowGlow} strokeWidth={5} />
                      <circle r={36} fill={[C.skinPeach[1], C.skinTan[1], C.skinPale[1], C.skinDeep[1]][n.seed % 4]} />
                      <path d="M-34,-8 Q0,-56 34,-8 Q12,-30 -34,-8 Z" fill={[C.hairDark, C.hairBlond, C.hairBlack, C.hairGrey][n.seed % 4]} />
                      <circle cx={-12} cy={2} r={5} fill={C.ink} />
                      <circle cx={12} cy={2} r={5} fill={C.ink} />
                      <path d="M-10,16 Q0,24 10,16" stroke={C.ink} strokeWidth={3} fill="none" strokeLinecap="round" />
                    </g>
                  )}
                </g>
              </g>
            ) : null;
          })}
          <Glow id="nw-s" x={ox} y={700} r={260} color={C.windowGlow} opacity={0.3} />
          {/* zone B: the huge door */}
          <g transform={`translate(${NZ[1] + 200},905) scale(0.85)`}>
            <ellipse cx={0} cy={6} rx={460} ry={30} fill="#000" opacity={0.35} />
            <rect x={-360} y={-900} width={720} height={900} rx={30} fill={C.slateDark} />
            <Glow id="nw-d" x={0} y={-420} r={700} color={C.windowGlow} opacity={0.7 * door} />
            <rect x={-300} y={-840} width={600} height={840} rx={20} fill={C.windowGlow} opacity={0.9 * door} />
            <g transform={`translate(-300,0) scale(${1 - 0.85 * door},1)`}>
              <rect x={0} y={-840} width={600} height={840} rx={20} fill={C.woodDeep} />
              {[0, 1].map((r) => <rect key={r} x={60} y={-780 + r * 400} width={480} height={330} rx={14} fill={C.woodDark} />)}
              <circle cx={520} cy={-420} r={22} fill={C.brass} />
            </g>
            <path d={`M-300,0 L300,0 L${700 + 300 * door},${120} L${-1100 - 300 * door},120 Z`} fill={C.windowGlow} opacity={0.18 * door} />
          </g>
          <Character design={SAM_YC} act={sam} f={f} x={w.x} y={905} scale={1.2} walk={w.walk} />
          <Motes f={f} seed={9} n={24} color={C.windowGlow} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

export const CH5: EShot[] = [
  { id: "keys", first: 60, trans: () => ({ type: "whip", dur: 26, dir: -1 }), render: (f, T) => <Keys f={f} T={T} /> },
  { id: "factory", first: 63, trans: () => ({ type: "whip", dur: 26, dir: 1 }), render: (f, T) => <Factory f={f} T={T} /> },
  { id: "continuity", first: 67, trans: () => ({ type: "whip", dur: 26, dir: -1 }), render: (f, T) => <Continuity f={f} T={T} /> },
  { id: "reddit", first: 69, trans: () => ({ type: "whip", dur: 26, dir: 1 }), render: (f, T) => <Reddit f={f} T={T} /> },
  { id: "network", first: 71, trans: () => ({ type: "whip", dur: 26, dir: -1 }), render: (f, T) => <Network f={f} T={T} /> },
];

export { CoinStack };
