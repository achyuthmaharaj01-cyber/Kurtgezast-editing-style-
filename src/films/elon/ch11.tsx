// Chapter 11: the empire today, storms, Washington, recap and finale. Sentences 169-196.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Camera, Layer } from "../../components/camera/Camera";
import { Character } from "../../components/character/Character";
import { Act } from "../../components/character/types";
import { Glow, Motes } from "../../components/fx/fx";
import { Cash } from "../../components/props/biz";
import { Hills, Sky, SkyMix, Skyline } from "../../sets/kit";
import { C } from "../../style/tokens";
import { E, clamp, mixHex, rand, shade, spr, tween } from "../../lib/anim";
import { EShot, walker } from "./shot";
import { T, at, moves } from "./tl";
import { ELON, ELON_KID, ELON_TEE, EX, TRUMP } from "./cast";
import { Beam, Crowd, LightPool, Palm, Table3D } from "../jensen/world";
import { Billow, Capsule, Globe, LaunchTower, MarsDisc, Plume, Rocket, Sat, Stars } from "./space";
import { ChatBubble, CalendarGrid, Confetti, EV, PixelGame, Phone, TradeBoard, XmasTree } from "./things";
import { RoomBack, RoomFloor } from "./sets";
import { Overlay, Tag, headAt } from "../buffett/sets";
import { toLayer } from "./ch7";
import { CoinTower } from "./ch9";
import { NetTower, Orb } from "./ch10";

/** One smooth flash: 10-frame rise, then an exponential fade (no single-frame on/off). */
const pulse = (f: number, t0: number) => {
  const p = f - t0;
  if (p < 0) return 0;
  const u = Math.min(1, p / 22);
  return p < 22 ? u * u * (3 - 2 * u) : Math.exp(-(p - 22) / 24);
};

/** A small rocket glyph for counting launches. Origin = base. */
const MiniRocket: React.FC<{ s?: number; color?: string }> = ({ s = 1, color = C.rocketWhite }) => (
  <g transform={`scale(${s})`}>
    <rect x={-5} y={-40} width={10} height={36} rx={3} fill={color} />
    <path d="M-5,-40 Q0,-50 5,-40 Z" fill={color} />
    <rect x={-5} y={-14} width={10} height={4} fill={C.interstage} />
    <path d="M-5,-6 L-9,0 L9,0 L5,-6 Z" fill={C.steelDark} />
  </g>
);

/** Generic domed government building (no real seal or text). Origin = base centre. */
const DomeHall: React.FC<{ f: number; s?: number; lit?: number }> = ({ f, s = 1, lit = 0 }) => (
  <g transform={`scale(${s})`}>
    <rect x={-620} y={-60} width={1240} height={60} fill={C.limestoneShade} />
    <rect x={-560} y={-360} width={1120} height={300} fill={C.limestone} />
    {Array.from({ length: 12 }, (_, i) => (
      <g key={i}>
        <rect x={-520 + i * 92} y={-340} width={30} height={270} fill={C.marble} />
        <rect x={-520 + i * 92} y={-340} width={8} height={270} fill="#FFF" opacity={0.3} />
      </g>
    ))}
    <path d="M-580,-360 L0,-470 L580,-360 Z" fill={C.limestone} />
    <rect x={-240} y={-560} width={480} height={100} fill={C.limestone} />
    {Array.from({ length: 8 }, (_, i) => <rect key={i} x={-220 + i * 60} y={-550} width={18} height={84} fill={C.limestoneShade} />)}
    <path d="M-220,-560 A220,220 0 0 1 220,-560 Z" fill={C.marble} />
    <path d="M-220,-560 A220,220 0 0 1 -60,-760 L-60,-560 Z" fill="#FFF" opacity={0.25} />
    <rect x={-30} y={-840} width={60} height={70} fill={C.marble} />
    <circle cx={0} cy={-850} r={20} fill={C.limestoneShade} />
    {lit > 0 && Array.from({ length: 11 }, (_, i) => <rect key={`w${i}`} x={-493 + i * 92} y={-300} width={50} height={80} fill={C.windowGlow} opacity={0.4 * lit * (0.7 + 0.3 * Math.sin(f / 30 + i))} />)}
  </g>
);

/** A framed picture on a gallery wall, with a soft spotlight. Origin = centre. */
const Frame: React.FC<{ w: number; h: number; id: string; children: React.ReactNode; light?: number }> = ({ w, h, id, children, light = 1 }) => (
  <g>
    <defs>
      <clipPath id={`${id}-c`}><rect x={-w / 2} y={-h / 2} width={w} height={h} /></clipPath>
    </defs>
    <rect x={-w / 2 - 34} y={-h / 2 - 34} width={w + 68} height={h + 68} fill={C.domeGold} />
    <rect x={-w / 2 - 34} y={-h / 2 - 34} width={w + 68} height={12} fill="#FFF" opacity={0.3} />
    <rect x={-w / 2 - 10} y={-h / 2 - 10} width={w + 20} height={h + 20} fill={shade(C.domeGold, -0.3)} />
    <g clipPath={`url(#${id}-c)`}>{children}</g>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} fill="#000" opacity={0.25 * (1 - light)} />
  </g>
);

// ───────────────────────────────────────── S66 the empire today (169-172)
const EZ = [960, 3360, 5760, 8160];
const empK = (T: T) =>
  moves([
    at(0, EZ[0], 560, 1.15),
    at(T.find(169, "today") - 30, EZ[0], 470, 1.0, 70),
    at(T.s(170) - 20, EZ[1], 480, 1.05, 30),
    at(T.find(170, "largest") - 30, EZ[1], 440, 1.2, 50),
    at(T.s(171) - 20, EZ[2], 480, 1.05, 30),
    at(T.find(171, "valued") - 10, EZ[2], 280, 0.85, 80),
    at(T.s(172) - 20, EZ[3], 480, 1.05, 30),
    at(T.find(172, "Falcon") - 20, EZ[3] + 420, 480, 1.15, 50),
  ]);
