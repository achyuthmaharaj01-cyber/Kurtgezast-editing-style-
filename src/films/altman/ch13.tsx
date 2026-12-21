// Chapter 13: Stargate, io, the restructure, the valuation, the burn. Sentences 153-164.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Camera, Layer } from "../../components/camera/Camera";
import { Character } from "../../components/character/Character";
import { Act } from "../../components/character/types";
import { Glow, Motes } from "../../components/fx/fx";
import { Cash, Coin } from "../../components/props/biz";
import { Hills, Sky, Skyline, Smoke } from "../../sets/kit";
import { C } from "../../style/tokens";
import { E, clamp, mixHex, rand, shade, tween } from "../../lib/anim";
import { EShot, walker } from "./shot";
import { T, at, moves } from "./tl";
import { Overlay, Tag, headAt } from "../buffett/sets";
import { AX, ELLISON, IVE, SAM, SON, TRUMP } from "./cast";
import { Hourglass, LightPool, Table3D } from "../jensen/world";
import { NightSky, RoomBack, RoomFloor } from "../elon/sets";
import { CoinMound } from "../elon/things";
import { CoinTower } from "../elon/ch9";
import { DataHall, Furnace, TearPad, Tower, fadeIn, popIn } from "./props";
import { Art, Countryside, Dress, FloorLamp, FloorPlant, GroundDetail, Pendants, Plane } from "./dress";
import { Hall, Mail } from "./ch7";

/** A cartoon outline of the contiguous United States, about 1000 x 560. Origin = top left. */
const US = "M40,120 L120,40 L330,60 L520,70 L700,80 L760,60 L800,110 L880,90 L960,40 L990,70 L950,150 L900,200 L880,260 L840,330 L860,420 L840,470 L800,440 L760,380 L700,390 L640,420 L600,470 L560,520 L520,470 L470,430 L400,420 L330,450 L260,410 L200,380 L140,370 L80,330 L40,260 Z";

/** The small glowing pebble device. Origin = centre. */
const Pebble: React.FC<{ s?: number; glow?: number }> = ({ s = 1, glow = 1 }) => (
  <g transform={`scale(${s})`}>
    <ellipse cx={0} cy={6} rx={70} ry={46} fill="#000" opacity={0.15} />
    <rect x={-70} y={-44} width={140} height={88} rx={44} fill={C.chrome} />
    <rect x={-62} y={-38} width={124} height={40} rx={20} fill="#FFF" opacity={0.3} />
    <circle r={14} fill={C.screenGlow} opacity={0.5 + 0.5 * glow} />
    <circle r={34} fill={C.screenGlow} opacity={0.18 * glow} />
  </g>
);

/** A pie slice from angle a0 to a1 (degrees, 0 = up, clockwise). */
const slice = (r: number, a0: number, a1: number) => {
  const p = (a: number) => [r * Math.sin((a * Math.PI) / 180), -r * Math.cos((a * Math.PI) / 180)];
  const [x0, y0] = p(a0);
  const [x1, y1] = p(a1);
  return `M0,0 L${x0},${y0} A${r},${r} 0 ${a1 - a0 > 180 ? 1 : 0},1 ${x1},${y1} Z`;
};

// ───────────────────────────────────────── S63 the White House; Stargate (153-154)
const GZ = [960, 4300];
const sgK = (T: T) =>
  moves([
    at(0, GZ[0], 470, 1.0),
    at(T.find(153, "White") - 20, GZ[0], 420, 0.88, 50),
    at(T.find(153, "Trump") - 30, GZ[0] - 160, 470, 1.18, 40),
    at(T.find(153, "Larry") - 20, GZ[0] + 200, 470, 1.18, 40),
    at(T.find(153, "Masayoshi") - 20, GZ[0] + 400, 470, 1.18, 40),
    at(T.s(154) - 6, GZ[1], 470, 0.92, 32),
    at(T.find(154, "$500") - 20, GZ[1], 540, 1.05, 50),
    at(T.find(154, "data") - 20, GZ[1], 430, 0.86, 50),
  ]);
