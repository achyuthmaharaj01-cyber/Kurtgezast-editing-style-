// Chapter 8: rewriting the industries. Legacy markups, the airline question, in-house parts, the
// barge crashes, the first landing at the Cape and the launch cadence. Sentences 107-118.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Camera, Layer } from "../../components/camera/Camera";
import { Character } from "../../components/character/Character";
import { Act } from "../../components/character/types";
import { Glow, Motes } from "../../components/fx/fx";
import { Cash, Coin } from "../../components/props/biz";
import { Hills, Sky, SkyMix } from "../../sets/kit";
import { C } from "../../style/tokens";
import { E, clamp, mixHex, rand, shade, spr, tween } from "../../lib/anim";
import { EShot, walker } from "./shot";
import { T, at, moves } from "./tl";
import { ELON_00S, ELON_TEE, EX } from "./cast";
import { Beam, Jet, LightPool, Palm, Table3D } from "../jensen/world";
import { Barge, Billow, Fireball, Globe, LaunchTower, Pad, Plume, Rocket, Sea, SpaceBg, Stars } from "./space";
import { CalendarGrid, PriceTag, RobotArm, Skip } from "./things";
import { RoomBack, RoomFloor } from "./sets";
import { toLayer } from "./ch7";

const cw = (d: number, p: number, c = 960) => c + (p - c) / d;

// ───────────────────────────────────────── S44 legacy: old giants, markups, rockets in the sea (107-110)
const LZ = [960, 3360, 5760];
const SHEDS = [2720, 3070, 3420, 3770, 4120];
const legacyK = (T: T) =>
  moves([
    at(0, 760, 600, 1.5),
    at(T.find(108, "two") - 20, LZ[0], 440, 1.0, 90),
    at(T.s(109) - 26, 2620, 520, 1.12, 30),
    at(T.s(109) + 10, 4160, 500, 1.12, 300),
    at(T.s(110) - 20, LZ[2], 470, 1.0, 30),
  ]);

const OldGiant: React.FC<{ kind: "hangar" | "plant"; f: number }> = ({ kind, f }) =>
  kind === "hangar" ? (
    <g>
      <path d="M-380,0 L-380,-300 Q0,-560 380,-300 L380,0 Z" fill={mixHex(C.brickWallDark, C.duskTop, 0.35)} />
      {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${-380 + i * 95},0 L${-380 + i * 95},${-300 - Math.sin((i / 8) * Math.PI) * 240}`} stroke={C.steelDark} strokeWidth={6} opacity={0.4} />)}
      <rect x={-260} y={-250} width={520} height={250} fill={mixHex(C.steelDark, C.duskTop, 0.3)} />
      {Array.from({ length: 8 }, (_, i) => <rect key={`d${i}`} x={-260 + i * 65} y={-250} width={4} height={250} fill={C.stageDark} opacity={0.5} />)}
      <g transform="translate(470,0)">
        <LaunchTower h={620} s={0.8} f={f} color={mixHex(C.steelDark, C.duskTop, 0.3)} w={90} />
      </g>
    </g>
  ) : (
    <g>
      <rect x={-420} y={-300} width={840} height={300} fill={mixHex(C.brickWall, C.duskTop, 0.3)} />
      {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M${-420 + i * 140},-300 L${-420 + i * 140},-400 L${-280 + i * 140},-300 Z`} fill={mixHex(C.slateDark, C.duskTop, 0.3)} />)}
      {[-300, -150, 160, 310].map((x, i) => (
        <g key={i}>
          <rect x={x - 26} y={-620} width={52} height={320} fill={mixHex(C.brickWallDark, C.duskTop, 0.3)} />
          {[0, 1, 2].map((j) => {
            const u = ((f * 0.5 + j * 40 + i * 17) % 120) / 120;
            return <circle key={j} cx={x + 30 * u} cy={-640 - u * 220} r={30 + 50 * u} fill={C.cloudShade} opacity={0.5 * (1 - u)} />;
          })}
        </g>
      ))}
      {Array.from({ length: 10 }, (_, i) => <rect key={`w${i}`} x={-390 + i * 80} y={-230} width={50} height={80} fill={mixHex(C.windowGlow, C.duskTop, 0.4)} opacity={0.7} />)}
    </g>
  );

