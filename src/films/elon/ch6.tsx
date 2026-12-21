// Chapter 6: Tesla. The suicidal move, golf carts, the founders' garage, the chairman, the master
// plan, the bleeding, the worst year begins. Sentences 70-85.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Camera, Layer } from "../../components/camera/Camera";
import { Character } from "../../components/character/Character";
import { Act } from "../../components/character/types";
import { Glow, Motes } from "../../components/fx/fx";
import { Cash } from "../../components/props/biz";
import { Hills, Plant, Rain, Sky, SkyMix, Skyline, Street } from "../../sets/kit";
import { C, SPR } from "../../style/tokens";
import { E, clamp, mixHex, rand, shade, spr, tween } from "../../lib/anim";
import { EShot, walker } from "./shot";
import { T, at, moves } from "./tl";
import { CrossOut, Overlay, Tag, headAt } from "../buffett/sets";
import { EBERHARD, ELON_00S, ELON_EXEC, EX, TARPENNING } from "./cast";
import { Beam, ChairBack, Haze, LightPool, Monitor, Palm, Papers, ScreenArt, Table3D } from "../jensen/world";
import { Briefcase, EV, GolfCart, PriceTag, RobotArm } from "./things";
import { CityView, RoomBack, RoomFloor } from "./sets";
import { seatY } from "./ch1";

/** Cylindrical battery cell. Origin = centre. */
const Cell: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <rect x={-14} y={-34} width={28} height={68} rx={6} fill={C.teal} />
    <rect x={-14} y={-34} width={28} height={12} rx={5} fill={C.steel} />
    <rect x={-6} y={-40} width={12} height={8} rx={3} fill={C.steel} />
    <rect x={-14} y={-20} width={8} height={50} fill="#FFF" opacity={0.2} />
  </g>
);

/** A battery meter (4 bars). */
const Meter: React.FC<{ v: number }> = ({ v }) => (
  <g>
    <rect x={-60} y={-30} width={120} height={60} rx={10} fill={C.teeBlack} />
    <rect x={60} y={-12} width={10} height={24} rx={3} fill={C.teeBlack} />
    {[0, 1, 2, 3].map((i) => <rect key={i} x={-50 + i * 27} y={-20} width={22} height={40} rx={4} fill={i < Math.ceil(v * 4 - 0.01) ? (v < 0.3 ? C.tickerRed : C.chartUp) : C.teeCharcoal} />)}
  </g>
);

// ───────────────────────────────────────── S32 reckless, the junkyard, golf carts (70-72)
const HW = 3300; // highway part of the world
const cartK = (T: T) =>
  moves([
    at(0, 900, 520, 1.25),
    at(T.find(70, "next") - 10, 900, 560, 1.4, 50),
    at(T.s(71) - 10, 1100, 480, 1.0, 60),
    at(T.s(72) - 16, HW, 520, 1.02, 70),
    at(T.find(72, "range") - 20, HW + 200, 560, 1.3, 50),
  ]);

