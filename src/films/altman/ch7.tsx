// Chapter 7: Musk leaves, Sam becomes CEO, the capped-profit turn, the first big cloud deal. Sentences 85-96.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Camera, Layer } from "../../components/camera/Camera";
import { Character } from "../../components/character/Character";
import { Act } from "../../components/character/types";
import { Glow, Motes } from "../../components/fx/fx";
import { Coin, CoinStack } from "../../components/props/biz";
import { Factory as FactoryBldg, Hills, House, Sky, Street, Tree, Car } from "../../sets/kit";
import { C } from "../../style/tokens";
import { E, clamp, mixHex, rand, shade, spr, tween } from "../../lib/anim";
import { EShot, walker } from "./shot";
import { T, at, moves } from "./tl";
import { Overlay, Tag, headAt } from "../buffett/sets";
import { AX, BROCKMAN, ELON, GRAHAM, ILYA, NADELLA, SAM } from "./cast";
import { ChairBack, Haze, LightPool, Papers, Rack, Table3D } from "../jensen/world";
import { RoomBack, RoomFloor } from "../elon/sets";
import { Orb } from "../elon/ch10";
import { Cabinet, CityFar, Countryside, Credenza, Flock, FloorPlant, GroundDetail, Pendants, Plane, StreetDress, WallLight } from "./dress";
import { Box, Tower, fadeIn, popIn } from "./props";

/** An envelope. Origin = centre. */
const Mail: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <rect x={-60} y={-40} width={120} height={80} rx={8} fill={C.paper} />
    <path d="M-60,-36 L0,8 L60,-36" stroke={C.paperShade} strokeWidth={6} fill="none" strokeLinejoin="round" />
  </g>
);

/** The nonprofit: a white hall with a glowing mind on its roof. Origin = base centre. */
const Hall: React.FC<{ f: number; s?: number; id: string; board?: number }> = ({ f, s = 1, id, board = 0 }) => (
  <g transform={`scale(${s})`}>
    <ellipse cx={0} cy={4} rx={300} ry={20} fill="#000" opacity={0.22} />
    <rect x={-260} y={-380} width={520} height={380} fill={C.shirtWhite} />
    <rect x={-260} y={-380} width={520} height={30} fill={C.chrome} />
    {[-180, -60, 60, 180].map((x) => <rect key={x} x={x - 28} y={-320} width={56} height={260} rx={28} fill={C.screenBlue} opacity={0.55} />)}
    <path d="M-290,-376 L0,-500 L290,-376 Z" fill={C.chrome} />
    <g transform="translate(0,-560)"><Orb r={48} f={f} /></g>
    <Glow id={id} x={0} y={-560} r={180} color={C.screenGlow} opacity={0.4} />
    {/* the board's table on the roof: the nonprofit keeps control */}
    <g transform={`translate(0,-420) scale(${board})`}>
      <rect x={-90} y={-24} width={180} height={24} rx={6} fill={C.woodDeep} />
      {[-60, -20, 20, 60].map((x) => <circle key={x} cx={x} cy={-40} r={16} fill={C.leather} />)}
    </g>
  </g>
);

// ───────────────────────────────────────── S38 Musk leaves the board (85-86)
const MZ = [960, 3500];
const muskK = (T: T) =>
  moves([
    at(0, MZ[0], 520, 1.15),
    at(T.find(85, "left") - 20, MZ[0] + 200, 540, 1.25, 50),
    at(T.find(86, "emails") - 20, MZ[0] + 140, 460, 1.08, 50),
    at(T.find(86, "control") - 30, MZ[1], 500, 0.98, 40),
    at(T.find(86, "Tesla") - 20, MZ[1] + 260, 520, 1.08, 60),
    at(T.find(86, "rejected") - 20, MZ[1] - 120, 540, 1.12, 60),
  ]);
