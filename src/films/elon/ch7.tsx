// Chapter 7: 2008. Three failed launches, the last coin, the crash, the fourth flight, the NASA
// contract and the Christmas Eve rescue. Sentences 86-106.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Camera, Layer } from "../../components/camera/Camera";
import { Character } from "../../components/character/Character";
import { Act } from "../../components/character/types";
import { Glow, Motes } from "../../components/fx/fx";
import { Cash, Coin } from "../../components/props/biz";
import { Plant, Sky, SkyMix, Skyline } from "../../sets/kit";
import { C } from "../../style/tokens";
import { E, clamp, keys, mixHex, rand, shade, spr, tween, noise1 } from "../../lib/anim";
import { EShot, walker } from "./shot";
import { T, at, moves, scr } from "./tl";
import { CrossOut } from "../buffett/sets";
import { ELON_00S, EX } from "./cast";
import { Beam, Haze, LightPool, Monitor, Palm, Table3D } from "../jensen/world";
import { Billow, Capsule, Fireball, Globe, LaunchTower, Pad, Plume, Rocket, Sea, Stars, Station } from "./space";
import { Bird, CalendarGrid, Confetti, EV, Jar, TradeBoard, XmasTree } from "./things";
import { CityView, RoomBack, RoomFloor } from "./sets";
import { NightOffice, seatY } from "./ch1";
import { PaperSheet } from "./ch3";

type K = ReturnType<typeof moves>;
/** Camera centre (depth-1 world) that puts layer-d point p at the frame centre. */
const cw = (d: number, p: number, c = 960) => c + (p - c) / d;
/** The layer-d point drawn at screen (sx, sy) for camera keys k at frame f. */
export const toLayer = (k: K, f: number, sx: number, sy: number, d: number) => {
  const kx = keys(f, k.x!);
  const ky = keys(f, k.y!);
  const kz = keys(f, k.z!);
  const s = 1 + (kz - 1) * d;
  return { x: (sx - 960) / s + 960 + kx * d, y: (sy - 540) / s + 540 + ky * d };
};

/** Small flickering fire. Origin = base. */
export const Flames: React.FC<{ f: number; s?: number; seed?: number }> = ({ f, s = 1, seed = 1 }) => (
  <g transform={`scale(${s})`}>
    {Array.from({ length: 5 }, (_, i) => {
      const x = (i - 2) * 16;
      const h = 60 + 30 * noise1(f / 6 + i, seed) + (2 - Math.abs(i - 2)) * 18;
      return <path key={i} d={`M${x - 18},0 Q${x - 14},${-h * 0.6} ${x + 4 * Math.sin(f / 5 + i)},${-h} Q${x + 14},${-h * 0.6} ${x + 18},0 Z`} fill={i % 2 ? C.fire : C.plumeOuter} />;
    })}
    {Array.from({ length: 3 }, (_, i) => {
      const x = (i - 1) * 16;
      const h = 34 + 14 * noise1(f / 5 + i, seed + 3);
      return <path key={`c${i}`} d={`M${x - 10},0 Q${x - 8},${-h * 0.6} ${x},${-h} Q${x + 8},${-h * 0.6} ${x + 10},0 Z`} fill={C.fireCore} />;
    })}
  </g>
);

/** Charred rocket wreck lying on its side. Origin = ground centre. */
const Wreck: React.FC<{ s?: number; seed?: number; f: number }> = ({ s = 1, seed = 1, f }) => (
  <g transform={`scale(${s})`}>
    <ellipse cx={0} cy={4} rx={190} ry={16} fill="#000" opacity={0.25} />
    <g transform={`rotate(${-6 + 12 * rand(seed, 2)})`}>
      <path d="M-160,-10 L-150,-70 L60,-76 L90,-60 L70,-40 L100,-20 L60,-4 Z" fill={mixHex(C.rocketShade, C.interstage, 0.55)} />
      <path d="M-160,-10 L-150,-70 L-60,-72 L-70,-8 Z" fill={C.interstage} opacity={0.6} />
      <path d="M90,-60 L140,-90 L130,-50 L160,-40 L100,-20" fill={C.steelDark} />
      {[-110, -40, 20].map((x, i) => <rect key={i} x={x} y={-72} width={4} height={64} fill="#000" opacity={0.2} />)}
    </g>
    {[0, 1].map((i) => (
      <circle key={i} cx={-30 + i * 70} cy={-90 - ((f * 0.6 + i * 40) % 80)} r={14 + ((f * 0.3 + i * 20) % 20)} fill={C.cloudShade} opacity={0.25 * (1 - ((f * 0.6 + i * 40) % 80) / 80)} />
    ))}
  </g>
);

/** Life ring. Origin = centre. */
const LifeRing: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <circle r={110} fill="none" stroke={C.shirtWhite} strokeWidth={56} />
    {[0, 1, 2, 3].map((i) => (
      <path key={i} d={describeArc(i * 90 + 20, i * 90 + 70, 110)} stroke={C.tickerRed} strokeWidth={56} fill="none" />
    ))}
    <circle r={138} fill="none" stroke="#000" strokeWidth={2} opacity={0.12} />
    <path d="M-80,-60 Q-40,-100 20,-104" stroke="#FFF" strokeWidth={10} fill="none" opacity={0.5} strokeLinecap="round" />
    <circle r={150} fill="none" stroke={C.wood} strokeWidth={5} strokeDasharray="30 50" opacity={0.8} />
  </g>
);
const describeArc = (a0: number, a1: number, r: number) => {
  const p = (a: number) => [Math.cos((a * Math.PI) / 180) * r, Math.sin((a * Math.PI) / 180) * r];
  const [x0, y0] = p(a0);
  const [x1, y1] = p(a1);
  return `M${x0},${y0} A${r},${r} 0 0 1 ${x1},${y1}`;
};

/** Rusty hex nut, cracking at `crack` 0..1. Origin = centre. */
const RustyNut: React.FC<{ s?: number; crack?: number; f: number }> = ({ s = 1, crack = 0, f }) => {
  const hex = (r: number) => Array.from({ length: 6 }, (_, i) => `${Math.cos((i * Math.PI) / 3 + Math.PI / 6) * r},${Math.sin((i * Math.PI) / 3 + Math.PI / 6) * r}`).join(" L");
  const half = (side: number) => (
    <g transform={`translate(${side * 26 * crack},${10 * crack}) rotate(${side * 10 * crack})`}>
      <clipPath id={`nut-c${side}`}>
        <rect x={side < 0 ? -200 : 0} y={-200} width={200} height={400} />
      </clipPath>
      <g clipPath={`url(#nut-c${side})`}>
        <path d={`M${hex(100)} Z`} fill={C.steel} />
        <path d={`M${hex(100)} Z`} fill={C.hazard} opacity={0.0} />
        <path d={`M${hex(84)} Z`} fill={shade(C.steel, 0.18)} />
        <circle r={42} fill={C.stageDark} />
        <circle r={42} fill="none" stroke={C.steelDark} strokeWidth={10} strokeDasharray="8 10" />
        {Array.from({ length: 9 }, (_, i) => (
          <ellipse key={i} cx={-70 + rand(i, 41) * 140} cy={-70 + rand(i, 42) * 140} rx={10 + rand(i, 43) * 22} ry={8 + rand(i, 44) * 14} fill={i % 2 ? C.robotOrangeDark : C.brick} opacity={0.75} />
        ))}
      </g>
    </g>
  );
  return (
    <g transform={`scale(${s})`}>
      {half(-1)}
      {half(1)}
      {crack < 0.05 && <path d="M0,-100 L8,-60 L-6,-20" stroke={C.stageDark} strokeWidth={4} fill="none" opacity={0.7} />}
      {Array.from({ length: 6 }, (_, i) => {
        const t = ((f * 0.8 + i * 23) % 70) / 70;
        return <rect key={i} x={-60 + i * 22} y={80 + t * 90} width={7} height={7} fill={C.robotOrangeDark} opacity={1 - t} transform={`rotate(${t * 200} ${-60 + i * 22} ${80 + t * 90})`} />;
      })}
    </g>
  );
};

// ───────────────────────────────────────── S38 the island: three failures (86-89)
const KD = 0.7;
const PADX = 1350;
const PADY = 700;
const RS = 0.6; // falcon 1 scale on the island layer (height 240)
const kwajK = (T: T) => {
  const l2 = T.s(88) - 50;
  return moves([
    at(0, 1450, 260, 1.12),
    at(T.find(86, "Marshall") - 10, 1050, 470, 1.0, 110),
    at(T.find(86, "Falcon") - 24, cw(KD, PADX), cw(KD, 580, 540), 1.5, 60),
    at(T.s(87) - 50, 1100, 430, 1.1, 50),
    at(T.find(87, "because") - 16, 1400, 420, 1.3, 40),
    at(l2 - 24, 1250, 380, 1.02, 36),
    at(l2 + 30, cw(KD, PADX), cw(KD, -900, 540), 1.0, 210),
    at(T.find(88, "control") - 16, 1200, 390, 1.0, 64),
    at(T.s(89) + 20, 1100, 250, 1.04, 90),
  ]);
};

