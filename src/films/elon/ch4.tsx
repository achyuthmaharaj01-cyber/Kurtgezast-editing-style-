// Chapter 4: X.com and PayPal. The online bank, the rival down the road, the cash fight, the
// merger, the civil war, the honeymoon coup and the payout. Sentences 37-51.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Camera, Layer } from "../../components/camera/Camera";
import { Character } from "../../components/character/Character";
import { Act } from "../../components/character/types";
import { Glow } from "../../components/fx/fx";
import { Cash } from "../../components/props/biz";
import { Hills, Lamppost, Plant, Rain, Sky, SkyMix, Skyline, Street } from "../../sets/kit";
import { C, SPR } from "../../style/tokens";
import { E, clamp, mixHex, rand, shade, spr, tween } from "../../lib/anim";
import { EShot, walker } from "./shot";
import { T, at, moves } from "./tl";
import { Overlay, Tag, headAt } from "../buffett/sets";
import { ELON_90S, ELON_EXEC, EX, LEVCHIN, THIEL } from "./cast";
import { ChairBack, Haze, Jet, LightPool, Monitor, Palm, ScreenArt, Table3D, Papers, Teacup } from "../jensen/world";
import { Briefcase, Cabin, FlipCoin, Phone, ShareStack, Waves, Whiteboard } from "./things";
import { CityView, RoomBack, RoomFloor } from "./sets";
import { seatY } from "./ch1";
import { Stars } from "./space";

/** Envelope with a coin on its flap (money by email). Origin = centre. */
const CoinMail: React.FC<{ s?: number; f: number; seed?: number }> = ({ s = 1, f, seed = 1 }) => (
  <g transform={`scale(${s})`}>
    <rect x={-60} y={-38} width={120} height={76} rx={8} fill={C.label} />
    <path d="M-60,-38 L0,8 L60,-38" stroke={C.paperShade} strokeWidth={5} fill="none" />
    <g transform="translate(0,-4)"><FlipCoin r={20} f={f} seed={seed} /></g>
  </g>
);

/** Little user figure (a pawn with a head). Origin = feet. */
const User: React.FC<{ s?: number; color?: string; phase?: number }> = ({ s = 1, color = C.teal, phase = 0 }) => (
  <g transform={`scale(${s})`}>
    <ellipse rx={18} ry={5} fill="#000" opacity={0.2} />
    <rect x={-6} y={-20} width={5} height={20} fill={shade(color, -0.3)} transform={`rotate(${25 * Math.sin(phase)} -4 -20)`} />
    <rect x={1} y={-20} width={5} height={20} fill={shade(color, -0.3)} transform={`rotate(${-25 * Math.sin(phase)} 4 -20)`} />
    <rect x={-14} y={-54} width={28} height={38} rx={12} fill={color} />
    <circle cy={-68} r={14} fill={C.skinPeach[0]} />
  </g>
);

/** Office building shell drawn over its interior (dollhouse cutaway). */
const Shell: React.FC<{ x0: number; x1: number; y0?: number; y1?: number; color: string; roof?: string }> = ({ x0, x1, y0 = 40, y1 = 1000, color, roof = C.slateDark }) => (
  <g>
    <path d={`M${x0 - 140},${y0 - 200} L${x1 + 140},${y0 - 200} L${x1 + 140},1600 L${x0 - 140},1600 Z M${x0},${y0} L${x0},${y1} L${x1},${y1} L${x1},${y0} Z`} fill={color} fillRule="evenodd" />
    <rect x={x0 - 170} y={y0 - 240} width={x1 - x0 + 340} height={50} rx={10} fill={roof} />
    <rect x={x0 - 8} y={y0 - 8} width={x1 - x0 + 16} height={16} fill={shade(color, -0.2)} />
    <rect x={x0 - 140} y={y1} width={x1 - x0 + 280} height={22} fill={shade(color, -0.25)} />
    {Array.from({ length: 3 }, (_, i) => (
      <rect key={i} x={x0 - 110} y={y0 - 160 + i * 300} width={70} height={110} rx={6} fill={mixHex(C.skyDayBottom, C.steelBlue, 0.4)} />
    ))}
    {Array.from({ length: 3 }, (_, i) => (
      <rect key={`r${i}`} x={x1 + 40} y={y0 - 160 + i * 300} width={70} height={110} rx={6} fill={mixHex(C.skyDayBottom, C.steelBlue, 0.4)} />
    ))}
  </g>
);

/** x in a depth-1.4 layer that sits over world x `wx` when the camera centres it. */
const P14 = (wx: number) => 960 + (wx - 960) * 1.4;

// ───────────────────────────────────────── S20 X.com and the rival down the road (37-38)
const XA = 950; // X.com interior centre
const XB = 3450; // Confinity interior centre
const xcomK = (T: T) =>
  moves([
    at(0, XA, 520, 1.1),
    at(T.find(37, "X.com") - 10, XA + 60, 500, 1.28, 50),
    at(T.find(37, "email") - 10, XA + 120, 500, 1.18, 50),
    at(T.find(38, "road") - 20, 2200, 480, 0.98, 90),
    at(T.find(38, "Confinity") - 30, XB, 520, 1.14, 90),
    at(T.find(38, "PayPal") - 20, XB + 80, 500, 1.26, 50),
  ]);