const Empire: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = empK(T);
  const tLo = T.find(169, "Look");
  const tPu = T.find(170, "public");
  const tRa = T.find(170, "raising");
  const tLa = T.find(170, "largest");
  const tSh = T.find(171, "share");
  const tVa = T.find(171, "valued");
  const tSt = T.find(172, "Starlink");
  const tSu = T.find(172, "subscribers");
  const tFa = T.find(172, "Falcon");
  const tMi = T.find(172, "missions");
  const bell = (f > tPu - 6 && f < tPu + 80) ? Math.sin((f - tPu) / 3) * 14 * (1 - (f - tPu) / 80) : 0;
  const pour = clamp((f - tRa + 10) / 90) * (1 - clamp((f - tLa + 30) / 24));
  const tower = 4 + 46 * E.inOutCubic(clamp((f - tSh) / 120));
  const mesh = clamp((f - tSt) / 70);
  const homes = clamp((f - tSu + 10) / 60);
  const nRock = Math.floor(210 * E.inOutCubic(clamp((f - tFa + 10) / (tMi - tFa + 40))));
  const elon: Act = {
    seed: 1101,
    expr: [[0, "curious"], [tLo + 40, "proud"]],
    gest: [[0, "hips"], [tLo + 20, "presentL"]],
    look: [[0, 0.4, -0.6]],
    turn: [[0, 0.2]],
  };
  const trader = (seed: number, d: number): Act => ({
    seed,
    expr: [[0, "curious"], [tPu + d, "joy"], [tLa + d, "shocked"]],
    gest: [[0, "hold"], [tPu + d, "cheer"], [tLa + d, "sides"]],
    look: [[0, 0, -0.5]],
    turn: [[0, d % 2 ? 0.3 : -0.3]],
    hop: [tPu + 10 + d],
  });
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="em" focus={1}>
        <Layer depth={0.1} name="sky">
          <SkyMix id="em-sky" from="dusk" to="night" t={clamp((f - T.s(172) + 60) / 40)} f={f} x0={-1400} x1={3400} clouds={6} />
          <Stars f={f} x0={-600} x1={2600} y0={-500} y1={500} n={100} seed={11} o={clamp((f - T.s(172) + 60) / 40)} />
        </Layer>
        <Layer depth={0.35} name="far">
          <Hills y={760} color={mixHex(C.mtnFar, C.duskBottom, 0.3)} seed={12} x0={-1400} x1={4800} />
        </Layer>
        <Layer depth={0.6} name="mid">
          {/* the empire on the horizon: hangars, a tower, a factory */}
          <g transform={`translate(${960 + (EZ[0] - 960) * 0.6},800)`}>
            <path d="M-760,0 L-760,-180 Q-560,-300 -360,-180 L-360,0 Z" fill={C.steelBlue} />
            <rect x={-260} y={-220} width={360} height={220} fill={C.slate} />
            {Array.from({ length: 6 }, (_, i) => <rect key={i} x={-240 + i * 56} y={-190} width={34} height={40} fill={C.windowGlow} opacity={0.6} />)}
            <g transform="translate(300,0)"><LaunchTower h={520} w={70} f={f} arms armY={380} /></g>
            <g transform="translate(220,-40)"><Rocket kind="starship" id="em-ss" s={0.55} /></g>
            <rect x={460} y={-150} width={340} height={150} fill={C.stainless} />
            <path d="M460,-150 L540,-210 L620,-150 L700,-210 L800,-150 Z" fill={C.stainlessDark} />
          </g>
        </Layer>
        <Layer depth={1} name="action">
          <rect x={-1400} y={880} width={11000} height={900} fill={C.dirt} />
          <rect x={2200} y={880} width={2400} height={900} fill={C.marble} />
          <Character design={ELON} act={elon} f={f} x={EZ[0] - 520} y={905} scale={1.2} />
          {/* the market: bell, money waterfall, trophy */}
          <g transform={`translate(${EZ[1] - 420},180)`}>
            <rect x={-6} y={-400} width={12} height={330} fill={C.steelDark} />
            <g transform={`rotate(${bell})`}>
              <path d="M-80,-60 Q-80,-160 0,-160 Q80,-160 80,-60 L100,0 L-100,0 Z" fill={C.brass} />
              <path d="M-60,-60 Q-60,-140 0,-150 L0,0 L-80,0 Z" fill="#FFF" opacity={0.2} />
              <circle cy={14} r={18} fill={C.brassDark} />
            </g>
          </g>
          <g transform={`translate(${EZ[1]},880)`}>
            <path d="M-360,0 L-330,-220 L330,-220 L360,0 Z" fill={C.steelDark} />
            <path d="M-330,-220 L330,-220 L320,-200 L-320,-200 Z" fill={C.steel} />
            {pour > 0 && Array.from({ length: 26 }, (_, i) => {
              const u = ((f * 0.025 + rand(i, 3)) % 1);
              return <g key={i} transform={`translate(${-200 + rand(i, 4) * 400},${-900 + 680 * u}) rotate(${u * 300 + i * 20})`} opacity={pour}><Cash w={70} h={34} n={1} /></g>;
            })}
            <g transform={`translate(0,-220)`}>
              {Array.from({ length: Math.floor(clamp((f - tRa + 10) / 90) * 30) }, (_, i) => <g key={i} transform={`translate(${(i % 6) * 90 - 225},${-Math.floor(i / 6) * 20})`}><Cash w={80} h={36} n={1} /></g>)}
            </g>
          </g>
          {[0, 1, 2, 3].map((i) => <Character key={i} design={[EX.trader1, EX.trader2, EX.trader3, EX.investor2][i]} act={trader(1102 + i, i * 5)} f={f} x={EZ[1] + (i < 2 ? -700 + i * 220 : 480 + (i - 2) * 220)} y={905} scale={1.1} facing={i < 2 ? 1 : -1} />)}
          <g transform={`translate(${EZ[1] + 280},${250}) scale(${spr(f, tLa - 4)})`}>
            <path d="M-80,-120 L80,-120 Q80,10 0,30 Q-80,10 -80,-120 Z" fill={C.domeGold} />
            <path d="M-80,-100 Q-150,-100 -130,-40 Q-110,0 -70,-10 M80,-100 Q150,-100 130,-40 Q110,0 70,-10" stroke={C.domeGold} strokeWidth={14} fill="none" />
            <rect x={-14} y={30} width={28} height={50} fill={C.domeGold} />
            <rect x={-60} y={80} width={120} height={30} rx={6} fill={C.brassDark} />
            <Glow id="em-tr" x={0} y={-40} r={220} color={C.domeGold} opacity={0.4} />
          </g>
          {/* the share tower rising past the clouds */}
          <g transform={`translate(${EZ[2]},880)`}>
            <CoinTower n={tower} r={110} glow={clamp((f - tVa) / 40)} />
            <g transform={`translate(0,${-tower * 110 * 0.32 - 80})`}>
              <MiniRocket s={3} />
            </g>
          </g>
          {Array.from({ length: 4 }, (_, i) => (
            <ellipse key={i} cx={EZ[2] + (i % 2 ? 240 : -260) + 10 * Math.sin(f / 50 + i)} cy={-200 - i * 300} rx={200} ry={46} fill={C.cloud} opacity={0.8} />
          ))}
          {/* satellites mesh around the globe; rockets fill the sky board */}
          <g transform={`translate(${EZ[3] - 360},520)`}>
            <Globe id="em-g" r={260} f={f} spin={f * 0.25} night={0.6} lights={homes} />
            {Array.from({ length: 60 }, (_, i) => {
              const a = (i / 60) * Math.PI * 2 + f * 0.004 * (i % 2 ? 1 : -1);
              const rr = 320 + (i % 3) * 18;
              const on = clamp(mesh * 60 - i);
              return <circle key={i} cx={Math.cos(a) * rr} cy={Math.sin(a) * rr * (i % 2 ? 0.4 : 0.9)} r={5} fill={C.screenGlow} opacity={on} />;
            })}
            {mesh > 0 && <ellipse rx={330} ry={300} fill="none" stroke={C.screenGlow} strokeWidth={2} opacity={0.3 * mesh} />}
          </g>
          <g transform={`translate(${EZ[3] + 200},180)`}>
            <rect x={-30} y={-30} width={760} height={600} rx={20} fill={C.nightTop} opacity={0.75} />
            {Array.from({ length: nRock }, (_, i) => (
              <g key={i} transform={`translate(${(i % 21) * 35 + 10},${Math.floor(i / 21) * 56 + 50})`}><MiniRocket s={0.8} /></g>
            ))}
          </g>
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S67 the catch (173)
const CTX = 1240; // tower x
const catchK = (T: T) =>
  moves([
    at(0, 960, 300, 1.0),
    at(T.find(173, "stunned") - 20, 1000, 350, 1.1, 60),
    at(T.find(173, "engineers") - 10, 900, 380, 1.06, 60),
    at(T.find(173, "catching") - 70, 1040, 220, 1.15, 70),
    at(T.find(173, "giant") + 10, 960, 400, 0.95, 90),
  ]);
const Catch: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = catchK(T);
  const tSt = T.find(173, "stunned");
  const tCa = T.find(173, "catching");
  const tAr = T.find(173, "arms");
  const tCatch = tCa + 30;
  // booster centre x sits between the arms; its base comes down to the catch height
  const BX = CTX - 60 - 10 - 230;
  const catchY = 880 - 560 + 300; // arms grip just under the top of the booster
  const fall = clamp((f - (tCatch - 200)) / 200);
  const by = f < tCatch ? tween(E.outCubic(fall), 0, 1, -900, catchY) : catchY + 8 * Math.exp(-(f - tCatch) / 12) * Math.sin((f - tCatch) / 2.5);
  const close = E.outBack(clamp((f - tCatch + 14) / 18));
  const burn = f < tCatch + 4 ? clamp((f - (tCatch - 140)) / 10) : clamp(1 - (f - tCatch - 4) / 14);
  const eng = (seed: number, d: number): Act => ({
    seed,
    expr: [[0, "curious"], [tSt - 20, "nervous"], [tCatch + d, "shocked"], [tCatch + 50 + d, "joy"]],
    gest: [[0, "fold"], [tSt - 20, "clasp"], [tCatch + d, "sides"], [tCatch + 40 + d, "cheer"]],
    look: [[0, 0.3, -0.8]],
    turn: [[0, 0.3]],
    hop: [tCatch + 50 + d, tCatch + 90 + d],
  });
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="ct" focus={1}>
        <Layer depth={0.1} name="sky">
          <Sky id="ct-sky" mode="dusk" f={f} x0={-1400} x1={3400} clouds={4} />
        </Layer>
        <Layer depth={0.3} name="far">
          <rect x={-1400} y={800} width={4800} height={600} fill={C.oceanDark} />
          <rect x={-1400} y={796} width={4800} height={8} fill={C.duskBottom} opacity={0.6} />
        </Layer>
        <Layer depth={0.6} name="mid">
          {[[-200, 1], [200, 2], [2200, 3]].map(([x, s]) => <Palm key={s} x={x} y={880} s={0.8} f={f} seed={s} />)}
        </Layer>
        <Layer depth={1} name="action">
          <rect x={-1400} y={880} width={4800} height={900} fill={C.sandstone} />
          <g transform={`translate(${CTX},880)`}><LaunchTower h={900} w={120} f={f} arms armY={560} armOpen={1 - close} /></g>
          <g transform={`translate(${BX},${by})`}>
            <g transform="translate(0,6)"><Plume f={f} s={0.8} p={burn} len={1.3} seed={7} /></g>
            <Rocket kind="booster" id="ct-b" s={0.5} fins={1} scorch={0.6} />
          </g>
          <Glow id="ct-g" x={BX} y={by + 60} r={420} color={C.fire} opacity={0.4 * burn} />
          <g transform={`translate(${BX},880)`}><Billow f={f} t={clamp((f - tCatch + 120) / 160)} s={1} seed={3} color={C.cloud} w={900} o={0.6 * (1 - clamp((f - tCatch - 120) / 100))} /></g>
        </Layer>
        <Layer depth={1.3} name="fg">
          {[0, 1, 2].map((i) => <Character key={i} design={[EX.engineer1, EX.engineer3, EX.engineer2][i]} act={eng(1111 + i, i * 6)} f={f} x={-40 + i * 230} y={950} scale={1.2} />)}
          <Confetti f={f} t0={tCatch + 40} x0={-300} x1={800} y0={300} y1={1100} n={30} seed={4} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S68 first trillionaire, merger (174-176)