const Legacy: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = legacyK(T);
  const tTwo = T.find(108, "two");
  const tHun = T.find(109, "hundreds");
  const tL = T.find(110, "launched") - 10;
  const tO = T.find(110, "ocean") - 6;
  const rise = E.outCubic(clamp((f - tTwo + 10) / 60));
  const ew = walker(f, -30, T.s(107) + 60, 420, 820, 0.95);
  const p0 = T.s(109) - 20;
  const p1 = T.s(110) - 30;
  const px = tween(f, p0, p1, 2500, 4300);
  const passAt = (X: number) => p0 + ((X - 2500) / 1800) * (p1 - p0);
  const p = clamp((f - tL) / (tO - tL));
  const rx = 5300 + 1100 * p;
  const ry = 830 - 900 * Math.sin(Math.PI * p) + 30 * p;
  const ang = (Math.atan2(-900 * Math.PI * Math.cos(Math.PI * p) + 30, 1100) * 180) / Math.PI + 90;
  const sink = clamp((f - tO) / 80);
  const elon: Act = {
    seed: 801,
    expr: [[0, "tired"], [T.s(107) + 40, "happy"], [tTwo - 10, "curious"], [tTwo + 40, "earnest"]],
    gest: [[0, "rest"], [T.s(107) + 70, "hips"], [tTwo + 30, "fist"]],
    look: [[0, 0.5, 0], [tTwo, 0.2, -0.8]],
    turn: [[0, 0.3], [tTwo, 0]],
  };
  const elon2: Act = {
    seed: 802,
    expr: [[0, "curious"], [tL + 40, "earnest"], [tO, "shocked"], [tO + 50, "angry"]],
    gest: [[0, "fold"], [tO, "sides"], [tO + 50, "hips"]],
    look: [[0, 0.6, -0.4], [tL + 40, 0.8, -0.6], [tO - 20, 0.9, 0.2]],
    turn: [[0, 0.4]],
  };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="lg" focus={1}>
        <Layer depth={0.08} name="sky">
          <Sky id="lg-sky" mode="dusk" f={f} sun={[860, 560]} x0={-1400} x1={3400} clouds={6} />
        </Layer>
        <Layer depth={0.35} name="far">
          <Hills y={640} color={mixHex(C.mtnFar, C.duskBottom, 0.4)} seed={3} amp={60} x0={-1400} x1={2500} />
          <Sea y={650} f={f} x0={2300} x1={4800} depth={600} />
          {/* hundreds of supplier roofs across the land */}
          {Array.from({ length: 90 }, (_, i) => {
            const a = spr(f, tHun - 10 + (i % 30) * 2);
            const x = 900 + rand(i, 11) * 1350;
            const y = 640 + rand(i, 12) * 90;
            return a > 0.01 ? (
              <g key={i} transform={`translate(${x},${y}) scale(${0.5 * a})`}>
                <rect x={-30} y={-26} width={60} height={26} fill={[C.wallCream, C.wallBlue, C.wallOchre][i % 3]} />
                <path d="M-36,-24 L0,-46 L36,-24 Z" fill={[C.roofRed, C.slateDark, C.teal][i % 3]} />
              </g>
            ) : null;
          })}
        </Layer>
        <Layer depth={0.5} name="giants">
          <g opacity={clamp(rise * 4)}>
          <g transform={`translate(560,${780 + 520 * (1 - rise)})`}><OldGiant kind="hangar" f={f} /></g>
          <g transform={`translate(1440,${780 + 520 * (1 - rise)})`}><OldGiant kind="plant" f={f} /></g>
          </g>
          <rect x={-1400} y={760} width={3600} height={900} fill={mixHex(C.grassDark, C.duskBottom, 0.25)} />
        </Layer>
        <Layer depth={1} name="action">
          {/* the knoll at dawn */}
          <path d="M-1400,900 Q300,820 960,850 Q1600,870 2300,920 L2300,1600 L-1400,1600 Z" fill={mixHex(C.grass, C.duskBottom, 0.2)} />
          <Character design={ELON_00S} act={elon} f={f} x={ew.x} y={890} scale={0.95} walk={ew.walk} facing={1} />
          {/* the supplier line */}
          <rect x={2300} y={880} width={2200} height={700} fill={C.slate} />
          {SHEDS.map((x, i) => (
            <g key={i} transform={`translate(${x},810)`}>
              <rect x={-130} y={-260} width={260} height={260} fill={[C.wallOchre, C.wallBlue, C.wallGreen, C.wallRose, C.wallCream][i]} />
              <path d="M-150,-250 L0,-340 L150,-250 Z" fill={[C.roofRed, C.slateDark, C.teal, C.roofSlate, C.royalRed][i]} />
              <rect x={-70} y={-200} width={140} height={200} fill={C.stageDark} />
              <rect x={-70} y={-200} width={140} height={20} fill="#000" opacity={0.3} />
              <rect x={80} y={-200} width={36} height={36} fill={C.windowGlow} opacity={0.6} />
            </g>
          ))}
          <rect x={2400} y={800} width={2000} height={34} rx={14} fill={C.steelDark} />
          {Array.from({ length: 40 }, (_, i) => <circle key={i} cx={2420 + i * 50} cy={817} r={10} fill={C.steel} transform={`rotate(${f * 6} ${2420 + i * 50} 817)`} />)}
          {/* the rocket part riding the belt, collecting tags */}
          <g transform={`translate(${px},800)`}>
            <rect x={-110} y={-130} width={220} height={130} rx={10} fill={C.rocketWhite} />
            <rect x={-110} y={-130} width={60} height={130} fill="#FFF" opacity={0.35} />
            <rect x={-110} y={-40} width={220} height={16} fill={C.interstage} />
            {SHEDS.map((X, i) => {
              const a = spr(f, passAt(X));
              return a > 0.01 ? (
                <g key={i} transform={`translate(${-90 + (i % 2) * 20},${-150 - i * 54}) rotate(${i % 2 ? 5 : -5}) scale(${a})`}>
                  <PriceTag w={0.62 + i * 0.12} color={C.mustard} />
                </g>
              ) : null;
            })}
          </g>
          {/* the coast: launch, then the whole rocket into the ocean */}
          <path d="M4400,880 L5500,860 Q5620,870 5700,960 L5700,1600 L4400,1600 Z" fill={mixHex(C.sandstone, C.duskBottom, 0.2)} />
          <Sea y={850} f={f} x0={5640} x1={7600} depth={700} />
          <g transform="translate(5300,862)">
            <Pad w={300} s={0.7} scorch={clamp((f - tL) / 40)} />
            <g transform="translate(110,-6)"><LaunchTower h={560} s={0.7} f={f} w={80} /></g>
            <Billow f={f} t={clamp((f - tL + 6) / 60)} s={0.5} o={1 - clamp((f - tL - 100) / 60)} />
          </g>
          {f < tO && (
            <g transform={`translate(${f < tL ? 5300 : rx},${f < tL ? 856 : ry}) rotate(${f < tL ? 0 : ang})`}>
              <Plume f={f} s={0.42} p={clamp((f - tL + 14) / 14) * (1 - clamp((p - 0.4) / 0.1))} len={1.6} />
              <Rocket kind="f9" id="lg-r" s={0.5} scorch={p * 0.8} />
            </g>
          )}
          {f >= tO && (
            <g transform="translate(6400,850)">
              <Billow f={f} t={clamp((f - tO) / 30)} s={0.55} color={C.oceanFoam} o={1 - clamp((f - tO - 40) / 50)} />
              {[0, 1, 2].map((i) => {
                const u = clamp((f - tO - i * 12) / 70);
                return <ellipse key={i} cx={0} cy={6} rx={60 + 340 * u} ry={10 + 40 * u} fill="none" stroke={C.oceanFoam} strokeWidth={5} opacity={0.7 * (1 - u)} />;
              })}
              {Array.from({ length: 6 }, (_, i) => (
                <g key={i} transform={`translate(${-200 + i * 80},${-6 + 6 * Math.sin(f / 14 + i)}) rotate(${10 * Math.sin(f / 20 + i)})`} opacity={clamp((f - tO - 20) / 20) * (1 - sink * 0.3)}>
                  <Cash w={70} h={34} n={1} />
                </g>
              ))}
              {Array.from({ length: 5 }, (_, i) => {
                const u = ((f - tO) * 0.8 + i * 18) % 60;
                return <circle key={`bb${i}`} cx={-40 + i * 20} cy={-u * 0.3} r={6} fill="none" stroke="#FFF" strokeWidth={2} opacity={0.6 * (1 - u / 60)} />;
              })}
            </g>
          )}
          <Character design={ELON_00S} act={elon2} f={f} x={4950} y={890} scale={1.2} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S45 the airline question (111-112)