const XCom: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = xcomK(T);
  const tX = T.find(37, "X.com");
  const tM = T.find(37, "email");
  const tR = T.find(38, "rival");
  const sy = seatY(800, 1.3);
  const elon: Act = {
    seed: 401,
    expr: [[0, "earnest"], [tX, "proud"], [tM, "joy"], [tR, "scheming"]],
    gest: [[0, "type"], [tX - 10, "presentL"], [tM - 10, "explainHi"], [tM + 70, "type"], [tR, "fold"]],
    look: [[0, 0.5, 0.4], [tX - 10, 0, 0], [tM, 0.8, -0.2], [tR, 0.8, 0]],
    turn: [[0, 0.4], [tX - 10, 0], [tR, 0.6]],
    talk: [[tX - 20, tX + 40]],
  };
  const eng: Act = { seed: 402, expr: [[0, "curious"], [tM + 20, "joy"]], gest: [[0, "type"], [tM + 20, "phone"]], look: [[0, -0.5, 0.3]], turn: [[0, -0.4]], hop: [tM + 30] };
  const lev: Act = {
    seed: 403,
    expr: [[0, "earnest"], [T.find(38, "building"), "scheming"]],
    gest: [[0, "phone"], [T.find(38, "building") - 6, "show"]],
    look: [[0, 0.5, 0.3], [T.find(38, "PayPal") - 20, -0.8, 0]],
    turn: [[0, 0.4], [T.find(38, "PayPal") - 20, -0.4]],
  };
  const thiel: Act = { seed: 404, expr: [[0, "neutral"], [T.find(38, "PayPal"), "scheming"]], gest: [[0, "fold"], [T.find(38, "product"), "think"]], look: [[0, -0.5, 0]], turn: [[0, -0.3]] };
  const eng2: Act = { seed: 405, expr: [[0, "happy"]], gest: [[0, "phone"]], look: [[0, 0.5, 0.2]], turn: [[0, 0.3]] };
  const beam = clamp((f - T.find(38, "product")) / 30);
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="xc" focus={1}>
        <Layer depth={0.12} name="sky">
          <Sky id="xc-sky" mode="day" f={f} sun={[1300, 130]} x0={-1400} x1={3600} clouds={8} />
        </Layer>
        <Layer depth={0.35} name="far">
          <Hills y={560} color={mixHex(C.hill, C.sandstone, 0.35)} seed={41} amp={130} x0={-1400} x1={4200} />
          <Skyline y={640} seed={9} color={mixHex(C.mtnFar, C.steelBlue, 0.4)} f={f} x0={-1400} x1={4200} hmin={60} />
          <Haze id="xc-h" y0={440} y1={680} color={C.skyDayBottom} o={0.3} x0={-1400} x1={4200} />
        </Layer>
        <Layer depth={0.7} name="street">
          {/* the road between the two offices, with palms and a parked car */}
          <rect x={-1400} y={700} width={6000} height={500} fill={C.grass} />
          <Street y={720} x0={-1400} x1={4800} />
          {Array.from({ length: 12 }, (_, i) => <Palm key={i} x={-1000 + i * 520} y={720} s={0.95} f={f} seed={i + 20} lean={i % 2 ? 1 : -1} />)}
        </Layer>
        <Layer depth={0.85} name="walls">
          <RoomBack id="xcA" f={f} wall={C.wallBlue} x0={XA - 760} x1={XA + 760} wins={[{ x: XA + 200, y: 120, w: 460, h: 380, cols: 2, rows: 2 }]} panels="slats" lamps={3} lampColor={C.screenGlow}>
            <g transform={`translate(${XA - 420},300)`}><Whiteboard w={420} h={260} kind="bank" draw={clamp((f - 30) / 120)} /></g>
          </RoomBack>
          <RoomBack id="xcB" f={f} wall={C.wallOchre} x0={XB - 760} x1={XB + 760} wins={[{ x: XB - 560, y: 120, w: 460, h: 380, cols: 2, rows: 2 }]} panels="wainscot" lamps={3}>
            <g transform={`translate(${XB + 400},300)`}><Whiteboard w={420} h={260} kind="pay" draw={clamp((f - tR) / 120)} /></g>
          </RoomBack>
        </Layer>
        <Layer depth={0.92} name="floors">
          <RoomFloor id="xcAf" color={C.slateBlue} dark={C.slateDark} kind="carpet" x0={XA - 760} x1={XA + 760} />
          <RoomFloor id="xcBf" color={C.floor} dark={C.floorDark} kind="boards" x0={XB - 760} x1={XB + 760} />
          <ChairBack x={XA - 200} y={820} s={0.95} office seat={C.teeBlack} />
          <ChairBack x={XA + 260} y={820} s={0.95} office seat={C.teeBlack} />
        </Layer>
        <Layer depth={1} name="action">
          {/* X.com */}
          <Character design={ELON_EXEC} act={elon} f={f} x={XA - 200} y={sy} scale={1.3} legs={false} />
          <Character design={EX.engineer2} act={eng} f={f} x={XA + 260} y={sy} scale={1.26} legs={false} facing={-1} />
          <Table3D x={XA + 30} y={950} w={980} d={130} h={230} color={C.woodDeep} top={C.steel}>
            <Monitor x={-330} y={-30} w={200} h={130} s={0.8} id="xc-m1"><ScreenArt kind="grid" f={f} w={180} h={110} /></Monitor>
            <Monitor x={330} y={-30} w={200} h={130} s={0.8} id="xc-m2"><ScreenArt kind="code" f={f} w={180} h={110} /></Monitor>
            <g transform="translate(0,-40)"><Teacup s={0.7} /></g>
          </Table3D>
          {/* money by email: envelopes with coins hopping from screen to screen */}
          {Array.from({ length: 5 }, (_, i) => {
            const p = clamp((f - tM - i * 16) / 40);
            if (p <= 0 || p >= 1) return null;
            return (
              <g key={i} transform={`translate(${tween(p, 0, 1, XA - 280, XA + 300)},${640 - Math.sin(p * Math.PI) * 220})`}>
                <CoinMail s={0.6} f={f} seed={i} />
              </g>
            );
          })}
          {/* Confinity */}
          <Character design={THIEL} act={thiel} f={f} x={XB - 320} y={905} scale={1.28} />
          <Character design={LEVCHIN} act={lev} f={f} x={XB + 20} y={905} scale={1.24} rightProp={<Phone s={0.28} />} />
          <Character design={EX.engineer4} act={eng2} f={f} x={XB + 330} y={905} scale={1.24} facing={-1} />
          <g transform={`translate(${XB + 170},560)`}><Waves f={f} s={0.7} on={beam} /></g>
        </Layer>
        <Layer depth={1.05} name="shells">
          <Shell x0={XA - 760} x1={XA + 760} color={C.steelBlue} />
          <Shell x0={XB - 760} x1={XB + 760} color={C.sandstone} roof={C.redTile} />
        </Layer>
        <Layer depth={1.4} name="fg">
          <Plant x={-420} y={1180} s={2} f={f} />
          <Plant x={P14(2200)} y={1180} s={2} f={f} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S21 burning cash, the merger, the civil war (39-41)
