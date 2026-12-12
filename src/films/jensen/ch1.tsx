// Chapter 1: cold open. The 1996 Tokyo boardroom, the keynote three decades later, the dawn
// routine. Sentences 0-11.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Camera, Layer } from "../../components/camera/Camera";
import { Character } from "../../components/character/Character";
import { Act } from "../../components/character/types";
import { Motes } from "../../components/fx/fx";
import { Pop } from "../../components/info";
import { CoinStack } from "../../components/props/biz";
import { Plant, Sky, Skyline, Hills } from "../../sets/kit";
import { C, SPR } from "../../style/tokens";
import { E, clamp, fbm, noise1, rand, shade, spr, tween, mixHex } from "../../lib/anim";
import { JShot, say } from "./shot";
import { T, at, moves, scr } from "./tl";
import { Overlay, Tag, headAt } from "../buffett/sets";
import { IRIMAJIRI, JENSEN, JENSEN_90S_SUIT, JENSEN_HOME, SEGA_AIDE } from "./cast";
import {
  Beam, BigWindow, ChairBack, Chip, Crowd, Curtain, Dust, Glow, GoldBox, Haze, Hourglass, LightPool, Monitor, PCeiling, PFloor,
  Papers, Plate, ScreenArt, Shoji, SpotRig, Steam, Table3D, Teacup,
} from "./world";

/** y (feet) for a character seated behind a table whose top's back edge is at `back`. */
export const seatY = (back: number, s: number) => back + 92 * s;

// ───────────────────────────────────────── the Tokyo boardroom (shared with shot 19)
export const TokyoView: React.FC<{ f: number; id: string }> = ({ f, id }) => (
  <g>
    <Sky id={`${id}-sky`} mode="dusk" f={f} x0={-900} x1={3000} sun={[1700, 260]} clouds={5} />
    {/* far lattice tower + skyline */}
    <g transform="translate(1520,560)">
      <path d="M-70,0 L-12,-470 L12,-470 L70,0 Z" fill={C.royalRed} opacity={0.75} />
      {Array.from({ length: 9 }, (_, i) => <rect key={i} x={-66 + i * 6.4} y={-i * 52 - 6} width={132 - i * 12.8} height={5} fill={C.shirtWhite} opacity={0.6} />)}
      <rect x={-34} y={-260} width={68} height={22} fill={C.shirtWhite} opacity={0.7} />
      <rect x={-3} y={-560} width={6} height={90} fill={C.royalRed} opacity={0.8} />
      <circle cx={0} cy={-560} r={6} fill={C.windowGlow} opacity={0.5 + 0.5 * Math.sin(f / 18)} />
    </g>
    <Skyline y={600} seed={21} color={mixHex(C.duskTop, C.slateBlue, 0.4)} f={f} x0={-900} x1={3000} hmin={60} hmax={260} lit />
    <Haze id={`${id}-h1`} y0={300} y1={620} color={C.duskBottom} o={0.45} />
    <Skyline y={700} seed={7} color={mixHex(C.slateBlue, C.nightTop, 0.45)} f={f} x0={-900} x1={3000} hmin={120} hmax={380} lit />
  </g>
);