const airK = (T: T) =>
  moves([
    at(0, 560, 500, 1.22),
    at(T.find(112, "What") - 10, 1040, 460, 1.0, 50),
  ]);
const Airline: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = airK(T);
  const tQ = T.find(111, "question");
  const tWh = T.find(112, "What");
  const tTh = T.find(112, "threw");
  const tJ = T.find(112, "jet") + 6;
  const tFl = T.find(112, "flight");
  const land = clamp(f / Math.max(1, tQ));
  const lift = clamp((f - tTh) / (tJ - tTh));
  const drop = clamp((f - tJ) / 16);
  const taxi = clamp((f - tQ) / (tTh - tQ));
  const gx = tween(land, 0, 1, -300, 700, E.outCubic) + 160 * E.inOutSine(taxi);
  const gy = tween(land, 0, 1, 360, 722, E.outCubic);
  const jx = f < tTh ? gx : tween(lift, 0, 1, 860, 1560, E.inOutSine);
  const jy = f < tTh ? gy : f < tJ ? 722 - 420 * Math.sin((Math.PI / 2) * Math.min(1, lift * 1.6)) + 120 * clamp((lift - 0.6) / 0.4) : tween(drop, 0, 1, 422, 640, E.inCubic);
  const jr = f < tJ ? -6 * (1 - land) + 8 * lift : 8 + 14 * drop;
  const hookY = f < tWh ? -500 : f < tTh ? tween(f, tWh, tTh, -500, 650, E.outCubic) : f < tJ ? jy - 72 : tween(drop, 0, 1, jy - 72, -500);
  const hookX = f < tTh ? 860 : f < tJ ? jx : 1560;
  const elon: Act = {
    seed: 811,
    expr: [[0, "curious"], [tQ - 10, "scheming"], [tTh, "curious"], [tJ + 4, "shocked"], [tFl, "scheming"]],
    gest: [[0, "think"], [tQ - 6, "raise"], [tWh, "explain"], [tJ, "sides"], [tFl, "shrug"]],
    look: [[0, 0.6, -0.3], [tQ, 0.1, 0], [tTh, 0.7, -0.5], [tJ, 0.8, -0.1], [tFl, 0, 0]],
    turn: [[0, 0.4], [tQ, 0.1], [tTh, 0.5], [tFl, 0.1]],
  };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="al" focus={1}>
        <Layer depth={0.08} name="sky">
          <Sky id="al-sky" mode="day" f={f} sun={[1600, 140]} clouds={6} />
        </Layer>
        <Layer depth={0.35} name="far">
          <Hills y={660} color={C.mtnFar} seed={9} amp={50} />
          <g transform="translate(1400,668)">
            <rect x={-420} y={-120} width={840} height={120} fill={C.stone} />
            <rect x={-420} y={-120} width={840} height={50} fill={C.screenBlue} opacity={0.6} />
            <rect x={300} y={-300} width={50} height={190} fill={C.stone} />
            <path d="M270,-300 L380,-300 L360,-360 L290,-360 Z" fill={C.screenBlue} />
          </g>
        </Layer>
        <Layer depth={0.8} name="runway">
          <rect x={-1400} y={720} width={4800} height={900} fill={mixHex(C.grass, C.stone, 0.3)} />
          <rect x={-1400} y={740} width={4800} height={90} fill={C.slate} />
          {Array.from({ length: 30 }, (_, i) => <rect key={i} x={-1400 + i * 180} y={782} width={90} height={8} fill={C.chalkLine} opacity={0.8} />)}
          {/* the crane hook */}
          <rect x={hookX - 3} y={-900} width={6} height={hookY + 900} fill={C.steelDark} />
          <path d={`M${hookX - 16},${hookY} q0,30 16,30 q16,0 16,-24`} stroke={C.hazard} strokeWidth={8} fill="none" />
          <g transform={`translate(${jx},${jy}) rotate(${jr})`}><Jet s={0.5} f={f} stripe={C.royalRed} /></g>
          <g transform="translate(1600,800)">
            <Skip s={1.25} color={C.hazard} />
          </g>
          {f > tJ + 12 && (
            <g transform="translate(1600,560)"><Billow f={f} t={clamp((f - tJ - 12) / 30)} s={0.3} color={C.stone} o={1 - clamp((f - tJ - 40) / 40)} /></g>
          )}
        </Layer>
        <Layer depth={1} name="action">
          <Character design={ELON_00S} act={elon} f={f} x={230} y={905} scale={1.25} />
          {/* chain-link fence */}
          <g>
            <rect x={-1400} y={760} width={4800} height={6} fill={C.steel} />
            {Array.from({ length: 30 }, (_, i) => <rect key={i} x={-1400 + i * 160} y={760} width={8} height={300} fill={C.steel} />)}
            {Array.from({ length: 120 }, (_, i) => (
              <path key={`m${i}`} d={`M${-1400 + i * 40},766 l40,140 M${-1360 + i * 40},766 l-40,140`} stroke={C.steel} strokeWidth={2} opacity={0.5} />
            ))}
          </g>
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S46 in-house (113-114)
const FX2 = 3360;
const facK = (T: T) =>
  moves([
    at(0, 820, 470, 1.08),
    at(T.find(113, "eighty") - 24, 1260, 420, 1.22, 46),
    at(T.find(113, "inhouse") - 16, 900, 540, 1.05, 46),
    at(T.find(113, "spent") - 10, 560, 420, 1.3, 40),
    at(T.s(114) - 24, FX2, 520, 1.12, 30),
    at(T.find(114, "impossible") - 10, FX2, 500, 1.28, 50),
  ]);
