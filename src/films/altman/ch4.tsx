// Chapter 4: Loopt struggles, the sale, the launchpad, Hydrazine, the early bets. Sentences 43-59.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Camera, Layer } from "../../components/camera/Camera";
import { Character } from "../../components/character/Character";
import { Act } from "../../components/character/types";
import { Glow, Motes } from "../../components/fx/fx";
import { Cash, Coin, CoinStack } from "../../components/props/biz";
import { Hills, Sky, Skyline, Street, Tree } from "../../sets/kit";
import { C } from "../../style/tokens";
import { E, clamp, mixHex, rand, shade, spr, tween } from "../../lib/anim";
import { EShot, walker } from "./shot";
import { T, at, moves } from "./tl";
import { Overlay, Tag, headAt } from "../buffett/sets";
import { AX, GRAHAM, JACK, SAM_LOOPT, SAM_YC, THIEL } from "./cast";
import { Beam, ChairBack, Haze, LightPool, Papers, Table3D } from "../jensen/world";
import { RoomBack, RoomFloor } from "../elon/sets";
import { Bookcase, Countryside, Credenza, Dress, Flock, FloorPlant, ForeLeaves, GroundDetail, Pendants, StreetDress, WallLight } from "./dress";
import { Balance, LoopIcon, MapPin, Tower, fadeIn, popIn } from "./props";

/** Phone battery icon; `v` 0..1 charge. Origin = centre. */
const Battery: React.FC<{ v: number; s?: number }> = ({ v, s = 1 }) => (
  <g transform={`scale(${s})`}>
    <rect x={-40} y={-20} width={80} height={40} rx={8} fill={C.teeBlack} />
    <rect x={40} y={-8} width={8} height={16} rx={3} fill={C.teeBlack} />
    <rect x={-34} y={-14} width={68 * clamp(v)} height={28} rx={5} fill={v > 0.4 ? C.chartUp : v > 0.2 ? C.mustard : C.tickerRed} />
  </g>
);

/** A closed leather case with a handle. Origin = bottom centre. */
const Case: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <ellipse cx={0} cy={4} rx={100} ry={10} fill="#000" opacity={0.2} />
    <path d="M-34,-120 Q-34,-150 0,-150 Q34,-150 34,-120" fill="none" stroke={C.leatherShade} strokeWidth={14} strokeLinecap="round" />
    <rect x={-95} y={-124} width={190} height={124} rx={16} fill={C.leather} />
    <rect x={-95} y={-124} width={190} height={22} rx={10} fill={shade(C.leather, 0.15)} />
    <rect x={-95} y={-70} width={190} height={8} fill={C.leatherShade} opacity={0.6} />
    {[-50, 50].map((x) => <rect key={x} x={x - 12} y={-78} width={24} height={22} rx={4} fill={C.brass} />)}
  </g>
);

// ───────────────────────────────────────── S22 nobody wanted to broadcast (43-44)
const strugK = (T: T) =>
  moves([
    at(0, 1000, 640, 1.3),
    at(T.find(43, "struggled") - 20, 960, 660, 1.38, 70),
    at(T.find(44, "broadcast") - 20, 1060, 620, 1.42, 70),
    at(T.find(44, "batteries") - 20, 960, 640, 1.5, 60),
  ]);