const Kwaj: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = kwajK(T);
  const l1 = T.s(87) - 40;
  const tFire = T.find(87, "fire");
  const tTip = tFire + 22;
  const tCr = T.find(87, "liftoff") + 34;
  const tNut = T.find(87, "corroded") - 10;
  const tCrack = T.find(87, "nut");
  const tR2 = T.find(87, "corroded") - 20;
  const l2 = T.s(88) - 50;
  const tSpace = T.find(88, "space");
  const tSpun = T.find(88, "spun");
  const tR3 = tSpun + 10;
  const l3 = T.s(89) - 20;
  const tSep = T.find(89, "stages") - 18;
  const tCol = T.find(89, "collided") + 4;
  const ky = keys(f, k.y!);
  // space darkening: the camera's height sets a little of it; the climb after l2 fades the rest in
  // over 200 frames (and out over 120), so the whole sky never dims in a few frames.
  const tCtl = T.find(88, "control") - 16;
  const climb = E.inOutSine(clamp((f - l2 - 30) / 200)) * (1 - E.inOutSine(clamp((f - tCtl) / 120)));
  const alt = Math.max(Math.min(clamp(-ky / 1500), 0.25), climb * clamp(-ky / 1500 + 0.4));

  // flight one: lift, fire, tip over, crash on the beach
  const up = (g: number) => 300 * E.inCubic(clamp((g - l1) / 100));
  const peak = up(tTip);
  const fall = clamp((f - tTip) / (tCr - tTip));
  const r1 =
    f < tTip
      ? { x: PADX, y: PADY - up(f), rot: 0 }
      : { x: PADX + 360 * Math.pow(fall, 1.1), y: PADY - (1 - fall) * peak - 120 * Math.sin(Math.PI * fall) + 10 * fall, rot: 115 * Math.pow(fall, 1.4) };
  // flight two: rises, reaches space, spins away
  const pin2 = toLayer(k, f, 0, tween(f, l2 + 40, tSpun, 430, 300), KD).y;
  const free2 = PADY - 1800 * E.inCubic(clamp((f - l2) / 150));
  const low2 = toLayer(k, f, 0, 720, KD).y;
  const sp = Math.max(0, f - tSpun);
  const r2 = { x: PADX + 5 * sp + 0.08 * sp * sp, y: clamp(free2, pin2, Math.max(pin2, low2)) + 0.03 * sp * sp, rot: 0.05 * sp * sp + 4 * sp * clamp(sp / 30) };
  // flight three: rises, the stages part and collide
  const pin3 = toLayer(k, f, 0, 330, KD).y;
  const free3 = PADY - 1800 * E.inCubic(clamp((f - l3) / 160));
  const low3 = toLayer(k, f, 0, 760, KD).y;
  const y3 = f < l3 ? PADY : clamp(free3, pin3, Math.max(pin3, low3));
  const gap = 34 * E.outCubic(clamp((f - tSep) / 24)) * (1 - E.inCubic(clamp((f - tCol + 14) / 14)));

  const elon: Act = {
    seed: 701,
    expr: [[0, "curious"], [T.find(86, "Falcon"), "happy"], [l1 + 20, "earnest"], [tFire, "shocked"], [tCr + 20, "sad"], [l2 - 20, "earnest"], [tSpace, "joy"], [tSpun + 10, "shocked"], [T.s(89) - 30, "nervous"], [tCol, "shocked"], [tCol + 50, "sad"]],
    gest: [[0, "hips"], [l1 - 20, "clasp"], [tFire + 4, "sides"], [tCr + 30, "fold"], [l2 - 30, "clasp"], [tSpace, "cheer"], [tSpun + 14, "sides"], [T.s(89) - 40, "clasp"], [tCol + 4, "sides"], [tCol + 60, "fold"]],
    look: [[0, 0.5, -0.3], [l1, 0.6, -0.6], [tCr, 0.7, 0.1], [l2, 0.5, -0.8], [l3, 0.6, -0.8], [tCol + 40, 0.3, 0.4]],
    turn: [[0, 0.35]],
    lean: [[tCol + 50, 6]],
  };
  const eng: Act = {
    seed: 702,
    expr: [[0, "earnest"], [tFire + 6, "shocked"], [tCr + 30, "sad"], [l2, "nervous"], [T.s(89) - 30, "nervous"], [tCol + 6, "shocked"], [tCol + 60, "tired"]],
    gest: [[0, "type"], [l1 - 10, "rest"], [tFire + 8, "explainHi"], [tCr + 40, "fold"], [l2 - 10, "type"], [T.s(89) - 30, "clasp"], [tCol + 8, "explainHi"], [tCol + 70, "sides"]],
    look: [[0, 0.3, 0.6], [l1, 0.6, -0.5], [tCr + 40, -0.7, 0], [l3, 0.6, -0.7]],
    turn: [[0, 0.3], [tCr + 40, -0.3], [l3, 0.3]],
  };
  const rocket = (id: string, r: { x: number; y: number; rot: number }, p: number, scorch: number, extra?: React.ReactNode) => (
    <g transform={`translate(${r.x},${r.y}) rotate(${r.rot})`}>
      <Plume f={f} s={RS * 0.55} p={p} len={1.4} seed={id.length} />
      <Rocket kind="f1" id={id} s={RS} scorch={scorch} />
      {extra}
    </g>
  );
  const pop2 = spr(f, tR2);
  const pop3 = spr(f, tR3);
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="kw" focus={1}>
        <Layer depth={0.06} name="sky">
          <Sky id="kw-sky" mode="day" f={f} sun={[1500, 160]} clouds={6} />
          <rect x={-1400} y={-1600} width={4800} height={3200} fill={C.spaceTop} opacity={0.92 * alt} />
          <Stars f={f} x0={-600} x1={2600} y0={-400} y1={900} n={120} seed={7} o={alt} />
        </Layer>
        <Layer depth={0.3} name="sea">
          <Sea y={600} f={f} x0={-1400} x1={3400} depth={900} />
          {[[-300, 0.7], [400, 0.5], [2300, 0.8]].map(([x, s], i) => (
            <g key={i} transform={`translate(${x},${606}) scale(${s})`}>
              <ellipse cx={0} cy={0} rx={220} ry={20} fill={C.sandstone} />
              <ellipse cx={0} cy={-4} rx={180} ry={12} fill={shade(C.sandstone, 0.12)} />
              {[-60, 40, 110].map((px, j) => (
                <Palm key={j} x={px} y={-6} s={0.32} f={f} seed={i * 3 + j} lean={j % 2 ? 1 : -1} />
              ))}
            </g>
          ))}
          {[0, 1, 2].map((i) => (
            <g key={`b${i}`} opacity={1 - clamp(alt * 3)} transform={`translate(${(200 + i * 420 + f * (0.6 + i * 0.15)) % 3000 - 400},${160 + i * 40})`}>
              <Bird s={0.5} f={f} seed={i} />
            </g>
          ))}
        </Layer>
        <Layer depth={0.45} name="clouds">
          {Array.from({ length: 16 }, (_, i) => {
            const x = -600 + rand(i, 71) * 3600;
            const y = -1500 + rand(i, 72) * 1500;
            const s = 0.7 + rand(i, 73) * 0.8;
            return (
              <g key={i} transform={`translate(${x},${y}) scale(${s})`} opacity={0.85}>
                <ellipse cx={0} cy={0} rx={160} ry={50} fill={C.cloud} />
                <ellipse cx={-60} cy={-30} rx={80} ry={50} fill={C.cloud} />
                <ellipse cx={50} cy={-40} rx={90} ry={60} fill={C.cloud} />
                <ellipse cx={0} cy={20} rx={150} ry={22} fill={C.cloudShade} opacity={0.6} />
              </g>
            );
          })}
        </Layer>
        <Layer depth={KD} name="island">
          {/* the island, its lagoon rim and the launch site */}
          <path d="M-1200,700 Q-600,610 200,628 Q1000,640 1700,622 Q2500,610 3400,660 L3400,1600 L-1200,1600 Z" fill={C.sandstone} />
          <path d="M-1200,700 Q-600,610 200,628 Q1000,640 1700,622 Q2500,610 3400,660" stroke={C.oceanFoam} strokeWidth={10} fill="none" opacity={0.6} />
          <path d="M-1200,760 Q-300,690 900,712 Q2000,730 3400,720 L3400,1600 L-1200,1600 Z" fill={shade(C.sandstone, 0.08)} />
          {Array.from({ length: 40 }, (_, i) => (
            <ellipse key={i} cx={-1100 + rand(i, 81) * 4400} cy={680 + rand(i, 82) * 300} rx={8 + rand(i, 83) * 20} ry={3 + rand(i, 84) * 4} fill={C.sandstoneDark} opacity={0.35} />
          ))}
          {/* fuel tanks and the blockhouse */}
          {[1720, 1840].map((x, i) => (
            <g key={i} transform={`translate(${x},${PADY - 6})`}>
              <rect x={-44} y={-110} width={88} height={110} rx={40} fill={C.rocketWhite} />
              <rect x={-44} y={-110} width={30} height={110} rx={15} fill="#FFF" opacity={0.3} />
              <rect x={-50} y={-6} width={100} height={8} fill={C.steelDark} />
            </g>
          ))}
          <g transform={`translate(${PADX + 110},${PADY - 6})`}>
            <LaunchTower h={420} s={0.62} f={f} w={70} />
          </g>
          <g transform={`translate(${PADX},${PADY})`}>
            <Pad w={320} s={0.62} scorch={clamp((f - l1) / 60)} />
          </g>
          {[-400, 500, 2100, 2500].map((x, i) => (
            <Palm key={i} x={x} y={660 + (i % 2) * 20} s={0.85} f={f} seed={i + 30} lean={i % 2 ? 1 : -1} />
          ))}
          {/* tin-roof huts */}
          {[150, 420].map((x, i) => (
            <g key={`h${i}`} transform={`translate(${x},${700})`}>
              <rect x={-110} y={-120} width={220} height={120} fill={i ? C.wallBlue : C.wallOchre} />
              <path d="M-130,-118 L0,-170 L130,-118 Z" fill={C.steel} />
              {Array.from({ length: 9 }, (_, j) => <rect key={j} x={-126 + j * 28} y={-160 + Math.abs(j - 4) * 9} width={3} height={40} fill={C.steelDark} opacity={0.4} />)}
              <rect x={-30} y={-80} width={60} height={80} fill={C.woodDark} />
              <rect x={50} y={-90} width={46} height={36} fill={C.windowGlow} opacity={0.5} />
            </g>
          ))}
          {/* flight one */}
          {f < tCr && rocket("kw-r1", r1, clamp((f - l1 + 30) / 30) * (1 - 0.5 * clamp((f - tTip - 10) / 20)), clamp((f - l1) / 80) * 0.6, f > tFire - 4 ? (
            <g transform={`translate(${RS * 34},${-RS * 120})`}><Flames f={f} s={0.5 * spr(f, tFire - 4)} seed={2} /></g>
          ) : null)}
          {f >= tCr && f < tCr + 120 && <g transform={`translate(${PADX + 360},${PADY - 20})`}><Fireball t={(f - tCr) / 100} s={0.7} f={f} /></g>}
          {f >= tCr + 20 && f < tR2 + 30 && <g transform={`translate(${PADX + 370},${PADY})`}><Wreck s={0.6} f={f} /></g>}
          <g transform={`translate(${PADX},${PADY})`}>
            <Billow f={f} t={clamp((f - l1 + 6) / 60)} s={0.45} o={1 - clamp((f - l1 - 120) / 60)} />
            <Billow f={f} t={clamp((f - l2 + 6) / 60)} s={0.45} seed={5} o={1 - clamp((f - l2 - 120) / 60)} />
            <Billow f={f} t={clamp((f - l3 + 6) / 60)} s={0.45} seed={8} o={1 - clamp((f - l3 - 120) / 60)} />
          </g>
          {/* flight two */}
          {f > tR2 && f < tSpun + 70 && (
            <g opacity={clamp((f - tR2) / 8)}>
              {f < l2 ? (
                <g transform={`translate(${PADX},${PADY}) scale(${0.85 + 0.15 * pop2})`}>
                  <Rocket kind="f1" id="kw-r2s" s={RS} />
                </g>
              ) : (
                rocket("kw-r2", r2, clamp((f - l2 + 14) / 14) * (1 - clamp((f - tSpun - 40) / 30) * 0.6), clamp((f - l2) / 80) * 0.5)
              )}
            </g>
          )}
          {/* flight three, built from two clipped stages */}
          {f > tR3 && f < tCol + 5 && (
            <g transform={`translate(${PADX},${y3}) scale(${f < l3 ? 0.85 + 0.15 * pop3 : 1})`} opacity={clamp((f - tR3) / 8)}>
              <clipPath id="kw-lo"><rect x={-200} y={-RS * 200} width={400} height={400} /></clipPath>
              <clipPath id="kw-hi"><rect x={-200} y={-600} width={400} height={600 - RS * 200} /></clipPath>
              <g clipPath="url(#kw-lo)">
                <Plume f={f} s={RS * 0.55} p={clamp((f - l3 + 14) / 14) * (f < tSep ? 1 : 0.35)} len={1.4} seed={9} />
                <Rocket kind="f1" id="kw-r3a" s={RS} scorch={clamp((f - l3) / 80) * 0.5} />
              </g>
              <g transform={`translate(0,${-gap})`}>
                <g clipPath="url(#kw-hi)">
                  <Rocket kind="f1" id="kw-r3b" s={RS} />
                </g>
              </g>
            </g>
          )}
          {f >= tCol - 2 && f < tCol + 130 && (
            <g transform={`translate(${PADX},${y3 - RS * 200})`}>
              <Fireball t={(f - tCol + 2) / 110} s={0.75} f={f} seed={6} />
              {Array.from({ length: 6 }, (_, i) => {
                const u = f - tCol;
                return u > 0 ? <rect key={i} x={(i - 2.5) * 30 + (i - 2.5) * u * 1.4} y={u * u * 0.02 + u * (0.4 - rand(i, 5))} width={14} height={8} fill={C.stageDark} transform={`rotate(${u * 6 * (i - 2.5)})`} /> : null;
              })}
            </g>
          )}
        </Layer>
        <Layer depth={1} name="action">
          <rect x={-1400} y={880} width={4800} height={900} fill={shade(C.sandstone, 0.04)} />
          {/* folding table and laptop */}
          <g transform="translate(820,905)">
            <rect x={-120} y={-150} width={240} height={14} rx={4} fill={C.woodLight} />
            {[-100, 100].map((x) => <rect key={x} x={x - 4} y={-136} width={8} height={136} fill={C.steelDark} />)}
            <path d="M-60,-150 L-50,-210 L50,-210 L60,-150 Z" fill={C.teeBlack} />
            <rect x={-44} y={-204} width={88} height={48} fill={C.screenBlue} />
            <path d={`M-38,-170 Q0,${-196 - 6 * Math.sin(f / 20)} 38,-180`} stroke={C.screenGlow} strokeWidth={3} fill="none" />
          </g>
          <Character design={ELON_00S} act={elon} f={f} x={360} y={905} scale={1.15} />
          <Character design={EX.engineer1} act={eng} f={f} x={590} y={905} scale={1.12} />
          {/* sandbags */}
          {Array.from({ length: 9 }, (_, i) => (
            <ellipse key={i} cx={120 + i * 80} cy={950 - (i % 2) * 6} rx={52} ry={26} fill={i % 2 ? C.sandstoneDark : shade(C.sandstoneDark, 0.1)} />
          ))}
          {/* the corroded nut */}
          {f > tNut - 4 && f < T.s(88) - 6 && (
            <g transform={`translate(1250,300) scale(${spr(f, tNut) * (1 - clamp((f - T.s(88) + 22) / 16))})`}>
              <circle r={170} fill={C.shirtWhite} />
              <circle r={170} fill="none" stroke={C.steel} strokeWidth={10} />
              <RustyNut s={1.05} f={f} crack={E.outBack(clamp((f - tCrack) / 16))} />
            </g>
          )}
        </Layer>
        <Layer depth={1.4} name="fg">
          <g transform={`translate(-260,-120) rotate(${3 * Math.sin(f / 50)})`}>
            {Array.from({ length: 6 }, (_, i) => (
              <path key={i} d={`M0,0 Q${200 + i * 30},${40 + i * 40} ${360 + i * 20},${200 + i * 60}`} stroke={i % 2 ? C.palmDark : C.palm} strokeWidth={40 - i * 3} fill="none" strokeLinecap="round" />
            ))}
          </g>
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S39 one last shot (90-93)
const JAR = { x: 880, y: 960 - 236 };
const lastK = (T: T) =>
  moves([
    at(0, 860, 470, 1.12),
    at(T.s(92) - 16, 1060, 520, 1.28, 50),
    at(T.find(93, "money") - 20, JAR.x + 30, JAR.y - 60, 2.0, 60),
    at(T.find(93, "final") - 16, 1180, 470, 1.45, 60),
  ]);