const Donut: React.FC<{ v: number }> = ({ v }) => {
  const r = 120;
  const L = 2 * Math.PI * r;
  return (
    <g>
      <circle r={r} fill="none" stroke={C.stageMid} strokeWidth={46} />
      <circle r={r} fill="none" stroke={C.chartUp} strokeWidth={46} strokeDasharray={`${v * L} ${L}`} transform="rotate(-90)" />
      <g transform="translate(0,24)">
        <rect x={-50} y={-40} width={100} height={40} fill={C.steel} />
        {[0, 1, 2].map((i) => <path key={i} d={`M${-50 + i * 34},-40 L${-50 + i * 34},-66 L${-16 + i * 34},-40 Z`} fill={C.steel} />)}
        <rect x={20} y={-90} width={16} height={50} fill={C.steel} />
      </g>
    </g>
  );
};
const Factory2: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = facK(T);
  const t8 = T.find(113, "eighty");
  const tIn = T.find(113, "inhouse");
  const tSp = T.find(113, "spent");
  const tImp = T.find(114, "impossible");
  const v = 0.8 * E.inOutCubic(clamp((f - t8 + 6) / 40));
  const ew = walker(f, 0, t8 - 10, 1620, 1180, 1.2);
  const elon: Act = {
    seed: 821,
    expr: [[0, "earnest"], [t8, "proud"], [tIn, "happy"], [tSp, "earnest"]],
    gest: [[0, "rest"], [t8 - 10, "point"], [tIn - 10, "presentL"], [tSp, "fold"]],
    look: [[0, -0.6, 0], [t8 - 10, 0.5, -0.7], [tIn, -0.7, 0.2], [tSp, -0.6, -0.5]],
    turn: [[0, -0.3], [t8 - 10, 0.4], [tIn, -0.4]],
  };
  const eng = (seed: number, d: number): Act => ({
    seed,
    expr: [[0, "earnest"], [tIn + d, "happy"]],
    gest: [[0, "type"], [tIn + d, "hold"], [tIn + 60 + d, "type"]],
    look: [[0, 0.5, 0.5], [tIn + d, 0, 0]],
    turn: [[0, d ? -0.4 : 0.4]],
  });
  const critic = (seed: number, d: number): Act => ({
    seed,
    expr: [[0, "scheming"], [T.find(114, "called") + d, "joy"], [tImp + 30 + d, "scheming"]],
    gest: [[0, "fold"], [T.find(114, "called") + d, d ? "shrug" : "wave"], [tImp + 40 + d, "fold"]],
    look: [[0, d ? -0.6 : 0.6, 0], [tImp, 0, 0]],
    turn: [[0, d ? -0.4 : 0.4]],
    hop: [tImp - 6 + d],
  });
  const items = Array.from({ length: 10 }, (_, i) => tIn - 20 + i * 22);
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="fc" focus={1}>
        <Layer depth={0.85} name="wall">
          <RoomBack id="fcw" f={f} wall={C.steelBlue} night={0.1} panels="slats" lamps={8} lampColor={C.spot} x1={2150} wins={[{ x: 120, y: 60, w: 560, h: 160, cols: 4, rows: 1 }]}>
            <g transform="translate(1450,270)">
              <rect x={-200} y={-190} width={400} height={380} rx={12} fill={C.stageDark} />
              <Donut v={v} />
            </g>
            <g transform="translate(400,360)">
              <CalendarGrid w={180} h={200} crossed={10} ring={-1} />
              {Array.from({ length: 6 }, (_, i) => {
                const u = clamp((f - tSp - i * 10) / 40);
                return u > 0 && u < 1 ? (
                  <g key={i} transform={`translate(${-160 * u},${-200 * u + 300 * u * u}) rotate(${-200 * u})`} opacity={1 - u}>
                    <rect x={-90} y={-100} width={180} height={200} rx={6} fill={C.paper} />
                    <rect x={-90} y={-100} width={180} height={34} fill={C.tickerRed} />
                  </g>
                ) : null;
              })}
            </g>
          </RoomBack>
          {/* the competitors' boardroom */}
          <rect x={2150} y={-500} width={2400} height={1200} fill={C.woodDark} />
          {Array.from({ length: 16 }, (_, i) => <rect key={i} x={2150 + i * 150} y={-500} width={6} height={1200} fill={C.woodDeep} opacity={0.6} />)}
          <rect x={2150} y={420} width={2400} height={280} fill={C.wainscotDark} />
          <g transform={`translate(${960 + (FX2 - 960) * 0.85},250)`}>
            <rect x={-170} y={-120} width={340} height={240} rx={6} fill={C.brass} />
            <rect x={-154} y={-104} width={308} height={208} fill={C.skyDayBottom} />
            <g transform="translate(0,96)"><Rocket kind="missile" id="fc-oldr" s={0.42} /></g>
          </g>
        </Layer>
        <Layer depth={0.92} name="floor">
          <RoomFloor id="fcf" color={C.stone} dark={C.stoneDark} kind="tiles" night={0.05} />
          <rect x={-900} y={780} width={6000} height={10} fill={C.hazard} opacity={0.7} />
          <rect x={2150 * 0.92 / 0.85} y={690} width={2600} height={900} fill={C.rugRed} />
        </Layer>
        <Layer depth={1} name="action">
          {/* robots building engines */}
          {[260, 760].map((x, i) => (
            <g key={i} transform={`translate(${x},860)`}>
              <RobotArm s={0.8} a1={-20 + 14 * Math.sin(f / 30 + i)} a2={60 + 20 * Math.sin(f / 22 + i * 2)} a3={30 + 30 * Math.sin(f / 15 + i)} spark={0.5 + 0.5 * Math.sin(f / 4 + i)} f={f} />
              <g transform="translate(150,0)">
                <rect x={-50} y={-100} width={100} height={100} fill={C.steelDark} />
                <path d="M-30,-100 L-60,-210 L60,-210 L30,-100 Z" fill={C.interstage} />
                <ellipse cx={0} cy={-210} rx={60} ry={14} fill={C.stageDark} />
              </g>
            </g>
          ))}
          {/* the conveyor of parts made in-house */}
          <rect x={-300} y={890} width={2600} height={30} rx={12} fill={C.steelDark} />
          {items.map((t0, i) => {
            const x = -200 + (f - t0) * 6;
            if (f < t0 || x > 2200) return null;
            return (
              <g key={i} transform={`translate(${x},890) scale(${spr(f, t0)})`}>
                {i % 3 === 0 && <path d="M-30,0 L-46,-70 L46,-70 L30,0 Z" fill={C.interstage} />}
                {i % 3 === 1 && <rect x={-40} y={-80} width={80} height={80} rx={30} fill={C.rocketWhite} />}
                {i % 3 === 2 && <rect x={-50} y={-40} width={100} height={40} rx={8} fill={C.steel} />}
              </g>
            );
          })}
          <Character design={EX.engineer2} act={eng(822, 0)} f={f} x={520} y={905} scale={1.15} />
          <Character design={ELON_TEE} act={elon} f={f} x={ew.x} y={905} scale={1.2} walk={ew.walk} facing={f < t8 - 10 ? -1 : 1} />
          {/* competitors */}
          <Character design={EX.critic1} act={critic(823, 0)} f={f} x={FX2 - 190} y={905} scale={1.25} />
          <Character design={EX.critic2} act={critic(824, 8)} f={f} x={FX2 + 190} y={905} scale={1.25} facing={-1} />
          <Table3D x={FX2} y={990} w={700} d={120} h={210} color={C.woodDeep} top={C.woodDark}>
            <g transform="translate(0,-30)"><Rocket kind="missile" id="fc-model" s={0.28} /></g>
          </Table3D>
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S47 barges (115)
const bargeK = (T: T) =>
  moves([
    at(0, 960, 300, 1.05),
    at(T.find(115, "slammed") - 40, 960, 470, 1.15, 50),
    at(T.find(115, "balls") - 10, 960, 440, 1.0, 30),
  ]);