const mergeK = (T: T) =>
  moves([
    at(0, 960, 520, 1.0),
    at(T.find(39, "burning") - 10, 960, 560, 1.12, 50),
    at(T.find(40, "merged") - 20, 960, 500, 0.98, 60),
    at(T.find(40, "CEO") - 20, 960, 600, 1.22, 50),
    at(T.find(41, "civil") - 16, 960, 520, 1.06, 50),
  ]);

const Merge: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = mergeK(T);
  const tB = T.find(39, "burning");
  const tM = T.find(40, "merged");
  const tC = T.find(40, "CEO");
  const tW = T.find(41, "civil");
  const join = clamp((f - tM + 10) / 50);
  const war = clamp((f - tW) / 20);
  const bx = tween(join, 0, 1, 760, 272, E.inOutCubic);
  const ped = spr(f, tC - 20, SPR.bouncy);
  const elon: Act = {
    seed: 411,
    expr: [[0, "proud"], [tW, "angry"]],
    gest: [[0, "cheer"], [tC + 60, "hips"], [tW, "point"]],
    look: [[0, 0, -0.3], [tW, 0.8, 0]],
    turn: [[0, 0], [tW, 0.6]],
    hop: [tC + 4],
    talk: [[tW + 10, T.e(41)]],
  };
  const foe = (seed: number, d: number): Act => ({ seed, expr: [[0, "neutral"], [tW + d, "angry"]], gest: [[0, "fold"], [tW + d, "fist"]], look: [[0, -0.8, 0]], turn: [[0, -0.5]] });
  const users = Array.from({ length: 14 }, (_, i) => i);
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="mg" focus={1}>
        <Layer depth={0.12} name="sky">
          <SkyMix id="mg-sky" from="day" to="storm" t={war} f={f} x0={-1200} x1={3200} sun={[1500, 140]} clouds={7} />
        </Layer>
        <Layer depth={0.35} name="far">
          <Skyline y={620} seed={17} color={mixHex(C.mtnFar, C.steelBlue, 0.35)} f={f} x0={-1200} x1={3200} />
          {/* lightning on the civil war */}
          {war > 0 && Math.sin(f / 7) > 0.6 && <path d="M1200,-200 L1150,40 L1220,60 L1120,320" stroke={C.label} strokeWidth={10} fill="none" opacity={0.8 * war} />}
        </Layer>
        <Layer depth={0.85} name="buildings">
          <rect x={-1200} y={700} width={4400} height={500} fill={C.stone} />
          {[-1, 1].map((sd) => {
            const x = 960 + sd * bx;
            const col = sd < 0 ? C.steelBlue : C.sandstone;
            return (
              <g key={sd} transform={`translate(${x},700) rotate(${sd * war * 2})`}>
                <rect x={-260} y={-520} width={520} height={520} fill={col} />
                <rect x={-290} y={-560} width={580} height={50} rx={10} fill={sd < 0 ? C.slateDark : C.redTile} />
                {Array.from({ length: 9 }, (_, i) => (
                  <rect key={i} x={-200 + (i % 3) * 140} y={-460 + Math.floor(i / 3) * 140} width={100} height={100} rx={8} fill={war > 0.5 && i % 2 ? C.tickerRed : C.windowGlow} opacity={0.7} />
                ))}
                <rect x={-60} y={-160} width={120} height={160} rx={6} fill={C.woodDark} />
              </g>
            );
          })}
          {/* the skybridge that joins them */}
          {join > 0.95 && war < 0.5 && <rect x={680} y={140} width={560} height={50} rx={10} fill={C.chrome} opacity={clamp((join - 0.95) * 20)} />}
          {/* the crack of the civil war */}
          {war > 0 && <path d={`M960,${180} L940,300 L985,420 L930,560 L975,700`} stroke={C.tickerRed} strokeWidth={14 * war} fill="none" strokeLinejoin="round" />}
        </Layer>
        <Layer depth={0.92} name="street">
          {/* the cash fires in front of each */}
          {[-1, 1].map((sd) => {
            const x = 960 + sd * (bx - 330);
            return (
              <g key={sd} transform={`translate(${x},860)`} opacity={1 - join}>
                <rect x={-50} y={-90} width={100} height={90} rx={8} fill={C.steelDark} />
                {[0, 1, 2].map((i) => (
                  <path key={i} d={`M${-30 + i * 30},-90 q${-20 + 10 * Math.sin(f / 5 + i)},-60 ${0},-${110 + 20 * Math.sin(f / 4 + i)} q${20},50 ${10},110 Z`} fill={i === 1 ? C.fireCore : C.fire} />
                ))}
                <Glow id={`mg-f${sd}`} x={0} y={-140} r={200} color={C.fire} opacity={0.4} />
                {Array.from({ length: 4 }, (_, i) => {
                  const p = ((f - tB + i * 20) % 80) / 80;
                  if (f < tB - 60) return null;
                  return (
                    <g key={i} transform={`translate(${sd * (200 - p * 200)},${-60 - Math.sin(p * Math.PI) * 120}) rotate(${p * 200})`} opacity={1 - p}>
                      <Cash w={60} h={28} n={1} />
                    </g>
                  );
                })}
              </g>
            );
          })}
          {/* users running back and forth between the two */}
          {users.map((i) => {
            const sp = 0.004 + rand(i, 3) * 0.004;
            const ph = (f * sp + rand(i, 4)) % 2;
            const p = ph < 1 ? ph : 2 - ph;
            const x = tween(p, 0, 1, 960 - bx, 960 + bx);
            return (
              <g key={i} transform={`translate(${x},${900 + (i % 4) * 30})`} opacity={1 - join}>
                <User s={0.9} color={[C.teal, C.royalRed, C.mustard, C.plum][i % 4]} phase={f / 4 + i} />
                <g transform="translate(0,-110)"><FlipCoin r={14} f={f} seed={i} /></g>
              </g>
            );
          })}
        </Layer>
        <Layer depth={1} name="action">
          {/* the CEO pedestal */}
          {ped > 0.01 && (
            <g transform={`translate(960,${1000 + (1 - ped) * 300})`}>
              <rect x={-150} y={-130} width={300} height={130} rx={10} fill={C.marble} />
              <rect x={-170} y={-150} width={340} height={30} rx={10} fill={C.marbleShade} />
              <Character design={ELON_EXEC} act={elon} f={f} x={0} y={-146} scale={1.2} />
              <Glow id="mg-spot" x={0} y={-380} r={300} color={C.windowGlow} opacity={0.35 * (1 - war)} />
            </g>
          )}
          {war > 0 && (
            <g opacity={war}>
              <Character design={THIEL} act={foe(412, 0)} f={f} x={1460} y={905} scale={1.24} facing={-1} />
              <Character design={LEVCHIN} act={foe(413, 8)} f={f} x={1660} y={905} scale={1.2} facing={-1} />
            </g>
          )}
        </Layer>
        <Layer depth={1.4} name="fg">
          <Lamppost id="mg-lp" x={-300} y={1300} s={1.8} f={f} lit={war > 0.5} />
          <Plant x={2300} y={1180} s={2} f={f} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S22 the clash (42-44)
