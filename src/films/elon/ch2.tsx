// Chapter 2: childhood to Stanford. Pretoria, the daydreaming boy, the books, the bullies,
// Blastar, leaving South Africa, the campus tour. Sentences 6-21.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Camera, Layer } from "../../components/camera/Camera";
import { Character } from "../../components/character/Character";
import { Act } from "../../components/character/types";
import { Glow, Motes } from "../../components/fx/fx";
import { Cash } from "../../components/props/biz";
import { ColumnBuilding, Fence, Hills, House, Plant, Rug, Sky, SkyMix, Tree } from "../../sets/kit";
import { C } from "../../style/tokens";
import { E, clamp, fbm, mixHex, rand, shade, spr, tween } from "../../lib/anim";
import { SPR } from "../../style/tokens";
import { EShot, walker } from "./shot";
import { T, at, moves } from "./tl";
import { Overlay, Tag, Thought, CrossOut, headAt } from "../buffett/sets";
import { ELON_COLLEGE, ELON_KID, ELON_KID_HOME, ELON_TEEN, ELON_WORK, EX, FATHER, MOTHER, VANCE } from "./cast";
import { ChairBack, CRT, Haze, Jet, LightPool, Monitor, Palm, ScreenArt, Snow, Table3D, Teacup, Steam } from "../jensen/world";
import { Rocket, Stars } from "./space";
import { FlashBar, Helmet, HospitalBed, Jacaranda, Magazine, OpenBook, Passport, Petals, PixelGame, RugbyBall, RugbyPosts, Stairs } from "./things";
import { NightSky, RoomBack, RoomFloor } from "./sets";
import { seatY } from "./ch1";

/** x in a layer of depth d that sits under the camera when it centres world x `wx` at depth 1. */
const P = (d: number, wx: number) => 960 + (wx - 960) * d;

/** A pile of books lying flat, growing to n. Origin = bottom centre. */
const BookPile: React.FC<{ n: number; seed?: number; s?: number; w?: number }> = ({ n, seed = 1, s = 1, w = 150 }) => {
  const cols = [C.royalRed, C.teal, C.mustard, C.navyCloth, C.apronGreen, C.plum, C.brick, C.blueprint, C.marsRed];
  const whole = Math.floor(n);
  const part = n - whole;
  const book = (i: number, o: number, dy: number) => {
    const bw = w * (0.8 + 0.25 * rand(i, seed));
    const bh = 22 + 10 * rand(i, seed + 1);
    const x = (rand(i, seed + 2) - 0.5) * 24;
    return (
      <g key={i} transform={`translate(${x},${-i * 30 - bh - dy})`} opacity={o}>
        <rect x={-bw / 2} y={0} width={bw} height={bh} rx={4} fill={cols[(i + seed) % cols.length]} />
        <rect x={-bw / 2 + 6} y={4} width={bw - 18} height={bh - 8} rx={2} fill={C.paper} opacity={0.85} />
        <rect x={-bw / 2} y={0} width={10} height={bh} rx={3} fill={shade(cols[(i + seed) % cols.length], -0.2)} />
      </g>
    );
  };
  return (
    <g transform={`scale(${s})`}>
      <ellipse cx={0} cy={2} rx={w * 0.6} ry={10} fill="#000" opacity={0.2} />
      {Array.from({ length: whole }, (_, i) => book(i, 1, 0))}
      {part > 0 && book(whole, part, (1 - part) * 60)}
    </g>
  );
};

/** A plaster bandage around a child's head at (x, y feet, scale). */
const Bandage: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => {
  const hy = y - 196 * s;
  return (
    <g transform={`translate(${x},${hy - 44 * s}) scale(${s})`}>
      <path d="M-70,-6 Q0,-22 70,-6 L68,14 Q0,-2 -68,14 Z" fill={C.paper} />
      <path d="M-70,-6 Q0,-22 70,-6 L69,0 Q0,-16 -69,0 Z" fill={C.paperShade} opacity={0.6} />
      <rect x={30} y={-10} width={18} height={18} rx={3} fill={C.paperShade} transform="rotate(-8)" />
    </g>
  );
};

// ───────────────────────────────────────── S05 Pretoria (6-7)
const pretK = (T: T) =>
  moves([
    at(0, 980, 60, 1.35),
    at(T.find(6, "Pretoria") - 20, 940, 540, 1.04, 100),
    at(T.find(6, "quiet") - 10, 860, 620, 1.42, 70),
    at(T.find(7, "engineer") - 24, 1420, 600, 1.16, 70),
    at(T.find(7, "Canadian") - 10, 1520, 610, 1.26, 60),
  ]);