const Stargate: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = sgK(T);
  const tSa = T.find(153, "Sam");
  const tWh = T.find(153, "White");
  const tDo = T.find(153, "Donald");
  const tLa = T.find(153, "Larry");
  const tMa = T.find(153, "Masayoshi");
  const tUn = T.find(154, "unveiled");
  const tSt = T.find(154, "Stargate");
  const tBi = T.find(154, "billion");
  const tDa = T.find(154, "data");
  const tAm = T.find(154, "America");
  const ring = E.outBack(clamp((f - tSt + 6) / 30));
  const mound = E.inOutCubic(clamp((f - tBi + 20) / 70));
  const sites = [[180, 180], [260, 300], [420, 230], [560, 330], [690, 180], [770, 290], [600, 430], [880, 150], [360, 360], [130, 280]];
  const p = (seed: number, by: number, i: number): Act => ({ seed, expr: [[0, "neutral"], [by, i === 1 ? "proud" : "happy"], [tUn, "joy"]], gest: [[0, "clasp"], [by, i === 0 ? "explain" : "wave"], [by + 60, "clasp"], [tUn, "present"]], look: [[0, 0, 0], [by, 0, 0]], turn: [[0, i < 2 ? 0.3 : -0.3]] });
  const xs = [GZ[0] - 360, GZ[0] - 120, GZ[0] + 200, GZ[0] + 440];
  const people: [Parameters<typeof Character>[0]["design"], number][] = [[TRUMP, tDo], [SAM, tSa], [ELLISON, tLa], [SON, tMa]];
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="sg" focus={1}>
        <Layer depth={0.05} name="sky"><Sky id="sg-sky" mode="day" f={f} sun={[1500, 160]} x0={-1600} x1={6400} clouds={6} /></Layer>
        <Layer depth={0.6} name="house">
          {/* a white columned portico, seen from the lawn */}
          <g transform={`translate(${GZ[0]},760)`}>
            <rect x={-900} y={-420} width={1800} height={420} fill={mixHex(C.shirtWhite, C.steelBlue, 0.5)} />
            <rect x={-900} y={-430} width={1800} height={24} fill={C.chrome} />
            {Array.from({ length: 12 }, (_, i) => <rect key={i} x={-860 + i * 150} y={-360} width={80} height={110} rx={6} fill={C.screenBlue} opacity={0.5} />)}
            <path d="M-380,-430 L380,-430 L380,-60 L-380,-60 Z" fill={mixHex(C.shirtWhite, C.steelBlue, 0.75)} opacity={0.55} />
            <path d="M-380,-430 Q0,-560 380,-430 Z" fill={mixHex(C.shirtWhite, C.steelBlue, 0.4)} />
            {[-300, -180, -60, 60, 180, 300].map((x) => <rect key={x} x={x - 22} y={-420} width={44} height={420} rx={10} fill={mixHex(C.shirtWhite, C.steelBlue, 0.3)} />)}
            {[-300, -180, -60, 60, 180, 300].map((x) => <rect key={x} x={x + 8} y={-420} width={10} height={420} fill="#000" opacity={0.06} />)}
            <rect x={-420} y={-30} width={840} height={30} fill={C.chrome} />
          </g>
        </Layer>
        <Layer depth={1} name="ground">
          <rect x={-1600} y={880} width={8000} height={800} fill={C.grass} />
          <rect x={-1600} y={880} width={8000} height={14} fill={C.grassDark} opacity={0.6} />
          {/* a lectern */}
          <g transform={`translate(${GZ[0] - 360 + 120},905)`}>
            <path d="M-60,0 L60,0 L50,-200 L-50,-200 Z" fill={C.woodDark} />
            <rect x={-70} y={-220} width={140} height={30} rx={6} fill={C.woodDeep} />
            <circle cy={-130} r={26} fill={C.navyCloth} />
          </g>
          {people.map(([d, by], i) => <Character key={d.id} design={d} act={p(1900 + i, by, i)} f={f} x={xs[i]} y={905} scale={1.12} />)}
          {/* zone B: a map of America with a ring gate at its heart */}
          <g transform={`translate(${GZ[1] - 500},120)`}>
            <path d={US} fill={C.frameDark} transform="translate(10,14)" opacity={0.25} />
            <path d={US} fill={C.grass} />
            <path d={US} fill="none" stroke={C.grassDark} strokeWidth={8} />
            {sites.map(([x, y], i) => (
              <g key={i} transform={`translate(${x},${y}) scale(${0.32 * popIn(f, tDa - 10 + i * 6, 20)})`}>
                <DataHall s={1} f={f} />
              </g>
            ))}
          </g>
          {/* the ring */}
          <g transform={`translate(${GZ[1]},420) scale(${ring})`}>
            <circle r={200} fill={C.screenGlow} opacity={0.15} />
            <circle r={170} fill="none" stroke={C.steelDark} strokeWidth={46} />
            <circle r={170} fill="none" stroke={C.chrome} strokeWidth={24} />
            {Array.from({ length: 9 }, (_, i) => <circle key={i} cx={170 * Math.sin((i / 9) * Math.PI * 2)} cy={-170 * Math.cos((i / 9) * Math.PI * 2)} r={12} fill={C.screenGlow} opacity={0.6 + 0.4 * Math.sin(f / 6 + i)} />)}
            <circle r={146} fill={C.screenBlue} opacity={0.5 + 0.15 * Math.sin(f / 9)} />
            <circle r={90} fill={C.screenGlow} opacity={0.3 + 0.1 * Math.sin(f / 7)} />
          </g>
          <Glow id="sg-ring" x={GZ[1]} y={420} r={360} color={C.screenGlow} opacity={0.3 * ring} />
          {/* the money piling up in front of the map */}
          <g transform={`translate(${GZ[1]},${905 + (1 - mound) * 260})`}><CoinMound w={900} h={260} seed={7} /></g>
          <rect x={GZ[1] - 700} y={905} width={1400} height={300} fill={C.grass} />
          <Character design={SAM} act={{ seed: 1905, expr: [[0, "proud"], [tAm, "joy"]], gest: [[0, "presentL"], [tDa, "explainHi"]], look: [[0, 0.5, -0.4]], turn: [[0, 0.3]] }} f={f} x={GZ[1] - 760} y={905} scale={1.1} />
          <Motes f={f} seed={61} n={14} color={C.windowGlow} />
        </Layer>
      </Camera>
      <Overlay>
        <Tag f={f} at={tDo} hold={tLa - tDo - 8} text="Donald Trump" k={k} {...headAt(xs[0], 905, 1.12)} dx={1} dy={0} r={110} arrive="v" />
        <Tag f={f} at={tLa} hold={tMa - tLa - 8} text="Larry Ellison" k={k} {...headAt(xs[2], 905, 1.12)} dx={1} dy={0} r={110} arrive="v" />
        <Tag f={f} at={tMa} hold={T.e(153) - tMa + 10} text="Masayoshi Son" k={k} {...headAt(xs[3], 905, 1.12)} dx={1} dy={0} r={110} arrive="v" />
      </Overlay>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S64 io: the designer's company; a launch that waits (155-156)
