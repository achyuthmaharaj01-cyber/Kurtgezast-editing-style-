// Chapter 8: scaling, the quiet chat box, the boom, the scramble. Sentences 97-107.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Camera, Layer } from "../../components/camera/Camera";
import { Character } from "../../components/character/Character";
import { Act } from "../../components/character/types";
import { Glow, Motes } from "../../components/fx/fx";
import { Coin } from "../../components/props/biz";
import { Hills, Sky, Skyline } from "../../sets/kit";
import { C } from "../../style/tokens";
import { E, clamp, mixHex, rand, shade, spr, tween } from "../../lib/anim";
import { EShot, walker } from "./shot";
import { T, at, moves } from "./tl";
import { AX, SAM, SAM_YC } from "./cast";
import { ChairBack, Crowd, Haze, Rack, Table3D } from "../jensen/world";
import { NightSky, RoomBack, RoomFloor } from "../elon/sets";
import { CalendarGrid, FlashBar, Phone } from "../elon/things";
import { Orb } from "../elon/ch10";
import { ChatWindow, PhoneSea, Tower, fadeIn, popIn } from "./props";
import { Laptop } from "./ch3";
import { Countryside, Dress, FloorLamp } from "./dress";
import { Hall } from "./ch7";

/** A small boxy chatbot robot. Origin = feet. */
export const Bot: React.FC<{ f: number; s?: number; color?: string; seed?: number }> = ({ f, s = 1, color = C.chrome, seed = 0 }) => (
  <g transform={`scale(${s}) translate(0,${-4 * Math.abs(Math.sin(f / 10 + seed))})`}>
    <rect x={-40} y={-70} width={80} height={60} rx={14} fill={color} />
    <rect x={-50} y={-150} width={100} height={80} rx={20} fill={color} />
    <rect x={-38} y={-136} width={76} height={50} rx={14} fill={C.nightTop} />
    {[-16, 16].map((x) => <circle key={x} cx={x} cy={-112} r={8} fill={C.screenGlow} />)}
    <rect x={-4} y={-176} width={8} height={26} fill={shade(color, -0.2)} />
    <circle cy={-180} r={10} fill={C.tickerRed} />
    {[-26, 26].map((x) => <rect key={x} x={x - 8} y={-10} width={16} height={12} rx={4} fill={shade(color, -0.2)} />)}
  </g>
);

// ───────────────────────────────────────── S42 scaling; rivals lock their bots away (97-98)
const SZ = [960, 3500];
const scaleK = (T: T) =>
  moves([
    at(0, SZ[0], 540, 1.15),
    at(T.find(97, "poured") - 20, SZ[0], 460, 0.95, 70),
    at(T.find(97, "scaling") - 20, SZ[0] + 60, 400, 1.05, 70),
    at(T.s(98) - 10, SZ[1] - 300, 520, 1.0, 34),
    at(T.find(98, "Sam") - 20, SZ[1] + 200, 520, 1.05, 60),
    at(T.find(98, "hands") - 30, SZ[1] + 560, 520, 1.2, 60),
  ]);