const Pretoria: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = pretK(T);
  const tB = T.find(7, "born");
  const w = walker(f, tB - 10, tB + 80, 860, 1290, 1.35);
  const tE = T.find(7, "engineer");
  const tM = T.find(7, "Canadian");
  const kid: Act = {
    seed: 201,
    expr: [[0, "curious"], [T.find(6, "quiet"), "neutral"], [tB + 80, "happy"]],
    gest: [[0, "hold"], [tB - 20, "rest"]],
    look: [[0, 0, 0.7], [T.find(6, "Elon") - 10, 0.2, 0.5], [tB, 0.8, 0], [tB + 90, 0.5, -0.6]],
    turn: [[0, 0.1], [tB, 0.5]],
  };
  const dad: Act = {
    seed: 202,
    expr: [[0, "earnest"], [tE, "proud"]],
    gest: [[0, "hold"], [tE - 6, "show"], [tE + 90, "hold"]],
    look: [[0, -0.6, 0.3], [tE, 0.2, 0], [tE + 60, -0.6, 0.4]],
    turn: [[0, -0.3]],
  };
  const mom: Act = {
    seed: 203,
    expr: [[0, "happy"], [tM, "joy"]],
    gest: [[0, "clasp"], [tM - 6, "wave"], [tM + 70, "presentL"]],
    look: [[0, -0.8, 0.4], [tM, 0.1, 0]],
    turn: [[0, -0.5], [tM, 0]],
  };
  const roll = (
    <g transform="rotate(-70)">
      <rect x={-12} y={-130} width={24} height={150} rx={12} fill={C.blueprint} />
      <rect x={-12} y={-130} width={24} height={20} rx={10} fill={C.blueprintLine} opacity={0.6} />
    </g>
  );
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="pre" focus={1} dof={[[0, 0], [T.find(6, "quiet") - 10, 1.6], [tE - 24, 0.6]]}>
        <Layer depth={0.1} name="sky">
          <Sky id="pre-sky" mode="day" f={f} sun={[1500, 120]} x0={-1600} x1={3600} clouds={7} />
        </Layer>
        <Layer depth={0.3} name="far">
          <Hills y={560} color={mixHex(C.mtnFar, C.sandstone, 0.3)} seed={21} amp={120} x0={-1600} x1={3600} />
          {/* a long sandstone government building on the ridge */}
          <ColumnBuilding x={1560} y={520} w={620} h={120} color={C.sandstone} cols={12} steps={false} />
          {[1230, 1890].map((x) => (
            <g key={x}>
              <rect x={x - 40} y={360} width={80} height={160} fill={C.sandstone} />
              <path d={`M${x - 48},360 L${x},310 L${x + 48},360 Z`} fill={C.redTile} />
            </g>
          ))}
          <Hills y={600} color={mixHex(C.hill, C.jacarandaDark, 0.15)} seed={22} amp={70} x0={-1600} x1={3600} />
          {Array.from({ length: 16 }, (_, i) => (
            <circle key={i} cx={-1200 + i * 300 + rand(i, 4) * 120} cy={596 - rand(i, 5) * 30} r={44 + rand(i, 6) * 30} fill={mixHex(C.jacaranda, C.mtnFar, 0.4)} />
          ))}
          <Haze id="pre-h" y0={380} y1={640} color={C.skyDayBottom} o={0.35} />
        </Layer>
        <Layer depth={0.62} name="houses">
          {[-500, 300, 1500, 2350].map((x, i) => (
            <House key={x} x={x} y={760} w={380 + (i % 2) * 60} h={220} wall={i % 2 ? C.timberWhite : C.cream} roof={C.redTile} door={[C.teal, C.royalRed, C.blueprint, C.apronGreen][i]} f={f} chimney={i % 2 === 0} />
          ))}
          {[-120, 900, 1950].map((x, i) => <Jacaranda key={x} x={x} y={770} s={1.15} f={f} seed={i + 30} />)}
        </Layer>
        <Layer depth={0.85} name="walls">
          {/* whitewashed garden walls with a gate between pillars, and a pavement */}
          <rect x={-1200} y={780} width={4400} height={300} fill={mixHex(C.grass, C.dirt, 0.25)} />
          {[[-1200, 640], [1060, 3200]].map(([a, b]) => (
            <g key={a}>
              <rect x={a} y={700} width={b - a} height={90} fill={C.timberWhite} />
              <rect x={a} y={692} width={b - a} height={14} fill={C.redTile} />
              {Array.from({ length: Math.floor((b - a) / 180) }, (_, i) => <rect key={i} x={a + 90 + i * 180} y={704} width={3} height={86} fill={C.timberWhiteShade} />)}
            </g>
          ))}
          {[640, 1060].map((x) => (
            <g key={x}>
              <rect x={x - 34} y={630} width={68} height={160} fill={C.timberWhite} />
              <rect x={x - 42} y={620} width={84} height={18} fill={C.redTile} />
              <circle cx={x} cy={604} r={18} fill={C.timberWhiteShade} />
            </g>
          ))}
          {/* the open wrought-iron gate */}
          <g transform="translate(674,790)">
            {Array.from({ length: 6 }, (_, i) => <rect key={i} x={i * 22} y={-140} width={6} height={140} fill={C.frameDark} />)}
            <rect x={0} y={-140} width={120} height={8} fill={C.frameDark} />
            <rect x={0} y={-70} width={120} height={6} fill={C.frameDark} />
          </g>
          {Array.from({ length: 10 }, (_, i) => (
            <ellipse key={i} cx={-900 + i * 420} cy={700} rx={110} ry={44} fill={i % 3 ? C.pine : C.pineLight} />
          ))}
        </Layer>
        <Layer depth={0.95} name="path">
          <rect x={-1200} y={860} width={4400} height={400} fill={C.stone} />
          {Array.from({ length: 30 }, (_, i) => <rect key={i} x={-1200 + i * 150} y={860} width={3} height={400} fill={C.stoneDark} opacity={0.4} />)}
          <rect x={-1200} y={856} width={4400} height={10} fill={C.stoneDark} opacity={0.5} />
          {Array.from({ length: 50 }, (_, i) => (
            <ellipse key={i} cx={-1100 + rand(i, 8) * 4200} cy={880 + rand(i, 9) * 160} rx={9} ry={5} fill={C.jacarandaLight} opacity={0.75} />
          ))}
        </Layer>
        <Layer depth={1} name="action">
          <Character design={FATHER} act={dad} f={f} x={1520} y={905} scale={1.25} rightProp={roll} facing={-1} />
          <Character design={MOTHER} act={mom} f={f} x={1740} y={905} scale={1.22} facing={-1} />
          <Character design={ELON_KID} act={kid} f={f} x={w.x} y={910} scale={1.35} walk={f > tB - 10 ? w.walk : undefined} rightProp={f < tB - 20 ? <OpenBook s={0.38} f={f} cover={C.teal} /> : undefined} />
          <Petals f={f} x0={-400} x1={2600} y0={-200} y1={1000} n={46} seed={7} size={8} />
        </Layer>
        <Layer depth={1.4} name="fg">
          <Jacaranda x={-260} y={1300} s={2.6} f={f} seed={41} />
          <Jacaranda x={2760} y={1320} s={2.4} f={f} seed={42} />
          <Petals f={f} x0={-600} x1={2800} y0={-300} y1={1200} n={18} seed={9} size={16} />
        </Layer>
      </Camera>
      <Overlay>
        <Tag f={f} at={T.find(6, "Elon") + 6} hold={T.e(6) - T.find(6, "Elon") + 20} text="Elon Reeve Musk" k={k} {...headAt(860, 910, 1.35, "child")} dx={290} dy={-30} r={100} />
      </Overlay>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S06 the daydreaming boy (8-10)
const dreamK = (T: T) =>
  moves([
    at(0, 1000, 560, 1.12),
    at(T.find(8, "thoughts") - 20, 1060, 430, 1.38, 60),
    at(T.find(8, "doctors") - 10, 880, 560, 1.16, 50),
    at(T.s(9) - 8, 720, 560, 1.32, 26),
    at(T.s(10) - 10, 960, 580, 1.42, 30),
  ]);

const LivingRoom: React.FC<{ f: number; id: string }> = ({ f, id }) => (
  <RoomBack id={id} f={f} wall={C.wallpaper70} wins={[{ x: 1240, y: 140, w: 560, h: 420, cols: 2, rows: 2 }]} frame={C.woodDark} panels="wainscot" lamps={0} lampColor={C.windowWarm}>
    {/* 70s wallpaper: soft rounded diamonds */}
    {Array.from({ length: 9 }, (_, r) =>
      Array.from({ length: 26 }, (_, c) => (
        <circle key={`${r}-${c}`} cx={-860 + c * 150 + (r % 2) * 75} cy={40 + r * 80} r={18} fill={C.wallpaper70Dark} opacity={0.35} />
      )),
    )}
    <g transform="translate(420,280)">
      <rect x={-140} y={-110} width={280} height={220} rx={6} fill={C.woodDark} />
      <rect x={-126} y={-96} width={252} height={192} fill={C.skyDayBottom} />
      <path d="M-126,60 L-40,-10 L20,40 L126,-30 L126,96 L-126,96 Z" fill={C.sandstone} />
      <circle cx={60} cy={-40} r={22} fill={C.mustard} />
    </g>
    <g transform="translate(2200,300)">
      <rect x={-90} y={-90} width={180} height={180} rx={90} fill={C.brassDark} />
      <circle r={74} fill={C.paper} />
      <path d={`M0,0 L0,-52`} stroke={C.ink} strokeWidth={6} strokeLinecap="round" transform={`rotate(${f / 3})`} />
      <path d="M0,0 L34,0" stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
    </g>
  </RoomBack>
);