const IZ = [960, 4000];
const ioK = (T: T) =>
  moves([
    at(0, IZ[0], 500, 1.0),
    at(T.find(155, "Jony") - 20, IZ[0] + 60, 470, 1.15, 50),
    at(T.find(155, "$6.5") - 20, IZ[0] + 260, 460, 0.98, 50),
    at(T.s(156) - 8, IZ[1], 500, 1.05, 32),
    at(T.find(156, "though") - 20, IZ[1] + 220, 480, 1.0, 50),
  ]);
const Io: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = ioK(T);
  const tAg = T.find(155, "agreed");
  const tJo = T.find(155, "Jony");
  const tHa = T.find(155, "hardware");
  const tSi = T.find(155, "$6.5");
  const tDe = T.find(155, "deal");
  const tGo = T.find(156, "goal");
  const tGe = T.find(156, "generation");
  const tTh = T.find(156, "though");
  const tDl = T.find(156, "delayed");
  const t27 = T.find(156, "2027");
  const hand = E.inOutCubic(clamp((f - tHa + 10) / 40));
  const coins = clamp((f - tSi + 10) / 80) * 34;
  const orbit = fadeIn(f, tGe - 10, 30);
  const pages = clamp((f - tDl + 6) / 50) * 7.99;
  const flipH = clamp((f - t27) / 30);
  const sam: Act = { seed: 2001, expr: [[0, "happy"], [tJo, "joy"], [tSi, "proud"]], gest: [[0, "explain"], [tJo, "handshake"], [tSi - 10, "presentL"]], look: [[0, 0.6, 0]], turn: [[0, 0.3]] };
  const ive: Act = { seed: 2002, expr: [[0, "curious"], [tJo, "happy"], [tDe, "proud"]], gest: [[0, "think"], [tJo, "handshake"], [tSi + 10, "presentL"]], look: [[0, -0.6, 0], [tSi + 10, 0.6, 0]], turn: [[0, -0.3]] };
  const samB: Act = { seed: 2003, expr: [[0, "proud"], [tTh, "nervous"], [t27, "tired"]], gest: [[0, "presentL"], [tTh, "clasp"], [t27, "shrug"]], look: [[0, 0.6, -0.3], [tDl, 0.7, -0.5]], turn: [[0, 0.3]] };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="io" focus={1}>
        <Layer depth={0.85} name="walls">
          <rect x={-1200} y={-400} width={3600} height={1160} fill={C.shirtWhite} />
          {[-700, -300, 300, 700, 1100].map((x) => <rect key={x} x={IZ[0] + x - 8} y={-400} width={16} height={1100} fill={C.chrome} opacity={0.35} />)}
          <Dress theme="studio" f={f} id="io-d" x0={-1200} x1={2400} seed={19} floorY={690} clear={[[IZ[0] - 420, IZ[0] + 480]]} />
          <FloorPlant x={IZ[0] - 660} y={690} f={f} seed={19} kind="monstera" pot={C.shirtWhite} />
          <FloorLamp id="io-fl" x={IZ[0] + 720} y={690} f={f} lit={0.5} />
          <Art x={IZ[0] - 330} y={250} w={200} h={260} kind="stripes" seed={19} frame={C.chrome} />
          <Pendants id="io-pd" xs={[IZ[0] - 760, IZ[0] + 820]} y={-90} f={f} len={140} color={C.chrome} lit={0.6} />
          <g transform={`translate(${IZ[1]},0)`}>
            <rect x={-1300} y={-400} width={2600} height={1100} fill={C.stageDark} />
          </g>
        </Layer>
        <Layer depth={0.92} name="floor">
          <rect x={-1200} y={690} width={3600} height={900} fill={shade(C.chrome, 0.1)} />
          <rect x={IZ[1] - 1300} y={700} width={2600} height={900} fill={C.stageMid} />
        </Layer>
        <Layer depth={1} name="action">
          <LightPool id="io-lp" x={IZ[0]} y={905} rx={700} ry={60} color={C.windowGlow} o={0.3} />
          <Character design={SAM} act={sam} f={f} x={IZ[0] - 170} y={905} scale={1.2} />
          <Character design={IVE} act={ive} f={f} x={IZ[0] + 150} y={905} scale={1.2} facing={-1} />
          {/* the pebble passes across the handshake */}
          <g transform={`translate(${tween(hand, 0, 1, IZ[0] + 70, IZ[0] - 70)},${720 - 90 * Math.sin(hand * Math.PI)})`} opacity={fadeIn(f, tHa - 20, 16)}><Pebble s={0.6} /></g>
          {/* the price, in coins, stacking beside the designer */}
          <g transform={`translate(${IZ[0] + 560},905)`}><CoinTower n={coins} r={46} /></g>
          {/* zone B: one device on a stand, a family of them in orbit, and a calendar that keeps turning */}
          <g transform={`translate(${IZ[1]},905)`}>
            <path d="M-160,0 L160,0 L120,-200 L-120,-200 Z" fill={C.steelDark} />
            <rect x={-140} y={-214} width={280} height={20} rx={8} fill={C.steel} />
          </g>
          <path d={`M${IZ[1] - 100},-200 L${IZ[1] + 100},-200 L${IZ[1] + 340},905 L${IZ[1] - 340},905 Z`} fill={C.windowGlow} opacity={0.14} />
          <g transform={`translate(${IZ[1]},620)`}><Pebble s={1.2} /></g>
          {[0, 1, 2, 3, 4].map((i) => {
            const a = f / 50 + (i / 5) * Math.PI * 2;
            return <g key={i} transform={`translate(${IZ[1] + Math.cos(a) * 360},${430 + Math.sin(a) * 90}) scale(${0.45 + 0.1 * Math.sin(a)})`} opacity={orbit * (0.5 + 0.3 * Math.sin(a))}><Pebble s={1} glow={0.5} /></g>;
          })}
          <g transform={`translate(${IZ[1] + 620},300)`}><TearPad s={0.9} torn={pages} pages={9} color={C.slateBlue} /></g>
          <g transform={`translate(${IZ[1] + 620},700) rotate(${180 * E.inOutCubic(flipH)})`} opacity={fadeIn(f, tDl - 10, 20)}><Hourglass s={0.9} fill={0.5} f={f} /></g>
          <Character design={SAM} act={samB} f={f} x={IZ[1] - 520} y={905} scale={1.15} />
          <Motes f={f} seed={63} n={12} color={C.windowGlow} />
        </Layer>
      </Camera>
      <Overlay>
        <Tag f={f} at={tJo} hold={tSi - tJo} text="Jony Ive" k={k} {...headAt(IZ[0] + 150, 905, 1.2)} dx={1} dy={0} r={110} arrive="v" />
      </Overlay>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S65 the overhaul: the cap comes off; who owns what (157-159)
