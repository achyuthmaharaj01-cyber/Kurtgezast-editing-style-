// Chapter 9: Tesla grows up. Direct sales, Superchargers, the IPO and the loan, the Model S, the
// Model 3 and production hell, the tent, Crew Dragon, the Model Y, a trillion, subscribe.
// Sentences 119-141.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Camera, Layer } from "../../components/camera/Camera";
import { Character } from "../../components/character/Character";
import { Act } from "../../components/character/types";
import { Glow, Motes } from "../../components/fx/fx";
import { Cash, Coin } from "../../components/props/biz";
import { Hills, Plant, Sky, SkyMix, Skyline } from "../../sets/kit";
import { C } from "../../style/tokens";
import { E, clamp, mixHex, rand, shade, spr, tween } from "../../lib/anim";
import { EShot, walker } from "./shot";
import { T, at, moves } from "./tl";
import { CrossOut } from "../buffett/sets";
import { ELON_00S, ELON_TEE, ELON, EX } from "./cast";
import { Beam, Crowd, LightPool, Palm, Table3D } from "../jensen/world";
import { Billow, Capsule, LaunchTower, Pad, Plume, Rocket, SpaceBg, Station, Globe } from "./space";
import { BigTent, CalendarGrid, ChargerStall, Confetti, EV, Phone, PriceTag, RobotArm, TradeBoard, Waves } from "./things";
import { RoomBack, RoomFloor } from "./sets";

// ───────────────────────────────────────── shared bits
/** A moving assembly line of car bodies. `run` 0..1 slows it to a stop; `jam` shakes it. */
const AssemblyLine: React.FC<{ f: number; x0: number; x1: number; y: number; run: number; jam?: number; color?: string; kind?: "compact" | "sedan" }> = ({
  f, x0, x1, y, run, jam = 0, color = C.evWhite, kind = "compact",
}) => {
  const span = x1 - x0;
  const pos = f * 3 * run + (1 - run) * 0;
  return (
    <g>
      <rect x={x0} y={y} width={span} height={30} rx={12} fill={C.steelDark} />
      {Array.from({ length: Math.floor(span / 60) }, (_, i) => <circle key={i} cx={x0 + 30 + i * 60} cy={y + 15} r={10} fill={C.steel} />)}
      {Array.from({ length: Math.ceil(span / 520) + 1 }, (_, i) => {
        const x = x0 + ((((i * 520 + pos) % (span + 520)) + span + 520) % (span + 520)) - 260;
        const sh = jam * 6 * Math.sin(f * 1.7 + i);
        return (
          <g key={i} transform={`translate(${x + sh},${y})`}>
            <EV kind={kind} s={0.62} color={i % 3 === 1 ? C.evRed : color} f={f} />
          </g>
        );
      })}
    </g>
  );
};

/** Coin tower. Origin = base centre. */
export const CoinTower: React.FC<{ n: number; r?: number; glow?: number }> = ({ n, r = 50, glow = 0 }) => (
  <g>
    {Array.from({ length: Math.max(0, Math.floor(n)) }, (_, i) => (
      <g key={i} transform={`translate(${2 * Math.sin(i * 1.3)},${-i * r * 0.32})`}>
        <ellipse rx={r} ry={r * 0.26} fill={C.brassDark} />
        <ellipse cy={-r * 0.1} rx={r} ry={r * 0.26} fill={C.brass} />
      </g>
    ))}
    {glow > 0 && <Glow id={`ct-${r}`} x={0} y={-n * r * 0.16} r={r * 4} color={C.brassLight} opacity={0.4 * glow} />}
  </g>
);

// ───────────────────────────────────────── S50 breaking the playbook (119-121)
const DZ = [960, 3360, 5760];
const directK = (T: T) =>
  moves([
    at(0, 960, 520, 1.5),
    at(T.find(120, "franchise") - 20, 560, 500, 1.15, 40),
    at(T.find(120, "directly") - 24, 1400, 500, 1.15, 50),
    at(T.s(121) - 20, DZ[1], 470, 1.05, 30),
    at(T.find(121, "network") - 10, DZ[1] + 200, 450, 0.98 + 0.02, 90),
    at(T.find(121, "pushed") - 20, DZ[2], 500, 1.2, 30),
    at(T.find(121, "smartphone") - 30, DZ[2] + 100, 480, 1.05, 60),
  ]);