const GolfCarts: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = cartK(T);
  const tS = T.find(70, "suicidal");
  const tGC = T.find(72, "golf");
  const tR = T.find(72, "range");
  const elon: Act = {
    seed: 601,
    expr: [[0, "proud"], [T.find(70, "next"), "scheming"], [tS, "joy"]],
    gest: [[0, "hips"], [T.find(70, "next"), "present"], [tS, "cheer"]],
    look: [[0, 0.6, 0], [tS, 0, -0.3]],
    turn: [[0, 0.4], [tS, 0]],
    hop: [tS + 4],
  };
  const critic = (seed: number, d: number): Act => ({ seed, expr: [[0, "curious"], [tS + d, "shocked"]], gest: [[0, "fold"], [tS + d, "cheer"]], look: [[0, -0.8, 0]], turn: [[0, -0.5]], hop: [tS + d] });
  const cartX = HW - 700 + (f - T.s(72) + 40) * 1.4 * (1 - clamp((f - tR) / 40));
  const meter = 1 - clamp((f - tGC) / 70);
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="gc" focus={1}>
        <Layer depth={0.12} name="sky">
          <Sky id="gc-sky" mode="day" f={f} sun={[1500, 160]} x0={-1400} x1={3800} clouds={7} />
        </Layer>
        <Layer depth={0.35} name="far">
          <Hills y={600} color={mixHex(C.hill, C.sandstone, 0.3)} seed={66} amp={120} x0={-1400} x1={4400} />
          <Haze id="gc-h" y0={420} y1={640} color={C.skyDayBottom} o={0.35} x0={-1400} x1={4400} />
        </Layer>
        <Layer depth={0.8} name="junk">
          {/* the junkyard of failed car makers: rusty old cars, stacked */}
          <rect x={-1400} y={700} width={7000} height={500} fill={C.dirt} />
          {Array.from({ length: 9 }, (_, i) => (
            <g key={i} transform={`translate(${-200 + i * 260},${700 - (i % 3) * 70}) rotate(${(rand(i, 3) - 0.5) * 14})`} opacity={0.95}>
              <EV kind={i % 2 ? "gas" : "luxury"} s={0.55} color={mixHex([C.brick, C.teal, C.mustard, C.navyCloth][i % 4], C.dirt, 0.45)} />
            </g>
          ))}
          <rect x={-600} y={420} width={30} height={300} fill={C.steelDark} />
          {Array.from({ length: 8 }, (_, i) => <path key={i} d={`M${-600 + i * 300},560 L${-300 + i * 300},560`} stroke={C.steelDark} strokeWidth={4} strokeDasharray="12 10" />)}
        </Layer>
        <Layer depth={0.92} name="ground">
          <rect x={-1400} y={760} width={2400 + 1400} height={700} fill={mixHex(C.dirt, C.stone, 0.4)} />
          {/* the highway */}
          <rect x={2400} y={720} width={3000} height={700} fill={C.slate} />
          {Array.from({ length: 20 }, (_, i) => <rect key={i} x={2400 + i * 160 - ((f * 6) % 160)} y={860} width={80} height={8} fill={C.chalkLine} opacity={0.7} />)}
          <rect x={2400} y={712} width={3000} height={12} fill={C.steel} />
        </Layer>
        <Layer depth={1} name="action">
          <Character design={ELON_EXEC} act={elon} f={f} x={760} y={905} scale={1.3} />
          <Character design={EX.critic1} act={critic(602, 0)} f={f} x={1100} y={905} scale={1.26} facing={-1} />
          <Character design={EX.critic2} act={critic(603, 8)} f={f} x={1320} y={905} scale={1.26} facing={-1} />
          {/* gas cars zooming past */}
          {[0, 1, 2].map((i) => {
            const x = HW - 1200 + ((f * 22 + i * 900) % 2800);
            return (
              <g key={i} transform={`translate(${x},${820 + i * 6})`}>
                <EV kind="gas" s={1.4} color={[C.royalRed, C.blueprint, C.mustard][i]} roll={f * 22} />
                {[0, 1, 2].map((j) => <rect key={j} x={-560 - j * 60} y={-80 + j * 30} width={140} height={6} rx={3} fill={C.label} opacity={0.5} />)}
              </g>
            );
          })}
          {/* the slow electric golf cart */}
          <g transform={`translate(${cartX},930)`}>
            <GolfCart s={1.2} roll={cartX * 0.8} f={f} driver={C.skinPeach[0]} />
            <g transform="translate(0,-330)"><Meter v={meter} /></g>
          </g>
        </Layer>
        <Layer depth={1.4} name="fg">
          <rect x={P14(2240) - 130} y={-400} width={260} height={1800} fill={C.steelDark} />
          <Plant x={-300} y={1180} s={2} f={f} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};
const P14 = (wx: number) => 960 + (wx - 960) * 1.4;

// ───────────────────────────────────────── S33 the founders' garage (73-74)
const garK = (T: T) =>
  moves([
    at(0, 960, 540, 1.08),
    at(T.find(73, "Martin") - 20, 620, 480, 1.3, 50),
    at(T.find(73, "Marc") - 44, 1080, 520, 1.1, 50),
    at(T.find(74, "packing") - 10, 1100, 620, 1.35, 50),
    at(T.find(74, "sleek") - 10, 1500, 560, 1.06, 70),
  ]);