const BOARD = { x: 600, y: 300 };
const ICON_X = [-190, 0, 190];

const LastShot: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = lastK(T);
  const tL = T.find(90, "three");
  const tF = T.find(91, "failures");
  const tFin = T.find(93, "final");
  const hops = ICON_X.map((_, i) => tL - 24 + i * 10);
  const inJar = 4 - hops.filter((h) => f > h).length;
  const spot = clamp((f - tFin + 20) / 30);
  const elon: Act = {
    seed: 711,
    expr: [[0, "tired"], [tF, "sad"], [T.s(92), "earnest"], [T.s(93), "nervous"], [tFin, "earnest"]],
    gest: [[0, "fold"], [T.s(92) - 10, "raise"], [T.find(92, "three") + 10, "present"], [tFin, "fist"]],
    look: [[0, -0.6, -0.4], [tF, -0.7, -0.5], [T.s(92), -0.6, 0.4], [tFin, 0.5, -0.4]],
    turn: [[0, -0.3], [tFin, 0.2]],
  };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="ls" focus={1} dof={[[0, 0], [T.find(93, "money") - 20, 0], [T.find(93, "money") + 30, 1.4], [tFin - 10, 1.4], [tFin + 30, 0]]}>
        <Layer depth={0.85} name="wall">
          <RoomBack id="lsw" f={f} wall={C.steelBlue} night={0.6} panels="slats" lamps={5} lampColor={C.windowWarm}>
            {/* whiteboard with three rocket sketches */}
            <g transform={`translate(${BOARD.x},${BOARD.y})`}>
              <rect x={-330} y={-170} width={660} height={340} rx={8} fill={C.chrome} />
              <rect x={-316} y={-156} width={632} height={312} fill={mixHex(C.shirtWhite, C.nightTop, 0.2)} />
              <rect x={-300} y={160} width={600} height={14} rx={4} fill={C.chromeDark} />
              {ICON_X.map((x, i) => {
                const a = spr(f, hops[i] + 22);
                return (
                  <g key={i} transform={`translate(${x},10) scale(${a})`}>
                    <path d="M0,-100 Q26,-70 26,-20 L26,60 L-26,60 L-26,-20 Q-26,-70 0,-100 Z" fill="none" stroke={C.blueprint} strokeWidth={7} strokeLinejoin="round" />
                    <path d="M-26,30 L-50,70 L-26,60 M26,30 L50,70 L26,60" stroke={C.blueprint} strokeWidth={7} fill="none" strokeLinejoin="round" />
                    <g transform="translate(0,-10)"><CrossOut f={f} at={tF - 6 + i * 6} s={0.9} /></g>
                  </g>
                );
              })}
            </g>
            {/* the fourth rocket in the back of the hangar */}
            <g transform="translate(1620,700)">
              <ellipse cx={0} cy={4} rx={120} ry={14} fill="#000" opacity={0.3} />
              <rect x={-90} y={-20} width={180} height={20} fill={C.steelDark} />
              <g transform="translate(0,-20)"><Rocket kind="f1" id="ls-r4" s={0.95} /></g>
              <rect x={-60} y={-420} width={120} height={420} fill={C.nightTop} opacity={0.6 * (1 - spot)} />
            </g>
            <Beam id="ls-spot" x={1620} y={-100} w0={60} w1={420} h={800} color={C.spot} o={0.3 * spot} />
          </RoomBack>
        </Layer>
        <Layer depth={0.92} name="floor">
          <RoomFloor id="lsf" color={C.slate} dark={C.slateDark} kind="tiles" night={0.5} />
          <LightPool id="ls-pool" x={1620} y={760} rx={300} ry={40} color={C.spot} o={0.35 * spot} />
          {[[180, 830, 0.8, 1], [430, 870, 0.9, 2], [-60, 880, 1, 3]].map(([x, y, s, sd]) => (
            <g key={sd} transform={`translate(${x},${y})`}><Wreck s={s} seed={sd} f={f} /></g>
          ))}
        </Layer>
        <Layer depth={1} name="action">
          <Character design={ELON_00S} act={elon} f={f} x={1260} y={905} scale={1.3} facing={-1} />
          <Table3D x={JAR.x} y={960} w={460} d={130} h={230} color={C.woodDeep} top={C.woodDark}>
            <g transform="translate(0,-34)">
              <Jar s={0.8} n={inJar} />
              <Glow id="ls-coin" x={0} y={-30} r={160} color={C.brassLight} opacity={0.4 * clamp((f - T.find(93, "money")) / 30)} />
            </g>
            <LightPool id="ls-tl" x={0} y={-30} rx={220} ry={30} color={C.windowWarm} o={0.3} />
          </Table3D>
          {/* coins hopping out of the jar to the board */}
          {hops.map((h, i) => {
            const p = clamp((f - h) / 26);
            if (p <= 0 || p >= 1) return null;
            const to = scr(k, f, BOARD.x + ICON_X[i], BOARD.y + 10, 0.85);
            const tgt = toLayer(k, f, to.x, to.y, 1);
            const x = tween(p, 0, 1, JAR.x, tgt.x, E.inOutSine);
            const y = tween(p, 0, 1, JAR.y - 120, tgt.y) - 220 * Math.sin(Math.PI * p);
            return (
              <g key={i} transform={`translate(${x},${y}) scale(${1 - 0.5 * p})`}>
                <Coin r={30} spin={f * 0.3 + i} />
              </g>
            );
          })}
          <Motes f={f} area={[1300, 0, 2000, 700]} n={10} seed={4} opacity={0.4 * spot} />
        </Layer>
        <Layer depth={1.35} name="fg">
          <rect x={-700} y={-400} width={300} height={1800} fill={mixHex(C.steelDark, C.nightTop, 0.4)} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S40 the crash: banks freeze, Tesla dims, home splits (94-96)