const Direct: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = directK(T);
  const tBr = T.find(119, "broke");
  const tDe = T.find(120, "dealers");
  const tDi = T.find(120, "directly");
  const tSc = T.find(121, "Supercharger");
  const tPu = T.find(121, "pushed");
  const tUp = T.find(121, "updates");
  const tPh = T.find(121, "smartphone");
  const brk = E.outCubic(clamp((f - tBr) / 30));
  const bw = walker(f, tDi - 50, tDi + 40, 1200, 1420, 1.2);
  const upd = clamp((f - tUp) / 80);
  const carX = tween(f, tSc - 20, tSc + 110, DZ[1] - 1100, DZ[1] + 260, E.outCubic);
  const buyer: Act = {
    seed: 901,
    expr: [[0, "curious"], [tDi + 30, "joy"]],
    gest: [[0, "rest"], [tDi + 30, "hold"], [tDi + 90, "cheer"]],
    look: [[0, 0.6, 0], [tDi + 30, 0.4, 0.4]],
    turn: [[0, 0.4]],
  };
  const elon: Act = {
    seed: 902,
    expr: [[0, "proud"], [tDi, "happy"]],
    gest: [[0, "present"], [tDi + 20, "presentL"]],
    look: [[0, -0.6, 0]],
    turn: [[0, -0.3]],
  };
  const sales: Act = {
    seed: 903,
    expr: [[0, "scheming"], [tDe + 10, "shocked"]],
    gest: [[0, "present"], [tDe + 10, "sides"]],
    look: [[0, 0.4, 0]],
    turn: [[0, 0.3]],
  };
  const owner: Act = {
    seed: 904,
    expr: [[0, "neutral"], [tUp + 30, "happy"], [tPh, "joy"]],
    gest: [[0, "phone"], [tPh - 10, "show"]],
    look: [[0, 0.4, 0.4], [tUp, 0.8, 0]],
    turn: [[0, 0.4]],
  };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="dr" focus={1}>
        <Layer depth={0.1} name="sky">
          <SkyMix id="dr-sky" from="day" to="night" t={clamp((f - tPu + 40) / 40)} f={f} x0={-1400} x1={3400} clouds={6} />
        </Layer>
        <Layer depth={0.35} name="far">
          <Skyline y={700} seed={23} color={mixHex(C.mtnFar, C.slateBlue, 0.3)} f={f} x0={-1400} x1={4800} lit={f > tPu - 20} />
        </Layer>
        <Layer depth={1} name="action">
          <rect x={-1400} y={890} width={9000} height={900} fill={C.stone} />
          {/* the old playbook on a plinth, snapping */}
          <g transform="translate(960,760)">
            <rect x={-90} y={0} width={180} height={140} fill={C.marble} />
            <rect x={-110} y={-10} width={220} height={20} fill={C.marbleShade} />
            {[-1, 1].map((d) => (
              <g key={d} transform={`translate(${d * 70 * brk},${-10 + 140 * brk * brk}) rotate(${d * 50 * brk})`} opacity={1 - clamp((f - tBr - 40) / 20)}>
                <path d={d < 0 ? "M0,0 L-110,0 L-110,-140 L0,-150 Z" : "M0,0 L110,0 L110,-140 L0,-150 Z"} fill={C.woodDeep} />
                <path d={d < 0 ? "M-6,-6 L-100,-6 L-100,-130 L-6,-140 Z" : "M6,-6 L100,-6 L100,-130 L6,-140 Z"} fill={C.parchment} />
                {[0, 1, 2, 3].map((i) => <rect key={i} x={d < 0 ? -90 : 16} y={-120 + i * 28} width={74} height={6} fill={C.parchmentShade} />)}
              </g>
            ))}
          </g>
          {/* the dealer lot */}
          <g transform="translate(420,900)">
            {Array.from({ length: 9 }, (_, i) => (
              <path key={i} d={`M${-360 + i * 90},-420 l90,20 l-45,40 Z`} fill={[C.royalRed, C.mustard, C.teal][i % 3]} />
            ))}
            <path d="M-360,-420 Q0,-380 450,-420" stroke={C.steelDark} strokeWidth={3} fill="none" />
            <g transform="translate(-160,0)"><EV kind="gas" s={0.6} color={C.steelBlue} f={f} /></g>
            <g transform="translate(180,0)"><EV kind="luxury" s={0.6} color={C.mustard} f={f} /></g>
            <g transform="translate(0,-260)"><CrossOut f={f} at={tDe} s={2.2} /></g>
          </g>
          <Character design={EX.trader2} act={sales} f={f} x={100} y={905} scale={1.2} />
          {/* the bright showroom */}
          <g transform="translate(1640,900)">
            <rect x={-330} y={-520} width={660} height={520} fill={C.evWhite} />
            <rect x={-300} y={-490} width={600} height={360} fill={C.screenBlue} opacity={0.35} />
            {[-150, 0, 150].map((x) => <rect key={x} x={x - 3} y={-490} width={6} height={360} fill={C.chrome} />)}
            <rect x={-330} y={-540} width={660} height={30} fill={C.evRed} />
            <LightPool id="dr-sh" x={0} y={-10} rx={300} ry={30} color={C.spot} o={0.4} />
            <g transform="translate(0,-10)"><EV kind="sedan" s={0.75} color={C.evRed} f={f} /></g>
          </g>
          <Character design={ELON_TEE} act={elon} f={f} x={1920} y={905} scale={1.2} facing={-1} />
          <Character design={EX.friend} act={buyer} f={f} x={bw.x} y={905} scale={1.2} walk={bw.walk} facing={1} />
          {/* the highway and its chargers */}
          <rect x={2200} y={760} width={2400} height={140} fill={C.slate} />
          {Array.from({ length: 20 }, (_, i) => <rect key={i} x={2220 + i * 120} y={826} width={60} height={6} fill={C.chalkLine} />)}
          {Array.from({ length: 6 }, (_, i) => {
            const a = spr(f, tSc - 10 + i * 6);
            return (
              <g key={i} transform={`translate(${DZ[1] - 500 + i * 220},760) scale(${a})`}>
                <ChargerStall s={0.9} f={f} on={a} />
              </g>
            );
          })}
          <g transform={`translate(${carX},900)`}><EV kind="sedan" s={0.7} color={C.evWhite} f={f} roll={carX} lights={0.6} /></g>
          {Array.from({ length: 5 }, (_, i) => (
            <path key={i} d={`M${DZ[1] - 500 + i * 220},560 Q${DZ[1] - 390 + i * 220},460 ${DZ[1] - 280 + i * 220},560`} stroke={C.screenGlow} strokeWidth={4} fill="none" pathLength={1} strokeDasharray={`${clamp((f - tSc - 20 - i * 6) / 20)} 1`} opacity={0.7} />
          ))}
          {/* the night driveway: an update arrives over the air */}
          <g transform={`translate(${DZ[2] - 100},900)`}>
            <EV kind="sedan" s={0.85} color={C.evRed} f={f} lights={upd > 0.98 ? 1 : 0} />
            <circle cx={0} cy={-220} r={80} fill="none" stroke={C.stageMid} strokeWidth={14} />
            <circle cx={0} cy={-220} r={80} fill="none" stroke={C.screenGlow} strokeWidth={14} strokeDasharray={`${upd * 503} 503`} transform="rotate(-90 0 -220)" />
          </g>
          <g transform={`translate(${DZ[2] - 100},420)`}><Waves f={f} s={1.4} on={clamp((f - tPu) / 20)} color={C.screenGlow} /></g>
          <g transform={`translate(${DZ[2] + 560},560) scale(${spr(f, tPh - 14)})`}>
            <Phone s={1.1}>
              <circle cx={0} cy={0} r={40} fill="none" stroke={C.screenGlow} strokeWidth={10} strokeDasharray={`${upd * 251} 251`} transform="rotate(-90)" />
            </Phone>
            <g transform="translate(0,-190)"><Waves f={f} s={0.8} color={C.screenGlow} /></g>
          </g>
          <Character design={EX.engineer3} act={owner} f={f} x={DZ[2] - 600} y={905} scale={1.2} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S51 public, the loan, the Model S (122)
const IZ = [960, 3360, 5760];
const ipoK = (T: T) =>
  moves([
    at(0, IZ[0], 420, 1.2),
    at(T.find(122, "repaying") - 20, IZ[1], 500, 1.1, 30),
    at(T.find(122, "early") - 20, IZ[1] + 80, 480, 1.25, 40),
    at(T.find(122, "Tesla") - 20, IZ[2], 480, 1.1, 30),
    at(T.find(122, "2012") - 10, IZ[2], 520, 1.25, 60),
  ]);
