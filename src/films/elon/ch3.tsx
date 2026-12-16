// Chapter 3: Zip2. Out of the classroom, the small office with Kimbal, maps for local shops,
// slammed doors, the newspaper pivot, the investors, the sale, the beach he skipped. Sentences 22-36.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Camera, Layer } from "../../components/camera/Camera";
import { Character } from "../../components/character/Character";
import { Act } from "../../components/character/types";
import { Glow, Motes } from "../../components/fx/fx";
import { Cash } from "../../components/props/biz";
import { Hills, Plant, Rug, Sky, Skyline, Street } from "../../sets/kit";
import { C, SPR } from "../../style/tokens";
import { E, clamp, fbm, mixHex, rand, shade, spr, tween } from "../../lib/anim";
import { EShot, walker } from "./shot";
import { T, at, moves } from "./tl";
import { Overlay, Tag, headAt } from "../buffett/sets";
import { ELON_90S, ELON_COLLEGE, ELON_EXEC, EX, KIMBAL } from "./cast";
import { ChairBack, CRT, Haze, LightPool, Palm, ScreenArt, Table3D, Teacup, Steam } from "../jensen/world";
import { Briefcase, CoinMound, FlipCoin, ShopDoor, Waves } from "./things";
import { CityView, RoomBack, RoomFloor } from "./sets";
import { seatY } from "./ch1";

const P = (d: number, wx: number) => 960 + (wx - 960) * d;

/** Map pin. Origin = tip. */
export const Pin: React.FC<{ s?: number; color?: string }> = ({ s = 1, color = C.tickerRed }) => (
  <g transform={`scale(${s})`}>
    <ellipse cx={0} cy={0} rx={14} ry={5} fill="#000" opacity={0.25} />
    <path d="M0,0 Q-30,-40 -30,-62 A30,30 0 1 1 30,-62 Q30,-40 0,0 Z" fill={color} />
    <circle cx={0} cy={-62} r={12} fill={C.paper} />
    <path d="M-20,-78 A24,24 0 0 1 4,-88" stroke="#FFF" strokeWidth={5} fill="none" opacity={0.35} strokeLinecap="round" />
  </g>
);

/** Business listing card: a little shop icon and three text bars (no words). Origin = centre. */
const Listing: React.FC<{ s?: number; color?: string }> = ({ s = 1, color = C.teal }) => (
  <g transform={`scale(${s})`}>
    <rect x={-104} y={-54} width={216} height={116} rx={14} fill="#000" opacity={0.18} />
    <rect x={-110} y={-60} width={220} height={116} rx={14} fill={C.label} />
    <rect x={-92} y={-42} width={60} height={60} rx={10} fill={color} />
    <path d="M-88,-22 L-62,-38 L-36,-22 Z" fill={shade(color, -0.25)} />
    <rect x={-72} y={-16} width={20} height={30} fill={C.paper} />
    <rect x={-16} y={-36} width={110} height={12} rx={6} fill={C.ink} opacity={0.6} />
    <rect x={-16} y={-14} width={90} height={9} rx={4} fill={C.ink} opacity={0.25} />
    <rect x={-16} y={4} width={70} height={9} rx={4} fill={C.ink} opacity={0.25} />
    {[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={-84 + i * 16} cy={36} r={6} fill={C.mustard} />)}
  </g>
);

/** Rough cartoon outline of the contiguous US in a ~1000 x 580 box (origin top-left). */
const US_PATH =
  "M60,40 L200,55 L380,70 L560,75 L600,120 L640,100 L700,140 L720,110 L780,120 L880,60 L930,40 L950,90 L900,130 L870,180 L850,230 L830,270 L800,320 L790,360 L770,400 L800,470 L820,540 L790,560 L760,500 L720,440 L650,440 L600,450 L560,460 L520,520 L480,560 L440,500 L400,450 L340,440 L300,420 L220,410 L150,380 L80,330 L40,250 L30,150 Z";
export const US_PTS: [number, number][] = [
  [120, 120], [90, 260], [150, 330], [260, 200], [330, 300], [420, 160], [470, 300], [520, 420], [560, 230], [610, 330],
  [660, 190], [700, 280], [740, 360], [780, 220], [820, 160], [880, 100], [760, 450], [380, 380], [230, 120], [640, 400],
];
export const USMap: React.FC<{ s?: number; f: number; t0: number; color?: string; pins?: number }> = ({ s = 1, f, t0, color = C.blueprint, pins = 20 }) => (
  <g transform={`scale(${s}) translate(-490,-300)`}>
    <path d={US_PATH} fill="#000" opacity={0.2} transform="translate(10,14)" />
    <path d={US_PATH} fill={color} />
    <path d={US_PATH} fill="none" stroke={shade(color, 0.3)} strokeWidth={8} strokeLinejoin="round" />
    {US_PTS.slice(0, pins).map(([x, y], i) => {
      const order = [0, 1, 2, 18, 3, 5, 4, 8, 10, 6, 9, 13, 11, 7, 14, 15, 12, 16, 17, 19].indexOf(i);
      const p = spr(f, t0 + order * 6, SPR.bouncy);
      if (p < 0.01) return null;
      return (
        <g key={i} transform={`translate(${x},${y})`}>
          <circle r={40 * p} fill={C.windowGlow} opacity={0.25 * clamp(2 - p)} />
          <g transform={`scale(${p})`}><Pin s={0.55} /></g>
        </g>
      );
    })}
  </g>
);

/** A small 90s office: carpet, beige computers, a couch. */
const SmallOffice: React.FC<{ f: number; id: string; night?: number }> = ({ f, id, night = 0 }) => (
  <RoomBack id={id} f={f} wall={C.wallCream} night={night} wins={[{ x: 1100, y: 100, w: 620, h: 420, cols: 3, rows: 2 }]} frame={C.steel} panels="none" lamps={5}>
    {/* ceiling tiles, a cork board with pinned printouts, a wall phone */}
    <g transform="translate(400,250)">
      <rect x={-200} y={-140} width={400} height={280} rx={8} fill={C.woodLight} />
      <rect x={-186} y={-126} width={372} height={252} fill={shade(C.mustard, -0.15)} />
      {Array.from({ length: 7 }, (_, i) => (
        <g key={i} transform={`translate(${-140 + (i % 4) * 92},${-70 + Math.floor(i / 4) * 120}) rotate(${(rand(i, 3) - 0.5) * 10})`}>
          <rect x={-36} y={-40} width={72} height={86} fill={C.paper} />
          {[0, 1, 2, 3].map((j) => <rect key={j} x={-26} y={-26 + j * 16} width={52 - (j % 2) * 16} height={6} rx={3} fill={C.ink} opacity={0.2} />)}
          <circle cx={0} cy={-36} r={6} fill={C.tickerRed} />
        </g>
      ))}
    </g>
    <g transform="translate(2050,330)">
      <rect x={-40} y={-80} width={80} height={140} rx={10} fill={C.parchment} />
      <rect x={-30} y={-68} width={60} height={30} rx={4} fill={C.screenBlue} />
      <path d="M40,0 q40,40 0,100 q-30,40 10,80" stroke={C.ink} strokeWidth={4} fill="none" />
    </g>
  </RoomBack>
);