const CZ = [960, 3360, 5760];
const MD = 0.85;
const pm = (x: number) => 960 + (x - 960) * MD; // mid-layer point under a camera centre x
const crisisK = (T: T) =>
  moves([
    at(0, CZ[0], 500, 1.1),
    at(T.find(94, "crisis") - 10, CZ[0], 470, 1.0, 50),
    at(T.find(94, "froze") - 8, CZ[0] + 40, 430, 1.25, 40),
    at(T.s(95) - 24, CZ[1], 500, 1.08, 30),
    at(T.find(95, "bankruptcy") - 6, CZ[1] + 60, 480, 1.18, 50),
    at(T.s(96) - 24, CZ[2], 520, 1.06, 30),
    at(T.find(96, "splitting") - 10, CZ[2], 560, 1.18, 50),
  ]);

const Crisis: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = crisisK(T);
  const tC = T.find(94, "crisis");
  const tFr = T.find(94, "froze");
  const tW = T.find(95, "weeks");
  const tDiv = T.find(96, "divorce");
  const tSpl = T.find(96, "splitting");
  const tDy = T.find(96, "dying");
  const frost = clamp((f - tFr + 6) / 50);
  const crash = clamp((f - tC + 50) / 70);
  const split = E.outCubic(clamp((f - tDiv + 4) / 34));
  const dim = clamp((f - tDy + 4) / 30);
  const trader = (seed: number, d: number): Act => ({
    seed,
    expr: [[0, "earnest"], [tC + d, "shocked"], [tFr + d, "nervous"]],
    gest: [[0, "phone"], [tC + d, "explainHi"], [tFr + 20 + d, "fold"]],
    look: [[0, 0, -0.3], [tC, d ? -0.4 : 0.4, -0.6]],
    turn: [[0, d ? -0.4 : 0.4]],
  });
  const worker: Act = {
    seed: 723,
    expr: [[0, "sad"]],
    gest: [[0, "carry"]],
    look: [[0, 0.4, 0.3]],
    turn: [[0, 0.2]],
  };
  const ww = walker(f, T.s(95) - 30, T.e(95) + 60, CZ[1] - 520, CZ[1] - 120, 1.25);
  const elon: Act = {
    seed: 724,
    expr: [[0, "tired"], [tDiv, "sad"], [tSpl, "nervous"], [tDy, "sad"]],
    gest: [[0, "fold"], [tSpl - 10, "sides"], [tDy, "clasp"]],
    look: [[0, 0, 0.4], [tDiv, -0.3, 0], [tSpl + 10, -0.8, 0.3], [tSpl + 40, 0.8, 0.3], [tDy, 0, 0.6]],
    turn: [[0, 0]],
    lean: [[tDy, 6]],
  };
  const coinT = (i: number) => tSpl + i * 5;
  const lamps = 8;
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="cr" focus={1}>
        <Layer depth={0.1} name="sky">
          <SkyMix id="cr-sky" from="dusk" to="storm" t={clamp((f - T.s(96) + 40) / 60) * 0.7} f={f} x0={-1400} x1={3400} clouds={7} />
        </Layer>
        <Layer depth={0.35} name="city">
          <Skyline y={740} seed={41} color={mixHex(C.duskBottom, C.slateDark, 0.55)} lit f={f} x0={-1400} x1={4800} />
        </Layer>
        <Layer depth={MD} name="mid">
          <rect x={-1400} y={760} width={8000} height={900} fill={C.slate} />
          <rect x={-1400} y={752} width={8000} height={14} fill={C.stone} />
          {/* the bank, freezing */}
          <g transform={`translate(${pm(CZ[0])},760)`}>
            <rect x={-420} y={-470} width={840} height={470} fill={C.marble} />
            <path d="M-470,-470 L0,-640 L470,-470 Z" fill={C.marbleShade} />
            <path d="M-400,-490 L0,-610 L400,-490 Z" fill={C.marble} />
            <rect x={-480} y={-490} width={960} height={30} fill={C.marbleShade} />
            {Array.from({ length: 6 }, (_, i) => (
              <g key={i}>
                <rect x={-360 + i * 136} y={-440} width={60} height={400} fill={shade(C.marble, 0.08)} />
                <rect x={-360 + i * 136} y={-440} width={14} height={400} fill={C.marbleShade} opacity={0.6} />
              </g>
            ))}
            {[0, 1, 2].map((i) => <rect key={`s${i}`} x={-440 - i * 20} y={-40 + i * 14} width={880 + i * 40} height={14} fill={shade(C.marble, -0.05 * i)} />)}
            <rect x={-80} y={-260} width={160} height={220} fill={C.stageDark} />
            {/* frost and icicles */}
            <rect x={-480} y={-640} width={960} height={640} fill={C.snowBlue} opacity={0.45 * frost} />
            {Array.from({ length: 24 }, (_, i) => {
              const len = (30 + 60 * rand(i, 91)) * E.outCubic(clamp(frost * 1.6 - rand(i, 92) * 0.6));
              const x = -470 + i * 40;
              return <path key={`ic${i}`} d={`M${x - 10},-460 L${x + 10},-460 L${x},${-460 + len} Z`} fill={C.snowBlue} />;
            })}
            {Array.from({ length: 12 }, (_, i) => (
              <circle key={`fl${i}`} cx={-420 + rand(i, 93) * 840} cy={-600 + rand(i, 94) * 560} r={4 + 3 * Math.sin(f / 8 + i)} fill="#FFF" opacity={0.8 * frost} />
            ))}
          </g>
          <g transform={`translate(${pm(CZ[0]) + 690},300)`}>
            <rect x={-8} y={150} width={16} height={310} fill={C.steelDark} />
            <TradeBoard w={360} h={220} f={f} trend={-1} t={crash} seed={5} />
          </g>
          {/* the car factory going dark */}
          <g transform={`translate(${pm(CZ[1])},760)`}>
            <rect x={-620} y={-360} width={1240} height={360} fill={C.brickWall} />
            {Array.from({ length: 6 }, (_, i) => (
              <path key={i} d={`M${-620 + i * 207},-360 L${-620 + i * 207},-470 L${-413 + i * 207},-360 Z`} fill={C.slateDark} />
            ))}
            {Array.from({ length: lamps }, (_, i) => {
              const off = clamp((f - tW - i * 7) / 10);
              return (
                <g key={i}>
                  <rect x={-570 + i * 145} y={-300} width={100} height={140} rx={6} fill={mixHex(C.windowGlow, C.nightTop, off * 0.85)} />
                  <rect x={-570 + i * 145} y={-232} width={100} height={6} fill={C.brickWallDark} />
                  <rect x={-522 + i * 145} y={-300} width={6} height={140} fill={C.brickWallDark} />
                </g>
              );
            })}
            <rect x={-130} y={-140} width={260} height={140} fill={C.steel} />
            {Array.from({ length: 7 }, (_, i) => <rect key={i} x={-130} y={-140 + i * 20} width={260} height={3} fill={C.steelDark} />)}
            <g transform="translate(420,-120)">
              <CalendarGrid w={170} h={190} crossed={Math.floor(clamp((f - T.s(95) + 20) / 70) * 24)} ring={27} />
            </g>
            <ellipse cx={0} cy={0} rx={800} ry={30} fill={C.nightTop} opacity={0.2 * clamp((f - tW) / 60)} />
          </g>
          {/* the home, splitting */}
          <g transform={`translate(${pm(CZ[2])},760)`}>
            {[-1, 1].map((d) => (
              <g key={d} transform={`translate(${d * 90 * split},${12 * split}) rotate(${d * 3 * split})`}>
                <clipPath id={`cr-h${d}`}><path d={d < 0 ? "M-700,-700 L4,-700 L-20,-460 L16,-300 L-14,-140 L10,0 L-700,0 Z" : "M700,-700 L4,-700 L-20,-460 L16,-300 L-14,-140 L10,0 L700,0 Z"} /></clipPath>
                <g clipPath={`url(#cr-h${d})`}>
                  <rect x={-460} y={-380} width={920} height={380} fill={C.wallCream} />
                  <path d="M-520,-370 L0,-640 L520,-370 Z" fill={C.roofRed} />
                  <path d="M-520,-370 L0,-640 L520,-370 L520,-350 L0,-616 L-520,-350 Z" fill={C.roofRedDark} />
                  {[-300, 300].map((x) => (
                    <g key={x}>
                      <rect x={x - 80} y={-290} width={160} height={150} fill={mixHex(C.windowGlow, C.nightTop, 0.3)} />
                      <rect x={x - 4} y={-290} width={8} height={150} fill={C.wood} />
                      <rect x={x - 80} y={-219} width={160} height={8} fill={C.wood} />
                    </g>
                  ))}
                  <rect x={-90} y={-220} width={180} height={220} fill={C.woodDark} />
                </g>
              </g>
            ))}
            <path d="M4,-630 L-20,-460 L16,-300 L-14,-140 L10,0" stroke={C.nightTop} strokeWidth={6 + 40 * split} fill="none" opacity={0.85 * clamp(split * 4)} />
          </g>
        </Layer>
        <Layer depth={1} name="action">
          <rect x={-1400} y={890} width={8000} height={900} fill={mixHex(C.slate, C.stone, 0.3)} />
          {/* traders at the bank */}
          <Character design={EX.trader1} act={trader(721, 0)} f={f} x={CZ[0] - 360} y={905} scale={1.25} />
          <Character design={EX.trader2} act={trader(722, 8)} f={f} x={CZ[0] + 360} y={905} scale={1.25} facing={-1} />
          {/* credit, frozen solid */}
          <g transform={`translate(${CZ[0]},935)`}>
            {Array.from({ length: 9 }, (_, i) => (
              <g key={i} transform={`translate(${-80 + (i % 3) * 80},${-30 - Math.floor(i / 3) * 34})`}><Coin r={30} spin={frost < 1 ? f * 0.2 + i : i} /></g>
            ))}
            <rect x={-150} y={-180} width={300} height={190} rx={18} fill={C.snowBlue} opacity={0.55 * frost} />
            <rect x={-150} y={-180} width={300} height={190} rx={18} fill="none" stroke="#FFF" strokeWidth={6} opacity={0.7 * frost} />
            <path d="M-120,-150 L-60,-150" stroke="#FFF" strokeWidth={10} opacity={0.6 * frost} strokeLinecap="round" />
          </g>
          {/* the factory: a worker carries a box out; the roadster waits */}
          <g transform={`translate(${CZ[1] + 300},905)`}>
            <EV kind="roadster" s={0.8} color={mixHex(C.evRed, C.nightTop, 0.3 * clamp((f - tW) / 60))} roll={0} f={f} />
          </g>
          <Character design={EX.worker1} act={worker} f={f} x={ww.x} y={905} scale={1.25} walk={ww.walk} facing={ww.facing}
            rightProp={<g transform="translate(-60,-80)"><rect x={0} y={0} width={120} height={90} fill={C.parchmentShade} /><rect x={0} y={0} width={120} height={14} fill={C.parchment} /></g>} />
          {/* home: Elon, the coins split between two dying companies */}
          <Character design={ELON_00S} act={elon} f={f} x={CZ[2]} y={905} scale={1.3} />
          {[-1, 1].map((d) => (
            <g key={d} transform={`translate(${CZ[2] + d * 400},905)`}>
              <rect x={-90} y={-150} width={180} height={150} fill={C.woodDark} />
              <rect x={-90} y={-150} width={180} height={14} fill={C.wood} />
              <g transform="translate(0,-150)" opacity={1 - 0.45 * dim}>
                {d < 0 ? <Rocket kind="f1" id="cr-model" s={0.4} /> : <g transform="translate(0,-4)"><EV kind="roadster" s={0.3} color={C.evRed} f={f} /></g>}
              </g>
              <rect x={-80} y={-330} width={160} height={180} fill={C.nightTop} opacity={0.25 * dim} />
              {dim > 0 && [0, 1, 2].map((i) => {
                const u = ((f - tDy) * 0.7 + i * 30) % 90;
                return <circle key={i} cx={d * 10 + 8 * Math.sin(u / 10)} cy={-200 - u * 1.6} r={10 + u * 0.3} fill={C.cloudShade} opacity={0.4 * (1 - u / 90) * dim} />;
              })}
            </g>
          ))}
          {Array.from({ length: 12 }, (_, i) => {
            const p = clamp((f - coinT(i)) / 30);
            const side = i % 2 ? 1 : -1;
            const settled = p >= 1;
            const x = CZ[2] + side * tween(p, 0, 1, 40, 400 + ((i >> 1) % 3 - 1) * 40, E.inOutSine);
            const y = settled ? 905 - 160 - 10 * ((i >> 1) % 3) : tween(p, 0, 1, 980, 760) - 260 * Math.sin(Math.PI * p);
            return f > coinT(i) - 1 ? (
              <g key={i} transform={`translate(${x},${y})`} opacity={settled ? 1 - clamp((f - coinT(i) - 30) / 14) : 1}>
                <Coin r={22} spin={f * 0.3 + i} />
              </g>
            ) : null;
          })}
          <g transform={`translate(${CZ[2]},1000)`} opacity={1 - clamp((f - tSpl - 70) / 20)}>
            {Array.from({ length: Math.max(0, 12 - Math.floor(clamp((f - tSpl) / 60) * 12)) }, (_, i) => (
              <g key={i} transform={`translate(${-60 + (i % 4) * 40},${-Math.floor(i / 4) * 16})`}><Coin r={22} spin={i} /></g>
            ))}
          </g>
        </Layer>
        <Layer depth={1.35} name="fg">
          <Plant x={960 + (CZ[2] - 960) * 1.35 + 1000} y={1180} s={1.7} f={f} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S41 the fourth flight (97-100)