const Ipo: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = ipoK(T);
  const tPub = T.find(122, "public");
  const tRe = T.find(122, "repaying");
  const tLoan = T.find(122, "loan");
  const tEa = T.find(122, "early");
  const tLa = T.find(122, "launched");
  const ring = clamp((f - tPub + 10) / 80);
  const cart = walker(f, tRe - 30, tLoan, IZ[1] - 700, IZ[1] - 160, 1.25);
  const curtain = E.inOutCubic(clamp((f - tLa + 10) / 40));
  const elon: Act = {
    seed: 911,
    expr: [[0, "happy"], [tPub, "joy"]],
    gest: [[0, "raise"], [tPub + 60, "cheer"]],
    look: [[0, 0.3, -0.4], [tPub, 0, 0]],
    turn: [[0, 0.2]],
  };
  const elon2: Act = {
    seed: 912,
    expr: [[0, "earnest"], [tLoan, "proud"]],
    gest: [[0, "carry"], [tLoan, "presentL"], [tEa, "hips"]],
    look: [[0, 0.8, 0]],
    turn: [[0, 0.4]],
  };
  const off: Act = {
    seed: 913,
    expr: [[0, "neutral"], [tLoan, "curious"], [tEa, "shocked"], [tEa + 50, "happy"]],
    gest: [[0, "hold"], [tEa, "sides"], [tEa + 60, "clasp"]],
    look: [[0, -0.6, 0.3], [tEa, -0.5, 0]],
    turn: [[0, -0.4]],
  };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="ip" focus={1}>
        <Layer depth={0.85} name="wall">
          {/* exchange hall: columns, big boards */}
          <RoomBack id="ipw" f={f} wall={C.marble} night={0.1} panels="none" lamps={6} x1={2100}>
            {[200, 600, 1300, 1700].map((x) => <rect key={x} x={x - 40} y={-500} width={80} height={1200} fill={C.marbleShade} />)}
            <g transform="translate(960,260)"><TradeBoard w={560} h={300} f={f} trend={1} t={clamp((f - tPub + 40) / 100)} seed={8} /></g>
          </RoomBack>
          {/* the loan office: a stone frontage */}
          <rect x={2100} y={-500} width={1600} height={1200} fill={C.limestone} />
          {Array.from({ length: 8 }, (_, i) => <rect key={i} x={2240 + i * 180} y={60} width={70} height={640} fill={C.limestoneShade} opacity={0.6} />)}
          <g transform={`translate(${960 + (IZ[1] - 960) * 0.85 + 260},300)`}>
            <CalendarGrid w={200} h={220} crossed={Math.floor(clamp((f - tEa + 20) / 50) * 28)} ring={-1} />
          </g>
          {/* the launch stage */}
          <rect x={3700} y={-500} width={2400} height={1200} fill={C.stageDark} />
          <SpotRigLike f={f} x0={4400} x1={5700} />
        </Layer>
        <Layer depth={0.92} name="floor">
          <RoomFloor id="ipf" color={C.marbleShade} dark={C.stoneDark} kind="checker" night={0.1} />
          <rect x={2700} y={700} width={4000} height={900} fill={C.stoneDark} />
        </Layer>
        <Layer depth={1} name="action">
          {/* the bell balcony */}
          <g transform={`translate(${IZ[0]},700)`}>
            <rect x={-420} y={0} width={840} height={40} fill={C.woodDeep} />
            <rect x={-420} y={40} width={840} height={200} fill={C.wood} />
            {Array.from({ length: 12 }, (_, i) => <rect key={i} x={-400 + i * 70} y={40} width={12} height={200} fill={C.woodDark} />)}
            <g transform={`translate(260,-260) rotate(${25 * Math.sin(f / 4) * ring * (1 - ring)})`}>
              <rect x={-4} y={-40} width={8} height={40} fill={C.brassDark} />
              <path d="M-60,60 Q-60,-10 0,-14 Q60,-10 60,60 L74,74 L-74,74 Z" fill={C.brass} />
              <circle cy={84} r={12} fill={C.brassDark} />
            </g>
          </g>
          <Character design={ELON_00S} act={elon} f={f} x={IZ[0] - 60} y={700} scale={1.1} legs={false} />
          <Confetti f={f} t0={tPub} x0={IZ[0] - 900} x1={IZ[0] + 900} y0={-200} y1={1000} n={70} seed={3} />
          <Crowd f={f} x0={IZ[0] - 1100} x1={IZ[0] + 1100} y={1180} rows={2} seed={4} s={1.1} cheer={ring} dark={0.2} />
          {/* the loan paid back early */}
          <Character design={ELON_00S} act={elon2} f={f} x={cart.x} y={905} scale={1.25} walk={cart.walk} facing={1} />
          <g transform={`translate(${cart.x + 190},905)`}>
            <rect x={-110} y={-130} width={220} height={110} fill={C.steelDark} />
            {Array.from({ length: 8 }, (_, i) => <g key={i} transform={`translate(${-80 + (i % 4) * 54},${-150 - Math.floor(i / 4) * 30})`}><Cash w={60} h={30} n={1} /></g>)}
            {[-80, 80].map((x) => <circle key={x} cx={x} cy={-14} r={16} fill={C.teeBlack} />)}
          </g>
          <Character design={EX.official2} act={off} f={f} x={IZ[1] + 320} y={905} scale={1.25} facing={-1} />
          {/* the reveal */}
          <g transform={`translate(${IZ[2]},880)`}>
            <ellipse cx={0} cy={0} rx={420} ry={50} fill={C.stageMid} />
            <LightPool id="ip-st" x={0} y={0} rx={380} ry={50} color={C.spot} o={0.5 * curtain} />
            <g transform="translate(0,-10)"><EV kind="sedan" s={1} color={C.evRed} f={f} /></g>
            {[-1, 1].map((d) => (
              <rect key={d} x={d < 0 ? -700 + -440 * curtain : 0 + 440 * curtain} y={-700} width={700} height={760} fill={C.royalRed} opacity={1} />
            ))}
          </g>
          <Crowd f={f} x0={IZ[2] - 1000} x1={IZ[2] + 1000} y={1200} rows={2} seed={8} s={1.1} cheer={curtain} dark={0.5} phones={curtain} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};
const SpotRigLike: React.FC<{ f: number; x0: number; x1: number }> = ({ f, x0, x1 }) => (
  <g>
    {Array.from({ length: 6 }, (_, i) => {
      const x = x0 + ((x1 - x0) * i) / 5;
      return <Beam key={i} id={`ip-b${i}`} x={x} y={-200} w0={30} w1={260} h={1000} color={C.spot} o={0.1} tilt={12 * Math.sin(f / 50 + i)} />;
    })}
  </g>
);

// ───────────────────────────────────────── S52 not a compromise (123-126)
const msK = (T: T) =>
  moves([
    at(0, 960, 520, 1.3),
    at(T.s(124) - 20, 1500, 520, 1.0, 40),
    at(T.find(124, "sedans") + 10, 2700, 520, 1.0, 50),
    at(T.s(125) - 10, 4200, 520, 1.15, 30),
    at(T.s(126) - 20, 5760, 520, 1.1, 30),
  ]);
