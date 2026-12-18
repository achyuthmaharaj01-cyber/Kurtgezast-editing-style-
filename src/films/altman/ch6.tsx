// Chapter 6: a shared fear, the founding counterweight, the nonprofit, the compute wall. Sentences 73-84.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Camera, Layer } from "../../components/camera/Camera";
import { Character } from "../../components/character/Character";
import { Act } from "../../components/character/types";
import { Glow, Motes } from "../../components/fx/fx";
import { Coin, CoinStack } from "../../components/props/biz";
import { Hills, Sky, Skyline, Smoke } from "../../sets/kit";
import { C } from "../../style/tokens";
import { E, clamp, mixHex, rand, shade, spr, tween } from "../../lib/anim";
import { EShot, walker } from "./shot";
import { T, at, moves } from "./tl";
import { Overlay, Tag, headAt } from "../buffett/sets";
import { AX, BROCKMAN, ELON, ILYA, SAM } from "./cast";
import { Haze, LightPool, Rack, Table3D } from "../jensen/world";
import { NightSky, RoomBack, RoomFloor } from "../elon/sets";
import { Orb } from "../elon/ch10";
import { Countryside, Dress, Flock, GroundDetail, Pavement, Plane, WallLight } from "./dress";
import { Balance, DataHall, Tower, fadeIn, popIn } from "./props";

/** A storm cloud of worry. Origin = centre. */
const Worry: React.FC<{ f: number; s?: number; o?: number }> = ({ f, s = 1, o = 1 }) => (
  <g transform={`scale(${s})`} opacity={o}>
    {[[-120, 10, 90], [-40, -30, 110], [70, -10, 100], [150, 20, 70], [0, 30, 90]].map(([x, y, r], i) => (
      <circle key={i} cx={x + 6 * Math.sin(f / 30 + i)} cy={y} r={r} fill={i % 2 ? C.stormTop : shade(C.stormTop, -0.1)} />
    ))}
    {[-60, 40].map((x, i) => (
      <path key={i} d={`M${x},90 l-14,40 l16,0 l-10,40`} stroke={C.windowGlow} strokeWidth={6} fill="none" strokeLinejoin="round" opacity={0.5 + 0.5 * Math.sin(f / 7 + i * 2)} />
    ))}
  </g>
);

/** A small lab building with a glowing mind inside. Origin = base centre. */
const SmallLab: React.FC<{ f: number; s?: number; glow?: number; id: string }> = ({ f, s = 1, glow = 1, id }) => (
  <g transform={`scale(${s})`}>
    <ellipse cx={0} cy={4} rx={200} ry={16} fill="#000" opacity={0.25} />
    <rect x={-170} y={-230} width={340} height={230} rx={10} fill={C.wallCream} />
    <path d="M-195,-226 L0,-340 L195,-226 Z" fill={C.roofSlate} />
    <rect x={-120} y={-180} width={240} height={130} rx={10} fill={C.nightTop} />
    <g transform="translate(0,-115)"><Orb r={44} f={f} /></g>
    <Glow id={id} x={0} y={-115} r={160} color={C.screenGlow} opacity={0.4 * glow} />
    <rect x={-30} y={-50} width={60} height={50} rx={6} fill={C.woodDark} />
  </g>
);

// ───────────────────────────────────────── S34 a shared fear (73-75)
const FZ = [960, 4500];
const fearK = (T: T) =>
  moves([
    at(0, FZ[0], 600, 1.08),
    at(T.find(73, "gathered") - 20, FZ[0], 560, 1.2, 70),
    at(T.find(73, "fear") - 10, FZ[0], 470, 1.08, 60),
    at(T.s(74) - 10, FZ[1] - 300, 500, 0.92, 30),
    at(T.find(75, "monopolize") - 20, FZ[1] - 120, 470, 0.88, 80),
    at(T.find(75, "matches") - 20, FZ[1] + 60, 470, 0.95, 70),
  ]);