const Daydream: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = dreamK(T);
  const tD = T.find(8, "doctors");
  const tN = T.s(9);
  const tR = T.s(10);
  const pop = spr(f, T.find(8, "thoughts") - 10, SPR.bouncy);
  const unpop = clamp((f - tR + 6) / 14);
  const kid: Act = {
    seed: 211,
    expr: [[0, "curious"], [T.find(8, "thoughts"), "happy"], [tD + 30, "curious"], [tR, "joy"]],
    gest: [[0, "rest"], [tR - 10, "hold"]],
    look: [[0, 0.3, -0.9], [tD + 40, 0.4, -0.95], [tR, 0.1, 0.5]],
    turn: [[0, 0.2]],
    hop: [tR + 4],
  };
  const doc: Act = {
    seed: 212,
    expr: [[0, "curious"], [tD, "earnest"], [tN, "shocked"], [tN + 20, "happy"]],
    gest: [[0, "clasp"], [tD - 10, "point"], [tN - 6, "shrug"], [tR + 20, "rest"]],
    look: [[0, 0.8, 0.3], [tN, 0.2, -0.2]],
    turn: [[0, 0.5]],
    lean: [[0, 4], [tD, 14], [tN, 0]],
  };
  const mom: Act = {
    seed: 213,
    expr: [[0, "nervous"], [tN, "happy"], [tR, "joy"]],
    gest: [[0, "clasp"], [tN, "chest"], [tR + 10, "present"]],
    look: [[0, -0.8, 0.4], [tN, -0.4, 0]],
    turn: [[0, -0.5]],
  };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="dd" focus={1} dof={[[0, 0], [T.find(8, "thoughts") - 20, 1.6], [tD - 10, 0.4]]}>
        <Layer depth={0.3} name="view">
          <Sky id="dd-sky" mode="day" f={f} sun={[1700, 120]} x0={-900} x1={3200} clouds={4} />
          <Hills y={520} color={C.hill} seed={5} amp={80} x0={-900} x1={3200} />
          {[1140, 1460, 1800].map((x, i) => <Jacaranda key={x} x={x} y={600} s={0.9} f={f} seed={50 + i} />)}
        </Layer>
        <Layer depth={0.85} name="wall">
          <LivingRoom f={f} id="ddw" />
        </Layer>
        <Layer depth={0.92} name="floor">
          <RoomFloor id="ddf" color={C.floor} dark={C.floorDark} kind="boards" pool={C.windowWarm} poolO={0.2} />
          <Rug x={960} y={880} rx={700} ry={90} color={C.mustard} trim={C.brick} />
          {/* low 70s sofa behind the action */}
          <g transform="translate(1700,800)">
            <rect x={-260} y={-170} width={520} height={130} rx={40} fill={C.apronGreen} />
            <rect x={-300} y={-90} width={600} height={90} rx={30} fill={shade(C.apronGreen, -0.12)} />
            <rect x={-300} y={-130} width={70} height={130} rx={30} fill={shade(C.apronGreen, 0.06)} />
            <rect x={230} y={-130} width={70} height={130} rx={30} fill={shade(C.apronGreen, 0.06)} />
          </g>
          <g transform="translate(160,800)">
            <rect x={-70} y={-260} width={140} height={260} rx={10} fill={C.woodDark} />
            <rect x={-56} y={-246} width={112} height={110} rx={6} fill={C.nightTop} />
            <rect x={-56} y={-120} width={112} height={8} fill={C.wood} />
          </g>
        </Layer>
        <Layer depth={1} name="action">
          <Character design={EX.doctor} act={doc} f={f} x={640} y={905} scale={1.3} />
          <Character design={MOTHER} act={mom} f={f} x={1330} y={905} scale={1.26} facing={-1} />
          <Character design={ELON_KID_HOME} act={kid} f={f} x={960} y={910} scale={1.5} rightProp={f > tR - 12 ? <OpenBook s={0.4} f={f} cover={C.royalRed} art="rocket" /> : undefined} />
          {/* the daydream */}
          {pop > 0.01 && unpop < 1 && (
            <g transform={`translate(1220,300) scale(${pop * (1 - unpop)})`}>
              <Thought x={0} y={0} r={150} tail={[-1.1, 1.05]}>
                <circle r={120} fill={C.spaceTop} opacity={0.9} />
                {Array.from({ length: 14 }, (_, i) => <circle key={i} cx={(rand(i, 3) - 0.5) * 200} cy={(rand(i, 4) - 0.5) * 180} r={2 + 2 * rand(i, 5)} fill={C.star} opacity={0.6 + 0.4 * Math.sin(f / 12 + i)} />)}
                <circle cx={60} cy={-50} r={30} fill={C.marsRed} />
                <g transform={`translate(${-30 + 10 * Math.sin(f / 30)},${70 - ((f / 2) % 40)}) rotate(14)`}>
                  <Rocket kind="f1" id="dd-r" s={0.24} />
                </g>
              </Thought>
            </g>
          )}
        </Layer>
        <Layer depth={1.4} name="fg">
          <Plant x={-180} y={1160} s={1.9} f={f} />
          <rect x={2300} y={-400} width={300} height={1800} fill={shade(C.wallpaper70Dark, -0.3)} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S07 the biographer, then the book towers (11)
const BX = 3400; // centre of the boy's room in world x
const vanceK = (T: T) =>
  moves([
    at(0, 900, 560, 1.14),
    at(T.find(11, "Vance") - 10, 960, 470, 1.32, 50),
    at(T.find(11, "Elon") - 12, BX, 560, 1.12, 28),
    at(T.find(11, "tearing") - 10, BX + 40, 520, 1.3, 70),
    at(T.find(11, "encyclopedias") - 10, BX - 60, 560, 1.18, 60),
  ]);

const VanceBooks: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = vanceK(T);
  const tW = T.find(11, "Elon");
  const tT = T.find(11, "tearing");
  const sy = seatY(780, 1.3);
  const vance: Act = {
    seed: 221,
    expr: [[0, "earnest"], [T.find(11, "writes") - 10, "happy"]],
    gest: [[0, "type"], [T.find(11, "Vance") - 6, "explain"], [T.find(11, "writes") + 20, "type"]],
    look: [[0, 0, 0.5], [T.find(11, "Vance") - 10, -0.2, 0], [T.find(11, "writes") + 20, 0, 0.5]],
    turn: [[0, 0.15]],
    talk: [],
  };
  const kid: Act = {
    seed: 222,
    expr: [[0, "curious"], [tT, "happy"], [tT + 120, "curious"]],
    gest: [[0, "hold"]],
    look: [[0, 0.1, 0.6], [tT + 60, 0.2, 0.65]],
    turn: [[0, 0.1]],
  };
  const pileN = (i: number) => clamp((f - tW - 10 - i * 14) / 160) * (6 + (i % 3) * 3);
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="vb" focus={1} dof={[[0, 0], [T.find(11, "Vance") - 10, 1.4], [tW - 12, 0.6]]}>
        <Layer depth={0.3} name="view">
          <Sky id="vb-sky" mode="day" f={f} sun={[600, 160]} x0={-900} x1={2000} clouds={4} />
          <Hills y={520} color={C.hill} seed={9} amp={90} x0={-900} x1={2000} />
          <NightSky id="vb-ns" f={f} />
        </Layer>
        <Layer depth={0.85} name="wall">
          {/* the biographer's study (left) */}
          <RoomBack id="vbA" f={f} wall={C.wallGreen} x0={-900} x1={2150} wins={[{ x: 1240, y: 120, w: 520, h: 420, cols: 2, rows: 2 }]} panels="slats" lamps={4}>
            {[[160, 140], [560, 140]].map(([x, y], j) => (
              <g key={j} transform={`translate(${x},${y})`}>
                <rect x={-170} y={-60} width={340} height={480} rx={6} fill={C.woodDark} />
                {[0, 1, 2, 3].map((r) => (
                  <g key={r}>
                    <rect x={-160} y={-50 + r * 118} width={320} height={10} fill={C.wood} />
                    {Array.from({ length: 11 }, (_, i) => (
                      <rect key={i} x={-150 + i * 27} y={-40 + r * 118 + (i % 4) * 6} width={22} height={98 - (i % 4) * 6} rx={3} fill={[C.royalRed, C.teal, C.mustard, C.navyCloth, C.plum][(i + r + j) % 5]} />
                    ))}
                  </g>
                ))}
              </g>
            ))}
          </RoomBack>
          {/* the boy's room (right), through a doorway: the wall turns a corner */}
          <RoomBack id="vbB" f={f} wall={C.wallBlue} x0={2290} x1={4700} night={0.65} wins={[{ x: 3640, y: 120, w: 440, h: 380, cols: 2, rows: 2 }]} panels="wainscot" lamps={0}>
            <g transform="translate(2800,260)">
              <rect x={-110} y={-150} width={220} height={300} rx={6} fill={C.brassDark} />
              <rect x={-98} y={-138} width={196} height={276} fill={C.spaceTop} />
              <g transform="translate(0,110)"><Rocket kind="f1" id="vb-post" s={0.5} /></g>
            </g>
            <g transform="translate(4350,300)">
              <circle r={120} fill={C.earthBlue} />
              <path d="M-80,-40 Q-30,-70 10,-30 Q40,0 0,40 Q-50,50 -80,-40 Z" fill={C.earthGreen} />
              <rect x={-6} y={120} width={12} height={180} fill={C.brassDark} />
            </g>
          </RoomBack>
          <rect x={2150} y={-500} width={140} height={1500} fill={shade(C.wallGreen, -0.35)} />
        </Layer>
        <Layer depth={0.92} name="floor">
          <RoomFloor id="vbf" color={C.floor} dark={C.floorDark} kind="boards" x0={-900} x1={2200} />
          <RoomFloor id="vbf2" color={C.slateBlue} dark={C.slateDark} kind="carpet" night={0.5} x0={2200} x1={4800} pool={C.windowWarm} poolO={0.25} />
          <ChairBack x={960} y={800} s={1} office seat={C.leather} />
        </Layer>
        <Layer depth={1} name="action">
          <Character design={VANCE} act={vance} f={f} x={960} y={sy} scale={1.3} legs={false} />
          <Table3D x={960} y={940} w={900} d={140} h={240} color={C.woodDeep} top={C.woodDark}>
            {/* laptop, seen from behind its screen edge so the keys face the writer */}
            <g transform="translate(0,-34)">
              <rect x={-120} y={-10} width={240} height={14} rx={5} fill={C.chromeDark} />
              <path d="M-110,-10 L-96,-150 L96,-150 L110,-10 Z" fill={C.chrome} />
              <circle cx={0} cy={-82} r={14} fill={C.chromeDark} opacity={0.5} />
            </g>
            <g transform="translate(-300,-50)"><Teacup s={0.9} /></g>
            <Steam x={-300} y={-90} f={f} s={0.6} />
            <g transform="translate(300,-30)"><BookPile n={4} seed={2} s={0.8} /></g>
          </Table3D>
          {/* the boy's book towers */}
          {[[BX - 540, 0], [BX - 360, 1], [BX + 330, 2], [BX + 520, 3], [BX + 700, 4], [BX - 720, 5]].map(([x, i]) => (
            <g key={i} transform={`translate(${x},${900 - (i % 2) * 20})`}>
              <BookPile n={2 + pileN(i)} seed={i + 5} s={1 + (i % 2) * 0.1} />
            </g>
          ))}
          <Character design={ELON_KID_HOME} act={kid} f={f} x={BX} y={910} scale={1.45} rightProp={<OpenBook s={0.4} f={f} cover={C.blueprint} art={f > T.find(11, "encyclopedias") ? "text" : "planet"} />} />
          {/* books arriving through the air onto the piles */}
          {Array.from({ length: 6 }, (_, i) => {
            const t0 = tT + i * 22;
            const p = clamp((f - t0) / 36);
            if (p <= 0 || p >= 1) return null;
            const tx = [BX - 540, BX + 330, BX + 520, BX - 360, BX + 700, BX - 720][i];
            return (
              <g key={i} transform={`translate(${tween(p, 0, 1, BX + 40, tx)},${tween(p, 0, 1, 600, 600) - Math.sin(p * Math.PI) * 220}) rotate(${p * 360 * (i % 2 ? 1 : -1)})`}>
                <rect x={-60} y={-14} width={120} height={28} rx={4} fill={[C.royalRed, C.teal, C.mustard, C.plum, C.apronGreen, C.blueprint][i]} />
              </g>
            );
          })}
          <Glow id="vb-lamp" x={BX + 200} y={560} r={420} color={C.windowWarm} opacity={0.22} />
        </Layer>
        <Layer depth={1.4} name="fg">
          <rect x={P(1.4, 2220) - 140} y={-500} width={280} height={2000} fill={shade(C.wallGreen, -0.5)} />
          <Plant x={-200} y={1160} s={1.8} f={f} />
        </Layer>
      </Camera>
      <Overlay>
        <Tag f={f} at={T.find(11, "Ashlee") + 4} hold={tW - T.find(11, "Ashlee") - 30} text="Ashlee Vance" k={k} {...headAt(960, sy, 1.3)} dx={300} dy={-20} r={110} />
      </Overlay>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S08 the schoolyard, the stairs, the hospital (12-13)