const Struggle: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = strugK(T);
  const tSt = T.find(43, "struggled");
  const tBr = T.find(44, "broadcast");
  const tLi = T.find(44, "live");
  const tDr = T.find(44, "drained");
  const pins = fadeIn(f, tBr - 20, 30);
  const hide = fadeIn(f, tLi + 10, 30);
  const batt = 1 - clamp((f - tDr + 30) / 90) * 0.92;
  const people = [AX.user1, AX.user2, AX.user3, AX.founder2, AX.founder4];
  const xs = [520, 760, 1000, 1240, 1480];
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="sg" focus={1}>
        <Layer depth={0.05} name="sky"><Sky id="sg-sky" mode="day" f={f} clouds={5} /></Layer>
        <Layer depth={0.4} name="city">
          <Skyline y={700} seed={14} color={mixHex(C.steelBlue, C.skyDayBottom, 0.35)} f={f} hmin={200} hmax={520} />
          <Haze id="sg-h" y0={480} y1={720} color={C.skyDayBottom} o={0.35} />
        </Layer>
        <Layer depth={1} name="street">
          <rect x={-1000} y={700} width={4000} height={260} fill={C.stone} />
          {Array.from({ length: 34 }, (_, i) => <rect key={i} x={-1000 + i * 120} y={700} width={3} height={210} fill="#000" opacity={0.06} />)}
          <StreetDress id="sg-sd" f={f} x0={-1000} x1={3000} y={716} seed={8} s={0.72} kinds={["lamp", "bench", "hydrant", "bin", "bike", "post", "bollards"]} />
          <Street y={910} x0={-1000} x1={3000} />
          {[0, 2400].map((x, i) => <Tree key={i} x={x - 300} y={910} s={1.3} f={f} seed={90 + i} />)}
          {people.map((d, i) => {
            const act: Act = {
              seed: 401 + i,
              expr: [[0, "neutral"], [tSt, "curious"], [tLi + 10 + i * 4, "nervous"], [tDr, "sad"]],
              gest: [[0, "phone"], [tLi + 10 + i * 4, i % 2 ? "shrug" : "fold"], [tDr - 10, "show"]],
              look: [[0, 0.2, 0.5], [tBr, 0, -0.8], [tLi + 10, i % 2 ? 0.6 : -0.6, 0], [tDr, 0.2, 0.5]],
              turn: [[0, (i - 2) * 0.15]],
            };
            const hx = xs[i];
            return (
              <g key={d.id}>
                <Character design={d} act={act} f={f} x={hx} y={905} scale={1.1} facing={i % 2 ? -1 : 1} />
                {/* a pin above every head, then a hand-drawn cover sliding over it */}
                <g transform={`translate(${hx},${560 - 40 * pins + 8 * Math.sin(f / 15 + i)}) scale(${pins})`}>
                  <MapPin s={1.1} color={[C.tickerRed, C.teal, C.mustard, C.plum, C.royalRed][i]} />
                  <circle cy={-55} r={60} fill={C.stormTop} opacity={0.0 + 0.6 * hide} />
                  <path d="M-46,-100 L46,-10" stroke={C.tickerRed} strokeWidth={12} strokeLinecap="round" opacity={hide} />
                </g>
                <g transform={`translate(${hx + (i % 2 ? -70 : 70)},${700})`} opacity={fadeIn(f, tDr - 30, 20)}><Battery v={batt - i * 0.03} s={0.9} /></g>
              </g>
            );
          })}
          {/* the app icon dims over the street */}
          <g transform="translate(1000,330)" opacity={0.85 - 0.5 * fadeIn(f, tSt, 60)}><LoopIcon s={0.8} /></g>
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S23 tensions behind the scenes (45-46)
const tenK = (T: T) =>
  moves([
    at(0, 960, 520, 0.95),
    at(T.find(45, "tensions") - 10, 960, 520, 1.12, 60),
    at(T.find(46, "board") - 20, 900, 470, 1.25, 60),
    at(T.find(46, "twice") - 20, 1020, 440, 1.45, 50),
    at(T.find(46, "supporters") - 20, 1100, 520, 1.05, 60),
  ]);
const Tension: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = tenK(T);
  const tBe = T.find(45, "Behind");
  const tTe = T.find(45, "tensions");
  const tRe = T.find(46, "removing");
  const tTw = T.find(46, "twice");
  const tSu = T.find(46, "supporters");
  const tSe = T.find(46, "serious");
  const curtain = E.inOutCubic(clamp((f - tBe + 20) / 50));
  const marks = clamp((f - tTw + 6) / 12) * 2;
  const boardAct = (seed: number, d: number): Act => ({ seed, expr: [[0, "neutral"], [tTe + d, "scheming"], [tRe + d, "angry"], [tSu + 20, "nervous"]], gest: [[0, "clasp"], [tRe + d, d % 2 ? "raise" : "point"], [tSu, "clasp"]], look: [[0, 0.5, 0], [tRe, 0.7, 0.1]], turn: [[0, 0.3]] });
  const sup = (seed: number): Act => ({ seed, expr: [[0, "neutral"], [tSu, "happy"], [tSe, "joy"]], gest: [[0, "rest"], [tSu, "wave"], [tSe, "shrug"]], look: [[0, -0.6, 0]], turn: [[0, -0.3]] });
  const sam: Act = { seed: 421, expr: [[0, "neutral"], [tTe, "nervous"], [tSu, "earnest"]], gest: [[0, "fold"]], look: [[0, -0.5, 0], [tRe, -0.7, 0], [tSu, 0.6, 0]], turn: [[0, -0.2]] };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="te" focus={1}>
        <Layer depth={0.85} name="wall">
          <RoomBack id="tew" f={f} wall={C.slateDark} panels="slats" lamps={3} night={0.3} lampColor={C.windowGlow} />
          {Array.from({ length: 3 }, (_, i) => <rect key={i} x={360 + i * 420} y={100} width={360} height={260} rx={8} fill={C.nightTop} opacity={0.6} />)}
          <WallLight id="te-wl1" x={230} y={230} f={f} lit={0.7} />
          <WallLight id="te-wl2" x={1690} y={230} f={f} lit={0.7} />
          <Bookcase x={-80} seed={41} f={f} color={C.woodDeep} />
          <FloorPlant x={1880} f={f} seed={41} kind="palm" pot={C.slateBlue} />
          <Credenza x={2250} color={C.woodDeep} seed={41} f={f} />
          <Pendants id="te-pd" xs={[540, 960, 1380]} y={-90} f={f} len={90} lit={0.8} />
        </Layer>
        <Layer depth={0.92} name="floor"><RoomFloor id="tef" color={C.stageMid} dark={C.stageDark} kind="tiles" night={0.3} /></Layer>
        <Layer depth={1} name="action">
          {[560, 800, 1040].map((x, i) => <ChairBack key={i} x={x} y={800} s={1} office seat={C.teeBlack} />)}
          <Character design={AX.exec1} act={boardAct(422, 0)} f={f} x={560} y={862} scale={1.2} legs={false} />
          <Character design={AX.board2} act={boardAct(423, 7)} f={f} x={800} y={862} scale={1.2} legs={false} />
          <Character design={AX.exec2} act={boardAct(424, 13)} f={f} x={1040} y={862} scale={1.2} legs={false} />
          <Table3D x={800} y={915} w={900} d={120} h={190} color={C.woodDeep} top={C.wood}>
            <g transform="translate(-260,-50)"><Papers s={0.7} /></g>
            <g transform="translate(240,-50)"><Papers s={0.7} rot={6} /></g>
          </Table3D>
          {/* two tally marks for the two discussions */}
          <g transform="translate(800,300)">
            {[0, 1].map((i) => <rect key={i} x={-40 + i * 60} y={-80} width={22} height={160 * clamp(marks - i)} rx={10} fill={C.tickerRed} />)}
          </g>
          <Character design={SAM_LOOPT} act={sam} f={f} x={1420} y={905} scale={1.2} facing={-1} />
          <Character design={AX.founder1} act={sup(425)} f={f} x={1640} y={905} scale={1.15} facing={-1} />
          <Character design={AX.founder3} act={sup(426)} f={f} x={1820} y={905} scale={1.15} facing={-1} />
        </Layer>
        <Layer depth={1.3} name="curtain">
          {/* the curtain draws back: behind the scenes */}
          {[-1, 1].map((d) => (
            <g key={d} transform={`translate(${960 + d * (500 + 900 * curtain)},0)`}>
              <rect x={-520} y={-300} width={1040} height={1700} fill={C.royalRed} />
              {Array.from({ length: 8 }, (_, i) => <rect key={i} x={-500 + i * 130} y={-300} width={30} height={1700} fill="#000" opacity={0.15} />)}
            </g>
          ))}
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S24 stalled, sold (47-48)
const SZ = [960, 3300];
const stallK = (T: T) =>
  moves([
    at(0, SZ[0] - 60, 500, 1.3),
    at(T.find(47, "stalled") - 20, SZ[0] + 40, 400, 1.42, 50),
    at(T.s(48) - 10, SZ[1], 560, 1.3, 30),
    at(T.find(48, "bought") - 20, SZ[1] + 40, 560, 1.42, 60),
  ]);
