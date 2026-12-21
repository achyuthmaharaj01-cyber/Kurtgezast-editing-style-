// Chapter 9: the investment empire: bottlenecks, fusion, fission, World, longevity, the paradox, subscribe. Sentences 108-121.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Camera, Layer } from "../../components/camera/Camera";
import { Character } from "../../components/character/Character";
import { Act } from "../../components/character/types";
import { Glow, Motes } from "../../components/fx/fx";
import { Coin } from "../../components/props/biz";
import { Hills, Sky, Skyline, Smoke } from "../../sets/kit";
import { C } from "../../style/tokens";
import { E, clamp, mixHex, rand, shade, spr, tween } from "../../lib/anim";
import { EShot, walker } from "./shot";
import { T, at, moves } from "./tl";
import { AX, SAM } from "./cast";
import { ChairBack, Table3D } from "../jensen/world";
import { NightSky, RoomBack, RoomFloor } from "../elon/sets";
import { ShareStack } from "../elon/things";
import { CoinTower } from "../elon/ch9";
import { DataHall, EyeScan, IrisOrb, MapScreen, Reactor, ShareTray, Tower, fadeIn, popIn } from "./props";
import { Laptop } from "./ch3";
import { CityFar, Dress, LabBench, Pavement, StreetDress } from "./dress";
import { Hall } from "./ch7";
import { Bot } from "./ch8";

/** A round icon badge. kind: bolt, chip, eye, heart. Origin = centre. */
const Badge: React.FC<{ kind: "bolt" | "chip" | "eye" | "heart"; s?: number }> = ({ kind, s = 1 }) => {
  const col = { bolt: C.mustard, chip: C.gpuGreen, eye: C.chrome, heart: C.royalRed }[kind];
  return (
    <g transform={`scale(${s})`}>
      <circle r={60} fill={C.nightTop} />
      <circle r={52} fill={shade(col, -0.35)} />
      {kind === "bolt" && <path d="M8,-36 L-20,6 L0,6 L-10,38 L22,-8 L2,-8 Z" fill={col} />}
      {kind === "chip" && (
        <g>
          <rect x={-24} y={-24} width={48} height={48} rx={6} fill={col} />
          {[-14, 0, 14].map((d) => <g key={d}><rect x={d - 3} y={-36} width={6} height={12} fill={col} /><rect x={d - 3} y={24} width={6} height={12} fill={col} /><rect x={-36} y={d - 3} width={12} height={6} fill={col} /><rect x={24} y={d - 3} width={12} height={6} fill={col} /></g>)}
        </g>
      )}
      {kind === "eye" && (
        <g>
          <path d="M-38,0 Q0,-34 38,0 Q0,34 -38,0 Z" fill={col} />
          <circle r={14} fill={C.irisGreen} />
          <circle r={6} fill={C.ink} />
        </g>
      )}
      {kind === "heart" && <path d="M0,30 C-40,4 -36,-30 -14,-30 C-4,-30 0,-22 0,-18 C0,-22 4,-30 14,-30 C36,-30 40,4 0,30 Z" fill={col} />}
    </g>
  );
};

// ───────────────────────────────────────── S46 the empire around every bottleneck (108-110)
const empK = (T: T) =>
  moves([
    at(0, 760, 540, 1.2),
    at(T.find(109, "empire") - 20, 960, 460, 1.0, 70),
    at(T.find(109, "bottleneck") - 20, 1060, 400, 1.15, 60),
    at(T.find(110, "backed") - 20, 1060, 380, 0.98, 80),
  ]);