const Founders: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = garK(T);
  const tMa = T.find(73, "Martin");
  const tMc = T.find(73, "Marc");
  const tPk = T.find(74, "packing");
  const tF = T.find(74, "fast");
  const tSl = T.find(74, "sleek");
  const door = clamp((f - tF + 20) / 40);
  const drive = clamp((f - tSl - 20) / 60);
  const ebe: Act = {
    seed: 611,
    expr: [[0, "earnest"], [tMa, "happy"], [tF, "joy"]],
    gest: [[0, "think"], [tMa - 10, "presentL"], [tPk - 10, "carry"], [tF, "cheer"]],
    look: [[0, 0.6, 0.2], [tMa, 0, 0], [tPk, 0.6, 0.5]],
    turn: [[0, 0.4], [tMa, 0], [tPk, 0.5]],
    hop: [tF + 4],
  };
  const tar: Act = {
    seed: 612,
    expr: [[0, "curious"], [tMc, "happy"], [tF, "joy"]],
    gest: [[0, "fold"], [tMc - 10, "wave"], [tPk, "explain"], [tF, "cheer"]],
    look: [[0, -0.6, 0.2], [tMc, 0, 0], [tPk, -0.5, 0.5]],
    turn: [[0, -0.4], [tMc, 0]],
    hop: [tF + 10],
  };
  const carX = 1100 + drive * drive * 2200;
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="fd" focus={1}>
        <Layer depth={0.3} name="view">
          <Sky id="fd-sky" mode="day" f={f} sun={[2200, 160]} x0={600} x1={3400} clouds={4} />
          <rect x={600} y={600} width={2800} height={500} fill={C.slate} />
          {[1900, 2200, 2500].map((x, i) => <Palm key={x} x={x} y={620} s={0.7} f={f} seed={i + 30} />)}
        </Layer>
        <Layer depth={0.85} name="wall">
          <RoomBack id="fdw" f={f} wall={C.wallGreen} x0={-900} x1={1700} wins={[]} panels="brick" lamps={4}>
            {/* pegboard of tools and a big blueprint */}
            <g transform="translate(300,280)">
              <rect x={-260} y={-170} width={520} height={340} rx={8} fill={C.woodLight} />
              {Array.from({ length: 60 }, (_, i) => <circle key={i} cx={-240 + (i % 12) * 42} cy={-150 + Math.floor(i / 12) * 70} r={4} fill={C.woodDark} opacity={0.5} />)}
              <path d="M-200,-100 l30,120 l20,0 l30,-120 Z" fill={C.steel} />
              <rect x={-80} y={-120} width={16} height={180} rx={8} fill={C.royalRed} />
              <circle cx={80} cy={-40} r={50} fill="none" stroke={C.steelDark} strokeWidth={12} />
              <rect x={170} y={-130} width={20} height={200} rx={6} fill={C.mustard} />
            </g>
            <g transform="translate(1000,260)">
              <rect x={-220} y={-140} width={440} height={280} fill={C.blueprint} />
              <g stroke={C.blueprintLine} strokeWidth={4} fill="none">
                <path d="M-170,60 Q-150,-20 -60,-30 L80,-34 Q150,-20 170,40 Z" />
                <circle cx={-110} cy={70} r={32} />
                <circle cx={110} cy={70} r={32} />
                {Array.from({ length: 12 }, (_, i) => <circle key={i} cx={-75 + (i % 6) * 30} cy={(i < 6 ? 4 : 32)} r={11} />)}
                <path d="M-190,110 L190,110 M-190,102 L-190,118 M190,102 L190,118 M-200,-100 L-200,100" strokeWidth={2.5} />
              </g>
            </g>
          </RoomBack>
          {/* the roll-up garage door, opening */}
          <g transform="translate(1700,0)">
            <rect x={0} y={60} width={1400} height={640} fill={C.stageDark} opacity={0} />
            <rect x={0} y={60} width={1400} height={640 * (1 - door)} fill={C.steel} />
            {Array.from({ length: 16 }, (_, i) => (i * 40 < 640 * (1 - door) ? <rect key={i} x={0} y={60 + i * 40} width={1400} height={4} fill={C.steelDark} /> : null))}
            <rect x={-40} y={20} width={40} height={700} fill={C.brickWallDark} />
            <rect x={1400} y={20} width={40} height={700} fill={C.brickWallDark} />
            <rect x={-40} y={20} width={1480} height={40} fill={C.brickWallDark} />
          </g>
        </Layer>
        <Layer depth={0.92} name="floor">
          <RoomFloor id="fdf" color={C.stone} dark={C.stoneDark} kind="tiles" x0={-900} x1={3400} />
          <LightPool id="fd-lp" x={1200} y={820} rx={600} ry={60} color={C.windowGlow} o={0.25} />
        </Layer>
        <Layer depth={1} name="action">
          <Character design={EBERHARD} act={ebe} f={f} x={480} y={905} scale={1.3} />
          <Character design={TARPENNING} act={tar} f={f} x={1680} y={905} scale={1.3} facing={-1} />
          {/* the sports car on the floor; cells fly into its pack */}
          <g transform={`translate(${carX},900)`}>
            <EV kind="roadster" s={2.2} color={C.evRed} roll={drive * 900} lights={drive} />
            {drive > 0 && [0, 1, 2].map((j) => <rect key={j} x={-620 - j * 90} y={-200 + j * 50} width={200 * drive} height={8} rx={4} fill={C.label} opacity={0.5} />)}
          </g>
          {Array.from({ length: 10 }, (_, i) => {
            const p = clamp((f - tPk - i * 8) / 30);
            if (p <= 0 || p >= 1 || drive > 0) return null;
            const sx = 480 + 100 + (i % 3) * 20;
            return (
              <g key={i} transform={`translate(${tween(p, 0, 1, sx, 1050 + (i % 5) * 30)},${tween(p, 0, 1, 700, 830) - Math.sin(p * Math.PI) * 200}) rotate(${p * 180})`}>
                <Cell s={0.9} />
              </g>
            );
          })}
          <Glow id="fd-pack" x={1100} y={840} r={220} color={C.screenGlow} opacity={0.4 * clamp((f - tPk) / 60) * (1 - drive)} />
        </Layer>
        <Layer depth={1.4} name="fg">
          <rect x={-700} y={-400} width={280} height={1800} fill={C.brickWallDark} />
        </Layer>
      </Camera>
      <Overlay>
        <Tag f={f} at={tMa + 6} hold={tMc - tMa - 14} text="Martin Eberhard" k={k} {...headAt(480, 905, 1.3)} dx={300} dy={-40} r={110} />
        <Tag f={f} at={tMc + 6} hold={T.e(73) - tMc} text="Marc Tarpenning" k={k} {...headAt(1680, 905, 1.3)} dx={-300} dy={-40} r={110} />
      </Overlay>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S34 the chairman and the master plan (75-76)