const Scaling: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = scaleK(T);
  const tTh = T.find(97, "three");
  const tPo = T.find(97, "poured");
  const tSc = T.find(97, "scaling");
  const tMo = T.find(97, "models");
  const tKe = T.find(98, "kept");
  const tSa = T.find(98, "Sam");
  const tPu = T.find(98, "pushed");
  const tHa = T.find(98, "hands");
  const grow = E.inOutCubic(clamp((f - tPo) / 200));
  const flow = fadeIn(f, tPo - 20, 30);
  const lock = E.inOutCubic(clamp((f - tKe) / 40));
  const gate = E.inOutCubic(clamp((f - tPu) / 40));
  const give = E.inOutCubic(clamp((f - tPu - 20) / 70));
  const sam: Act = { seed: 801, expr: [[0, "earnest"], [tPo, "curious"], [tSc, "joy"]], gest: [[0, "rest"], [tPo, "presentL"], [tSc, "cheer"], [tMo, "hips"]], look: [[0, 0.6, -0.4], [tSc, 0.5, -0.8]], turn: [[0, 0.3]] };
  const samB: Act = { seed: 802, expr: [[0, "earnest"], [tSa, "scheming"], [tPu, "proud"], [tHa, "joy"]], gest: [[0, "rest"], [tPu - 10, "carry"], [tHa - 10, "present"]], look: [[0, 0.6, 0], [tHa, 0.6, 0.2]], turn: [[0, 0.3]] };
  const pub = (seed: number, d: number): Act => ({ seed, expr: [[0, "curious"], [tHa + d, "joy"]], gest: [[0, "rest"], [tHa + d - 20, "cheer"]], look: [[0, -0.6, -0.1]], turn: [[0, -0.3]], hop: [tHa + d + 6] });
  const guard = (seed: number): Act => ({ seed, expr: [[0, "neutral"], [tKe, "scheming"]], gest: [[0, "fold"]], look: [[0, 0.5, 0]], turn: [[0, 0.3]] });
  const bubble = { x: tween(give, 0, 1, SZ[1] + 380, SZ[1] + 800), y: 620 - 160 * Math.sin(give * Math.PI) };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="sc" focus={1}>
        <Layer depth={0.05} name="sky"><NightSky id="sc-sky" f={f} band={0.6} /></Layer>
        <Layer depth={0.4} name="far"><Hills y={760} color={mixHex(C.mtnFarShade, C.nightTop, 0.45)} seed={101} amp={120} x0={-1400} x1={6200} /></Layer>
        <Layer depth={0.6} name="fields">
          <rect x={-1400} y={830} width={8400} height={700} fill={mixHex(C.grass, C.nightTop, 0.6)} />
          <Countryside f={f} y={840} x0={-1400} x1={7000} seed={101} night={1} />
        </Layer>
        <Layer depth={1} name="ground">
          <rect x={-1400} y={880} width={7400} height={700} fill={mixHex(C.slate, C.nightTop, 0.35)} />
          {/* zone A: server racks pouring light into a growing model */}
          {Array.from({ length: 8 }, (_, i) => {
            const x = SZ[0] - 760 + i * 220 + (i > 3 ? 120 : 0);
            return (
              <g key={i}>
                <Rack x={x} y={905} f={f} s={0.75} seed={i + 2} h={460} light={i % 2 ? C.screenGlow : C.gpuGreen} />
                <path d={`M${x},${560} Q${x},${330} ${SZ[0]},${330}`} stroke={C.screenGlow} strokeWidth={5} fill="none" opacity={0.35 * flow} />
                {Array.from({ length: 3 }, (_, j) => {
                  const p = ((f * 0.012 + j / 3 + i * 0.07) % 1);
                  const bx = (1 - p) * (1 - p) * x + 2 * (1 - p) * p * x + p * p * SZ[0];
                  const by = (1 - p) * (1 - p) * 560 + 2 * (1 - p) * p * 330 + p * p * 330;
                  return <circle key={j} cx={bx} cy={by} r={7} fill={C.screenGlow} opacity={flow} />;
                })}
              </g>
            );
          })}
          <g transform={`translate(${SZ[0]},330)`}><Orb r={60 + 120 * grow} f={f} /></g>
          <Glow id="sc-o" x={SZ[0]} y={330} r={260 + 220 * grow} color={C.screenGlow} opacity={0.35 + 0.25 * grow} />
          <Character design={SAM} act={sam} f={f} x={SZ[0] + 30} y={905} scale={1.2} />
          <g transform={`translate(${SZ[0] - 520},560)`} opacity={fadeIn(f, tTh - 10, 20) * (1 - fadeIn(f, tSc, 30))}>
            <CalendarGrid w={170} h={190} crossed={Math.round(clamp((f - tTh) / 120) * 28)} color={C.teal} />
          </g>
          {/* zone B: rival towers lock their bots inside; Sam opens a gate to the public */}
          {[0, 1].map((i) => {
            const x = SZ[1] - 1000 + i * 520;
            return (
              <g key={i} transform={`translate(${x},905)`}>
                <Tower w={340} h={720} color={i ? C.steelBlue : C.steel} lit={0.3} seed={20 + i} night={0.3} />
                <rect x={-110} y={-250} width={220} height={250} rx={8} fill={C.nightTop} />
                <g transform="translate(0,-10)"><Bot f={f} s={0.9} seed={i} /></g>
                {/* vault door slides shut */}
                <rect x={-110} y={-250} width={220 * lock} height={250} rx={8} fill={C.steelDark} />
                {lock > 0.9 && <circle cx={-110 + 200} cy={-125} r={14} fill={C.brass} />}
              </g>
            );
          })}
          {[0, 1].map((i) => <Character key={i} design={i ? AX.exec2 : AX.exec3} act={guard(803 + i)} f={f} x={SZ[1] - 1000 + i * 520 + 260} y={905} scale={1.05} facing={-1} />)}
          {/* the open gate */}
          <g transform={`translate(${SZ[1] - 120},905)`}>
            <rect x={-12} y={-420} width={24} height={420} fill={C.steelDark} />
            <rect x={170} y={-420} width={24} height={420} fill={C.steelDark} />
            <g transform={`translate(12,0) scale(${1 - 0.85 * gate},1)`}>
              <rect x={0} y={-400} width={158} height={380} fill="none" stroke={C.steel} strokeWidth={10} />
              {[40, 80, 120].map((x) => <rect key={x} x={x - 4} y={-400} width={8} height={380} fill={C.steel} />)}
            </g>
            <Glow id="sc-g" x={90} y={-200} r={220} color={C.windowGlow} opacity={0.4 * gate} />
          </g>
          <g transform={`translate(${bubble.x},${bubble.y})`} opacity={fadeIn(f, tPu - 20, 20)}>
            <Glow id="sc-b" x={0} y={0} r={130} color={C.windowGlow} opacity={0.6} />
            <rect x={-70} y={-48} width={140} height={96} rx={36} fill={C.shirtWhite} />
            <path d="M-40,40 L-60,74 L-6,44 Z" fill={C.shirtWhite} />
            {[0, 1, 2].map((d) => <circle key={d} cx={-30 + d * 30} cy={0} r={10} fill={C.teal} opacity={0.4 + 0.6 * clamp(Math.sin(f / 7 - d))} />)}
          </g>
          <Character design={SAM} act={samB} f={f} x={SZ[1] + 300} y={905} scale={1.2} />
          {[AX.user1, AX.kid1, AX.user2, AX.user3].map((d, i) => (
            <Character key={d.id} design={d} act={pub(805 + i, i * 5)} f={f} x={SZ[1] + 700 + i * 160} y={905} scale={d.kind === "child" ? 1.0 : 1.1} facing={-1} />
          ))}
          <Motes f={f} seed={14} n={20} color={C.screenGlow} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S43 a quiet chat box, late at night (99-100)