const Empire: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = empK(T);
  const tSu = T.find(108, "surged");
  const tJu = T.find(108, "just");
  const tBu = T.find(109, "building");
  const tBo = T.find(109, "bottleneck");
  const tBa = T.find(110, "backed");
  const tCo = T.find(110, "companies");
  const map = fadeIn(f, tBu - 20, 30);
  const seeds = clamp((f - tBa + 10) / 140);
  const w = walker(f, tJu - 10, tBu + 30, 420, 620, 1.2);
  const sam: Act = { seed: 901, expr: [[0, "proud"], [tJu, "scheming"], [tBo, "earnest"], [tCo, "proud"]], gest: [[0, "rest"], [tBu + 30, "presentL"], [tBo, "point"], [tBa, "explainHi"], [tCo + 20, "hips"]], look: [[0, 0.6, 0], [tBu + 20, 0.6, -0.4]], turn: [[0, 0.3]] };
  const icons: { kind: "bolt" | "chip" | "eye" | "heart"; x: number; y: number }[] = [
    { kind: "bolt", x: 820, y: 220 }, { kind: "chip", x: 1300, y: 160 }, { kind: "eye", x: 1560, y: 360 }, { kind: "heart", x: 1000, y: 500 },
  ];
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="em" focus={1}>
        <Layer depth={0.85} name="room">
          <RoomBack id="emw" f={f} wall={C.wallGreen} panels="wainscot" lamps={4} night={0.25} x0={-900} x1={3000}>
            <g transform="translate(1180,350)" opacity={map}>
              <rect x={-580} y={-310} width={1160} height={620} rx={14} fill={C.frameDark} />
              <MapScreen w={1120} h={580} f={f} pins={0} seed={7} id="em-map" />
            </g>
            <Dress theme="corporate" f={f} id="em-d" x0={-900} x1={3000} seed={12} clear={[[580, 1780]]} night={0.25} />
          </RoomBack>
        </Layer>
        <Layer depth={0.92} name="floor"><RoomFloor id="emf" color={C.wood} dark={C.woodDark} kind="boards" night={0.2} /></Layer>
        <Layer depth={1} name="action">
          {/* the bottleneck badges, wired to one another */}
          {icons.map((ic, i) => {
            const o = popIn(f, tBo - 10 + i * 9, 0.25);
            const nx = icons[(i + 1) % 4];
            return (
              <g key={i}>
                <path d={`M${ic.x},${ic.y} L${nx.x},${nx.y}`} stroke={C.windowGlow} strokeWidth={4} strokeDasharray="12 10" opacity={0.6 * clamp(o)} />
                <g transform={`translate(${ic.x},${ic.y}) scale(${o})`}><Badge kind={ic.kind} /></g>
              </g>
            );
          })}
          {/* hundreds of seedlings popping up across the map */}
          {Array.from({ length: 140 }, (_, i) => {
            const x = 640 + rand(i, 1) * 1080;
            const y = 80 + rand(i, 2) * 540;
            const o = clamp(seeds * 1.4 - rand(i, 3) * 0.4);
            return o > 0 ? (
              <g key={i} transform={`translate(${x},${y}) scale(${E.outBack(o)})`}>
                <circle r={7} fill={C.windowGlow} opacity={0.9} />
                <path d="M0,-2 Q-8,-14 -14,-10 Q-8,-4 0,-2 Z M0,-2 Q8,-16 14,-12 Q8,-4 0,-2 Z" fill={C.pineLight} />
              </g>
            ) : null;
          })}
          <Character design={SAM} act={sam} f={f} x={w.x} y={905} scale={1.2} walk={w.walk} />
          <g transform="translate(60,880)"><Hall f={f} s={0.5} id="em-h" /></g>
          <Motes f={f} seed={21} n={14} color={C.windowGlow} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S47 clean power: fusion, fission (111-113)
const PZ = [960, 3400];
const fusK = (T: T) =>
  moves([
    at(0, PZ[0], 500, 1.05),
    at(T.find(111, "power") - 20, PZ[0] + 200, 480, 1.0, 50),
    at(T.find(112, "invested") - 20, PZ[0] + 520, 460, 1.15, 70),
    at(T.find(112, "Helion") - 20, PZ[0] + 600, 420, 1.3, 60),
    at(T.s(113) - 10, PZ[1], 500, 1.05, 34),
    at(T.find(113, "stepping") - 20, PZ[1] - 120, 520, 1.2, 60),
  ]);