const chairK = (T: T) =>
  moves([
    at(0, 960, 540, 1.08),
    at(T.find(75, "led") - 10, 860, 540, 1.25, 50),
    at(T.find(75, "chairman") - 20, 1000, 500, 1.18, 50),
    at(T.find(76, "published") - 20, 1240, 480, 1.2, 60),
  ]);

const Chairman: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = chairK(T);
  const tL = T.find(75, "led");
  const tCh = T.find(75, "chairman");
  const tP = T.find(76, "published");
  const open = clamp((f - tL - 30) / 24);
  const w = walker(f, tCh - 60, tCh, 600, 1000, 1.3);
  const scroll = clamp((f - tP) / 60);
  const elon: Act = {
    seed: 621,
    expr: [[0, "earnest"], [tL, "proud"], [tCh, "happy"], [tP, "scheming"]],
    gest: [[0, "carry"], [tL + 10, "present"], [tCh - 60, "rest"], [tCh + 10, "chest"], [tP, "presentL"]],
    look: [[0, 0.6, 0], [tCh, 0, 0], [tP, 0.6, -0.5]],
    turn: [[0, 0.5], [tCh, 0], [tP, 0.5]],
  };
  const clap = (seed: number, d: number, side: number): Act => ({
    seed,
    expr: [[0, "curious"], [tL + 40 + d, "happy"], [tCh + d, "joy"]],
    gest: [[0, "clasp"], [tCh + d, "cheer"], [tCh + 80 + d, "clasp"]],
    look: [[0, -0.8 * side, 0]],
    turn: [[0, -0.4 * side]],
  });
  const sy = seatY(780, 1.25);
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="ch" focus={1}>
        <Layer depth={0.3} name="view">
          <CityView id="chv" f={f} mode="day" seed={61} />
        </Layer>
        <Layer depth={0.85} name="wall">
          <RoomBack id="chw" f={f} wall={C.wallCream} wins={[{ x: 200, y: 80, w: 800, h: 460, cols: 3, rows: 1 }]} frame={C.steelDark} panels="slats" lamps={5}>
            {/* the published plan: a long scroll of a blog page unrolling on a wall screen */}
            <g transform="translate(1500,320)">
              <rect x={-280} y={-220} width={560} height={420} rx={14} fill={C.teeBlack} />
              <rect x={-260} y={-200} width={520} height={380} fill={C.label} />
              <rect x={-260} y={-200} width={520} height={40} fill={C.evRed} />
              <clipPath id="ch-scr"><rect x={-260} y={-160} width={520} height={340} /></clipPath>
              <g clipPath="url(#ch-scr)">
                <g transform={`translate(0,${-scroll * 300})`}>
                  {Array.from({ length: 30 }, (_, i) => (
                    <rect key={i} x={-220} y={-130 + i * 22} width={i % 6 === 0 ? 220 : 380 - (i % 4) * 40} height={i % 6 === 0 ? 14 : 9} rx={4} fill={C.ink} opacity={i % 6 === 0 ? 0.7 : 0.3} />
                  ))}
                  {[0, 1, 2].map((i) => (
                    <g key={i} transform={`translate(${-120 + i * 120},${520 + i * 0})`}>
                      <EV kind={(["roadster", "sedan", "compact"] as const)[i]} s={0.22} color={[C.evRed, C.evGrey, C.evBlue][i]} />
                    </g>
                  ))}
                </g>
              </g>
            </g>
          </RoomBack>
        </Layer>
        <Layer depth={0.92} name="floor">
          <RoomFloor id="chf" color={C.floor} dark={C.floorDark} kind="boards" />
          {[1000].map((x) => <ChairBack key={x} x={x} y={800} s={1.05} office seat={C.leather} />)}
        </Layer>
        <Layer depth={1} name="table">
          <Character design={EBERHARD} act={clap(622, 0, -1)} f={f} x={1360} y={sy} scale={1.25} legs={false} facing={-1} />
          <Character design={TARPENNING} act={clap(623, 8, -1)} f={f} x={1600} y={sy} scale={1.25} legs={false} facing={-1} />
          <Character design={ELON_EXEC} act={elon} f={f} x={w.x} y={f > tCh ? seatY(780, 1.3) : 905} scale={1.3} walk={w.walk} legs={f <= tCh} />
          <Table3D x={1200} y={930} w={1200} d={150} h={280} color={C.woodDeep} top={C.wood}>
            <g transform="translate(-250,-40)"><Briefcase s={0.6} open={open} /></g>
            {open > 0.6 && (
              <g transform="translate(-250,-110)">
                {[0, 1, 2].map((i) => <g key={i} transform={`translate(${-70 + i * 70},${-i * 6})`}><Cash w={70} h={34} n={2} /></g>)}
              </g>
            )}
            <g transform="translate(260,-56)"><Papers s={0.8} rot={4} /></g>
          </Table3D>
        </Layer>
        <Layer depth={1.4} name="fg">
          <rect x={-700} y={-400} width={280} height={1800} fill={C.steelDark} />
          <Plant x={2320} y={1170} s={1.9} f={f} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S35 the master plan (77-80)