const HX = 4200; // centre of the hospital room in world x
const schoolK = (T: T) =>
  moves([
    at(0, 760, 520, 1.05),
    at(T.find(12, "sports") - 10, 980, 520, 1.0, 70),
    at(T.find(12, "target") - 20, 1760, 400, 1.22, 70),
    at(T.find(13, "threw") - 6, 1500, 520, 1.1, 40),
    at(T.find(13, "stairs") + 6, HX, 560, 1.15, 30),
    at(T.find(13, "hospital") - 10, HX - 40, 540, 1.32, 70),
  ]);

const School: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = schoolK(T);
  const tG = T.find(12, "target");
  const tB = T.s(13);
  const tTh = T.find(13, "threw");
  const tH = T.find(13, "hospital");
  const bw1 = walker(f, tG - 60, tG + 40, 2700, 1930, 1.2);
  const bw2 = walker(f, tG - 46, tG + 50, 2860, 2100, 1.2);
  const fall = clamp((f - tTh - 4) / 64);
  const kidX = 1720 - fall * 560;
  const kidY = 520 + fall * 330;
  const kid: Act = {
    seed: 231,
    expr: [[0, "curious"], [tG, "nervous"], [tTh, "shocked"]],
    gest: [[0, "hold"], [tTh, "cheer"]],
    look: [[0, 0.1, 0.6], [tG - 10, 0.8, -0.1]],
    turn: [[0, 0.2], [tG - 10, 0.5]],
  };
  const bully = (seed: number, d: number): Act => ({
    seed,
    expr: [[0, "scheming"], [tB + d, "angry"]],
    gest: [[0, "fist"], [tB + d, "hips"], [tTh - 10 + d, "present"], [tTh + 30, "fist"]],
    look: [[0, -0.8, 0.2]],
    turn: [[0, -0.5]],
    lean: [[0, 0], [tTh - 6 + d, 14], [tTh + 20, 4]],
  });
  const patient: Act = {
    seed: 232,
    expr: [[0, "sad"], [tH + 30, "tired"]],
    gest: [[0, "rest"]],
    look: [[0, 0.4, 0.3]],
    turn: [[0, 0.3]],
  };
  const nurse: Act = { seed: 233, expr: [[0, "earnest"]], gest: [[0, "clasp"]], look: [[0, -0.7, 0.3]], turn: [[0, -0.4]] };
  const days = clamp((f - tH + 10) / 240);
  const pbY = 900;
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="sc" focus={1} dof={[[0, 0.4]]}>
        <Layer depth={0.1} name="sky">
          <Sky id="sc-sky" mode="day" f={f} sun={[400, 140]} x0={-1400} x1={2200} clouds={6} />
        </Layer>
        <Layer depth={0.3} name="ward-view">
          {/* sky through the ward window: days pass */}
          <g transform={`translate(${P(0.3, HX) - 960},0)`}>
            <SkyMix id="sc-days" from="day" to="night" t={0.5 - 0.5 * Math.cos(days * Math.PI * 4)} f={f} x0={600} x1={2000} sun={[1300, 300 - days * 200]} clouds={3} />
            <Stars f={f} x0={600} x1={2000} y0={-300} y1={600} n={60} o={0.5 - 0.5 * Math.cos(days * Math.PI * 4)} />
          </g>
        </Layer>
        <Layer depth={0.4} name="field">
          <Hills y={520} color={C.hillShade} seed={31} amp={60} x0={-1400} x1={3200} />
          <rect x={-1400} y={560} width={4600} height={600} fill={C.grass} />
          {Array.from({ length: 12 }, (_, i) => <rect key={i} x={-1400 + i * 400} y={560} width={200} height={600} fill={C.grassLight} opacity={0.35} />)}
          <rect x={-1400} y={640} width={4600} height={5} fill={C.chalkLine} opacity={0.7} />
          <g transform="translate(120,640)"><RugbyPosts s={0.5} /></g>
          {/* a rugby scrum of small kids, chasing the ball */}
          {Array.from({ length: 10 }, (_, i) => {
            const x = 500 + i * 60 + 80 * Math.sin(f / 50 + i);
            const y = 640 + (i % 3) * 18;
            return (
              <g key={i} transform={`translate(${x},${y})`}>
                <rect x={-9} y={-44} width={18} height={30} rx={6} fill={i % 2 ? C.royalRed : C.navyCloth} />
                <rect x={-7} y={-14} width={5} height={14} fill={C.shirtWhite} transform={`rotate(${20 * Math.sin(f / 6 + i)} -4 -14)`} />
                <rect x={2} y={-14} width={5} height={14} fill={C.shirtWhite} transform={`rotate(${-20 * Math.sin(f / 6 + i)} 4 -14)`} />
                <circle cy={-56} r={12} fill={[C.skinPeach[0], C.skinTan[0], C.skinDeep[0]][i % 3]} />
              </g>
            );
          })}
          <g transform={`translate(${780 + 140 * Math.sin(f / 50)},${600 - Math.abs(Math.sin(f / 20)) * 60})`}>
            <RugbyBall s={0.4} rot={f * 3} />
          </g>
          <Haze id="sc-h" y0={420} y1={600} color={C.skyDayBottom} o={0.3} />
        </Layer>
        <Layer depth={0.85} name="school">
          {/* the brick school building behind the stairs */}
          <rect x={1300} y={40} width={1400} height={860} fill={C.brickWall} />
          {Array.from({ length: 34 }, (_, r) => (
            <rect key={r} x={1300} y={50 + r * 25} width={1400} height={2} fill={C.brickWallDark} opacity={0.5} />
          ))}
          <path d="M1260,40 L2000,-140 L2740,40 Z" fill={C.redTile} />
          {[1440, 1760, 2080, 2400].map((x) => (
            <g key={x}>
              <rect x={x - 70} y={110} width={140} height={190} rx={6} fill={C.shirtWhite} />
              <rect x={x - 60} y={120} width={120} height={170} fill={C.skyDayBottom} />
              <rect x={x - 3} y={120} width={6} height={170} fill={C.shirtWhite} />
            </g>
          ))}
          <rect x={1960} y={330} width={220} height={260} rx={8} fill={C.woodDark} />
          <rect x={1976} y={346} width={90} height={244} fill={C.wood} />
          <rect x={2074} y={346} width={90} height={244} fill={C.wood} />
          <rect x={1300} y={585} width={1400} height={14} fill={C.stone} />
          {/* the hospital ward (right of the seam) */}
          <RoomBack id="scH" f={f} wall={C.hospitalMint} x0={3300} x1={5200} wins={[{ x: 4300, y: 120, w: 520, h: 400, cols: 2, rows: 2 }]} panels="none" lamps={3} lampColor={C.screenGlow}>
            <g transform="translate(3700,300)">
              <rect x={-14} y={-200} width={28} height={500} fill={C.steel} />
              <rect x={-60} y={-200} width={120} height={14} rx={6} fill={C.steel} />
              <path d="M-40,-186 q-10,60 0,110 q20,20 30,0 q8,-50 -6,-110 Z" fill={C.screenGlow} opacity={0.6} />
            </g>
          </RoomBack>
        </Layer>
        <Layer depth={0.92} name="ground">
          <rect x={-1400} y={890} width={4500} height={500} fill={C.stone} />
          {Array.from({ length: 30 }, (_, i) => <rect key={i} x={-1400 + i * 150} y={890} width={3} height={500} fill={C.stoneDark} opacity={0.35} />)}
          <RoomFloor id="scHf" color={C.paper} dark={C.paperShade} kind="tiles" x0={3300} x1={5200} y={700} />
        </Layer>
        <Layer depth={1} name="action">
          {/* the outside staircase up to the landing */}
          <g transform="translate(980,905)">
            <Stairs n={8} step={92} rise={48} color={C.stone} />
          </g>
          <rect x={1716} y={521} width={1200} height={400} fill={C.stone} />
          <rect x={1716} y={521} width={1200} height={8} fill="#FFF" opacity={0.25} />
          <Character design={EX.bully1} act={bully(234, 0)} f={f} x={bw1.x} y={526} scale={1.25} walk={bw1.walk} facing={-1} />
          <Character design={EX.bully2} act={bully(235, 10)} f={f} x={bw2.x} y={526} scale={1.2} walk={bw2.walk} facing={-1} />
          <g transform={`rotate(${-75 * E.inCubic(fall)} ${kidX} ${kidY})`} opacity={1 - clamp((f - T.find(13, "stairs") - 22) / 6)}>
            <Character design={ELON_KID} act={kid} f={f} x={kidX} y={kidY + 6} scale={1.2} rightProp={f < tTh ? <OpenBook s={0.4} f={f} cover={C.royalRed} /> : undefined} />
          </g>
          {/* the book flies off */}
          {f > tTh && (
            <g transform={`translate(${1760 - (f - tTh) * 9},${400 + (f - tTh) * 6 + 0.25 * (f - tTh) ** 2 * 0.2}) rotate(${(f - tTh) * 12})`} opacity={1 - clamp((f - tTh - 50) / 10)}>
              <OpenBook s={0.4} cover={C.royalRed} />
            </g>
          )}
          {/* the ward */}
          <g transform={`translate(${HX - 120},${pbY})`}>
            <HospitalBed s={1.1} />
          </g>
          <Character design={ELON_KID_HOME} act={patient} f={f} x={HX - 160} y={pbY - 130} scale={1.15} legs={false} />
          <Bandage x={HX - 160} y={pbY - 130} s={1.15} />
          {/* the blanket over his legs */}
          <path d={`M${HX - 260},${pbY - 200} Q${HX + 40},${pbY - 230} ${HX + 220},${pbY - 190} L${HX + 230},${pbY - 120} L${HX - 260},${pbY - 120} Z`} fill={C.shirtWhite} />
          <path d={`M${HX - 260},${pbY - 200} Q${HX + 40},${pbY - 230} ${HX + 220},${pbY - 190} L${HX + 222},${pbY - 176} Q${HX + 40},${pbY - 214} ${HX - 260},${pbY - 186} Z`} fill={C.hospitalMint} />
          <Character design={EX.nurse} act={nurse} f={f} x={HX + 420} y={905} scale={1.28} facing={-1} />
          <g transform={`translate(${HX + 760},200)`}><FlashBar f={f} s={0.9} /></g>
        </Layer>
        <Layer depth={1.4} name="fg">
          <rect x={P(1.4, 2950) - 160} y={-500} width={320} height={2000} fill={shade(C.brickWallDark, -0.25)} />
          <Plant x={-200} y={1160} s={1.8} f={f} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S09 Blastar (14-16)