const MuskLeaves: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = muskK(T);
  const tFe = T.find(85, "February");
  const tLe = T.find(85, "left");
  const tEm = T.find(86, "emails");
  const tPu = T.find(86, "pushed");
  const tCo = T.find(86, "control");
  const tFo = T.find(86, "fold");
  const tTe = T.find(86, "Tesla");
  const tRe = T.find(86, "rejected");
  const rise = clamp((f - tLe + 20) / 20);
  const ew = walker(f, tLe, tLe + 90, 1240, 1900, 1.25);
  const mails = clamp((f - tEm + 10) / 40);
  // tug: positive pulls toward the car factory
  const tug = clamp((f - tCo + 10) / 60) * 0.6 * (1 - clamp((f - tRe) / 30)) + (f > tRe ? -0.4 * clamp((f - tRe) / 30) : 0) + 0.04 * Math.sin(f / 4) * clamp((f - tCo) / 20) * (1 - clamp((f - tRe - 20) / 20));
  const off = tug * 180;
  const elonA: Act = { seed: 701, expr: [[0, "neutral"], [tFe, "angry"], [tLe + 60, "neutral"]], gest: [[0, "clasp"], [tLe, "rest"]], look: [[0, -0.5, 0], [tLe, 0.6, 0]], turn: [[0, -0.3], [tLe, 0.4]] };
  const seat = (seed: number, d: number): Act => ({ seed, expr: [[0, "neutral"], [tLe + d, "shocked"], [tLe + 70, "nervous"]], gest: [[0, "clasp"], [tLe + d, "sides"], [tLe + 70, "clasp"]], look: [[0, 0.4, 0], [tLe, 0.7, -0.2]], turn: [[0, 0.3]] });
  const elonB: Act = { seed: 705, expr: [[0, "scheming"], [tCo, "angry"], [tRe, "shocked"], [tRe + 40, "angry"]], gest: [[0, "fold"], [tCo - 10, "carry"], [tRe + 10, "sides"], [tRe + 50, "fold"]], look: [[0, -0.6, 0]], turn: [[0, -0.3]], lean: [[0, 0], [tCo, 0.25], [tRe, -0.1]] } as Act;
  const pull = (seed: number): Act => ({ seed, expr: [[0, "nervous"], [tCo, "angry"], [tRe, "joy"]], gest: [[0, "rest"], [tCo - 10, "carry"], [tRe + 20, "cheer"]], look: [[0, 0.6, 0]], turn: [[0, 0.3]] });
  const team = [SAM, BROCKMAN, ILYA];
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="ml" focus={1}>
        <Layer depth={0.05} name="sky"><Sky id="ml-sky" mode="day" f={f} sun={[1700, 160]} x0={-1400} x1={6200} clouds={6} /></Layer>
        <Layer depth={0.4} name="far"><Hills y={740} color={mixHex(C.hill, C.skyDayBottom, 0.3)} seed={71} amp={110} x0={-1400} x1={6200} /></Layer>
        <Layer depth={0.85} name="room">
          <RoomBack id="mlw" f={f} wall={C.slateBlue} panels="wainscot" lamps={4} x0={-900} x1={2200} wins={[{ x: 240, y: 60, w: 420, h: 330, cols: 3, rows: 2 }, { x: 1260, y: 60, w: 420, h: 330, cols: 3, rows: 2 }]} />
          <WallLight id="ml-w1" x={960} y={230} f={f} lit={0.6} />
          <FloorPlant x={100} f={f} seed={71} kind="snake" pot={C.slateBlue} />
          <FloorPlant x={1820} f={f} seed={72} kind="fiddle" pot={C.cream} />
          <Credenza x={-300} color={C.woodDeep} seed={71} f={f} />
          <Cabinet x={2080} color={C.steel} n={4} />
          <Pendants id="ml-pd" xs={[620, 1300]} y={-90} f={f} len={80} lit={0.7} />
        </Layer>
        <Layer depth={0.92} name="floor"><RoomFloor id="mlf" color={C.stageMid} dark={C.stageDark} kind="tiles" x0={-900} x1={2200} /></Layer>
        <Layer depth={1} name="action">
          {/* zone A: the board table */}
          {[540, 760, 980].map((x, i) => <ChairBack key={i} x={x} y={800} s={1} office seat={C.leather} />)}
          <ChairBack x={1240} y={800} s={1} office seat={C.leather} />
          {team.map((d, i) => <Character key={d.id} design={d} act={seat(702 + i, i * 6)} f={f} x={[540, 760, 980][i]} y={862} scale={1.2} legs={false} />)}
          <Character design={ELON} act={elonA} f={f} x={ew.x} y={tween(rise, 0, 1, 862, 905)} scale={1.25} legs={rise > 0.5} walk={ew.walk} facing={f > tLe ? 1 : -1} />
          <Table3D x={900} y={930} w={1000} d={130} h={180} color={C.woodDeep} top={C.wood}>
            <g transform="translate(-300,-60)"><Papers s={0.7} /></g>
            <g transform="translate(250,-60)"><Papers s={0.7} rot={8} /></g>
          </Table3D>
          {/* the emails */}
          {Array.from({ length: 5 }, (_, i) => {
            const p = clamp(mails * 1.6 - i * 0.15);
            return p > 0 ? <g key={i} transform={`translate(${tween(p, 0, 1, 1700, 560 + i * 180)},${tween(p, 0, 1, 120, 300 + (i % 2) * 60)}) rotate(${(1 - p) * 30})`} opacity={p * (1 - fadeIn(f, tCo - 20, 20))}><Mail s={0.9} /></g> : null;
          })}
          {/* zone B: the tug of war over the small lab */}
          <rect x={MZ[1] - 1400} y={880} width={3200} height={600} fill={C.grass} />
          <FactoryBldg x={MZ[1] + 1400} y={880} w={700} h={360} f={f} color={C.steelBlue} roof={C.steelDark} />
          <Car x={MZ[1] + 900} y={905} s={1.1} color={C.royalRed} f={f} />
          {/* the lab on wheels in the middle */}
          <g transform={`translate(${MZ[1] + off},905)`}>
            <ellipse cx={0} cy={4} rx={180} ry={14} fill="#000" opacity={0.22} />
            <rect x={-150} y={-200} width={300} height={170} rx={10} fill={C.shirtWhite} />
            <path d="M-170,-196 L0,-290 L170,-196 Z" fill={C.chrome} />
            <g transform="translate(0,-115)"><Orb r={44} f={f} /></g>
            {[-100, 100].map((x) => <circle key={x} cx={x} cy={-22} r={22} fill={C.teeBlack} />)}
          </g>
          {/* rope */}
          <path d={`M${MZ[1] - 560 + off * 0.3},720 L${MZ[1] - 150 + off},760 M${MZ[1] + 150 + off},760 L${MZ[1] + 420 + off * 0.8},720`} stroke={C.woodDark} strokeWidth={13} strokeLinecap="round" opacity={fadeIn(f, tCo - 10, 10)} />
          {team.map((d, i) => <Character key={d.id} design={d} act={pull(706 + i)} f={f} x={MZ[1] - 540 - i * 150 + off * 0.3} y={905} scale={1.15} />)}
          <Character design={ELON} act={elonB} f={f} x={MZ[1] + 440 + off * 0.8} y={905} scale={1.25} facing={-1} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S39 Sam takes the job; the disputed exit (87-90)