const clashK = (T: T) =>
  moves([
    at(0, 760, 520, 1.25),
    at(T.find(42, "bank") - 10, 820, 520, 1.15, 40),
    at(T.find(43, "Peter") - 20, 1300, 520, 1.22, 60),
    at(T.find(43, "users") - 10, 1380, 500, 1.32, 50),
    at(T.find(44, "clashed") - 20, 960, 560, 1.04, 50),
  ]);

const Clash: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = clashK(T);
  const tX = T.find(42, "X.com");
  const tP = T.find(43, "Peter");
  const tLv = T.find(43, "Levchin");
  const tU = T.find(43, "loved");
  const tC = T.find(44, "clashed");
  const tug = f > tC - 20;
  const pull = Math.sin((f - tC) / 9) * 30 * clamp((f - tC + 20) / 20);
  const elon: Act = {
    seed: 421,
    expr: [[0, "earnest"], [tX, "proud"], [tP, "scheming"], [tC - 10, "angry"]],
    gest: [[0, "explainHi"], [tX - 10, "point"], [T.find(42, "bank"), "presentL"], [tP, "fold"], [tC - 20, "hold"]],
    look: [[0, -0.6, -0.2], [tP, 0.8, 0]],
    turn: [[0, -0.5], [tP, 0.5]],
    talk: [[0, T.e(42)]],
    lean: tug ? [[tC - 20, 0], [tC, -14]] : [[0, 0]],
  };
  const thiel: Act = {
    seed: 422,
    expr: [[0, "neutral"], [tP, "earnest"], [tU, "happy"], [tC - 10, "angry"]],
    gest: [[0, "fold"], [tU, "presentL"], [tC - 20, "hold"]],
    look: [[0, -0.8, 0], [tP + 10, -0.2, 0]],
    turn: [[0, -0.5]],
    talk: [[tU - 10, T.e(43)]],
    lean: tug ? [[tC - 20, 0], [tC, 14]] : [[0, 0]],
  };
  const lev: Act = {
    seed: 423,
    expr: [[0, "curious"], [tLv, "happy"], [tU, "joy"], [tC - 10, "angry"]],
    gest: [[0, "phone"], [tU - 10, "show"], [tC - 20, "hold"]],
    look: [[0, -0.6, 0.3], [tLv, -0.2, 0]],
    turn: [[0, -0.4]],
    hop: [tU + 4],
    lean: tug ? [[tC - 20, 0], [tC, 14]] : [[0, 0]],
  };
  const icon = (word: string, x: number, i: number) => {
    const p = spr(f, T.find(44, word) - 4, SPR.bouncy);
    if (p < 0.01) return null;
    return (
      <g key={i} transform={`translate(${x},${300 + 10 * Math.sin(f / 20 + i)}) scale(${p})`}>
        <circle r={74} fill={C.label} />
        {i === 0 && (
          <g>
            <rect x={-36} y={-36} width={72} height={72} rx={10} fill={C.pcbDark} />
            {Array.from({ length: 4 }, (_, j) => <rect key={j} x={-50} y={-26 + j * 16} width={100} height={6} fill={C.brass} />)}
            <rect x={-26} y={-26} width={52} height={52} rx={6} fill={C.pcb} />
          </g>
        )}
        {i === 1 && <path d="M-40,-20 L10,-20 L44,10 L10,40 L-40,40 Z" fill={C.tickerRed} />}
        {i === 2 && <path d="M-46,30 L-46,-20 L-20,6 L0,-36 L20,6 L46,-20 L46,30 Z" fill={C.domeGold} />}
      </g>
    );
  };
  const sy = 905;
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="cs" focus={1}>
        <Layer depth={0.3} name="view">
          <CityView id="csv" f={f} mode="day" seed={52} />
        </Layer>
        <Layer depth={0.85} name="wall">
          <RoomBack id="csw" f={f} wall={C.wallCream} wins={[{ x: 1000, y: 60, w: 1400, h: 520, cols: 4, rows: 1 }]} frame={C.chromeDark} panels="glass" lamps={6}>
            <g transform="translate(440,300)"><Whiteboard w={560} h={320} kind="bank" draw={clamp((f - tX + 20) / 80)} /></g>
            {/* the big X he draws on the board */}
            <g transform="translate(440,300)" stroke={C.tickerRed} strokeWidth={18} strokeLinecap="round" fill="none">
              <path d="M-200,-110 L-80,10" strokeDasharray={170} strokeDashoffset={170 * (1 - clamp((f - tX + 6) / 12))} />
              <path d="M-80,-110 L-200,10" strokeDasharray={170} strokeDashoffset={170 * (1 - clamp((f - tX - 4) / 12))} />
            </g>
          </RoomBack>
        </Layer>
        <Layer depth={0.92} name="floor">
          <RoomFloor id="csf" color={C.floor} dark={C.floorDark} kind="boards" />
        </Layer>
        <Layer depth={1} name="action">
          <Character design={ELON_EXEC} act={elon} f={f} x={tug ? 560 - Math.max(0, pull) : 640} y={sy} scale={1.3} />
          <Character design={THIEL} act={thiel} f={f} x={tug ? 1300 - Math.min(0, pull) : 1260} y={sy} scale={1.28} facing={-1} />
          <Character design={LEVCHIN} act={lev} f={f} x={tug ? 1500 - Math.min(0, pull) : 1500} y={sy} scale={1.24} facing={-1} rightProp={!tug ? <Phone s={0.3}><g transform="translate(0,-10)"><path d="M0,30 C-50,-10 -20,-50 0,-20 C20,-50 50,-10 0,30 Z" fill={C.tickerRed} /></g></Phone> : undefined} />
          {/* the rope */}
          {tug && <path d={`M${620 - Math.max(0, pull)},${720} Q960,${760 + 10 * Math.sin(f / 6)} ${1240 - Math.min(0, pull)},720 L${1460},722`} stroke={C.brownCloth} strokeWidth={14} fill="none" strokeLinecap="round" />}
          {tug && <rect x={950 + pull} y={712} width={20} height={40} fill={C.tickerRed} />}
          {/* quick payments: coins zipping between two phones */}
          {f > tU - 10 && !tug &&
            Array.from({ length: 4 }, (_, i) => {
              const p = ((f - tU + i * 15) % 60) / 60;
              return (
                <g key={i} transform={`translate(${1700 + p * 300},${520 - Math.sin(p * Math.PI) * 120})`}>
                  <FlipCoin r={16} f={f} seed={i} />
                </g>
              );
            })}
          {f > tU - 10 && !tug && <g transform="translate(2050,560)"><Phone s={0.5}><path d="M0,30 C-50,-10 -20,-50 0,-20 C20,-50 50,-10 0,30 Z" fill={C.tickerRed} /></Phone></g>}
          {icon("technology", 760, 0)}
          {icon("branding", 960, 1)}
          {icon("control", 1160, 2)}
        </Layer>
        <Layer depth={1.4} name="fg">
          <rect x={-700} y={-400} width={280} height={1800} fill={C.chromeDark} />
          <Plant x={2320} y={1170} s={1.9} f={f} />
        </Layer>
      </Camera>
      <Overlay>
        <Tag f={f} at={tP + 6} hold={tLv - tP + 40} text="Peter Thiel" k={k} {...headAt(1260, sy, 1.28)} dx={-280} dy={-60} r={110} />
        <Tag f={f} at={tLv + 6} hold={T.e(43) - tLv - 30} text="Max Levchin" k={k} {...headAt(1500, sy, 1.24)} dx={290} dy={-40} r={110} />
      </Overlay>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S23 the honeymoon flight (45)