const Stall: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = stallK(T);
  const t12 = T.find(47, "2012");
  const tSt = T.find(47, "stalled");
  const tFi = T.find(48, "fintech");
  const tBo = T.find(48, "bought");
  const line = clamp((f - t12 + 20) / 90);
  const swap = E.inOutCubic(clamp((f - tBo) / 50));
  const sam: Act = { seed: 431, expr: [[0, "earnest"], [tSt, "sad"]], gest: [[0, "present"], [tSt, "shrug"]], look: [[0, 0.6, -0.3], [tSt, 0.6, 0]], turn: [[0, 0.3]] };
  const samB: Act = { seed: 432, expr: [[0, "earnest"], [tBo, "neutral"], [tBo + 50, "happy"]], gest: [[0, "hold"], [tBo, "handshake"]], look: [[0, 0.6, 0]], turn: [[0, 0.3]] };
  const buyer: Act = { seed: 433, expr: [[0, "scheming"], [tBo, "happy"]], gest: [[0, "carry"], [tBo, "handshake"]], look: [[0, -0.6, 0]], turn: [[0, -0.3]] };
  const pts = Array.from({ length: 30 }, (_, i) => {
    const u = i / 29;
    const y = u < 0.45 ? 260 - u * 300 : 260 - 0.45 * 300 + (u - 0.45) * 10 + 6 * Math.sin(u * 30);
    return `${-460 + u * 920},${y}`;
  });
  const shown = pts.slice(0, Math.max(2, Math.round(line * 30)));
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="sl" focus={1}>
        <Layer depth={0.85} name="wall">
          <RoomBack id="slw" f={f} wall={C.wallCream} panels="wainscot" lamps={3} x0={-900} x1={5000} />
          <g transform={`translate(${SZ[0] + 60},300)`}>
            <rect x={-500} y={-230} width={1000} height={460} rx={14} fill={C.teeBlack} />
            {[-1, 0, 1].map((i) => <rect key={i} x={-470} y={i * 100 - 4} width={940} height={3} fill={C.chalk} opacity={0.2} />)}
            <polyline points={shown.join(" ")} fill="none" stroke={C.mustard} strokeWidth={10} strokeLinejoin="round" strokeLinecap="round" transform="translate(0,-60)" />
            {line > 0.9 && <circle cx={460} cy={-60 + 125} r={16} fill={C.tickerRed} opacity={0.5 + 0.5 * Math.sin(f / 6)} />}
          </g>
          <Dress theme="office" f={f} id="sl-d" x0={-900} x1={5000} seed={4} clear={[[SZ[0] - 470, SZ[0] + 590], [960 + 0.85 * (SZ[1] - 960) - 420, 960 + 0.85 * (SZ[1] - 960) + 420]]} />
          {/* the buyer's plain card-company tower beyond the window */}
          <g transform={`translate(${960 + 0.85 * (SZ[1] - 960)},330)`}>
            <rect x={-390} y={-250} width={780} height={500} rx={10} fill={C.woodDark} />
            <rect x={-360} y={-220} width={720} height={440} fill={C.skyDayBottom} />
            <rect x={-360} y={-220} width={720} height={200} fill={C.skyDayTop} opacity={0.6} />
            <g transform="translate(0,220)"><Tower w={240} h={330} color={C.chartUp} lit={0.6} seed={8} /></g>
            <g transform="translate(-240,220)"><Tower w={160} h={200} color={mixHex(C.steelBlue, C.skyDayBottom, 0.4)} lit={0.3} seed={3} /></g>
            <g transform="translate(240,220)"><Tower w={150} h={250} color={mixHex(C.steelBlue, C.skyDayBottom, 0.3)} lit={0.3} seed={5} /></g>
            <rect x={-8} y={-220} width={16} height={440} fill={C.woodDark} />
            <rect x={-360} y={-6} width={720} height={12} fill={C.woodDark} />
            <g transform="translate(0,-150) scale(0.6)">
              <rect x={-110} y={-70} width={220} height={140} rx={16} fill={C.shirtWhite} />
              <rect x={-110} y={-36} width={220} height={26} fill={C.teeBlack} />
              <rect x={-90} y={20} width={70} height={14} rx={6} fill={C.brass} />
            </g>
          </g>
        </Layer>
        <Layer depth={0.92} name="floor"><RoomFloor id="slf" color={C.wood} dark={C.woodDark} kind="boards" x0={-900} x1={5000} /></Layer>
        <Layer depth={1} name="action">
          <Character design={SAM_LOOPT} act={sam} f={f} x={SZ[0] - 560} y={905} scale={1.2} />
          {/* the hand-off: the app in a box for a briefcase */}
          <Character design={SAM_LOOPT} act={samB} f={f} x={SZ[1] - 260} y={905} scale={1.2} />
          <Character design={AX.exec2} act={buyer} f={f} x={SZ[1] + 260} y={905} scale={1.2} facing={-1} />
          <g transform={`translate(${tween(swap, 0, 1, SZ[1] - 150, SZ[1] + 150)},${700 - 60 * Math.sin(swap * Math.PI)})`} opacity={fadeIn(f, tFi - 20, 20)}>
            <rect x={-80} y={-80} width={160} height={160} rx={20} fill={C.sandstone} />
            <g transform="scale(0.8)"><LoopIcon /></g>
          </g>
          <g transform={`translate(${tween(swap, 0, 1, SZ[1] + 150, SZ[1] - 150)},${760 + 60 * Math.sin(swap * Math.PI)})`} opacity={fadeIn(f, tFi - 20, 20)}>
            <Case s={0.8} />
          </g>
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S25 a huge payday? It was not (49-52)
const payK = (T: T) =>
  moves([
    at(0, 760, 560, 1.4),
    at(T.find(49, "payday") - 20, 860, 540, 1.22, 60),
    at(T.s(50) - 6, 640, 600, 1.55, 16),
    at(T.find(51, "barely") - 20, 920, 560, 1.25, 70),
    at(T.s(52) - 10, 1300, 480, 1.4, 60),
  ]);