const Fear: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = fearK(T);
  const tGa = T.find(73, "gathered");
  const tFe = T.find(73, "fear");
  const tBo = T.find(74, "bought");
  const tWo = T.find(75, "worried");
  const tMo = T.find(75, "monopolize");
  const tMa = T.find(75, "matches");
  const tBe = T.find(75, "beats");
  const cloud = fadeIn(f, tFe - 20, 40);
  const grab = E.inOutCubic(clamp((f - tBo + 20) / 70));
  const gulp = E.inOutCubic(clamp((f - tMo) / 50));
  const grow = E.inOutCubic(clamp((f - tMa) / 90));
  const guests = [AX.exec1, AX.founder2, AX.scientist1, AX.exec3, AX.founder1];
  const gx = [520, 760, 1240, 1480];
  const guest = (seed: number, d: number): Act => ({ seed, expr: [[0, "happy"], [tGa + d, "curious"], [tFe + d, "nervous"]], gest: [[0, "clasp"], [tGa + d, d % 2 ? "explain" : "think"], [tFe + d, "clasp"]], look: [[0, d % 2 ? -0.5 : 0.5, 0], [tFe, 0, -0.8]], turn: [[0, d % 2 ? -0.3 : 0.3]] });
  const sam: Act = { seed: 601, expr: [[0, "earnest"], [tFe, "nervous"]], gest: [[0, "explain"], [tFe, "think"]], look: [[0, 0.3, 0], [tFe, 0, -0.8]], turn: [[0, 0]] };
  const watch = (seed: number, d: number): Act => ({ seed, expr: [[0, "curious"], [tMo + d, "shocked"], [tBe, "nervous"]], gest: [[0, "rest"], [tMo + d, "sides"], [tBe, "clasp"]], look: [[0, 0.3, -0.8], [tMa, 0.6, -0.8]], turn: [[0, 0.2]] });
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="fe" focus={1}>
        <Layer depth={0.05} name="sky">
          <Sky id="fe-sky" mode="storm" f={f} x0={-1400} x1={7600} clouds={9} />
        </Layer>
        <Layer depth={0.4} name="city">
          <g transform="translate(1500,0)"><Skyline y={860} seed={23} color={mixHex(C.steelBlue, C.stormTop, 0.4)} f={f} hmin={160} hmax={420} /></g>
          <Haze id="fe-hz" y0={560} y1={880} color={C.stormTop} o={0.4} />
        </Layer>
        <Layer depth={0.85} name="room">
          {/* zone A: a winter dining room */}
          <RoomBack id="few" f={f} wall={C.wallGreen} panels="wainscot" lamps={0} night={0.45} x0={-900} x1={2400} wins={[{ x: 380, y: 60, w: 380, h: 360, cols: 2, rows: 2 }, { x: 1160, y: 60, w: 380, h: 360, cols: 2, rows: 2 }]}>
            {Array.from({ length: 40 }, (_, i) => (
              <circle key={i} cx={380 + (i % 2) * 780 + rand(i, 1) * 380} cy={60 + ((f * (1 + rand(i, 2)) + rand(i, 3) * 360) % 360)} r={4 + 3 * rand(i, 4)} fill={C.shirtWhite} opacity={0.8} />
            ))}
            {/* a chandelier */}
            <g transform="translate(960,40)">
              <rect x={-3} y={0} width={6} height={80} fill={C.brassDark} />
              <path d="M-140,100 Q0,160 140,100" stroke={C.brass} strokeWidth={10} fill="none" />
              {[-140, -70, 0, 70, 140].map((x) => <g key={x}><circle cx={x} cy={x === 0 ? 132 : Math.abs(x) === 70 ? 124 : 100} r={14} fill={C.windowGlow} /></g>)}
              <Glow id="fe-ch" x={0} y={120} r={340} color={C.windowGlow} opacity={0.35} />
            </g>
          </RoomBack>
        </Layer>
        <Layer depth={0.92} name="floor"><RoomFloor id="fef" color={C.woodLight} dark={C.wood} kind="carpet" night={0.3} x0={-900} x1={2400} /></Layer>
        <Layer depth={1} name="action">
          {/* zone A: dinner table */}
          {guests.slice(0, 4).map((d, i) => <Character key={d.id} design={d} act={guest(602 + i, i * 6)} f={f} x={gx[i]} y={830} scale={1.05} legs={false} facing={i < 2 ? 1 : -1} />)}
          <Character design={SAM} act={sam} f={f} x={1000} y={830} scale={1.05} legs={false} />
          <Table3D x={1000} y={930} w={1360} d={140} h={190} color={C.woodDeep} top={C.paper}>
            {[-480, -240, 0, 240, 480].map((x, i) => (
              <g key={i} transform={`translate(${x},-60)`}>
                <ellipse rx={56} ry={14} fill={C.shirtWhite} />
                <ellipse rx={36} ry={8} fill={C.chrome} />
                <rect x={60} y={-60} width={10} height={56} fill={C.chrome} opacity={0.8} />
                <path d="M54,-60 L76,-60 L72,-36 L58,-36 Z" fill={C.royalRed} opacity={0.7} />
              </g>
            ))}
            {[-360, 120].map((x) => <g key={x} transform={`translate(${x},-80)`}><rect x={-8} y={-80} width={16} height={80} fill={C.shirtWhite} /><ellipse cy={-92} rx={10} ry={18} fill={C.windowGlow} opacity={0.85 + 0.15 * Math.sin(f / 5 + x)} /></g>)}
          </Table3D>
          <g transform={`translate(1000,${300 - 20 * cloud})`}><Worry f={f} s={1.1} o={cloud} /></g>

          {/* zone B: a giant corporate tower reaches down for a small lab's glowing mind */}
          <rect x={FZ[1] - 1500} y={880} width={3200} height={700} fill={mixHex(C.slate, C.stormTop, 0.4)} />
          <g transform={`translate(${FZ[1] + 300},905)`}>
            <Tower w={560} h={820} color={C.steel} lit={0.35} seed={11} crown={C.steelDark} />
            {/* the mouth at the top that opens and shuts */}
            <rect x={-180} y={-820 - 30 * (1 - Math.abs(gulp * 2 - 1))} width={400} height={30 + 30 * (1 - Math.abs(gulp * 2 - 1))} fill={C.teeBlack} />
            {/* crane arm */}
            <g transform="translate(-280,-700)">
              <rect x={-tween(grab, 0, 1, 560, 260)} y={-16} width={tween(grab, 0, 1, 560, 260)} height={32} fill={C.steelDark} />
              <g transform={`translate(${-tween(grab, 0, 1, 560, 260)},0)`}>
                <rect x={-4} y={0} width={8} height={tween(grab, 0, 1, 560, 220)} fill={C.steelDark} />
              </g>
            </g>
          </g>
          {/* the small lab: carried up, then its mind swallowed */}
          {(() => {
            const lx = FZ[1] + 300 - 280 - tween(grab, 0, 1, 560, 260);
            const ly = 905 - tween(grab, 0, 1, 0, 700 - 220 - 8);
            const mx = tween(gulp, 0, 1, lx, FZ[1] + 300);
            const my = tween(gulp, 0, 1, ly - 115 * 0.8, 905 - 850) - 120 * Math.sin(gulp * Math.PI);
            return (
              <g>
                <g transform={`translate(${lx},${ly + (grab > 0 ? 0 : 0)})`} opacity={1 - 0.6 * gulp}><SmallLab f={f} s={0.8} glow={1 - gulp} id="fe-lab" /></g>
                {gulp > 0 && gulp < 0.99 && <g transform={`translate(${mx},${my})`}><Orb r={34} f={f} /></g>}
              </g>
            );
          })()}
          <Glow id="fe-tw" x={FZ[1] + 300} y={905 - 850} r={300} color={C.screenGlow} opacity={0.5 * gulp} />
          {/* the mind grows past the people below */}
          <g transform={`translate(${FZ[1] + 300},${905 - 850 - 60 * grow})`} opacity={grow}>
            <Orb r={40 + 110 * grow} f={f} />
          </g>
          {[AX.user1, AX.user2, AX.user3, AX.student2].map((d, i) => (
            <Character key={d.id} design={d} act={watch(610 + i, i * 5)} f={f} x={FZ[1] - 1260 + i * 170} y={905} scale={1.1} />
          ))}
          <Character design={AX.exec2} act={watch(615, 3)} f={f} x={FZ[1] + 760} y={905} scale={1.1} facing={-1} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S35 the founders, a counterweight (76-77)