const planK = (T: T) =>
  moves([
    at(0, 960, 520, 1.0),
    at(T.s(78) - 10, 560, 560, 1.3, 50),
    at(T.s(79) - 10, 1000, 520, 1.25, 60),
    at(T.s(80) - 10, 1440, 480, 1.25, 60),
    at(T.find(80, "everyone") - 10, 1000, 520, 1.0, 60),
  ]);

const MasterPlan: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = planK(T);
  const rise = [T.find(78, "Build"), T.find(79, "Use"), T.find(80, "Then")].map((t) => E.inOutCubic(clamp((f - t + 20) / 60))); // slow rise: no sub-10-frame pop
  const flow = [T.find(79, "money"), T.find(80, "money")];
  const curtain = clamp((f - T.find(77, "plain") + 10) / 40);
  const crowd = spr(f, T.find(80, "everyone") - 4, SPR.bouncy);
  const xs = [560, 1000, 1440];
  const hs = [380, 290, 200];
  const cars = ["roadster", "sedan", "compact"] as const;
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="mpl" focus={1}>
        <Layer depth={0.6} name="stage">
          <rect x={-1200} y={-600} width={4400} height={1400} fill={C.stageDark} />
          {[-1, 1].map((sd) => (
            <rect key={sd} x={sd < 0 ? -1200 + -curtain * 900 : 960 + curtain * 900} y={-600} width={2160} height={1400} fill={C.royalRed} />
          ))}
          {Array.from({ length: 30 }, (_, i) => <rect key={i} x={-1200 - curtain * 900 + i * 72} y={-600} width={10} height={1400} fill={C.lacquer} opacity={0.4} />)}
          {xs.map((x, i) => <Beam key={i} id={`mpl-b${i}`} x={x} y={-600} w0={120} w1={520} h={1400} color={C.windowGlow} o={0.18 * rise[i]} />)}
        </Layer>
        <Layer depth={0.92} name="floor">
          <rect x={-1200} y={760} width={4400} height={700} fill={C.courtWood} />
          {Array.from({ length: 14 }, (_, i) => <rect key={i} x={-1200 + i * 320} y={760} width={4} height={700} fill={C.woodDark} opacity={0.4} />)}
        </Layer>
        <Layer depth={1} name="pedestals">
          {xs.map((x, i) => {
            const h = hs[i] * rise[i];
            return (
              <g key={i} transform={`translate(${x},880)`}>
                <rect x={-200} y={-h} width={400} height={h} rx={10} fill={C.marble} />
                <rect x={-220} y={-h - 20} width={440} height={28} rx={10} fill={C.marbleShade} />
                {rise[i] > 0.05 && (
                  <g transform={`translate(0,${-h - 20})`} opacity={clamp(rise[i] * 2)}>
                    <EV kind={cars[i]} s={0.8} color={[C.evRed, C.evGrey, C.evBlue][i]} roll={f * 0.5} />
                  </g>
                )}
                <Glow id={`mpl-g${i}`} x={0} y={-h - 80} r={240} color={C.windowGlow} opacity={0.3 * rise[i]} />
              </g>
            );
          })}
          {/* money flowing from one step to the next */}
          {flow.map((t, j) =>
            Array.from({ length: 6 }, (_, i) => {
              const p = ((f - t + i * 14) % 80) / 80;
              if (f < t - 10) return null;
              const x0 = xs[j] + 120;
              const x1 = xs[j + 1] - 120;
              return (
                <g key={`${j}-${i}`} transform={`translate(${tween(p, 0, 1, x0, x1)},${520 - hs[j] * 0.3 - Math.sin(p * Math.PI) * 140}) rotate(${p * 40 - 20})`} opacity={Math.sin(p * Math.PI)}>
                  <Cash w={60} h={28} n={1} />
                </g>
              );
            }),
          )}
          {/* everyone: a crowd of small drivers waving at the last step */}
          {crowd > 0.01 &&
            Array.from({ length: 12 }, (_, i) => (
              <g key={i} transform={`translate(${1150 + i * 60},${940 + (i % 2) * 24}) scale(${crowd})`}>
                <rect x={-14} y={-60} width={28} height={44} rx={12} fill={[C.teal, C.royalRed, C.mustard, C.plum, C.apronGreen][i % 5]} />
                <circle cy={-76} r={15} fill={[C.skinPeach[0], C.skinTan[0], C.skinDeep[0], C.skinGold[0]][i % 4]} />
                <rect x={10} y={-90 - 10 * Math.abs(Math.sin(f / 8 + i))} width={6} height={36} rx={3} fill={[C.skinPeach[0], C.skinTan[0], C.skinDeep[0], C.skinGold[0]][i % 4]} transform={`rotate(20 13 -60)`} />
              </g>
            ))}
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S36 bleeding cash (81-83)
const bleedK = (T: T) =>
  moves([
    at(0, 960, 540, 1.08),
    at(T.find(82, "delayed") - 10, 1100, 480, 1.2, 50),
    at(T.find(82, "cost") - 10, 1300, 420, 1.12, 50),
    at(T.find(83, "board") - 20, 760, 540, 1.12, 50),
    at(T.find(83, "Elon") - 20, 1100, 520, 1.2, 60),
  ]);