const CRT_X = 1120;
const CRT_Y = 760;
const CRT_S = 1.05;
const scrW = (x: number, y: number) => ({ x: CRT_X + x * CRT_S, y: CRT_Y + y * CRT_S });
const blastK = (T: T) => {
  const sc = scrW(0, -175);
  return moves([
    at(0, sc.x, sc.y, 3.0),
    at(T.find(14, "escape") - 30, 960, 520, 1.14, 110),
    at(T.find(15, "Blastar") - 30, sc.x, sc.y, 2.4, 50),
    at(T.s(16) - 10, 960, 540, 1.12, 70),
    at(T.find(16, "paid") - 10, 860, 520, 1.3, 50),
  ]);
};

const Blastar: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = blastK(T);
  const tBl = T.find(15, "Blastar");
  const tMag = T.find(16, "magazine");
  const tPay = T.find(16, "paid");
  const game = clamp((f - tBl + 10) / 20);
  const sy = seatY(820, 1.35) - 70;
  const kid: Act = {
    seed: 241,
    expr: [[0, "curious"], [T.find(15, "taught"), "scheming"], [tBl, "joy"], [tBl + 90, "curious"], [tMag + 10, "shocked"], [tMag + 40, "joy"], [tPay + 10, "proud"]],
    gest: [[0, "type"], [tBl + 4, "cheer"], [tBl + 70, "type"], [tMag + 30, "present"], [tPay + 10, "cheer"]],
    look: [[0, 0.7, 0.2], [tMag, 0.3, 0.6], [tMag + 40, 0, 0], [tPay, 0.2, -0.6]],
    turn: [[0, 0.55], [tMag + 30, 0.1]],
    hop: [tBl + 4, tPay + 12],
  };
  const mag = clamp((f - tMag) / 30);
  const cash = spr(f, tPay + 6, SPR.bouncy);
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="bl" focus={1} dof={[[0, 0], [T.find(14, "escape"), 1.2]]}>
        <Layer depth={0.3} name="view">
          <NightSky id="bl-ns" f={f} />
          <Hills y={620} color={mixHex(C.nightTop, C.pineDark, 0.4)} seed={3} amp={80} x0={-900} x1={3000} />
        </Layer>
        <Layer depth={0.85} name="wall">
          <RoomBack id="blw" f={f} wall={C.wallBlue} night={0.75} wins={[{ x: 300, y: 120, w: 420, h: 380, cols: 2, rows: 2 }]} panels="wainscot" lamps={0}>
            <g transform="translate(1480,250)">
              <rect x={-130} y={-170} width={260} height={340} rx={6} fill={C.brassDark} />
              <rect x={-118} y={-158} width={236} height={316} fill={C.spaceTop} />
              {Array.from({ length: 10 }, (_, i) => <circle key={i} cx={-100 + rand(i, 3) * 200} cy={-140 + rand(i, 4) * 280} r={3} fill={C.star} />)}
              <g transform="translate(0,130) rotate(12)"><Rocket kind="f1" id="bl-post" s={0.55} /></g>
            </g>
            <g transform="translate(2000,240)">
              <rect x={-150} y={-12} width={300} height={14} fill={C.wood} />
              <rect x={-150} y={150} width={300} height={14} fill={C.wood} />
              {Array.from({ length: 10 }, (_, i) => <rect key={i} x={-140 + i * 28} y={-110 + (i % 3) * 8} width={22} height={98 - (i % 3) * 8} rx={3} fill={[C.royalRed, C.teal, C.mustard, C.plum][i % 4]} opacity={0.8} />)}
              {Array.from({ length: 9 }, (_, i) => <rect key={`b${i}`} x={-140 + i * 30} y={52 + (i % 2) * 8} width={24} height={98 - (i % 2) * 8} rx={3} fill={[C.blueprint, C.apronGreen, C.brick][i % 3]} opacity={0.8} />)}
            </g>
          </RoomBack>
        </Layer>
        <Layer depth={0.92} name="floor">
          <RoomFloor id="blf" color={C.slateBlue} dark={C.slateDark} kind="carpet" night={0.6} pool={C.screenGlow} poolO={0.14} />
          <ChairBack x={700} y={830} s={0.8} color={C.woodDark} />
          {/* the bed in the corner */}
          <g transform="translate(-200,820)">
            <rect x={-340} y={-160} width={680} height={150} rx={20} fill={C.navyCloth} />
            <rect x={-340} y={-180} width={680} height={40} rx={20} fill={C.blueprint} />
            <rect x={240} y={-230} width={120} height={70} rx={24} fill={C.paper} />
          </g>
        </Layer>
        <Layer depth={1} name="desk">
          <Character design={ELON_KID_HOME} act={kid} f={f} x={720} y={sy} scale={1.35} legs={false} rightProp={mag > 0.6 ? <g transform="translate(60,20) rotate(-8)"><Magazine s={0.5} /></g> : undefined} />
          <Table3D x={960} y={960} w={900} d={140} h={240} color={C.woodDeep} top={C.wood}>
            <g transform="translate(-160,-40)"><BookPile n={3} seed={7} s={0.7} /></g>
            <g transform="translate(110,-30)">
              <rect x={-120} y={-30} width={240} height={36} rx={6} fill={C.parchment} />
              {Array.from({ length: 10 }, (_, i) => <rect key={i} x={-110 + i * 22} y={-24} width={16} height={10} rx={2} fill={C.parchmentShade} />)}
            </g>
            {/* the magazine drops onto the desk before he picks it up */}
            {f > tMag - 2 && mag <= 0.6 && (
              <g transform={`translate(-280,${-40 - (1 - E.outBack(clamp(mag / 0.4))) * 260})`}>
                <Magazine s={0.42} />
              </g>
            )}
          </Table3D>
          <CRT x={CRT_X} y={CRT_Y} s={CRT_S} id="bl-crt" body={C.parchment} screen={C.nightTop}>
            <g opacity={1 - game}>
              <ScreenArt kind="code" f={f} w={190} h={140} color={C.gpuGreen} />
            </g>
            {game > 0 && (
              <g opacity={game} transform="translate(-95,-70)">
                <PixelGame f={f} w={190} h={140} on={game} />
              </g>
            )}
          </CRT>
          <Glow id="bl-scr" x={CRT_X} y={CRT_Y - 180 * CRT_S} r={340} color={C.screenGlow} opacity={0.3} />
          {/* the payment: notes fanning out */}
          {cash > 0.01 && (
            <g transform={`translate(${640},${340}) scale(${cash})`}>
              {Array.from({ length: 5 }, (_, i) => (
                <g key={i} transform={`rotate(${-30 + i * 15}) translate(0,-40)`}>
                  <Cash w={120} h={56} n={1} />
                </g>
              ))}
            </g>
          )}
        </Layer>
        <Layer depth={1.4} name="fg">
          <rect x={2350} y={-400} width={300} height={1800} fill={mixHex(C.woodDeep, C.nightTop, 0.5)} />
          <Plant x={-240} y={1160} s={1.8} f={f} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S10 leaving South Africa (17-18)