const Payday: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = payK(T);
  const tPa = T.find(49, "payday");
  const tNo = T.find(50, "not");
  const tSe = T.find(51, "seven");
  const tIn = T.find(51, "investor");
  const tBa = T.find(51, "barely");
  const tSh = T.find(52, "shut");
  const rain = clamp((f - T.s(49) + 20) / 160);
  const cut = E.inOutCubic(clamp((f - tNo + 10) / 36));
  const dim = E.inOutSine(clamp((f - tNo + 10) / 130));
  const tip = tween(clamp((f - tBa) / 60), 0, 1, 0.9, 0.06, E.outBack);
  const off = fadeIn(f, tSh, 20);
  const sam: Act = { seed: 441, expr: [[0, "joy"], [tNo, "shocked"], [tBa, "tired"], [tSh, "sad"]], gest: [[0, "cheer"], [tNo, "sides"], [tSe, "think"], [tSh, "rest"]], look: [[0, 0, -0.6], [tNo, 0.3, 0], [tBa, 0.6, -0.3], [tSh, 0.8, -0.2]], turn: [[0, 0], [tBa, 0.3]], hop: [T.s(49) + 20] };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="py" focus={1}>
        <Layer depth={0.85} name="wall">
          <RoomBack id="pyw" f={f} wall={mixHex(C.wallGreen, C.nightTop, 0.25 * dim)} panels="wainscot" lamps={4} x0={-900} x1={3000} />
          <Dress theme="home" f={f} id="pyd" x0={-900} x1={3000} clear={[[1250, 1800]]} clearLow={[[820, 1250]]} seed={3} night={0.4 * dim} />
        </Layer>
        <Layer depth={0.92} name="floor"><RoomFloor id="pyf" color={C.wood} dark={C.woodDark} kind="boards" /></Layer>
        <Layer depth={1} name="action">
          {/* cash rain that freezes and falls away on "It was not" */}
          {Array.from({ length: 22 }, (_, i) => {
            const y = -200 + ((f * 6 + i * 160) % 1300) * (1 - cut) + cut * 1400 * rand(i, 6);
            return <g key={i} transform={`translate(${200 + rand(i, 3) * 1500},${y}) rotate(${(rand(i, 4) - 0.5) * 60 + f})`} opacity={rain * (1 - cut)}><Cash w={110} h={52} n={2} /></g>;
          })}
          {/* the balance: investors' cash on the left, the sale on the right */}
          <g transform="translate(1100,905)" opacity={fadeIn(f, tSe - 20, 30)}>
            <Balance s={0.9} tip={tip} left={<g transform="translate(0,-10)"><CoinStack n={Math.round(clamp((f - tIn) / 40) * 8)} r={40} /></g>} right={<g transform="translate(0,-10)"><CoinStack n={Math.round(clamp((f - tSe) / 40) * 8) + (f > tBa ? 1 : 0)} r={40} color={C.money} /></g>} />
          </g>
          <Character design={SAM_LOOPT} act={sam} f={f} x={560} y={905} scale={1.2} />
          {/* the app, switched off */}
          <g transform="translate(1500,300)" opacity={fadeIn(f, T.s(52) - 20, 20)}>
            <g opacity={1 - 0.7 * off}><LoopIcon s={1.2} /></g>
            <rect x={-84} y={-84} width={168} height={168} rx={40} fill={C.teeBlack} opacity={0.55 * off} />
            <g transform="translate(130,110)">
              <rect x={-30} y={-50} width={60} height={100} rx={12} fill={C.steel} />
              <rect x={-16} y={-34 + 40 * off} width={32} height={30} rx={6} fill={off > 0.5 ? C.tickerRed : C.chartUp} />
            </g>
          </g>
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S26 end of the road, the launchpad (53-55)
const LZ = [960, 3400];
const launchK = (T: T) =>
  moves([
    at(0, LZ[0] + 110, 620, 1.25),
    at(T.find(53, "end") - 20, LZ[0] + 200, 640, 1.4, 60),
    at(T.s(54) - 20, LZ[1] - 200, 560, 1.15, 40),
    at(T.find(54, "launchpad") - 20, LZ[1] + 120, 500, 1.05, 60),
    at(T.find(55, "network") - 20, LZ[1] + 60, 520, 1.12, 60),
    at(T.find(55, "respect") - 20, LZ[1] + 150, 560, 1.32, 50),
  ]);
