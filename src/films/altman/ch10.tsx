// Chapter 10: the cracks, the two tribes, the pitching, the plug. Sentences 122-133.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Camera, Layer } from "../../components/camera/Camera";
import { Character } from "../../components/character/Character";
import { Act } from "../../components/character/types";
import { Glow, Motes } from "../../components/fx/fx";
import { Coin, CoinStack } from "../../components/props/biz";
import { Hills, Sky, Smoke } from "../../sets/kit";
import { C } from "../../style/tokens";
import { E, clamp, mixHex, rand, shade, tween } from "../../lib/anim";
import { EShot, walker } from "./shot";
import { T, at, moves } from "./tl";
import { Overlay, Tag, headAt } from "../buffett/sets";
import { AX, ELON, IVE, SAM } from "./cast";
import { Chip, LightPool, Palm, Table3D } from "../jensen/world";
import { RoomBack, RoomFloor } from "../elon/sets";
import { CalendarGrid, ChatBubble } from "../elon/things";
import { Tower, fadeIn, popIn } from "./props";
import { Countryside, Dress, Flock, FloorPlant, GroundDetail, Radiator } from "./dress";
import { Hall, Mail } from "./ch7";

/** A jagged crack drawn from its start outward. Origin = start. `p` 0..1 = how far it has run. */
const Crack: React.FC<{ seed: number; len: number; ang: number; p: number; w?: number; squash?: number }> = ({ seed, len, ang, p, w = 9, squash = 0.35 }) => {
  if (p <= 0) return null;
  const n = 9;
  const pts: [number, number][] = [[0, 0]];
  for (let i = 1; i <= n; i++) {
    const d = (len * i) / n;
    const j = (rand(seed * 7 + i, 3) - 0.5) * 60;
    const a = (ang * Math.PI) / 180;
    pts.push([Math.cos(a) * d - Math.sin(a) * j, (Math.sin(a) * d + Math.cos(a) * j) * squash]);
  }
  const d = "M" + pts.map((q) => q.join(",")).join(" L");
  return (
    <g>
      <path d={d} pathLength={1} strokeDasharray={`${p} 1`} stroke={C.ink} strokeWidth={w} fill="none" strokeLinejoin="round" strokeLinecap="round" />
      <path d={d} pathLength={1} strokeDasharray={`${p} 1`} stroke={C.windowGlow} strokeWidth={w * 0.25} fill="none" opacity={0.35} transform="translate(0,3)" />
    </g>
  );
};

/** A safety shield badge. Origin = centre. */
const Shield: React.FC<{ s?: number; color?: string }> = ({ s = 1, color = C.teal }) => (
  <g transform={`scale(${s})`}>
    <path d="M0,-50 L40,-36 Q40,22 0,50 Q-40,22 -40,-36 Z" fill={color} />
    <path d="M0,-50 L40,-36 Q40,22 0,50 Z" fill="#000" opacity={0.12} />
    <path d="M-16,0 L-4,14 L18,-14" stroke={C.shirtWhite} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </g>
);

/** A small road sign on a post: a snail (slow) or a rocket (fast). Origin = post foot. */
const RoadSign: React.FC<{ kind: "snail" | "rocket"; s?: number }> = ({ kind, s = 1 }) => (
  <g transform={`scale(${s})`}>
    <rect x={-8} y={-300} width={16} height={300} fill={C.steelDark} />
    <circle cy={-330} r={84} fill={kind === "snail" ? C.mustard : C.royalRed} />
    <circle cy={-330} r={70} fill={C.shirtWhite} />
    {kind === "snail" ? (
      <g transform="translate(0,-322)">
        <path d="M-46,22 L40,22 Q52,22 50,10 L44,4 Q40,16 28,14 Z" fill={C.sage} />
        <circle cx={-4} cy={-4} r={26} fill={C.brownCloth} />
        <path d="M-4,-4 m-14,0 a14,14 0 1,1 14,14 a8,8 0 1,1 -8,-8" stroke={C.mustard} strokeWidth={5} fill="none" />
        <path d="M40,6 L48,-18 M46,6 L58,-14" stroke={C.sage} strokeWidth={5} strokeLinecap="round" />
      </g>
    ) : (
      <g transform="translate(0,-330) rotate(45)">
        <path d="M0,-46 Q18,-26 16,20 L-16,20 Q-18,-26 0,-46 Z" fill={C.steelBlue} />
        <circle cy={-10} r={8} fill={C.screenGlow} />
        <path d="M-16,8 L-28,28 L-16,22 Z M16,8 L28,28 L16,22 Z" fill={C.royalRed} />
        <path d="M-10,22 Q0,48 10,22 Z" fill={C.fire} />
      </g>
    )}
  </g>
);

// ───────────────────────────────────────── S52 the ground cracks; rivals rise (122-126)
const CZ = { mesa: 960, hall: 2000, lab: 2920, twins: 3980, x: 5060 };
const crkK = (T: T) =>
  moves([
    at(0, CZ.mesa, 470, 1.05),
    at(T.find(122, "moment") - 10, CZ.mesa, 420, 1.22, 70),
    at(T.find(122, "ground") - 20, CZ.mesa, 560, 0.95, 50),
    at(T.s(123) - 10, 2360, 430, 0.62, 60),
    at(T.find(124, "researchers") - 10, 2480, 520, 0.95, 60),
    at(T.s(125) - 12, CZ.twins, 470, 0.86, 40),
    at(T.s(126) - 10, CZ.x - 40, 520, 1.0, 40),
  ]);