// ───────────────────────────────────────── S12 out of the classroom (22)
const classK = (T: T) =>
  moves([
    at(0, 900, 520, 1.25),
    at(T.find(22, "exploding") - 20, 1180, 400, 1.15, 60),
    at(T.find(22, "watch") - 10, 900, 520, 1.3, 50),
  ]);

const Classroom: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = classK(T);
  const tX = T.find(22, "exploding");
  const sy = seatY(820, 1.25);
  const elon: Act = {
    seed: 301,
    expr: [[0, "tired"], [tX - 10, "curious"], [tX + 30, "joy"], [T.find(22, "watch"), "scheming"]],
    gest: [[0, "think"], [tX, "point"], [T.find(22, "classroom") - 10, "fold"]],
    look: [[0, 0, 0.4], [tX - 20, 0.8, -0.5], [T.find(22, "watch"), -0.4, 0]],
    turn: [[0, 0], [tX - 20, 0.7], [T.find(22, "watch"), 0]],
  };
  const sleepy = (seed: number): Act => ({ seed, expr: [[0, "tired"]], gest: [[0, "think"]], look: [[0, -0.5, 0.6]], turn: [[0, -0.3]], lean: [[0, 8]] });
  // the web: nodes popping over the city and lines between them
  const nodes = Array.from({ length: 26 }, (_, i) => ({ x: 900 + rand(i, 11) * 1300, y: 120 + rand(i, 12) * 380, t: tX - 30 + i * 4 }));
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="cl" focus={1} dof={[[0, 0], [tX - 20, 1.2]]}>
        <Layer depth={0.3} name="view">
          <CityView id="clv" f={f} mode="dusk" seed={7} sunX={1700} />
          <g>
            {nodes.map((n, i) => {
              const p = clamp((f - n.t) / 20);
              if (p <= 0) return null;
              const m = nodes[(i * 7 + 3) % nodes.length];
              return (
                <g key={i}>
                  <path d={`M${n.x},${n.y} L${n.x + (m.x - n.x) * p},${n.y + (m.y - n.y) * p}`} stroke={C.screenGlow} strokeWidth={3} opacity={0.6} />
                  <circle cx={n.x} cy={n.y} r={8 + 30 * (1 - p)} fill={C.screenGlow} opacity={0.3 * (1 - p)} />
                  <circle cx={n.x} cy={n.y} r={7 * p} fill={C.windowGlow} />
                </g>
              );
            })}
          </g>
        </Layer>
        <Layer depth={0.85} name="wall">
          <RoomBack id="clw" f={f} wall={C.limestone} wins={[{ x: 900, y: 60, w: 1400, h: 520, cols: 4, rows: 2 }]} frame={C.woodDark} panels="wainscot" lamps={6} lampColor={C.windowWarm}>
            {/* chalkboard with equations as squiggles */}
            <g transform="translate(300,300)">
              <rect x={-300} y={-170} width={600} height={340} rx={8} fill={C.woodDark} />
              <rect x={-284} y={-154} width={568} height={308} fill={C.chalkDark} />
              {Array.from({ length: 6 }, (_, i) => (
                <path key={i} d={`M${-240},${-110 + i * 46} q30,-20 60,0 t60,0 m30,0 l60,0 m20,-10 q20,20 40,0 t40,0`} stroke={C.chalk} strokeWidth={4} fill="none" opacity={0.7} />
              ))}
            </g>
          </RoomBack>
        </Layer>
        <Layer depth={0.92} name="floor">
          <RoomFloor id="clf" color={C.floor} dark={C.floorDark} kind="boards" pool={C.duskBottom} poolO={0.2} />
        </Layer>
        <Layer depth={1} name="desks">
          <Character design={EX.engineer3} act={sleepy(302)} f={f} x={400} y={sy} scale={1.2} legs={false} />
          <Character design={ELON_COLLEGE} act={elon} f={f} x={900} y={sy} scale={1.25} legs={false} />
          <Character design={EX.engineer1} act={sleepy(303)} f={f} x={1420} y={sy} scale={1.2} legs={false} facing={-1} />
          {[400, 900, 1420].map((x, i) => (
            <Table3D key={x} x={x} y={950} w={420} d={110} h={220} color={C.woodDeep} top={C.wood}>
              <g transform="translate(-60,-30)">
                <rect x={-60} y={-6} width={120} height={10} fill={C.paper} transform="skewX(-20)" />
              </g>
              {i === 1 && <g transform="translate(90,-40)"><Teacup s={0.6} /></g>}
            </Table3D>
          ))}
        </Layer>
        <Layer depth={1.4} name="fg">
          <rect x={-640} y={-400} width={260} height={1800} fill={C.woodDeep} />
          <Plant x={2320} y={1160} s={1.8} f={f} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S13 the small office with Kimbal (23-24)
const officeK = (T: T) =>
  moves([
    at(0, 960, 540, 1.1),
    at(T.find(23, "Kimbal") - 16, 1060, 500, 1.28, 50),
    at(T.find(23, "Silicon") - 10, 1300, 420, 1.12, 60),
    at(T.find(24, "called") - 20, 520, 470, 1.45, 60),
    at(T.find(24, "renamed") - 10, 520, 440, 1.6, 50),
  ]);