const Fusion: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = fusK(T);
  const tNe = T.find(111, "need");
  const tPo = T.find(111, "power");
  const tIn = T.find(112, "invested");
  const tFu = T.find(112, "fusion");
  const tCh = T.find(113, "chaired");
  const tFi = T.find(113, "fission");
  const tSt = T.find(113, "stepping");
  const tAv = T.find(113, "avoid");
  const hungry = 0.4 + 0.6 * Math.abs(Math.sin(f / 14));
  const flow = clamp((f - tIn + 10) / 60);
  const on = clamp((f - tFu + 20) / 60);
  const off = walker(f, tSt, tSt + 80, PZ[1] + 260, PZ[1] - 360, 1.2);
  const down = clamp((f - tSt + 4) / 24);
  const sam: Act = { seed: 911, expr: [[0, "curious"], [tPo, "earnest"], [tIn, "scheming"], [tFu, "joy"]], gest: [[0, "rest"], [tNe, "think"], [tIn - 10, "present"], [tFu, "cheer"]], look: [[0, -0.6, 0], [tIn, 0.6, -0.2]], turn: [[0, -0.3], [tIn, 0.3]] };
  const samB: Act = { seed: 912, expr: [[0, "proud"], [tSt, "earnest"], [tAv, "happy"]], gest: [[0, "clasp"], [tSt, "rest"], [tAv, "wave"]], look: [[0, 0, 0], [tSt, -0.6, 0]], turn: [[0, 0], [tSt, -0.3]] };
  const brd = (seed: number): Act => ({ seed, expr: [[0, "neutral"], [tSt + 20, "curious"]], gest: [[0, "clasp"]], look: [[0, 0.4, 0], [tSt, 0.2, -0.2]], turn: [[0, 0.2]] });
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="fu" focus={1}>
        <Layer depth={0.05} name="sky"><Sky id="fu-sky" mode="dusk" f={f} sun={[2400, 560]} x0={-1400} x1={6000} clouds={6} /></Layer>
        <Layer depth={0.35} name="far"><Hills y={740} color={mixHex(C.mtnFarShade, C.duskBottom, 0.3)} seed={111} amp={120} x0={-1400} x1={6000} /></Layer>
        <Layer depth={1} name="ground">
          <rect x={-1400} y={880} width={7400} height={700} fill={mixHex(C.grass, C.duskBottom, 0.35)} />
          {/* zone A: a hungry data hall and its empty plug */}
          <g transform={`translate(${PZ[0] - 420},880)`}><DataHall s={1.6} f={f} on={0.3 + 0.7 * on} /></g>
          <path d={`M${PZ[0] - 120},820 C${PZ[0] + 60},820 ${PZ[0] + 120},${860} ${PZ[0] + 300},860`} stroke={C.teeBlack} strokeWidth={14} fill="none" />
          <g transform={`translate(${PZ[0] + 300},860)`}>
            <rect x={-10} y={-20} width={40} height={40} rx={8} fill={C.steelDark} />
            <rect x={30} y={-12} width={20} height={6} fill={C.chrome} /><rect x={30} y={6} width={20} height={6} fill={C.chrome} />
          </g>
          <g transform={`translate(${PZ[0] - 420},520)`} opacity={(1 - on) * fadeIn(f, tNe - 10, 20)}>
            <rect x={-40} y={-24} width={80} height={48} rx={8} fill={C.teeBlack} />
            <rect x={40} y={-10} width={8} height={20} rx={3} fill={C.teeBlack} />
            <rect x={-32} y={-16} width={64 * (0.2 * hungry)} height={32} rx={5} fill={C.tickerRed} />
          </g>
          {/* the fusion reactor, lit by the investment */}
          <g transform={`translate(${PZ[0] + 760},500)`}>
            <Reactor s={1.4} f={f} on={on} id="fu-r" />
          </g>
          <path d={`M${PZ[0] + 360},860 L${PZ[0] + 560},860 L${PZ[0] + 640},640`} stroke={C.steelDark} strokeWidth={16} fill="none" opacity={fadeIn(f, tFu, 30)} />
          {Array.from({ length: 10 }, (_, i) => {
            const p = ((f - tIn + i * 9) % 60) / 60;
            return flow > 0 && flow < 1 ? <g key={i} transform={`translate(${tween(p, 0, 1, PZ[0] + 140, PZ[0] + 700)},${tween(p, 0, 1, 700, 520) - Math.sin(p * Math.PI) * 140})`}><Coin r={20} spin={f * 0.3 + i} /></g> : null;
          })}
          <Character design={SAM} act={sam} f={f} x={PZ[0] + 60} y={905} scale={1.2} />
          {/* zone B: the fission plant and its boardroom chair */}
          <g transform={`translate(${PZ[1] + 700},880)`}>
            <path d="M-160,0 Q-110,-200 -140,-340 L140,-340 Q110,-200 160,0 Z" fill={C.chrome} />
            <Smoke x={0} y={-350} f={f} s={1.2} />
            <g transform="translate(300,0)">
              <rect x={-140} y={-200} width={280} height={200} fill={C.sandstone} />
              <path d="M-140,-200 A140,120 0 0 1 140,-200 Z" fill={C.shirtWhite} />
            </g>
          </g>
          <ChairBack x={PZ[1] + 260} y={790} s={1.05} office seat={C.leather} />
          {[PZ[1] - 40, PZ[1] + 560].map((x, i) => <ChairBack key={i} x={x} y={790} s={0.95} office seat={C.leather} />)}
          <Character design={AX.board1} act={brd(913)} f={f} x={PZ[1] - 40} y={850} scale={1.1} legs={false} />
          <Character design={AX.board3} act={brd(914)} f={f} x={PZ[1] + 560} y={850} scale={1.1} legs={false} />
          <Character design={SAM} act={samB} f={f} x={f < tSt ? PZ[1] + 260 : off.x} y={tween(down, 0, 1, 850, 905)} scale={1.2} legs={down > 0.5} walk={f < tSt ? undefined : off.walk} />
          <Table3D x={PZ[1] + 260} y={930} w={1000} d={120} h={170} color={C.woodDeep} top={C.wood} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S48 bots flood the web; the orb checks who's human (114-116)