const foundK = (T: T) =>
  moves([
    at(0, 760, 470, 1.32),
    at(T.find(76, "Elon") - 20, 860, 440, 1.3, 40),
    at(T.find(76, "Greg") - 20, 1060, 440, 1.3, 40),
    at(T.find(76, "Ilya") - 20, 1220, 440, 1.3, 40),
    at(T.find(76, "researchers") - 20, 1060, 500, 1.0, 60),
    at(T.find(76, "counterweight") - 30, 1460, 500, 1.1, 50),
    at(T.s(77) - 10, 1180, 480, 0.95, 60),
  ]);
const Founders: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = foundK(T);
  const tSa = T.find(76, "Sam");
  const tEl = T.find(76, "Elon");
  const tGr = T.find(76, "Greg");
  const tIl = T.find(76, "Ilya");
  const tRe = T.find(76, "researchers");
  const tLa = T.find(76, "launched");
  const tCo = T.find(76, "counterweight");
  const tCa = T.find(77, "called");
  const drop = clamp((f - tCo + 10) / 36);
  const dropY = drop < 1 ? -700 * (1 - drop * drop) : 0;
  const tip = f < tCo + 26 ? 0.9 : tween(clamp((f - tCo - 26) / 50), 0, 1, 0.9, 0, E.outBack);
  const doors = E.inOutCubic(clamp((f - tCa + 10) / 50));
  const pose = (seed: number, t: number, g: "hips" | "fold" | "wave" | "explain"): Act => ({ seed, expr: [[0, "earnest"], [t - 6, "proud"], [tCa, "joy"]], gest: [[0, "rest"], [t - 6, g], [tCa, "cheer"]], look: [[0, 0, 0], [t - 6, 0, -0.1], [tCo, 0.7, -0.3], [tCa, 0, -0.4]], turn: [[0, 0], [tCo, 0.3], [tCa, 0]], hop: [tCa + 6] });
  const res = (seed: number): Act => ({ seed, expr: [[0, "curious"], [tRe, "happy"], [tCa, "joy"]], gest: [[0, "rest"], [tRe, "wave"], [tCa, "cheer"]], look: [[0, -0.3, 0]], turn: [[0, -0.2]] });
  const xs = [560, 800, 1040, 1280];
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="fo" focus={1}>
        <Layer depth={0.85} name="room">
          <RoomBack id="fow" f={f} wall={C.wallCream} panels="brick" lamps={4} x0={-900} x1={3000}>
            {/* big double doors that swing open on the name */}
            <g transform="translate(1000,700)">
              <rect x={-330} y={-620} width={660} height={620} rx={14} fill={C.frameDark} />
              <rect x={-300} y={-590} width={600} height={590} fill={C.windowGlow} />
              <Glow id="fo-d" x={0} y={-300} r={500} color={C.windowGlow} opacity={0.6 * doors} />
              {[-1, 1].map((d) => (
                <g key={d} transform={`translate(${d * 300},0) scale(${1 - 0.85 * doors},1)`}>
                  <rect x={d < 0 ? 0 : -300} y={-590} width={300} height={590} fill={C.teal} />
                  <rect x={d < 0 ? 30 : -270} y={-550} width={240} height={240} rx={10} fill={shade(C.teal, -0.12)} />
                  <rect x={d < 0 ? 30 : -270} y={-280} width={240} height={240} rx={10} fill={shade(C.teal, -0.12)} />
                  <circle cx={d < 0 ? 270 : -270} cy={-300} r={14} fill={C.brass} />
                </g>
              ))}
            </g>
            <Dress theme="hall" f={f} id="fo-d" x0={-900} x1={3000} seed={2} clear={[[640, 1360]]} />
            <WallLight id="fo-w1" x={560} y={240} f={f} lit={0.8} />
            <WallLight id="fo-w2" x={1440} y={240} f={f} lit={0.8} />
          </RoomBack>
        </Layer>
        <Layer depth={0.92} name="floor"><RoomFloor id="fof" color={C.stageMid} dark={C.stageDark} kind="boards" pool={C.windowGlow} poolO={0.2 * doors} /></Layer>
        <Layer depth={1} name="action">
          <Character design={SAM} act={pose(621, tSa, "hips")} f={f} x={xs[0]} y={905} scale={1.2} />
          <Character design={ELON} act={pose(622, tEl, "fold")} f={f} x={xs[1]} y={905} scale={1.25} />
          <Character design={BROCKMAN} act={pose(623, tGr, "wave")} f={f} x={xs[2]} y={905} scale={1.15} />
          <Character design={ILYA} act={pose(624, tIl, "explain")} f={f} x={xs[3]} y={905} scale={1.2} />
          {[AX.scientist1, AX.scientist2].map((d, i) => (
            <g key={d.id} opacity={Math.min(1, spr(f, tRe - 20 + i * 8))}>
              <Character design={d} act={res(625 + i)} f={f} x={200 + i * 170} y={905} scale={1.1} />
            </g>
          ))}
          {/* the balance: a giant's tower against a small glowing lab */}
          <g transform="translate(1720,905)" opacity={fadeIn(f, tLa - 20, 30)}>
            <Balance s={0.85} tip={-tip} left={<g transform="translate(0,-8) scale(0.24)"><Tower w={520} h={760} color={C.steel} lit={0.3} seed={11} /></g>} right={drop > 0 ? <g transform={`translate(0,${dropY - 6}) scale(0.3)`}><SmallLab f={f} id="fo-lab" /></g> : null} />
          </g>
        </Layer>
      </Camera>
      <Overlay>
        <Tag f={f} at={tEl} hold={tGr - tEl - 24} text="Elon Musk" k={k} {...headAt(xs[1], 905, 1.25)} dx={-1} dy={0} r={110} arrive="v" />
        <Tag f={f} at={tGr} hold={tIl - tGr - 24} text="Greg Brockman" k={k} {...headAt(xs[2], 905, 1.15)} dx={1} dy={0} r={110} arrive="v" />
        <Tag f={f} at={tIl} hold={tRe - tIl + 30} text="Ilya Sutskever" k={k} {...headAt(xs[3], 905, 1.2)} dx={1} dy={0} r={110} arrive="v" />
      </Overlay>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S36 the nonprofit lab and the pledge jar (78-81)