const Bleeding: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = bleedK(T);
  const tB = T.find(81, "bleeding");
  const tD = T.find(82, "delayed");
  const tC = T.find(82, "cost");
  const tOut = T.find(83, "pushed");
  const tE = T.find(83, "Elon");
  const bars = clamp((f - tC) / 50);
  const ew = walker(f, tOut, tOut + 120, 700, -300, 1.3);
  const mw = walker(f, tE - 60, tE + 10, 2100, 1300, 1.3);
  const ebe: Act = {
    seed: 631,
    expr: [[0, "nervous"], [tD, "tired"], [tOut, "sad"]],
    gest: [[0, "think"], [tOut - 10, "carry"]],
    look: [[0, 0.6, 0.4], [tOut, -0.8, 0.3]],
    turn: [[0, 0.4], [tOut, -0.6]],
  };
  const elon: Act = {
    seed: 632,
    expr: [[0, "earnest"], [tE, "proud"], [tE + 40, "scheming"]],
    gest: [[0, "rest"], [tE + 10, "fist"], [tE + 70, "hips"]],
    look: [[0, -0.8, 0], [tE + 20, 0, 0]],
    turn: [[0, -0.5], [tE + 20, 0]],
  };
  const box = (
    <g transform="translate(0,20)">
      <rect x={-60} y={-40} width={120} height={80} rx={6} fill={C.brownCloth} />
      <rect x={-40} y={-60} width={30} height={30} fill={C.pine} />
    </g>
  );
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="bl6" focus={1}>
        <Layer depth={0.6} name="hall">
          <rect x={-1200} y={-600} width={4400} height={1400} fill={mixHex(C.steelBlue, C.slateDark, 0.3)} />
          {Array.from({ length: 12 }, (_, i) => <rect key={i} x={-1200 + i * 380} y={-600} width={14} height={1400} fill={C.steelDark} />)}
          {/* a wall clock racing: delays */}
          <g transform="translate(300,160)">
            <circle r={100} fill={C.paper} stroke={C.steelDark} strokeWidth={14} />
            <path d="M0,0 L0,-70" stroke={C.ink} strokeWidth={8} strokeLinecap="round" transform={`rotate(${(f - tD) * (f > tD ? 24 : 0.2)})`} />
            <path d="M0,0 L46,0" stroke={C.ink} strokeWidth={8} strokeLinecap="round" transform={`rotate(${(f - tD) * (f > tD ? 2 : 0.02)})`} />
          </g>
        </Layer>
        <Layer depth={0.92} name="floor">
          <rect x={-1200} y={700} width={4400} height={700} fill={C.slate} />
          <rect x={-1200} y={700} width={4400} height={10} fill={C.hazard} opacity={0.6} />
        </Layer>
        <Layer depth={1} name="action">
          {/* the half-built roadster on a lift, with a robot arm */}
          <g transform="translate(1100,880)">
            <rect x={-400} y={-90} width={800} height={30} rx={8} fill={C.steelDark} />
            {[-300, 300].map((x) => <rect key={x} x={x - 10} y={-90} width={20} height={90} fill={C.steel} />)}
            <g transform="translate(0,-90)"><EV kind="roadster" s={1.6} color={mixHex(C.evRed, C.steel, 0.3)} /></g>
            <g transform="translate(520,0)"><RobotArm s={0.9} a1={-20 + 10 * Math.sin(f / 30)} a2={60} a3={30} f={f} spark={Math.max(0, Math.sin(f / 9))} /></g>
          </g>
          {/* cash bleeding out of a leaking pipe */}
          <g transform="translate(1500,80)">
            <rect x={-300} y={-30} width={600} height={60} rx={30} fill={C.steel} />
            <rect x={60} y={20} width={60} height={30} rx={10} fill={C.steelDark} />
          </g>
          {f > tB - 20 &&
            Array.from({ length: 10 }, (_, i) => {
              const p = ((f - tB + i * 12) % 120) / 120;
              return (
                <g key={i} transform={`translate(${1590 + 40 * Math.sin(f / 15 + i)},${120 + p * 760}) rotate(${Math.sin(f / 10 + i) * 40})`} opacity={1 - clamp((p - 0.85) * 7)}>
                  <Cash w={70} h={32} n={1} />
                </g>
              );
            })}
          {/* the cost tower against the price tag */}
          {bars > 0 && (
            <g transform="translate(1800,680)" opacity={1 - clamp((f - T.s(83) + 10) / 20)}>
              <rect x={0} y={-140} width={120} height={140} rx={8} fill={C.mustard} />
              <g transform="translate(60,-190)"><PriceTag w={0.45} color={C.mustard} /></g>
              <rect x={160} y={-520 * bars} width={120} height={520 * bars} rx={8} fill={C.tickerRed} />
              {Array.from({ length: Math.floor(bars * 10) }, (_, i) => <rect key={i} x={170} y={-40 - i * 50} width={100} height={30} rx={4} fill={C.paper} opacity={0.4} />)}
            </g>
          )}
          {f < tOut + 120 && <Character design={EBERHARD} act={ebe} f={f} x={f < tOut ? 700 : ew.x} y={905} scale={1.3} walk={f > tOut ? ew.walk : undefined} facing={f > tOut ? -1 : 1} rightProp={f > tOut - 10 ? box : undefined} />}
          {f > tE - 60 && <Character design={ELON_00S} act={elon} f={f} x={mw.x} y={905} scale={1.32} walk={mw.walk} facing={f < tE + 10 ? -1 : 1} />}
        </Layer>
        <Layer depth={1.4} name="fg">
          <rect x={-700} y={-400} width={280} height={1800} fill={C.steelDark} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S37 the worst year (84-85)