const Office: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = officeK(T);
  const tK = T.find(23, "Kimbal");
  const tC = T.find(24, "called");
  const tR = T.find(24, "renamed");
  const shrink = clamp((f - tR - 6) / 30);
  const sy = seatY(800, 1.3);
  const elon: Act = {
    seed: 311,
    expr: [[0, "earnest"], [tK, "happy"], [tC - 20, "scheming"], [tR + 20, "proud"]],
    gest: [[0, "type"], [tK - 10, "presentL"], [tK + 80, "type"], [tR, "point"], [tR + 60, "type"]],
    look: [[0, 0.5, 0.3], [tK - 10, 0.8, 0], [tK + 80, 0.4, 0.3], [tC - 10, -0.8, -0.3]],
    turn: [[0, 0.5], [tC - 10, -0.5]],
    talk: [[T.find(24, "called") - 4, T.find(24, "called") + 60]],
  };
  const kim: Act = {
    seed: 312,
    expr: [[0, "happy"], [tK, "joy"], [tC, "curious"], [tR + 10, "joy"]],
    gest: [[0, "type"], [tK, "wave"], [tK + 70, "type"], [tR + 10, "cheer"]],
    look: [[0, -0.5, 0.3], [tK, 0, 0], [tC - 10, -0.8, -0.3]],
    turn: [[0, -0.5], [tK, 0]],
    hop: [tK + 4, tR + 14],
  };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="of" focus={1} dof={[[0, 0], [tK - 16, 1.2], [tC - 20, 0.6]]}>
        <Layer depth={0.3} name="view">
          <Sky id="of-sky" mode="day" f={f} sun={[1600, 160]} x0={-900} x1={3200} clouds={5} />
          <Hills y={520} color={mixHex(C.hill, C.sandstone, 0.4)} seed={14} amp={110} x0={-900} x1={3200} />
          {[1100, 1350, 1620, 1900].map((x, i) => <Palm key={x} x={x} y={640} s={0.6} f={f} seed={i + 3} lean={i % 2 ? 1 : -1} />)}
          <rect x={-900} y={620} width={4100} height={300} fill={mixHex(C.slate, C.hill, 0.4)} />
        </Layer>
        <Layer depth={0.85} name="wall">
          <SmallOffice f={f} id="ofw" />
          {/* the door with its company plate: a long plate, then a short one with a pin */}
          <g transform="translate(520,700)">
            <rect x={-130} y={-400} width={260} height={400} fill={C.woodDark} />
            <rect x={-116} y={-386} width={232} height={386} fill={C.wood} />
            <circle cx={90} cy={-190} r={10} fill={C.brass} />
            <g transform={`translate(0,-300)`}>
              {(() => {
                const w = tween(shrink, 0, 1, 220, 110, E.inOutCubic);
                const show = clamp((f - tC + 10) / 16);
                return (
                  <g opacity={show}>
                    <rect x={-w / 2} y={-34} width={w} height={68} rx={8} fill={C.brass} />
                    <rect x={-w / 2 + 6} y={-28} width={w - 12} height={56} rx={6} fill={C.brassLight} />
                    {Array.from({ length: 4 }, (_, i) => (
                      <rect key={i} x={-w / 2 + 16 + i * ((w - 32) / 4)} y={-6} width={(w - 32) / 4 - 8} height={12} rx={6} fill={C.brassDark} opacity={1 - shrink} />
                    ))}
                    <g opacity={shrink} transform="translate(0,22)"><Pin s={0.6} color={C.tickerRed} /></g>
                  </g>
                );
              })()}
            </g>
          </g>
        </Layer>
        <Layer depth={0.92} name="floor">
          <RoomFloor id="off" color={C.slateBlue} dark={C.slateDark} kind="carpet" pool={C.windowGlow} poolO={0.18} />
          {/* the lumpy couch they slept on */}
          <g transform="translate(1900,800)">
            <rect x={-240} y={-160} width={480} height={120} rx={36} fill={C.brownCloth} />
            <rect x={-280} y={-80} width={560} height={80} rx={26} fill={shade(C.brownCloth, -0.15)} />
            <rect x={-150} y={-120} width={140} height={60} rx={20} fill={C.tealDark} />
          </g>
          {[860, 1260].map((x) => <ChairBack key={x} x={x} y={820} s={0.95} office seat={C.teeBlack} />)}
        </Layer>
        <Layer depth={1} name="desks">
          <Character design={ELON_90S} act={elon} f={f} x={860} y={sy} scale={1.3} legs={false} />
          <Character design={KIMBAL} act={kim} f={f} x={1260} y={sy} scale={1.3} legs={false} facing={-1} />
          <Table3D x={1060} y={950} w={1000} d={140} h={240} color={C.woodDeep} top={C.steel}>
            <CRT x={-330} y={-30} s={0.62} id="of-c1"><ScreenArt kind="code" f={f} w={190} h={140} color={C.gpuGreen} /></CRT>
            <CRT x={330} y={-30} s={0.62} id="of-c2"><ScreenArt kind="grid" f={f} w={190} h={140} /></CRT>
            <g transform="translate(0,-40)"><Teacup s={0.8} /></g>
            <Steam x={0} y={-80} f={f} s={0.6} />
          </Table3D>
        </Layer>
        <Layer depth={1.4} name="fg">
          <rect x={2300} y={-400} width={300} height={1800} fill={C.steelDark} />
          <Plant x={-200} y={1160} s={1.8} f={f} />
        </Layer>
      </Camera>
      <Overlay>
        <Tag f={f} at={tK + 4} hold={T.find(24, "called") - tK - 50} text="Kimbal Musk" k={k} {...headAt(1260, sy, 1.3)} dx={290} dy={-20} r={110} />
      </Overlay>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S14 the digital map (25-27)
const mapK = (T: T) =>
  moves([
    at(0, 960, 540, 1.5),
    at(T.s(26) - 20, 960, 560, 1.08, 90),
    at(T.find(26, "paired") - 10, 900, 520, 1.25, 60),
    at(T.s(27) - 10, 1100, 560, 1.06, 60),
  ]);

/** Top-down town blocks for the map. */
const Town: React.FC<{ f: number; lit: number }> = ({ f, lit }) => (
  <g>
    <rect x={-800} y={-400} width={3600} height={1900} fill={mixHex(C.paper, C.grassLight, 0.25)} />
    {/* river and park */}
    <path d="M-800,980 C0,900 600,1100 1200,960 S2400,820 2800,900 L2800,1060 S1900,980 1300,1110 S200,1060 -800,1120 Z" fill={C.ocean} opacity={0.6} />
    <ellipse cx={1500} cy={330} rx={240} ry={150} fill={C.grassLight} />
    {Array.from({ length: 9 }, (_, i) => <circle key={i} cx={1360 + (i % 3) * 120} cy={260 + Math.floor(i / 3) * 70} r={24} fill={C.pine} />)}
    {/* streets */}
    {Array.from({ length: 9 }, (_, i) => <rect key={`h${i}`} x={-800} y={-300 + i * 200} width={3600} height={36} fill={C.label} />)}
    {Array.from({ length: 16 }, (_, i) => <rect key={`v${i}`} x={-760 + i * 230} y={-400} width={36} height={1900} fill={C.label} />)}
    {/* blocks with little buildings */}
    {Array.from({ length: 8 }, (_, r) =>
      Array.from({ length: 15 }, (_, c) => {
        const x = -724 + c * 230;
        const y = -264 + r * 200;
        if (x > 1200 && x < 1760 && y > 100 && y < 500) return null;
        return (
          <g key={`${r}-${c}`}>
            {[0, 1, 2].map((j) => (
              <rect key={j} x={x + 14 + j * 62} y={y + 20 + (j % 2) * 30} width={50} height={60 + (j % 2) * 30} rx={6} fill={[C.wallRose, C.wallBlue, C.wallOchre, C.sage][(r + c + j) % 4]} opacity={0.75 + 0.25 * lit} />
            ))}
          </g>
        );
      }),
    )}
    {/* a car crawling along a street */}
    <rect x={-700 + ((f * 4) % 3400)} y={-292 + 600} width={40} height={20} rx={6} fill={C.tickerRed} />
    <rect x={2600 - ((f * 3) % 3400)} y={-292 + 1000} width={40} height={20} rx={6} fill={C.blueprint} />
  </g>
);

const SHOPS: [number, number, string][] = [
  [590, 380, C.teal], [1050, 610, C.royalRed], [380, 780, C.mustard], [1320, 760, C.plum], [800, 180, C.apronGreen], [1700, 620, C.blueprint], [180, 420, C.brick],
];