const NZ = [960, 3400];
const npK = (T: T) =>
  moves([
    at(0, NZ[0], 560, 1.2),
    at(T.find(79, "goal") - 20, NZ[0] + 40, 440, 1.0, 70),
    at(T.find(79, "profits") - 20, NZ[0] + 100, 480, 1.1, 60),
    at(T.s(80) - 10, NZ[1], 420, 0.95, 30),
    at(T.find(81, "received") - 20, NZ[1] - 60, 560, 1.18, 70),
    at(T.find(81, "Musk") - 20, NZ[1] + 60, 640, 1.38, 60),
  ]);
const Nonprofit: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = npK(T);
  const tNo = T.find(78, "nonprofit");
  const tSa = T.find(79, "safe");
  const tHu = T.find(79, "humanity");
  const tPr = T.find(79, "pressure");
  const tPl = T.find(80, "pledged");
  const tRe = T.find(81, "reality");
  const tRc = T.find(81, "received");
  const tMu = T.find(81, "Musk");
  const dome = E.inOutCubic(clamp((f - tSa + 10) / 40));
  const ring = fadeIn(f, tHu - 20, 40);
  const push = clamp((f - tPr + 20) / 40);
  const pledge = E.inOutCubic(clamp((f - tPl + 10) / 50));
  const real = clamp((f - tRc + 10) / 70) * 0.13;
  const musk = clamp((f - tMu + 10) / 40) * 0.045;
  const sam: Act = { seed: 631, expr: [[0, "earnest"], [tSa, "happy"], [tPr, "proud"]], gest: [[0, "presentL"], [tSa, "explain"], [tPr, "hips"]], look: [[0, 0.6, -0.2], [tHu, 0.6, -0.4]], turn: [[0, 0.3]] };
  const samB: Act = { seed: 632, expr: [[0, "joy"], [tRe, "shocked"], [tRc + 40, "nervous"]], gest: [[0, "cheer"], [tRe, "sides"], [tRc + 40, "think"]], look: [[0, 0.5, -0.8], [tRc, 0.6, 0.2]], turn: [[0, 0.3]] };
  const elon: Act = { seed: 633, expr: [[0, "neutral"], [tMu - 10, "scheming"]], gest: [[0, "fold"], [tMu - 20, "present"], [tMu + 50, "fold"]], look: [[0, -0.6, 0.2]], turn: [[0, -0.3]] };
  // jar geometry (zone B): the pledge outline vs what actually arrived
  const JX = NZ[1] + 120;
  const JH = 760;
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="np" focus={1}>
        <Layer depth={0.05} name="sky"><Sky id="np-sky" mode="day" f={f} sun={[1500, 140]} x0={-1400} x1={6000} clouds={6} /></Layer>
        <Layer depth={0.35} name="far"><Hills y={720} color={mixHex(C.hill, C.skyDayBottom, 0.3)} seed={61} amp={120} x0={-1400} x1={6000} /><Flock f={f} x0={-1400} x1={6000} y={140} n={6} seed={6} /><Plane f={f} x0={-1400} x1={6000} y={90} speed={1.6} /></Layer>
        <Layer depth={0.62} name="fields">
          <rect x={-1400} y={800} width={8000} height={700} fill={C.grass} />
          <Countryside f={f} y={810} x0={-1400} x1={6600} seed={61} />
        </Layer>
        <Layer depth={1} name="ground">
          <rect x={-1400} y={880} width={7400} height={700} fill={C.grass} />
          <GroundDetail f={f} x0={-1400} x1={6000} y0={950} y1={1140} seed={62} n={150} />
          {/* zone A: the small lab under a shield, a globe of people */}
          <g transform={`translate(${NZ[0] - 260},905)`}>
            <SmallLab f={f} s={1.1} id="np-lab" />
            <path d={`M-300,0 A300,${360 * dome} 0 0 1 300,0`} fill={C.screenGlow} opacity={0.16 * dome} />
            <path d={`M-300,0 A300,${360 * dome} 0 0 1 300,0`} fill="none" stroke={C.screenGlow} strokeWidth={6} opacity={0.6 * dome} />
            {/* the profit press tries to push down and stops at the shield */}
            <g transform={`translate(0,${-760 + 300 * push - (push >= 1 ? 30 * Math.abs(Math.sin(f / 8)) : 0)})`} opacity={fadeIn(f, tPr - 30, 20)}>
              <rect x={-10} y={-500} width={20} height={400} fill={C.steelDark} />
              <rect x={-180} y={-110} width={360} height={110} rx={14} fill={C.steel} />
              {[-110, -40, 30, 100].map((x) => <g key={x} transform={`translate(${x},-55)`}><Coin r={22} /></g>)}
            </g>
          </g>
          <g transform={`translate(${NZ[0] + 500},560)`} opacity={ring}>
            <circle r={170} fill={C.screenBlue} />
            <path d="M-120,-60 Q-40,-120 20,-80 Q60,-40 0,0 Q-60,30 -120,-20 Z M40,40 Q110,10 130,60 Q90,120 40,90 Z" fill={C.grass} />
            {Array.from({ length: 14 }, (_, i) => {
              const a = (i / 14) * Math.PI * 2 + f * 0.006;
              return (
                <g key={i} transform={`translate(${Math.cos(a) * 220},${Math.sin(a) * 220}) rotate(${(a * 180) / Math.PI + 90})`}>
                  <circle cy={-20} r={14} fill={[C.skinPeach[1], C.skinTan[1], C.skinDeep[1], C.skinPale[1]][i % 4]} />
                  <rect x={-12} y={-6} width={24} height={30} rx={8} fill={[C.teal, C.royalRed, C.mustard, C.plum][i % 4]} />
                </g>
              );
            })}
          </g>
          <Character design={SAM} act={sam} f={f} x={NZ[0] - 620} y={905} scale={1.2} />
          {/* zone B: the pledge jar (dashed, a billion) and the coins that actually came */}
          <g transform={`translate(${JX},905)`}>
            <ellipse cx={0} cy={6} rx={300} ry={24} fill="#000" opacity={0.2} />
            <rect x={-260} y={-JH * pledge} width={520} height={JH * pledge} rx={60} fill={C.screenBlue} opacity={0.12} />
            <rect x={-260} y={-JH * pledge} width={520} height={JH * pledge} rx={60} fill="none" stroke={C.shirtWhite} strokeWidth={10} strokeDasharray="34 22" opacity={pledge} />
            <rect x={-240} y={-JH * real} width={480} height={JH * real} rx={20} fill={C.brass} />
            <rect x={-240} y={-JH * real} width={480} height={10} rx={5} fill={C.brassLight} opacity={real > 0 ? 1 : 0} />
            <rect x={-240} y={-JH * (real + musk)} width={480} height={JH * musk} rx={10} fill={C.chrome} opacity={musk > 0 ? 1 : 0} />
            {Array.from({ length: 12 }, (_, i) => {
              const p = ((f - tRc + i * 11) % 60) / 60;
              return f > tRc && f < tRc + 90 ? <g key={i} transform={`translate(${-180 + (i % 6) * 70},${tween(p, 0, 1, -JH - 80, -JH * real)})`}><Coin r={18} spin={f * 0.3 + i} /></g> : null;
            })}
          </g>
          <Character design={SAM} act={samB} f={f} x={NZ[1] - 420} y={905} scale={1.2} />
          <Character design={ELON} act={elon} f={f} x={NZ[1] + 640} y={905} scale={1.25} facing={-1} />
          {/* backers waving the big pledge */}
          {[AX.exec1, AX.exec2].map((d, i) => (
            <Character key={d.id} design={d} act={{ seed: 634 + i, expr: [[0, "happy"], [tRc, "nervous"]], gest: [[0, "cheer"], [tRc, "shrug"]], look: [[0, 0.5, -0.6]], turn: [[0, 0.3]] }} f={f} x={NZ[1] - 760 + i * 170} y={905} scale={1.1} />
          ))}
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S37 reality collides (82-84)
const cmpK = (T: T) =>
  moves([
    at(0, 900, 560, 1.3),
    at(T.find(82, "collided") - 6, 980, 560, 1.45, 14),
    at(T.find(83, "supercomputers") - 30, 1100, 420, 0.82, 110),
    at(T.find(83, "oceans") - 10, 1400, 380, 0.8, 80),
    at(T.s(84) - 10, 2940, 500, 1.1, 40),
  ]);