const leaveK = (T: T) =>
  moves([
    at(0, 900, 540, 1.12),
    at(T.find(17, "apartheid") - 20, 860, 430, 1.32, 60),
    at(T.s(18) - 10, 900, 540, 1.1, 60),
    at(T.find(18, "passport") - 20, 920, 500, 1.34, 50),
    at(T.find(18, "left") - 10, 1360, 540, 1.08, 110),
  ]);

const Leave: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = leaveK(T);
  const tMil = T.find(17, "military");
  const tPass = T.find(18, "passport");
  const tLeft = T.find(18, "left");
  const tMom = T.find(18, "mother");
  const w = walker(f, tLeft, tLeft + 150, 900, 1900, 1.3);
  const bub = spr(f, T.find(17, "want") - 6, SPR.bouncy) * (1 - clamp((f - T.s(18) + 10) / 14));
  const jet = clamp((f - tLeft - 20) / 260);
  const teen: Act = {
    seed: 251,
    expr: [[0, "tired"], [T.find(17, "apartheid"), "sad"], [tMil, "angry"], [tMom, "curious"], [tPass + 8, "joy"], [tLeft, "happy"]],
    gest: [[0, "think"], [tMil, "fold"], [tMom + 10, "rest"], [tPass, "raise"], [tLeft, "wave"], [tLeft + 70, "rest"]],
    look: [[0, -0.2, -0.7], [tMom, -0.8, 0], [tPass + 6, 0.1, -0.5], [tLeft, 0.8, 0], [tLeft + 30, -0.8, 0]],
    turn: [[0, 0.2], [tMom, -0.4], [tPass, 0.1], [tLeft, 0.6]],
    hop: [tPass + 10],
  };
  const mom: Act = {
    seed: 252,
    expr: [[0, "nervous"], [tMom, "earnest"], [tPass, "happy"], [tLeft + 30, "sad"], [tLeft + 90, "happy"]],
    gest: [[0, "clasp"], [tMom, "present"], [tPass, "chest"], [tLeft + 20, "wave"]],
    look: [[0, 0.8, 0], [tLeft + 30, 0.8, -0.1]],
    turn: [[0, 0.4]],
  };
  const sy = 905;
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="lv" focus={1} dof={[[0, 0], [T.find(17, "apartheid") - 20, 1.5], [T.s(18) - 10, 0.4]]}>
        <Layer depth={0.25} name="runway">
          <Sky id="lv-sky" mode="dusk" f={f} sun={[1600, 420]} x0={-900} x1={3200} clouds={4} />
          <rect x={-900} y={560} width={4100} height={500} fill={mixHex(C.slate, C.duskBottom, 0.3)} />
          <rect x={-900} y={600} width={4100} height={8} fill={C.chalkLine} opacity={0.5} />
          {Array.from({ length: 20 }, (_, i) => <circle key={i} cx={-900 + i * 220} cy={630} r={5} fill={C.windowGlow} opacity={0.6 + 0.4 * Math.sin(f / 10 + i)} />)}
          <g transform={`translate(${tween(jet, 0, 1, 300, 2600, E.inCubic)},${560 - Math.max(0, jet - 0.4) * 700}) rotate(${-Math.min(14, Math.max(0, jet - 0.35) * 60)})`}>
            <Jet s={0.5} f={f} stripe={C.royalRed} />
          </g>
          <Haze id="lv-h" y0={420} y1={620} color={C.duskBottom} o={0.4} />
        </Layer>
        <Layer depth={0.85} name="wall">
          <RoomBack id="lvw" f={f} wall={C.wallCream} wins={[{ x: 0, y: 60, w: 2600, h: 520, cols: 8, rows: 1 }]} frame={C.steelDark} panels="glass" lamps={7}>
            {/* departures board without words: rows of split flaps */}
            <g transform="translate(-460,240)">
              <rect x={-260} y={-150} width={520} height={300} rx={10} fill={C.teeBlack} />
              {Array.from({ length: 7 }, (_, r) =>
                Array.from({ length: 12 }, (_, c) => (
                  <rect key={`${r}-${c}`} x={-240 + c * 40} y={-130 + r * 38} width={34} height={30} rx={3} fill={c < 2 ? C.mustard : C.teeCharcoal} opacity={0.7 + 0.3 * Math.sin(f / 9 + r * 3 + c)} />
                )),
              )}
            </g>
          </RoomBack>
        </Layer>
        <Layer depth={0.92} name="floor">
          <RoomFloor id="lvf" color={C.marble} dark={C.marbleShade} kind="tiles" pool={C.duskBottom} poolO={0.2} />
          {[300, 560, 1500, 1760].map((x, i) => (
            <g key={x} transform={`translate(${x},790)`}>
              <rect x={-110} y={-90} width={220} height={20} rx={8} fill={C.steelBlue} />
              <rect x={-110} y={-160} width={220} height={74} rx={12} fill={C.steelBlue} />
              <rect x={-8} y={-70} width={16} height={70} fill={C.steelDark} />
            </g>
          ))}
        </Layer>
        <Layer depth={1} name="action">
          {/* suitcase */}
          <g transform={`translate(${w.x - 130},${sy})`}>
            <rect x={-70} y={-130} width={140} height={130} rx={14} fill={C.brick} />
            <rect x={-70} y={-80} width={140} height={10} fill={shade(C.brick, -0.25)} />
            <rect x={-24} y={-150} width={48} height={24} rx={8} fill="none" stroke={C.woodDark} strokeWidth={8} />
            <circle cx={-46} cy={0} r={8} fill={C.ink} />
            <circle cx={46} cy={0} r={8} fill={C.ink} />
          </g>
          <Character design={MOTHER} act={mom} f={f} x={560} y={sy} scale={1.26} />
          <Character design={ELON_TEEN} act={teen} f={f} x={w.x} y={sy} scale={1.3} walk={f > tLeft ? w.walk : undefined} rightProp={f > tPass - 30 ? <Passport s={0.8} /> : undefined} />
          {/* the thought: no to the uniform */}
          {bub > 0.01 && (
            <g transform={`translate(1180,300) scale(${bub})`}>
              <Thought x={0} y={0} r={130} tail={[-1.2, 1.0]}>
                <g transform="translate(0,30)"><Helmet s={0.9} /></g>
                <CrossOut f={f} at={tMil} s={1.1} />
              </Thought>
            </g>
          )}
        </Layer>
        <Layer depth={1.4} name="fg">
          <rect x={-680} y={-400} width={260} height={1800} fill={C.steelDark} />
          <Plant x={2320} y={1160} s={1.9} f={f} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S11 the campus tour (19-21)