const triK = (T: T) =>
  moves([
    at(0, 960, 500, 1.05),
    at(T.find(174, "Tesla") - 10, 800, 520, 1.2, 40),
    at(T.find(174, "valued") - 10, 1120, 480, 1.2, 60),
    at(T.find(174, "2026") - 10, 960, 420, 0.98, 60),
    at(T.find(174, "SpaceX") - 20, 1100, 450, 1.1, 40),
    at(T.find(174, "pushed") - 20, 960, 300, 0.85, 60),
    at(T.s(175) - 10, 960, 220, 1.0, 50),
    at(T.s(176) - 20, 3360, 480, 1.05, 30),
    at(T.find(176, "Tesla") - 10, 3360 - 150, 470, 1.15, 50),
    at(T.find(176, "merger") - 10, 3360 - 200, 460, 1.2, 50),
    at(T.find(176, "ended") - 20, 3360, 500, 1.2, 50),
  ]);
const Trillionaire: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = triK(T);
  const tSk = T.find(174, "stake");
  const tIp = T.find(174, "IPO");
  const tNe = T.find(174, "net");
  const tFi = T.find(175, "first");
  const tHi = T.find(175, "history");
  const tEx = T.find(176, "explored");
  const tBo = T.find(176, "boards");
  const tEn = T.find(176, "ended");
  const tPr = T.find(176, "price");
  const carT = 3 + 7 * E.inOutCubic(clamp((f - tSk) / 80));
  const rocT = 3 + 9 * E.inOutCubic(clamp((f - tIp + 10) / 80));
  const merge = E.inOutCubic(clamp((f - tNe) / 70));
  const crown = E.outBack(clamp((f - tFi) / 26));
  const bridge = clamp((f - tEx) / 70) * (1 - E.inOutCubic(clamp((f - tEn) / 40)));
  const elon: Act = {
    seed: 1121,
    expr: [[0, "proud"], [tFi, "joy"], [tHi + 30, "proud"]],
    gest: [[0, "hips"], [tFi - 6, "cheer"], [tHi + 30, "fold"]],
    look: [[0, 0.3, -0.7], [tFi, 0, -0.3]],
    turn: [[0, 0]],
    hop: [tFi + 6],
  };
  const bd = (seed: number, d: number, side: number): Act => ({
    seed,
    expr: [[0, "earnest"], [tBo + d, "scheming"], [tPr + d, "angry"]],
    gest: [[0, "clasp"], [tBo + d, "fold"], [tPr + d, "shrug"]],
    look: [[0, side * 0.7, 0]],
    turn: [[0, side * 0.4]],
  });
  const lx = 960 - 380 * (1 - merge);
  const rx = 960 + 380 * (1 - merge);
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="tn" focus={1}>
        <Layer depth={0.85} name="wall">
          <RoomBack id="tnw" f={f} wall={C.stageDark} night={0} panels="wainscot" lamps={5} lampColor={C.spot} x0={-900} x1={4600}>
            <Beam id="tnb" x={960} y={-200} w0={60} w1={600} h={1200} color={C.spot} o={0.2 + 0.2 * clamp((f - tFi) / 20)} />
          </RoomBack>
        </Layer>
        <Layer depth={0.92} name="floor">
          <RoomFloor id="tnf" color={C.stageMid} dark={C.stageDark} kind="tiles" night={0.3} />
          <rect x={2700} y={700} width={2400} height={900} fill={C.stageMid} />
        </Layer>
        <Layer depth={1} name="action">
          {/* two towers of value: one topped by a car, one by a rocket, merging into one */}
          <g transform={`translate(${lx},880)`} opacity={1 - clamp((merge - 0.9) * 10)}>
            <CoinTower n={carT} r={90} />
            <g transform={`translate(0,${-carT * 90 * 0.32 - 30})`}><EV kind="sedan" s={0.4} f={f} /></g>
          </g>
          <g transform={`translate(${rx},880)`} opacity={1 - clamp((merge - 0.9) * 10)}>
            <CoinTower n={rocT} r={90} />
            <g transform={`translate(0,${-rocT * 90 * 0.32 - 10})`}><MiniRocket s={2.6} /></g>
          </g>
          {merge > 0.9 && (
            <g transform="translate(960,880)">
              <CoinTower n={carT + rocT} r={90} glow={1} />
            </g>
          )}
          <g transform={`translate(${960},${880 - (carT + rocT) * 90 * 0.32 - 300 * (1 - crown) - 20})`} opacity={clamp(crown)}>
            {merge > 0.9 && <Character design={ELON} act={elon} f={f} x={0} y={0} scale={1.1} />}
          </g>
          {crown > 0.01 && merge > 0.9 && (
            <g transform={`translate(960,${880 - (carT + rocT) * 90 * 0.32 - 370}) scale(${crown})`}>
              <path d="M-70,0 L-80,-70 L-40,-36 L0,-90 L40,-36 L80,-70 L70,0 Z" fill={C.domeGold} />
              <Glow id="tn-cr" x={0} y={-40} r={180} color={C.domeGold} opacity={0.5} />
            </g>
          )}
          {/* the merger bridge that was never finished */}
          <g transform={`translate(${3360 - 620},880)`}>
            <rect x={-260} y={-420} width={520} height={420} fill={C.evRed} opacity={0.9} />
            <rect x={-260} y={-440} width={520} height={30} fill={shade(C.evRed, -0.25)} />
            <g transform="translate(0,-130)"><EV kind="sedan" s={0.5} color={C.evWhite} f={f} /></g>
          </g>
          <g transform={`translate(${3360 + 620},880)`}>
            <path d="M-260,0 L-260,-300 Q0,-520 260,-300 L260,0 Z" fill={C.steelBlue} />
            <g transform="translate(0,-40)"><Rocket kind="f9" id="tn-f9" s={0.36} /></g>
          </g>
          {[-1, 1].map((d) => (
            <rect key={d} x={d < 0 ? 3360 - 360 : 3360 + 360 - 380 * bridge} y={420} width={380 * bridge} height={36} fill={C.stainless} />
          ))}
          {bridge > 0 && <rect x={3360 - 360} y={456} width={720} height={4} fill={C.stainlessDark} opacity={bridge} />}
          {[0, 1, 2, 3].map((i) => (
            <Character key={i} design={[EX.board1, EX.board2, EX.board3, EX.investor1][i]} act={bd(1122 + i, i * 5, i < 2 ? 1 : -1)} f={f}
              x={3360 + (i < 2 ? -260 + i * 170 - 170 : 260 + (i - 2) * 170)} y={905} scale={1.05} facing={i < 2 ? 1 : -1} />
          ))}
          <g transform={`translate(3360,${300})`} opacity={clamp((f - tPr) / 10)}>
            <path d="M-40,-40 L40,40 M40,-40 L-40,40" stroke={C.tickerRed} strokeWidth={18} strokeLinecap="round" />
          </g>
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S69 storms (177-180)
const SZ = [960, 3360, 5760, 8160];
const stormK = (T: T) =>
  moves([
    at(0, SZ[0], 380, 1.0),
    at(T.s(178) - 20, SZ[0], 520, 1.15, 60),
    at(T.s(179) - 20, SZ[1], 500, 1.1, 30),
    at(T.find(179, "SEC") - 20, SZ[1] + 300, 500, 1.2, 50),
    at(T.s(180) - 20, SZ[2], 500, 1.1, 30),
    at(T.find(180, "though") - 20, SZ[3], 500, 1.1, 30),
  ]);