const MapShot: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = mapK(T);
  const tP = T.find(26, "paired");
  const tY = T.find(27, "Yellow");
  const first = spr(f, T.find(25, "simple") - 4, SPR.bouncy);
  const book = spr(f, tY - 8, SPR.bouncy);
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="mp" focus={1}>
        <Layer depth={0.9} name="map">
          <g transform="rotate(-3 960 540)">
            <Town f={f} lit={clamp((f - tP) / 40)} />
          </g>
        </Layer>
        <Layer depth={1} name="pins">
          {/* the first pin on "simple" */}
          {first > 0.01 && <g transform={`translate(960,${560 - (1 - first) * 200})`}><Pin s={1.1} /></g>}
          {SHOPS.map(([x, y, col], i) => {
            const p = spr(f, tP - 10 + i * 8, SPR.bouncy);
            const c = spr(f, tP + 10 + i * 8, SPR.gesture);
            if (p < 0.01) return null;
            return (
              <g key={i}>
                <g transform={`translate(${x},${y - (1 - p) * 300})`} opacity={clamp(p * 2)}><Pin s={0.8} color={col} /></g>
                <g transform={`translate(${x + 150},${y - 90}) scale(${c})`}><Listing s={0.7} color={col} /></g>
              </g>
            );
          })}
          {/* the thick yellow directory flops onto the map */}
          {book > 0.01 && (
            <g transform={`translate(${1680},${330}) rotate(${-8 + 8 * book}) scale(${book})`}>
              <rect x={-200} y={-140} width={400} height={290} rx={12} fill="#000" opacity={0.2} />
              <rect x={-210} y={-150} width={420} height={290} rx={12} fill={C.mustard} />
              <rect x={-210} y={110} width={420} height={30} rx={6} fill={C.paper} />
              {Array.from({ length: 6 }, (_, i) => <rect key={i} x={-210} y={112 + i * 4} width={420} height={2} fill={C.paperShade} />)}
              <g transform="translate(-100,-30)">
                <path d="M-40,40 L-40,-20 Q-40,-50 -10,-50 L40,-50 L40,40 Z" fill={shade(C.mustard, -0.25)} />
                <circle cx={0} cy={0} r={22} fill={C.mustard} />
              </g>
              {[0, 1, 2].map((i) => <rect key={i} x={0} y={-80 + i * 40} width={150 - i * 30} height={16} rx={8} fill={shade(C.mustard, -0.3)} />)}
            </g>
          )}
          <Waves f={f} s={0.8} on={clamp((f - tP) / 30)} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S15 slammed doors (28-29)
const shopK = (T: T) =>
  moves([
    at(0, 820, 540, 1.08),
    at(T.find(28, "slammed") - 20, 620, 480, 1.3, 40),
    at(T.s(29) - 10, 1500, 520, 1.12, 70),
    at(T.find(29, "website") - 10, 1560, 500, 1.3, 50),
  ]);

const Shops: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = shopK(T);
  const tS = T.find(28, "slammed");
  const tZ = T.find(29, "pizza");
  const door = clamp((f - 30) / 30) * (1 - clamp((f - tS + 4) / 6));
  const w = walker(f, T.s(29) - 30, T.s(29) + 70, 660, 1240, 1.3);
  const elon: Act = {
    seed: 321,
    expr: [[0, "earnest"], [40, "happy"], [tS + 2, "shocked"], [tS + 40, "tired"], [tZ, "curious"], [T.find(29, "website"), "nervous"]],
    gest: [[0, "rest"], [10, "presentL"], [tS + 2, "rest"], [tZ + 10, "present"], [T.find(29, "website") + 20, "shrug"]],
    look: [[0, -0.8, 0], [tS + 40, 0.3, 0.4], [T.s(29) - 20, 0.8, 0]],
    turn: [[0, -0.5], [T.s(29) - 30, 0.5]],
    talk: [[20, tS - 10], [tZ, T.e(29)]],
    lean: [[tS, -8], [tS + 16, 0]],
  };
  const kim: Act = {
    seed: 322,
    expr: [[0, "happy"], [tS + 2, "shocked"], [tS + 30, "sad"], [tZ + 20, "nervous"]],
    gest: [[0, "hold"], [tS + 2, "rest"], [tZ + 20, "clasp"]],
    look: [[0, -0.8, 0], [tS + 30, 0.6, 0.3]],
    turn: [[0, -0.4], [T.s(29) - 30, 0.4]],
  };
  const keeper: Act = {
    seed: 323,
    expr: [[0, "curious"], [tS - 30, "angry"]],
    gest: [[0, "fold"], [tS - 20, "point"]],
    look: [[0, 0.8, 0]],
    turn: [[0, 0.4]],
  };
  const pizza: Act = {
    seed: 324,
    expr: [[0, "neutral"], [tZ, "curious"], [T.find(29, "website"), "shocked"], [T.find(29, "website") + 30, "happy"]],
    gest: [[0, "hold"], [T.find(29, "website") - 6, "shrug"]],
    look: [[0, -0.8, 0.2]],
    turn: [[0, -0.4]],
    lean: [[0, 4]],
  };
  const pizzaProp = (
    <g transform="translate(0,-20)">
      <ellipse rx={70} ry={20} fill={C.woodLight} />
      <ellipse cy={-6} rx={60} ry={16} fill={C.mustard} />
      {[[-24, -8], [10, -4], [30, -10], [-6, -12]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={7} fill={C.tickerRed} />)}
    </g>
  );
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="sh" focus={1}>
        <Layer depth={0.12} name="sky">
          <Sky id="sh-sky" mode="day" f={f} sun={[1500, 120]} x0={-1200} x1={3200} clouds={5} />
        </Layer>
        <Layer depth={0.4} name="far">
          <Skyline y={560} seed={23} color={mixHex(C.mtnFar, C.steelBlue, 0.3)} f={f} x0={-1200} x1={3400} />
          {[-200, 400, 1200, 1900, 2600].map((x, i) => <Palm key={x} x={x} y={600} s={0.8} f={f} seed={i + 10} lean={i % 2 ? 1 : -1} />)}
        </Layer>
        <Layer depth={0.85} name="shops">
          {/* hardware shop (left), pizza place (right), a laundromat between */}
          {[[-60, C.teal, C.mustard], [700, C.sage, C.royalRed], [1540, C.wallRose, C.tickerRed], [2300, C.wallOchre, C.blueprint]].map(([x, wall, awn], i) => (
            <g key={i} transform={`translate(${x},0)`}>
              <rect x={0} y={160} width={720} height={560} fill={wall as string} />
              <rect x={0} y={150} width={720} height={20} fill={shade(wall as string, -0.2)} />
              <rect x={-10} y={120} width={740} height={40} fill={shade(wall as string, -0.3)} />
              {/* sign board: an icon, no words */}
              <rect x={190} y={180} width={340} height={90} rx={10} fill={C.label} />
              {i === 0 && <path d="M320,250 l30,-50 l20,10 l-30,50 Z M390,200 l40,40 l-14,14 l-40,-40 Z" fill={C.steelDark} />}
              {i === 1 && <g transform="translate(360,225)">{[-1, 0, 1].map((j) => <circle key={j} cx={j * 50} cy={0} r={26} fill="none" stroke={C.blueprint} strokeWidth={8} />)}</g>}
              {i === 2 && (
                <g transform="translate(360,228)">
                  <path d="M-60,-30 L60,-30 L0,40 Z" fill={C.mustard} />
                  <path d="M-60,-30 L60,-30 L56,-40 L-56,-40 Z" fill={C.woodLight} />
                  {[[-20, -14], [16, -18], [0, 8]].map(([a, b], j) => <circle key={j} cx={a} cy={b} r={7} fill={C.tickerRed} />)}
                </g>
              )}
              {i === 3 && <g transform="translate(360,228)"><rect x={-40} y={-30} width={80} height={60} rx={8} fill={C.blueprint} /><circle r={18} fill={C.label} /></g>}
              {/* awning stripes */}
              {Array.from({ length: 9 }, (_, j) => (
                <path key={j} d={`M${j * 80},300 L${j * 80 + 80},300 L${j * 80 + 76},370 L${j * 80 + 4},370 Z`} fill={j % 2 ? (awn as string) : C.label} />
              ))}
              {/* shop window */}
              {i > 0 && <rect x={260} y={410} width={400} height={240} rx={6} fill={mixHex(C.screenBlue, C.skyDayBottom, 0.4)} />}
              {i === 0 && <rect x={40} y={410} width={240} height={240} rx={6} fill={mixHex(C.screenBlue, C.skyDayBottom, 0.4)} />}
              {i === 0 && <g transform="translate(160,600)">{[-70, -20, 30, 80].map((x) => <rect key={x} x={x - 14} y={-90} width={20} height={90} rx={4} fill={C.steel} />)}</g>}
              {i === 2 && (
                <g>
                  <rect x={300} y={560} width={320} height={20} fill={C.woodDark} />
                  {[0, 1, 2].map((j) => <ellipse key={j} cx={360 + j * 100} cy={548} rx={40} ry={14} fill={C.mustard} />)}
                </g>
              )}
              <rect x={0} y={700} width={720} height={20} fill={shade(wall as string, -0.25)} />
            </g>
          ))}
        </Layer>
        <Layer depth={0.86} name="doorway">
          {/* the shopkeeper in his doorway, and the door that slams on the pitch */}
          <g transform="translate(300,700)"><ShopDoor w={200} h={340} open={1} color={C.tealDark} /></g>
          <Character design={EX.shopkeeper} act={keeper} f={f} x={410} y={700} scale={1.0} />
          {/* the closing door panel, over him */}
          <g transform={`translate(300,700) scale(${1 - 0.8 * door},1)`}>
            <rect x={0} y={-340} width={200} height={340} fill={C.tealDark} />
            <rect x={16} y={-320} width={168} height={136} rx={4} fill={C.screenBlue} opacity={0.6} />
            <circle cx={180} cy={-170} r={7} fill={C.brass} />
          </g>
        </Layer>
        <Layer depth={0.92} name="street">
          <Street y={700} x0={-1200} x1={3600} />
          <rect x={-1200} y={760} width={4800} height={600} fill={C.stone} />
          {Array.from({ length: 30 }, (_, i) => <rect key={i} x={-1200 + i * 160} y={760} width={3} height={600} fill={C.stoneDark} opacity={0.4} />)}
        </Layer>
        <Layer depth={1} name="action">
          <Character design={ELON_90S} act={elon} f={f} x={f < T.s(29) - 30 ? 660 : w.x} y={905} scale={1.3} walk={f > T.s(29) - 30 ? w.walk : undefined} facing={f < T.s(29) - 30 ? -1 : 1} rightProp={<g transform="translate(0,40)"><Briefcase s={0.3} open={0} /></g>} />
          <Character design={KIMBAL} act={kim} f={f} x={f < T.s(29) - 30 ? 880 : w.x + 200} y={905} scale={1.28} walk={f > T.s(29) - 30 ? w.walk : undefined} facing={f < T.s(29) - 30 ? -1 : 1} />
          <Character design={EX.shopkeeper2} act={pizza} f={f} x={1900} y={905} scale={1.26} facing={-1} rightProp={pizzaProp} />
        </Layer>
        <Layer depth={1.4} name="fg">
          <Plant x={-260} y={1170} s={2} f={f} />
          <rect x={2440} y={-400} width={260} height={1800} fill={C.slateDark} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S16 the newspaper pivot (30-31)