const worstK = (T: T) =>
  moves([
    at(0, 960, 300, 1.2),
    at(T.find(84, "2008") - 10, 960, 520, 1.0, 70),
    at(T.find(85, "worst") - 20, 960, 600, 1.5, 120),
  ]);

const Worst: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = worstK(T);
  const tY = T.find(84, "2008");
  const tW = T.find(85, "worst");
  const storm = clamp((f - tY + 20) / 40);
  const flash = storm * Math.max(0, Math.sin(f / 23) - 0.85) * 6;
  const elon: Act = {
    seed: 641,
    expr: [[0, "earnest"], [tY, "nervous"], [tW, "sad"]],
    gest: [[0, "hips"], [tY, "fold"], [tW, "sides"]],
    look: [[0, 0, -0.6], [tW, 0, 0.5]],
    turn: [[0, 0]],
    lean: [[tW, 8]],
  };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="wo" focus={1}>
        <Layer depth={0.12} name="sky">
          <SkyMix id="wo-sky" from="dusk" to="storm" t={storm} f={f} x0={-1400} x1={3400} clouds={9} />
          <rect x={-1400} y={-800} width={4800} height={2400} fill={C.label} opacity={clamp(flash) * 0.3} />
        </Layer>
        <Layer depth={0.35} name="city">
          <Skyline y={720} seed={88} color={mixHex(C.stormBottom, C.nightTop, 0.4)} lit f={f} x0={-1400} x1={3400} />
          {flash > 0.1 && <path d="M1400,-300 L1340,60 L1420,80 L1300,420" stroke={C.label} strokeWidth={12} fill="none" opacity={clamp(flash)} />}
        </Layer>
        <Layer depth={0.92} name="roof">
          <rect x={-1400} y={760} width={4800} height={700} fill={mixHex(C.slateDark, C.nightTop, 0.3)} />
          <rect x={-1400} y={740} width={4800} height={24} fill={C.steelDark} />
          {Array.from({ length: 10 }, (_, i) => <ellipse key={i} cx={-1000 + i * 460} cy={880 + (i % 3) * 50} rx={140} ry={10} fill={C.steelBlue} opacity={0.25} />)}
        </Layer>
        <Layer depth={1} name="action">
          <Character design={ELON_00S} act={elon} f={f} x={960} y={905} scale={1.35} />
          <Rain f={f} n={160} x0={-300} x1={2300} opacity={0.6 * storm} />
          <Glow id="wo-fl" x={960} y={300} r={900} color={C.label} opacity={clamp(flash) * 0.25} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

export const CH6: EShot[] = [
  { id: "golfcarts", first: 70, trans: () => ({ type: "whip", dur: 26, dir: 1 }), render: (f, T) => <GolfCarts f={f} T={T} /> },
  { id: "founders", first: 73, trans: () => ({ type: "whip", dur: 26, dir: -1 }), render: (f, T) => <Founders f={f} T={T} /> },
  { id: "chairman", first: 75, trans: () => ({ type: "whip", dur: 26, dir: 1 }), render: (f, T) => <Chairman f={f} T={T} /> },
  { id: "masterplan", first: 77, trans: () => ({ type: "push", dur: 34, x: 1313, y: 342 }), render: (f, T) => <MasterPlan f={f} T={T} /> },
  { id: "bleeding", first: 81, trans: () => ({ type: "whip", dur: 26, dir: 1 }), render: (f, T) => <Bleeding f={f} T={T} /> },
  { id: "worst", first: 84, trans: () => ({ type: "whip", dur: 26, dir: 1, vertical: true }), render: (f, T) => <Worst f={f} T={T} /> },
];

export { CrossOut, Haze, Monitor, Motes, ScreenArt, Street, shade };