const OZ = [960, 3600];
const reK = (T: T) =>
  moves([
    at(0, OZ[0] - 60, 480, 1.0),
    at(T.find(157, "chased") - 10, OZ[0] + 40, 470, 1.07, 50),
    at(T.find(158, "restructured") - 20, OZ[0] + 160, 460, 1.08, 50),
    at(T.find(158, "lifting") - 20, OZ[0] + 300, 400, 1.15, 50),
    at(T.s(159) - 24, OZ[1], 480, 1.0, 50),
    at(T.find(159, "nonprofit") - 20, OZ[1] - 60, 450, 1.15, 50),
    at(T.find(159, "worth") - 20, OZ[1] + 120, 470, 0.98, 50),
  ]);
const Restructure: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = reK(T);
  const tCo = T.find(157, "corporate");
  const tCh = T.find(157, "chased");
  const tRe = T.find(158, "restructured");
  const tBe = T.find(158, "benefit");
  const tLi = T.find(158, "lifting");
  const tMi = T.find(159, "Microsoft");
  const tSt = T.find(159, "stake");
  const tNo = T.find(159, "nonprofit");
  const tGo = T.find(159, "governance");
  const t26 = T.find(159, "26");
  const tWo = T.find(159, "worth");
  const plan = clamp((f - tCo + 10) / 40);
  const morph = E.inOutCubic(clamp((f - tRe + 10) / 50));
  const lid = E.inOutCubic(clamp((f - tLi + 6) / 40));
  const spill = clamp((f - tLi - 10) / 120);
  const sMs = E.outBack(clamp((f - tMi + 10) / 30));
  const sFo = E.outBack(clamp((f - tNo + 10) / 30));
  const key = popIn(f, tGo - 10, 20);
  const pile = E.inOutCubic(clamp((f - tWo + 10) / 60));
  const sam: Act = { seed: 2101, expr: [[0, "scheming"], [tCh, "earnest"], [tLi, "joy"]], gest: [[0, "hold"], [tRe, "presentL"], [tLi + 10, "cheer"]], look: [[0, 0.6, 0], [tLi, 0.5, -0.6]], turn: [[0, 0.3]] };
  const samB: Act = { seed: 2102, expr: [[0, "proud"]], gest: [[0, "presentL"], [tGo, "explainHi"]], look: [[0, 0.6, -0.2]], turn: [[0, 0.3]] };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="rs" focus={1}>
        <Layer depth={0.05} name="sky"><Sky id="rs-sky" mode="day" f={f} sun={[300, 160]} x0={-1600} x1={6000} clouds={6} /></Layer>
        <Layer depth={0.4} name="hills"><Hills y={760} color={mixHex(C.hill, C.skyDayBottom, 0.35)} seed={181} amp={80} x0={-1600} x1={6000} /><Plane f={f} x0={-1600} x1={6000} y={110} speed={1.7} /></Layer>
        <Layer depth={0.6} name="fields">
          <rect x={-1600} y={800} width={8400} height={700} fill={C.grass} />
          <Countryside f={f} y={810} x0={-1600} x1={6800} seed={181} />
        </Layer>
        <Layer depth={1} name="ground">
          <rect x={-1600} y={880} width={7600} height={800} fill={C.grass} />
          <GroundDetail f={f} x0={-1600} x1={6000} y0={950} y1={1140} seed={182} n={150} />
          {/* Sam with his plan; the building behind him changes shape */}
          <g transform={`translate(${OZ[0] - 120},885)`}>
            <g opacity={1 - morph}><Hall f={f} s={0.9} id="rs-h" /></g>
            <g opacity={morph} transform={`scale(${0.9 + 0.1 * morph})`}>
              <rect x={-280} y={-460} width={560} height={460} fill={C.shirtWhite} />
              <rect x={-280} y={-460} width={560} height={40} fill={C.teal} />
              {Array.from({ length: 4 }, (_, r) => Array.from({ length: 5 }, (_, c) => <rect key={`${r}-${c}`} x={-240 + c * 100} y={-400 + r * 90} width={70} height={60} rx={8} fill={C.screenBlue} opacity={0.55} />))}
              <g transform="translate(0,-520)">
                <circle r={56} fill={C.teal} />
                <path d="M0,24 C-30,4 -28,-20 -12,-20 C-4,-20 0,-14 0,-10 C0,-14 4,-20 12,-20 C28,-20 30,4 0,24 Z" fill={C.shirtWhite} transform="scale(1.4)" />
              </g>
            </g>
          </g>
          <Character design={SAM} act={sam} f={f} x={OZ[0] + 230} y={905} scale={1.15} rightProp={<g transform={`translate(0,-50) scale(${plan})`}><rect x={-60} y={-40} width={120} height={80} rx={6} fill={C.blueprint} /><path d="M-40,-20 L40,-20 M-40,0 L20,0 M-40,20 L30,20" stroke={C.blueprintLine} strokeWidth={5} /></g>} />
          {/* the capped jar: the lid lifts and the coins spill */}
          <g transform={`translate(${OZ[0] + 640},880)`}>
            <ellipse cy={6} rx={200} ry={18} fill="#000" opacity={0.22} />
            <rect x={-150} y={-440} width={300} height={440} rx={40} fill={C.screenBlue} opacity={0.15} />
            <rect x={-140} y={-405} width={280} height={405} rx={30} fill={C.brass} />
            <rect x={-150} y={-440} width={300} height={440} rx={40} fill="none" stroke={C.steel} strokeWidth={12} />
            <g transform={`translate(${260 * lid},${-470 - 360 * lid}) rotate(${50 * lid})`} opacity={1 - clamp((lid - 0.7) / 0.3)}>
              <rect x={-180} y={-24} width={360} height={48} rx={14} fill={C.tickerRed} />
              <rect x={-60} y={-50} width={120} height={30} rx={10} fill={shade(C.tickerRed, -0.15)} />
            </g>
            {Array.from({ length: 22 }, (_, i) => {
              const p = (spill * 1.6 + rand(i, 1)) % 1;
              if (spill <= 0) return null;
              const dir = i % 2 ? 1 : -1;
              const x = dir * (40 + p * (200 + rand(i, 2) * 220));
              const y = -440 - 220 * Math.sin(p * Math.PI) + p * 420;
              return <g key={i} transform={`translate(${x},${y})`}><Coin r={22} spin={f * 0.3 + i} /></g>;
            })}
          </g>
          {/* zone B: the ownership pie */}
          <g transform={`translate(${OZ[1]},440)`}>
            <circle r={330} fill={C.frameDark} opacity={0.2} transform="translate(10,14)" />
            <circle r={320} fill={C.steel} opacity={0.6} />
            <g transform={`scale(${sMs})`} style={{}}>
              <path d={slice(320, 0, 0.27 * 360)} fill={C.steelBlue} transform={`translate(${16 * Math.sin((0.135 * 360 * Math.PI) / 180)},${-16 * Math.cos((0.135 * 360 * Math.PI) / 180)})`} />
            </g>
            <g transform={`scale(${sFo})`}>
              <path d={slice(320, 0.27 * 360, 0.53 * 360)} fill={C.shirtWhite} transform={`translate(${16 * Math.sin((0.4 * 360 * Math.PI) / 180)},${-16 * Math.cos((0.4 * 360 * Math.PI) / 180)})`} />
            </g>
            {/* icons on the slices */}
            <g transform={`translate(${190 * Math.sin((0.135 * 360 * Math.PI) / 180)},${-190 * Math.cos((0.135 * 360 * Math.PI) / 180) + 40}) scale(${0.2 * sMs})`}><Tower w={300} h={420} color={C.slateBlue} lit={0.6} seed={9} /></g>
            <g transform={`translate(${190 * Math.sin((0.4 * 360 * Math.PI) / 180)},${-190 * Math.cos((0.4 * 360 * Math.PI) / 180) + 70}) scale(${0.22 * sFo})`}><Hall f={f} id="rs-ph" /></g>
            {/* the governance key over the foundation's slice */}
            <g transform={`translate(${300 * Math.sin((0.4 * 360 * Math.PI) / 180) + 80},${-300 * Math.cos((0.4 * 360 * Math.PI) / 180) + 40}) scale(${key}) rotate(-30)`}>
              <circle r={34} fill={C.brass} />
              <circle r={14} fill={C.brassDark} />
              <rect x={28} y={-10} width={90} height={20} rx={6} fill={C.brass} />
              <rect x={90} y={8} width={14} height={24} fill={C.brass} />
              <rect x={64} y={8} width={14} height={18} fill={C.brass} />
            </g>
          </g>
          {/* the foundation's share as a pile of coins */}
          <g transform={`translate(${OZ[1] + 620},${905 + (1 - pile) * 200})`}><CoinMound w={420} h={200} seed={13} /></g>
          <rect x={OZ[1] + 380} y={905} width={500} height={240} fill={C.grass} />
          <Character design={SAM} act={samB} f={f} x={OZ[1] - 560} y={905} scale={1.1} />
          <Motes f={f} seed={65} n={12} color={C.windowGlow} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S66 users, valuation, the IPO filing (160-162)
