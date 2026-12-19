// Chapter 11: the call, the blog post, the frozen world, the weekend, the countermove. Sentences 134-142.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Camera, Layer } from "../../components/camera/Camera";
import { Character } from "../../components/character/Character";
import { Act } from "../../components/character/types";
import { Glow, Motes } from "../../components/fx/fx";
import { ClockFace } from "../../components/props/props";
import { Skyline, Sky, Hills } from "../../sets/kit";
import { C } from "../../style/tokens";
import { E, clamp, mixHex, rand, shade, tween } from "../../lib/anim";
import { EShot, walker } from "./shot";
import { T, at, moves } from "./tl";
import { Overlay, Tag, headAt } from "../buffett/sets";
import { AX, BROCKMAN, ILYA, NADELLA, SAM } from "./cast";
import { ChairBack, LightPool, Table3D } from "../jensen/world";
import { NightSky, RoomBack, RoomFloor } from "../elon/sets";
import { Phone } from "../elon/things";
import { Box, CallTile, Tower, fadeIn, popIn } from "./props";
import { Laptop } from "./ch3";
import { Bookcase, Dress, FloorLamp, FloorPlant, Radiator, Socket, StreetDress } from "./dress";
import { Hall } from "./ch7";

/** A head-and-shoulders portrait for a call tile. */
const Bust: React.FC<{ d: Parameters<typeof Character>[0]["design"]; act: Act; f: number; s?: number }> = ({ d, act, f, s = 1.7 }) => (
  <Character design={d} act={act} f={f} x={0} y={252 * s + 20} scale={s} shadow={false} />
);

// ───────────────────────────────────────── S56 the video call (134-135)
const VZ = [960, 3600];
const callK = (T: T) =>
  moves([
    at(0, 1260, 330, 1.25),
    at(T.find(134, "noon") - 10, 1260, 300, 1.4, 50),
    at(T.find(134, "Pacific") - 10, 960, 560, 1.15, 60),
    at(T.find(134, "video") - 6, VZ[1], 540, 1.0, 34),
    at(T.find(135, "fired") - 10, VZ[1] + 210, 650, 1.3, 30),
  ]);