const pressK = (T: T) =>
  moves([
    at(0, 760, 540, 1.3),
    at(T.find(31, "pitching") - 10, 1000, 520, 1.05, 80),
    at(T.find(31, "sold") - 10, 1100, 520, 1.25, 60),
    at(T.find(31, "newspapers") - 10, 1300, 470, 1.1, 70),
  ]);

/** Blank newspaper (masthead bar, columns, a photo block; no words). Origin = centre. */
export const PaperSheet: React.FC<{ w?: number; h?: number; rot?: number; band?: string }> = ({ w = 200, h = 260, rot = 0, band = C.ink }) => (
  <g transform={`rotate(${rot})`}>
    <rect x={-w / 2 + 6} y={-h / 2 + 8} width={w} height={h} fill="#000" opacity={0.15} />
    <rect x={-w / 2} y={-h / 2} width={w} height={h} fill={C.paper} />
    <rect x={-w / 2 + 12} y={-h / 2 + 12} width={w - 24} height={h * 0.12} fill={band} opacity={0.85} />
    <rect x={-w / 2 + 12} y={-h / 2 + h * 0.2} width={w * 0.5} height={h * 0.32} fill={C.steelBlue} opacity={0.6} />
    {Array.from({ length: 8 }, (_, i) => <rect key={i} x={w * 0.06} y={-h / 2 + h * 0.2 + i * h * 0.04} width={w * 0.38} height={h * 0.02} fill={C.ink} opacity={0.25} />)}
    {Array.from({ length: 8 }, (_, i) => <rect key={`b${i}`} x={-w / 2 + 12} y={-h / 2 + h * 0.58 + i * h * 0.045} width={w - 24} height={h * 0.02} fill={C.ink} opacity={0.2} />)}
  </g>
);