const cabinK = (T: T) =>
  moves([
    at(0, 980, 540, 1.15),
    at(T.find(45, "honeymoon") - 20, 900, 520, 1.3, 60),
    at(T.find(45, "board") - 10, 1120, 440, 1.45, 60),
  ]);

const CabinShot: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = cabinK(T);
  const tB = T.find(45, "board");
  const buzz = f > tB - 10 ? Math.sin(f * 1.4) * 3 * clamp((f - tB + 10) / 10) : 0;
  const elon: Act = {
    seed: 431,
    expr: [[0, "happy"], [T.find(45, "honeymoon"), "joy"], [tB + 10, "curious"]],
    gest: [[0, "rest"], [tB + 10, "phone"]],
    look: [[0, -0.6, 0.2], [tB, 0.4, 0.6]],
    turn: [[0, -0.3], [tB, 0.2]],
  };
  const wife: Act = { seed: 432, expr: [[0, "tired"]], gest: [[0, "clasp"]], look: [[0, 0.4, 0.6]], turn: [[0, 0.3]], lean: [[0, 8]] };
  const sy = 905;
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="cb" focus={1}>
        <Layer depth={0.85} name="cabin">
          <Cabin id="cbc" f={f} sky={C.nightTop} sky2={C.nightMid} night={1} />
        </Layer>
        <Layer depth={1} name="seats">
          {[720, 1000].map((x) => (
            <g key={x}>
              <rect x={x - 120} y={520} width={240} height={380} rx={40} fill={C.steelBlue} />
              <rect x={x - 90} y={500} width={180} height={70} rx={24} fill={C.paper} opacity={0.9} />
              <rect x={x - 120} y={520} width={60} height={380} rx={30} fill="#FFF" opacity={0.06} />
            </g>
          ))}
          <Character design={EX.wife} act={wife} f={f} x={720} y={sy - 30} scale={1.2} legs={false} />
          <Character design={ELON_90S} act={elon} f={f} x={1000} y={sy - 30} scale={1.24} legs={false} />
          <g transform="translate(1180,780)">
            <rect x={-150} y={-12} width={300} height={20} rx={6} fill={C.steel} />
            <g transform={`translate(40,-20) rotate(${buzz})`}>
              <rect x={-30} y={-56} width={60} height={100} rx={10} fill={C.teeBlack} />
              <rect x={-24} y={-48} width={48} height={80} rx={6} fill={C.screenBlue} opacity={0.4 + 0.6 * clamp((f - tB + 10) / 10)} />
            </g>
            <Glow id="cb-ph" x={40} y={-30} r={120} color={C.screenGlow} opacity={0.4 * clamp((f - tB + 10) / 10)} />
          </g>
          {[720, 1000].map((x) => (
            <g key={x}>
              <rect x={x - 140} y={850} width={280} height={110} rx={30} fill={shade(C.steelBlue, -0.12)} />
              <rect x={x - 150} y={800} width={24} height={150} rx={10} fill={C.steelDark} />
            </g>
          ))}
          <rect x={1140} y={800} width={24} height={150} rx={10} fill={C.steelDark} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S24 the coup (46-47)