const chatK = (T: T) =>
  moves([
    at(0, 960, 520, 1.1),
    at(T.find(99, "posted") - 20, 1060, 460, 1.3, 90),
    at(T.find(99, "box") - 10, 1180, 400, 1.6, 90),
    at(T.s(100) - 6, 1180, 400, 1.75, 70),
  ]);
const Chatbox: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = chatK(T);
  const tNo = T.find(99, "November");
  const tQu = T.find(99, "quietly");
  const tPo = T.find(99, "posted");
  const tBo = T.find(99, "box");
  const tNa = T.find(100, "name");
  const on = fadeIn(f, tPo - 10, 30);
  const msgs = Math.min(4, Math.floor(clamp((f - tBo) / 130) * 4) + (f > tBo ? 1 : 0));
  const pulse = fadeIn(f, tNa - 10, 20) * (0.5 + 0.5 * Math.sin((f - tNa) / 6));
  const team = (seed: number, d: number): Act => ({ seed, expr: [[0, "tired"], [tPo + d, "curious"], [tNa, "happy"]], gest: [[0, "type"], [tNa + d, "clasp"]], look: [[0, 0.3, 0.4], [tPo, 0.6, -0.1]], turn: [[0, 0.2]] });
  const sam: Act = { seed: 811, expr: [[0, "earnest"], [tQu, "neutral"], [tPo, "curious"], [tNa, "happy"]], gest: [[0, "type"], [tPo + 10, "rest"], [tNa, "clasp"]], look: [[0, 0.3, 0.3], [tPo, 0.6, -0.1]], turn: [[0, 0.3]] };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="cb" focus={1}>
        <Layer depth={0.85} name="room">
          <RoomBack id="cbw" f={f} wall={C.slateBlue} panels="brick" lamps={2} night={0.85} lampColor={C.windowGlow}>
            <g transform="translate(380,250)">
              <rect x={-230} y={-170} width={460} height={340} rx={10} fill={C.frameDark} />
              <rect x={-210} y={-150} width={420} height={300} fill={C.nightTop} />
              {Array.from({ length: 7 }, (_, i) => <rect key={i} x={-200 + i * 58} y={150 - 80 - 120 * rand(i, 4)} width={50} height={80 + 120 * rand(i, 4)} fill={C.steelBlue} opacity={0.8} />)}
              {Array.from({ length: 18 }, (_, i) => <rect key={i} x={-190 + (i % 7) * 58} y={100 - Math.floor(i / 7) * 40} width={10} height={12} fill={C.windowGlow} opacity={0.7} />)}
              <circle cx={140} cy={-90} r={26} fill={C.paper} />
            </g>
            {/* a calendar page for the late autumn night */}
            <g transform="translate(1660,240)" opacity={0.9}><CalendarGrid w={170} h={190} crossed={26} ring={27} color={C.tickerRed} /></g>
            <Dress theme="startup" f={f} id="cb-d" x0={-900} x1={3000} seed={15} clear={[[120, 640], [700, 1520], [1550, 1770]]} night={0.85} />
            <FloorLamp id="cb-fl" x={1650} f={f} lit={1} />
          </RoomBack>
        </Layer>
        <Layer depth={0.92} name="floor"><RoomFloor id="cbf" color={C.wood} dark={C.woodDark} kind="boards" night={0.8} /></Layer>
        <Layer depth={1} name="action">
          <Character design={AX.scientist1} act={team(812, 0)} f={f} x={420} y={862} scale={1.1} legs={false} />
          <Character design={AX.founder3} act={team(813, 8)} f={f} x={640} y={862} scale={1.1} legs={false} />
          <Table3D x={560} y={930} w={600} d={110} h={170} color={C.woodDeep} top={C.wood}>
            {[-140, 100].map((x, i) => <g key={i} transform={`translate(${x},-50)`}><Laptop s={0.8} /></g>)}
          </Table3D>
          {/* the big monitor with the chat box */}
          <g transform="translate(1180,400)">
            <rect x={-420} y={-280} width={840} height={540} rx={20} fill={C.teeBlack} />
            <rect x={-30} y={260} width={60} height={160} fill={C.steelDark} />
            <rect x={-150} y={410} width={300} height={24} rx={10} fill={C.steelDark} />
            <rect x={-396} y={-256} width={792} height={492} rx={10} fill={mixHex(C.nightTop, C.steelBlue, 0.3)} />
            <g opacity={on}><ChatWindow w={700} h={440} f={f} msgs={msgs} typing dark /></g>
            <Glow id="cb-s" x={0} y={0} r={520} color={C.screenGlow} opacity={0.25 * on + 0.25 * pulse} />
          </g>
          <ChairBack x={1180} y={830} s={1.05} office seat={C.leather} />
          <Character design={SAM} act={sam} f={f} x={1180} y={905} scale={1.2} legs={false} />
          <Motes f={f} seed={15} n={12} color={C.screenGlow} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S44 the boom (101-104)