/** Back wall: dark wood panels, shoji, a big window bay, a hanging ink scroll (no words). */
export const BoardroomWall: React.FC<{ f: number; id: string }> = ({ f, id }) => {
  const winX = 640;
  const winW = 1260;
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-wall`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={shade(C.wood, -0.18)} />
          <stop offset="1" stopColor={C.woodLight} />
        </linearGradient>
      </defs>
      {/* wall with the window bay cut out */}
      <path fillRule="evenodd" d={`M-900,-400 L3000,-400 L3000,700 L-900,700 Z M${winX},90 L${winX + winW},90 L${winX + winW},610 L${winX},610 Z`} fill={`url(#${id}-wall)`} />
      {Array.from({ length: 30 }, (_, i) => (
        <g key={i}>
          <rect x={-900 + i * 130} y={-400} width={3} height={1100} fill="#000" opacity={0.14} />
          <rect x={-880 + i * 130} y={160} width={90} height={420} rx={6} fill="#000" opacity={0.05} />
          <rect x={-880 + i * 130} y={160} width={90} height={4} fill="#FFF" opacity={0.18} />
        </g>
      ))}
      {/* warm wall washers */}
      {[-300, 2250].map((x, i) => (
        <g key={`sc${i}`}>
          <Beam id={`${id}-ww${i}`} x={x} y={40} w0={60} w1={360} h={620} color={C.windowGlow} o={0.3} />
          <rect x={x - 30} y={20} width={60} height={24} rx={8} fill={C.brass} />
        </g>
      ))}
      <BigWindow id={`${id}-win`} x={winX} y={90} w={winW} h={520} cols={4} rows={1} frame={C.teeBlackShade} glare={0.1} />
      {/* shoji panels left and right of the bay */}
      <Shoji id={`${id}-sh1`} x={-560} y={60} w={460} h={560} glow={0.8} />
      <Shoji id={`${id}-sh2`} x={2010} y={60} w={460} h={560} glow={0.8} />
      {/* ink scroll: mountains and a sun, no words */}
      <g transform="translate(-10,70)">
        <rect x={-6} y={-8} width={232} height={16} rx={8} fill={C.lacquer} />
        <rect x={0} y={0} width={220} height={470} fill={C.parchment} />
        <rect x={12} y={14} width={196} height={440} fill={shade(C.parchment, 0.08)} />
        <path d="M24,330 L80,220 L110,260 L150,170 L196,330 Z" fill={C.inkSoft} opacity={0.55} />
        <path d="M40,360 L100,280 L140,330 L190,300 L196,380 L24,380 Z" fill={C.inkSoft} opacity={0.3} />
        <circle cx={150} cy={110} r={30} fill={C.royalRed} opacity={0.8} />
        <rect x={-6} y={462} width={232} height={16} rx={8} fill={C.lacquer} />
      </g>
      {/* ikebana on a low lacquer stand */}
      <g transform="translate(1990,700)">
        <rect x={-80} y={-60} width={160} height={60} fill={C.lacquer} />
        <rect x={-80} y={-60} width={160} height={6} fill="#FFF" opacity={0.15} />
        <ellipse cx={0} cy={-62} rx={40} ry={10} fill={C.teeBlack} />
        <path d={`M0,-64 Q${-30 + 4 * fbm(f / 120, 3)},-180 -70,-260`} stroke={C.woodDeep} strokeWidth={5} fill="none" />
        <path d={`M0,-64 Q${30 + 4 * fbm(f / 110, 5)},-140 60,-190`} stroke={C.woodDeep} strokeWidth={4} fill="none" />
        {[[-70, -260], [-50, -220], [60, -190], [40, -160], [-20, -150]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={12} fill={i % 2 ? C.coralBlouse : C.shirtWhite} />)}
      </g>
      {/* ceiling */}
      <PCeiling id={`${id}-ceil`} y={-20} color={C.woodDeep} lamp={C.windowGlow} rows={3} cols={7} f={f} x0={-900} x1={3000} h={420} />
      <rect x={-900} y={-20} width={3900} height={26} fill={C.lacquer} />
      {/* skirting */}
      <rect x={-900} y={672} width={3900} height={28} fill={C.lacquer} />
    </g>
  );
};

export const BoardroomFloor: React.FC<{ id: string }> = ({ id }) => (
  <g>
    <PFloor id={`${id}-fl`} y={700} x0={-900} x1={3000} vx={960} depth={700} color={C.rugRed} dark={shade(C.rugRed, -0.3)} kind="carpet" cols={30} />
    {/* border of the rug */}
    <rect x={-900} y={712} width={3900} height={10} fill={C.rugGold} opacity={0.7} />
    <LightPool id={`${id}-lp`} x={960} y={880} rx={900} ry={140} color={C.windowGlow} o={0.18} />
  </g>
);

const TABLE_BACK = 742;
const TABLE_D = 150;
const TS = 1.32; // seated scale