const coupK = (T: T) =>
  moves([
    at(0, 960, 560, 1.1),
    at(T.find(46, "Peter") - 20, 1500, 520, 1.25, 50),
    at(T.s(47) - 10, 1300, 560, 1.04, 40),
    at(T.find(47, "decision") - 10, 1200, 540, 1.16, 60),
  ]);

const Coup: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = coupK(T);
  const tV = T.find(46, "voted");
  const tP = T.find(46, "Peter");
  const tR = T.find(47, "raced");
  const tw = walker(f, tP - 50, tP + 30, 1240, 1640, 1.28);
  const ew = walker(f, tR - 10, tR + 40, 2500, 2000, 1.3);
  const member = (seed: number, d: number): Act => ({
    seed,
    expr: [[0, "neutral"], [tV - 10 + d, "scheming"], [tR + 20, "neutral"]],
    gest: [[0, "clasp"], [tV + d, "raise"], [tV + 90 + d, "clasp"], [tR + 30, "fold"]],
    look: [[0, 0.4, 0], [tR + 10, 0.8, -0.1]],
    turn: [[0, 0.3], [tR + 10, 0.6]],
  });
  const thiel: Act = {
    seed: 441,
    expr: [[0, "neutral"], [tP, "proud"], [tR + 20, "neutral"]],
    gest: [[0, "clasp"], [tV, "raise"], [tP - 50, "rest"], [tP + 30, "hips"], [tR + 30, "fold"]],
    look: [[0, 0.4, 0], [tR + 10, 0.8, 0]],
    turn: [[0, 0.3], [tP + 30, 0], [tR + 10, 0.6]],
  };
  const elon: Act = {
    seed: 442,
    expr: [[0, "angry"], [T.find(47, "decision") + 20, "sad"]],
    gest: [[0, "fist"], [tR + 30, "point"], [T.find(47, "stood"), "sides"]],
    look: [[0, -0.8, 0]],
    turn: [[0, -0.6]],
    talk: [[tR + 20, T.find(47, "decision")]],
    lean: [[tR + 30, 10], [tR + 60, 0]],
  };
  const sy = seatY(760, 1.25);
  const door = clamp((f - tR + 20) / 10);
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="cu" focus={1}>
        <Layer depth={0.12} name="sky">
          <Sky id="cu-sky" mode="dusk" f={f} sun={[600, 320]} x0={-1400} x1={3600} clouds={5} />
        </Layer>
        <Layer depth={0.3} name="sea">
          <rect x={-1400} y={560} width={4800} height={800} fill={mixHex(C.ocean, C.duskBottom, 0.3)} />
          <Haze id="cu-h" y0={420} y1={660} color={C.duskBottom} o={0.5} />
        </Layer>
        <Layer depth={0.85} name="wall">
          <RoomBack id="cuw" f={f} wall={C.wallCream} night={0.25} wins={[{ x: 520, y: 40, w: 1500, h: 540, cols: 5, rows: 1 }]} frame={C.steelDark} panels="none" lamps={6}>
            {/* the door Elon bursts through */}
            <g transform="translate(2300,700)">
              <rect x={-120} y={-380} width={240} height={380} fill={C.stageDark} />
              <g transform={`scale(${1 - 0.85 * door},1) translate(-120,0)`}>
                <rect x={0} y={-380} width={240} height={380} fill={C.woodDark} />
                <circle cx={210} cy={-190} r={9} fill={C.brass} />
              </g>
            </g>
          </RoomBack>
        </Layer>
        <Layer depth={0.92} name="floor">
          <RoomFloor id="cuf" color={C.rugRed} dark={shade(C.rugRed, -0.3)} kind="carpet" />
          {[620, 860, 1100].map((x) => <ChairBack key={x} x={x} y={800} s={0.95} office seat={C.teeBlack} />)}
          <ChairBack x={1640} y={800} s={1.05} office seat={C.leather} />
        </Layer>
        <Layer depth={1} name="table">
          <Character design={EX.board1} act={member(443, 0)} f={f} x={620} y={sy} scale={1.25} legs={false} />
          <Character design={EX.board2} act={member(444, 9)} f={f} x={860} y={sy} scale={1.25} legs={false} />
          <Character design={EX.board3} act={member(445, 17)} f={f} x={1100} y={sy} scale={1.25} legs={false} facing={-1} />
          <Table3D x={1000} y={910} w={1400} d={150} h={300} color={C.woodDeep} top={C.wood}>
            <g transform="translate(-380,-56)"><Papers s={0.8} rot={-4} /></g>
            <g transform="translate(120,-56)"><Papers s={0.8} rot={-2} /></g>
          </Table3D>
          <Character design={THIEL} act={thiel} f={f} x={tw.x} y={905} scale={1.28} walk={tw.walk} />
          {f > tR - 20 && <Character design={ELON_EXEC} act={elon} f={f} x={ew.x} y={905} scale={1.3} walk={ew.walk} facing={-1} />}
        </Layer>
        <Layer depth={1.4} name="fg">
          <rect x={-700} y={-400} width={300} height={1800} fill={C.steelDark} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S25 the blow and the payout (48-51)