const Cracks: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = crkK(T);
  const tUn = T.find(122, "untouchable");
  const tGr = T.find(122, "ground");
  const tCr = T.find(122, "began");
  const tCo = T.find(123, "competition");
  const tFi = T.find(123, "fierce");
  const tRe = T.find(124, "researchers");
  const tWo = T.find(124, "worried");
  const tAn = T.find(124, "Anthropic");
  const tGo = T.find(125, "Google");
  const tPo = T.find(125, "poured");
  const tEl = T.find(126, "Elon");
  const tLa = T.find(126, "launched");
  const crack = clamp((f - tCr + 10) / 70);
  const shake = crack * (1 - clamp((f - tCr - 120) / 60)) * Math.sin(f * 1.7) * 4;
  const rivals = E.inOutCubic(clamp((f - tCo + 10) / 70));
  const lab = E.outBack(clamp((f - tAn + 20) / 40));
  const pour = clamp((f - tPo + 10) / 70);
  const twinH = 360 + 420 * E.inOutCubic(clamp((f - tPo) / 90));
  const lever = clamp((f - tLa + 14) / 12);
  const launch = E.inOutCubic(clamp((f - tLa) / 60));
  const sam: Act = { seed: 1001, expr: [[0, "proud"], [tUn, "happy"], [tGr, "curious"], [tCr + 10, "shocked"], [tCr + 90, "nervous"]], gest: [[0, "hips"], [tCr + 10, "sides"], [tCr + 100, "clasp"]], look: [[0, 0.3, -0.1], [tGr, 0, 0.9], [tCr + 100, 0.6, 0]], turn: [[0, 0.1]], hop: [tCr + 6] };
  const walkers = [AX.scientist1, AX.scientist2, AX.founder3, AX.user3];
  const res = (seed: number, i: number): Act => ({ seed, expr: [[0, "nervous"], [tWo, i % 2 ? "sad" : "nervous"], [tAn + 30, "earnest"]], gest: [[0, i === 0 ? "hold" : "rest"], [tAn + 40, i === 0 ? "hold" : "clasp"]], look: [[0, 0.5, 0], [tAn + 40, i % 2 ? -0.4 : 0.4, -0.3]], turn: [[0, 0.3]] });
  const elon: Act = { seed: 1002, expr: [[0, "scheming"], [tLa + 10, "joy"]], gest: [[0, "rest"], [tEl, "hold"], [tLa + 30, "cheer"]], look: [[0, 0.6, -0.2], [tLa, 0.6, -0.8]], turn: [[0, 0.4]], hop: [tLa + 30] };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="ck" focus={1}>
        <Layer depth={0.05} name="sky"><Sky id="ck-sky" mode="dusk" f={f} sun={[1300, 520]} x0={-1600} x1={7600} clouds={7} /></Layer>
        <Layer depth={0.3} name="rivals far">
          {/* distant rival towers rising over the hills: competition turns fierce */}
          {[[700, 520, C.steel], [1150, 680, C.slateBlue], [1650, 600, C.plum], [2150, 740, C.teeCharcoal], [2650, 560, C.steelBlue]].map(([x, h, col], i) => (
            <g key={i} transform={`translate(${x},${820 + (1 - clamp(rivals * 1.4 - i * 0.1)) * (h as number)})`}>
              <Tower w={150 + (i % 2) * 40} h={h as number} color={mixHex(col as string, C.duskTop, 0.45)} lit={0.5} seed={60 + i} night={0.4} />
              <Glow id={`ck-rg${i}`} x={0} y={-(h as number)} r={90} color={C.fire} opacity={0.45 * rivals * (0.6 + 0.4 * Math.sin(f / 9 + i))} />
            </g>
          ))}
        </Layer>
        <Layer depth={0.42} name="hills"><Hills y={800} color={mixHex(C.hillShade, C.duskBottom, 0.35)} seed={121} amp={90} x0={-1600} x1={7600} /><Flock f={f} x0={-1600} x1={7600} y={170} n={6} seed={121} /></Layer>
        <Layer depth={0.65} name="fields">
          <rect x={-1600} y={840} width={10000} height={700} fill={mixHex(C.grass, C.duskBottom, 0.35)} />
          <Countryside f={f} y={850} x0={-1600} x1={8400} seed={122} dusk={1} turbines={false} />
        </Layer>
        <Layer depth={1} name="ground">
          {/* the lab rising behind the researchers: drawn before the ground so it grows out of it */}
          <g transform={`translate(${CZ.lab},880) scale(1,${lab})`}>
            <rect x={-230} y={-360} width={460} height={360} rx={8} fill={C.sandstone} />
            <rect x={-230} y={-360} width={460} height={28} fill={C.sandstoneDark} />
            {[-150, -50, 50, 150].map((x) => <rect key={x} x={x - 30} y={-300} width={60} height={110} rx={8} fill={C.windowGlow} opacity={0.75} />)}
            <rect x={-50} y={-130} width={100} height={130} rx={8} fill={C.woodDark} />
            <g transform="translate(0,-420)"><Shield s={1.1} color={C.teal} /></g>
          </g>
          {/* twin towers fed by a river of coins */}
          {[-110, 110].map((dx, i) => (
            <g key={dx} transform={`translate(${CZ.twins + dx},880)`}>
              <Tower w={190} h={twinH} color={i ? C.slateBlue : C.steelBlue} lit={0.7} seed={80 + i} crown={C.chrome} />
            </g>
          ))}
          {/* the X lab: a black monolith that launches up out of the ground */}
          <g transform={`translate(${CZ.x + 300},${880 + (1 - launch) * 760})`}>
            <rect x={-120} y={-760} width={240} height={760} fill={C.teeBlack} />
            <rect x={-120} y={-760} width={50} height={760} fill="#FFF" opacity={0.06} />
            <rect x={-10} y={-700} width={20} height={600} rx={10} fill={C.screenGlow} opacity={0.75} />
            <Glow id="ck-mono" x={0} y={-400} r={200} color={C.screenGlow} opacity={0.35 * launch} />
          </g>
          <rect x={-1600} y={880} width={9400} height={800} fill={mixHex(C.dirt, C.duskBottom, 0.25)} />
          <rect x={-1600} y={880} width={9400} height={14} fill="#000" opacity={0.12} />
          {launch > 0 && launch < 1 && <Smoke x={CZ.x + 300} y={890} f={f} s={1.6} color={C.cloudShade} n={8} />}
          {/* the mesa Sam stands on */}
          <g transform={`translate(${CZ.mesa + shake},0)`}>
            <Glow id="ck-halo" x={0} y={420} r={380} color={C.windowGlow} opacity={0.5 * (1 - crack * 0.7)} />
            <path d="M-270,905 L-190,700 L190,700 L270,905 Z" fill={C.stone} />
            <path d="M-190,700 L190,700 L184,724 L-184,724 Z" fill={shade(C.stone, 0.12)} />
            <path d="M120,700 L190,700 L270,905 L170,905 Z" fill="#000" opacity={0.12} />
            {/* the mesa's own cracks */}
            <g transform="translate(-30,905)"><Crack seed={3} len={190} ang={-80} p={clamp(crack * 1.6 - 0.2)} w={8} squash={1} /></g>
            <g transform="translate(60,905)"><Crack seed={5} len={150} ang={-100} p={clamp(crack * 1.6 - 0.4)} w={6} squash={1} /></g>
            <Character design={SAM} act={sam} f={f} x={0} y={700} scale={1.12} />
          </g>
          {/* cracks running out across the plain */}
          {[[-170, 1], [-120, 2], [-60, 3], [-15, 4], [20, 5], [60, 6], [120, 7], [170, 8], [200, 9]].map(([a, s], i) => (
            <g key={i} transform={`translate(${CZ.mesa + (i - 4) * 40},${915 + (i % 3) * 20})`}>
              <Crack seed={s} len={420 + rand(s, 2) * 380} ang={a} p={clamp(crack * 1.3 - rand(s, 4) * 0.3)} w={10} />
            </g>
          ))}
          {/* the hall the researchers leave */}
          <g transform={`translate(${CZ.hall},880)`}><Hall f={f} s={0.85} id="ck-h" /></g>
          {walkers.map((d, i) => {
            const w = walker(f, tRe - 20 + i * 12, tAn + 10 + i * 12, CZ.hall + 120 - i * 70, CZ.lab - 330 - i * 120, 1.0);
            return <Character key={d.id} design={d} act={res(1010 + i, i)} f={f} x={w.x} y={905 + (i % 2) * 18} scale={1.0} walk={w.walk} facing={1} rightProp={i === 0 ? <g transform="translate(0,-40)"><Shield s={0.7} /></g> : undefined} />;
          })}
          {/* a pipe pours coins into the twins */}
          <g opacity={fadeIn(f, tGo - 20, 20)}>
            <path d={`M${CZ.twins - 760},120 L${CZ.twins - 420},120 Q${CZ.twins - 330},120 ${CZ.twins - 330},200`} stroke={C.brass} strokeWidth={70} fill="none" />
            <rect x={CZ.twins - 380} y={190} width={100} height={40} rx={8} fill={C.brassDark} />
          </g>
          {Array.from({ length: 30 }, (_, i) => {
            const p = ((f - tPo) / 50 + rand(i, 1)) % 1;
            if (pour <= 0 || f < tPo - 10 + rand(i, 1) * 30) return null;
            const x = tween(p, 0, 1, CZ.twins - 330 + (rand(i, 2) - 0.5) * 40, CZ.twins + (rand(i, 3) - 0.5) * 260);
            const y = 230 + p * (880 - twinH - 260) - 120 * Math.sin(p * Math.PI) + 0 * i;
            return <g key={i} transform={`translate(${x},${y})`} opacity={pour}><Coin r={22} spin={f * 0.3 + i} /></g>;
          })}
          {/* Elon and his launch lever */}
          <g transform={`translate(${CZ.x - 60},905)`}>
            <rect x={-12} y={-150} width={24} height={150} fill={C.steelDark} />
            <rect x={-60} y={-20} width={120} height={20} rx={6} fill={C.steel} />
            <g transform={`translate(0,-150) rotate(${-40 + 80 * lever})`}>
              <rect x={-8} y={-110} width={16} height={110} fill={C.steel} />
              <circle cy={-110} r={22} fill={C.tickerRed} />
            </g>
          </g>
          <Character design={ELON} act={elon} f={f} x={CZ.x - 250} y={905} scale={1.15} />
          <Motes f={f} seed={31} n={16} color={C.windowGlow} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S53 two tribes inside (127-130)