const SC = { x: 1480, y: 290, w: 520, h: 292 };
const SCW = { x: cw(0.85, SC.x), y: cw(0.85, SC.y, 540) };
const f4K = (T: T) =>
  moves([
    at(0, 760, 420, 1.25),
    at(T.find(97, "Falcon") - 20, 600, 380, 1.35, 50),
    at(T.find(97, "lifted") + 50, 960, 520, 1.05, 40),
    at(T.s(98) - 30, 960, 500, 1.75, 46),
    at(T.s(99) - 20, SCW.x, SCW.y, 1.7, 46),
    at(T.find(99, "reached") - 40, SCW.x, SCW.y, 4.35, 44),
    at(T.s(100) + 4, 960, 540, 1.05, 70),
  ]);

const Flight4: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = f4K(T);
  const tLift = T.find(97, "lifted");
  const tOrb = T.find(99, "orbit");
  const tCh = tOrb + 6;
  const lift = clamp((f - tLift) / 150);
  const ry = -1400 * E.inCubic(lift);
  const glow = clamp((f - tLift + 10) / 20) * (1 - clamp((f - tLift - 120) / 60));
  const prog = clamp((f - tLift) / (tOrb - tLift));
  const ring = E.inOutSine(clamp((f - tOrb + 4) / 40));
  // trajectory on the big screen: quadratic arc
  const A = [260, 960];
  const B = [900, 120];
  const Cp = [1680, 360];
  const bz = (t: number) => [(1 - t) ** 2 * A[0] + 2 * (1 - t) * t * B[0] + t * t * Cp[0], (1 - t) ** 2 * A[1] + 2 * (1 - t) * t * B[1] + t * t * Cp[1]];
  const [dx, dy] = bz(prog);
  const [tx, ty] = bz(Math.min(1, prog + 0.01));
  const ang = (Math.atan2(ty - dy, tx - dx) * 180) / Math.PI + 90;
  const sy = seatY(800, 1.2);
  const person = (seed: number, d: number, lookX: number): Act => ({
    seed,
    expr: [[0, "nervous"], [tLift + d, "earnest"], [T.s(98), "nervous"], [tCh + d, "joy"]],
    gest: [[0, "type"], [tLift - 30 + d, "clasp"], [tCh + d, "cheer"], [tCh + 160 + d, "fist"], [tCh + 220 + d, "cheer"]],
    look: [[0, 0, 0.5], [tLift - 40, -0.7, -0.4], [T.s(99) - 20, lookX, -0.6], [tCh, 0, -0.3]],
    turn: [[0, 0], [tLift - 40, -0.5], [T.s(99) - 20, 0.5], [tCh, 0]],
    hop: [tCh + 70 + d, tCh + 140 + d],
  });
  const elon: Act = {
    seed: 731,
    expr: [[0, "nervous"], [tLift, "earnest"], [T.s(98) - 10, "nervous"], [T.find(98, "finished"), "tired"], [tCh, "joy"]],
    gest: [[0, "clasp"], [tLift - 20, "fist"], [T.s(98) - 10, "clasp"], [tCh, "cheer"], [tCh + 180, "fist"], [tCh + 240, "cheer"]],
    look: [[0, -0.6, -0.4], [T.s(98), 0, 0.2], [T.find(98, "finished"), -0.2, 0.5], [T.s(99) - 20, 0.7, -0.6], [tCh, 0, -0.2]],
    turn: [[0, -0.4], [T.s(98), 0], [T.s(99) - 20, 0.5], [tCh, 0]],
    hop: [tCh + 60, tCh + 130],
  };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="f4" focus={1} dof={[[0, 0], [T.s(98) - 10, 0], [T.s(98) + 30, 1.6], [T.s(99) - 20, 0]]}>
        <Layer depth={0.3} name="view">
          <Sky id="f4-sky" mode="night" f={f} x0={-800} x1={2400} />
          <Stars f={f} x0={-800} x1={2400} y0={-300} y1={360} n={80} seed={3} o={0.8} />
          <Sea y={380} f={f} x0={-800} x1={2400} color={mixHex(C.ocean, C.nightTop, 0.6)} dark={C.nightTop} depth={400} />
          <path d="M100,470 Q500,420 1100,446 L1100,900 L100,900 Z" fill={mixHex(C.sandstone, C.nightTop, 0.55)} />
          <g transform="translate(560,470)">
            {[-160, 160].map((x, i) => (
              <g key={i}>
                <rect x={x - 4} y={-200} width={8} height={200} fill={C.steelDark} />
                <circle cx={x} cy={-200} r={10} fill={C.spot} />
                <Beam id={`f4-fl${i}`} x={x} y={-200} w0={10} w1={140} h={220} color={C.spot} o={0.25} tilt={i ? -14 : 14} />
              </g>
            ))}
            <g transform="translate(60,-4)"><LaunchTower h={380} s={0.5} f={f} w={70} /></g>
            <Pad w={260} s={0.5} scorch={lift} />
            <g transform={`translate(0,${-6 + ry})`}>
              <Plume f={f} s={0.3} p={clamp((f - tLift + 16) / 16)} len={1.6} />
              <Rocket kind="f1" id="f4-r" s={0.45} scorch={lift * 0.4} />
            </g>
            <Billow f={f} t={clamp((f - tLift + 10) / 70)} s={0.4} o={1 - clamp((f - tLift - 200) / 80)} />
            <Glow id="f4-pg" x={0} y={-60 + ry * 0.5} r={300} color={C.plumeOuter} opacity={0.6 * glow} />
          </g>
        </Layer>
        <Layer depth={0.85} name="wall">
          <RoomBack id="f4w" f={f} wall={C.slateBlue} night={0.75} panels="slats" lamps={4} lampColor={C.screenGlow} wins={[{ x: 120, y: 90, w: 860, h: 430, cols: 3, rows: 1 }]} frame={C.teeBlack}>
            {/* status lights and a clock above the screen */}
            {Array.from({ length: 8 }, (_, i) => (
              <circle key={i} cx={1260 + i * 60} cy={100} r={9} fill={i < 3 + Math.floor(prog * 5) ? C.tickerGreen : C.tickerRed} opacity={0.6 + 0.4 * Math.sin(f / 7 + i)} />
            ))}
            {/* the big mission screen */}
            <rect x={SC.x - SC.w / 2 - 16} y={SC.y - SC.h / 2 - 16} width={SC.w + 32} height={SC.h + 32} rx={10} fill={C.teeBlack} />
            <svg x={SC.x - SC.w / 2} y={SC.y - SC.h / 2} width={SC.w} height={SC.h} viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice">
              <rect width={1920} height={1080} fill={C.spaceTop} />
              <Stars f={f} x0={0} x1={1920} y0={0} y1={1080} n={90} seed={11} o={0.9} />
              <g transform="translate(960,2050)"><Globe id="f4-g" r={1500} f={f} spin={f * 0.02} /></g>
              <ellipse cx={960} cy={2050} rx={1640} ry={1640} fill="none" stroke={C.screenGlow} strokeWidth={10} opacity={0.25} />
              {/* orbit ring drawn at orbit */}
              <ellipse cx={960} cy={2050} rx={1650} ry={1650} fill="none" stroke={C.tickerGreen} strokeWidth={14} strokeDasharray={`${ring * 10400} 10400`} opacity={0.9} />
              <path d={`M${A[0]},${A[1]} Q${B[0]},${B[1]} ${Cp[0]},${Cp[1]}`} stroke={C.screenGlow} strokeWidth={6} fill="none" strokeDasharray="18 20" opacity={0.4} />
              <path d={`M${A[0]},${A[1]} Q${B[0]},${B[1]} ${Cp[0]},${Cp[1]}`} stroke={C.screenGlow} strokeWidth={10} fill="none" pathLength={1} strokeDasharray={`${prog} 1`} />
              {prog > 0 && (
                <g transform={`translate(${dx},${dy}) rotate(${ang})`}>
                  <Plume f={f} s={0.3} p={1 - ring} len={1.2} seed={4} />
                  <Rocket kind="f1" id="f4-up" s={0.42} />
                </g>
              )}
              <Glow id="f4-og" x={dx} y={dy} r={240} color={C.tickerGreen} opacity={0.5 * ring} />
            </svg>
            <rect x={SC.x - SC.w / 2} y={SC.y - SC.h / 2} width={SC.w} height={SC.h} fill="#FFF" opacity={0.04} />
            <Glow id="f4-scg" x={SC.x} y={SC.y} r={420} color={C.screenGlow} opacity={0.18} />
          </RoomBack>
          <Glow id="f4-wg" x={550} y={300} r={700} color={C.plumeOuter} opacity={0.35 * glow} />
        </Layer>
        <Layer depth={0.92} name="floor">
          <RoomFloor id="f4f" color={C.slateBlue} dark={C.slateDark} kind="carpet" night={0.7} />
        </Layer>
        <Layer depth={1} name="console">
          <Character design={EX.engineer1} act={person(732, 6, 0.6)} f={f} x={470} y={sy} scale={1.2} legs={false} />
          <Character design={ELON_00S} act={elon} f={f} x={960} y={sy} scale={1.2} legs={false} />
          <Character design={EX.engineer2} act={person(733, 12, 0.5)} f={f} x={1450} y={sy} scale={1.2} legs={false} />
          <Table3D x={960} y={960} w={1700} d={150} h={250} color={C.teeBlack} top={C.steelDark}>
            {[-640, -320, 320, 640].map((x, i) => (
              <Monitor key={i} x={x} y={-40} w={200} h={120} s={0.85} id={`f4m${i}`} screen={mixHex(C.screenBlue, C.nightTop, 0.2)} />
            ))}
            <LightPool id="f4-lp" x={0} y={-30} rx={800} ry={40} color={C.screenGlow} o={0.25} />
          </Table3D>
          <Confetti f={f} t0={tCh + 70} x0={0} x1={1920} y0={-200} y1={1000} n={90} seed={12} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S42 the contract (101-102)