const Storms: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = stormK(T);
  const tSt = T.find(177, "story");
  const tSm = T.find(178, "storms");
  const tSh = T.find(178, "shook");
  const tTw = T.find(179, "tweet");
  const tPr = T.find(179, "private");
  const tSe = T.find(179, "SEC");
  const tPa = T.find(180, "paid");
  const tSd = T.find(180, "stepped");
  const tJu = T.find(180, "jury");
  const tCl = T.find(180, "cleared");
  const dark = clamp((f - tSt) / 60);
  const flash = 0.22 * Math.max(pulse(f, tSm), pulse(f, tSh));
  const shake = f > tSh && f < tSh + 30 ? 8 * Math.sin(f) * (1 - (f - tSh) / 30) : 0;
  const fly = clamp((f - tTw) / 50);
  const spike = clamp((f - tPr + 10) / 30);
  const bolt = pulse(f, tSe - 4);
  const bags = clamp((f - tPa) / 40);
  const down = E.inOutCubic(clamp((f - tSd) / 40));
  const elon: Act = {
    seed: 1131,
    expr: [[0, "proud"], [tSm, "nervous"], [tSh, "shocked"]],
    gest: [[0, "hips"], [tSm, "fold"], [tSh, "sides"]],
    look: [[0, 0.3, -0.7]],
    turn: [[0, 0]],
  };
  const elonT: Act = {
    seed: 1132,
    expr: [[0, "scheming"], [tPr, "joy"], [tSe, "shocked"]],
    gest: [[0, "phone"], [tTw + 30, "cheer"], [tSe, "sides"]],
    look: [[0, 0.2, 0.5], [tTw + 20, 0.6, -0.4]],
    turn: [[0, 0.3]],
  };
  const off: Act = {
    seed: 1133,
    expr: [[0, "angry"]],
    gest: [[0, "hold"], [tSe, "point"]],
    look: [[0, -0.6, 0]],
    turn: [[0, -0.4]],
  };
  const off2: Act = {
    seed: 1134,
    expr: [[0, "earnest"], [tPa + 30, "happy"]],
    gest: [[0, "clasp"], [tPa, "hold"]],
    look: [[0, -0.6, 0.2]],
    turn: [[0, -0.4]],
  };
  const elonP: Act = {
    seed: 1135,
    expr: [[0, "tired"], [tSd, "sad"]],
    gest: [[0, "carry"], [tPa + 50, "sides"]],
    look: [[0, 0.5, 0.2], [tSd, -0.5, 0.4]],
    turn: [[0, 0.3], [tSd, -0.3]],
  };
  const elonJ: Act = {
    seed: 1136,
    expr: [[0, "nervous"], [tCl, "joy"]],
    gest: [[0, "clasp"], [tCl, "cheer"]],
    look: [[0, 0.6, -0.2]],
    turn: [[0, 0.3]],
    hop: [tCl + 10],
  };
  const juror = (i: number): Act => ({
    seed: 1140 + i,
    expr: [[0, "neutral"], [tCl + i * 3, "earnest"]],
    gest: [[0, "clasp"]],
    look: [[0, -0.6, 0]],
    turn: [[0, -0.3]],
  });
  const pw = walker(f, tSd, tSd + 70, SZ[2] - 160, SZ[2] + 220, 1.15);
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="st" focus={1}>
        <Layer depth={0.1} name="sky">
          <SkyMix id="st-sky" from="day" to="storm" t={dark} f={f} x0={-1400} x1={3400} clouds={9} />
          <rect x={-1400} y={-1000} width={4800} height={3000} fill="#FFF" opacity={flash} />
        </Layer>
        <Layer depth={0.5} name="mid">
          <g transform={`translate(${960 + shake},860)`}>
            <g transform="translate(-380,0)"><LaunchTower h={560} w={80} f={f} /></g>
            <g transform="translate(-260,-10)"><Rocket kind="starship" id="st-ss" s={0.8} /></g>
            <rect x={60} y={-260} width={520} height={260} fill={C.evRed} />
            <rect x={60} y={-280} width={520} height={24} fill={shade(C.evRed, -0.25)} />
          </g>
          <path d="M1400,-200 L1300,120 L1380,120 L1260,420" stroke="#FFF" strokeWidth={10} fill="none" opacity={pulse(f, tSm)} />
        </Layer>
        <Layer depth={1} name="action">
          <rect x={-1400} y={880} width={11000} height={900} fill={C.dirt} opacity={1} />
          <rect x={2200} y={880} width={8400} height={900} fill={C.slate} />
          <Character design={ELON} act={elon} f={f} x={SZ[0] + 80} y={905} scale={1.2} />
          {Array.from({ length: 30 }, (_, i) => (
            <rect key={i} x={-600 + ((i * 97 + f * 14) % 3000)} y={-400 + ((i * 131 + f * 30) % 1400)} width={4} height={40} fill={C.rain} opacity={0.5 * dark} transform="rotate(12)" />
          ))}
          {/* the tweet: a bubble flies from the phone to the price board, which spikes then gets struck */}
          <Character design={ELON} act={elonT} f={f} x={SZ[1] - 520} y={905} scale={1.2} />
          <g transform={`translate(${tween(fly, 0, 1, SZ[1] - 420, SZ[1] + 60)},${tween(fly, 0, 1, 600, 330) - 140 * Math.sin(fly * Math.PI)}) scale(${0.4 + 0.6 * clamp(fly * 3)})`} opacity={fly > 0 && fly < 1 ? 1 : 0}>
            <ChatBubble w={150} h={84} f={f} color={C.shirtWhite} />
          </g>
          <g transform={`translate(${SZ[1] + 60},330)`}>
            <rect x={-260} y={-170} width={520} height={340} rx={20} fill={C.nightTop} />
            <path d={`M-220,100 L-120,80 L-20,90 L60,60 L${130},${60 - 160 * spike} L${220},${50 - 210 * spike}`} stroke={C.chartUp} strokeWidth={10} fill="none" strokeLinejoin="round" />
            <path d="M120,-400 L60,-120 L130,-120 L40,140" stroke={C.hazard} strokeWidth={16} fill="none" strokeLinejoin="round" opacity={bolt} />
            {f > tSe && <path d={`M220,${50 - 210 * spike} L250,${120}`} stroke={C.tickerRed} strokeWidth={10} opacity={clamp((f - tSe) / 10)} />}
          </g>
          <Character design={EX.official} act={off} f={f} x={SZ[1] + 560} y={905} scale={1.2} facing={-1} />
          {/* the settlement: two equal bags; the chair he leaves */}
          <Character design={EX.official2} act={off2} f={f} x={SZ[2] + 620} y={905} scale={1.2} facing={-1} />
          {[0, 1].map((i) => (
            <g key={i} transform={`translate(${tween(bags, 0, 1, SZ[2] - 300 + i * 120, SZ[2] + 380 + i * 90)},${860 - 50 * Math.sin(bags * Math.PI)})`} opacity={clamp(bags * 5)}>
              <path d="M0,-90 Q-60,-50 -50,0 L50,0 Q60,-50 0,-90 Z" fill={C.moneyDark} />
              <rect x={-16} y={-100} width={32} height={14} rx={6} fill={C.wood} />
            </g>
          ))}
          <g transform={`translate(${SZ[2] - 120},905)`}>
            <rect x={-110} y={-420} width={220} height={300} rx={30} fill={C.royalRed} />
            <rect x={-110} y={-420} width={220} height={30} rx={14} fill={C.domeGold} />
            <rect x={-130} y={-140} width={260} height={50} rx={10} fill={shade(C.royalRed, -0.2)} />
            <rect x={-110} y={-90} width={20} height={90} fill={C.woodDark} />
            <rect x={90} y={-90} width={20} height={90} fill={C.woodDark} />
          </g>
          <Character design={ELON} act={elonP} f={f} x={f < tSd ? SZ[2] - 160 : pw.x} y={905} scale={1.15} walk={f < tSd ? undefined : pw.walk} facing={1} />
          {/* the jury clears him */}
          <g transform={`translate(${SZ[3] + 220},905)`}>
            <rect x={-480} y={-230} width={960} height={230} fill={C.courtWood} />
            <rect x={-500} y={-250} width={1000} height={28} fill={shade(C.courtWood, -0.2)} />
          </g>
          {Array.from({ length: 6 }, (_, i) => (
            <Character key={i} design={[EX.buyer1, EX.buyer2, EX.buyer3, EX.buyer4, EX.friend, EX.shopkeeper][i]} act={juror(i)} f={f} x={SZ[3] - 160 + i * 150} y={680 + (i % 2) * 14} scale={0.85} legs={false} facing={-1} />
          ))}
          <g transform={`translate(${SZ[3] + 220},905)`}>
            <rect x={-480} y={-180} width={960} height={180} fill={C.courtWood} />
            <rect x={-500} y={-200} width={1000} height={28} fill={shade(C.courtWood, -0.2)} />
          </g>
          <Character design={ELON} act={elonJ} f={f} x={SZ[3] - 560} y={905} scale={1.2} />
          <g transform={`translate(${SZ[3] + 220},300) scale(${spr(f, tCl - 4)})`}>
            <circle r={80} fill={C.chartUp} />
            <path d="M-36,0 L-10,28 L40,-30" stroke="#FFF" strokeWidth={16} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </g>
          <g transform={`translate(${SZ[1] - 420},600)`} opacity={1 - fly}><Phone s={0.5} /></g>
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S70 critics (181-182)
const criticsK = (T: T) =>
  moves([
    at(0, 960, 500, 1.05),
    at(T.s(182) - 20, 3360, 500, 1.05, 30),
    at(T.find(182, "questioned") - 20, 5760, 440, 1.0, 30),
    at(T.find(182, "person") - 10, 5760 - 60, 470, 1.12, 50),
    at(T.find(182, "satellites") - 10, 5760 - 100, 450, 1.05, 50),
    at(T.find(182, "global") - 10, 5760, 430, 1.12, 50),
  ]);