const Launch: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = launchK(T);
  const tEn = T.find(53, "end");
  const tLa = T.find(54, "launchpad");
  const tMi = T.find(55, "million");
  const tNe = T.find(55, "network");
  const tRe = T.find(55, "respect");
  const tPa = T.find(55, "Paul");
  const pad = E.inOutCubic(clamp((f - tLa + 30) / 50));
  const net = fadeIn(f, tNe - 10, 40);
  const fund: Act = (seed => ({ seed, expr: [[0, "earnest"], [tEn, "sad"]], gest: [[0, "rest"], [tEn, "shrug"]], look: [[0, 0.6, 0.3]], turn: [[0, 0.3]] }))(451) as Act;
  const sam: Act = { seed: 452, expr: [[0, "earnest"], [tLa, "scheming"], [tMi, "happy"], [tRe, "proud"]], gest: [[0, "rest"], [tMi - 10, "carry"], [tRe, "handshake"]], look: [[0, 0.6, -0.4], [tNe, 0, -0.5], [tRe, 0.6, 0]], turn: [[0, 0.3]] };
  const pg: Act = { seed: 453, expr: [[0, "neutral"], [tRe, "happy"], [tPa, "proud"]], gest: [[0, "fold"], [tRe, "handshake"]], look: [[0, -0.6, 0]], turn: [[0, -0.3]] };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="la" focus={1}>
        <Layer depth={0.05} name="sky">
          <Sky id="la-sky" mode="dusk" f={f} sun={[3000, 500]} x0={-1400} x1={5600} clouds={6} />
          <rect x={-1400} y={-1200} width={7000} height={3000} fill={C.stormTop} opacity={0.3} />
        </Layer>
        <Layer depth={0.3} name="far">
          <Hills y={700} color={mixHex(C.mtnFarShade, C.duskBottom, 0.3)} seed={21} amp={160} x0={-1400} x1={5600} />
          <Flock f={f} x0={-1400} x1={5600} y={120} n={7} seed={5} />
        </Layer>
        <Layer depth={0.6} name="fields">
          <rect x={-1400} y={760} width={7000} height={600} fill={mixHex(C.grass, C.duskBottom, 0.3)} />
          <Countryside f={f} y={770} x0={-1400} x1={5600} seed={4} dusk={1} />
        </Layer>
        <Layer depth={1} name="ground">
          {/* zone A: the road ends at a cliff with a striped barrier */}
          <path d={`M-1000,1500 L-1000,900 L${LZ[0] + 520},900 L${LZ[0] + 560},1500 Z`} fill={C.dirt} />
          <rect x={-1000} y={900} width={LZ[0] + 1500} height={40} fill={C.slate} />
          <g transform={`translate(${LZ[0] + 420},900)`}>
            {[-80, 80].map((x) => <rect key={x} x={x - 8} y={-120} width={16} height={120} fill={C.steelDark} />)}
            <rect x={-120} y={-120} width={240} height={50} fill={C.shirtWhite} />
            {[0, 1, 2, 3].map((i) => <path key={i} d={`M${-110 + i * 60},-70 L${-80 + i * 60},-120 L${-50 + i * 60},-120 L${-80 + i * 60},-70 Z`} fill={C.tickerRed} />)}
          </g>
          {/* zone B: the same edge becomes a launch ramp */}
          <path d={`M${LZ[1] - 900},1500 L${LZ[1] - 900},900 L${LZ[1] + 900},900 L${LZ[1] + 900},1500 Z`} fill={C.dirt} />
          <g transform={`translate(${LZ[1] + 500},900)`}>
            <path d={`M-300,0 L300,0 L300,${-260 * pad} Z`} fill={C.steelDark} />
            <path d={`M-300,0 L300,${-260 * pad} L300,${-230 * pad} L-270,0 Z`} fill={C.chrome} />
            <path d={`M-300,0 L300,${-260 * pad}`} stroke={C.hazard} strokeWidth={14} strokeDasharray="34 22" />
            {pad > 0.5 && Array.from({ length: 6 }, (_, i) => <path key={i} d={`M${300 + i * 30},${-300 - i * 50} l80,-60`} stroke={C.windowGlow} strokeWidth={8} strokeLinecap="round" opacity={(pad - 0.5) * 2 * (0.4 + 0.6 * Math.sin(f / 6 + i))} />)}
            <Glow id="la-pad" x={300} y={-300} r={300} color={C.windowGlow} opacity={0.4 * pad} />
          </g>
          {/* the network of investors' faces around him */}
          {Array.from({ length: 8 }, (_, i) => {
            const a = (i / 8) * Math.PI * 2 + f * 0.003;
            const cx = LZ[1] + 60 + Math.cos(a) * 470;
            const cy = 330 + Math.sin(a) * 110;
            return (
              <g key={i} opacity={net}>
                <path d={`M${LZ[1] - 120},560 L${cx},${cy}`} stroke={C.windowGlow} strokeWidth={3} opacity={0.6} />
                <circle cx={cx} cy={cy} r={34} fill={[C.skinPeach[1], C.skinTan[1], C.skinPale[1], C.skinDeep[1]][i % 4]} />
                <path d={`M${cx - 30},${cy - 6} Q${cx},${cy - 50} ${cx + 30},${cy - 6} Q${cx + 10},${cy - 26} ${cx - 30},${cy - 6} Z`} fill={[C.hairGrey, C.hairDark, C.hairBlond, C.hairBlack][i % 4]} />
                <circle cx={cx} cy={cy} r={40} fill="none" stroke={C.windowGlow} strokeWidth={4} />
              </g>
            );
          })}
          <GroundDetail f={f} x0={-1000} x1={LZ[1] + 900} y0={960} y1={1120} seed={7} n={120} night={0.3} />
          <Character design={AX.founder2} act={fund} f={f} x={LZ[0] + 100} y={905} scale={1.2} />
          <Character design={AX.founder4} act={{ ...fund, seed: 454 }} f={f} x={LZ[0] - 140} y={905} scale={1.2} />
          <Character design={SAM_LOOPT} act={sam} f={f} x={LZ[1] - 120} y={905} scale={1.2} rightProp={fadeIn(f, tMi - 10, 10) > 0 ? <g transform="translate(0,150) scale(0.55)"><Case /></g> : undefined} />
          <Character design={GRAHAM} act={pg} f={f} x={LZ[1] + 260} y={905} scale={1.2} facing={-1} />
        </Layer>
      </Camera>
      <Overlay>
        <Tag f={f} at={tRe + 10} hold={T.e(55) - tRe + 40} text="Paul Graham" k={k} {...headAt(LZ[1] + 260, 905, 1.2)} dx={300} dy={-60} r={110} />
      </Overlay>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S27 Hydrazine (56-58)