const Press: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = pressK(T);
  const tPv = T.find(30, "pivoted");
  const tSold = T.find(31, "sold");
  const elon: Act = {
    seed: 331,
    expr: [[0, "tired"], [tPv - 6, "shocked"], [tPv + 20, "scheming"], [tSold, "proud"]],
    gest: [[0, "think"], [tPv, "point"], [tPv + 60, "explain"], [tSold - 10, "handshake"], [tSold + 90, "presentL"]],
    look: [[0, -0.3, 0.6], [tPv, 0.8, -0.3], [tSold, 0.8, 0]],
    turn: [[0, -0.6], [tPv, 0.6]],
    hop: [tPv + 2],
    talk: [[tPv + 50, tSold - 10]],
  };
  const exec: Act = {
    seed: 332,
    expr: [[0, "neutral"], [tSold - 20, "curious"], [tSold, "happy"]],
    gest: [[0, "fold"], [tSold - 10, "handshake"], [tSold + 90, "rest"]],
    look: [[0, -0.8, 0]],
    turn: [[0, -0.5]],
  };
  const kim: Act = { seed: 333, expr: [[0, "curious"], [tSold + 10, "joy"]], gest: [[0, "hold"], [tSold + 10, "cheer"]], look: [[0, 0.6, 0]], turn: [[0, 0.3]], hop: [tSold + 14] };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="pr" focus={1} dof={[[0, 1.4], [T.find(31, "pitching") - 10, 0.5]]}>
        <Layer depth={0.6} name="hall">
          <rect x={-1200} y={-600} width={4400} height={1700} fill={mixHex(C.steelDark, C.slateDark, 0.4)} />
          {/* high industrial windows with light shafts */}
          {Array.from({ length: 8 }, (_, i) => (
            <g key={i}>
              <rect x={-900 + i * 520} y={-300} width={300} height={420} fill={mixHex(C.skyDayBottom, C.steelBlue, 0.3)} />
              {[1, 2].map((j) => <rect key={j} x={-900 + i * 520 + j * 100} y={-300} width={6} height={420} fill={C.steelDark} />)}
              <path d={`M${-900 + i * 520},120 L${-900 + i * 520 + 300},120 L${-700 + i * 520 + 520},900 L${-700 + i * 520 + 120},900 Z`} fill={C.windowGlow} opacity={0.07} />
            </g>
          ))}
          {/* the printing press: rollers and a running paper web */}
          {Array.from({ length: 4 }, (_, i) => {
            const x = -500 + i * 900;
            return (
              <g key={i} transform={`translate(${x},640)`}>
                <rect x={-320} y={-420} width={640} height={420} rx={20} fill={C.steel} />
                <rect x={-300} y={-400} width={600} height={30} fill={C.steelBlue} />
                {[-200, 0, 200].map((rx, j) => (
                  <g key={j} transform={`translate(${rx},-220) rotate(${f * 6 * (j % 2 ? -1 : 1)})`}>
                    <circle r={70} fill={C.steelDark} />
                    <rect x={-6} y={-70} width={12} height={140} fill={C.chrome} opacity={0.5} />
                  </g>
                ))}
                <path d="M-320,-300 Q-200,-120 0,-300 T320,-300" stroke={C.paper} strokeWidth={26} fill="none" />
                {Array.from({ length: 6 }, (_, j) => (
                  <rect key={j} x={-320 + ((f * 8 + j * 110) % 640)} y={-312} width={40} height={6} fill={C.ink} opacity={0.3} />
                ))}
              </g>
            );
          })}
          <Haze id="pr-h" y0={300} y1={700} color={C.steelBlue} o={0.4} x0={-1200} x1={3200} />
        </Layer>
        <Layer depth={0.92} name="floor">
          <rect x={-1200} y={700} width={4400} height={700} fill={C.slate} />
          {Array.from({ length: 14 }, (_, i) => <rect key={i} x={-1200 + i * 320} y={700} width={4} height={700} fill={C.slateDark} />)}
          <rect x={-1200} y={700} width={4400} height={12} fill={C.hazard} opacity={0.7} />
          {/* bundles of fresh papers */}
          {[300, 1700, 2100].map((x, i) => (
            <g key={x} transform={`translate(${x},800)`}>
              {Array.from({ length: 5 }, (_, j) => <rect key={j} x={-90} y={-20 - j * 22} width={180} height={20} fill={j % 2 ? C.paper : C.paperShade} />)}
              <rect x={-4} y={-130} width={8} height={130} fill={C.brownCloth} />
            </g>
          ))}
        </Layer>
        <Layer depth={1} name="action">
          <Character design={KIMBAL} act={kim} f={f} x={560} y={905} scale={1.24} />
          <Character design={ELON_90S} act={elon} f={f} x={800} y={905} scale={1.3} />
          <Character design={EX.official} act={exec} f={f} x={1080} y={905} scale={1.3} facing={-1} />
          {/* papers flying off the line */}
          {Array.from({ length: 8 }, (_, i) => {
            const p = ((f - tSold + i * 18) % 120) / 120;
            if (f < tSold - 40) return null;
            return (
              <g key={i} transform={`translate(${1300 + p * 900},${300 - Math.sin(p * Math.PI) * 200 + i * 20}) rotate(${p * 160 + i * 20})`} opacity={Math.sin(p * Math.PI)}>
                <PaperSheet w={90} h={116} band={[C.ink, C.royalRed, C.blueprint][i % 3]} />
              </g>
            );
          })}
        </Layer>
        <Layer depth={1.4} name="fg">
          <rect x={-700} y={-400} width={280} height={1800} fill={C.steelDark} />
          <g transform="translate(2300,1200)">
            {Array.from({ length: 6 }, (_, j) => <rect key={j} x={-140} y={-30 - j * 32} width={280} height={30} fill={j % 2 ? C.paper : C.paperShade} />)}
          </g>
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S17 investors, nationwide (32)
const expandK = (T: T) =>
  moves([
    at(0, 960, 560, 1.1),
    at(T.find(32, "invested") - 10, 1000, 560, 1.28, 50),
    at(T.find(32, "expanded") - 20, 1240, 330, 1.5, 70),
  ]);

const Expand: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = expandK(T);
  const tI = T.find(32, "invested");
  const tE = T.find(32, "expanded");
  const open = clamp((f - tI) / 24);
  const inv: Act = {
    seed: 341,
    expr: [[0, "neutral"], [tI - 10, "scheming"], [tI + 20, "happy"]],
    gest: [[0, "fold"], [tI - 20, "presentL"], [tE, "rest"]],
    look: [[0, 0.8, 0.3], [tE, -0.2, -0.6]],
    turn: [[0, 0.5]],
  };
  const elon: Act = {
    seed: 342,
    expr: [[0, "earnest"], [tI + 10, "shocked"], [tI + 40, "joy"], [tE, "proud"]],
    gest: [[0, "explain"], [tI + 10, "rest"], [tI + 40, "cheer"], [tE, "point"]],
    look: [[0, -0.8, 0], [tI + 10, -0.6, 0.5], [tE, -0.4, -0.7]],
    turn: [[0, -0.5]],
    hop: [tI + 42],
    talk: [[0, tI - 20]],
  };
  const kim: Act = { seed: 343, expr: [[0, "curious"], [tI + 30, "joy"]], gest: [[0, "clasp"], [tI + 30, "cheer"]], look: [[0, -0.8, 0.4]], turn: [[0, -0.4]], hop: [tI + 34] };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="ex" focus={1} dof={[[0, 0], [tE - 20, 1.2]]}>
        <Layer depth={0.3} name="view">
          <CityView id="exv" f={f} mode="day" seed={31} />
        </Layer>
        <Layer depth={0.85} name="wall">
          <RoomBack id="exw" f={f} wall={C.wallBlue} wins={[{ x: -500, y: 100, w: 700, h: 460, cols: 3, rows: 2 }]} frame={C.steelDark} panels="slats" lamps={6}>
            <g transform="translate(1240,310)">
              <rect x={-560} y={-300} width={1120} height={600} rx={12} fill={C.woodDark} />
              <rect x={-540} y={-280} width={1080} height={560} rx={6} fill={C.paper} />
              <USMap s={1.0} f={f} t0={tE - 10} color={C.steelBlue} />
            </g>
          </RoomBack>
        </Layer>
        <Layer depth={0.92} name="floor">
          <RoomFloor id="exf" color={C.floor} dark={C.floorDark} kind="boards" />
          <Rug x={960} y={880} rx={800} ry={90} color={C.rugRed} trim={C.rugGold} />
        </Layer>
        <Layer depth={1} name="action">
          <Character design={EX.investor2} act={inv} f={f} x={560} y={905} scale={1.3} />
          <Table3D x={900} y={940} w={420} d={100} h={180} color={C.woodDeep} top={C.woodDark}>
            <g transform="translate(0,-14)"><Briefcase s={0.75} open={open} /></g>
            {open > 0.6 && (
              <g transform="translate(0,-90)">
                {Array.from({ length: 6 }, (_, i) => (
                  <g key={i} transform={`translate(${-110 + (i % 3) * 110},${-Math.floor(i / 3) * 34 - (f - tI) * 0.3 * (i % 2)}) rotate(${(i - 2) * 6})`} opacity={clamp((open - 0.6) * 3)}>
                    <Cash w={100} h={44} n={2} />
                  </g>
                ))}
              </g>
            )}
            <Glow id="ex-bg" x={0} y={-140} r={260} color={C.windowGlow} opacity={0.4 * open} />
          </Table3D>
          <Character design={ELON_90S} act={elon} f={f} x={1260} y={905} scale={1.3} facing={-1} />
          <Character design={KIMBAL} act={kim} f={f} x={1480} y={905} scale={1.26} facing={-1} />
        </Layer>
        <Layer depth={1.4} name="fg">
          <Plant x={-220} y={1160} s={1.9} f={f} />
          <rect x={2360} y={-400} width={300} height={1800} fill={C.steelDark} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S18 the sale (33-34)