const WIN = { x: 1150, y: 80, w: 760, h: 470 };
const nasaK = (T: T) =>
  moves([
    at(0, 960, 470, 1.15),
    at(T.find(101, "awarded") - 30, 720, 500, 1.35, 50),
    at(T.find(101, "contract") - 20, 820, 520, 1.25, 50),
    at(T.find(101, "twelve") - 30, cw(0.85, WIN.x + WIN.w / 2), cw(0.85, WIN.y + WIN.h / 2, 540), 2.7, 70),
    at(T.s(102) - 20, 760, 520, 1.3, 50),
  ]);

const Nasa: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = nasaK(T);
  const tA = T.find(101, "awarded");
  const tM = T.find(101, "$1.6");
  const tCt = T.find(101, "contract");
  const tTw = T.find(101, "twelve");
  const tSv = T.find(102, "saved");
  const stack = clamp((f - tM + 10) / 60);
  const elon: Act = {
    seed: 741,
    expr: [[0, "nervous"], [tA - 10, "earnest"], [tA + 20, "happy"], [tTw, "curious"], [tSv - 20, "joy"]],
    gest: [[0, "clasp"], [tA - 16, "handshake"], [tA + 110, "rest"], [tCt, "presentL"], [tTw - 10, "fold"], [tSv - 20, "cheer"]],
    look: [[0, 0.6, 0], [tM, 0.5, 0.5], [tTw - 20, 0.8, -0.4], [tSv - 20, 0, -0.2]],
    turn: [[0, 0.4], [tSv - 20, 0.1]],
    hop: [tSv - 4],
  };
  const off: Act = {
    seed: 742,
    expr: [[0, "earnest"], [tA, "happy"], [tSv - 10, "joy"]],
    gest: [[0, "hold"], [tA - 16, "handshake"], [tA + 110, "present"], [tCt + 40, "rest"], [tSv - 10, "clasp"]],
    look: [[0, -0.6, 0], [tM, -0.4, 0.5], [tTw - 20, 0.6, -0.4], [tSv - 10, -0.5, 0]],
    turn: [[0, -0.4]],
  };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="na" focus={1}>
        <Layer depth={0.25} name="view">
          <Sky id="na-sky" mode="dusk" f={f} sun={[700, 620]} x0={-800} x1={2800} clouds={4} />
          <Stars f={f} x0={900} x1={2000} y0={60} y1={360} n={40} seed={6} o={0.6} />
          {/* the station overhead, with a queue of cargo capsules arriving */}
          <g transform="translate(1360,300)">
            <Station s={0.34} f={f} />
          </g>
          {Array.from({ length: 12 }, (_, i) => {
            const t0 = tTw - 10 + i * 4;
            const a = spr(f, t0);
            const glide = clamp((f - t0 - 20) / 400);
            const x = 560 + i * 62 + glide * 160;
            const y = 650 - i * 30 - glide * 60;
            return a > 0.01 ? (
              <g key={i} transform={`translate(${x},${y}) scale(${0.24 * a}) rotate(60)`}>
                <Capsule s={1} />
              </g>
            ) : null;
          })}
          <path d="M-800,700 Q300,640 1400,680 Q2200,700 2800,660 L2800,1200 L-800,1200 Z" fill={mixHex(C.hill, C.nightTop, 0.55)} />
          {Array.from({ length: 14 }, (_, i) => (
            <g key={i} transform={`translate(${-400 + i * 230},${690})`}>
              <rect x={-3} y={-70} width={6} height={70} fill={C.nightTop} opacity={0.6} />
              {[-1, 1].map((d) => <path key={d} d={`M0,-50 L${d * 30},-90 M0,-30 L${d * 24},-60`} stroke={C.nightTop} strokeWidth={4} opacity={0.6} />)}
            </g>
          ))}
        </Layer>
        <Layer depth={0.85} name="wall">
          <RoomBack id="naw" f={f} wall={C.wallCream} night={0.2} panels="wainscot" lamps={0} wins={[{ ...WIN, cols: 2, rows: 2 }]}>
            <g transform="translate(330,250)">
              <CalendarGrid w={190} h={210} crossed={22} ring={22} />
            </g>
            <g transform="translate(720,240)">
              <rect x={-130} y={-100} width={260} height={200} rx={6} fill={C.woodDark} />
              <rect x={-116} y={-86} width={232} height={172} fill={C.spaceTop} />
              <g transform="translate(0,30)"><Globe id="na-pic" r={60} f={f} /></g>
              <Stars f={f} x0={-110} x1={110} y0={-80} y1={0} n={14} seed={2} o={0.8} />
            </g>
          </RoomBack>
        </Layer>
        <Layer depth={0.92} name="floor">
          <RoomFloor id="naf" color={C.suitNavy} dark={C.suitNavyDark} kind="carpet" night={0.2} />
          <LightPool id="na-sun" x={1500} y={820} rx={500} ry={60} color={C.duskBottom} o={0.25} />
        </Layer>
        <Layer depth={1} name="action">
          <Character design={ELON_00S} act={elon} f={f} x={590} y={905} scale={1.28} />
          <Character design={EX.official} act={off} f={f} x={820} y={905} scale={1.28} facing={-1} />
          <Table3D x={720} y={985} w={720} d={120} h={210} color={C.woodDeep} top={C.woodDark}>
            {/* the contract with its gold seal */}
            <g transform={`translate(${tween(spr(f, tCt - 10), 0, 1, 400, -120)},-30) rotate(-8)`} opacity={clamp((f - tCt + 10) / 10)}>
              <PaperSheet w={150} h={110} rot={0} band={C.blueprint} />
              <circle cx={40} cy={30} r={20} fill={C.domeGold} />
              <circle cx={40} cy={30} r={12} fill={C.brassLight} />
            </g>
            {/* the money growing */}
            <g transform="translate(262,-30)">
              {Array.from({ length: Math.floor(stack * 14) }, (_, i) => (
                <g key={i} transform={`translate(${(i % 2) * 8 - 4},${-i * 18})`}><Cash w={120} h={56} n={1} /></g>
              ))}
            </g>
          </Table3D>
        </Layer>
        <Layer depth={1.4} name="fg">
          <Plant x={-160} y={1220} s={1.9} f={f} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S43 Christmas Eve, again (103-106)