// ───────────────────────────────────────── S01 tokyo96 (0-6)
const tokyoK = (T: T) =>
  moves([
    at(0, 960, 520, 1.12),
    at(T.s(1) - 20, 960, 580, 1.26, 90),
    at(T.find(1, "Shoichiro") - 24, 1400, 560, 1.75, 50),
    at(T.s(2) - 6, 600, 580, 1.75, 54),
    at(T.s(3) + 20, 960, 720, 2.1, 60),
    at(T.s(4) - 4, 960, 600, 1.3, 54),
    at(T.s(5) - 8, 660, 560, 1.85, 44),
    at(T.s(6) + 10, 960, 610, 1.28, 70),
  ]);

const Tokyo96: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = tokyoK(T);
  const jy = seatY(TABLE_BACK, TS);
  const notWork = T.find(3, "not");
  const sand = tween(f, T.s(2), T.e(2) + 60, 0.42, 0.1, E.inOutSine);
  const rope = clamp(tween(f, T.find(6, "lifeline") - 10, T.find(6, "lifeline") + 40, 0, 1, E.inOutCubic));
  const jensen: Act = {
    seed: 11,
    expr: [[0, "earnest"], [T.s(2), "nervous"], [T.s(3), "sad"], [T.s(4), "earnest"], [T.s(5), "earnest"], [T.s(6), "nervous"], [T.find(6, "survive") - 10, "earnest"]],
    gest: [[0, "clasp"], [T.s(1) + 30, "rest"], [T.s(2), "think"], [T.s(3) - 10, "rest"], [notWork - 20, "present"], [T.s(4), "clasp"], [T.s(5), "present"], [T.s(6), "explain"], [T.find(6, "survive"), "clasp"]],
    talk: [say(T, 3, -20), say(T, 5), say(T, 6)],
    look: [[0, 0.6, 0], [T.s(2), 0.2, 0.4], [T.s(3), 0.7, 0.2], [T.s(4), 0.8, 0], [T.s(6), 0.8, -0.1]],
    turn: [[0, 0.5]],
    lean: [[0, 0], [T.s(4), 6], [T.s(5), 4], [T.find(6, "survive") - 20, 18], [T.find(6, "survive") + 50, 4]],
    gesticulate: [[T.s(5), T.e(5)], [T.s(6), T.find(6, "survive") - 20]],
  };
  const iri: Act = {
    seed: 12,
    expr: [[0, "neutral"], [T.s(3), "neutral"], [notWork, "sad"], [T.s(5), "shocked"], [T.s(6) + 40, "curious"], [T.find(6, "survive"), "neutral"]],
    gest: [[0, "fold"], [T.s(2), "think"], [T.s(4), "fold"], [T.s(5), "rest"], [T.s(6) + 30, "think"]],
    look: [[0, -0.7, 0.1], [T.s(3) + 20, -0.3, 0.5], [T.s(5), -0.8, 0]],
    turn: [[0, -0.5]],
    lean: [[0, 0], [T.s(5), -6], [T.s(6) + 40, 3]],
  };
  const aide: Act = {
    seed: 13,
    expr: [[0, "neutral"], [T.s(5), "shocked"], [T.s(6) + 60, "nervous"]],
    gest: [[0, "clasp"], [T.s(3), "rest"], [T.s(5), "clasp"]],
    look: [[0, -0.8, 0.2], [T.s(5) + 10, 0.6, 0]],
    turn: [[0, -0.55]],
  };
  const jx = 600;
  const ix = 1360;
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="tk96" dof={[[0, 0], [T.s(1), 2.5]]} focus={1}>
        <Layer depth={0.3} name="view">
          <TokyoView f={f} id="tk" />
        </Layer>
        <Layer depth={0.82} name="wall">
          <BoardroomWall f={f} id="tkw" />
          <Motes f={f} area={[600, 100, 1300, 540]} n={16} seed={3} opacity={0.4} />
        </Layer>
        <Layer depth={0.9} name="floor">
          <BoardroomFloor id="tkf" />
          <ChairBack x={jx - 10} y={790} s={1.0} office seat={C.suitBrownDark} />
          <ChairBack x={ix + 10} y={790} s={1.0} office seat={C.suitBrownDark} />
          <ChairBack x={1700} y={790} s={0.95} office seat={C.suitBrownDark} />
        </Layer>
        <Layer depth={1} name="table">
          <Character design={JENSEN_90S_SUIT} act={jensen} f={f} x={jx} y={jy} scale={TS} legs={false} />
          <Character design={IRIMAJIRI} act={iri} f={f} x={ix} y={jy} scale={TS} facing={-1} legs={false} />
          <Character design={SEGA_AIDE} act={aide} f={f} x={1700} y={jy + 6} scale={TS * 0.96} facing={-1} legs={false} />
          <Table3D x={980} y={TABLE_BACK + TABLE_D} w={1900} d={TABLE_D} h={300} color={C.lacquer} top={shade(C.lacquer, 0.12)}>
            <LightPool id="tk-tp" x={0} y={-70} rx={700} ry={50} color={C.windowGlow} o={0.18} />
            <g transform="translate(-300,-60)"><Papers s={0.9} rot={-4} /></g>
            <g transform="translate(240,-56)"><Papers s={0.9} rot={5} n={4} /></g>
            <g transform="translate(-660,-40)"><Teacup s={0.9} /></g>
            <Steam x={-660} y={-80} f={f} s={0.7} />
            <g transform="translate(560,-40)"><Teacup s={0.9} /></g>
            <Steam x={560} y={-80} f={f} s={0.7} seed={3} />
            <g transform="translate(830,-44)"><Teacup s={0.85} /></g>
            {/* the failed chip on a small stand between them */}
            <g transform="translate(-20,-62)">
              <ellipse cx={0} cy={6} rx={80} ry={14} fill="#000" opacity={0.25} />
              <rect x={-70} y={-12} width={140} height={18} rx={6} fill={C.teeBlack} />
              <g transform="translate(0,-60)">
                <Chip s={0.9} crack={clamp((f - notWork) / 30)} glow={clamp((f - T.s(3)) / 40) * (1 - clamp((f - notWork) / 30))} />
              </g>
            </g>
            {/* the hourglass: thirty days of money left */}
            <Pop f={f} at={T.s(2) - 6} x={-470} y={-56} cfg={SPR.bouncy}>
              <Hourglass s={0.42} fill={sand} f={f} />
            </Pop>
            {/* Sega's lifeline: a rope of light from their side to the founder's hourglass */}
            {rope > 0 && (
              <g>
                <path d="M640,-110 C420,-200 -240,-230 -470,-150" stroke={C.brassLight} strokeWidth={10} fill="none" strokeLinecap="round" strokeDasharray="1700" strokeDashoffset={1700 * (1 - rope)} opacity={0.9} />
                <path d="M640,-110 C420,-200 -240,-230 -470,-150" stroke={C.glowWarm} strokeWidth={30} fill="none" strokeLinecap="round" strokeDasharray="1700" strokeDashoffset={1700 * (1 - rope)} opacity={0.18} />
              </g>
            )}
            <Pop f={f} at={T.find(6, "million") - 6} x={660} y={-60} cfg={SPR.bouncy}>
              <CoinStack n={6} r={30} />
            </Pop>
          </Table3D>
        </Layer>
        <Layer depth={1.4} name="fg">
          <ChairBack x={-120} y={1330} s={1.4} office seat={C.suitBrownDark} />
          <ChairBack x={2080} y={1330} s={1.4} office seat={C.suitBrownDark} />
          <Plant x={-260} y={1100} s={1.9} f={f} />
        </Layer>
      </Camera>
      <Overlay>
        <Tag f={f} at={T.find(1, "Shoichiro") + 4} hold={T.e(1) - T.find(1, "Shoichiro") + 40} text="Shoichiro Irimajiri" k={k} {...headAt(ix, jy, TS)} dx={-60} dy={-260} r={100} />
      </Overlay>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S02 keynote (7-9)