const CZ = [960, 3300, 5700];
const ceoK = (T: T) =>
  moves([
    at(0, CZ[0], 520, 1.1),
    at(T.find(87, "Sam") - 20, CZ[0] + 300, 520, 1.15, 120),
    at(T.s(88) - 10, CZ[1], 520, 1.1, 34),
    at(T.find(89, "partners") - 20, CZ[1] + 80, 500, 1.25, 60),
    at(T.s(90) - 10, CZ[2], 500, 1.02, 34),
    at(T.find(90, "choose") - 20, CZ[2] + 120, 460, 0.98, 60),
  ]);
const Ceo: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = ceoK(T);
  const tSa = T.find(87, "Sam");
  const tRu = T.find(87, "run");
  const tDi = T.find(88, "disputed");
  const tCl = T.find(89, "claimed");
  const tPa = T.find(89, "partners");
  const tTr = T.find(89, "trust");
  const tDe = T.find(90, "denied");
  const tFi = T.find(90, "fired");
  const tCh = T.find(90, "choose");
  const w = walker(f, tSa - 10, tRu + 60, CZ[0] - 520, CZ[0] + 560, 1.2);
  const paper = E.outBack(clamp((f - tCl + 20) / 30));
  const shove = E.inOutCubic(clamp((f - tPa + 10) / 40));
  const forkW = walker(f, tCh + 10, tCh + 120, CZ[2] - 100, CZ[2] + 420, 1.2);
  const sam: Act = { seed: 711, expr: [[0, "earnest"], [tRu, "proud"]], gest: [[0, "carry"]], look: [[0, 0.6, 0]], turn: [[0, 0.3]] };
  const samB: Act = { seed: 712, expr: [[0, "neutral"], [tPa, "nervous"], [tTr, "sad"]], gest: [[0, "carry"], [tPa + 30, "sides"]], look: [[0, -0.6, 0], [tPa, -0.6, -0.2]], turn: [[0, -0.3]] };
  const ptn = (seed: number, d: number): Act => ({ seed, expr: [[0, "neutral"], [tPa + d, "angry"]], gest: [[0, "fold"], [tPa + d, "present"]], look: [[0, 0.6, 0]], turn: [[0, 0.3]] });
  const pg: Act = { seed: 715, expr: [[0, "earnest"], [tDe, "angry"], [tFi + 20, "neutral"], [tCh, "earnest"]], gest: [[0, "rest"], [tDe - 10, "explainHi"], [tCh - 10, "present"]], look: [[0, 0.5, 0], [tCh, 0.6, -0.2]], turn: [[0, 0.3]] };
  const samC: Act = { seed: 716, expr: [[0, "curious"], [tCh, "earnest"], [tCh + 60, "happy"]], gest: [[0, "think"], [tCh + 10, "rest"]], look: [[0, -0.5, 0], [tCh, 0.6, -0.2]], turn: [[0, -0.3], [tCh + 10, 0.3]] };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="ce" focus={1}>
        <Layer depth={0.05} name="sky"><Sky id="ce-sky" mode="day" f={f} sun={[1600, 160]} x0={-1400} x1={7600} clouds={7} /></Layer>
        <Layer depth={0.4} name="far"><Hills y={740} color={mixHex(C.hill, C.skyDayBottom, 0.3)} seed={81} amp={110} x0={-1400} x1={7600} /><Flock f={f} x0={-1400} x1={7600} y={150} n={6} seed={81} /></Layer>
        <Layer depth={0.55} name="town"><CityFar id="ce-cf" f={f} y={860} x0={-1400} x1={8000} seed={81} color={mixHex(C.steelBlue, C.skyDayBottom, 0.5)} hs={0.75} /></Layer>
        <Layer depth={1} name="ground">
          <rect x={-1200} y={780} width={8600} height={130} fill={C.stone} />
          {Array.from({ length: 72 }, (_, i) => <rect key={i} x={-1200 + i * 120} y={780} width={3} height={125} fill="#000" opacity={0.06} />)}
          <StreetDress id="ce-sd" f={f} x0={-1200} x1={7400} y={800} seed={9} s={0.7} kinds={["bench", "tree", "hydrant", "bin", "bike", "post", "bollards"]} />
          <Street y={905} x0={-1200} x1={7400} />
          {/* zone A: from the brick office to the white hall */}
          <House x={CZ[0] - 640} y={880} w={620} h={460} f={f} wall={C.brick} roof={C.roofSlate} door={C.teal} chimney={false} />
          <g transform={`translate(${CZ[0] + 900},880)`}><Hall f={f} s={0.85} id="ce-h" /></g>
          <Tree x={CZ[0] + 260} y={880} s={1.1} f={f} seed={14} />
          <Character design={SAM} act={sam} f={f} x={w.x} y={905} scale={1.2} walk={w.walk} rightProp={<g transform="translate(-20,50) scale(0.42)"><Box /></g>} />
          {/* zone B: a newspaper claim, partners pushing */}
          <g transform={`translate(${CZ[1] + 430},380) scale(${paper}) rotate(${(1 - paper) * -30})`}>
            <rect x={-250} y={-200} width={500} height={400} rx={6} fill={C.paper} />
            <rect x={-220} y={-170} width={440} height={36} rx={6} fill={C.ink} />
            {Array.from({ length: 6 }, (_, i) => <rect key={i} x={i % 2 ? 20 : -220} y={-110 + Math.floor(i / 2) * 50} width={200} height={14} rx={5} fill={C.inkSoft} opacity={0.4} />)}
            <g transform="translate(0,120)">
              <rect x={-220} y={-50} width={440} height={110} rx={6} fill={C.paperShade} />
              {[-120, -60].map((x) => <g key={x} transform={`translate(${x},20)`}><circle cy={-30} r={16} fill={C.inkSoft} /><rect x={-14} y={-14} width={28} height={40} rx={8} fill={C.inkSoft} /></g>)}
              <path d="M-40,0 L10,0" stroke={C.inkSoft} strokeWidth={8} strokeLinecap="round" />
              <g transform="translate(90,20) rotate(14)"><circle cy={-30} r={16} fill={C.inkSoft} /><rect x={-14} y={-14} width={28} height={40} rx={8} fill={C.inkSoft} /></g>
            </g>
          </g>
          <Character design={AX.exec1} act={ptn(713, 0)} f={f} x={CZ[1] - 420} y={905} scale={1.15} />
          <Character design={AX.exec3} act={ptn(714, 6)} f={f} x={CZ[1] - 240} y={905} scale={1.15} />
          <Character design={SAM} act={samB} f={f} x={CZ[1] - 20 + 120 * shove} y={905} scale={1.2} facing={-1} rightProp={<g transform="translate(-20,50) scale(0.42)"><Box /></g>} />
          {/* zone C: two doors, one choice */}
          <g transform={`translate(${CZ[2] - 260},880)`}>
            <House x={0} y={0} w={420} h={380} f={f} wall={C.brick} roof={C.roofSlate} door={C.teal} chimney={false} />
          </g>
          <g transform={`translate(${CZ[2] + 560},880)`}><Hall f={f} s={0.62} id="ce-h2" /></g>
          <path d={`M${CZ[2]},905 L${CZ[2] - 220},880 M${CZ[2]},905 L${CZ[2] + 520},880`} stroke={C.sandstone} strokeWidth={40} strokeLinecap="round" opacity={0.5} />
          <Character design={GRAHAM} act={pg} f={f} x={CZ[2] - 600} y={905} scale={1.2} />
          <Character design={SAM} act={samC} f={f} x={forkW.x} y={905} scale={1.2} walk={forkW.walk} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S40 the capped-profit turn (91-94)