const ModelS: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = msK(T);
  const tGr = T.find(123, "greener");
  const tFa = T.find(124, "faster");
  const tCo = T.find(125, "compromise");
  const tSt = T.find(126, "status");
  const leaf = spr(f, tGr - 8) * (1 - clamp((f - tGr - 50) / 20));
  const race = clamp((f - tFa + 20) / 140);
  const evX = 1150 + 2200 * E.inCubic(race);
  const gasX = 1150 + 1500 * E.inCubic(race);
  const tilt = 14 * E.outBack(clamp((f - tCo + 10) / 30));
  const flash = clamp((f - tSt + 10) / 20);
  const fan = (seed: number, d: number): Act => ({
    seed,
    expr: [[0, "curious"], [tSt + d, "joy"]],
    gest: [[0, "rest"], [tSt + d, "phone"]],
    look: [[0, d ? -0.5 : 0.5, 0.3]],
    turn: [[0, d ? -0.3 : 0.3]],
  });
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="ms" focus={1}>
        <Layer depth={0.1} name="sky">
          <Sky id="ms-sky" mode="day" f={f} sun={[1500, 160]} x0={-1400} x1={3400} clouds={6} />
        </Layer>
        <Layer depth={0.4} name="far">
          <Hills y={640} color={C.mtnFar} seed={5} amp={60} x0={-1400} x1={4200} />
          <Hills y={700} color={C.hill} seed={7} amp={40} x0={-1400} x1={4200} />
        </Layer>
        <Layer depth={1} name="action">
          <rect x={-1400} y={880} width={8000} height={900} fill={C.grass} />
          {/* the greener car */}
          <g transform="translate(960,900)">
            <EV kind="sedan" s={1.0} color={C.evRed} f={f} />
            <g transform={`translate(0,-330) scale(${leaf})`}>
              <path d="M0,60 Q-90,0 -10,-90 Q80,-60 70,30 Q40,70 0,60 Z" fill={C.chartUp} />
              <path d="M0,60 Q10,0 -10,-80" stroke={shade(C.chartUp, -0.3)} strokeWidth={6} fill="none" />
            </g>
          </g>
          {/* the drag strip */}
          <rect x={700} y={890} width={3000} height={160} fill={C.slate} />
          <rect x={700} y={965} width={3000} height={6} fill={C.chalkLine} />
          {f > T.s(124) - 40 && <g transform={`translate(${evX},${960})`}>
            <EV kind="sedan" s={0.72} color={C.evWhite} f={f} roll={evX} />
            {race > 0.05 && [0, 1, 2].map((i) => <rect key={i} x={-460 - i * 40} y={-90 + i * 26} width={200 + 120 * race} height={6} rx={3} fill="#FFF" opacity={0.6} />)}
          </g>}
          {f > T.s(124) - 40 && <g transform={`translate(${gasX},${1060})`}>
            <EV kind="luxury" s={0.72} color={C.mustard} f={f} roll={gasX} />
          </g>}
          {/* the scale: electric against petrol */}
          <g transform="translate(4200,880)">
            <path d="M-40,0 L0,-260 L40,0 Z" fill={C.steelDark} />
            <g transform={`translate(0,-260) rotate(${-tilt})`}>
              <rect x={-460} y={-10} width={920} height={20} rx={8} fill={C.steel} />
              <g transform="translate(-340,-10)"><EV kind="gas" s={0.5} color={C.steelBlue} f={f} /></g>
              <g transform="translate(340,-10)"><EV kind="sedan" s={0.5} color={C.evRed} f={f} /></g>
            </g>
          </g>
          {/* the red carpet */}
          <rect x={4900} y={880} width={1800} height={60} fill={C.royalRed} />
          <g transform="translate(5760,900)"><EV kind="sedan" s={0.95} color={C.teeBlack} f={f} /></g>
          {[[5300, 0], [6240, 8]].map(([x, d], i) => (
            <Character key={i} design={i ? EX.investor2 : EX.critic2} act={fan(921 + i, d)} f={f} x={x} y={905} scale={1.2} facing={i ? -1 : 1} />
          ))}
          {flash > 0 && (
            <g opacity={flash}>
              {Array.from({ length: 8 }, (_, i) => {
                const a = Math.max(0, Math.sin(f / 4 + i * 2.3) - 0.6) * 2.5;
                const x = 5000 + i * 220;
                const y = 980 + (i % 2) * 40;
                return <g key={i}><circle cx={x} cy={y} r={30 + 40 * a} fill="#FFF" opacity={0.7 * a} /><circle cx={x} cy={y} r={10} fill="#FFF" opacity={a} /></g>;
              })}
            </g>
          )}
        </Layer>
        <Layer depth={1.4} name="fg">
          <Crowd f={f} x0={960 + (5760 - 960) * 1.4 - 1100} x1={960 + (5760 - 960) * 1.4 + 1100} y={1300} rows={1} seed={9} s={1.3} cheer={flash} dark={0.6} phones={flash} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S53 a car for the masses (127-129)
const m3K = (T: T) =>
  moves([
    at(0, 960, 500, 1.2),
    at(T.find(127, "hardest") - 10, 1400, 600, 1.35, 60),
    at(T.find(127, "plan") - 10, 1200, 560, 1.25, 50),
    at(T.find(127, "masses") - 30, 960, 470, 1.0, 50),
    at(T.s(128) - 20, 3360, 500, 1.1, 30),
    at(T.s(129) - 20, 5760, 470, 1.0, 30),
    at(T.find(129, "deposits") - 10, 6000, 470, 1.12, 60),
  ]);