const VZ = [960, 3500, 6100];
const vaK = (T: T) =>
  moves([
    at(0, VZ[0], 470, 0.95),
    at(T.find(160, "900") - 20, VZ[0] + 120, 420, 1.05, 50),
    at(T.s(161) - 8, VZ[1], 520, 1.0, 32),
    at(T.find(161, "closed") - 10, VZ[1] + 60, 480, 1.08, 60),
    at(T.find(161, "122") + 20, VZ[1] + 120, 420, 0.98, 60),
    at(T.find(161, "852") - 20, VZ[1] + 60, 380, 0.9, 50),
    at(T.find(161, "valuation") - 40, VZ[1] + 100, 260, 0.78, 70),
    at(T.s(162) - 8, VZ[2], 500, 1.0, 32),
    at(T.find(162, "paperwork") - 10, VZ[2] + 100, 490, 1.06, 60),
    at(T.find(162, "wait") - 20, VZ[2] + 220, 480, 1.1, 50),
  ]);
const Valuation: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = vaK(T);
  const tCh = T.find(160, "ChatGPT");
  const t90 = T.find(160, "900");
  const tWe = T.find(160, "weekly");
  const tCl = T.find(161, "closed");
  const tBi = T.find(161, "billion");
  const tVa = T.find(161, "valuation");
  const tFi = T.find(162, "filed");
  const tIp = T.find(162, "IPO");
  const tSi = T.find(162, "signaling");
  const tWa = T.find(162, "wait");
  const users = clamp((f - tCh + 10) / (tWe - tCh + 40));
  const coins = clamp((f - tCl + 10) / 90) * 26;
  const tall = E.inOutCubic(clamp((f - tVa + 40) / 80));
  const env = E.inOutCubic(clamp((f - tFi + 6) / 60));
  const flip = E.inOutCubic(clamp((f - tWa + 10) / 30));
  const sam: Act = { seed: 2201, expr: [[0, "happy"], [t90, "joy"]], gest: [[0, "presentL"], [t90, "explainHi"]], look: [[0, 0.6, -0.3]], turn: [[0, 0.3]], hop: [t90 + 10] };
  const inv = (seed: number, i: number): Act => ({ seed, expr: [[0, "happy"], [tVa, "joy"]], gest: [[0, "carry"], [tVa + i * 8, "cheer"]], look: [[0, i ? -0.5 : 0.5, -0.4]], turn: [[0, i ? -0.3 : 0.3]] });
  const samC: Act = { seed: 2202, expr: [[0, "scheming"], [tSi, "earnest"], [tWa, "tired"]], gest: [[0, "hold"], [tFi + 20, "presentL"], [tWa, "shrug"]], look: [[0, 0.6, 0]], turn: [[0, 0.3]] };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="va" focus={1}>
        <Layer depth={0.05} name="sky"><NightSky id="va-sky" f={f} band={0.6} /></Layer>
        <Layer depth={0.4} name="city"><Skyline y={860} seed={191} color={mixHex(C.steelBlue, C.nightTop, 0.55)} lit f={f} x0={-1400} x1={8000} hmin={160} hmax={420} /></Layer>
        <Layer depth={1} name="ground">
          <rect x={-1400} y={880} width={9400} height={800} fill={mixHex(C.slate, C.nightTop, 0.4)} />
          {/* zone A: a wall of 900 user lights */}
          <g transform={`translate(${VZ[0] + 260},400)`}>
            <rect x={-480} y={-330} width={960} height={660} rx={16} fill={C.frameDark} />
            <rect x={-464} y={-314} width={928} height={628} rx={10} fill={C.nightTop} />
            {Array.from({ length: 900 }, (_, i) => {
              const c = i % 36;
              const r = Math.floor(i / 36);
              const on = rand(i, 4) < users * 1.05;
              return (
                <g key={i} transform={`translate(${-437 + c * 25},${-288 + r * 24})`} opacity={on ? 1 : 0.25}>
                  <circle cy={-4} r={4.5} fill={on ? C.screenGlow : C.steel} />
                  <path d="M-7,9 Q-7,1 0,1 Q7,1 7,9 Z" fill={on ? C.screenGlow : C.steel} />
                </g>
              );
            })}
          </g>
          <Glow id="va-g" x={VZ[0] + 260} y={400} r={600} color={C.screenGlow} opacity={0.25 * users} />
          <Character design={SAM} act={sam} f={f} x={VZ[0] - 520} y={905} scale={1.15} />
          {/* zone B: the round pours in; the tower of value climbs */}
          <g transform={`translate(${VZ[1] + 320},905)`}>
            <Tower w={380} h={300 + 1300 * tall} color={C.brassDark} lit={0.5} seed={33} crown={C.brass} />
            <Glow id="va-t" x={0} y={-300 - 1300 * tall} r={260} color={C.windowGlow} opacity={0.5 * tall} />
          </g>
          <g transform={`translate(${VZ[1] - 220},905)`}><CoinTower n={coins} r={52} /></g>
          {[AX.exec2, AX.exec1].map((d, i) => <Character key={d.id} design={d} act={inv(2210 + i, i)} f={f} x={VZ[1] - 520 + i * 560} y={905} scale={1.1} facing={(i ? -1 : 1) as 1 | -1} rightProp={<g transform="translate(-30,-10)"><Cash w={90} h={44} n={4} /></g>} />)}
          {/* zone C: a sealed envelope slides into the exchange; the hourglass turns over */}
          <g transform={`translate(${VZ[2] + 300},880)`}>
            <rect x={-420} y={-520} width={840} height={520} fill={C.limestone} />
            <path d="M-460,-520 L0,-660 L460,-520 Z" fill={C.limestoneShade} />
            {[-330, -200, -66, 66, 200, 330].map((x) => <rect key={x} x={x - 26} y={-500} width={52} height={500} rx={10} fill={C.shirtWhite} />)}
            <rect x={-420} y={-560} width={840} height={36} fill={C.nightTop} />
            {Array.from({ length: 14 }, (_, i) => <rect key={i} x={-400 + i * 58} y={-552} width={40} height={20} rx={4} fill={(i + Math.floor(f / 8)) % 3 ? C.tickerGreen : C.tickerRed} opacity={0.8} />)}
            <rect x={-70} y={-160} width={140} height={160} rx={8} fill={C.nightTop} />
          </g>
          <g transform={`translate(${tween(env, 0, 1, VZ[2] - 400, VZ[2] + 300)},${tween(env, 0, 1, 600, 780) - 120 * Math.sin(env * Math.PI)}) scale(${1.4 - 0.7 * env})`} opacity={1 - clamp((env - 0.85) / 0.15)}>
            <Mail s={1} />
            <g transform="translate(0,8)">
              <rect x={-16} y={-6} width={32} height={26} rx={5} fill={C.royalRed} />
              <path d="M-10,-6 L-10,-16 Q0,-28 10,-16 L10,-6" stroke={C.royalRed} strokeWidth={5} fill="none" />
            </g>
          </g>
          <g transform={`translate(${VZ[2] + 860},720) rotate(${180 * flip})`} opacity={fadeIn(f, tSi - 10, 20)}><Hourglass s={1.1} fill={0.5} f={f} /></g>
          <Character design={SAM} act={samC} f={f} x={VZ[2] - 560} y={905} scale={1.15} />
          <Motes f={f} seed={67} n={14} color={C.windowGlow} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S67 the furnace (163-164)