const BZ = [960, 3500];
const boomK = (T: T) =>
  moves([
    at(0, BZ[0], 520, 1.2),
    at(T.find(101, "happened") - 20, BZ[0], 500, 1.05, 50),
    at(T.find(102, "five") - 20, BZ[0] + 60, 460, 0.95, 60),
    at(T.find(102, "million") - 30, BZ[0], 400, 0.82, 90),
    at(T.find(103, "100") - 40, BZ[0], 360, 0.6, 120),
    at(T.s(104) - 10, BZ[1], 500, 1.05, 34),
    at(T.find(104, "ramp") - 20, BZ[1] + 100, 460, 1.18, 60),
  ]);
const Boom: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = boomK(T);
  const tNo = T.find(101, "Nobody");
  const tHa = T.find(101, "happened");
  const tFi = T.find(102, "five");
  const tMi = T.find(102, "million");
  const tTw = T.find(103, "two");
  const t100 = T.find(103, "100");
  const tAn = T.find(104, "Analysts");
  const tRe = T.find(104, "recall");
  const tRa = T.find(104, "ramp");
  const sea = clamp((f - tHa) / 260);
  const n = Math.round(60 + 1100 * sea * sea);
  const days = Math.round(clamp((f - tFi + 10) / 60) * 5);
  const ramp = clamp((f - tAn + 10) / 120);
  const team = (seed: number, d: number): Act => ({ seed, expr: [[0, "happy"], [tHa + d, "shocked"], [tMi, "joy"]], gest: [[0, "rest"], [tHa + d, "sides"], [tMi + d, "cheer"]], look: [[0, 0, -0.2], [tHa, 0, -0.8]], turn: [[0, 0]], hop: [tMi + d] });
  const an = (seed: number, d: number): Act => ({ seed, expr: [[0, "curious"], [tRe + d, "shocked"]], gest: [[0, "think"], [tRe + d, "sides"], [tRa + d, "point"]], look: [[0, 0.6, -0.3]], turn: [[0, 0.3]] });
  const lines = [0.25, 0.35, 0.45, 0.3];
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="bm" focus={1}>
        <Layer depth={0.05} name="sky"><NightSky id="bm-sky" f={f} band={0.7} /></Layer>
        <Layer depth={0.5} name="city">
          <Skyline y={880} seed={44} color={mixHex(C.steelBlue, C.nightTop, 0.5)} lit f={f} x0={-2400} x1={4400} hmin={180} hmax={480} />
        </Layer>
        <Layer depth={1} name="ground">
          <rect x={-2400} y={880} width={8400} height={900} fill={mixHex(C.slate, C.nightTop, 0.4)} />
          {/* the sea of lit phones spreading out */}
          <PhoneSea f={f} x0={BZ[0] - 1700} x1={BZ[0] + 1700} y0={890} y1={1240} n={n} on={1} seed={9} />
          <g transform={`translate(${BZ[0]},-150)`}>
            {Array.from({ length: 30 }, (_, i) => {
              const a = (i / 30) * Math.PI * 2;
              const r = 900 + 500 * sea;
              return <circle key={i} cx={Math.cos(a) * r} cy={600 + Math.sin(a) * r * 0.25} r={6} fill={C.screenGlow} opacity={sea * 0.6 * (0.5 + 0.5 * Math.sin(f / 9 + i))} />;
            })}
          </g>
          {/* the team on a rooftop deck, a chat window glowing */}
          <g transform={`translate(${BZ[0]},360)`} opacity={1}>
            <Glow id="bm-w" x={0} y={0} r={360} color={C.screenGlow} opacity={0.4 + 0.3 * sea} />
            <ChatWindow w={420} h={280} f={f} msgs={3} typing dark />
          </g>
          {[AX.scientist1, SAM, AX.founder1, AX.scientist2].map((d, i) => (
            <Character key={d.id} design={d} act={team(820 + i, i * 6)} f={f} x={BZ[0] - 420 + i * 280} y={905} scale={1.15} />
          ))}
          {/* calendars: five days, then two months */}
          <g transform={`translate(${BZ[0] - 640},560)`} opacity={fadeIn(f, tFi - 20, 20) * (1 - fadeIn(f, tTw - 10, 20))}>
            <CalendarGrid w={200} h={220} crossed={days} color={C.teal} />
          </g>
          {[0, 1].map((i) => (
            <g key={i} transform={`translate(${BZ[0] - 800 + i * 240},540) rotate(${-6 + i * 12})`} opacity={fadeIn(f, tTw - 10 + i * 12, 20)}>
              <CalendarGrid w={200} h={220} crossed={28} color={C.plum} />
            </g>
          ))}
          {/* zone B: the analysts' board; one ramp leaves the others behind */}
          <g transform={`translate(${BZ[1] + 300},360) scale(0.9)`}>
            <rect x={-520} y={-300} width={1040} height={600} rx={18} fill={C.teeBlack} />
            {[-1, 0, 1].map((i) => <rect key={i} x={-480} y={i * 140 - 2} width={960} height={3} fill={C.chalk} opacity={0.15} />)}
            {lines.map((sl, i) => {
              const pts = Array.from({ length: 20 }, (_, j) => {
                const u = (j / 19) * ramp;
                return `${-460 + u * 920},${240 - u * 920 * sl}`;
              });
              return <polyline key={i} points={pts.join(" ")} fill="none" stroke={[C.steel, C.chalk, C.steelBlue, C.plum][i]} strokeWidth={8} strokeLinecap="round" opacity={0.55} />;
            })}
            {(() => {
              const u = clamp((f - tRe) / 70);
              const pts = Array.from({ length: 20 }, (_, j) => {
                const v = (j / 19) * u;
                return `${-460 + v * 300},${240 - 520 * Math.pow(v, 1.6)}`;
              });
              return (
                <g>
                  <polyline points={pts.join(" ")} fill="none" stroke={C.chartUp} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
                  {u > 0.98 && <circle cx={-460 + 300} cy={240 - 520} r={18} fill={C.chartUp} opacity={0.6 + 0.4 * Math.sin(f / 5)} />}
                </g>
              );
            })()}
          </g>
          {[AX.exec1, AX.board2, AX.exec3].map((d, i) => (
            <Character key={d.id} design={d} act={an(830 + i, i * 6)} f={f} x={BZ[1] - 620 + i * 170} y={905} scale={1.1} />
          ))}
          <Motes f={f} seed={16} n={20} color={C.screenGlow} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S45 the scramble; the face of AI (105-107)