const Z = [960, 3360, 5760, 8160];
const campusK = (T: T) =>
  moves([
    at(0, Z[0], 560, 1.16),
    at(T.find(19, "Queen") - 46, Z[1], 540, 1.1, 60),
    at(T.find(19, "Pennsylvania") - 46, Z[2], 540, 1.1, 60),
    at(T.find(20, "Stanford") - 50, Z[3], 540, 1.08, 66),
    at(T.s(21) - 14, Z[3] - 80, 560, 1.32, 40),
  ]);

/** Pointed-arch window. Origin = bottom centre. */
const Gothic: React.FC<{ w: number; h: number; color: string; glass: string }> = ({ w, h, color, glass }) => (
  <g>
    <path d={`M${-w / 2},0 L${-w / 2},${-h + w / 2} Q${-w / 2},${-h} 0,${-h - w * 0.3} Q${w / 2},${-h} ${w / 2},${-h + w / 2} L${w / 2},0 Z`} fill={color} />
    <path d={`M${-w / 2 + 10},-8 L${-w / 2 + 10},${-h + w / 2} Q${-w / 2 + 10},${-h + 10} 0,${-h - w * 0.3 + 16} Q${w / 2 - 10},${-h + 10} ${w / 2 - 10},${-h + w / 2} L${w / 2 - 10},-8 Z`} fill={glass} />
    <rect x={-3} y={-h} width={6} height={h} fill={color} />
  </g>
);