const WZ = [960, 3400];
const worldK = (T: T) =>
  moves([
    at(0, WZ[0], 520, 1.05),
    at(T.find(114, "bots") - 20, WZ[0], 480, 0.92, 70),
    at(T.s(115) - 10, WZ[1] - 200, 480, 1.0, 34),
    at(T.find(115, "Tools") - 10, WZ[1] - 120, 470, 1.1, 60),
    at(T.find(115, "Worldcoin") - 10, WZ[1] - 80, 480, 1.16, 50),
    at(T.find(115, "called") - 10, WZ[1] - 40, 500, 1.02, 60),
    at(T.find(116, "orbs") - 20, WZ[1] + 200, 520, 1.15, 60),
    at(T.find(116, "irises") - 20, WZ[1] + 420, 470, 1.6, 50),
    at(T.find(116, "real") - 20, WZ[1] + 260, 520, 1.15, 50),
  ]);
const World: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = worldK(T);
  const tFl = T.find(114, "flood");
  const tBo = T.find(114, "bots");
  const tCo = T.find(115, "co-founded");
  const tWo = T.find(115, "World");
  const tSi = T.find(116, "silver");
  const tSc = T.find(116, "scan");
  const tIr = T.find(116, "irises");
  const tVe = T.find(116, "verify");
  const flood = clamp((f - tFl + 10) / 120);
  const globe = popIn(f, tCo - 10, 0.25);
  const scan = clamp((f - tSc) / 60);
  const ok = popIn(f, tVe, 0.3);
  const user = (seed: number, d: number): Act => ({ seed, expr: [[0, "curious"], [tFl + d, "shocked"], [tBo + 40, "nervous"]], gest: [[0, "phone"], [tFl + d, "sides"]], look: [[0, 0.2, 0.5], [tFl, 0, -0.6]], turn: [[0, 0]] });
  const sam: Act = { seed: 921, expr: [[0, "earnest"], [tCo, "proud"], [tSi, "happy"]], gest: [[0, "rest"], [tCo, "presentL"], [tSi, "present"]], look: [[0, 0.6, -0.2]], turn: [[0, 0.3]] };
  const person: Act = { seed: 922, expr: [[0, "curious"], [tSc, "neutral"], [tVe + 10, "joy"]], gest: [[0, "rest"], [tVe + 10, "cheer"]], look: [[0, 0.7, -0.1]], turn: [[0, 0.4]] };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="wd" focus={1}>
        <Layer depth={0.05} name="sky"><NightSky id="wd-sky" f={f} band={0.6} /></Layer>
        <Layer depth={0.2} name="cityfar"><CityFar id="wd-cf" f={f} y={860} x0={-1400} x1={6000} seed={9} color={mixHex(C.steelBlue, C.nightTop, 0.6)} night={1} /></Layer>
        <Layer depth={0.4} name="city"><Skyline y={880} seed={66} color={mixHex(C.steelBlue, C.nightTop, 0.5)} lit f={f} x0={-1400} x1={6000} hmin={160} hmax={440} /></Layer>
        <Layer depth={1} name="ground">
          <rect x={-1400} y={880} width={7400} height={700} fill={mixHex(C.slate, C.nightTop, 0.4)} />
          <Pavement x0={-1400} x1={6000} y={860} h={0} night={1} />
          <g transform="translate(0,-20)"><StreetDress id="wd-st" f={f} x0={-1400} x1={6000} y={880} seed={4} night={1} s={0.7} clear={[[WZ[0] - 560, WZ[0] + 560], [WZ[1] - 760, WZ[1] - 280]]} /></g>
          {/* zone A: a giant screen of the internet spilling bots */}
          <g transform={`translate(${WZ[0]},380)`}>
            <rect x={-520} y={-300} width={1040} height={600} rx={20} fill={C.teeBlack} />
            <rect x={-490} y={-270} width={980} height={540} rx={10} fill={mixHex(C.nightTop, C.steelBlue, 0.3)} />
            {Array.from({ length: 4 }, (_, i) => <rect key={i} x={-440} y={-220 + i * 120} width={880} height={90} rx={14} fill={C.shirtWhite} opacity={0.12} />)}
            {Array.from({ length: 18 }, (_, i) => {
              const o = clamp(flood * 2 - rand(i, 3));
              return <g key={i} transform={`translate(${-420 + (i % 6) * 168},${-160 + Math.floor(i / 6) * 150}) scale(${0.45 * E.outBack(o)})`}><Bot f={f} seed={i} color={[C.chrome, C.steel, C.tickerRed][i % 3]} /></g>;
            })}
          </g>
          {Array.from({ length: 16 }, (_, i) => {
            const p = clamp(flood * 1.6 - rand(i, 5) * 0.6);
            const x = WZ[0] - 500 + rand(i, 6) * 1000 + (rand(i, 7) - 0.5) * 900 * p;
            const y = tween(p, 0, 1, 600, 905);
            return p > 0 ? <g key={i} transform={`translate(${x},${y})`}><Bot f={f} s={0.6} seed={i} color={[C.chrome, C.steel, C.tickerRed][i % 3]} /></g> : null;
          })}
          {[AX.user1, AX.user3, AX.kid2].map((d, i) => <Character key={d.id} design={d} act={user(923 + i, i * 6)} f={f} x={WZ[0] - 760 + i * 760} y={905} scale={d.kind === "child" ? 1.0 : 1.1} />)}
          {/* zone B: a new globe, and the silver orb */}
          <g transform={`translate(${WZ[1] - 520},440) scale(${globe})`}>
            <circle r={180} fill={C.screenBlue} />
            <path d="M-120,-60 Q-40,-140 30,-90 Q70,-40 0,0 Q-70,40 -120,-20 Z M50,50 Q130,20 150,80 Q100,140 40,100 Z" fill={C.grass} />
            <ellipse rx={240} ry={60} fill="none" stroke={C.chrome} strokeWidth={6} transform={`rotate(${-18 + 3 * Math.sin(f / 40)})`} />
          </g>
          <Character design={SAM} act={sam} f={f} x={WZ[1] - 120} y={905} scale={1.2} />
          <g transform={`translate(${WZ[1] + 300},905)`} opacity={fadeIn(f, tSi - 20, 20)}><IrisOrb s={1.0} f={f} scan={scan} id="wd-o" /></g>
          <Character design={AX.user2} act={person} f={f} x={WZ[1] + 600} y={905} scale={1.15} facing={-1} />
          {/* the iris, close, with a scanning grid */}
          <g transform={`translate(${WZ[1] + 460},300)`} opacity={fadeIn(f, tIr - 20, 20) * (1 - fadeIn(f, tVe + 40, 30))}>
            <EyeScan r={130} f={f} scan={scan} iris={C.irisBrown ?? C.irisGreen} />
          </g>
          <g transform={`translate(${WZ[1] + 600},440) scale(${ok})`}>
            <circle r={52} fill={C.chartUp} />
            <path d="M-24,0 L-6,20 L26,-18" stroke={C.shirtWhite} strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S49 longevity, and the forum company goes public (117)