const capK = (T: T) =>
  moves([
    at(0, 900, 520, 1.15),
    at(T.find(91, "radical") - 30, 960, 480, 1.0, 60),
    at(T.find(92, "subsidiary") - 20, 1120, 440, 0.95, 60),
    at(T.find(93, "capped") - 20, 1380, 420, 1.12, 60),
    at(T.s(94) - 10, 1000, 440, 0.92, 70),
  ]);
const Capped: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = capK(T);
  const tDa = T.find(91, "days");
  const tUn = T.find(91, "unveiled");
  const tCr = T.find(92, "created");
  const tIn = T.find(93, "Investors");
  const tCa = T.find(93, "capped");
  const tAb = T.find(94, "above");
  const tBo = T.find(94, "board");
  const cloth = E.inOutCubic(clamp((f - tUn + 10) / 40));
  const sub = popIn(f, tCr - 10, 0.25);
  const fill = clamp((f - tIn) / 140);
  const cap = fadeIn(f, tCa - 20, 20);
  const over = clamp((f - tAb + 10) / 60);
  const board = spr(f, tBo - 10);
  const sam: Act = { seed: 721, expr: [[0, "earnest"], [tUn, "proud"], [tCa, "scheming"], [tBo, "happy"]], gest: [[0, "rest"], [tUn - 20, "presentL"], [tUn + 30, "present"], [tCa, "explainHi"], [tBo, "hips"]], look: [[0, 0.6, -0.3]], turn: [[0, 0.3]] };
  const inv = (seed: number, d: number): Act => ({ seed, expr: [[0, "happy"], [tCa + d, "curious"], [tAb, "neutral"]], gest: [[0, "rest"], [tIn + d, "present"], [tCa + 30, "fold"]], look: [[0, -0.6, -0.4]], turn: [[0, -0.3]] });
  const JX = 1500;
  const JH = 520;
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="cap" focus={1}>
        <Layer depth={0.05} name="sky"><Sky id="cap-sky" mode="day" f={f} sun={[300, 160]} clouds={6} /></Layer>
        <Layer depth={0.4} name="far"><Hills y={720} color={mixHex(C.hill, C.skyDayBottom, 0.3)} seed={91} amp={100} /><Flock f={f} x0={-1400} x1={3600} y={140} n={5} seed={91} /></Layer>
        <Layer depth={0.62} name="fields">
          <rect x={-1400} y={790} width={5000} height={700} fill={C.grass} />
          <Countryside f={f} y={800} x0={-1400} x1={3600} seed={91} />
        </Layer>
        <Layer depth={1} name="ground">
          <rect x={-1200} y={880} width={4400} height={600} fill={C.grass} />
          <GroundDetail f={f} x0={-1200} x1={3200} y0={950} y1={1140} seed={92} n={110} />
          {/* the nonprofit hall, and the new subsidiary beside it */}
          <g transform="translate(520,880)"><Hall f={f} s={0.9} id="cap-h" board={board} /></g>
          <g transform={`translate(980,880) scale(${sub})`}>
            <rect x={-120} y={-240} width={240} height={240} fill={C.teal} />
            {[-60, 0, 60].map((x) => <rect key={x} x={x - 18} y={-200} width={36} height={60} rx={6} fill={C.windowGlow} opacity={0.8} />)}
            <rect x={-140} y={-262} width={280} height={30} rx={8} fill={shade(C.teal, -0.15)} />
            <path d="M-120,-120 L-230,-160" stroke={C.steel} strokeWidth={16} />
          </g>
          {/* the investors' jar with a lid at the cap */}
          <g transform={`translate(${JX},880)`} opacity={fadeIn(f, tIn - 30, 20)}>
            <ellipse cx={0} cy={6} rx={200} ry={18} fill="#000" opacity={0.22} />
            <rect x={-150} y={-JH} width={300} height={JH} rx={40} fill={C.screenBlue} opacity={0.15} />
            <rect x={-140} y={-JH * 0.92 * fill} width={280} height={JH * 0.92 * fill} rx={30} fill={C.brass} />
            {Array.from({ length: 8 }, (_, i) => <g key={i} transform={`translate(${-90 + (i % 4) * 60},${-30 - Math.floor(i / 4) * 80})`} opacity={fill > 0.2 ? 1 : 0}><Coin r={20} /></g>)}
            <rect x={-150} y={-JH} width={300} height={JH} rx={40} fill="none" stroke={C.steel} strokeWidth={12} />
            {/* the cap */}
            <g transform={`translate(0,${-JH - 30 + 300 * (1 - cap)})`} opacity={cap}>
              <rect x={-180} y={-24} width={360} height={48} rx={14} fill={C.tickerRed} />
              <rect x={-60} y={-50} width={120} height={30} rx={10} fill={shade(C.tickerRed, -0.15)} />
            </g>
            {/* the overflow pipe back to the nonprofit */}
            <path d={`M-150,${-JH + 60} C-400,${-JH + 60} -500,-560 -${JX - 600},-560`} stroke={C.steelDark} strokeWidth={26} fill="none" strokeLinecap="round" opacity={fadeIn(f, tAb - 30, 20)} />
            {Array.from({ length: 6 }, (_, i) => {
              const p = ((f * 0.01 + i / 6) % 1);
              const x = tween(p, 0, 1, -150, -(JX - 600));
              const y = tween(p, 0, 1, -JH + 60, -560) - Math.sin(p * Math.PI) * 30;
              return <circle key={i} cx={x} cy={y} r={10} fill={C.windowGlow} opacity={over} />;
            })}
          </g>
          {/* coins dropping in */}
          {Array.from({ length: 10 }, (_, i) => {
            const p = ((f - tIn + i * 13) % 50) / 50;
            return f > tIn && f < tAb ? <g key={i} transform={`translate(${JX - 60 + (i % 5) * 30},${tween(p, 0, 1, 120, 880 - JH * 0.92 * fill)})`}><Coin r={18} spin={f * 0.3 + i} /></g> : null;
          })}
          {[AX.exec1, AX.exec2, AX.exec3].map((d, i) => <Character key={d.id} design={d} act={inv(722 + i, i * 6)} f={f} x={1860 + i * 170} y={905} scale={1.1} facing={-1} />)}
          {/* the stage and the reveal cloth */}
          <g transform="translate(980,880)" opacity={1 - cloth}>
            <path d={`M-170,0 Q-190,${-260 + 40 * cloth} 0,${-300 - 200 * cloth} Q190,${-260 + 40 * cloth} 170,0 Z`} fill={C.royalRed} transform={`translate(0,${-400 * cloth})`} />
          </g>
          <Character design={SAM} act={sam} f={f} x={240} y={905} scale={1.2} />
          <Motes f={f} seed={13} n={12} color={C.windowGlow} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S41 the cloud deal; mission against scale (95-96)