const Critics: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = criticsK(T);
  const tPro = T.find(181, "probes");
  const tRe = T.find(181, "recalls");
  const tLa = T.find(181, "lawsuits");
  const tCu = T.find(182, "culture");
  const tQu = T.find(182, "questioned");
  const tSa = T.find(182, "satellites");
  const tAi = T.find(182, "AI");
  const tSp = T.find(182, "speech");
  const ins = (seed: number, d: number): Act => ({
    seed,
    expr: [[0, "earnest"], [tRe + d, "angry"]],
    gest: [[0, "hold"], [tRe + d, "point"]],
    look: [[0, 0.5, 0.4]],
    turn: [[0, d ? -0.3 : 0.3]],
  });
  const worker = (seed: number): Act => ({ seed, expr: [[0, "tired"]], gest: [[0, "type"]], look: [[0, 0, 0.5]], turn: [[0, 0.2]] });
  const crit = (seed: number, d: number): Act => ({
    seed,
    expr: [[0, "curious"], [tQu + d, "angry"]],
    gest: [[0, "fold"], [tQu + d, "point"]],
    look: [[0, 0.6, -0.4]],
    turn: [[0, 0.4]],
  });
  const elon: Act = {
    seed: 1155,
    expr: [[0, "scheming"], [tSp, "proud"]],
    gest: [[0, "raise"]],
    look: [[0, -0.3, -0.6]],
    turn: [[0, -0.2]],
  };
  const strings = [[tSa, -380, "sat"], [tAi, 0, "orb"], [tSp, 380, "chat"]] as const;
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="cr" focus={1}>
        <Layer depth={0.85} name="wall">
          <RoomBack id="crw" f={f} wall={C.steelBlue} night={0.3} panels="wainscot" lamps={4} lampColor={C.spot} x0={-900} x1={2300} />
          <rect x={2300} y={-500} width={2100} height={1200} fill={C.wallCream} />
          {Array.from({ length: 6 }, (_, i) => <rect key={i} x={2500 + i * 320} y={80} width={200} height={140} fill={C.nightTop} />)}
          <rect x={4400} y={-500} width={3000} height={1200} fill={mixHex(C.stageDark, C.plum, 0.03)} /> {/* hue kept off a histogram bin edge: grain on a big flat wall reads as a cut */}
        </Layer>
        <Layer depth={0.92} name="floor">
          <RoomFloor id="crf" color={C.slate} dark={C.slateDark} kind="tiles" night={0.3} />
          <rect x={2700} y={700} width={5000} height={900} fill={C.slate} />
        </Layer>
        <Layer depth={1} name="action">
          {/* inspectors around a recalled car */}
          <g transform="translate(960,960)"><EV kind="sedan" s={0.9} color={C.evWhite} f={f} /></g>
          <g transform={`translate(960,560) scale(${spr(f, tRe - 4)})`}>
            <path d="M0,-70 L70,50 L-70,50 Z" fill={C.hazard} />
            <rect x={-6} y={-30} width={12} height={46} rx={4} fill={C.ink} />
            <circle cy={32} r={7} fill={C.ink} />
          </g>
          {[0, 1].map((i) => <Character key={i} design={[EX.official, EX.official2][i]} act={ins(1151 + i, i * 6)} f={f} x={i ? 1600 : 320} y={905} scale={1.15} facing={i ? -1 : 1} />)}
          <g transform={`translate(1500,${700})`}>
            {Array.from({ length: Math.floor(clamp((f - tLa) / 30) * 8) }, (_, i) => (
              <rect key={i} x={-70 + (i % 2) * 6} y={140 - i * 16} width={140} height={14} fill={i % 2 ? C.paper : C.paperShade} />
            ))}
          </g>
          {/* late-night office */}
          {Array.from({ length: 4 }, (_, i) => (
            <g key={i}>
              <Character design={[EX.engineer1, EX.engineer2, EX.engineer3, EX.engineer4][i]} act={worker(1160 + i)} f={f} x={2700 + i * 420} y={seatY3(800, 1)} scale={1} legs={false} />
              <Table3D x={2760 + i * 420} y={940} w={300} d={80} h={160} color={C.woodDark} top={C.wood}>
                <rect x={-60} y={-100} width={120} height={80} rx={6} fill={C.screenBlue} />
              </Table3D>
            </g>
          ))}
          <g transform={`translate(3360,140)`} opacity={clamp((f - tCu + 20) / 30)}>
            <circle r={60} fill={C.moon} />
            <circle cx={24} cy={-10} r={52} fill={C.nightTop} />
          </g>
          {/* one man holding three strings */}
          <Character design={ELON} act={elon} f={f} x={5760} y={905} scale={1.25} />
          {strings.map(([t0, x, kind], i) => {
            const a = spr(f, t0 - 6);
            const sway = 14 * Math.sin(f / 40 + i);
            return a > 0.01 ? (
              <g key={i} opacity={clamp(a)}>
                <path d={`M${5760 + 70},${470} Q${5760 + x * 0.5},${300} ${5760 + x + sway},${180}`} stroke={C.chalk} strokeWidth={3} fill="none" />
                <g transform={`translate(${5760 + x + sway},${130}) scale(${a})`}>
                  {kind === "sat" && <Sat s={0.8} glow={1} />}
                  {kind === "orb" && <Orb r={50} f={f} color={C.chalk} dark />}
                  {kind === "chat" && <ChatBubble w={120} h={70} f={f} color={C.shirtWhite} />}
                </g>
              </g>
            ) : null;
          })}
          {[0, 1].map((i) => <Character key={i} design={[EX.critic1, EX.critic2][i]} act={crit(1165 + i, i * 6)} f={f} x={5760 - 720 + i * 220} y={905} scale={1.15} />)}
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};
const seatY3 = (back: number, s: number) => back + 92 * s;

// ───────────────────────────────────────── S71 Washington (183-187)
const WZ = [960, 3360, 5760, 8160];
const washK = (T: T) =>
  moves([
    at(0, WZ[0], 300, 0.95),
    at(T.s(184) - 20, WZ[0], 520, 1.15, 70),
    at(T.find(184, "Government") - 10, WZ[0] + 120, 500, 1.25, 50),
    at(T.find(184, "slashing") - 20, WZ[1], 500, 1.05, 30),
    at(T.s(185) - 20, WZ[2], 500, 1.1, 30),
    at(T.s(186) - 20, WZ[2] + 900, 460, 1.05, 50),
    at(T.find(186, "billion") - 10, WZ[2] + 900, 450, 0.94, 60),
    at(T.find(186, "single") - 10, WZ[2] + 820, 480, 1.06, 50),
    at(T.find(186, "cooled") - 20, WZ[2], 520, 1.15, 60),
    at(T.s(187) - 20, WZ[3], 480, 1.05, 30),
  ]);