const hydK = (T: T) =>
  moves([
    at(0, 900, 560, 1.25),
    at(T.find(57, "Jack") - 30, 640, 580, 1.35, 60),
    at(T.find(57, "fund") - 10, 900, 520, 1.18, 60),
    at(T.find(58, "Thiel") - 30, 1300, 540, 1.3, 60),
  ]);
const Hydrazine: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = hydK(T);
  const tMo = T.find(56, "month");
  const tNe = T.find(56, "next");
  const tJa = T.find(57, "Jack");
  const tFu = T.find(57, "fund");
  const tRa = T.find(58, "raised");
  const tTh = T.find(58, "Thiel");
  const tMo2 = T.find(58, "most");
  const vault = E.inOutCubic(clamp((f - tFu + 10) / 50));
  const pour = clamp((f - tMo2 + 20) / 100);
  const w = walker(f, 20, tNe + 30, 120, 740, 1.2);
  const wj = walker(f, 10, tNe + 10, -160, 400, 1.2);
  const sam: Act = { seed: 461, expr: [[0, "earnest"], [tNe, "scheming"], [tFu, "proud"], [tMo2, "joy"]], gest: [[0, "rest"], [tFu - 10, "presentL"], [tRa, "hips"]], look: [[0, 0.6, 0], [tJa, 0.6, 0], [tFu, 0.7, -0.2]], turn: [[0, 0.3]] };
  const jack: Act = { seed: 462, expr: [[0, "happy"], [tFu, "joy"]], gest: [[0, "wave"], [tFu, "present"]], look: [[0, -0.6, 0], [tFu, 0.5, -0.2]], turn: [[0, -0.3], [tFu, 0.2]] };
  const thiel: Act = { seed: 463, expr: [[0, "neutral"], [tMo2, "scheming"]], gest: [[0, "fold"], [tMo2 - 20, "present"]], look: [[0, -0.6, 0]], turn: [[0, -0.3]] };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="hy" focus={1}>
        <Layer depth={0.85} name="wall">
          <RoomBack id="hyw" f={f} wall={C.slateBlue} panels="brick" lamps={4} />
          <Dress theme="corporate" f={f} id="hy-d" x0={-900} x1={3000} seed={6} clear={[[820, 1500]]} />
          {/* a big round vault door */}
          <g transform="translate(1160,380)">
            <circle r={300} fill={C.steelDark} />
            <circle r={260} fill={C.nightTop} />
            <Glow id="hy-v" x={0} y={0} r={300} color={C.windowGlow} opacity={0.4 * vault} />
            <g transform={`translate(${-560 * vault},0) scale(${1 - 0.6 * vault},1)`}>
              <circle r={262} fill={C.steel} />
              <circle r={200} fill={C.chrome} />
              {Array.from({ length: 6 }, (_, i) => <rect key={i} x={-10} y={-180} width={20} height={70} fill={C.steelDark} transform={`rotate(${i * 60 + 200 * vault})`} />)}
              <circle r={40} fill={C.steelDark} />
            </g>
            {vault > 0.5 && <g transform="translate(0,140)"><CoinStack n={Math.round(3 + 11 * pour)} r={60} /></g>}
          </g>
        </Layer>
        <Layer depth={0.92} name="floor"><RoomFloor id="hyf" color={C.stageMid} dark={C.stageDark} kind="tiles" /></Layer>
        <Layer depth={1} name="action">
          <Character design={SAM_YC} act={sam} f={f} x={w.x} y={905} scale={1.2} walk={w.walk} />
          <Character design={JACK} act={jack} f={f} x={wj.x} y={905} scale={1.2} walk={wj.walk} />
          <Character design={THIEL} act={thiel} f={f} x={1540} y={905} scale={1.2} facing={-1} />
          {/* coins pour from Thiel's side into the vault */}
          {Array.from({ length: 14 }, (_, i) => {
            const p = ((f - tMo2 + i * 9) % 70) / 70;
            return pour > 0 && pour < 1 ? (
              <g key={i} transform={`translate(${tween(p, 0, 1, 1440, 1200)},${tween(p, 0, 1, 560, 540) - Math.sin(p * Math.PI) * 160})`}><Coin r={24} spin={f * 0.2 + i} /></g>
            ) : null;
          })}
          <g transform="translate(320,905)" opacity={fadeIn(f, tMo, 20)}><CoinStack n={2} r={30} /></g>
        </Layer>
      </Camera>
      <Overlay>
        <Tag f={f} at={tJa} hold={tRa - tJa} text="Jack Altman" k={k} {...headAt(400, 905, 1.2)} dx={-150} dy={-200} r={110} />
        <Tag f={f} at={tTh} hold={T.e(58) - tTh + 30} text="Peter Thiel" k={k} {...headAt(1540, 905, 1.2)} dx={250} dy={-100} r={110} />
      </Overlay>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S28 seeds that grew into giants (59)