const Model3: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = m3K(T);
  const tHa = T.find(127, "hardest");
  const tMa = T.find(127, "masses");
  const tBu = T.find(128, "building");
  const tPr = T.find(128, "$35000");
  const tDe = T.find(129, "deposits");
  const third = E.inOutCubic(clamp((f - tMa + 20) / 50));
  const elon: Act = {
    seed: 931,
    expr: [[0, "earnest"], [tHa, "nervous"], [tMa, "proud"]],
    gest: [[0, "think"], [tMa - 14, "presentL"]],
    look: [[0, -0.5, -0.3], [tMa, -0.6, 0.2]],
    turn: [[0, -0.3]],
  };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="m3" focus={1}>
        <Layer depth={0.1} name="sky">
          <Sky id="m3-sky" mode="day" f={f} x0={-1400} x1={3400} clouds={5} />
        </Layer>
        <Layer depth={0.85} name="wall">
          <RoomBack id="m3w" f={f} wall={C.stageDark} night={0} panels="wainscot" lamps={5} lampColor={C.spot} x1={2050}>
            {[480, 960, 1440].map((x, i) => <Beam key={i} id={`m3b${i}`} x={x} y={-100} w0={40} w1={300} h={800} color={C.spot} o={i < 2 ? 0.12 : 0.3 * third} />)}
          </RoomBack>
          <rect x={2050} y={-500} width={1700} height={1200} fill={C.steelBlue} />
          {Array.from({ length: 10 }, (_, i) => <rect key={i} x={2100 + i * 170} y={80} width={120} height={160} fill={C.windowGlow} opacity={0.4} />)}
        </Layer>
        <Layer depth={1} name="action">
          {/* the plan's pedestals: the third lights up */}
          {[480, 960, 1440].map((x, i) => (
            <g key={i} transform={`translate(${x},860)`}>
              <rect x={-170} y={-60} width={340} height={60} fill={C.marble} />
              <g transform="translate(0,-60)" opacity={i < 2 ? 0.55 : 0.4 + 0.6 * third}>
                <EV kind={(["roadster", "sedan", "compact"] as const)[i]} s={0.6} color={i < 2 ? C.evGrey : C.evRed} f={f} />
              </g>
            </g>
          ))}
          <Glow id="m3-g" x={1440} y={760} r={340} color={C.spot} opacity={0.4 * third} />
          <Crowd f={f} x0={0} x1={1920} y={1200} rows={2} seed={11} s={1.1} cheer={third} dark={0.6} />
          <Character design={ELON} act={elon} f={f} x={1760} y={905} scale={1.2} facing={-1} />
          {/* the line starts */}
          <rect x={2050} y={880} width={2700} height={900} fill={C.stone} />
          <AssemblyLine f={f - tBu} x0={2300} x1={4500} y={880} run={clamp((f - tBu + 20) / 40)} />
          {[2600, 4100].map((x, i) => (
            <g key={i} transform={`translate(${x},880)`}>
              <RobotArm s={0.8} a1={-30 + 20 * Math.sin(f / 20 + i)} a2={60 + 20 * Math.sin(f / 15 + i)} spark={0.6} f={f} />
            </g>
          ))}
          <g transform={`translate(3360,520) scale(${spr(f, tPr - 6)})`}>
            <PriceTag w={0.9} color={C.chartUp} />
          </g>
          {/* the queue around the block */}
          <rect x={4750} y={880} width={2700} height={900} fill={C.stone} />
          <g transform="translate(6500,880)">
            <rect x={-260} y={-480} width={520} height={480} fill={C.evWhite} />
            <rect x={-80} y={-260} width={160} height={260} fill={C.screenBlue} />
            <rect x={-260} y={-500} width={520} height={30} fill={C.evRed} />
            <rect x={-60} y={-380} width={120} height={80} rx={8} fill={C.steel} />
          </g>
          <Crowd f={f} x0={4600} x1={6200} y={900} rows={3} seed={12} s={1.0} cheer={0} dark={0.1} />
          {Array.from({ length: 14 }, (_, i) => {
            const t0 = tDe - 40 + i * 6;
            const p = clamp((f - t0) / 24);
            if (p <= 0 || p >= 1) return null;
            const x0 = 5400 + rand(i, 4) * 700;
            return (
              <g key={i} transform={`translate(${tween(p, 0, 1, x0, 6500)},${tween(p, 0, 1, 700, 540) - 120 * Math.sin(Math.PI * p)})`}>
                <Coin r={20} spin={f * 0.3 + i} />
              </g>
            );
          })}
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S54 production hell (130-133)
const hellK = (T: T) =>
  moves([
    at(0, 960, 500, 1.05),
    at(T.find(131, "robots") - 20, 1100, 460, 1.3, 50),
    at(T.s(132) - 20, 3360, 500, 1.1, 30),
    at(T.s(133) - 20, 5760, 520, 1.15, 30),
    at(T.find(133, "slept") - 10, 5900, 600, 1.45, 70),
  ]);
const Hell: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = hellK(T);
  const tCh = T.find(130, "choked");
  const tJa = T.find(131, "jamming");
  const tBi = T.find(132, "billions");
  const tBa = T.find(132, "bankrupt");
  const tHe = T.find(133, "hell");
  const tSl = T.find(133, "slept");
  const run = 1 - clamp((f - tCh + 20) / 40);
  const jam = clamp((f - tJa + 30) / 20);
  const beacon = clamp((f - tCh) / 30);
  const elon: Act = {
    seed: 941,
    expr: [[0, "angry"], [T.find(131, "bet"), "nervous"], [tJa, "angry"]],
    gest: [[0, "hips"], [T.find(131, "automation") - 10, "presentL"], [tJa, "sides"]],
    look: [[0, -0.6, 0], [tJa, -0.8, -0.3]],
    turn: [[0, -0.4]],
  };
  const short = (seed: number, d: number): Act => ({
    seed,
    expr: [[0, "scheming"], [tBa + d, "joy"]],
    gest: [[0, "fold"], [tBi + d, "point"], [tBa + d, "shrug"]],
    look: [[0, d ? -0.5 : 0.5, -0.3]],
    turn: [[0, d ? -0.4 : 0.4]],
  });
  const sleeper: Act = {
    seed: 943,
    expr: [[0, "tired"], [tSl, "tired"]],
    gest: [[0, "fold"]],
    look: [[0, 0, 0.8]],
    turn: [[0, 0.2]],
    lean: [[0, -8]],
  };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="hl" focus={1}>
        <Layer depth={0.85} name="wall">
          <RoomBack id="hlw" f={f} wall={C.steelBlue} night={0.3} panels="slats" lamps={8} lampColor={C.spot} x1={2100} />
          <rect x={-900} y={-500} width={3000} height={1200} fill={C.tickerRed} opacity={0.16 * beacon * (0.85 + 0.15 * Math.sin(f / 16))} />
          <rect x={2100} y={-500} width={1700} height={1200} fill={C.stageDark} />
          <g transform={`translate(${960 + 2400 * 0.85},280)`}><TradeBoard w={700} h={360} f={f} trend={-1} t={clamp((f - T.s(132) + 30) / 90)} seed={13} /></g>
          <rect x={3800} y={-500} width={2400} height={1200} fill={mixHex(C.steelBlue, C.nightTop, 0.7)} />
          <g transform={`translate(${960 + 4800 * 0.85 + 300},180)`}>
            <rect x={-220} y={-120} width={440} height={240} fill={C.nightTop} />
            <circle cx={90} cy={-30} r={50} fill={C.moon} />
            <circle cx={110} cy={-46} r={46} fill={C.nightTop} />
          </g>
        </Layer>
        <Layer depth={0.92} name="floor">
          <RoomFloor id="hlf" color={C.stone} dark={C.stoneDark} kind="tiles" night={0.3} />
          <rect x={2700} y={700} width={4000} height={900} fill={mixHex(C.stone, C.nightTop, 0.4)} />
          <rect x={-1400} y={700} width={600} height={900} fill={C.stone} />
        </Layer>
        <Layer depth={1} name="action">
          {[300, 820, 1340, 1860].map((x, i) => {
            const tw = jam * 18 * Math.sin(f * 1.3 + i * 2);
            return (
              <g key={i} transform={`translate(${x},860)`}>
                <RobotArm s={0.85} a1={-20 + 20 * Math.sin(f / 18 + i) * (1 - jam) + tw} a2={60 + 25 * Math.sin(f / 14 + i) * (1 - jam) - tw} a3={30 + tw * 2} spark={jam > 0 ? 0.8 : 0.4} f={f} color={jam > 0.5 ? C.robotOrangeDark : C.robotOrange} />
                <circle cx={60} cy={-320} r={14} fill={C.tickerRed} opacity={beacon * (0.5 + 0.5 * Math.sin(f / 4 + i))} />
              </g>
            );
          })}
          <AssemblyLine f={f} x0={-200} x1={2300} y={900} run={run} jam={jam} />
          {beacon > 0 && [0, 1, 2].map((i) => {
            const u = ((f - tCh) * 0.6 + i * 30) % 90;
            return <circle key={i} cx={1000 + i * 300} cy={760 - u * 3} r={40 + u} fill={C.cloudShade} opacity={0.45 * (1 - u / 90)} />;
          })}
          <Character design={ELON_TEE} act={elon} f={f} x={1600} y={905} scale={1.2} facing={-1} />
          {/* the short sellers */}
          <Character design={EX.trader1} act={short(942, 0)} f={f} x={3360 - 330} y={905} scale={1.25} />
          <Character design={EX.trader3} act={short(944, 8)} f={f} x={3360 + 330} y={905} scale={1.25} facing={-1} />
          <g transform="translate(3360,920)">
            {Array.from({ length: Math.floor(clamp((f - tBi + 10) / 40) * 10) }, (_, i) => (
              <g key={i} transform={`translate(${(i % 5) * 40 - 80},${-Math.floor(i / 5) * 20})`}><Cash w={60} h={30} n={1} /></g>
            ))}
            <path d="M-40,-200 L40,-200 L40,-120 L80,-120 L0,-40 L-80,-120 L-40,-120 Z" fill={C.tickerRed} transform={`scale(${spr(f, tBa - 6)})`} />
          </g>
          {/* production hell: sleeping on the floor */}
          <rect x={4600} y={880} width={3000} height={900} fill={mixHex(C.stone, C.nightTop, 0.4)} />
          <g transform={`translate(${5900},905)`}>
            <rect x={-260} y={-520} width={60} height={520} fill={C.steelDark} />
            <ellipse cx={-110} cy={-150} rx={90} ry={44} fill={C.shirtWhite} />
          </g>
          <Character design={ELON_TEE} act={sleeper} f={f} x={5860} y={seatY2(1.2)} scale={1.2} legs={false} />
          <path d="M5640,905 Q5700,820 5860,812 Q6080,808 6160,905 Z" fill={C.steelBlue} />
          <rect x={4600} y={880} width={3000} height={900} fill={C.tickerRed} opacity={0.12 * clamp((f - tHe) / 30)} />
          {f > tSl && [0, 1, 2].map((i) => {
            const u = ((f - tSl) * 0.5 + i * 40) % 120;
            return <circle key={i} cx={5960 + u * 0.8} cy={520 - u * 1.2} r={8 + u * 0.12} fill="#FFF" opacity={0.5 * (1 - u / 120)} />;
          })}
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};
const seatY2 = (s: number) => 905 + 90 * s;