const Call: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = callK(T);
  const tNo = T.find(134, "noon");
  const tSa = T.find(134, "Sam");
  const tVi = T.find(134, "video");
  const tBo = T.find(134, "board");
  const tTh = T.find(135, "They");
  const tFi = T.find(135, "fired");
  const tSp = T.find(135, "spot");
  const off = clamp((f - tFi - 6) / 20);
  const sam: Act = { seed: 1301, expr: [[0, "neutral"], [tSa, "happy"], [tVi, "curious"]], gest: [[0, "rest"], [tSa + 20, "type"]], look: [[0, 0.5, 0.4]], turn: [[0, 0.3]] };
  const samT: Act = { seed: 1302, expr: [[0, "happy"], [tTh, "curious"], [tFi + 4, "shocked"], [tSp + 30, "sad"]], gest: [[0, "rest"]], look: [[0, 0, 0], [tFi, 0, 0.3]], turn: [[0, 0]] };
  const bd = (seed: number, i: number): Act => ({ seed, expr: [[0, "neutral"], [tBo + i * 6, "earnest"], [tFi, i === 0 ? "sad" : "neutral"]], gest: [[0, "rest"]], look: [[0, i % 2 ? 0.2 : -0.2, 0]], turn: [[0, i % 2 ? -0.2 : 0.2]] });
  const tiles: { d: Parameters<typeof Character>[0]["design"]; x: number; y: number; c: string }[] = [
    { d: ILYA, x: -420, y: -190, c: C.slateBlue },
    { d: AX.board1, x: 0, y: -190, c: C.sage },
    { d: AX.board2, x: 420, y: -190, c: C.plum },
    { d: AX.board3, x: -420, y: 150, c: C.steelBlue },
  ];
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="vc" focus={1}>
        <Layer depth={0.05} name="sky">
          <Sky id="vc-sky" mode="day" f={f} x0={-1800} x1={5200} clouds={4} />
        </Layer>
        <Layer depth={0.4} name="far">
          <Hills y={600} color={mixHex(C.hill, C.skyDayBottom, 0.3)} seed={22} amp={70} x0={-1800} x1={5200} />
        </Layer>
        <Layer depth={0.85} name="room">
          <RoomBack id="vcw" f={f} wall={C.wallBlue} panels="wainscot" lamps={3} x0={-900} x1={2400} wins={[{ x: 200, y: 90, w: 460, h: 400, cols: 2, rows: 2 }]}>
            {/* noon on the wall clock */}
            <g transform="translate(1260,300)"><ClockFace r={110} f={f} hour={11.98} speed={0.6} id="vc-clk" numerals={false} /></g>
            <rect x={1500} y={160} width={180} height={230} rx={6} fill={C.frameDark} />
            <rect x={1514} y={174} width={152} height={202} fill={C.skyDayBottom} />
            <path d="M1514,376 L1570,290 L1610,330 L1666,260 L1666,376 Z" fill={C.hill} />
            <Dress theme="office" f={f} id="vc-d" x0={-900} x1={2400} seed={18} clear={[[180, 680], [1120, 1700]]} />
            <FloorPlant x={900} f={f} seed={18} kind="monstera" pot={C.cream} />
            <Radiator x={430} />
          </RoomBack>
        </Layer>
        <Layer depth={0.92} name="floor"><RoomFloor id="vcf" color={C.wood} dark={C.woodDark} kind="boards" /></Layer>
        <Layer depth={1} name="action">
          {/* sunlight from the window */}
          <path d="M300,120 L620,120 L1000,905 L520,905 Z" fill={C.windowGlow} opacity={0.12} />
          <ChairBack x={960} y={860} s={1.1} office seat={C.leather} />
          <Character design={SAM} act={sam} f={f} x={960} y={905} scale={1.2} />
          <Table3D x={1000} y={940} w={620} h={120} color={C.woodDark} top={C.wood} />
          <g transform="translate(1100,820)"><Laptop s={1.2} /></g>
          <g transform="translate(760,820)"><rect x={-24} y={-50} width={48} height={50} rx={8} fill={C.paper} /><rect x={-16} y={-40} width={32} height={6} fill={C.mustard} /></g>
          {/* zone B: the call fills the frame */}
          <rect x={VZ[1] - 1100} y={-200} width={2200} height={1500} fill={C.teeBlack} />
          <rect x={VZ[1] - 960} y={60} width={1920} height={60} fill={C.teeCharcoal} />
          {[0, 1, 2].map((i) => <circle key={i} cx={VZ[1] - 920 + i * 34} cy={90} r={10} fill={[C.tickerRed, C.mustard, C.chartUp][i]} />)}
          <g transform={`translate(${VZ[1]},540)`}>
            {tiles.map((t, i) => (
              <g key={i} transform={`translate(${t.x},${t.y})`}>
                <CallTile w={400} h={300} id={`vc-t${i}`} color={t.c}>
                  <g transform="translate(0,-40)"><Bust d={t.d} act={bd(1310 + i, i)} f={f} /></g>
                </CallTile>
              </g>
            ))}
            {/* Sam's own tile, two wide: it goes dark */}
            <g transform="translate(210,150)">
              <CallTile w={820} h={300} id="vc-sam" color={C.wallCream} off={off} ring={fadeIn(f, tVi, 20) * (1 - off)}>
                <g transform="translate(0,-40)"><Bust d={SAM} act={samT} f={f} /></g>
              </CallTile>
              {off > 0 && (
                <g opacity={off}>
                  <circle r={70} fill={C.teeCharcoal} />
                  <path d="M-26,-30 L26,30 M26,-30 L-26,30" stroke={C.tickerRed} strokeWidth={12} strokeLinecap="round" />
                </g>
              )}
            </g>
          </g>
          {/* the red hang-up bar */}
          <g transform={`translate(${VZ[1]},1000)`}>
            <rect x={-150} y={-40} width={300} height={80} rx={40} fill={C.teeCharcoal} />
            <g transform={`scale(${1 + 0.2 * popIn(f, tFi - 4, 14) * (1 - off)})`}>
              <rect x={-60} y={-26} width={120} height={52} rx={26} fill={C.tickerRed} />
              <path d="M-30,6 Q0,-18 30,6" stroke={C.shirtWhite} strokeWidth={9} fill="none" strokeLinecap="round" />
            </g>
          </g>
          <Motes f={f} seed={41} n={10} color={C.windowGlow} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S57 the blog post, the frozen world, one minute (136-138)