const saleK = (T: T) =>
  moves([
    at(0, 960, 540, 1.1),
    at(T.find(33, "bought") - 16, 920, 520, 1.28, 50),
    at(T.find(33, "cash") - 20, 1200, 560, 1.06, 60),
    at(T.find(34, "stake") - 20, 1440, 470, 1.16, 60),
    at(T.find(34, "paid") - 10, 1080, 520, 1.3, 60),
  ]);

const Sale: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = saleK(T);
  const tB = T.find(33, "bought");
  const tC = T.find(33, "cash");
  const tSt = T.find(34, "stake");
  const tPd = T.find(34, "paid");
  const dolly = clamp((f - tC + 40) / 70);
  const slice = clamp((f - tSt) / 30);
  const fly = clamp((f - tPd + 10) / 40);
  const elon: Act = {
    seed: 351,
    expr: [[0, "earnest"], [tB, "happy"], [tC + 20, "shocked"], [tSt, "curious"], [tPd + 20, "joy"]],
    gest: [[0, "rest"], [tB - 14, "handshake"], [tB + 70, "rest"], [tSt, "point"], [tPd + 20, "cheer"]],
    look: [[0, 0.8, 0], [tC, 0.8, 0.3], [tSt, 0.9, -0.5], [tPd + 20, 0, -0.6]],
    turn: [[0, 0.5], [tPd, 0.1]],
    hop: [tPd + 26],
  };
  const buyer: Act = {
    seed: 352,
    expr: [[0, "neutral"], [tB, "happy"]],
    gest: [[0, "clasp"], [tB - 14, "handshake"], [tB + 70, "presentL"], [tC + 60, "fold"]],
    look: [[0, -0.8, 0], [tC, 0.6, 0.3]],
    turn: [[0, -0.5]],
  };
  const pieR = 200;
  const piePath = (a0: number, a1: number, r: number) => {
    const p0 = [Math.cos(a0) * r, Math.sin(a0) * r];
    const p1 = [Math.cos(a1) * r, Math.sin(a1) * r];
    return `M0,0 L${p0[0]},${p0[1]} A${r},${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${p1[0]},${p1[1]} Z`;
  };
  const a7 = 0.07 * Math.PI * 2;
  const pieIn = spr(f, T.s(34) - 10, SPR.bouncy);
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="sa" focus={1}>
        <Layer depth={0.3} name="view">
          <CityView id="sav" f={f} mode="day" seed={44} />
        </Layer>
        <Layer depth={0.85} name="wall">
          <RoomBack id="saw" f={f} wall={C.marble} wins={[{ x: -300, y: 60, w: 2600, h: 520, cols: 7, rows: 1 }]} frame={C.chromeDark} panels="glass" lamps={7} />
        </Layer>
        <Layer depth={0.92} name="floor">
          <RoomFloor id="saf" color={C.marble} dark={C.marbleShade} kind="checker" />
          <LightPool id="sa-lp" x={960} y={840} rx={900} ry={90} color={C.windowGlow} o={0.25} />
        </Layer>
        <Layer depth={1} name="action">
          <Character design={ELON_EXEC} act={elon} f={f} x={760} y={905} scale={1.3} />
          <Character design={EX.trader1} act={buyer} f={f} x={1030} y={905} scale={1.34} facing={-1} />
          {/* the cash arriving on a dolly */}
          <g transform={`translate(${tween(dolly, 0, 1, 2600, 1560, E.outCubic)},905)`}>
            <rect x={-260} y={-30} width={520} height={24} rx={8} fill={C.steelDark} />
            {[-200, 200].map((x) => <circle key={x} cx={x} cy={0} r={18} fill={C.ink} />)}
            {Array.from({ length: 12 }, (_, i) => (
              <g key={i} transform={`translate(${-180 + (i % 4) * 120},${-60 - Math.floor(i / 4) * 52})`}>
                <Cash w={110} h={50} n={3} />
              </g>
            ))}
          </g>
          {/* the ownership pie: his 7 percent slice lifts out and flies to him */}
          {pieIn > 0.01 && (
            <g transform={`translate(1560,330) scale(${pieIn * (1 - clamp((f - tPd - 60) / 30))})`}>
              <circle r={pieR + 16} fill={C.label} opacity={0.5} />
              <path d={piePath(-Math.PI / 2 + a7, Math.PI * 1.5, pieR)} fill={C.steelBlue} />
              <path d={piePath(Math.PI * 0.3, Math.PI * 0.9, pieR)} fill={shade(C.steelBlue, 0.2)} />
              <g transform={`translate(${Math.cos(-Math.PI / 2 + a7 / 2) * 40 * slice - fly * 800},${Math.sin(-Math.PI / 2 + a7 / 2) * 40 * slice + fly * 300}) scale(${1 + fly})`}>
                <path d={piePath(-Math.PI / 2, -Math.PI / 2 + a7, pieR)} fill={C.mustard} />
                <Glow id="sa-sl" x={20} y={-150} r={80} color={C.windowGlow} opacity={0.6 * slice} />
              </g>
            </g>
          )}
          {/* the payout: cash rain on him */}
          {f > tPd + 20 &&
            Array.from({ length: 14 }, (_, i) => {
              const p = ((f - tPd - 20) * 0.9 + i * 30) / 300;
              if (p > 1) return null;
              return (
                <g key={i} transform={`translate(${600 + rand(i, 3) * 340 + 30 * Math.sin(f / 20 + i)},${-100 + p * 900}) rotate(${Math.sin(f / 14 + i) * 30})`} opacity={1 - clamp((p - 0.8) * 5)}>
                  <Cash w={80} h={36} n={1} />
                </g>
              );
            })}
        </Layer>
        <Layer depth={1.4} name="fg">
          <rect x={-700} y={-400} width={280} height={1800} fill={C.chromeDark} />
          <Plant x={2340} y={1160} s={1.9} f={f} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S19 the beach he skipped (35-36)
const beachK = (T: T) =>
  moves([
    at(0, 1180, 520, 1.12),
    at(T.find(35, "beach") - 10, 1100, 520, 1.25, 50),
    at(T.s(36) - 10, 820, 540, 1.2, 50),
    at(T.find(36, "gamble") - 30, 1100, 540, 1.04, 60),
  ]);