// ───────────────────────────────────────── S55 the tent (134-135)
const tentK = (T: T) =>
  moves([
    at(0, 960, 440, 1.0),
    at(T.find(134, "tent") - 10, 960, 420, 1.0, 60),
    at(T.find(134, "built") - 20, 960, 560, 1.6, 60),
    at(T.s(135) - 20, 1100, 500, 1.05, 60),
  ]);
const Tent: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = tentK(T);
  const tGi = T.find(134, "giant");
  const tBu = T.find(134, "built");
  const tWo = T.find(135, "workers");
  const tSe = T.find(135, "seven");
  const up = E.outBack(clamp((f - tGi + 10) / 50));
  const days = Math.floor(clamp((f - T.s(135) + 20) / (tSe - T.s(135) + 20)) * 7);
  const out = clamp((f - tBu) / 600);
  const crew = (seed: number, d: number): Act => ({
    seed,
    expr: [[0, "earnest"], [tSe + d, "joy"]],
    gest: [[0, "hold"], [tWo + d, "fist"], [tSe + d, "cheer"]],
    look: [[0, 0.4, 0]],
    turn: [[0, d % 2 ? -0.4 : 0.4]],
    hop: [tSe + 10 + d],
  });
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="tn" focus={1}>
        <Layer depth={0.1} name="sky">
          <Sky id="tn-sky" mode="day" f={f} sun={[1600, 150]} clouds={6} />
        </Layer>
        <Layer depth={0.4} name="far">
          <Hills y={620} color={C.mtnFar} seed={2} amp={70} />
          <rect x={-1400} y={520} width={1600} height={180} fill={C.steelBlue} />
          {Array.from({ length: 8 }, (_, i) => <rect key={i} x={-1300 + i * 190} y={560} width={120} height={60} fill={C.windowGlow} opacity={0.4} />)}
        </Layer>
        <Layer depth={0.8} name="lot">
          <rect x={-1400} y={640} width={4800} height={900} fill={C.slate} />
          {Array.from({ length: 30 }, (_, i) => <rect key={i} x={-1300 + i * 160} y={650} width={6} height={110} fill={C.chalkLine} opacity={0.7} />)}
          <g transform={`translate(960,700) scale(1,${up})`}>
            <BigTent w={1300} h={480} open={clamp((f - tBu + 30) / 30)} glow={0.8} />
          </g>
          {up > 0.9 && <g transform="translate(960,700)"><g transform={`scale(${clamp((f - tBu + 30) / 30)})`}><AssemblyLine f={f} x0={-380} x1={380} y={-40} run={1} /></g></g>}
        </Layer>
        <Layer depth={1} name="action">
          {/* cars rolling out into rows */}
          {Array.from({ length: Math.floor(out * 24) }, (_, i) => (
            <g key={i} transform={`translate(${-300 + (i % 8) * 340 + (Math.floor(i / 8) % 2) * 170},${930 + Math.floor(i / 8) * 70})`}>
              <EV kind="compact" s={0.5} color={[C.evWhite, C.evRed, C.evGrey, C.evBlue][i % 4]} f={f} />
            </g>
          ))}
          <g transform="translate(1600,330)" opacity={clamp((f - T.s(135) + 20) / 20)}>
            <rect x={-230} y={-80} width={460} height={130} rx={12} fill={C.paper} />
            {Array.from({ length: 7 }, (_, i) => (
              <g key={i}>
                <rect x={-210 + i * 60} y={-60} width={50} height={90} rx={6} fill={i < days ? C.chartUp : C.paperShade} />
              </g>
            ))}
          </g>
          {[300, 520].map((x, i) => <Character key={i} design={i ? EX.worker2 : EX.worker1} act={crew(951 + i, i * 6)} f={f} x={x} y={905} scale={1.15} />)}
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S56 momentum: crew to orbit, a fleet of crossovers (136-138)
const PZ = 960;
const momK = (T: T) =>
  moves([
    at(0, 960, 420, 1.0),
    at(T.find(137, "Crew") - 20, 1100, 380, 1.25, 50),
    at(T.find(137, "flew") - 10, 1150, -100, 1.0, 90),
    at(T.find(137, "returning") - 10, 1100, 460, 1.0, 100),
    at(T.s(138) - 20, 3360, 500, 1.0, 30),
    at(T.find(138, "bestselling") - 20, 3600, 470, 1.15, 50),
  ]);