const Barges: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = bargeK(T);
  const tImp = T.find(115, "slammed") + 16;
  const tFb = T.find(115, "balls") - 4;
  const by = f < tImp ? tween(f, -40, tImp, -500, 695, E.outCubic) : 695;
  const tilt = 70 * E.inCubic(clamp((f - tImp - 4) / 36));
  const shake = f > tFb && f < tFb + 30 ? 10 * (1 - (f - tFb) / 30) * Math.sin(f * 2.1) : 0;
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="bg" focus={1}>
        <Layer depth={0.1} name="sky">
          <SkyMix id="bg-sky" from="dusk" to="storm" t={0.35} f={f} x0={-1400} x1={3400} clouds={8} />
        </Layer>
        <Layer depth={0.4} name="sea">
          <Sea y={560} f={f} x0={-1400} x1={3400} depth={800} />
        </Layer>
        <Layer depth={0.85} name="action">
          <g transform={`translate(${shake},0)`}>
            <Sea y={700} f={f} x0={-1400} x1={3400} depth={700} />
            <g transform="translate(960,735)"><Barge s={1} f={f} /></g>
            {f < tFb + 6 && (
              <g transform={`translate(960,${by}) rotate(${tilt})`}>
                <Plume f={f} s={0.5} p={f < tImp + 6 ? 1 : 0} len={1.3} />
                <Rocket kind="f9" id="bg-r" s={0.62} legs={clamp((f - tImp + 50) / 30)} fins={1} scorch={0.6} />
              </g>
            )}
            <Glow id="bg-pg" x={960} y={by + 80} r={300} color={C.plumeOuter} opacity={f < tImp ? 0.5 : 0} />
            {f >= tFb - 2 && (
              <g transform="translate(1100,560)"><Fireball t={(f - tFb + 2) / 120} s={1.3} f={f} /></g>
            )}
            <Glow id="bg-fg" x={1100} y={560} r={700} color={C.plumeOuter} opacity={0.5 * clamp((f - tFb) / 10) * (1 - clamp((f - tFb - 40) / 60))} />
          </g>
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S48 the landing at the Cape (116-117)
const CD = 0.7;
const LPX = 1000;
const LPY = 760;
const capeK = (T: T) =>
  moves([
    at(0, cw(CD, LPX), cw(CD, -500, 540), 1.0),
    at(T.find(116, "December") - 10, cw(CD, LPX), 470, 1.05, 170),
    at(T.find(117, "single") - 20, 900, 500, 1.15, 60),
  ]);