const BZ = [960, 3500, 6000];
const blogK = (T: T) =>
  moves([
    at(0, BZ[0], 470, 1.0),
    at(T.find(136, "said") - 20, BZ[0] + 60, 420, 1.15, 60),
    at(T.find(136, "candid") - 20, BZ[0] + 120, 380, 1.32, 60),
    at(T.find(136, "hindering") - 20, BZ[0] + 40, 470, 1.05, 70),
    at(T.s(137) - 8, BZ[1], 500, 0.95, 32),
    at(T.find(137, "froze") - 10, BZ[1], 520, 1.08, 60),
    at(T.s(138) - 4, BZ[2], 520, 1.0, 32),
    at(T.find(138, "one") - 20, BZ[2] + 140, 420, 1.25, 60),
  ]);
const Blog: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = blogK(T);
  const tBl = T.find(136, "blog");
  const tBo = T.find(136, "board");
  const tCa = T.find(136, "candid");
  const tHi = T.find(136, "hindering");
  const tOv = T.find(136, "oversee");
  const tTe = T.find(137, "tech");
  const tFr = T.find(137, "froze");
    const tLe = T.find(138, "learned");
  const tOn = T.find(138, "one");
  const tPu = T.find(138, "public");
  const lines = clamp((f - tBl) / 140);
  const hl = fadeIn(f, tCa - 10, 20);
  const fog = fadeIn(f, tHi - 10, 50);
  const ice = E.inOutCubic(clamp((f - tFr + 16) / 40));
  const tick = E.outBack(clamp((f - tOn - 10) / 14));
  const ring = f > tLe && f < tOn + 40 ? Math.sin(f * 1.6) * 6 : 0;
  const brd = (seed: number, i: number): Act => ({ seed, expr: [[0, "neutral"], [tBo + i * 8, "angry"], [tOv, "earnest"]], gest: [[0, "fold"], [tBo + 10, i === 0 ? "point" : "fold"], [tHi, i === 1 ? "think" : "fold"]], look: [[0, 0.6, -0.3]], turn: [[0, 0.3]] });
  const frozen = (seed: number, i: number): Act => ({ seed, expr: [[0, i % 2 ? "happy" : "neutral"], [tTe + i * 4, "shocked"]], gest: [[0, i % 3 === 0 ? "phone" : i % 3 === 1 ? "hold" : "rest"], [tTe + i * 4, i % 2 ? "sides" : "phone"]], look: [[0, i % 2 ? 0.5 : -0.5, 0], [tTe, 0, 0.3]], turn: [[0, i % 2 ? 0.3 : -0.3]] });
  // once frozen, every character holds the frame at which the frost arrives
  const ff = f > tFr + 10 ? tFr + 10 : f;
  const nad: Act = { seed: 1340, expr: [[0, "neutral"], [tLe, "curious"], [tOn, "shocked"], [tPu + 20, "nervous"]], gest: [[0, "type"], [tLe, "phone"], [tOn + 20, "sides"]], look: [[0, 0.3, 0.4], [tLe, -0.3, -0.5], [tOn, -0.6, -0.6]], turn: [[0, -0.2]] };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="bg" focus={1}>
        <Layer depth={0.05} name="sky"><NightSky id="bg-sky" f={f} band={0.3} /></Layer>
        <Layer depth={0.85} name="walls">
          {/* zone A: the post on a huge screen in a dim room */}
          <rect x={-1200} y={-400} width={3000} height={1100} fill={mixHex(C.wallBlue, C.nightTop, 0.45)} />
          <Bookcase x={250} seed={51} f={f} color={C.woodDark} />
          <Bookcase x={-60} seed={52} f={f} color={C.woodDark} />
          <FloorLamp id="bg-fl" x={1780} f={f} lit={1} />
          <FloorPlant x={2000} f={f} seed={51} kind="fiddle" pot={C.slateBlue} />
          <Socket x={1700} y={640} />
          <g transform={`translate(${BZ[0] + 120},330)`}>
            <rect x={-560} y={-300} width={1120} height={600} rx={18} fill={C.frameDark} />
            <rect x={-540} y={-280} width={1080} height={560} rx={10} fill={C.paper} />
            <rect x={-540} y={-280} width={1080} height={56} rx={10} fill={C.chrome} />
            {[0, 1, 2].map((i) => <circle key={i} cx={-510 + i * 28} cy={-252} r={8} fill={[C.tickerRed, C.mustard, C.chartUp][i]} />)}
            <rect x={-440} y={-190} width={620} height={34} rx={8} fill={C.inkSoft} opacity={clamp(lines * 6)} />
            {Array.from({ length: 7 }, (_, i) => {
              const w = [820, 760, 860, 700, 840, 600, 780][i];
              const p = clamp(lines * 8 - 1 - i);
              const hot = i === 2;
              return (
                <g key={i}>
                  {hot && <rect x={-450} y={-122 + i * 50} width={w * p + 20} height={36} rx={8} fill={C.tickerRed} opacity={0.3 * hl} />}
                  <rect x={-440} y={-114 + i * 50} width={w * p} height={20} rx={10} fill={hot ? mixHex(C.paperShade, C.tickerRed, hl) : C.paperShade} />
                </g>
              );
            })}
            {/* the board's view of the company fogs over */}
            <g transform="translate(400,120)">
              <g transform="scale(0.3)"><Hall f={f} id="bg-h" /></g>
              {[[-60, -90, 70], [10, -120, 80], [70, -70, 60], [-20, -40, 60]].map(([x, y, r], i) => <circle key={i} cx={x + 8 * Math.sin(f / 30 + i)} cy={y} r={r * fog} fill={C.cloudShade} opacity={0.9 * fog} />)}
            </g>
          </g>
          {/* zone B: a tech street seen through a cafe front */}
          <g transform={`translate(${BZ[1]},0)`}>
            <rect x={-1300} y={-400} width={2600} height={1100} fill={mixHex(C.duskTop, C.nightTop, 0.4)} />
            <g transform="translate(-1000,0)"><Skyline y={700} seed={71} color={mixHex(C.steelBlue, C.nightTop, 0.3)} lit f={ff} x0={-200} x1={2400} hmin={240} hmax={520} /></g>
          </g>
          {/* zone C: a corner office: a tower at night through glass */}
          <g transform={`translate(${BZ[2]},0)`}>
            <rect x={-1300} y={-400} width={2600} height={1100} fill={C.nightTop} />
            {[-700, -300, 100, 500].map((x, i) => <g key={x} transform={`translate(${x},700)`}><Tower w={260} h={400 + (i % 2) * 180} color={mixHex(C.steelBlue, C.nightTop, 0.4)} lit={0.5} seed={170 + i} night={0.6} /></g>)}
            <rect x={-1300} y={-400} width={2600} height={1100} fill={C.screenBlue} opacity={0.08} />
            {[-800, -400, 0, 400, 800].map((x) => <rect key={x} x={x - 8} y={-400} width={16} height={1100} fill={C.frameDark} />)}
          </g>
        </Layer>
        <Layer depth={0.92} name="floor">
          <rect x={-1200} y={700} width={9000} height={900} fill={C.floorDark} />
          <rect x={BZ[1] - 1300} y={700} width={2600} height={900} fill={C.slate} />
        </Layer>
        <Layer depth={1} name="action">
          {[AX.board1, AX.board2, AX.board3].map((d, i) => <Character key={d.id} design={d} act={brd(1330 + i, i)} f={f} x={BZ[0] - 760 + i * 160} y={905 + (i % 2) * 16} scale={1.05} />)}
          {/* zone B: people on the street, mid-step, phones out */}
          {[AX.founder1, AX.user2, AX.founder3, AX.user1, AX.exec3, AX.founder4].map((d, i) => {
            const x = BZ[1] - 760 + i * 300 + (i % 2 ? 1 : -1) * 0.6 * ((ff - tTe + 200) % 900) * 0.1;
            return <Character key={d.id} design={d} act={frozen(1335 + i, i)} f={ff} x={x} y={905 + (i % 3) * 14} scale={1.08} facing={(i % 2 ? 1 : -1) as 1 | -1} walk={{ phase: (ff * 2 + i * 50) / 126, amt: 1 - ice }} />;
          })}
          {/* frost creeping in from the frame edges */}
          <g opacity={ice}>
            <rect x={BZ[1] - 1300} y={-300} width={2600} height={1500} fill={C.snowBlue} opacity={0.32} />
            {Array.from({ length: 26 }, (_, i) => {
              const side = i % 2 ? 1 : -1;
              const x = BZ[1] + side * (700 + rand(i, 1) * 400);
              const y = 60 + rand(i, 2) * 980;
              const r = 40 + rand(i, 3) * 70;
              return (
                <g key={i} transform={`translate(${x},${y}) rotate(${rand(i, 4) * 60}) scale(${ice})`} opacity={0.8}>
                  {[0, 60, 120].map((a) => <path key={a} d={`M${-r},0 L${r},0 M${-r * 0.5},${-r * 0.2} L${-r * 0.3},0 L${-r * 0.5},${r * 0.2} M${r * 0.5},${-r * 0.2} L${r * 0.3},0 L${r * 0.5},${r * 0.2}`} stroke={C.shirtWhite} strokeWidth={5} strokeLinecap="round" transform={`rotate(${a})`} fill="none" />)}
                </g>
              );
            })}
          </g>
          {/* zone C: Nadella at his desk; a clock ticks one minute */}
          <ChairBack x={BZ[2] - 120} y={860} s={1.1} office seat={C.leather} />
          <Character design={NADELLA} act={nad} f={f} x={BZ[2] - 120} y={905} scale={1.2} rightProp={<g transform={`rotate(${ring})`}><Phone s={0.5} /></g>} />
          <Table3D x={BZ[2] - 80} y={950} w={600} h={110} color={C.woodDeep} top={C.woodDark} />
          <g transform={`translate(${BZ[2] + 380},300)`}>
            <circle r={150} fill={C.shirtWhite} />
            <circle r={150} fill="none" stroke={C.chrome} strokeWidth={14} />
            {Array.from({ length: 12 }, (_, i) => <rect key={i} x={-4} y={-136} width={8} height={22} fill={C.inkSoft} transform={`rotate(${i * 30})`} />)}
            <rect x={-18} y={-196} width={36} height={34} rx={8} fill={C.chrome} />
            <rect x={-30} y={-208} width={60} height={16} rx={8} fill={C.chromeDark} />
            <rect x={-5} y={-124} width={10} height={130} rx={5} fill={C.ink} transform={`rotate(${6 * tick})`} />
            <path d={`M0,0 L0,-118 A118,118 0 0,1 ${118 * Math.sin((6 * tick * Math.PI) / 180)},${-118 * Math.cos((6 * tick * Math.PI) / 180)} Z`} fill={C.tickerRed} opacity={0.35 * fadeIn(f, tOn, 12)} />
            <circle r={10} fill={C.tickerRed} />
          </g>
          <Motes f={f} seed={43} n={12} color={C.windowGlow} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S58 Brockman quits; a chaotic weekend (139-140)