const Momentum: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = momK(T);
  const tMo = T.find(136, "surged");
  const tFl = T.find(137, "flew");
  const tSt = T.find(137, "Station");
  const tRe = T.find(137, "returning");
  const tLa = T.find(138, "launched");
  const tBs = T.find(138, "bestselling");
  const lift = clamp((f - tFl) / 160);
  const ry = -2200 * E.inCubic(lift);
  const dock = E.inOutCubic(clamp((f - tSt + 40) / 100));
  const astro = (seed: number, d: number): Act => ({
    seed,
    expr: [[0, "happy"], [T.find(137, "astronauts") + d, "joy"]],
    gest: [[0, "wave"], [T.find(137, "astronauts") + 40 + d, "cheer"]],
    look: [[0, 0, 0]],
    turn: [[0, d ? -0.3 : 0.3]],
  });
  const fleet = clamp((f - tLa) / 160);
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="mo" focus={1}>
        <Layer depth={0.06} name="sky">
          <SkyMix id="mo-sky" from="day" to="night" t={0.85 * E.inOutSine(clamp((f - tFl) / 200)) * (1 - E.inOutSine(clamp((f - tRe + 20) / 160)))} f={f} x0={-1400} x1={3400} />
        </Layer>
        <Layer depth={0.3} name="far">
          <rect x={-1400} y={640} width={2600} height={600} fill={C.ocean} />
          <path d="M-1400,660 Q0,620 1200,650 L1200,1200 L-1400,1200 Z" fill={C.sandstone} opacity={0.0} />
          <Crowd f={f} x0={-600} x1={700} y={740} rows={2} seed={21} s={0.6} cheer={clamp((f - tRe) / 30)} dark={0.2} />
          <Hills y={690} color={C.hill} seed={4} amp={30} x0={1200} x1={4400} />
        </Layer>
        <Layer depth={0.8} name="pad">
          <rect x={-1400} y={760} width={2800} height={900} fill={mixHex(C.grass, C.sandstone, 0.4)} />
          <g transform={`translate(${PZ + 300},760)`}>
            <g transform="translate(150,0)"><LaunchTower h={760} s={0.85} f={f} w={100} arms armY={660} armOpen={clamp((f - tFl + 60) / 40)} /></g>
            <Pad w={360} s={0.8} scorch={lift} />
            <g transform={`translate(0,${-8 + ry})`} opacity={1 - E.inOutCubic(clamp((f - tSt + 80) / 70))}>
              <Plume f={f} s={0.5} p={clamp((f - tFl + 14) / 14)} len={1.8} />
              <Rocket kind="f9" id="mo-r" s={0.75} scorch={lift * 0.5} />
              <g transform="translate(0,-570)"><Capsule s={0.5} trunk={false} /></g>
            </g>
            <Billow f={f} t={clamp((f - tFl + 10) / 70)} s={0.6} o={1 - clamp((f - tFl - 200) / 80)} />
          </g>
          {/* the station, high above */}
          <g transform={`translate(${PZ + 300},-260)`} opacity={clamp((f - tFl - 60) / 30)}>
            <Station s={0.6} f={f} />
            <g transform={`translate(${tween(dock, 0, 1, -500, -150)},0) rotate(90)`} opacity={clamp((f - tSt + 50) / 30)}><Capsule s={0.4} trunk={false} /></g>
          </g>
          <Confetti f={f} t0={tRe} x0={0} x1={1900} y0={-100} y1={900} n={50} seed={5} />
        </Layer>
        <Layer depth={1} name="action">
          <Character design={EX.astro1} act={astro(961, 0)} f={f} x={420} y={905} scale={1.15} />
          <Character design={EX.astro2} act={astro(962, 8)} f={f} x={620} y={905} scale={1.15} facing={-1} />
          {f < tMo + 50 && [0, 1, 2, 3].map((i) => (
            <rect key={i} x={-200 + ((f - tMo + 60) * 40 + i * 300) % 2400} y={200 + i * 120} width={300} height={6} rx={3} fill="#FFF" opacity={0.5 * clamp((f - tMo + 60) / 10)} />
          ))}
          {/* the crossover fleet */}
          <rect x={2200} y={880} width={2400} height={900} fill={C.slate} />
          {Array.from({ length: 12 }, (_, i) => {
            const lane = i % 3;
            const x = 2300 + ((f * (4 + lane) + i * 420) % 2400);
            return fleet * 12 > i ? (
              <g key={i} transform={`translate(${x},${900 + lane * 70})`}><EV kind="suv" s={0.5} color={[C.evWhite, C.evGrey, C.evBlue, C.evRed][i % 4]} f={f} roll={x} /></g>
            ) : null;
          })}
          <g transform={`translate(3600,700) scale(${spr(f, tBs - 6)})`}>
            <rect x={-200} y={0} width={400} height={180} fill={C.domeGold} />
            <rect x={-200} y={0} width={400} height={20} fill={C.brassLight} />
            <g transform="translate(0,0)"><EV kind="suv" s={0.7} color={C.evRed} f={f} /></g>
            <Glow id="mo-pg" x={0} y={-60} r={320} color={C.domeGold} opacity={0.5} />
          </g>
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S57 a trillion (139-140)
const trK = (T: T) =>
  moves([
    at(0, 960, 500, 1.15),
    at(T.find(139, "Hertz") - 20, 1200, 700, 1.25, 60),
    at(T.find(139, "order") - 10, 960, 680, 1.15, 50),
    at(T.find(139, "market") - 20, 960, 300, 1.0, 60),
    at(T.find(139, "trillion") - 10, 960, -200, 1.0, 70),
    at(T.s(140) - 10, 2900, 420, 1.0, 40),
    at(T.find(140, "combined") - 20, 2900, 260, 0.98 + 0.02, 60),
  ]);