const Cape: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = capeK(T);
  const tLand = T.find(116, "landed") + 10;
  const tFirst = T.find(116, "first");
  const tRw = T.find(117, "rewrote");
  const t0 = -60;
  const free = LPY - 1800 * (1 - E.outCubic(clamp((f - t0) / (tLand - t0))));
  const top = toLayer(k, f, 0, 180, CD).y;
  const low = toLayer(k, f, 0, 820, CD).y;
  const by = f >= tLand ? LPY : clamp(free, top, Math.max(top, low));
  const plume = f < tLand + 8 ? 1 : 1 - clamp((f - tLand - 8) / 12);
  const shrink = E.inOutCubic(clamp((f - tRw + 6) / 50));
  const coins = Math.round(16 - 12 * shrink);
  const fan = (seed: number, d: number, design = EX.engineer3): Act => ({
    seed,
    expr: [[0, "nervous"], [tLand + d, "joy"]],
    gest: [[0, "clasp"], [tLand + d, "cheer"], [tLand + 200 + d, "fist"]],
    look: [[0, 0.5, -0.8], [tLand, 0.6, -0.2]],
    turn: [[0, 0.4]],
    hop: [tLand + 20 + d, tLand + 90 + d],
  });
  void fan;
  const elon: Act = {
    seed: 841,
    expr: [[0, "nervous"], [tLand, "joy"], [tRw, "proud"]],
    gest: [[0, "fold"], [tFirst, "clasp"], [tLand, "cheer"], [tRw - 10, "presentL"]],
    look: [[0, 0.5, -0.8], [tLand, 0.7, -0.1], [tRw, 0.5, 0]],
    turn: [[0, 0.4]],
    hop: [tLand + 14, tLand + 80],
  };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="cp" focus={1}>
        <Layer depth={0.06} name="sky">
          <Sky id="cp-sky" mode="night" f={f} />
          <Stars f={f} x0={-800} x1={2800} y0={-600} y1={700} n={150} seed={21} o={0.9} />
        </Layer>
        <Layer depth={0.3} name="far">
          <Sea y={650} f={f} x0={-1400} x1={3400} color={mixHex(C.ocean, C.nightTop, 0.6)} dark={C.nightTop} depth={300} />
          <path d="M-1400,700 Q200,670 1200,690 Q2200,710 3400,680 L3400,1400 L-1400,1400 Z" fill={mixHex(C.grassDark, C.nightTop, 0.6)} />
          <g transform="translate(1700,690)"><LaunchTower h={500} s={0.5} f={f} color={mixHex(C.steelDark, C.nightTop, 0.3)} w={70} /></g>
          {Array.from({ length: 16 }, (_, i) => <circle key={i} cx={-600 + i * 230} cy={688 + (i % 3) * 6} r={3} fill={C.windowGlow} opacity={0.7} />)}
        </Layer>
        <Layer depth={CD} name="zone">
          <rect x={-1400} y={720} width={4800} height={900} fill={mixHex(C.grass, C.nightTop, 0.55)} />
          {/* landing zone */}
          <ellipse cx={LPX} cy={LPY} rx={330} ry={52} fill={C.stone} />
          <ellipse cx={LPX} cy={LPY} rx={250} ry={38} fill="none" stroke={C.shirtWhite} strokeWidth={6} opacity={0.6} />
          {Array.from({ length: 16 }, (_, i) => {
            const a = (i / 16) * Math.PI * 2;
            return <circle key={i} cx={LPX + Math.cos(a) * 320} cy={LPY + Math.sin(a) * 48} r={5} fill={C.spot} opacity={0.6 + 0.4 * Math.sin(f / 6 + i)} />;
          })}
          {[-560, 560].map((d, i) => (
            <g key={i}>
              <rect x={LPX + d - 4} y={LPY - 260} width={8} height={260} fill={C.steelDark} />
              <circle cx={LPX + d} cy={LPY - 260} r={12} fill={C.spot} />
              <Beam id={`cp-fl${i}`} x={LPX + d} y={LPY - 260} w0={10} w1={200} h={300} color={C.spot} o={0.18} tilt={d < 0 ? -20 : 20} />
            </g>
          ))}
          {[-700, -380, 380, 760, 1100].map((d, i) => <Palm key={i} x={LPX + d + (i % 2) * 40} y={LPY - 20 + (i % 2) * 30} s={0.8} f={f} seed={i + 50} lean={i % 2 ? 1 : -1} />)}
          <LightPool id="cp-lp" x={LPX} y={LPY} rx={420} ry={60} color={C.plumeOuter} o={0.5 * plume} />
          {/* the cost of a launch, shrinking */}
          <g transform={`translate(${LPX + 400},${LPY + 20})`} opacity={clamp((f - T.s(117) + 20) / 20)}>
            {Array.from({ length: coins }, (_, i) => (
              <g key={i} transform={`translate(0,${-i * 16})`}>
                <ellipse rx={50} ry={13} fill={C.brassDark} />
                <ellipse cy={-5} rx={50} ry={13} fill={C.brass} />
              </g>
            ))}
            <Glow id="cp-cg" x={0} y={-100} r={200} color={C.brassLight} opacity={0.3} />
          </g>
          {f > t0 && (
            <g transform={`translate(${LPX},${by})`}>
              <Plume f={f} s={0.48} p={plume} len={1.1} />
              <Rocket kind="f9" id="cp-r" s={0.6} legs={clamp((f - tFirst + 10) / 30)} fins={1} scorch={0.7} />
              <Glow id="cp-rg" x={0} y={-200} r={280} color={C.spot} opacity={0.2 + 0.25 * clamp((f - tLand) / 30)} />
            </g>
          )}
          <g transform={`translate(${LPX},${LPY})`}>
            <Billow f={f} t={clamp((f - tLand + 20) / 60)} s={0.55} color={C.cloudShade} o={0.9 - 0.6 * clamp((f - tLand - 60) / 120)} />
          </g>
        </Layer>
        <Layer depth={1} name="action">
          <path d="M-1400,900 Q300,860 900,880 L900,1600 L-1400,1600 Z" fill={mixHex(C.grassDark, C.nightTop, 0.5)} />
          <Character design={ELON_TEE} act={elon} f={f} x={300} y={905} scale={1.15} />
          <Motes f={f} area={[0, 0, 1920, 1080]} n={14} seed={6} opacity={0.25} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S49 the cadence (118)