const Washington: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = washK(T);
  const tWa = T.find(183, "Washington");
  const tLe = T.find(184, "led");
  const tPd = T.find(184, "Donald");
  const tSl = T.find(184, "slashing");
  const tCr = T.find(184, "critics");
  const tBl = T.find(185, "blew");
  const tFe = T.find(185, "feud");
  const tTa = T.find(185, "tax");
  const tWi = T.find(186, "wiped");
  const tCo = T.find(186, "cooled");
  const tCu = T.find(187, "waste");
  const tSp = T.find(187, "speech");
  const tEn = T.find(187, "energy");
  const tMa = T.find(187, "Mars");
  const boom = clamp((f - tBl) / 20);
  const cut = clamp((f - tSl) / 120);
  const crash = E.inOutCubic(clamp((f - tWi) / 40));
  const cool = clamp((f - tCo) / 60);
  const apart = 200 * E.inOutCubic(clamp((f - tBl) / 30)) * (1 - 0.6 * cool);
  const elon: Act = {
    seed: 1171,
    expr: [[0, "proud"], [tLe, "scheming"]],
    gest: [[0, "hips"], [tLe, "handshake"]],
    look: [[0, 0.7, 0]],
    turn: [[0, 0.4]],
  };
  const trump: Act = {
    seed: 1172,
    expr: [[0, "proud"], [tLe, "happy"]],
    gest: [[0, "fold"], [tLe, "handshake"]],
    look: [[0, -0.7, 0]],
    turn: [[0, -0.4]],
  };
  const elonC: Act = {
    seed: 1173,
    expr: [[0, "scheming"], [tSl, "joy"]],
    gest: [[0, "carry"]],
    look: [[0, 0.6, 0.2]],
    turn: [[0, 0.3]],
  };
  const critic = (seed: number, d: number): Act => ({
    seed,
    expr: [[0, "nervous"], [tCr + d, "angry"]],
    gest: [[0, "clasp"], [tCr + d, "point"]],
    look: [[0, -0.6, 0]],
    turn: [[0, -0.4]],
  });
  const elonF: Act = {
    seed: 1176,
    expr: [[0, "happy"], [tBl, "angry"], [tCo, "neutral"], [tCo + 60, "earnest"]],
    gest: [[0, "rest"], [tBl, "point"], [tFe + 30, "fold"], [tCo + 30, "rest"]],
    look: [[0, 0.7, 0]],
    turn: [[0, 0.4], [tBl + 40, -0.3], [tCo + 30, 0.3]],
  };
  const trumpF: Act = {
    seed: 1177,
    expr: [[0, "happy"], [tBl, "angry"], [tCo, "neutral"]],
    gest: [[0, "rest"], [tBl + 6, "point"], [tTa, "hold"], [tCo + 30, "rest"]],
    look: [[0, -0.7, 0]],
    turn: [[0, -0.4], [tBl + 46, 0.3], [tCo + 40, -0.3]],
  };
  const elonD: Act = {
    seed: 1178,
    expr: [[0, "earnest"], [tSp, "proud"], [tMa, "joy"]],
    gest: [[0, "explain"], [tCu - 10, "presentL"], [tSp - 10, "explainHi"], [tMa - 10, "present"]],
    look: [[0, -0.5, -0.3], [tMa, 0.6, -0.4]],
    turn: [[0, -0.1], [tMa, 0.2]],
  };
  const icons = [[tCu, -520, "cut"], [tSp, -170, "chat"], [tEn, 190, "sun"], [tMa, 520, "mars"]] as const;
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="wa" focus={1}>
        <Layer depth={0.1} name="sky">
          <SkyMix id="wa-sky" from="day" to="storm" t={0.6 * boom * (1 - cool)} f={f} x0={-1400} x1={3400} clouds={7} />
        </Layer>
        <Layer depth={0.4} name="far">
          <Skyline y={760} seed={91} color={mixHex(C.mtnFar, C.limestone, 0.3)} f={f} x0={-1400} x1={4800} />
        </Layer>
        <Layer depth={0.6} name="mid">
          <g transform={`translate(${960 + (WZ[0] - 960) * 0.6},820) scale(${0.95})`}><DomeHall f={f} lit={clamp((f - tWa) / 40)} /></g>
          {Array.from({ length: 14 }, (_, i) => <rect key={i} x={-300 + i * 130} y={720 + (i % 2) * 20} width={6} height={100} fill={C.grassDark} opacity={0.6} />)}
        </Layer>
        <Layer depth={1} name="action">
          <rect x={-1400} y={880} width={11000} height={900} fill={C.limestoneShade} />
          <rect x={-1400} y={880} width={11000} height={14} fill={C.marble} />
          <Character design={ELON} act={elon} f={f} x={WZ[0] - 170} y={905} scale={1.2} />
          <Character design={TRUMP} act={trump} f={f} x={WZ[0] + 170} y={905} scale={1.2} facing={-1} />
          {/* agencies shrinking under the scissors */}
          {Array.from({ length: 6 }, (_, i) => {
            const h = 360 * (1 - 0.65 * clamp(cut * 6 - i));
            return (
              <g key={i} transform={`translate(${WZ[1] - 620 + i * 220},880)`}>
                <rect x={-80} y={-h} width={160} height={h} fill={C.limestone} />
                <path d={`M-90,${-h} L0,${-h - 40} L90,${-h} Z`} fill={C.limestoneShade} />
                {[0, 1, 2].map((c) => <rect key={c} x={-60 + c * 46} y={-h + 20} width={26} height={Math.max(0, h - 40)} fill={C.marble} opacity={0.5} />)}
              </g>
            );
          })}
          {cut > 0 && cut < 1 && (() => {
            const i = Math.min(5, Math.floor(cut * 6));
            const sn = Math.abs(Math.sin(f / 4)) * 24;
            return (
              <g transform={`translate(${WZ[1] - 620 + i * 220},${520 + 120 * (cut * 6 - i)})`}>
                <g transform={`rotate(${-sn})`}><rect x={-140} y={-10} width={140} height={20} rx={8} fill={C.chrome} /><circle cx={30} cy={0} r={26} fill="none" stroke={C.tickerRed} strokeWidth={12} /></g>
                <g transform={`rotate(${sn})`}><rect x={-140} y={-10} width={140} height={20} rx={8} fill={C.chrome} /><circle cx={30} cy={0} r={26} fill="none" stroke={C.tickerRed} strokeWidth={12} /></g>
              </g>
            );
          })()}
          <Character design={ELON} act={elonC} f={f} x={WZ[1] - 900} y={905} scale={1.15} />
          {[0, 1].map((i) => <Character key={i} design={[EX.critic1, EX.critic2][i]} act={critic(1174 + i, i * 6)} f={f} x={WZ[1] + 760 + i * 200} y={905} scale={1.15} facing={-1} />)}
          {/* the feud */}
          <Character design={ELON} act={elonF} f={f} x={WZ[2] - 170 - apart} y={905} scale={1.2} />
          <Character design={TRUMP} act={trumpF} f={f} x={WZ[2] + 170 + apart} y={905} scale={1.2} facing={-1}
            rightProp={f > tTa - 10 && f < tCo ? <g transform="translate(-50,-20)"><rect x={0} y={0} width={100} height={130} fill={C.paper} /><rect x={6} y={0} width={100} height={130} fill={C.paperShade} opacity={0.6} /></g> : undefined} />
          {boom > 0 && boom < 1 && <g transform={`translate(${WZ[2]},420) scale(${0.5 + boom})`} opacity={1 - boom}><circle r={120} fill={C.hazard} /><circle r={70} fill="#FFF" /></g>}
          {f > tBl && <path d={`M${WZ[2] - 30},160 L${WZ[2] + 30},300 L${WZ[2] - 20},320 L${WZ[2] + 40},500`} stroke={C.hazard} strokeWidth={14} fill="none" opacity={clamp((f - tBl) / 10) * (1 - cool)} />}
          <g transform={`translate(${WZ[2]},200)`} opacity={cool}>
            {[0, 1, 2].map((i) => <path key={i} d={`M${-60 + i * 60},-40 L${-60 + i * 60},40 M${-90 + i * 60},${-20} L${-30 + i * 60},${20} M${-90 + i * 60},${20} L${-30 + i * 60},${-20}`} stroke={C.snowBlue} strokeWidth={8} strokeLinecap="round" />)}
          </g>
          {/* the value drop: a coin tower loses a big chunk */}
          <g transform={`translate(${WZ[2] + 900},880)`}>
            <CoinTower n={30 - 8 * crash} r={100} />
            <g transform={`translate(${200 * crash},${-30 * 100 * 0.32 + 300 * crash * crash})`} opacity={1 - clamp((crash - 0.8) * 5)}>
              <CoinTower n={8} r={100} />
            </g>
            <g transform={`translate(0,${-(30 - 8 * crash) * 32 - 120})`}><EV kind="sedan" s={0.36} f={f} /></g>
          </g>
          {/* his defence: four reasons, drawn */}
          <Character design={ELON} act={elonD} f={f} x={WZ[3]} y={905} scale={1.25} />
          {icons.map(([t0, x, kind], i) => {
            const a = spr(f, t0 - 6);
            return a > 0.01 ? (
              <g key={i} transform={`translate(${WZ[3] + x},${240 + (i % 2) * 50}) scale(${a})`}>
                <circle r={100} fill={C.stageDark} opacity={0.5} />
                {kind === "cut" && <g><path d="M-50,-40 L40,30 M-50,40 L40,-30" stroke={C.chrome} strokeWidth={14} strokeLinecap="round" /><circle cx={-58} cy={-46} r={18} fill="none" stroke={C.tickerRed} strokeWidth={9} /><circle cx={-58} cy={46} r={18} fill="none" stroke={C.tickerRed} strokeWidth={9} /></g>}
                {kind === "chat" && <ChatBubble w={130} h={80} f={f} color={C.shirtWhite} />}
                {kind === "sun" && <g><circle r={40} fill={C.hazard} />{Array.from({ length: 8 }, (_, r) => <rect key={r} x={-5} y={-80} width={10} height={24} rx={4} fill={C.hazard} transform={`rotate(${r * 45 + f * 0.5})`} />)}</g>}
                {kind === "mars" && <MarsDisc id="wa-m" r={70} f={f} />}
              </g>
            ) : null;
          })}
        </Layer>
      </Camera>
      <Overlay>
        <Tag f={f} at={tPd} hold={tSl - 60 - tPd} text="Donald Trump" k={k} {...headAt(WZ[0] + 170, 905, 1.2)} dx={300} dy={-60} r={110} />
      </Overlay>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S72 the recap gallery (188-192)