const Compute: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = cmpK(T);
  const tAm = T.find(82, "ambition");
  const tCo = T.find(82, "collided");
  const tTr = T.find(83, "Training");
  const tSu = T.find(83, "supercomputers");
  const tOc = T.find(83, "oceans");
  const tDo = T.find(84, "Donations");
  const tGo = T.find(84, "Google");
  const roll = clamp((f - 10) / Math.max(1, tCo - 10));
  const hit = f > tCo ? Math.exp(-(f - tCo) / 12) * Math.sin((f - tCo) / 2) : 0;
  const reveal = fadeIn(f, tSu - 40, 60);
  const power = fadeIn(f, tOc - 20, 40);
  const bal = fadeIn(f, tDo - 20, 30);
  const tip = tween(clamp((f - tGo + 10) / 40), 0, 1, 0, 1, E.outBack);
  const cartX = tween(roll, 0, 1, 260, 820, E.inCubic) - 30 * hit;
  const sam: Act = { seed: 641, expr: [[0, "joy"], [tCo, "shocked"], [tSu, "tired"], [tDo, "sad"]], gest: [[0, "present"], [tCo, "sides"], [tSu, "think"], [tDo, "shrug"]], look: [[0, 0.6, 0], [tSu, 0.4, -0.8], [tGo, 0.6, -0.3]], turn: [[0, 0.3]] };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="cp" focus={1}>
        <Layer depth={0.05} name="sky"><Sky id="cp-sky" mode="dusk" f={f} sun={[2200, 520]} x0={-1600} x1={4400} clouds={5} /></Layer>
        <Layer depth={0.3} name="far">
          {/* power: cooling towers and pylons that light up */}
          {Array.from({ length: 6 }, (_, i) => (
            <g key={i} transform={`translate(${-300 + i * 520},720)`} opacity={0.35 + 0.65 * power}>
              <path d="M-90,0 Q-60,-160 -80,-260 L80,-260 Q60,-160 90,0 Z" fill={mixHex(C.chrome, C.duskBottom, 0.3)} />
              <Smoke x={0} y={-270} f={f + i * 30} s={0.9} />
            </g>
          ))}
          {Array.from({ length: 9 }, (_, i) => (
            <path key={i} d={`M${-600 + i * 400},700 L${-400 + i * 400},520 L${-200 + i * 400},700`} stroke={C.steelDark} strokeWidth={8} fill="none" opacity={0.5} />
          ))}
          <path d={`M-600,540 ${Array.from({ length: 9 }, (_, i) => `Q${-400 + i * 400},${600} ${-200 + i * 400},540`).join(" ")}`} stroke={C.windowGlow} strokeWidth={5} fill="none" opacity={power} />
        </Layer>
        <Layer depth={0.6} name="halls">
          {Array.from({ length: 5 }, (_, i) => (
            <g key={i} transform={`translate(${-200 + i * 620},800)`} opacity={reveal}><DataHall s={1.3} f={f + i * 10} on={0.4 + 0.6 * power} /></g>
          ))}
        </Layer>
        <Layer depth={1} name="ground">
          <rect x={-1400} y={880} width={6000} height={700} fill={mixHex(C.slate, C.duskBottom, 0.2)} />
          <Pavement x0={-1400} x1={4600} y={900} h={20} color={mixHex(C.stone, C.duskBottom, 0.3)} />
          <GroundDetail f={f} x0={-1400} x1={4600} y0={960} y1={1140} seed={64} n={60} flowers={false} />
          {/* the wall of racks the dream runs into */}
          {Array.from({ length: 7 }, (_, i) => <Rack key={i} x={1060 + i * 230} y={905} f={f} s={1.05} seed={i + 1} h={620} light={i % 2 ? C.gpuGreen : C.screenGlow} />)}
          {/* the ambition: a cart with the glowing mind */}
          <g transform={`translate(${cartX},905) rotate(${-4 * hit})`}>
            <rect x={-110} y={-90} width={220} height={70} rx={12} fill={C.robotOrange} />
            {[-70, 70].map((x) => <circle key={x} cx={x} cy={-16} r={20} fill={C.teeBlack} />)}
            <g transform="translate(0,-170)"><Orb r={60} f={f} /></g>
          </g>
          {f > tCo && f < tCo + 40 && Array.from({ length: 8 }, (_, i) => {
            const a = (i / 8) * Math.PI * 2;
            const p = (f - tCo) / 40;
            return <path key={i} d={`M${940 + Math.cos(a) * 60 * p},${740 + Math.sin(a) * 60 * p} l${Math.cos(a) * 40},${Math.sin(a) * 40}`} stroke={C.windowGlow} strokeWidth={8} strokeLinecap="round" opacity={1 - p} />;
          })}
          <Character design={SAM} act={sam} f={f} x={cartX - 230} y={905} scale={1.2} />
          {/* the balance: a few donations against a giant's mountain of money */}
          <g transform="translate(3060,905)" opacity={bal}>
            <Balance s={1} tip={tip} left={<g transform="translate(0,-8)"><CoinStack n={3} r={40} /></g>} right={<g transform="translate(0,-8)"><CoinStack n={14} r={56} color={C.chrome} /><g transform="translate(0,-130) scale(0.16)"><Tower w={520} h={760} color={C.steel} lit={0.3} seed={11} /></g></g>} />
          </g>
          <Motes f={f} seed={12} n={16} color={C.windowGlow} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

export const CH6: EShot[] = [
  { id: "fear", first: 73, trans: () => ({ type: "push", dur: 30, x: 1205, y: 610, scaleA: 1.6, scaleB: 0.8 }), render: (f, T) => <Fear f={f} T={T} /> },
  { id: "founders", first: 76, trans: () => ({ type: "whip", dur: 26, dir: 1 }), render: (f, T) => <Founders f={f} T={T} /> },
  { id: "nonprofit", first: 78, trans: () => ({ type: "whip", dur: 26, dir: -1 }), render: (f, T) => <Nonprofit f={f} T={T} /> },
  { id: "compute", first: 82, trans: () => ({ type: "whip", dur: 26, dir: 1 }), render: (f, T) => <Compute f={f} T={T} /> },
];

export { Haze, LightPool, NightSky, popIn, rand, walker };