const TZ = 960;
const triK = (T: T) =>
  moves([
    at(0, TZ, 520, 1.15),
    at(T.find(127, "divide") - 20, TZ, 500, 0.92, 60),
    at(T.find(128, "Sam") - 20, TZ, 470, 1.18, 70),
    at(T.find(128, "tribes") - 20, TZ, 500, 0.86, 60),
    at(T.find(129, "slow") - 20, TZ - 560, 520, 1.15, 60),
    at(T.find(130, "ship") - 20, TZ + 560, 520, 1.15, 60),
    at(T.find(130, "capital") - 10, TZ + 760, 480, 1.0, 70),
  ]);
const Tribes: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = triK(T);
  const tDi = T.find(127, "divide");
  const tEm = T.find(128, "email");
  const tSa = T.find(128, "Sam");
  const tTr = T.find(128, "tribes");
  const tSl = T.find(129, "slow");
  const tSf = T.find(129, "safety");
  const tSh = T.find(130, "ship");
  const tFa = T.find(130, "faster");
  const tRa = T.find(130, "raise");
  const split = E.inOutCubic(clamp((f - tDi + 10) / 70));
  const gap = split * 120;
  const mail = clamp((f - tEm + 10) / 50);
  const flags = popIn(f, tTr - 10, 24);
  const box = clamp((f - tSh) / 90);
  const coins = Math.floor(clamp((f - tRa + 10) / 60) * 9);
  const slowT = clamp((f - tSl) / 400);
  const samA: Act = { seed: 1101, expr: [[0, "neutral"], [tDi, "nervous"], [tSa, "earnest"], [tTr, "nervous"]], gest: [[0, "rest"], [tSa, "explain"], [tTr, "presentL"], [tTr + 40, "sides"]], look: [[0, 0, 0], [tSa, 0, 0], [tTr + 20, -0.7, 0], [tTr + 60, 0.7, 0]], turn: [[0, 0]] };
  const left = [AX.scientist1, AX.scientist2, AX.board3];
  const right = [AX.founder1, AX.founder4, AX.exec2];
  const slowA = (seed: number, i: number): Act => ({ seed, expr: [[0, "neutral"], [tDi + i * 6, "curious"], [tSl, "earnest"], [tSf, "curious"]], gest: [[0, "think"], [tSl + i * 8, i === 1 ? "show" : "think"], [tSf + 20, i === 2 ? "fold" : "think"]], look: [[0, 0.5, 0], [tSl, 0.2, 0.4]], turn: [[0, 0.3]] });
  const fastA = (seed: number, i: number): Act => ({ seed, expr: [[0, "neutral"], [tDi + i * 6, "curious"], [tSh, "joy"], [tRa, "proud"]], gest: [[0, "rest"], [tSh + i * 6, i === 2 ? "fist" : "carry"], [tRa + 10, i === 0 ? "cheer" : "point"]], look: [[0, -0.5, 0], [tSh, 0.5, 0]], turn: [[0, -0.3], [tSh, 0.3]] });
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="tb" focus={1}>
        <Layer depth={0.05} name="sky">
          <Sky id="tb-sky" mode="day" f={f} x0={-1800} x1={5200} clouds={4} />
        </Layer>
        <Layer depth={0.4} name="far">
          <Hills y={600} color={mixHex(C.hill, C.skyDayBottom, 0.3)} seed={78} amp={70} x0={-1800} x1={5200} />
        </Layer>
        <Layer depth={0.85} name="room">
          <RoomBack id="tbw" f={f} wall={C.wallCream} panels="glass" lamps={5} x0={-900} x1={3000} wins={[{ x: 120, y: 90, w: 520, h: 380, cols: 3, rows: 2 }, { x: 1280, y: 90, w: 520, h: 380, cols: 3, rows: 2 }]}>
            {/* the two halves of the wall take on their tribe's colour */}
            <rect x={-900} y={0} width={1860 - gap * 0.5} height={700} fill={C.teal} opacity={0.18 * split} />
            <rect x={960 + gap * 0.5} y={0} width={2040} height={700} fill={C.coralBlouse} opacity={0.18 * split} />
            <Dress theme="startup" f={f} id="tb-d" x0={-900} x1={3000} seed={16} clear={[[100, 1820]]} />
            <Radiator x={380} />
            <Radiator x={1540} />
          </RoomBack>
        </Layer>
        <Layer depth={0.92} name="floor"><RoomFloor id="tbf" color={C.wood} dark={C.woodDark} kind="boards" /></Layer>
        <Layer depth={1} name="action">
          {/* the floor splits down the middle */}
          <path d={`M${TZ - gap * 0.12},700 L${TZ - gap * 0.3 - 10},760 L${TZ - gap * 0.18},820 L${TZ - gap * 0.4 - 14},900 L${TZ - gap * 0.36 - 10},880 L${TZ + gap * 0.4 + 10},880 L${TZ + gap * 0.22},820 L${TZ + gap * 0.32 + 12},760 L${TZ + gap * 0.12},700 Z`} fill={C.nightTop} opacity={split} />
          <path d={`M${TZ - gap * 0.12},700 L${TZ - gap * 0.3 - 10},760 L${TZ - gap * 0.18},820 L${TZ - gap * 0.4 - 14},900 L${TZ - gap * 0.36 - 10},880`} stroke={C.woodLight} strokeWidth={5} fill="none" opacity={0.6 * split} />
          <g transform={`translate(${TZ + 90},712)`}><Crack seed={41} len={720} ang={84} p={split} w={12} squash={1} /></g>
          {/* slow side: a snail sign, a desk of research, a microscope */}
          <g transform={`translate(${-gap * 0.5},0)`}>
            <g transform="translate(-140,905)"><RoadSign kind="snail" s={0.9} /></g>
            <Table3D x={TZ - 560} y={860} w={420} h={110} color={C.woodDark} top={C.wood} />
            <g transform={`translate(${TZ - 640},800)`}>
              <rect x={-14} y={-90} width={28} height={90} fill={C.steel} />
              <rect x={-50} y={-10} width={100} height={14} rx={6} fill={C.steelDark} />
              <rect x={-8} y={-130} width={40} height={60} rx={8} fill={C.steelBlue} transform="rotate(-20)" />
            </g>
            <g transform={`translate(${TZ - 470},790)`}>{[0, 1, 2].map((i) => <rect key={i} x={-60 + i * 6} y={-i * 14} width={120} height={14} rx={3} fill={[C.paper, C.parchment, C.paperShade][i]} />)}</g>
            <g transform={`translate(${TZ - 560},560) scale(${popIn(f, tSf - 10, 24)})`}><Shield s={1.3} /></g>
            {/* an hourglass of slow sand */}
            <g transform={`translate(${TZ - 360},770)`}>
              <path d="M-30,-70 L30,-70 L4,-35 L30,0 L-30,0 L-4,-35 Z" fill={C.chrome} opacity={0.6} />
              <path d={`M${-22 * (1 - slowT)},-64 L${22 * (1 - slowT)},-64 L0,-37 Z`} fill={C.mustard} />
              <path d={`M-26,-4 L26,-4 L${4 + 10 * slowT},-${4 + 26 * slowT} L-${4 + 10 * slowT},-${4 + 26 * slowT} Z`} fill={C.mustard} />
            </g>
            {left.map((d, i) => (
              <g key={d.id} transform={`translate(${-60 * split},0)`}>
                <Character design={d} act={slowA(1110 + i, i)} f={f} x={TZ - 820 + i * 170} y={905 + (i % 2) * 20} scale={1.05} />
              </g>
            ))}
            {/* team pennant */}
            <g transform={`translate(${TZ - 230},905) scale(${flags})`}>
              <rect x={-4} y={-300} width={8} height={300} fill={C.steelDark} />
              <path d={`M4,-300 L${120 + 6 * Math.sin(f / 8)},-270 L4,-240 Z`} fill={C.teal} />
            </g>
          </g>
          {/* fast side: a rocket sign, boxes that shoot down a chute, a growing coin stack */}
          <g transform={`translate(${gap * 0.5},0)`}>
            <g transform="translate(2470,905)"><RoadSign kind="rocket" s={0.9} /></g>
            <g transform={`translate(${TZ + 230},905) scale(${flags})`}>
              <rect x={-4} y={-300} width={8} height={300} fill={C.steelDark} />
              <path d={`M-4,-300 L${-120 - 6 * Math.sin(f / 8)},-270 L-4,-240 Z`} fill={C.coralBlouse} />
            </g>
            {/* a launch chute */}
            <path d={`M${TZ + 860},880 L${TZ + 1240},560 L${TZ + 1300},600 L${TZ + 920},905 Z`} fill={C.steel} />
            {[0, 1, 2].map((i) => {
              const p = (box * 2.2 + i * 0.33) % 1;
              return box > 0 ? (
                <g key={i} transform={`translate(${tween(p, 0, 1, TZ + 900, TZ + 1270)},${tween(p, 0, 1, 860, 540)})`} opacity={clamp(Math.min(p * 6, (1 - p) * 6))}>
                  <rect x={-34} y={-50} width={68} height={50} rx={6} fill={C.brownCloth} />
                  <rect x={-34} y={-30} width={68} height={8} fill={C.mustard} />
                  <path d="M-70,-30 L-46,-30 M-80,-14 L-46,-14" stroke={C.shirtWhite} strokeWidth={5} strokeLinecap="round" opacity={0.7} />
                </g>
              ) : null;
            })}
            <g transform={`translate(${TZ + 1380},905)`}><CoinStack n={coins} r={62} /></g>
            {right.map((d, i) => (
              <g key={d.id} transform={`translate(${60 * split},0)`}>
                <Character design={d} act={fastA(1120 + i, i)} f={f} x={TZ + 380 + i * 170} y={905 + (i % 2) * 20} scale={1.05} />
              </g>
            ))}
          </g>
          {/* Sam in the middle, on the crack, with the email he wrote */}
          <g transform={`translate(${TZ + 160 - 280 * E.inOutCubic(mail)},${560 - 180 * Math.sin(mail * Math.PI)}) rotate(${-10 + 20 * mail})`} opacity={clamp(mail * 4) * (1 - fadeIn(f, tTr + 40, 30))}><Mail s={1.1} /></g>
          <Character design={SAM} act={samA} f={f} x={TZ} y={905} scale={1.15} />
          <Motes f={f} seed={33} n={12} color={C.windowGlow} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S54 pitching chips in the desert; courting a designer; the board watches (131-132)