const WZ = [960, 3600];
const wkK = (T: T) =>
  moves([
    at(0, WZ[0], 520, 1.0),
    at(T.find(139, "Greg") - 20, WZ[0] + 100, 500, 1.15, 60),
    at(T.find(139, "protest") - 20, WZ[0] + 260, 520, 1.05, 60),
    at(T.s(140) - 10, WZ[1], 500, 0.98, 32),
    at(T.find(140, "interim") - 20, WZ[1] - 160, 480, 1.15, 60),
    at(T.find(140, "investors") - 20, WZ[1] + 200, 500, 1.0, 60),
  ]);
const Weekend: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = wkK(T);
  const tPr = T.find(139, "president");
  const tGr = T.find(139, "Greg");
  const tQu = T.find(139, "quit");
  const tPt = T.find(139, "protest");
  const tCh = T.find(140, "chaotic");
  const tCy = T.find(140, "cycled");
  const tTw = T.find(140, "two");
  const tIn = T.find(140, "investors");
  const tSc = T.find(140, "scrambled");
  const tBa = T.find(140, "back");
  const w = walker(f, tQu - 10, tPt + 70, WZ[0] - 60, WZ[0] + 640, 1.2);
  const greg: Act = { seed: 1401, expr: [[0, "neutral"], [tGr, "angry"], [tPt, "sad"]], gest: [[0, "carry"]], look: [[0, 0.5, 0], [tGr + 20, -0.4, -0.1], [tPt, 0.5, 0]], turn: [[0, 0.3]] };
  // two caretaker CEOs take the chair in turn
  const spin = (f - tCy) / 6;
  const who = f < tTw + 30 ? 0 : 1;
  const sitIn = clamp((f - tCy + 10) / 16);
  const ceo = (seed: number): Act => ({ seed, expr: [[0, "nervous"]], gest: [[0, "clasp"]], look: [[0, 0.3, 0]], turn: [[0, 0.2]] });
  // day and night cycle in the window through the weekend
  const cyc = clamp((f - tCh) / 300) * 2.2;
  const day = 0.5 + 0.5 * Math.cos(cyc * Math.PI * 2);
  const inv = (seed: number, i: number): Act => ({ seed, expr: [[0, "nervous"], [tSc + i * 6, "shocked"]], gest: [[0, "phone"], [tSc + i * 8, i % 2 ? "sides" : "phone"], [tBa, "point"]], look: [[0, i % 2 ? 0.5 : -0.5, 0]], turn: [[0, i % 2 ? 0.3 : -0.3]] });
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="wk" focus={1}>
        <Layer depth={0.05} name="sky">
          <rect x={-1400} y={-600} width={7000} height={1800} fill={mixHex(C.nightTop, C.skyDayTop, f > tCh ? day : 1)} />
          <circle cx={WZ[1] + 280} cy={tween(day, 0, 1, 520, 180)} r={56} fill={f > tCh && day < 0.4 ? C.moon : C.windowGlow} opacity={0.9} />
        </Layer>
        <Layer depth={0.85} name="room">
          {/* zone A: outside the hall */}
          <RoomBack id="wkw" f={f} wall={C.wallCream} panels="slats" lamps={6} night={f > tCh ? 0.6 * (1 - day) : 0} x0={WZ[1] - 1400} x1={WZ[1] + 1400} wins={[{ x: WZ[1] - 120, y: 90, w: 600, h: 420, cols: 3, rows: 2 }]}>
            <rect x={WZ[1] - 900} y={130} width={160} height={200} rx={8} fill={C.frameDark} />
            <rect x={WZ[1] - 888} y={142} width={136} height={176} fill={C.parchment} />
          </RoomBack>
        </Layer>
        <Layer depth={0.92} name="floor">
          <rect x={-1400} y={880} width={3200} height={800} fill={C.stone} />
          <rect x={-1400} y={880} width={3200} height={12} fill="#000" opacity={0.1} />
          <StreetDress id="wk-sd" f={f} x0={-1400} x1={1800} y={880} seed={11} s={0.72} night={f > tCh ? 1 - day : 0} kinds={["lamp", "bench", "bin", "bike", "post", "hydrant"]} />
          <g transform={`translate(${WZ[1]},0)`}><RoomFloor id="wkf" color={C.wood} dark={C.woodDark} kind="boards" /></g>
        </Layer>
        <Layer depth={1} name="action">
          {/* zone A: Brockman leaves the hall with his things */}
          <g transform={`translate(${WZ[0] - 420},885)`}><Hall f={f} s={1.0} id="wk-h" /></g>
          <Character design={BROCKMAN} act={greg} f={f} x={w.x} y={905} scale={1.2} walk={w.walk} rightProp={<g transform="translate(-40,-10)"><Box s={0.6} f={f} /></g>} />
          {/* zone B: the CEO chair that will not stay filled */}
          <g transform={`translate(${WZ[1] - 160},905)`}>
            <g transform={`scale(${Math.cos(spin) * (f > tCy && f < tCy + 60 ? 1 : 0) + (f <= tCy || f >= tCy + 60 ? 1 : 0)},1)`}>
              <ChairBack x={0} y={-45} s={1.3} office seat={C.leather} />
            </g>
            <g opacity={sitIn * (who === 0 ? 1 - clamp((f - tTw - 20) / 10) : 1)}>
              <Character design={who === 0 ? AX.exec1 : AX.exec3} act={ceo(1410 + who)} f={f} x={0} y={0} scale={1.15} />
            </g>
          </g>
          <Table3D x={WZ[1] - 160} y={900} w={460} h={120} color={C.woodDeep} top={C.woodDark} />
          {[AX.exec2, AX.board3, AX.founder2].map((d, i) => {
            const x = WZ[1] + 260 + i * 200 + Math.sin(f / 14 + i * 2) * 50 * clamp((f - tIn) / 20);
            return <Character key={d.id} design={d} act={inv(1420 + i, i)} f={f} x={x} y={905 + (i % 2) * 18} scale={1.1} facing={(Math.cos(f / 14 + i * 2) > 0 ? 1 : -1) as 1 | -1} walk={{ phase: f / 10 + i, amt: clamp((f - tIn) / 20) }} />;
          })}
          {/* a call bubble aimed at Sam, ringing */}
          <g transform={`translate(${WZ[1] + 820},300) scale(${popIn(f, tBa - 30, 20)})`}>
            <circle r={90} fill={C.chartUp} />
            <path d="M-34,-20 Q-34,-40 -14,-40 L0,-14 L-10,-4 Q0,14 14,22 L24,12 L46,28 Q46,46 26,46 Q-34,40 -34,-20 Z" fill={C.shirtWhite} transform="translate(-6,-6)" />
            {[0, 1].map((i) => <circle key={i} r={110 + i * 30 + ((f * 2) % 30)} fill="none" stroke={C.chartUp} strokeWidth={6} opacity={0.4 - i * 0.15} />)}
          </g>
          <Motes f={f} seed={45} n={12} color={C.windowGlow} />
        </Layer>
      </Camera>
      <Overlay>
        <Tag f={f} at={tPr + 10} hold={tPt - tPr + 30} text="Greg Brockman" k={k} {...headAt(w.x, 905, 1.2)} dx={1} dy={0} r={110} arrive="v" />
      </Overlay>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S59 Sunday night: Nadella opens a door (141-142)