const launchK = (T: T) =>
  moves([
    at(0, 960, 500, 1.4),
    at(T.find(118, "letting") - 30, 960, 560, 1.0, 200),
  ]);
const SITES: [number, number][] = [[-220, -250], [180, -300], [300, -120], [-80, -360], [-330, -60]];
const Launches: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = launchK(T);
  const tOft = T.find(118, "often");
  const L: [number, number] = [-140, -310];
  const ours: number[] = [];
  for (let t = -40, i = 0; t < tOft + 600; i++) {
    ours.push(t);
    t += t < tOft ? 34 : 15;
  }
  const arc = (sx: number, sy: number, i: number, t0: number, color: string, w: number, key: string) => {
    const a = f - t0;
    if (a < 0 || a > 110) return null;
    const p = E.outCubic(clamp(a / 70));
    const ang = -0.4 - 1.1 * rand(i, 3);
    const ex = Math.cos(ang) * 600 * (rand(i, 4) > 0.5 ? 1 : -1);
    const ey = Math.sin(ang) * 360;
    const cx = sx + (ex - sx) * 0.2;
    const cy = sy - 260;
    const d = `M${sx},${sy} Q${cx},${cy} ${ex},${ey}`;
    const o = 1 - clamp((a - 70) / 40);
    const back = clamp((a - 26) / 40);
    return (
      <g key={key} opacity={o}>
        <path d={d} stroke={color} strokeWidth={w} fill="none" pathLength={1} strokeDasharray={`${p} 1`} strokeLinecap="round" />
        {color === C.spot && back > 0 && back < 1 && (
          <path d={`M${sx + (cx - sx) * 0.5},${sy - 140} Q${sx + 20},${sy - 80} ${sx},${sy}`} stroke={C.screenGlow} strokeWidth={3} fill="none" strokeDasharray="8 10" pathLength={1} opacity={1 - back} />
        )}
      </g>
    );
  };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="lc" focus={1}>
        <Layer depth={0.1} name="space">
          <SpaceBg id="lc-bg" f={f} />
        </Layer>
        <Layer depth={1} name="earth">
          <g transform="translate(960,640)">
            <Globe id="lc-g" r={430} f={f} spin={f * 0.15} />
            {SITES.map(([x, y], j) => (
              <g key={j}>
                <circle cx={x} cy={y} r={7} fill={C.chalk} opacity={0.6} />
                {Array.from({ length: 6 }, (_, i) => arc(x, y, j * 10 + i, -100 + j * 50 + i * 170, C.chalk, 3, `o${j}${i}`))}
              </g>
            ))}
            {ours.map((t0, i) => arc(L[0], L[1], 100 + i, t0, C.spot, 6, `s${i}`))}
            <circle cx={L[0]} cy={L[1]} r={12} fill={C.spot} />
            <Glow id="lc-lg" x={L[0]} y={L[1]} r={120} color={C.spot} opacity={0.4 + 0.2 * Math.sin(f / 6)} />
          </g>
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

export const CH8: EShot[] = [
  { id: "legacy", first: 107, trans: () => ({ type: "whip", dur: 26, dir: 1, vertical: true }), render: (f, T) => <Legacy f={f} T={T} /> },
  { id: "airline", first: 111, trans: () => ({ type: "whip", dur: 26, dir: -1 }), render: (f, T) => <Airline f={f} T={T} /> },
  { id: "inhouse", first: 113, trans: () => ({ type: "whip", dur: 26, dir: 1 }), render: (f, T) => <Factory2 f={f} T={T} /> },
  { id: "barges", first: 115, trans: () => ({ type: "whip", dur: 26, dir: 1, vertical: true }), render: (f, T) => <Barges f={f} T={T} /> },
  { id: "cape", first: 116, trans: () => ({ type: "whip", dur: 26, dir: -1 }), render: (f, T) => <Cape f={f} T={T} /> },
  { id: "cadence", first: 118, trans: () => ({ type: "bloom", dur: 36, x: 900, y: 420, color: C.spot }), render: (f, T) => <Launches f={f} T={T} /> },
];

export { Coin, shade, ELON_00S };