const LZ = [960, 3300];
const lonK = (T: T) =>
  moves([
    at(0, LZ[0], 500, 1.1),
    at(T.find(117, "Retro") - 20, LZ[0] + 80, 470, 1.22, 60),
    at(T.find(117, "stake") - 20, LZ[1], 500, 1.05, 34),
    at(T.find(117, "public") - 20, LZ[1] + 100, 460, 1.2, 50),
  ]);
const Longevity: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = lonK(T);
  const tLo = T.find(117, "longevity");
  const tSt = T.find(117, "stake");
  const tRe = T.find(117, "Reddit");
  const tPu = T.find(117, "public");
  const ring = fadeIn(f, tPu - 20, 10);
  const swing = ring * 24 * Math.sin(f / 4);
  const sam: Act = { seed: 931, expr: [[0, "curious"], [tLo, "happy"]], gest: [[0, "think"], [tLo + 20, "presentL"]], look: [[0, 0.6, -0.2]], turn: [[0, 0.3]] };
  const samB: Act = { seed: 932, expr: [[0, "earnest"], [tPu, "joy"]], gest: [[0, "hold"], [tPu, "cheer"]], look: [[0, 0.6, -0.4]], turn: [[0, 0.3]], hop: [tPu + 10] };
  const sci: Act = { seed: 933, expr: [[0, "curious"], [tLo, "happy"]], gest: [[0, "explain"]], look: [[0, -0.6, -0.2]], turn: [[0, -0.3]] };
  const staff = (seed: number, d: number): Act => ({ seed, expr: [[0, "happy"], [tPu + d, "joy"]], gest: [[0, "rest"], [tPu + d, "cheer"]], look: [[0, 0, -0.4]], turn: [[0, 0]], hop: [tPu + d + 8] });
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="lo" focus={1}>
        <Layer depth={0.85} name="room">
          <RoomBack id="low" f={f} wall={C.wallCream} panels="slats" lamps={4} x0={-900} x1={5000}>
            <Dress theme="lab" f={f} id="lo-d" x0={-900} x1={5000} seed={13} clear={[[LZ[0] - 120, LZ[0] + 640], [LZ[1] - 500, LZ[1] + 500]]} />
            <LabBench id="lo-lb" x={LZ[1] - 760} f={f} seed={4} />
          </RoomBack>
        </Layer>
        <Layer depth={0.92} name="floor"><RoomFloor id="lof" color={C.stageMid} dark={C.stageDark} kind="tiles" x0={-900} x1={5000} /></Layer>
        <Layer depth={1} name="action">
          {/* zone A: a glowing double helix in a lab */}
          <g transform={`translate(${LZ[0] + 260},420)`}>
            <Glow id="lo-h" x={0} y={0} r={360} color={C.screenGlow} opacity={0.35} />
            {Array.from({ length: 18 }, (_, i) => {
              const y = -300 + i * 36;
              const a = f * 0.05 + i * 0.5;
              const x1 = Math.sin(a) * 120;
              const x2 = -x1;
              return (
                <g key={i}>
                  <line x1={x1} y1={y} x2={x2} y2={y} stroke={C.chrome} strokeWidth={5} opacity={0.5} />
                  <circle cx={x1} cy={y} r={14} fill={C.teal} opacity={0.5 + 0.5 * Math.cos(a)} />
                  <circle cx={x2} cy={y} r={14} fill={C.royalRed} opacity={0.5 - 0.5 * Math.cos(a) + 0.3} />
                </g>
              );
            })}
          </g>
          <Table3D x={LZ[0] + 260} y={930} w={700} d={110} h={190} color={C.steelDark} top={C.chrome}>
            {[-200, 0, 200].map((x, i) => <g key={i} transform={`translate(${x},-60)`}><rect x={-16} y={-70} width={32} height={70} rx={10} fill={[C.teal, C.mustard, C.royalRed][i]} opacity={0.75} /></g>)}
          </Table3D>
          <Character design={SAM} act={sam} f={f} x={LZ[0] - 360} y={905} scale={1.2} />
          <Character design={AX.scientist1} act={sci} f={f} x={LZ[0] + 760} y={905} scale={1.15} facing={-1} />
          {[AX.user1, AX.founder2, AX.user3].map((d, i) => <Character key={d.id} design={d} act={staff(934 + i, i * 5)} f={f} x={[LZ[1] - 150, LZ[1] + 30, LZ[1] + 380][i]} y={660} scale={0.95} legs={false} />)}
          {/* zone B: a balcony with a big bell, forum staff cheering */}
          <g transform={`translate(${LZ[1] + 200},0)`}>
            <rect x={-520} y={560} width={1040} height={40} rx={10} fill={C.woodDark} />
            {Array.from({ length: 12 }, (_, i) => <rect key={i} x={-500 + i * 90} y={600} width={14} height={200} fill={C.woodDark} />)}
            <rect x={-520} y={790} width={1040} height={30} rx={10} fill={C.woodDark} />
            <g transform={`translate(0,250) rotate(${swing})`}>
              <rect x={-8} y={-120} width={16} height={60} fill={C.steelDark} />
              <path d="M-90,60 Q-90,-70 0,-70 Q90,-70 90,60 L110,90 L-110,90 Z" fill={C.brass} />
              <circle cy={100} r={20} fill={C.brassDark} />
            </g>
            {ring > 0 && [0, 1, 2].map((i) => <path key={i} d={`M${-150 - i * 40},${200 - i * 20} Q${-180 - i * 40},250 ${-150 - i * 40},${300 + i * 20} M${150 + i * 40},${200 - i * 20} Q${180 + i * 40},250 ${150 + i * 40},${300 + i * 20}`} stroke={C.windowGlow} strokeWidth={8} fill="none" opacity={ring * (0.5 + 0.5 * Math.sin(f / 5 - i))} strokeLinecap="round" />)}
          </g>
          <g transform={`translate(${LZ[1] - 520},905)`} opacity={fadeIn(f, tSt - 20, 20)}><ShareStack s={1} n={Math.round(4 + 6 * clamp((f - tRe) / 60))} /></g>
          <Character design={SAM} act={samB} f={f} x={LZ[1] - 760} y={905} scale={1.2} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S50 the paradox: an empty tray, a small salary, a tower of bets (118-120)