const Trillion: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = trK(T);
  const tHz = T.find(139, "order");
  const tCr = T.find(139, "crossed");
  const tLa = T.find(140, "laughed");
  const tWo = T.find(140, "worth");
  const fill = clamp((f - tHz + 20) / 60);
  const tower = 3 + 40 * E.inCubic(clamp((f - tCr + 30) / 60));
  const crit = (seed: number, d: number): Act => ({
    seed,
    expr: [[0, "scheming"], [tLa + d, "joy"], [tWo + d, "shocked"]],
    gest: [[0, "fold"], [tLa + d, "shrug"], [tWo + d, "sides"]],
    look: [[0, 0.2, 0], [tWo, 0.6, -0.8]],
    turn: [[0, 0.3]],
  });
  const giants = [10, 8, 7, 6, 5];
  const grow = E.inOutCubic(clamp((f - tWo + 10) / 60));
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="tr" focus={1}>
        <Layer depth={0.08} name="sky">
          <SkyMix id="tr-sky" from="day" to="dusk" t={clamp((f - T.s(140)) / 60)} f={f} x0={-1400} x1={3400} clouds={8} />
        </Layer>
        <Layer depth={0.4} name="far">
          <Skyline y={700} seed={31} color={C.mtnFar} f={f} x0={-1400} x1={4400} />
        </Layer>
        <Layer depth={1} name="action">
          <rect x={-1400} y={880} width={7000} height={900} fill={C.slate} />
          {/* the rental lot filling */}
          {Array.from({ length: Math.floor(fill * 18) }, (_, i) => (
            <g key={i} transform={`translate(${200 + (i % 6) * 300},${900 + Math.floor(i / 6) * 60 - 120 * (1 - clamp((f - tHz + 20 - i * 3) / 14))})`}>
              <EV kind="compact" s={0.42} color={[C.evWhite, C.evGrey, C.evBlue][i % 3]} f={f} />
            </g>
          ))}
          <g transform="translate(1700,880)">
            <rect x={-160} y={-200} width={320} height={200} fill={C.mustard} />
            <rect x={-130} y={-150} width={110} height={150} fill={C.screenBlue} />
            <rect x={-200} y={-230} width={400} height={40} fill={C.teeBlack} />
          </g>
          {/* the value tower */}
          <g transform="translate(960,880)"><CoinTower n={tower} r={70} glow={clamp((f - tCr) / 20)} /></g>
          {/* combined giants against it */}
          <g transform="translate(2400,880)">
            {giants.map((n, i) => (
              <g key={i} transform={`translate(${i * 150},0)`}><CoinTower n={n * (1 - grow) + (n / 2) * grow} r={50} /></g>
            ))}
          </g>
          <g transform="translate(3500,880)"><CoinTower n={6 + 46 * grow} r={70} glow={grow} /></g>
          <Character design={EX.critic1} act={crit(971, 0)} f={f} x={2560} y={905} scale={1.1} />
          <Character design={EX.critic2} act={crit(972, 8)} f={f} x={2780} y={905} scale={1.1} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S58 subscribe (141)
const subK = (T: T) => moves([at(0, 960, 540, 1.25), at(T.find(141, "subscribe") - 20, 960, 540, 1.05, 60)]);
const Subscribe: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = subK(T);
  const tS = T.find(141, "subscribe");
  const tN = T.find(141, "never");
  const press = clamp((f - tS) / 6) * (1 - clamp((f - tS - 8) / 8));
  const on = f > tS + 6 ? 1 : 0;
  const bell = clamp((f - tN) / 40);
  const hx = tween(f, tS - 40, tS, 1500, 1010, E.outCubic);
  const hy = tween(f, tS - 40, tS, 900, 590, E.outCubic);
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="sb" focus={1}>
        <Layer depth={0.2} name="bg">
          <SpaceBg id="sb-bg" f={f} />
          <g transform="translate(400,840)"><Rocket kind="f9" id="sb-r" s={0.6} /></g>
          <g transform="translate(1600,900)"><EV kind="sedan" s={0.8} color={C.evRed} f={f} /></g>
        </Layer>
        <Layer depth={1} name="ui">
          <g transform={`translate(960,540) scale(${1 - 0.06 * press})`}>
            <rect x={-260} y={-90} width={520} height={180} rx={90} fill="#000" opacity={0.25} transform="translate(0,10)" />
            <rect x={-260} y={-90} width={520} height={180} rx={90} fill={on ? C.greyCloth : C.cola} />
            <path d="M-40,-50 L50,0 L-40,50 Z" fill="#FFF" />
            <g transform={`translate(380,0) rotate(${22 * Math.sin(bell * 30) * (1 - bell)})`} opacity={clamp((f - tS) / 20)}>
              <path d="M-44,30 Q-44,-50 0,-56 Q44,-50 44,30 L56,44 L-56,44 Z" fill={C.mustard} />
              <circle cy={54} r={13} fill={C.mustard} />
            </g>
          </g>
          <g transform={`translate(${hx},${hy}) scale(${1 - 0.1 * press})`}>
            <path d="M0,0 L0,90 L22,70 L40,110 L58,100 L40,62 L70,62 Z" fill="#FFF" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
          </g>
          <Confetti f={f} t0={tS + 6} x0={300} x1={1600} y0={-100} y1={900} n={60} seed={14} />
          <Motes f={f} area={[0, 0, 1920, 1080]} n={20} seed={2} opacity={0.4} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

export const CH9: EShot[] = [
  { id: "direct", first: 119, trans: () => ({ type: "whip", dur: 26, dir: 1 }), render: (f, T) => <Direct f={f} T={T} /> },
  { id: "ipo", first: 122, trans: () => ({ type: "whip", dur: 26, dir: -1 }), render: (f, T) => <Ipo f={f} T={T} /> },
  { id: "models", first: 123, trans: () => ({ type: "whip", dur: 26, dir: 1, vertical: true }), render: (f, T) => <ModelS f={f} T={T} /> },
  { id: "model3", first: 127, trans: () => ({ type: "whip", dur: 26, dir: -1 }), render: (f, T) => <Model3 f={f} T={T} /> },
  { id: "hell", first: 130, trans: () => ({ type: "whip", dur: 26, dir: 1 }), render: (f, T) => <Hell f={f} T={T} /> },
  { id: "tent", first: 134, trans: () => ({ type: "whip", dur: 26, dir: -1, vertical: true }), render: (f, T) => <Tent f={f} T={T} /> },
  { id: "momentum", first: 136, trans: () => ({ type: "whip", dur: 26, dir: 1 }), render: (f, T) => <Momentum f={f} T={T} /> },
  { id: "trillion", first: 139, trans: () => ({ type: "whip", dur: 40, dir: -1 }), render: (f, T) => <Trillion f={f} T={T} /> },
  { id: "subscribe", first: 141, trans: () => ({ type: "bloom", dur: 36, x: 960, y: 300, color: C.brassLight }), render: (f, T) => <Subscribe f={f} T={T} /> },
];

export { Plant, Palm, Table3D, Globe, Pad, Billow, shade };