const payK = (T: T) =>
  moves([
    at(0, 900, 520, 1.35),
    at(T.s(49) - 10, 940, 560, 1.45, 50),
    at(T.find(50, "bought") - 30, 1100, 460, 1.0, 150),
    at(T.find(50, "largest") - 20, 1240, 420, 1.1, 50),
    at(T.find(51, "walked") - 10, 1500, 540, 1.04, 160),
  ]);

const Payout: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = payK(T);
  const tK = T.find(49, "kept");
  const tB = T.find(50, "bought");
  const tL = T.find(50, "largest");
  const tW = T.find(51, "walked");
  const dawn = clamp((f - tB + 30) / 300); // slow: a fast sky change reads as a cut
  const w = walker(f, tW, tW + 200, 900, 2100, 1.3);
  const elon: Act = {
    seed: 451,
    expr: [[0, "sad"], [tK, "curious"], [tK + 30, "scheming"], [tB + 20, "shocked"], [tL, "proud"], [tW, "happy"]],
    gest: [[0, "sides"], [tK - 10, "show"], [tB, "rest"], [tL, "cheer"], [tW, "carry"]],
    look: [[0, 0, 0.7], [tK, 0.1, 0.5], [tB + 20, 0.6, -0.7], [tW, 0.8, 0]],
    turn: [[0, 0], [tB + 20, 0.4], [tW, 0.6]],
    hop: [tL + 6],
    lean: [[0, 12], [tK, 4], [tB, 0]],
  };
  const tower = (i: number) => clamp((f - tB - i * 10) / 80) * [0.55, 0.38, 1, 0.3, 0.45][i];
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="po" focus={1}>
        <Layer depth={0.12} name="sky">
          <SkyMix id="po-sky" from="night" to="dusk" t={dawn} f={f} x0={-1400} x1={3600} sun={[1700, 500 - dawn * 260]} clouds={5} />
          <Stars f={f} x0={-1400} x1={3600} y0={-800} y1={500} n={120} o={1 - dawn} />
        </Layer>
        <Layer depth={0.35} name="city">
          <Skyline y={700} seed={29} color={mixHex(C.nightTop, C.steelBlue, 0.3 + dawn * 0.4)} lit={dawn < 0.5} f={f} x0={-1400} x1={3600} />
        </Layer>
        <Layer depth={0.8} name="towers">
          {/* share towers of the biggest holders: his is the tallest, glowing */}
          {[0, 1, 2, 3, 4].map((i) => {
            const h = tower(i) * 560;
            const x = 640 + i * 260;
            if (h < 2) return null;
            return (
              <g key={i} transform={`translate(${x},700)`}>
                <rect x={-90} y={-h} width={180} height={h} rx={8} fill={i === 2 ? C.paper : C.paperShade} />
                {Array.from({ length: Math.floor(h / 24) }, (_, j) => <rect key={j} x={-90} y={-h + j * 24} width={180} height={3} fill={C.moneyDark} opacity={0.25} />)}
                {i === 2 && <Glow id="po-t" x={0} y={-h} r={220} color={C.windowGlow} opacity={0.5 * clamp((f - tL) / 20)} />}
              </g>
            );
          })}
        </Layer>
        <Layer depth={0.92} name="street">
          <Street y={720} x0={-1400} x1={3600} />
          <rect x={-1400} y={780} width={5000} height={600} fill={mixHex(C.stone, C.nightTop, 0.5 - dawn * 0.4)} />
          {Array.from({ length: 12 }, (_, i) => <ellipse key={i} cx={-1000 + i * 420} cy={860 + (i % 3) * 60} rx={120} ry={10} fill={C.screenGlow} opacity={0.2 * (1 - dawn)} />)}
        </Layer>
        <Layer depth={1} name="action">
          <Lamppost id="po-lp" x={620} y={905} s={1.4} f={f} lit={dawn < 0.6} />
          <LightPool id="po-pool" x={660} y={900} rx={300} ry={40} color={C.windowGlow} o={0.35 * (1 - dawn)} />
          <Character design={ELON_EXEC} act={elon} f={f} x={w.x} y={905} scale={1.3} walk={f > tW ? w.walk : undefined} rightProp={f > tK - 20 && f < tW ? <g transform="translate(0,30)"><ShareStack s={0.35} n={4} /></g> : undefined} />
          {/* the wagon of cash he walks away with */}
          {f > tW - 30 && (
            <g transform={`translate(${w.x - 260},905)`} opacity={clamp((f - tW + 30) / 20)}>
              <path d="M60,-60 L200,-150" stroke={C.woodDark} strokeWidth={8} />
              <rect x={-120} y={-80} width={220} height={60} rx={8} fill={C.royalRed} />
              {[-80, 60].map((x) => <circle key={x} cx={x} cy={-12} r={16} fill={C.ink} />)}
              {Array.from({ length: 6 }, (_, i) => (
                <g key={i} transform={`translate(${-80 + (i % 3) * 70},${-96 - Math.floor(i / 3) * 34})`}><Cash w={70} h={32} n={2} /></g>
              ))}
            </g>
          )}
          <Rain f={f} n={90} x0={-300} x1={2300} opacity={0.5 * (1 - dawn)} />
        </Layer>
        <Layer depth={1.4} name="fg">
          <rect x={-700} y={-400} width={300} height={1800} fill={mixHex(C.slateDark, C.nightTop, 0.4)} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

export const CH4: EShot[] = [
  { id: "xcom", first: 37, trans: () => ({ type: "whip", dur: 26, dir: 1 }), render: (f, T) => <XCom f={f} T={T} /> },
  { id: "merge", first: 39, trans: () => ({ type: "whip", dur: 26, dir: -1 }), render: (f, T) => <Merge f={f} T={T} /> },
  { id: "clash", first: 42, trans: () => ({ type: "whip", dur: 26, dir: 1 }), render: (f, T) => <Clash f={f} T={T} /> },
  { id: "cabin", first: 45, trans: () => ({ type: "whip", dur: 26, dir: 1, vertical: true }), render: (f, T) => <CabinShot f={f} T={T} /> },
  { id: "coup", first: 46, trans: () => ({ type: "push", dur: 30, x: 1240, y: 520 }), render: (f, T) => <Coup f={f} T={T} /> },
  { id: "payout", first: 48, trans: () => ({ type: "whip", dur: 26, dir: -1 }), render: (f, T) => <Payout f={f} T={T} /> },
];

export { Briefcase, Haze, Hills, Jet, Plant, Sky };