const xmasK = (T: T) =>
  moves([
    at(0, 1450, 440, 1.3),
    at(T.find(103, "Tesla") - 10, 1250, 520, 1.15, 50),
    at(T.s(104) - 10, 900, 540, 1.3, 50),
    at(T.find(104, "lifeline") - 20, 980, 560, 1.55, 50),
    at(T.s(105) - 10, 1000, 520, 1.25, 50),
    at(T.s(106) - 10, 1100, 520, 1.05, 60),
  ]);

const Xmas: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = xmasK(T);
  const tH = T.find(103, "hours");
  const tP = T.find(103, "payroll");
  const t20 = T.find(104, "$20");
  const tMa = T.find(104, "match");
  const tLf = T.find(104, "lifeline");
  const tCl = T.find(105, "closed");
  const tSv = T.find(106, "survived");
  const spin = tween(f, tH - 10, tP + 120, 0, 1, E.inOutSine);
  const iw = walker(f, T.find(104, "investors") - 60, tMa - 4, 2350, 1290, 1.28);
  const mine = clamp((f - t20 + 10) / 40);
  const theirs = clamp((f - tMa) / 30);
  const merge = E.inOutCubic(clamp((f - tLf + 30) / 30));
  const ring = clamp((f - tLf + 4) / 26);
  const bow = spr(f, tCl);
  const fill = clamp((f - tSv + 10) / 30);
  const snow = clamp((f - tCl) / 60);
  const elon: Act = {
    seed: 751,
    expr: [[0, "tired"], [tP, "nervous"], [T.s(104), "earnest"], [tMa, "happy"], [tCl, "joy"], [tSv, "proud"]],
    gest: [[0, "think"], [tP - 10, "clasp"], [T.find(104, "scraped") - 10, "carry"], [t20 + 30, "present"], [tCl - 16, "handshake"], [tCl + 80, "cheer"], [tSv + 40, "hips"]],
    look: [[0, 0.7, -0.4], [tP, 0.4, 0.5], [t20, 0.4, 0.4], [tMa - 20, 0.8, 0], [tSv, 0, 0]],
    turn: [[0, 0.4], [tSv, 0.1]],
    hop: [tCl + 70],
  };
  const inv: Act = {
    seed: 752,
    expr: [[0, "earnest"], [tMa, "happy"], [tCl, "joy"]],
    gest: [[0, "carry"], [tMa, "present"], [tCl - 16, "handshake"], [tCl + 80, "clasp"]],
    look: [[0, -0.8, 0], [tMa, -0.6, 0.5]],
    turn: [[0, -0.4]],
  };
  const wk = (seed: number, d: number): Act => ({
    seed,
    expr: [[0, "nervous"], [tP + d, "sad"], [tSv + d, "joy"]],
    gest: [[0, "clasp"], [tP + d, "fold"], [tSv + d, "cheer"]],
    look: [[0, -0.7, 0.3], [tSv, -0.5, -0.2]],
    turn: [[0, -0.4]],
    hop: [tSv + 20 + d],
  });
  const stackAt = (x: number, n: number, color: string) => (
    <g transform={`translate(${x},0)`}>
      {Array.from({ length: n }, (_, i) => (
        <g key={i} transform={`translate(${(i % 2) * 6 - 3},${-i * 16})`}><Cash w={110} h={52} n={1} /></g>
      ))}
      {n > 0 && <rect x={-56} y={-n * 16 - 8} width={112} height={6} fill={color} opacity={0.0} />}
    </g>
  );
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="x2" focus={1}>
        <Layer depth={0.3} name="view">
          <CityView id="x2v" f={f} mode="night" seed={14} />
          {snow > 0 && Array.from({ length: 50 }, (_, i) => (
            <circle key={i} cx={(rand(i, 3) * 2400 + 20 * Math.sin(f / 40 + i)) % 2400 - 200} cy={((rand(i, 4) * 900 + f * (0.8 + rand(i, 5))) % 900) - 100} r={3 + 3 * rand(i, 6)} fill="#FFF" opacity={0.8 * snow} />
          ))}
        </Layer>
        <Layer depth={0.85} name="wall">
          <NightOffice f={f} id="x2w" />
          {/* the racing wall clock */}
          <g transform="translate(1930,170)">
            <circle r={62} fill={C.paper} />
            <circle r={62} fill="none" stroke={C.teeBlack} strokeWidth={8} />
            {Array.from({ length: 12 }, (_, i) => <rect key={i} x={-2} y={-54} width={4} height={10} fill={C.ink} transform={`rotate(${i * 30})`} />)}
            <rect x={-3} y={-34} width={6} height={36} fill={C.ink} transform={`rotate(${spin * 360 * 2 + 300})`} />
            <rect x={-2} y={-48} width={4} height={50} fill={C.tickerRed} transform={`rotate(${spin * 360 * 24})`} />
          </g>
        </Layer>
        <Layer depth={0.92} name="floor">
          <RoomFloor id="x2f" color={C.slateBlue} dark={C.slateDark} kind="carpet" night={0.6} pool={C.windowWarm} poolO={0.12} />
          <g transform="translate(240,760)">
            <XmasTree s={1.05} f={f} />
            <Glow id="x2-tg" x={0} y={-250} r={300} color={C.windowWarm} opacity={0.22} />
          </g>
        </Layer>
        <Layer depth={1} name="action">
          <Character design={ELON_00S} act={elon} f={f} x={720} y={905} scale={1.3} />
          <Character design={EX.investor1} act={inv} f={f} x={iw.x} y={905} scale={1.28} walk={iw.walk} facing={-1}
            rightProp={f < tMa ? <g transform="translate(-50,-30)"><Cash w={100} h={48} n={3} /></g> : undefined} />
          <Character design={EX.worker1} act={wk(753, 0)} f={f} x={1640} y={905} scale={1.25} facing={-1} />
          <Character design={EX.worker2} act={wk(754, 8)} f={f} x={1840} y={905} scale={1.25} facing={-1} />
          <Table3D x={1000} y={985} w={760} d={130} h={220} color={C.woodDeep} top={C.woodDark}>
            {/* pay envelopes: flat, then full */}
            {Array.from({ length: 5 }, (_, i) => (
              <g key={i} transform={`translate(${-300 + i * 46},${-24 - (i % 2) * 6}) rotate(${-6 + i * 3})`}>
                <rect x={-34} y={-22 - 10 * fill} width={68} height={44 + 10 * fill} rx={4} fill={C.parchment} />
                <path d={`M-34,${-22 - 10 * fill} L0,${-2 - 6 * fill} L34,${-22 - 10 * fill}`} stroke={C.parchmentShade} strokeWidth={3} fill="none" />
                {fill > 0 && <rect x={-20} y={-34 - 12 * fill} width={40} height={14 * fill} fill={C.money} />}
              </g>
            ))}
            {/* his stack, their stack, one lifeline */}
            <g transform="translate(60,-24)">
              {stackAt(tween(merge, 0, 1, 0, 70), Math.floor(mine * 8), C.money)}
              {stackAt(tween(merge, 0, 1, 210, 140), Math.floor(theirs * 8), C.money)}
              {ring > 0 && (
                <g transform={`translate(105,${tween(E.outBack(ring), 0, 1, -620, -70)}) scale(1,0.42)`}>
                  <LifeRing s={0.9} />
                </g>
              )}
              {bow > 0.01 && (
                <g transform={`translate(105,-150) scale(${bow})`}>
                  {[-1, 1].map((d) => <path key={d} d={`M0,0 Q${d * 50},-40 ${d * 60},0 Q${d * 50},30 0,0 Z`} fill={C.xmasRed} />)}
                  <circle r={12} fill={shade(C.xmasRed, -0.2)} />
                </g>
              )}
            </g>
            <LightPool id="x2-lp" x={0} y={-30} rx={380} ry={40} color={C.windowWarm} o={0.3} />
          </Table3D>
        </Layer>
        <Layer depth={1.4} name="fg">
          <rect x={2500} y={-400} width={300} height={1800} fill={mixHex(C.woodDeep, C.nightTop, 0.5)} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

export const CH7: EShot[] = [
  { id: "kwaj", first: 86, trans: () => ({ type: "whip", dur: 26, dir: -1 }), render: (f, T) => <Kwaj f={f} T={T} /> },
  { id: "lastshot", first: 90, trans: () => ({ type: "whip", dur: 26, dir: 1 }), render: (f, T) => <LastShot f={f} T={T} /> },
  { id: "crisis", first: 94, trans: () => ({ type: "whip", dur: 26, dir: 1, vertical: true }), render: (f, T) => <Crisis f={f} T={T} /> },
  { id: "flight4", first: 97, trans: () => ({ type: "whip", dur: 26, dir: -1 }), render: (f, T) => <Flight4 f={f} T={T} /> },
  { id: "nasa", first: 101, trans: () => ({ type: "bloom", dur: 36, x: 960, y: 420, color: C.windowGlow }), render: (f, T) => <Nasa f={f} T={T} /> },
  { id: "xmas", first: 103, trans: () => ({ type: "whip", dur: 26, dir: 1 }), render: (f, T) => <Xmas f={f} T={T} /> },
];

export { Haze, Glow };