const parK = (T: T) =>
  moves([
    at(0, 960, 520, 1.05),
    at(T.find(118, "stunned") - 20, 960, 500, 1.15, 50),
    at(T.s(119) - 10, 760, 560, 1.4, 60),
    at(T.find(119, "salary") - 20, 900, 580, 1.5, 60),
    at(T.s(120) - 10, 1120, 420, 0.9, 90),
    at(T.find(120, "billion") - 20, 1200, 380, 0.85, 70),
    at(T.find(120, "2026") - 10, 1260, 420, 0.95, 60),
  ]);
const Paradox: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = parK(T);
  const tPa = T.find(118, "paradox");
  const tSt = T.find(118, "stunned");
  const tNo = T.find(119, "no");
  const tEq = T.find(119, "equity");
  const tSa = T.find(119, "salary");
  const tBe = T.find(120, "bets");
  const tMu = T.find(120, "multi-billionaire");
  const tFo = T.find(120, "Forbes");
  const tower = clamp((f - tBe + 10) / 160);
  const coin = popIn(f, tSa - 10, 0.3);
  const sam: Act = { seed: 941, expr: [[0, "neutral"], [tEq, "earnest"], [tSa, "happy"], [tBe, "scheming"], [tMu, "proud"]], gest: [[0, "rest"], [tNo - 10, "shrug"], [tSa, "show"], [tBe, "presentL"], [tMu + 20, "hips"]], look: [[0, -0.4, 0.4], [tSa, -0.2, 0.3], [tBe, 0.6, -0.7]], turn: [[0, -0.2], [tBe, 0.3]] };
  const trader = (seed: number, d: number): Act => ({ seed, expr: [[0, "neutral"], [tSt + d, "shocked"], [tMu + d, "shocked"]], gest: [[0, "phone"], [tSt + d, "sides"], [tFo, "point"]], look: [[0, -0.5, 0], [tBe, 0.4, -0.8]], turn: [[0, -0.3]] });
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="pa" focus={1}>
        <Layer depth={0.05} name="sky"><Sky id="pa-sky" mode="dusk" f={f} sun={[1900, 520]} clouds={5} /></Layer>
        <Layer depth={0.4} name="city"><Skyline y={880} seed={77} color={mixHex(C.steelBlue, C.duskBottom, 0.35)} f={f} hmin={200} hmax={520} /></Layer>
        <Layer depth={1} name="ground">
          <rect x={-1400} y={880} width={4800} height={700} fill={C.stone} />
          <Pavement x0={-1400} x1={3400} y={900} h={20} color={mixHex(C.stone, C.duskBottom, 0.2)} />
          <StreetDress id="pa-sd" f={f} x0={-1400} x1={3400} y={892} seed={13} s={0.6} night={0.3} kinds={["lamp", "bench", "bin", "hydrant", "post", "bollards"]} />
          {/* the empty share tray from the start, with one small coin of salary */}
          <g transform="translate(700,905)">
            <rect x={-120} y={-200} width={240} height={200} rx={8} fill={C.woodDeep} />
            <g transform="translate(0,-200)"><ShareTray s={1} n={0} /></g>
            <g transform={`translate(0,-330) scale(${coin})`}><Coin r={34} /></g>
            <Glow id="pa-c" x={0} y={-330} r={120} color={C.brassLight} opacity={0.4 * coin} />
          </g>
          <Character design={SAM} act={sam} f={f} x={980} y={905} scale={1.2} />
          {/* the tower of outside bets */}
          <g transform="translate(1520,905)">
            <CoinTower n={Math.round(4 + 70 * tower)} r={90} glow={tower} />
          </g>
          {[AX.exec1, AX.exec2, AX.exec3].map((d, i) => <Character key={d.id} design={d} act={trader(942 + i, i * 6)} f={f} x={1900 + i * 170} y={905} scale={1.1} facing={-1} />)}
          <Motes f={f} seed={23} n={14} color={C.windowGlow} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S51 subscribe (121): a button and a bell, no words