const nadK = (T: T) =>
  moves([
    at(0, 960, 500, 1.0),
    at(T.find(141, "Satya") - 20, 1100, 500, 1.15, 60),
    at(T.find(141, "countermove") - 20, 1060, 480, 1.0, 60),
    at(T.find(142, "Greg") - 20, 1300, 500, 0.95, 70),
    at(T.find(142, "room") - 20, 1800, 470, 0.82, 80),
  ]);
const Nadella: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = nadK(T);
  const tSu = T.find(141, "Sunday");
  const tSa = T.find(141, "Satya");
  const tPu = T.find(141, "pulled");
  const tSt = T.find(141, "stunning");
  const tHi = T.find(142, "hired");
  const tSm = T.find(142, "Sam");
  const tGr = T.find(142, "Greg");
  const tLe = T.find(142, "lead");
  const tRo = T.find(142, "room");
  const tEm = T.find(142, "employee");
  const tFo = T.find(142, "followed");
  const door = E.inOutCubic(clamp((f - tPu + 10) / 40));
  const ws = walker(f, tHi, tLe + 20, 300, 1190, 1.15);
  const wg = walker(f, tGr - 20, tLe + 60, 120, 960, 1.15);
  const seats = clamp((f - tRo + 10) / 90);
  const nad: Act = { seed: 1501, expr: [[0, "neutral"], [tSa, "scheming"], [tSt, "happy"], [tHi, "joy"]], gest: [[0, "clasp"], [tPu - 10, "presentL"], [tHi + 30, "wave"], [tRo, "presentL"]], look: [[0, -0.6, 0], [tRo, 0.6, 0]], turn: [[0, -0.3]] };
  const sam: Act = { seed: 1502, expr: [[0, "sad"], [tHi, "happy"], [tLe, "joy"]], gest: [[0, "rest"], [tLe + 20, "wave"]], look: [[0, 0.6, 0]], turn: [[0, 0.3]] };
  const greg: Act = { seed: 1503, expr: [[0, "neutral"], [tGr, "happy"]], gest: [[0, "carry"]], look: [[0, 0.6, 0]], turn: [[0, 0.3]] };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="nd" focus={1}>
        <Layer depth={0.05} name="sky"><NightSky id="nd-sky" f={f} band={0.8} /></Layer>
        <Layer depth={0.4} name="city"><Skyline y={860} seed={91} color={mixHex(C.steelBlue, C.nightTop, 0.55)} lit f={f} x0={-1400} x1={5200} hmin={180} hmax={460} /></Layer>
        <Layer depth={1} name="ground">
          <rect x={-1400} y={880} width={6800} height={800} fill={mixHex(C.slate, C.nightTop, 0.4)} />
          {/* a broad glass building with a door, warm inside */}
          <g transform="translate(1800,880)">
            <rect x={-700} y={-760} width={1500} height={760} fill={mixHex(C.steelBlue, C.nightTop, 0.25)} />
            {Array.from({ length: 4 }, (_, r) => Array.from({ length: 9 }, (_, c) => <rect key={`${r}-${c}`} x={-670 + c * 162} y={-730 + r * 120} width={130} height={86} fill={rand(r * 9 + c, 5) < 0.5 ? C.windowGlow : shade(C.steelBlue, -0.3)} opacity={0.7} />))}
            {/* inside, a long table of empty seats lighting up */}
            <rect x={-560} y={-260} width={1300} height={260} fill={C.windowWarm} opacity={0.35} />
            {Array.from({ length: 12 }, (_, i) => (
              <g key={i} transform={`translate(${-500 + i * 104},-60)`} opacity={0.4 + 0.6 * clamp(seats * 1.6 - i * 0.05)}>
                <rect x={-30} y={-90} width={60} height={70} rx={14} fill={clamp(seats * 1.6 - i * 0.05) > 0.5 ? C.mustard : C.leather} />
                <rect x={-34} y={-24} width={68} height={16} rx={6} fill={C.woodDark} />
              </g>
            ))}
            <rect x={-560} y={-40} width={1300} height={40} fill={C.woodDeep} />
          </g>
          <Glow id="nd-door" x={-560 + 1800 - 180} y={700} r={260 * door} color={C.windowGlow} opacity={0.6 * door} />
          {/* the door itself, swinging open */}
          <g transform="translate(1060,880)">
            <rect x={-130} y={-330} width={260} height={330} fill={C.windowGlow} opacity={door} />
            <g transform={`translate(130,0) scale(${1 - 0.85 * door},1) translate(-130,0)`}>
              <rect x={-130} y={-330} width={260} height={330} fill={C.woodDark} />
              <circle cx={90} cy={-160} r={10} fill={C.brass} />
            </g>
            <rect x={-146} y={-346} width={292} height={16} fill={C.frameDark} />
          </g>
          <LightPool id="nd-lp" x={1060} y={900} rx={320 * door + 1} ry={40} color={C.windowGlow} o={0.4 * door} />
          <Character design={NADELLA} act={nad} f={f} x={1420} y={905} scale={1.15} facing={-1} />
          <Character design={BROCKMAN} act={greg} f={f} x={wg.x} y={915} scale={1.15} walk={wg.walk} rightProp={<g transform="translate(-40,-10)"><Box s={0.55} f={f} /></g>} />
          <Character design={SAM} act={sam} f={f} x={ws.x} y={905} scale={1.15} walk={ws.walk} />
          {/* staff following in a line */}
          {[AX.founder1, AX.scientist2, AX.user1, AX.founder4, AX.user3].map((d, i) => {
            const w = walker(f, tEm - 10 + i * 10, tFo + 80 + i * 10, -400 - i * 160, 420 - i * 150, 1.0);
            return <Character key={d.id} design={d} act={{ seed: 1510 + i, expr: [[0, "curious"], [tFo, "happy"]], gest: [[0, "rest"]], look: [[0, 0.6, 0]], turn: [[0, 0.3]] }} f={f} x={w.x} y={905 + (i % 2) * 16} scale={1.0} walk={w.walk} />;
          })}
          <Motes f={f} seed={47} n={14} color={C.windowGlow} />
        </Layer>
      </Camera>
      <Overlay>
        <Tag f={f} at={tSa - 4} hold={tSt - tSa + 40} text="Satya Nadella" k={k} {...headAt(1420, 905, 1.15)} dx={1} dy={0} r={110} arrive="v" />
      </Overlay>
    </AbsoluteFill>
  );
};

export const CH11: EShot[] = [
  { id: "call", first: 134, trans: () => ({ type: "push", dur: 30, x: 1100, y: 560, scaleA: 1.6, scaleB: 0.8 }), render: (f, T) => <Call f={f} T={T} /> },
  { id: "blog", first: 136, trans: () => ({ type: "whip", dur: 26, dir: -1 }), render: (f, T) => <Blog f={f} T={T} /> },
  { id: "weekend", first: 139, trans: () => ({ type: "whip", dur: 26, dir: 1 }), render: (f, T) => <Weekend f={f} T={T} /> },
  { id: "nadella", first: 141, trans: () => ({ type: "whip", dur: 26, dir: -1 }), render: (f, T) => <Nadella f={f} T={T} /> },
];