const GX = [960, 2400, 3840, 5280, 6720, 8160];
const recapK = (T: T) =>
  moves([
    at(0, 960, 520, 1.0),
    at(T.s(189) - 20, GX[1], 420, 1.35, 50),
    at(T.s(190) - 10, GX[2], 420, 1.35, 44),
    at(T.s(191) - 10, GX[3], 420, 1.35, 44),
    at(T.s(192) - 10, GX[4], 420, 1.35, 44),
    at(T.find(192, "and") - 10, GX[5], 420, 1.35, 44),
  ]);
const Recap: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = recapK(T);
  const tTh = T.find(188, "think");
  const tCo = T.find(189, "coding");
  const tCp = T.find(190, "coup");
  const tCh = T.find(191, "Christmas");
  const tRu = T.find(192, "rejection");
  const tRe = T.find(192, "reusable");
  const tCr = T.find(192, "crisis");
  const tCg = T.find(192, "conglomerate");
  const w = walker(f, tTh - 20, T.e(192), 760, GX[5] - 520, 1.15);
  const elon: Act = {
    seed: 1181,
    expr: [[0, "curious"], [tCo, "happy"], [tCp, "sad"], [tCh, "tired"], [tRu, "scheming"], [tCg, "proud"]],
    gest: [[0, "rest"], [tCg, "presentL"]],
    look: [[0, 0.6, -0.4]],
    turn: [[0, 0.4]],
  };
  const wobble = (i: number) => 1 + 0.02 * Math.sin(f / 30 + i);
  const S = 1.0;
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="rc" focus={1}>
        <Layer depth={0.95} name="wall">
          <rect x={-1400} y={-700} width={11400} height={1600} fill={C.wallpaper70} />
          <rect x={-1400} y={-700} width={11400} height={1600} fill={C.nightTop} opacity={0.45} />
          <rect x={-1400} y={780} width={11400} height={40} fill={C.woodDark} />
          {GX.slice(1).map((x, i) => <Beam key={i} id={`rcb${i}`} x={x} y={-300} w0={60} w1={560} h={760} color={C.spot} o={0.22} />)}
          {/* 1: the kid and his game */}
          <g transform={`translate(${GX[1]},380) scale(${wobble(1)})`}>
            <Frame w={520 * S} h={380 * S} id="rc1" light={clamp((f - tCo + 40) / 30)}>
              <rect x={-300} y={-220} width={600} height={440} fill={C.wallBlue} />
              <rect x={-300} y={110} width={600} height={120} fill={C.wood} />
              <g transform="translate(40,-10)"><PixelGame f={f} w={260} h={190} /></g>
              <Character design={ELON_KID} act={{ seed: 1182, expr: [[0, "happy"]], gest: [[0, "type"]], look: [[0, 0.5, 0]], turn: [[0, 0.3]] }} f={f} x={-170} y={290} scale={0.7} legs={false} />
            </Frame>
          </g>
          {/* 2: coup on the honeymoon */}
          <g transform={`translate(${GX[2]},380) scale(${wobble(2)})`}>
            <Frame w={520} h={380} id="rc2" light={clamp((f - tCp + 40) / 30)}>
              <rect x={-300} y={-220} width={600} height={440} fill={C.skyDayTop} />
              <rect x={-300} y={60} width={600} height={180} fill={C.oceanDark} />
              <circle cx={180} cy={-110} r={50} fill={C.hazard} />
              <Palm x={-170} y={220} s={0.6} f={f} seed={4} />
              <g transform="translate(110,60)">
                <rect x={-110} y={-80} width={220} height={90} rx={12} fill={C.woodDeep} />
                {[-70, 0, 70].map((x, i) => <circle key={i} cx={x} cy={-100} r={26} fill={[C.skinPeach[1], C.skinPale[1], C.skinTan[1]][i]} />)}
              </g>
              <g transform="translate(-40,-60)"><Phone s={0.35}><path d="M-20,-20 L20,20 M20,-20 L-20,20" stroke={C.tickerRed} strokeWidth={10} /></Phone></g>
            </Frame>
          </g>
          {/* 3: Christmas Eve */}
          <g transform={`translate(${GX[3]},380) scale(${wobble(3)})`}>
            <Frame w={520} h={380} id="rc3" light={clamp((f - tCh + 40) / 30)}>
              <rect x={-300} y={-220} width={600} height={440} fill={C.nightTop} />
              {Array.from({ length: 20 }, (_, i) => <circle key={i} cx={-280 + rand(i, 2) * 560} cy={-200 + ((f * 0.6 + rand(i, 3) * 400) % 420)} r={4} fill="#FFF" opacity={0.7} />)}
              <g transform="translate(-140,190)"><XmasTree s={0.5} f={f} /></g>
              <g transform="translate(120,-20)">
                <circle r={90} fill={C.shirtWhite} />
                <rect x={-4} y={-70} width={8} height={70} fill={C.ink} transform={`rotate(${f * 6})`} />
                <rect x={-5} y={-50} width={10} height={50} fill={C.ink} transform="rotate(-10)" />
              </g>
            </Frame>
          </g>
          {/* 4: rejection to reusable */}
          <g transform={`translate(${GX[4]},380) scale(${wobble(4)})`}>
            <Frame w={520} h={380} id="rc4" light={clamp((f - tRu + 40) / 30)}>
              <rect x={-300} y={-220} width={600} height={440} fill={C.duskTop} />
              <rect x={-300} y={150} width={600} height={80} fill={C.dirt} />
              <g transform={`translate(-150,${150 - 120 * clamp((f - tRe) / 60)})`}>
                <Rocket kind="missile" id="rc-m" s={0.45} />
              </g>
              <g transform={`translate(120,${150})`} opacity={clamp((f - tRe) / 20)}>
                <Rocket kind="f9" id="rc-f9" s={0.38} legs={1} />
              </g>
              <path d="M-60,-40 Q20,-110 60,-40" stroke={C.chalk} strokeWidth={8} fill="none" opacity={clamp((f - tRe) / 20)} />
              <path d="M60,-40 L40,-66 M60,-40 L30,-34" stroke={C.chalk} strokeWidth={8} opacity={clamp((f - tRe) / 20)} />
            </Frame>
          </g>
          {/* 5: crisis to conglomerate */}
          <g transform={`translate(${GX[5]},380) scale(${wobble(5)})`}>
            <Frame w={520} h={380} id="rc5" light={clamp((f - tCr + 40) / 30)}>
              <rect x={-300} y={-220} width={600} height={440} fill={C.nightMid} />
              <g transform={`translate(-150,190) scale(0.38)`}><NetTower f={f} swap={1} /></g>
              <g transform={`translate(120,-10) scale(${0.6 + 0.4 * clamp((f - tCg) / 30)})`}>
                <Orb r={70} f={f} color={C.chalk} dark />
              </g>
              <g transform={`translate(220,170)`} opacity={clamp((f - tCg) / 30)}><Rocket kind="starship" id="rc-ss" s={0.3} /></g>
            </Frame>
          </g>
        </Layer>
        <Layer depth={1} name="floor">
          <rect x={-1400} y={820} width={11400} height={900} fill={C.woodDeep} />
          <rect x={-1400} y={820} width={11400} height={10} fill={C.wood} />
          <Character design={ELON} act={elon} f={f} x={w.x} y={905} scale={1.15} walk={w.walk} facing={1} />
        </Layer>
        <Layer depth={1.35} name="fg">
          {Array.from({ length: 8 }, (_, i) => (
            <g key={i} transform={`translate(${-200 + i * 1500},1060)`}>
              <rect x={-30} y={-220} width={60} height={220} fill={C.royalRed} />
              <circle cy={-230} r={34} fill={C.brass} />
            </g>
          ))}
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S73 finale (193-196)
const finK = (T: T) =>
  moves([
    at(0, 960, 520, 1.35),
    at(T.find(193, "never") - 10, 900, 540, 1.3, 60),
    at(T.find(193, "products") - 10, 960, 520, 1.22, 40),
    at(T.s(194) - 20, 960, 460, 1.0, 120),
    at(T.find(195, "nobody") - 30, 1220, 480, 1.2, 60),
    at(T.s(196) - 20, 960, 220, 0.62, 200),
  ]);