const Beach: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = beachK(T);
  const tR = T.find(36, "rolled");
  const tG = T.find(36, "gamble");
  const roll = clamp((f - tR) / 90);
  const dice = clamp((f - tG + 10) / 50);
  const elon: Act = {
    seed: 361,
    expr: [[0, "curious"], [T.find(35, "retired"), "scheming"], [tR, "proud"], [tG, "joy"]],
    gest: [[0, "fold"], [T.find(35, "beach"), "shrug"], [tR - 20, "present"], [tR + 40, "fist"], [tG, "cheer"]],
    look: [[0, 0.8, 0.3], [T.find(35, "beach") + 20, -0.4, 0], [tR, 0.8, 0.2]],
    turn: [[0, 0.5], [T.find(35, "beach") + 20, 0], [tR, 0.6]],
    hop: [tG + 4],
  };
  const lazy: Act = { seed: 362, expr: [[0, "happy"]], gest: [[0, "think"]], look: [[0, 0, -0.6]], turn: [[0, -0.2]], lean: [[0, -6]] };
  const bagX = tween(roll, 0, 1, 980, 1700, E.outCubic);
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="be" focus={1}>
        <Layer depth={0.1} name="sky">
          <Sky id="be-sky" mode="day" f={f} sun={[1500, 160]} x0={-1200} x1={3200} clouds={5} />
        </Layer>
        <Layer depth={0.3} name="sea">
          <rect x={-1200} y={520} width={4600} height={300} fill={C.ocean} />
          <rect x={-1200} y={520} width={4600} height={40} fill={mixHex(C.ocean, C.skyDayBottom, 0.5)} />
          {Array.from({ length: 30 }, (_, i) => <rect key={i} x={-1200 + rand(i, 2) * 4600 + ((f * 0.5) % 200)} y={560 + rand(i, 3) * 200} width={60 + rand(i, 4) * 80} height={4} rx={2} fill={C.oceanFoam} opacity={0.4} />)}
          <g transform={`translate(${200 + f * 0.4},520)`}>
            <path d="M-60,0 L60,0 L40,24 L-40,24 Z" fill={C.label} />
            <path d="M0,-110 L0,0 L70,-10 Z" fill={C.paper} />
          </g>
        </Layer>
        <Layer depth={0.92} name="sand">
          <path d={`M-1200,700 Q${300 + 40 * Math.sin(f / 40)},650 960,700 T3400,690 L3400,1400 L-1200,1400 Z`} fill={C.oceanFoam} opacity={0.6} />
          <rect x={-1200} y={720} width={4600} height={700} fill={C.sandstone} />
          {Array.from({ length: 40 }, (_, i) => <ellipse key={i} cx={-1100 + rand(i, 5) * 4400} cy={760 + rand(i, 6) * 300} rx={20} ry={4} fill={C.sandstoneDark} opacity={0.4} />)}
          {/* the hammock between two palms, with someone who did retire */}
          <Palm x={1240} y={840} s={1.3} f={f} seed={4} lean={-1} />
          <Palm x={1900} y={840} s={1.3} f={f} seed={5} lean={1} />
          <path d={`M1270,520 Q1570,${700 + 10 * Math.sin(f / 50)} 1870,520`} stroke={C.coralBlouse} strokeWidth={30} fill="none" />
          <g transform={`translate(1570,${640 + 8 * Math.sin(f / 50)}) rotate(-80)`}>
            <Character design={EX.buyer3} act={lazy} f={f} x={0} y={0} scale={0.9} shadow={false} />
          </g>
          <g transform="translate(1700,850)">
            <path d="M0,0 L0,-260" stroke={C.woodDark} strokeWidth={8} />
            <path d="M-180,-240 Q0,-340 180,-240 Z" fill={C.tickerRed} />
            <path d="M-60,-270 Q0,-330 60,-270 L0,-240 Z" fill={C.label} opacity={0.8} />
          </g>
        </Layer>
        <Layer depth={1} name="action">
          <Character design={ELON_EXEC} act={elon} f={f} x={760} y={905} scale={1.3} />
          {/* the windfall rolls toward the bet */}
          <g transform={`translate(${bagX},905) scale(1.7) rotate(${roll * 360} 0 -60)`}>
            <g transform="translate(0,-60)">
              <path d="M-14,-58 Q-24,-72 -10,-76 Q0,-68 10,-76 Q24,-72 14,-58 Z" fill={C.paperShade} />
              <circle r={60} fill={C.cream} />
              <circle cx={-18} cy={-18} r={20} fill="#FFF" opacity={0.2} />
              <circle r={22} fill={C.moneyDark} opacity={0.5} />
            </g>
          </g>
          {dice > 0 &&
            [0, 1].map((i) => {
              const x = tween(dice, 0, 1, 2400 + i * 200, 1780 + i * 170, E.outCubic);
              const r = dice * 540 + i * 30;
              return (
                <g key={i} transform={`translate(${x},${870 - Math.abs(Math.sin(dice * Math.PI * 2)) * 80 * (1 - dice)}) rotate(${r})`}>
                  <rect x={-50} y={-50} width={100} height={100} rx={18} fill={C.label} />
                  {[[-22, -22], [22, 22], [0, 0], [22, -22], [-22, 22]].slice(0, 3 + i * 2).map(([a, b], j) => <circle key={j} cx={a} cy={b} r={9} fill={C.ink} />)}
                </g>
              );
            })}
          <Glow id="be-g" x={1900} y={820} r={260} color={C.windowGlow} opacity={0.4 * dice} />
        </Layer>
        <Layer depth={1.4} name="fg">
          <Palm x={-200} y={1300} s={2.2} f={f} seed={8} lean={1} />
          {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M${2200 + i * 70},1300 q${10},-140 ${30},-200`} stroke={C.grassDark} strokeWidth={14} strokeLinecap="round" fill="none" />)}
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

export const CH3: EShot[] = [
  { id: "classroom", first: 22, trans: () => ({ type: "whip", dur: 26, dir: 1 }), render: (f, T) => <Classroom f={f} T={T} /> },
  { id: "office", first: 23, trans: () => ({ type: "whip", dur: 26, dir: -1 }), render: (f, T) => <Office f={f} T={T} /> },
  { id: "map", first: 25, trans: () => ({ type: "push", dur: 34, x: 860, y: 457 }), render: (f, T) => <MapShot f={f} T={T} /> },
  { id: "shops", first: 28, trans: () => ({ type: "whip", dur: 26, dir: 1, vertical: true }), render: (f, T) => <Shops f={f} T={T} /> },
  { id: "press", first: 30, trans: () => ({ type: "whip", dur: 26, dir: 1 }), render: (f, T) => <Press f={f} T={T} /> },
  { id: "expand", first: 32, trans: () => ({ type: "whip", dur: 26, dir: -1 }), render: (f, T) => <Expand f={f} T={T} /> },
  { id: "sale", first: 33, trans: () => ({ type: "whip", dur: 26, dir: 1 }), render: (f, T) => <Sale f={f} T={T} /> },
  { id: "beach", first: 35, trans: () => ({ type: "whip", dur: 26, dir: 1 }), render: (f, T) => <Beach f={f} T={T} /> },
];

export { CoinMound, FlipCoin, Motes, fbm, Haze, Steam };