export const Arena: React.FC<{ f: number; id: string; screen: React.ReactNode; bright?: number }> = ({ f, id, screen, bright = 1 }) => (
  <g>
    <rect x={-1400} y={-800} width={4800} height={2400} fill={C.stageDark} />
    {/* tiers of seats far back with tiny lights */}
    {Array.from({ length: 6 }, (_, r) => (
      <g key={r}>
        <rect x={-1400} y={-300 + r * 60} width={4800} height={34} fill={shade(C.stageDark, 0.08 + r * 0.02)} />
        {Array.from({ length: 70 }, (_, i) => rand(i + r * 70, 4) > 0.6 && <circle key={i} cx={-1400 + i * 70 + rand(i, r) * 40} cy={-290 + r * 60} r={3} fill={rand(i, r + 3) > 0.5 ? C.screenGlow : C.windowGlow} opacity={0.4 + 0.4 * Math.sin(f / 20 + i + r)} />)}
      </g>
    ))}
    {/* LED side columns */}
    {[-420, 2340].map((x, i) => (
      <g key={i}>
        <rect x={x - 110} y={-200} width={220} height={1000} fill={C.stageMid} />
        {Array.from({ length: 16 }, (_, j) => <rect key={j} x={x - 90} y={-180 + j * 60} width={180} height={40} rx={4} fill={C.gpuGreen} opacity={0.25 + 0.35 * (0.5 + 0.5 * Math.sin(f / 14 - j * 0.6 + i))} />)}
      </g>
    ))}
    {/* the giant screen */}
    <g>
      <rect x={130} y={-170} width={1660} height={830} rx={18} fill={C.teeBlack} />
      <defs>
        <clipPath id={`${id}-scr`}>
          <rect x={150} y={-150} width={1620} height={790} rx={10} />
        </clipPath>
        <linearGradient id={`${id}-sg`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={C.nightTop} />
          <stop offset="1" stopColor={mixHex(C.nightBottom, C.screenBlue, 0.4)} />
        </linearGradient>
      </defs>
      <g clipPath={`url(#${id}-scr)`}>
        <rect x={150} y={-150} width={1620} height={790} fill={`url(#${id}-sg)`} />
        <g transform="translate(960,245)">{screen}</g>
      </g>
      <Glow id={`${id}-sgl`} x={960} y={245} r={1100} color={C.screenGlow} opacity={0.18 * bright} />
    </g>
    {/* stage */}
    <rect x={-1400} y={700} width={4800} height={120} fill={C.stageMid} />
    <rect x={-1400} y={700} width={4800} height={8} fill={C.screenGlow} opacity={0.5} />
    <PFloor id={`${id}-st`} y={708} x0={-1400} x1={3400} depth={500} color={shade(C.stageMid, -0.1)} dark={C.stageDark} kind="tiles" cols={24} rows={6} light={shade(C.stageMid, 0.15)} />
    <LightPool id={`${id}-pool`} x={960} y={830} rx={320} ry={60} color={C.spot} o={0.55 * bright} />
  </g>
);

const keyK = (T: T) =>
  moves([
    at(0, 960, 560, 1.05),
    at(T.s(8) - 30, 960, 420, 1.12, 120),
    at(T.s(9) - 10, 960, 520, 1.3, 60),
    at(T.find(9, "leather") - 30, 960, 540, 2.0, 50),
  ]);

const Keynote: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = keyK(T);
  const rise = clamp(tween(f, T.find(8, "bringing") - 10, T.find(8, "value") + 20, 0, 1, E.inOutCubic));
  const diner = clamp((f - T.find(9, "washing") + 20) / 30) * (1 - clamp((f - T.find(9, "leather") + 30) / 30));
  const jsn: Act = {
    seed: 21,
    expr: [[0, "joy"], [T.s(8), "proud"], [T.s(9), "happy"], [T.find(9, "leather") - 20, "joy"]],
    gest: [[0, "explainHi"], [T.s(8), "explain"], [T.find(8, "first") - 10, "raise"], [T.s(9), "explain"], [T.find(9, "leather") - 24, "chest"]],
    look: [[0, 0, 0.1], [T.s(8), -0.5, 0], [T.s(9), 0.4, 0], [T.find(9, "leather") - 24, 0, 0]],
    turn: [[0, 0], [T.s(8), -0.3], [T.s(9), 0.3], [T.find(9, "leather") - 24, 0]],
    gesticulate: [[0, T.find(8, "first") - 10], [T.s(9), T.find(9, "leather") - 30]],
    lean: [[0, 3], [T.s(9), -2]],
  };
  const screen = (
    <g>
      {/* golden mountain of growth: a rising ridge of light (no numbers) */}
      <g opacity={1 - diner}>
        {Array.from({ length: 40 }, (_, i) => {
          const x = -760 + i * 39;
          const t = i / 39;
          const h = (40 + 520 * Math.pow(t, 2.6)) * rise;
          return <rect key={i} x={x} y={330 - h} width={30} height={h} rx={6} fill={mixHex(C.gpuGreenDark, C.gpuGreen, t)} opacity={0.85} />;
        })}
        <ScreenArt kind="waves" f={f} w={1500} h={300} />
        <g transform="translate(0,-120)" opacity={1 - rise * 0.8}>
          <circle r={260 + 14 * Math.sin(f / 20)} fill="none" stroke={C.gpuGreen} strokeWidth={6} opacity={0.35} />
          <circle r={200} fill={C.gpuGreen} opacity={0.08} />
          <g transform={`rotate(${f / 8})`}>
            {Array.from({ length: 12 }, (_, i) => <rect key={i} x={-4} y={-250} width={8} height={40} rx={4} fill={C.gpuGreen} opacity={0.5} transform={`rotate(${i * 30})`} />)}
          </g>
          <Chip s={2.2} glow={0.8} />
        </g>
      </g>
      {/* the diner booth memory */}
      <g opacity={diner} transform="translate(0,40)">
        <rect x={-500} y={-260} width={1000} height={520} rx={30} fill={C.dinerCream} opacity={0.9} />
        <rect x={-420} y={-200} width={300} height={360} rx={30} fill={C.vinylRed} />
        <rect x={120} y={-200} width={300} height={360} rx={30} fill={C.vinylRed} />
        <rect x={-140} y={60} width={280} height={40} rx={10} fill={C.chrome} />
        {Array.from({ length: 6 }, (_, i) => <ellipse key={i} cx={0} cy={40 - i * 18} rx={90} ry={16} fill={i % 2 ? C.shirtWhite : C.shirtWhiteShade} />)}
        <ellipse cx={-280} cy={-230} rx={60} ry={12} fill={C.windowGlow} opacity={0.7} />
        <ellipse cx={280} cy={-230} rx={60} ry={12} fill={C.windowGlow} opacity={0.7} />
      </g>
    </g>
  );
  const flare = clamp((f - T.find(9, "leather")) / 20) * (1 - clamp((f - T.find(9, "leather") - 80) / 40));
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="key" dof={[[0, 0], [T.find(9, "leather") - 30, 0], [T.find(9, "leather") + 20, 3]]}>
        <Layer depth={0.75} name="arena">
          <Arena f={f} id="ar" screen={screen} bright={1 + flare} />
        </Layer>
        <Layer depth={0.92} name="rig">
          <SpotRig x0={-300} x1={2200} y={-330} n={10} f={f} />
          {[-1, 1].map((s) => (
            <Beam key={s} id={`kb${s}`} x={960 + s * 640} y={-300} w0={40} w1={360} h={1120} tilt={-s * 520} o={0.22} />
          ))}
          <Beam id="kbc" x={960} y={-300} w0={50} w1={420} h={1140} o={0.28 + 0.3 * flare} />
          <Dust f={f} x0={500} x1={1420} y0={-200} y1={820} n={40} seed={4} o={0.6} />
        </Layer>
        <Layer depth={1} name="stage">
          <Character design={JENSEN} act={jsn} f={f} x={960} y={840} scale={1.5} />
        </Layer>
        <Layer depth={1.35} name="crowd">
          <Crowd f={f} x0={-900} x1={2900} y={830} rows={3} seed={7} s={1.3} cheer={0.35 + 0.5 * flare} dark={0.62} phones={0.18} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S03 dawn (10-11)
const dawnK = (T: T) =>
  moves([
    at(0, 760, 560, 1.25),
    at(T.s(10) + 60, 700, 520, 1.45, 90),
    at(T.s(11) - 34, 1900, 520, 1.3, 28),
    at(T.find(11, "Jensen") - 10, 1900, 500, 1.42, 60),
  ]);

const Bedroom: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = dawnK(T);
  const dawn = clamp(tween(f, 0, T.s(11) + 60, 0, 1));
  const wake = T.s(10) + 10;
  const sitUp = spr(f, wake, SPR.snap);
  const jHome: Act = {
    seed: 31,
    expr: [[0, "tired"], [wake, "shocked"], [wake + 40, "earnest"], [T.find(10, "thirty") - 10, "nervous"]],
    gest: [[0, "rest"], [wake + 20, "fold"], [T.find(10, "thirty"), "think"]],
    look: [[0, 0, 0.6], [wake, 0, -0.2], [wake + 50, 0.8, 0.1], [T.find(10, "thirty"), 0.7, 0.4]],
    turn: [[0, 0.1], [wake + 40, 0.4]],
  };
  const jNow: Act = {
    seed: 32,
    expr: [[0, "earnest"], [T.find(11, "Jensen") - 10, "joy"]],
    gest: [[0, "chest"], [T.find(11, "history") - 10, "fold"], [T.find(11, "Jensen") + 30, "explain"]],
    look: [[0, -0.6, 0], [T.find(11, "history"), 0, 0]],
    turn: [[0, -0.4], [T.find(11, "history"), 0]],
  };
  const skyTop = mixHex(C.nightTop, C.duskTop, dawn * 0.7);
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="dawn" dof={1.6}>
        <Layer depth={0.3} name="out">
          <rect x={-900} y={-600} width={4000} height={1800} fill={skyTop} />
          <rect x={-900} y={300} width={4000} height={400} fill={mixHex(C.nightBottom, C.duskBottom, dawn)} opacity={0.8} />
          <Hills y={560} color={mixHex(C.nightTop, C.mtnFarShade, 0.3)} seed={8} amp={70} x0={-900} x1={3000} />
          <Skyline y={640} seed={33} color={mixHex(C.nightTop, C.slateBlue, 0.3)} f={f} x0={-900} x1={3000} hmin={40} hmax={200} lit />
        </Layer>
        <Layer depth={0.85} name="room">
          <path fillRule="evenodd" d="M-900,-500 L3200,-500 L3200,720 L-900,720 Z M980,80 L1480,80 L1480,560 L980,560 Z" fill={mixHex(C.wallBlue, C.nightTop, 0.55)} />
          <BigWindow id="dw" x={980} y={80} w={500} h={480} cols={2} rows={2} frame={mixHex(C.shirtWhite, C.nightTop, 0.5)} glare={0.06} />
          <Curtain x={890} y={60} w={140} h={560} color={mixHex(C.sage, C.nightTop, 0.45)} f={f} seed={2} />
          <Curtain x={1430} y={60} w={140} h={560} color={mixHex(C.sage, C.nightTop, 0.45)} f={f} seed={5} />
          {/* framed family photo, shelf, wardrobe */}
          <g transform="translate(300,170)">
            <rect x={-110} y={-80} width={220} height={160} rx={6} fill={C.woodDark} />
            <rect x={-96} y={-66} width={192} height={132} fill={mixHex(C.skyDayBottom, C.nightTop, 0.5)} />
            {[-50, 0, 50].map((x, i) => <circle key={i} cx={x} cy={0} r={20} fill={mixHex(C.skinGold[1], C.nightTop, 0.45)} />)}
          </g>
          <g transform="translate(2100,700)">
            <rect x={-260} y={-660} width={520} height={660} rx={10} fill={mixHex(C.wood, C.nightTop, 0.5)} />
            <rect x={-6} y={-640} width={12} height={620} fill={mixHex(C.woodDeep, C.nightTop, 0.4)} />
            <rect x={-240} y={-630} width={200} height={600} rx={8} fill={mixHex(C.shirtWhite, C.nightTop, 0.55)} opacity={0.5} />
            <circle cx={-26} cy={-330} r={8} fill={C.brass} />
            <circle cx={26} cy={-330} r={8} fill={C.brass} />
          </g>
          <PFloor id="dfl" y={720} x0={-900} x1={3200} depth={600} color={mixHex(C.floor, C.nightTop, 0.5)} dark={mixHex(C.floorDark, C.nightTop, 0.5)} kind="boards" />
          <Beam id="db" x={1230} y={90} w0={500} w1={900} h={900} tilt={-500} color={mixHex(C.duskBottom, C.windowGlow, 0.5)} o={0.1 + 0.15 * dawn} />
        </Layer>
        <Layer depth={1} name="bed">
          {/* bed: headboard, the sleeper sitting up, then the blanket over him */}
          <rect x={300} y={330} width={760} height={420} rx={30} fill={mixHex(C.woodDark, C.nightTop, 0.35)} />
          <rect x={320} y={350} width={720} height={14} rx={7} fill="#FFF" opacity={0.08} />
          <ellipse cx={560} cy={560} rx={150} ry={50} fill={mixHex(C.shirtWhite, C.nightTop, 0.4)} />
          <ellipse cx={840} cy={565} rx={150} ry={50} fill={mixHex(C.shirtWhite, C.nightTop, 0.4)} />
          <g transform={`translate(0,${(1 - sitUp) * 140})`}>
            <Character design={JENSEN_HOME} act={jHome} f={f} x={640} y={seatY(660, 1.25) - 20} scale={1.25} legs={false} />
          </g>
          <path d="M260,620 Q680,560 1100,620 L1120,860 L240,860 Z" fill={mixHex(C.slateBlue, C.nightTop, 0.25)} />
          <path d="M260,620 Q680,560 1100,620 L1104,660 Q680,600 256,660 Z" fill={mixHex(C.shirtWhite, C.nightTop, 0.35)} />
          {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M${330 + i * 130},650 Q${360 + i * 130},760 ${320 + i * 130},850`} stroke="#000" strokeWidth={6} opacity={0.08} fill="none" />)}
          {/* nightstand with the hourglass and a clock */}
          <g transform="translate(1260,860)">
            <rect x={-110} y={-200} width={220} height={200} rx={8} fill={mixHex(C.woodDark, C.nightTop, 0.3)} />
            <rect x={-120} y={-214} width={240} height={20} rx={6} fill={mixHex(C.wood, C.nightTop, 0.3)} />
            <g transform="translate(-40,-300)"><Hourglass s={0.5} fill={0.18} f={f} /></g>
            <Glow id="dg" x={-40} y={-300} r={140} color={C.mustard} opacity={0.25 + 0.2 * clamp((f - wake) / 40)} />
            <g transform="translate(60,-250)">
              <rect x={-36} y={-30} width={72} height={60} rx={10} fill={C.teeBlack} />
              <rect x={-26} y={-18} width={52} height={30} rx={4} fill={C.gpuGreen} opacity={0.4 + 0.4 * (Math.floor(f / 30) % 2)} />
            </g>
          </g>
          {/* Jensen today, by the wardrobe mirror, in the jacket */}
          <Character design={JENSEN} act={jNow} f={f} x={1880} y={880} scale={1.3} />
        </Layer>
        <Layer depth={1.4} name="fg">
          <rect x={2620} y={-400} width={200} height={1800} fill={mixHex(C.woodDeep, C.nightTop, 0.5)} />
          <Plant x={-140} y={1140} s={1.8} f={f} />
        </Layer>
      </Camera>
      <Overlay>
        <Tag f={f} at={T.find(11, "Jensen")} hold={T.e(11) - T.find(11, "Jensen") + 70} text="Jensen Huang" k={k} {...headAt(1880, 880, 1.3)} dx={-340} dy={-230} r={100} />
      </Overlay>
    </AbsoluteFill>
  );
};

export const CH1: JShot[] = [
  { id: "tokyo96", first: 0, render: (f, T) => <Tokyo96 f={f} T={T} /> },
  { id: "keynote", first: 7, trans: () => ({ type: "bloom", dur: 40, x: 960, y: 300, color: C.spot }), render: (f, T) => <Keynote f={f} T={T} /> },
  { id: "dawn", first: 10, trans: () => ({ type: "whip", dur: 28, dir: 1 }), render: (f, T) => <Bedroom f={f} T={T} /> },
];