const subK = (T: T) =>
  moves([
    at(0, 960, 540, 1.0),
    at(T.find(121, "subscribe") - 20, 960, 520, 1.12, 60),
  ]);
const Subscribe: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = subK(T);
  const tSu = T.find(121, "subscribe");
  const tMi = T.find(121, "miss");
  const press = clamp((f - tSu - 10) / 8) * (1 - clamp((f - tSu - 24) / 8));
  const done = f > tSu + 20 ? 1 : 0;
  const bell = fadeIn(f, tMi - 30, 10);
  const swing = bell * 18 * Math.sin(f / 3.5) * Math.exp(-Math.max(0, f - tMi) / 120);
  const hand = E.inOutCubic(clamp((f - tSu + 40) / 40));
  const sam: Act = { seed: 951, expr: [[0, "happy"], [tSu, "joy"]], gest: [[0, "wave"], [tSu - 10, "presentL"], [tMi, "cheer"]], look: [[0, 0.6, -0.2], [tMi, 0, -0.1]], turn: [[0, 0.3]] };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="su" focus={1}>
        <Layer depth={0.85} name="room">
          <RoomBack id="suw" f={f} wall={C.wallCream} panels="wainscot" lamps={4}>
            <Dress theme="home" f={f} id="su-d" x0={-900} x1={3000} seed={14} clear={[[720, 1480]]} />
          </RoomBack>
        </Layer>
        <Layer depth={0.92} name="floor"><RoomFloor id="suf" color={C.wood} dark={C.woodDark} kind="boards" /></Layer>
        <Layer depth={1} name="action">
          <g transform="translate(1100,430)">
            <rect x={-260} y={-80 + 6} width={520} height={160} rx={80} fill="#000" opacity={0.2} />
            <rect x={-260} y={-80 + press * 6} width={520} height={160} rx={80} fill={done ? C.greyCloth : C.cola} />
            {/* a little person and a plus, no words */}
            <g transform={`translate(-110,${press * 6})`}>
              <circle cy={-18} r={22} fill={C.shirtWhite} />
              <path d="M-40,44 Q-40,6 0,6 Q40,6 40,44 Z" fill={C.shirtWhite} />
            </g>
            <g transform={`translate(90,${press * 6})`} opacity={1 - done}>
              <rect x={-12} y={-44} width={24} height={88} rx={10} fill={C.shirtWhite} />
              <rect x={-44} y={-12} width={88} height={24} rx={10} fill={C.shirtWhite} />
            </g>
            <g transform={`translate(90,${press * 6})`} opacity={done}>
              <path d="M-36,0 L-10,26 L38,-26" stroke={C.shirtWhite} strokeWidth={18} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </g>
          </g>
          {/* the bell */}
          <g transform={`translate(1520,430) rotate(${swing})`} opacity={fadeIn(f, tSu, 20)}>
            <circle r={90} fill={C.mustard} opacity={0.25} />
            <path d="M-50,40 Q-50,-50 0,-56 Q50,-50 50,40 L64,56 L-64,56 Z" fill={C.mustard} />
            <circle cy={72} r={14} fill={shade(C.mustard, -0.2)} />
            <rect x={-6} y={-74} width={12} height={20} rx={6} fill={shade(C.mustard, -0.2)} />
          </g>
          {bell > 0 && [0, 1].map((i) => <path key={i} d={`M${1400 - i * 30},${360 - i * 20} Q${1380 - i * 30},430 ${1400 - i * 30},${500 + i * 20} M${1640 + i * 30},${360 - i * 20} Q${1660 + i * 30},430 ${1640 + i * 30},${500 + i * 20}`} stroke={C.mustard} strokeWidth={8} fill="none" strokeLinecap="round" opacity={bell * (0.5 + 0.5 * Math.sin(f / 4 - i))} />)}
          {/* a pointing hand cursor that presses the button */}
          <g transform={`translate(${tween(hand, 0, 1, 1500, 1060)},${tween(hand, 0, 1, 900, 470) + press * 10})`}>
            <path d="M0,0 L0,-70 Q0,-84 12,-84 Q24,-84 24,-70 L24,-30 L54,-26 Q70,-22 68,-4 L62,40 Q58,60 38,60 L10,60 Q-6,60 -14,46 L-34,12 Q-40,0 -30,-6 Q-20,-12 -10,0 Z" fill={C.shirtWhite} stroke={C.inkSoft} strokeWidth={4} transform="translate(0,84)" />
          </g>
          <Character design={SAM} act={sam} f={f} x={520} y={905} scale={1.25} />
          <Motes f={f} seed={25} n={12} color={C.windowGlow} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

export const CH9: EShot[] = [
  { id: "empire", first: 108, trans: () => ({ type: "whip", dur: 26, dir: 1 }), render: (f, T) => <Empire f={f} T={T} /> },
  { id: "fusion", first: 111, trans: () => ({ type: "whip", dur: 26, dir: -1 }), render: (f, T) => <Fusion f={f} T={T} /> },
  { id: "world", first: 114, trans: () => ({ type: "whip", dur: 26, dir: 1 }), render: (f, T) => <World f={f} T={T} /> },
  { id: "longevity", first: 117, trans: () => ({ type: "whip", dur: 26, dir: -1 }), render: (f, T) => <Longevity f={f} T={T} /> },
  { id: "paradox", first: 118, trans: () => ({ type: "whip", dur: 26, dir: 1 }), render: (f, T) => <Paradox f={f} T={T} /> },
  { id: "subscribe", first: 121, trans: () => ({ type: "whip", dur: 26, dir: -1 }), render: (f, T) => <Subscribe f={f} T={T} /> },
];

export { Tower, spr, Laptop };