const PZ = [960, 3600, 6200];
const pitK = (T: T) =>
  moves([
    at(0, PZ[0], 500, 1.0),
    at(T.find(131, "pitching") - 20, PZ[0] + 80, 480, 1.12, 60),
    at(T.find(131, "chips") - 20, PZ[0] + 160, 450, 1.25, 50),
    at(T.find(131, "courting") - 8, PZ[1], 500, 1.05, 34),
    at(T.find(131, "Jony") - 20, PZ[1] + 60, 470, 1.18, 60),
    at(T.s(132) - 8, PZ[2], 500, 1.0, 34),
    at(T.find(132, "fast") - 20, PZ[2] + 180, 500, 0.95, 60),
    at(T.find(132, "telling") - 20, PZ[2] + 420, 480, 1.04, 70),
  ]);
const Pitching: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = pitK(T);
  const tPi = T.find(131, "pitching");
  const tFu = T.find(131, "funds");
  const tCh = T.find(131, "chips");
  const tCo = T.find(131, "courting");
  const tJo = T.find(131, "Jony");
  const tHa = T.find(131, "hardware");
  const tBo = T.find(132, "board");
  const tMo = T.find(132, "moving");
  const tTe = T.find(132, "telling");
  const tDi = T.find(132, "different");
  const chip = popIn(f, tCh - 16, 24);
  const sketch = clamp((f - tJo + 20) / 60);
  const zip = clamp((f - tMo + 10) / 150);
  const samP: Act = { seed: 1201, expr: [[0, "earnest"], [tFu, "happy"], [tCh, "proud"]], gest: [[0, "explain"], [tCh - 16, "show"]], look: [[0, 0.6, 0], [tCh, 0.4, -0.3]], turn: [[0, 0.3]] };
  const inv = (seed: number, i: number): Act => ({ seed, expr: [[0, "curious"], [tCh + i * 10, "happy"]], gest: [[0, i ? "clasp" : "think"], [tCh + 20, i ? "fold" : "point"]], look: [[0, -0.6, 0], [tCh, -0.4, -0.3]], turn: [[0, -0.3]] });
  const samI: Act = { seed: 1202, expr: [[0, "happy"], [tJo, "joy"]], gest: [[0, "explain"], [tJo + 30, "presentL"], [tHa, "explainHi"]], look: [[0, 0.6, 0], [tJo + 30, 0.3, 0.3]], turn: [[0, 0.3]] };
  const ive: Act = { seed: 1203, expr: [[0, "curious"], [tJo + 20, "happy"]], gest: [[0, "think"], [tJo, "explain"], [tHa, "show"]], look: [[0, -0.6, 0], [tJo + 10, -0.2, 0.4]], turn: [[0, -0.2]] };
  const brd = (seed: number, i: number): Act => ({ seed, expr: [[0, "neutral"], [tBo + i * 8, "curious"], [tMo + i * 10, "nervous"], [tDi + i * 8, "angry"]], gest: [[0, "clasp"], [tMo + i * 10, i === 1 ? "think" : "fold"], [tDi + 20, i === 0 ? "point" : i === 1 ? "shrug" : "fold"]], look: [[0, 0.7, 0], [tMo, 0.8, 0]], turn: [[0, 0.4]] });
  // Sam zips between three listeners, telling each a different thing
  const lx = [PZ[2] + 420, PZ[2] + 760, PZ[2] + 1100];
  const hop = zip * 3;
  const seg = Math.min(2, Math.floor(hop));
  const sx = tween(E.inOutCubic(clamp(hop - seg)), 0, 1, seg === 0 ? PZ[2] + 200 : lx[seg - 1] - 175, lx[seg] - 175);
  const samZ: Act = { seed: 1204, expr: [[0, "earnest"], [tMo, "happy"]], gest: [[0, "explain"], [tTe, "explainHi"]], look: [[0, 0.6, 0]], turn: [[0, 0.4]] };
  const lis = (seed: number): Act => ({ seed, expr: [[0, "curious"], [tTe, "happy"]], gest: [[0, "clasp"]], look: [[0, -0.6, 0]], turn: [[0, -0.3]] });
  const shapes = [C.chartUp, C.royalRed, C.mustard];
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="pt" focus={1}>
        <Layer depth={0.05} name="sky"><Sky id="pt-sky" mode="day" f={f} sun={[1500, 170]} x0={-1600} x1={9600} clouds={5} /></Layer>
        <Layer depth={0.35} name="dunes">
          <Hills y={760} color={mixHex(C.sandstone, C.skyDayBottom, 0.35)} seed={131} amp={70} x0={-1600} x1={4200} />
          {/* a far glass skyline across the desert */}
          {[[1240, 420], [1340, 560], [1440, 380], [1560, 480]].map(([x, h], i) => (
            <g key={i} transform={`translate(${x},770)`}><Tower w={80} h={h} color={mixHex(C.screenBlue, C.skyDayBottom, 0.4)} lit={0.2} seed={140 + i} /></g>
          ))}
        </Layer>
        <Layer depth={1} name="ground">
          {/* zone A: desert pitch */}
          <Palm x={PZ[0] - 760} y={890} s={1.1} f={f} seed={3} />
          <Palm x={PZ[0] + 820} y={890} s={0.95} f={f} seed={5} lean={-0.1} />
          <rect x={-1600} y={880} width={3800} height={800} fill={C.sandstone} />
          <path d="M-1600,880 Q-400,860 800,890 T2200,880 L2200,900 L-1600,900 Z" fill={C.sandstoneDark} opacity={0.4} />
          {Array.from({ length: 40 }, (_, i) => <ellipse key={`dn${i}`} cx={-1600 + rand(i, 7) * 3800} cy={950 + rand(i, 8) * 200} rx={30 + rand(i, 9) * 60} ry={4} fill={C.sandstoneDark} opacity={0.35} />)}
          <GroundDetail f={f} x0={-1600} x1={2200} y0={960} y1={1140} seed={133} n={40} flowers={false} />
          <g transform={`translate(${PZ[0] + 40},905)`}>
            <path d="M-180,-60 L180,-60 L200,0 L-200,0 Z" fill={C.chrome} opacity={0.15} />
          </g>
          <Character design={SAM} act={samP} f={f} x={PZ[0] - 220} y={905} scale={1.2} rightProp={<g transform={`translate(0,-60) scale(${0.6 * chip})`}><Chip glow={1} /></g>} />
          <Character design={AX.exec2} act={inv(1210, 0)} f={f} x={PZ[0] + 260} y={905} scale={1.2} facing={-1} />
          <Character design={AX.exec1} act={inv(1211, 1)} f={f} x={PZ[0] + 470} y={920} scale={1.15} facing={-1} />
          {/* chips fanning out over their heads */}
          {[0, 1, 2, 3, 4].map((i) => {
            const o = popIn(f, tCh + 10 + i * 8, 24);
            return <g key={i} transform={`translate(${PZ[0] - 60 + i * 120},${280 - Math.sin((i / 4) * Math.PI) * 60}) scale(${0.45 * o})`}><Chip glow={0.6} /></g>;
          })}
          {/* zone B: a design studio, white and quiet */}
          <rect x={PZ[1] - 1300} y={-400} width={2600} height={1280} fill={C.shirtWhite} />
          <rect x={PZ[1] - 1300} y={700} width={2600} height={180} fill={C.chrome} opacity={0.5} />
          <rect x={PZ[1] - 1300} y={880} width={2600} height={800} fill={shade(C.chrome, 0.1)} />
          {[-700, -300, 300, 700].map((x) => <rect key={x} x={PZ[1] + x - 8} y={-400} width={16} height={1100} fill={C.chrome} opacity={0.35} />)}
          <LightPool id="pt-lp" x={PZ[1]} y={880} rx={700} ry={60} color={C.windowGlow} o={0.3} />
          {/* the sketch board: a pebble of a device drawing itself */}
          <g transform={`translate(${PZ[1] + 40},380)`}>
            <rect x={-260} y={-190} width={520} height={380} rx={14} fill={C.paper} />
            <rect x={-260} y={-190} width={520} height={380} rx={14} fill="none" stroke={C.paperShade} strokeWidth={6} />
            <path d="M-60,-95 L60,-95 Q150,-95 150,0 Q150,95 60,95 L-60,95 Q-150,95 -150,0 Q-150,-95 -60,-95 Z" pathLength={1} strokeDasharray={`${sketch} 1`} stroke={C.inkSoft} strokeWidth={8} fill="none" />
            <ellipse cx={0} cy={0} rx={150} ry={95} fill={C.chrome} opacity={0.35 * clamp(sketch * 2 - 1)} />
            <circle cx={0} cy={0} r={22} fill={C.screenGlow} opacity={clamp(sketch * 2 - 1)} />
            <path d="M-210,140 L-120,140 M-210,160 L-150,160" stroke={C.paperShade} strokeWidth={6} strokeLinecap="round" opacity={sketch} />
          </g>
          <rect x={PZ[1] - 8} y={570} width={16} height={310} fill={C.steel} />
          <Character design={SAM} act={samI} f={f} x={PZ[1] - 380} y={905} scale={1.2} />
          <Character design={IVE} act={ive} f={f} x={PZ[1] + 400} y={905} scale={1.2} facing={-1} />
          {/* zone C: the board watches from behind glass while Sam zips between people */}
          <rect x={PZ[2] - 1400} y={-400} width={2900} height={1280} fill={C.wallBlue} />
          <rect x={PZ[2] - 1400} y={880} width={2900} height={800} fill={C.floorDark} />
          <g transform={`translate(${PZ[2] - 560},0)`}>
            {/* a glass box room on the left */}
            <rect x={-330} y={330} width={660} height={575} fill={C.screenBlue} opacity={0.18} />
            <rect x={-330} y={330} width={660} height={20} fill={C.chrome} />
            <rect x={-330} y={330} width={14} height={575} fill={C.chrome} />
            <rect x={316} y={330} width={14} height={575} fill={C.chrome} />
            <Table3D x={0} y={860} w={520} h={110} color={C.woodDeep} top={C.woodDark} />
            {[AX.board1, AX.board2, AX.board3].map((d, i) => (
              <Character key={d.id} design={d} act={brd(1220 + i, i)} f={f} x={-200 + i * 190} y={840} scale={0.95} />
            ))}
            <path d="M-330,350 L330,350 L330,905 L-330,905 Z" fill={C.shirtWhite} opacity={0.07} />
            <path d="M-200,350 L-60,350 L-280,905 L-330,905 L-330,640 Z" fill={C.shirtWhite} opacity={0.1} />
          </g>
          {/* Sam's trail and three listeners, each told a different thing */}
          {zip > 0 && zip < 1 && [0, 1, 2].map((i) => <rect key={i} x={sx - 200 - i * 40} y={600 + i * 70} width={140 - i * 30} height={10} rx={5} fill={C.shirtWhite} opacity={0.4} />)}
          {[AX.user1, AX.founder2, AX.exec3].map((d, i) => {
            const told = popIn(f, tTe + i * 22, 22);
            return (
              <g key={d.id}>
                <Character design={d} act={lis(1230 + i)} f={f} x={lx[i]} y={905} scale={1.05} facing={-1} />
                <g transform={`translate(${lx[i]},${330}) scale(${told})`}>
                  <ChatBubble w={150} h={110} f={f} color={C.paper} />
                  <g transform="translate(0,-8)">
                    {i === 0 && <circle r={26} fill={shapes[0]} />}
                    {i === 1 && <rect x={-24} y={-24} width={48} height={48} rx={6} fill={shapes[1]} />}
                    {i === 2 && <path d="M0,-30 L28,22 L-28,22 Z" fill={shapes[2]} />}
                  </g>
                </g>
              </g>
            );
          })}
          <Character design={SAM} act={samZ} f={f} x={sx} y={905} scale={1.05} walk={{ phase: sx / 120, amt: zip > 0 && zip < 1 ? 1 : 0 }} />
          <Motes f={f} seed={35} n={12} color={C.windowGlow} />
        </Layer>
      </Camera>
      <Overlay>
        <Tag f={f} at={tJo - 6} hold={tHa - tJo + 60} text="Jony Ive" k={k} {...headAt(PZ[1] + 400, 905, 1.2)} dx={1} dy={0} r={110} />
      </Overlay>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S55 they pull the plug (133)