const Campus: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = campusK(T);
  const tQ = T.find(19, "Queen");
  const tP = T.find(19, "Pennsylvania");
  const tS = T.find(20, "Stanford");
  const tL = T.s(21);
  const d6 = (wx: number) => P(0.6, wx);
  const farm: Act = {
    seed: 261,
    expr: [[0, "tired"], [40, "earnest"]],
    gest: [[0, "paddle"], [24, "rest"], [48, "paddle"], [72, "rest"], [96, "paddle"], [120, "rest"]],
    look: [[0, 0.3, 0.6]],
    turn: [[0, 0.4]],
    lean: [[0, 10], [24, 2], [48, 10], [72, 2], [96, 10]],
  };
  const qw = walker(f, tQ - 30, tQ + 90, Z[1] - 400, Z[1] - 40, 1.3);
  const queens: Act = {
    seed: 262,
    expr: [[0, "curious"], [tQ + 60, "happy"]],
    gest: [[0, "carry"]],
    look: [[0, 0.6, -0.4], [tQ + 90, -0.3, 0]],
    turn: [[0, 0.3]],
  };
  const penn: Act = {
    seed: 263,
    expr: [[0, "earnest"], [tP + 30, "scheming"]],
    gest: [[0, "show"], [tP + 70, "think"]],
    look: [[0, 0.2, 0.6], [tP + 70, -0.3, -0.7]],
    turn: [[0, 0.2]],
  };
  const sw1 = walker(f, tS - 20, tS + 80, Z[3] - 500, Z[3] - 40, 1.3);
  const sw2 = walker(f, tL + 40, tL + 160, Z[3] - 40, Z[3] - 900, 1.3);
  const stanX = f < tL + 40 ? sw1.x : sw2.x;
  const stan: Act = {
    seed: 264,
    expr: [[0, "proud"], [T.find(20, "physics"), "curious"], [tL - 10, "scheming"], [tL + 30, "happy"]],
    gest: [[0, "carry"], [tL - 20, "shrug"], [tL + 40, "wave"], [tL + 80, "rest"]],
    look: [[0, 0.6, -0.5], [tL - 20, -0.2, 0], [tL + 40, -0.8, 0]],
    turn: [[0, 0.3], [tL - 20, 0], [tL + 40, -0.6]],
    hop: [tL + 34],
  };
  const shovel = (
    <g>
      <rect x={-5} y={-150} width={10} height={210} rx={5} fill={C.woodDark} />
      <path d="M-26,56 L26,56 L20,110 Q0,124 -20,110 Z" fill={C.steel} />
    </g>
  );
  const books = (
    <g transform="translate(-10,-20)">
      <rect x={-50} y={-16} width={100} height={20} rx={4} fill={C.royalRed} />
      <rect x={-46} y={-36} width={92} height={20} rx={4} fill={C.blueprint} />
    </g>
  );
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="cp" focus={1}>
        <Layer depth={0.1} name="sky">
          <Sky id="cp-sky" mode="day" f={f} sun={[700, 140]} x0={-1400} x1={3400} clouds={9} />
        </Layer>
        <Layer depth={0.3} name="far">
          <Hills y={600} color={C.mtnFarShade} seed={61} amp={90} x0={-1400} x1={4800} />
          {/* a lake for Ontario */}
          <rect x={P(0.3, Z[1]) - 700} y={600} width={1400} height={40} fill={C.ocean} opacity={0.6} />
          <Hills y={640} color={C.hill} seed={62} amp={60} x0={-1400} x1={4800} />
          <Haze id="cp-h" y0={460} y1={680} color={C.skyDayBottom} o={0.35} x0={-1400} x1={4800} />
        </Layer>
        <Layer depth={0.6} name="buildings">
          {/* farm: red barn, silo, golden field */}
          <g>
            <rect x={d6(Z[0]) - 1200} y={680} width={2400} height={300} fill={C.mustard} />
            {Array.from({ length: 22 }, (_, i) => <rect key={i} x={d6(Z[0]) - 1200 + i * 110} y={680} width={4} height={300} fill={shade(C.mustard, -0.18)} transform={`skewX(${-20 + i * 2})`} />)}
            <g transform={`translate(${d6(Z[0]) + 260},700)`}>
              <rect x={-200} y={-220} width={400} height={220} fill={C.brick} />
              <path d="M-230,-216 L0,-360 L230,-216 Z" fill={C.slateDark} />
              <rect x={-70} y={-150} width={140} height={150} fill={shade(C.brick, -0.25)} />
              <path d="M-70,-150 L70,0 M70,-150 L-70,0" stroke={C.shirtWhite} strokeWidth={8} />
              <rect x={260} y={-380} width={110} height={380} rx={20} fill={C.steel} />
              <path d="M260,-370 Q315,-450 370,-370 Z" fill={C.steelDark} />
            </g>
          </g>
          {/* Queen's: limestone gothic hall, autumn maples */}
          <g transform={`translate(${d6(Z[1])},700)`}>
            <rect x={-560} y={-300} width={1120} height={300} fill={C.limestone} />
            {Array.from({ length: 44 }, (_, i) => <rect key={i} x={-560 + (i % 11) * 102 + (Math.floor(i / 11) % 2) * 50} y={-300 + Math.floor(i / 11) * 75} width={2} height={75} fill={C.limestoneShade} opacity={0.6} />)}
            <path d="M-590,-296 L0,-440 L590,-296 Z" fill={C.slateDark} />
            <rect x={-90} y={-560} width={180} height={560} fill={C.limestone} />
            {Array.from({ length: 5 }, (_, i) => <rect key={i} x={-90 + i * 40} y={-590} width={22} height={34} fill={C.limestone} />)}
            <g transform="translate(0,-330)"><Gothic w={90} h={140} color={C.limestoneShade} glass={C.steelBlue} /></g>
            {[-420, -280, 280, 420].map((x) => <g key={x} transform={`translate(${x},-60)`}><Gothic w={80} h={150} color={C.limestoneShade} glass={C.steelBlue} /></g>)}
            <g transform="translate(0,0)"><Gothic w={120} h={180} color={C.limestoneShade} glass={C.woodDark} /></g>
          </g>
          {[-700, -480, 520, 760].map((x, i) => (
            <Tree key={x} x={d6(Z[1]) + x} y={720} s={0.9 + (i % 2) * 0.15} f={f} seed={70 + i} color={i % 2 ? C.maple : C.mapleDark} light={C.mapleGold} />
          ))}
          {/* Penn: red brick hall with white trim and a clock tower, light snow */}
          <g transform={`translate(${d6(Z[2])},700)`}>
            <rect x={-600} y={-320} width={1200} height={320} fill={C.brick} />
            {Array.from({ length: 13 }, (_, r) => <rect key={r} x={-600} y={-310 + r * 24} width={1200} height={2} fill={shade(C.brick, -0.25)} opacity={0.6} />)}
            <path d="M-630,-316 L630,-316 L600,-360 L-600,-360 Z" fill={C.shirtWhite} />
            {[-480, -320, -160, 160, 320, 480].map((x) =>
              [-250, -130].map((y) => (
                <g key={`${x}${y}`}>
                  <rect x={x - 40} y={y} width={80} height={90} fill={C.shirtWhite} />
                  <rect x={x - 32} y={y + 8} width={64} height={74} fill={C.steelBlue} />
                </g>
              )),
            )}
            <rect x={-100} y={-640} width={200} height={640} fill={shade(C.brick, 0.05)} />
            <path d="M-120,-636 L0,-760 L120,-636 Z" fill={C.domeGreen} />
            <circle cx={0} cy={-540} r={56} fill={C.shirtWhite} />
            <path d={`M0,-540 L0,-580`} stroke={C.ink} strokeWidth={6} strokeLinecap="round" transform={`rotate(${f / 2} 0 -540)`} />
            <path d="M0,-540 L26,-540" stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
            <rect x={-70} y={-160} width={140} height={160} rx={70} fill={C.woodDark} />
            <rect x={-640} y={-12} width={1280} height={14} fill={C.snow} />
          </g>
          {/* Stanford: sandstone arcade with red tile roofs and palms */}
          <g transform={`translate(${d6(Z[3])},700)`}>
            <rect x={-640} y={-280} width={1280} height={280} fill={C.sandstone} />
            <path d="M-680,-276 L680,-276 L620,-350 L-620,-350 Z" fill={C.redTile} />
            {Array.from({ length: 9 }, (_, i) => {
              const x = -560 + i * 140;
              return <path key={i} d={`M${x - 52},0 L${x - 52},-130 Q${x},-200 ${x + 52},-130 L${x + 52},0 Z`} fill={C.sandstoneDark} />;
            })}
            <rect x={-130} y={-520} width={260} height={240} fill={C.sandstone} />
            <path d="M-160,-516 L0,-610 L160,-516 Z" fill={C.redTile} />
            <path d="M-80,-280 L-80,-420 Q0,-500 80,-420 L80,-280 Z" fill={C.sandstoneDark} />
          </g>
          {[-760, -560, 600, 820].map((x, i) => <Palm key={x} x={d6(Z[3]) + x} y={720} s={0.9 + (i % 2) * 0.2} f={f} seed={80 + i} lean={i % 2 ? 1 : -1} />)}
        </Layer>
        <Layer depth={0.92} name="ground">
          <rect x={-1400} y={720} width={10000} height={600} fill={C.grass} />
          {Array.from({ length: 60 }, (_, i) => <rect key={i} x={-1400 + i * 170} y={720} width={90} height={600} fill={C.grassLight} opacity={0.25} />)}
          <rect x={-1400} y={720} width={2900} height={600} fill={C.dirt} opacity={0.55} />
          <rect x={-1400} y={850} width={10000} height={80} fill={C.stone} />
          {/* fallen maple leaves near Queen's, snow near Penn */}
          {Array.from({ length: 40 }, (_, i) => <ellipse key={i} cx={P(0.92, Z[1]) - 900 + rand(i, 3) * 1800} cy={740 + rand(i, 4) * 180} rx={10} ry={6} fill={i % 2 ? C.maple : C.mapleGold} />)}
          <rect x={P(0.92, Z[2]) - 1000} y={720} width={2000} height={130} fill={C.snow} opacity={0.85} />
        </Layer>
        <Layer depth={1} name="action">
          <Fence x0={-600} x1={500} y={880} color={C.woodLight} />
          {f < tQ + 40 && <Character design={ELON_WORK} act={farm} f={f} x={Z[0]} y={905} scale={1.3} rightProp={shovel} />}
          {f < tQ + 40 && (
            <g transform={`translate(${Z[0] + 180},900)`}>
              <path d="M-90,0 Q0,-80 90,0 Z" fill={C.dirt} />
              <path d="M-60,-10 Q0,-60 60,-10" stroke={shade(C.dirt, 0.2)} strokeWidth={6} fill="none" />
            </g>
          )}
          {f > tQ - 80 && f < tP + 40 && <Character design={ELON_COLLEGE} act={queens} f={f} x={qw.x} y={905} scale={1.3} walk={qw.walk} rightProp={books} />}
          {f > tP - 80 && f < tS + 40 && <Character design={ELON_COLLEGE} act={penn} f={f} x={Z[2]} y={905} scale={1.3} rightProp={<OpenBook s={0.5} f={f} cover={C.brick} />} />}
          {f > tS - 80 && <Character design={ELON_COLLEGE} act={stan} f={f} x={stanX} y={905} scale={1.3} walk={f < tL + 40 ? sw1.walk : sw2.walk} facing={f > tL + 40 ? -1 : 1} rightProp={f < tL + 40 ? books : undefined} />}
        </Layer>
        <Layer depth={1.4} name="fg">
          <Snow f={f} n={40} x0={P(1.4, Z[2]) - 1200} x1={P(1.4, Z[2]) + 1200} y0={-200} y1={1200} o={0.7} />
          {Array.from({ length: 8 }, (_, i) => {
            const x = -400 + i * 1600;
            return <path key={i} d={`M${x},1300 Q${x + 30},1100 ${x + 80},1000 Q${x + 60},1120 ${x + 120},1300 Z`} fill={C.grassDark} />;
          })}
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

export const CH2: EShot[] = [
  { id: "pretoria", first: 6, trans: () => ({ type: "bloom", dur: 60, x: 960, y: 300, color: C.jacarandaLight }), render: (f, T) => <Pretoria f={f} T={T} /> },
  { id: "daydream", first: 8, trans: () => ({ type: "whip", dur: 26, dir: 1 }), render: (f, T) => <Daydream f={f} T={T} /> },
  { id: "vance", first: 11, trans: () => ({ type: "whip", dur: 26, dir: -1 }), render: (f, T) => <VanceBooks f={f} T={T} /> },
  { id: "school", first: 12, trans: () => ({ type: "whip", dur: 26, dir: 1 }), render: (f, T) => <School f={f} T={T} /> },
  { id: "blastar", first: 14, trans: () => ({ type: "iris", dur: 34, x: 1120, y: 560, feather: 60 }), render: (f, T) => <Blastar f={f} T={T} /> },
  { id: "leave", first: 17, trans: () => ({ type: "whip", dur: 26, dir: 1 }), render: (f, T) => <Leave f={f} T={T} /> },
  { id: "campus", first: 19, trans: () => ({ type: "whip", dur: 26, dir: 1 }), render: (f, T) => <Campus f={f} T={T} /> },
];

export { LightPool, Monitor, Motes, fbm, Rug };