const MZ2 = [960, 3400];
const msK = (T: T) =>
  moves([
    at(0, MZ2[0], 520, 1.15),
    at(T.find(95, "deal") - 20, MZ2[0], 500, 1.3, 50),
    at(T.find(95, "cloud") - 20, MZ2[0], 420, 0.98, 70),
    at(T.s(96) - 10, MZ2[1], 500, 1.0, 34),
    at(T.find(96, "defines") - 20, MZ2[1], 520, 1.15, 70),
  ]);
const Microsoft: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = msK(T);
  const tJu = T.find(95, "July");
  const tCl = T.find(95, "closed");
  const tDe = T.find(95, "deal");
  const tMi = T.find(95, "Microsoft");
  const tCd = T.find(95, "cloud");
  const tTe = T.find(96, "tension");
  const tCo = T.find(96, "commercial");
  const tDf = T.find(96, "defines");
  const rain = clamp((f - tCd + 20) / 120);
  const pull = Math.sin(f / 18) * 0.5 * fadeIn(f, tTe, 30);
  const sam: Act = { seed: 731, expr: [[0, "earnest"], [tCl, "happy"], [tMi, "joy"], [tCd, "proud"]], gest: [[0, "rest"], [tDe - 20, "handshake"], [tCd, "presentL"]], look: [[0, 0.6, 0], [tCd, 0.3, -0.8]], turn: [[0, 0.3]] };
  const sn: Act = { seed: 732, expr: [[0, "earnest"], [tCl, "happy"]], gest: [[0, "rest"], [tDe - 20, "handshake"], [tCd, "present"]], look: [[0, -0.6, 0], [tCd, -0.3, -0.8]], turn: [[0, -0.3]] };
  const samB: Act = { seed: 733, expr: [[0, "nervous"], [tCo, "tired"], [tDf, "earnest"]], gest: [[0, "carry"]], look: [[0, -0.6, 0], [tCo, 0.6, 0], [tDf, 0, -0.1]], turn: [[0, 0]], lean: [[0, 0]] } as Act;
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="ms" focus={1}>
        <Layer depth={0.05} name="sky"><Sky id="ms-sky" mode="day" f={f} sun={[1700, 140]} x0={-1400} x1={6000} clouds={4} /></Layer>
        <Layer depth={0.4} name="far"><Hills y={740} color={mixHex(C.hill, C.skyDayBottom, 0.3)} seed={95} amp={100} x0={-1400} x1={6000} /><Plane f={f} x0={-1400} x1={6000} y={110} speed={1.8} /></Layer>
        <Layer depth={0.6} name="town">
          <CityFar id="ms-cf" f={f} y={850} x0={-1400} x1={6600} seed={95} color={mixHex(C.steelBlue, C.skyDayBottom, 0.45)} cranes={false} hs={0.6} />
          <rect x={-1400} y={840} width={8000} height={700} fill={C.grass} />
        </Layer>
        <Layer depth={1} name="ground">
          <rect x={-1400} y={880} width={7400} height={600} fill={C.grass} />
          <GroundDetail f={f} x0={-1400} x1={6000} y0={950} y1={1140} seed={96} n={150} />
          <g transform={`translate(${MZ2[0] - 820},880)`}><Hall f={f} s={0.6} id="ms-h0" /></g>
          <g transform={`translate(${MZ2[0] + 820},880)`}><Tower w={300} h={520} color={C.steelBlue} lit={0.5} seed={9} /></g>
          {/* a big cloud raining server racks into a hall */}
          <g transform={`translate(${MZ2[0]},${120})`} opacity={fadeIn(f, tCd - 40, 30)}>
            {[[-260, 20, 140], [-80, -30, 170], [120, -10, 160], [290, 30, 120], [0, 50, 140]].map(([x, y, r], i) => (
              <circle key={i} cx={x + 8 * Math.sin(f / 40 + i)} cy={y} r={r} fill={i % 2 ? C.cloud : C.shirtWhite} />
            ))}
          </g>
          {Array.from({ length: 10 }, (_, i) => {
            const p = ((f - tCd + i * 17) % 90) / 90;
            return f > tCd - 10 ? (
              <g key={i} transform={`translate(${MZ2[0] - 400 + (i % 5) * 200},${tween(p, 0, 1, 200, 820)})`} opacity={rain * (1 - p * p)}>
                <Rack x={0} y={0} f={f} s={0.32} seed={i} h={400} />
              </g>
            ) : null;
          })}
          {Array.from({ length: 6 }, (_, i) => <g key={i} opacity={rain}><Rack x={MZ2[0] - 520 + i * 210} y={905} f={f} s={0.55 * Math.min(1, rain * 3)} seed={i + 3} h={420} /></g>)}
          <Character design={SAM} act={sam} f={f} x={MZ2[0] - 108} y={905} scale={1.2} />
          <Character design={NADELLA} act={sn} f={f} x={MZ2[0] + 108} y={905} scale={1.2} facing={-1} />
          {/* zone B: Sam holding both ropes, mission and scale pulling apart */}
          <g transform={`translate(${MZ2[1] - 760 - 30 * pull},880)`}><Hall f={f} s={0.7} id="ms-h" /></g>
          <g transform={`translate(${MZ2[1] + 760 + 30 * pull},880)`}>
            <CoinStack n={14} r={70} />
            <g transform="translate(0,-138) scale(0.5)"><Tower w={300} h={600} color={C.steelBlue} lit={0.6} seed={3} /></g>
          </g>
          <path d={`M${MZ2[1] - 560 - 30 * pull},700 Q${MZ2[1] - 300},${740 + 20 * pull} ${MZ2[1] - 70},680`} stroke={C.woodDark} strokeWidth={13} fill="none" strokeLinecap="round" />
          <path d={`M${MZ2[1] + 70},680 Q${MZ2[1] + 300},${740 - 20 * pull} ${MZ2[1] + 560 + 30 * pull},700`} stroke={C.woodDark} strokeWidth={13} fill="none" strokeLinecap="round" />
          <g transform={`translate(${MZ2[1] + 20 * pull},0)`}><Character design={SAM} act={samB} f={f} x={0} y={905} scale={1.25} /></g>
        </Layer>
      </Camera>
      <Overlay>
        <Tag f={f} at={tMi - 6} hold={tCd - tMi + 50} text="Satya Nadella" k={k} {...headAt(MZ2[0] + 108, 905, 1.2)} dx={1} dy={0} r={110} arrive="v" />
      </Overlay>
    </AbsoluteFill>
  );
};

export const CH7: EShot[] = [
  { id: "muskleaves", first: 85, trans: () => ({ type: "whip", dur: 26, dir: -1 }), render: (f, T) => <MuskLeaves f={f} T={T} /> },
  { id: "ceo", first: 87, trans: () => ({ type: "whip", dur: 26, dir: 1 }), render: (f, T) => <Ceo f={f} T={T} /> },
  { id: "capped", first: 91, trans: () => ({ type: "whip", dur: 26, dir: -1 }), render: (f, T) => <Capped f={f} T={T} /> },
  { id: "microsoft", first: 95, trans: () => ({ type: "whip", dur: 26, dir: 1 }), render: (f, T) => <Microsoft f={f} T={T} /> },
];

export { Haze, LightPool, rand };
export { Hall, Mail };