const plgK = (T: T) =>
  moves([
    at(0, 960, 540, 1.0),
    at(T.find(133, "Friday") - 20, 860, 520, 1.12, 60),
    at(T.find(133, "pulled") - 20, 1060, 560, 1.22, 40),
  ]);
const Plug: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = plgK(T);
  const tQu = T.find(133, "quiet");
  const tFr = T.find(133, "Friday");
  const tPu = T.find(133, "pulled");
  const pull = E.inOutCubic(clamp((f - tPu + 6) / 22));
  const dark = clamp((f - tPu - 10) / 16);
  const flick = f > tPu + 6 && f < tPu + 26 ? (Math.sin(f * 2.3) > 0 ? 0.5 : 0) : 0;
  const light = (1 - dark) * (1 - flick);
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="pg" focus={1}>
        <Layer depth={0.05} name="sky">
          <Sky id="pg-sky" mode="day" f={f} x0={-1800} x1={5200} clouds={4} />
          <rect x={-1800} y={-600} width={7000} height={2400} fill={C.nightTop} opacity={0.3 + 0.6 * dark} />
        </Layer>
        <Layer depth={0.4} name="far">
          <Hills y={600} color={mixHex(C.hill, C.skyDayBottom, 0.3)} seed={49} amp={70} x0={-1800} x1={5200} />
        </Layer>
        <Layer depth={0.85} name="room">
          <RoomBack id="pgw" f={f} wall={C.wallGreen} panels="wainscot" lamps={4} night={0.3 + 0.6 * dark} x0={-900} x1={3000} wins={[{ x: 140, y: 90, w: 440, h: 380, cols: 2, rows: 2 }]}>
            {/* the calendar: a Friday in November ringed */}
            <g transform="translate(760,300)" opacity={fadeIn(f, tQu - 20, 24)}>
              <CalendarGrid w={220} h={240} crossed={15} ring={16} color={C.mapleDark} />
            </g>
            {/* the wall socket */}
            <g transform="translate(1180,560)">
              <rect x={-70} y={-90} width={140} height={180} rx={16} fill={C.paper} />
              <rect x={-14} y={-50} width={10} height={34} rx={4} fill={C.ink} />
              <rect x={6} y={-50} width={10} height={34} rx={4} fill={C.ink} />
            </g>
            <Dress theme="home" f={f} id="pg-d" x0={-900} x1={3000} seed={17} clear={[[120, 600], [630, 890], [1090, 1280]]} night={0.3 + 0.6 * dark} />
            <FloorPlant x={980} f={f} seed={17} kind="snake" pot={C.brick} s={0.85} />
          </RoomBack>
        </Layer>
        <Layer depth={0.92} name="floor"><RoomFloor id="pgf" color={C.wood} dark={C.woodDark} kind="boards" night={0.2 + 0.5 * dark} /></Layer>
        <Layer depth={1} name="action">
          {/* autumn leaves drifting past the window */}
          {Array.from({ length: 8 }, (_, i) => {
            const p = ((f / 240 + rand(i, 1)) % 1);
            return <ellipse key={i} cx={160 + rand(i, 2) * 440 + 40 * Math.sin(f / 30 + i)} cy={80 + p * 400} rx={12} ry={7} fill={[C.maple, C.mapleGold, C.mapleDark][i % 3]} transform={`rotate(${f * 2 + i * 40},${160 + rand(i, 2) * 440},${80 + p * 400})`} opacity={0.85 * (1 - dark * 0.6)} />;
          })}
          {/* the lit hall on a side table, fed by the cord */}
          <Table3D x={1720} y={880} w={380} h={180} color={C.woodDark} top={C.wood} />
          <g transform="translate(1720,700)">
            <g transform="scale(0.42)"><Hall f={f} id="pg-h" /></g>
            <Glow id="pg-hg" x={0} y={-160} r={260} color={C.windowGlow} opacity={0.5 * light} />
          </g>
          <rect x={1560} y={300} width={320} height={400} fill={C.nightTop} opacity={0.55 * dark} />
          {/* the cord from the socket to the hall */}
          <path d={`M${1180 + pull * 40},${560 + 140 * pull} Q1300,880 1520,860 T1700,700`} stroke={C.ink} strokeWidth={12} fill="none" />
          {/* the plug, pulled out by a hand */}
          <g transform={`translate(${1180 + 300 * pull},${560 + 60 * pull}) rotate(${20 * pull})`}>
            <rect x={-40} y={-50} width={80} height={100} rx={14} fill={C.teeCharcoal} />
            <rect x={-14} y={-70} width={10} height={24} fill={C.brass} />
            <rect x={6} y={-70} width={10} height={24} fill={C.brass} />
            {/* the hand */}
            <g transform="translate(46,0)">
              <rect x={0} y={-50} width={260} height={90} rx={30} fill={C.suitCharcoal} />
              <rect x={-10} y={-52} width={34} height={96} rx={12} fill={C.shirtWhite} />
              <path d="M-12,-46 Q-60,-46 -60,-10 Q-60,30 -20,36 L0,36 Z" fill={C.skinPale[1]} />
              {[-30, -12, 6, 24].map((y) => <rect key={y} x={-70} y={y - 6} width={46} height={16} rx={8} fill={C.skinPale[2]} />)}
            </g>
          </g>
          {/* sparks as it comes out */}
          {pull > 0 && pull < 0.6 && [0, 1, 2, 3, 4].map((i) => (
            <path key={i} d={`M1180,560 l${Math.cos(i * 1.3) * 50},${Math.sin(i * 1.3) * 50}`} stroke={C.windowGlow} strokeWidth={6} strokeLinecap="round" opacity={1 - pull / 0.6} />
          ))}
          <Motes f={f} seed={37} n={10} color={C.windowGlow} />
        </Layer>
      </Camera>
      <AbsoluteFill style={{ background: C.nightTop, opacity: 0.45 * dark }} />
    </AbsoluteFill>
  );
};

export const CH10: EShot[] = [
  { id: "cracks", first: 122, trans: () => ({ type: "iris", dur: 40, x: 960, y: 520, feather: 90 }), render: (f, T) => <Cracks f={f} T={T} /> },
  { id: "tribes", first: 127, trans: () => ({ type: "whip", dur: 26, dir: 1 }), render: (f, T) => <Tribes f={f} T={T} /> },
  { id: "pitching", first: 131, trans: () => ({ type: "whip", dur: 26, dir: -1 }), render: (f, T) => <Pitching f={f} T={T} /> },
  { id: "plug", first: 133, trans: () => ({ type: "whip", dur: 26, dir: 1 }), render: (f, T) => <Plug f={f} T={T} /> },
];
export { RoadSign, Shield, Crack };