const Finale: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = finK(T);
  const tPr = T.find(193, "products");
  const tBe = T.find(194, "bet");
  const tIm = T.find(194, "impossible");
  const tBa = T.find(194, "bankruptcy");
  const tVi = T.find(195, "visionary");
  const tRe = T.find(195, "reckless");
  const tLa = T.find(195, "laughing");
  const tHi = T.find(196, "history");
  const dawn = clamp((f - tBe) / 200);
  const rise = (i: number) => E.outBack(clamp((f - tIm + 10 - i * 12) / 40));
  const liftoff = clamp((f - tHi + 60) / 200);
  const elon: Act = {
    seed: 1191,
    expr: [[0, "earnest"], [tBe, "scheming"], [tBa, "tired"], [tVi, "proud"], [tRe, "scheming"], [tHi - 30, "happy"]],
    gest: [[0, "fold"], [tBe, "fist"], [tIm, "presentL"], [tBa, "chest"], [tVi + 20, "hips"]],
    look: [[0, 0.3, -0.3], [tIm, -0.5, -0.5], [tLa, 0.6, 0], [tHi - 30, 0.2, -0.7]],
    turn: [[0, 0], [tLa, 0.3], [tHi - 30, 0]],
  };
  const crit = (seed: number, d: number): Act => ({
    seed,
    expr: [[0, "joy"], [tLa - 30 + d, "shocked"], [tLa + 40 + d, "curious"]],
    gest: [[0, "point"], [tLa - 30 + d, "sides"], [tLa + 40 + d, "clasp"]],
    look: [[0, -0.6, -0.3]],
    turn: [[0, -0.4]],
  });
  const things = [
    [-820, "car"],
    [-560, "rocket"],
    [-660, "orb"],
    [690, "sat"],
  ] as const;
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="fi" focus={1}>
        <Layer depth={0.08} name="sky">
          <SkyMix id="fi-sky" from="night" to="dusk" t={dawn} f={f} x0={-1600} x1={3600} clouds={4} />
          <Stars f={f} x0={-800} x1={2800} y0={-900} y1={500} n={160} seed={19} o={1 - dawn * 0.7} />
          <g transform="translate(1500,-150)"><MarsDisc id="fi-m" r={90} f={f} /></g>
        </Layer>
        <Layer depth={0.3} name="far">
          <Hills y={760} color={mixHex(C.mtnFar, C.nightMid, 0.5 - dawn * 0.3)} seed={31} x0={-1600} x1={4800} />
          <Glow id="fi-sun" x={960} y={760} r={700} color={C.duskBottom} opacity={0.5 * dawn} />
        </Layer>
        <Layer depth={0.6} name="mid">
          {things.map(([x, kind], i) => {
            const a = rise(i);
            return a > 0.01 ? (
              <g key={i} transform={`translate(${960 + x},${kind === "car" || kind === "rocket" ? 820 : 300 + 10 * Math.sin(f / 40 + i)}) scale(${a})`}>
                {(kind === "car" || kind === "rocket") && <rect x={-120} y={-12} width={240} height={24} rx={8} fill={C.stageMid} />}
                <g transform={`translate(0,${kind === "car" || kind === "rocket" ? -12 : 0})`}>
                  {kind === "car" && <EV kind="roadster" s={0.6} color={C.evRed} f={f} />}
                  {kind === "rocket" && <Rocket kind="f9" id="fi-f9" s={0.4} legs={1} />}
                  {kind === "sat" && <Sat s={1.2} glow={1} />}
                  {kind === "orb" && <Orb r={70} f={f} color={C.chalk} dark />}
                </g>
                {(kind === "car" || kind === "rocket") && <LightPool id={`fi-lp${i}`} x={0} y={0} rx={160} ry={30} color={C.spot} o={0.3} />}
              </g>
            ) : null;
          })}
          {/* the big one lifts off at the very end */}
          <g transform={`translate(960,${820 - 1400 * E.inCubic(liftoff)})`}>
            <g transform="translate(0,6)"><Plume f={f} s={1.2} p={clamp(liftoff * 8)} len={1.4} seed={5} /></g>
            <Rocket kind="starship" id="fi-ss" s={1.0} />
          </g>
          <g transform="translate(1250,820)"><LaunchTower h={760} w={100} f={f} arms armY={560} armOpen={1} /></g>
          <g transform="translate(960,820)"><Billow f={f} t={clamp(liftoff * 3)} s={1.2} seed={8} color={C.cloud} w={1200} o={0.8} /></g>
        </Layer>
        <Layer depth={1} name="action">
          <rect x={-1600} y={880} width={5200} height={900} fill={mixHex(C.dirt, C.nightMid, 0.4 - dawn * 0.3)} />
          <Character design={ELON} act={elon} f={f} x={720} y={905} scale={1.25} />
          {[0, 1].map((i) => <Character key={i} design={[EX.critic1, EX.critic2][i]} act={crit(1192 + i, i * 6)} f={f} x={1560 + i * 230} y={905} scale={1.15} facing={-1} />)}
          <Motes f={f} n={30} color={C.duskBottom} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

export const CH11: EShot[] = [
  { id: "empire", first: 169, trans: () => ({ type: "bloom", dur: 36, x: 960, y: 420, color: C.screenGlow }), render: (f, T) => <Empire f={f} T={T} /> },
  { id: "catch", first: 173, trans: () => ({ type: "whip", dur: 26, dir: 1 }), render: (f, T) => <Catch f={f} T={T} /> },
  { id: "trillionaire", first: 174, trans: () => ({ type: "whip", dur: 26, dir: -1, vertical: true }), render: (f, T) => <Trillionaire f={f} T={T} /> },
  { id: "storms", first: 177, trans: () => ({ type: "whip", dur: 26, dir: 1 }), render: (f, T) => <Storms f={f} T={T} /> },
  { id: "critics", first: 181, trans: () => ({ type: "whip", dur: 40, dir: -1 }), render: (f, T) => <Critics f={f} T={T} /> },
  { id: "washington", first: 183, trans: () => ({ type: "whip", dur: 26, dir: 1, vertical: true }), render: (f, T) => <Washington f={f} T={T} /> },
  { id: "recap", first: 188, trans: () => ({ type: "bloom", dur: 36, x: 960, y: 420, color: C.spot }), render: (f, T) => <Recap f={f} T={T} /> },
  { id: "finale", first: 193, trans: () => ({ type: "whip", dur: 26, dir: 1 }), render: (f, T) => <Finale f={f} T={T} /> },
];

export { Crowd, CalendarGrid, Capsule, Cash, TradeBoard, ELON_TEE, toLayer };