const seedK = (T: T) =>
  moves([
    at(0, 960, 560, 1.1),
    at(T.find(59, "Combinator") - 20, 960, 600, 1.0, 60),
    at(T.find(59, "giants") - 30, 1100, 380, 0.88, 90),
  ]);
const Seeds: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = seedK(T);
  const tTh = T.find(59, "three");
  const tCo = T.find(59, "Combinator");
  const tGi = T.find(59, "giants");
  const plant = clamp((f - tTh + 10) / 60);
  const grow = E.inOutCubic(clamp((f - tGi + 30) / 100));
  const sam: Act = { seed: 471, expr: [[0, "earnest"], [tCo, "happy"], [tGi, "proud"]], gest: [[0, "show"], [tCo, "presentL"], [tGi, "hips"]], look: [[0, 0.5, 0.5], [tGi, 0.6, -0.7]], turn: [[0, 0.3]] };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="se" focus={1}>
        <Layer depth={0.05} name="sky"><Sky id="se-sky" mode="day" f={f} sun={[1600, 160]} clouds={5} /></Layer>
        <Layer depth={0.4} name="far"><Hills y={700} color={mixHex(C.hill, C.skyDayBottom, 0.3)} seed={31} amp={100} /><Flock f={f} x0={-1400} x1={3600} y={150} n={5} seed={3} /></Layer>
        <Layer depth={0.65} name="fields">
          <rect x={-1400} y={790} width={5000} height={700} fill={C.grass} />
          <Countryside f={f} y={800} x0={-1400} x1={3600} seed={31} />
        </Layer>
        <Layer depth={1} name="garden">
          <rect x={-1000} y={880} width={4000} height={600} fill={C.dirt} />
          {Array.from({ length: 14 }, (_, i) => <rect key={`fr${i}`} x={-1000} y={930 + i * 40} width={4000} height={6} fill="#000" opacity={0.05} />)}
          <GroundDetail f={f} x0={-1000} x1={3000} y0={960} y1={1140} seed={32} n={90} flowers={false} />
          {Array.from({ length: 9 }, (_, i) => {
            const x = 700 + i * 150;
            const on = clamp(plant * 9 - i);
            const big = i === 2 ? 1 : i === 6 ? 2 : 0;
            const h = big ? 120 + 640 * grow : 60 + 40 * rand(i, 2);
            return (
              <g key={i} transform={`translate(${x},900)`}>
                <path d="M-40,0 L40,0 L32,-50 L-32,-50 Z" fill={C.redTile} />
                <rect x={-44} y={-60} width={88} height={14} rx={6} fill={shade(C.redTile, 0.1)} />
                <g transform={`translate(0,-60) scale(${on})`}>
                  {big && grow > 0.2 ? (
                    <g transform={`scale(${0.3 + 0.7 * grow})`}>
                      <Tower w={180} h={h / (0.3 + 0.7 * grow)} color={big === 1 ? C.plum : C.robotOrange} lit={0.5} seed={i} />
                    </g>
                  ) : (
                    <g>
                      <path d={`M0,0 Q${6 * Math.sin(f / 30 + i)},${-h / 2} 0,${-h}`} stroke={C.pine} strokeWidth={8} fill="none" />
                      <ellipse cx={-18} cy={-h + 10} rx={20} ry={10} fill={C.pineLight} transform={`rotate(-30 -18 ${-h + 10})`} />
                      <ellipse cx={18} cy={-h + 20} rx={20} ry={10} fill={C.pine} transform={`rotate(30 18 ${-h + 20})`} />
                    </g>
                  )}
                </g>
              </g>
            );
          })}
          {/* the fund's coins: three of every four go into the pots */}
          {Array.from({ length: 8 }, (_, i) => {
            const p = clamp((f - tTh - i * 8) / 40);
            const tx = 700 + (i % 9) * 150;
            return p > 0 && p < 1 ? <g key={i} transform={`translate(${tween(p, 0, 1, 380, tx)},${tween(p, 0, 1, 700, 840) - Math.sin(p * Math.PI) * 200})`}><Coin r={18} spin={f * 0.3} /></g> : null;
          })}
          <g transform="translate(380,905)"><CoinStack n={Math.max(1, 8 - Math.round(clamp((f - tTh) / 80) * 6))} r={34} /></g>
          <Character design={SAM_YC} act={sam} f={f} x={480} y={905} scale={1.2} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

export const CH4: EShot[] = [
  { id: "struggle", first: 43, trans: () => ({ type: "whip", dur: 26, dir: 1 }), render: (f, T) => <Struggle f={f} T={T} /> },
  { id: "tension", first: 45, trans: () => ({ type: "whip", dur: 26, dir: -1 }), render: (f, T) => <Tension f={f} T={T} /> },
  { id: "stall", first: 47, trans: () => ({ type: "whip", dur: 26, dir: 1 }), render: (f, T) => <Stall f={f} T={T} /> },
  { id: "payday", first: 49, trans: () => ({ type: "whip", dur: 26, dir: -1 }), render: (f, T) => <Payday f={f} T={T} /> },
  { id: "launch", first: 53, trans: () => ({ type: "whip", dur: 26, dir: 1 }), render: (f, T) => <Launch f={f} T={T} /> },
  { id: "hydrazine", first: 56, trans: () => ({ type: "whip", dur: 26, dir: -1 }), render: (f, T) => <Hydrazine f={f} T={T} /> },
  { id: "seeds", first: 59, trans: () => ({ type: "whip", dur: 26, dir: 1 }), render: (f, T) => <Seeds f={f} T={T} /> },
];

export { Beam, LightPool, Motes, spr, Street };