const brK = (T: T) =>
  moves([
    at(0, 960, 500, 1.0),
    at(T.find(163, "risky") - 20, 1000, 460, 1.15, 50),
    at(T.find(164, "revenue") - 20, 700, 470, 0.95, 50),
    at(T.find(164, "December") - 20, 1180, 430, 1.05, 60),
    at(T.find(164, "burn") - 20, 1060, 400, 1.18, 50),
  ]);
const Burn: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = brK(T);
  const tMa = T.find(163, "math");
  const tRi = T.find(163, "risky");
  const tRe = T.find(164, "revenue");
  const tSu = T.find(164, "surging");
  const tDe = T.find(164, "December");
  const tPr = T.find(164, "projected");
  const tBu = T.find(164, "burn");
  const tBi = T.find(164, "billion");
  const inflow = clamp((f - tSu + 10) / 40);
  const roar = 0.6 + 0.4 * clamp((f - tBu + 10) / 40);
  const shovel = clamp((f - tPr) / 200);
  const sam: Act = { seed: 2301, expr: [[0, "earnest"], [tMa, "nervous"], [tSu, "happy"], [tPr, "nervous"], [tBu, "shocked"]], gest: [[0, "think"], [tSu, "presentL"], [tPr, "sides"], [tBi, "clasp"]], look: [[0, 0.5, -0.2], [tSu, -0.6, -0.2], [tBu, 0.5, -0.5]], turn: [[0, 0.2]] };
  const work = (seed: number, i: number): Act => ({ seed, expr: [[0, "tired"], [tBu, "nervous"]], gest: [[0, "carry"]], look: [[0, 0.6, 0]], turn: [[0, 0.3]] });
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="br" focus={1}>
        <Layer depth={0.85} name="room">
          <RoomBack id="brw" f={f} wall={C.brickWall} panels="brick" lamps={4} night={0.55} x0={-900} x1={3000} />
        </Layer>
        <Layer depth={0.92} name="floor"><RoomFloor id="brf" color={C.slate} dark={C.slateDark} kind="tiles" night={0.4} /></Layer>
        <Layer depth={1} name="action">
          {/* revenue flows in through a pipe from the left */}
          <path d="M-500,300 L200,300 Q300,300 300,400" stroke={C.steelDark} strokeWidth={70} fill="none" />
          {Array.from({ length: 14 }, (_, i) => {
            const p = ((f - tSu) / 40 + i / 14) % 1;
            if (inflow <= 0 || p < 0) return null;
            return <g key={i} transform={`translate(${tween(p, 0, 1, 300, 600)},${tween(p, 0, 1, 420, 860) - 80 * Math.sin(p * Math.PI)})`} opacity={inflow}><Coin r={22} spin={f * 0.3 + i} /></g>;
          })}
          <g transform="translate(560,905)"><CoinMound w={360} h={160 * (0.4 + 0.6 * inflow)} seed={3} /></g>
          {/* the furnace eats it */}
          <g transform="translate(1220,905)"><Furnace s={1.05 * roar + 0.05} f={f} burn={roar} id="br-fn" /></g>
          <Smoke x={1220} y={905 - 800 * (1.05 * roar + 0.05)} f={f} s={1.4} color={C.cloudShade} n={8} />
          {/* cash bundles shovelled in by two workers */}
          {[AX.founder4, AX.user2].map((d, i) => {
            const x = 780 + i * 160;
            return <Character key={d.id} design={d} act={work(2310 + i, i)} f={f} x={x + 30 * Math.sin(f / 12 + i)} y={905 + i * 16} scale={1.0} rightProp={<g transform="translate(-30,-10)"><Cash w={80} h={40} n={3} /></g>} />;
          })}
          {Array.from({ length: 10 }, (_, i) => {
            const p = ((f / 50 + i / 10) % 1);
            if (shovel <= 0) return null;
            const x = tween(p, 0, 1, 980, 1180);
            const y = 700 - 220 * Math.sin(p * Math.PI) + p * 60;
            return <g key={i} transform={`translate(${x},${y}) rotate(${p * 200})`} opacity={shovel * (1 - p)}><Cash w={80} h={40} n={2} /></g>;
          })}
          <Character design={SAM} act={sam} f={f} x={1640} y={905} scale={1.15} facing={-1} />
          {/* a report flops onto the floor */}
          <g transform={`translate(1480,${tween(E.outCubic(clamp((f - tDe) / 30)), 0, 1, -200, 280)}) rotate(${-14 + 14 * clamp((f - tDe) / 30)})`} opacity={fadeIn(f, tDe - 6, 10)}>
            <rect x={-130} y={-80} width={260} height={160} rx={6} fill={C.paper} />
            <circle cy={-70} r={10} fill={C.royalRed} />
            <rect x={-110} y={-60} width={140} height={20} rx={6} fill={C.inkSoft} />
            {[0, 1, 2].map((r) => <rect key={r} x={-110} y={-24 + r * 24} width={150 - r * 30} height={10} rx={5} fill={C.paperShade} />)}
            <path d="M50,60 L80,20 L100,40 L120,-40" stroke={C.tickerRed} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </g>
          <Motes f={f} seed={69} n={18} color={C.fire} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

export const CH13: EShot[] = [
  { id: "stargate", first: 153, trans: () => ({ type: "whip", dur: 26, dir: -1 }), render: (f, T) => <Stargate f={f} T={T} /> },
  { id: "io", first: 155, trans: () => ({ type: "whip", dur: 26, dir: 1 }), render: (f, T) => <Io f={f} T={T} /> },
  { id: "restructure", first: 157, trans: () => ({ type: "whip", dur: 26, dir: -1 }), render: (f, T) => <Restructure f={f} T={T} /> },
  { id: "valuation", first: 160, trans: () => ({ type: "whip", dur: 26, dir: 1 }), render: (f, T) => <Valuation f={f} T={T} /> },
  { id: "burn", first: 163, trans: () => ({ type: "whip", dur: 26, dir: -1 }), render: (f, T) => <Burn f={f} T={T} /> },
];