const RZ = [960, 3500, 6000];
const scrK = (T: T) =>
  moves([
    at(0, RZ[0], 480, 0.98),
    at(T.find(105, "scrambled") - 10, RZ[0] + 40, 500, 1.1, 40),
    at(T.s(106) - 10, RZ[1], 460, 0.95, 34),
    at(T.find(106, "billion") - 20, RZ[1] + 80, 500, 1.1, 60),
    at(T.s(107) - 10, RZ[2], 500, 1.2, 34),
    at(T.find(107, "global") - 20, RZ[2], 430, 0.95, 90),
  ]);
const Scramble: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = scrK(T);
  const tGo = T.find(105, "Google");
  const tPo = T.find(106, "poured");
  const tBi = T.find(106, "billion");
  const tOv = T.find(107, "Overnight");
  const tIn = T.find(107, "insider");
  const tGl = T.find(107, "global");
  const tFa = T.find(107, "face");
  const alarm = 0.5 + 0.5 * Math.sin(f / 14);
  const wave = clamp((f - tPo + 10) / 120);
  const spot = fadeIn(f, tGl - 20, 40);
  const flashes = fadeIn(f, tFa - 20, 20);
  const run = (seed: number, i: number): Act => ({ seed, expr: [[0, i % 2 ? "shocked" : "nervous"]], gest: [[0, i % 2 ? "sides" : "phone"]], look: [[0, i % 2 ? 0.6 : -0.6, 0]], turn: [[0, i % 2 ? 0.4 : -0.4]] });
  const sam: Act = { seed: 841, expr: [[0, "proud"], [tPo, "joy"]], gest: [[0, "hips"], [tPo, "cheer"], [tBi + 40, "hips"]], look: [[0, -0.5, -0.6]], turn: [[0, -0.2]], hop: [tBi] };
  const samC: Act = { seed: 842, expr: [[0, "neutral"], [tIn, "earnest"], [tGl, "nervous"], [tFa, "proud"]], gest: [[0, "rest"], [tGl, "wave"], [tFa + 30, "clasp"]], look: [[0, 0.3, 0], [tGl, 0, -0.1], [tFa, -0.3, 0]], turn: [[0, 0.2], [tGl, 0]] };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="sr" focus={1}>
        <Layer depth={0.05} name="sky"><NightSky id="sr-sky" f={f} band={0.6} /></Layer>
        <Layer depth={0.4} name="city"><Skyline y={880} seed={55} color={mixHex(C.steelBlue, C.nightTop, 0.5)} lit f={f} x0={-1400} x1={8200} hmin={160} hmax={420} /></Layer>
        <Layer depth={1} name="ground">
          <rect x={-1400} y={880} width={9400} height={800} fill={mixHex(C.slate, C.nightTop, 0.4)} />
          {/* zone A: a rival tower in red alert */}
          <g transform={`translate(${RZ[0] + 100},905)`}>
            <Tower w={560} h={700} color={C.steel} lit={0.45} seed={11} crown={C.steelDark} night={0.4} />
            {[-200, 0, 200].map((x) => (
              <g key={x} transform={`translate(${x},-730)`}>
                <rect x={-24} y={-40} width={48} height={40} rx={10} fill={C.tickerRed} />
                <Glow id={`sr-a${x}`} x={0} y={-20} r={160} color={C.tickerRed} opacity={0.6 * alarm} />
              </g>
            ))}
            <rect x={-280} y={-700} width={560} height={700} fill={C.tickerRed} opacity={0.22 * alarm} />
          </g>
          {[AX.exec1, AX.exec2, AX.board3, AX.scientist2, AX.user2].map((d, i) => {
            // pace back and forth (no wrap-around jumps)
            const ph = f * 0.035 + i * 1.3;
            const x = RZ[0] - 500 + i * 250 + 120 * Math.sin(ph);
            const dir = Math.cos(ph) >= 0 ? 1 : -1;
            return <Character key={d.id} design={d} act={run(830 + i, i)} f={f} x={x} y={905} scale={1.05} facing={dir as 1 | -1} walk={{ phase: (f * 3 + i * 40) / 126, amt: 0.3 + 0.7 * Math.abs(Math.cos(ph)) }} />;
          })}
          {/* zone B: a wave of coins rolls into the hall */}
          <g transform={`translate(${RZ[1] + 420},880)`}><Hall f={f} s={0.9} id="sr-h" /></g>
          {Array.from({ length: 40 }, (_, i) => {
            const p = clamp(wave * 1.5 - rand(i, 2) * 0.5);
            const x = tween(p, 0, 1, RZ[1] - 1200 + rand(i, 3) * 200, RZ[1] + 300 + rand(i, 4) * 200);
            const y = 840 - 260 * Math.sin(p * Math.PI) * (0.6 + 0.6 * rand(i, 5)) - rand(i, 6) * 60;
            return p > 0 && p < 1 ? <g key={i} transform={`translate(${x},${y})`}><Coin r={26} spin={f * 0.3 + i} /></g> : null;
          })}
          <Character design={SAM} act={sam} f={f} x={RZ[1] - 200} y={905} scale={1.2} />
          {/* zone C: Sam on a globe under a spotlight, cameras everywhere */}
          <g transform={`translate(${RZ[2]},1180)`}>
            <circle r={420} fill={C.screenBlue} />
            <path d="M-300,-180 Q-160,-300 -40,-240 Q40,-180 -60,-120 Q-200,-80 -300,-180 Z M80,-280 Q220,-300 300,-200 Q260,-120 140,-150 Z" fill={C.grass} />
          </g>
          <path d={`M${RZ[2] - 90},-200 L${RZ[2] + 90},-200 L${RZ[2] + 300},880 L${RZ[2] - 300},880 Z`} fill={C.windowGlow} opacity={0.22 * spot} />
          <Glow id="sr-s" x={RZ[2]} y={760} r={320} color={C.windowGlow} opacity={0.4 * spot} />
          <Character design={SAM} act={samC} f={f} x={RZ[2]} y={770} scale={1.2} />
          {Array.from({ length: 16 }, (_, i) => {
            const a = (i / 16) * Math.PI * 2;
            const x = RZ[2] + Math.cos(a) * 760;
            const y = 420 + Math.sin(a) * 300;
            const ph = Math.sin(f / 3 + i * 1.7);
            return (
              <g key={i} transform={`translate(${x},${y})`} opacity={flashes}>
                <rect x={-34} y={-24} width={68} height={48} rx={8} fill={C.teeBlack} />
                <circle r={14} fill={C.steel} />
                {ph > 0.75 && <Glow id={`sr-f${i}`} x={0} y={0} r={90} color={C.shirtWhite} opacity={0.8} />}
              </g>
            );
          })}
          <Motes f={f} seed={17} n={16} color={C.windowGlow} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

export const CH8: EShot[] = [
  { id: "scaling", first: 97, trans: () => ({ type: "whip", dur: 26, dir: -1 }), render: (f, T) => <Scaling f={f} T={T} /> },
  { id: "chatbox", first: 99, trans: () => ({ type: "push", dur: 30, x: 960, y: 500, scaleA: 1.6, scaleB: 0.8 }), render: (f, T) => <Chatbox f={f} T={T} /> },
  { id: "boom", first: 101, trans: () => ({ type: "whip", dur: 26, dir: 1 }), render: (f, T) => <Boom f={f} T={T} /> },
  { id: "scramble", first: 105, trans: () => ({ type: "whip", dur: 26, dir: -1 }), render: (f, T) => <Scramble f={f} T={T} /> },
];

export { Crowd, FlashBar, Haze, Phone, SAM_YC, popIn, spr, walker };
