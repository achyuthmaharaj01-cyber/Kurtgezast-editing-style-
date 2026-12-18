// Chapter 12: the staff revolt, the return, the charter. Sentences 143-152.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Camera, Layer } from "../../components/camera/Camera";
import { Character } from "../../components/character/Character";
import { Act } from "../../components/character/types";
import { Glow, Motes } from "../../components/fx/fx";
import { Hills, Sky, Skyline } from "../../sets/kit";
import { C } from "../../style/tokens";
import { E, clamp, mixHex, rand, shade, tween } from "../../lib/anim";
import { EShot, walker } from "./shot";
import { T, at, moves } from "./tl";
import { Overlay, Tag, headAt } from "../buffett/sets";
import { AX, ILYA, SAM } from "./cast";
import { ChairBack, LightPool, Table3D } from "../jensen/world";
import { NightSky, RoomBack, RoomFloor } from "../elon/sets";
import { Box, TearPad, fadeIn, popIn } from "./props";
import { Hall } from "./ch7";
import { CityFar, Dress, Flock, GroundDetail } from "./dress";
import { RoadSign } from "./ch10";

type D = Parameters<typeof Character>[0]["design"];
const STAFF: D[] = [AX.founder1, AX.scientist2, AX.user1, AX.founder4, AX.user3, AX.founder2, AX.scientist1, AX.user2];

/** Darkens a Hall drawn at scale s at the same origin: windows and mind go out. `o` 0..1. */
const HallDark: React.FC<{ s: number; o: number }> = ({ s, o }) => (
  <g transform={`scale(${s})`} opacity={o}>
    {[-180, -60, 60, 180].map((x) => <rect key={x} x={x - 28} y={-320} width={56} height={260} rx={28} fill={C.nightTop} />)}
    <circle cy={-560} r={74} fill={C.steelDark} />
    <circle cy={-560} r={48} fill={C.teeCharcoal} />
    <rect x={-260} y={-380} width={520} height={380} fill={C.nightTop} opacity={0.25} />
  </g>
);

/** A scribbled signature. Origin = left end. */
const Sig: React.FC<{ w: number; seed: number; p: number; color?: string }> = ({ w, seed, p, color = C.ink }) => {
  if (p <= 0) return null;
  let d = "M0,0";
  for (let i = 1; i <= 8; i++) d += ` Q${(w * (i - 0.5)) / 8},${(rand(seed + i, 1) - 0.5) * 34} ${(w * i) / 8},${(rand(seed + i, 2) - 0.5) * 12}`;
  return <path d={d} pathLength={1} strokeDasharray={`${p} 1`} stroke={color} strokeWidth={4} fill="none" strokeLinecap="round" />;
};

// ───────────────────────────────────────── S60 Monday: the staff revolt (143-146)
const RZ = { hall: 1250, letter: 2620, grid: 3420 };
const revK = (T: T) =>
  moves([
    at(0, 900, 500, 0.95),
    at(T.find(143, "staff") - 10, 800, 520, 1.1, 50),
    at(T.s(144) - 10, 2980, 470, 0.88, 50),
    at(T.find(144, "signed") - 20, RZ.letter + 80, 440, 1.12, 50),
    at(T.find(144, "threatening") - 20, RZ.grid - 120, 460, 1.0, 60),
    at(T.find(145, "Ilya") - 20, RZ.letter - 40, 520, 1.12, 50),
    at(T.s(146) - 10, 1000, 480, 0.86, 40),
  ]);
const Revolt: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = revK(T);
  const tMo = T.find(143, "Monday");
  const tRe = T.find(143, "revolted");
  const tRo = T.find(144, "Roughly");
  const tSi = T.find(144, "signed");
  const tTh = T.find(144, "threatening");
  const tBo = T.find(144, "board");
  const tRi = T.find(144, "reinstated");
  const tIl = T.find(145, "Ilya");
  const tVo = T.find(145, "voted");
  const tSg = T.find(145, "signed");
  const tAp = T.find(145, "apologized");
  const tWi = T.find(146, "Without");
  const tEm = T.find(146, "empty");
  const sig = clamp((f - tRo) / (tRi - tRo + 20));
  const dots = clamp((f - tRo + 10) / (tTh - tRo + 40));
  const shake = clamp((f - tBo + 10) / 20) * (1 - clamp((f - tRi - 40) / 30)) * Math.sin(f * 1.4) * 3;
  const ilyaW = walker(f, tIl - 30, tVo, RZ.letter - 600, RZ.letter - 250, 1.15);
  const ilyaSig = clamp((f - tSg) / 30);
  const empty = E.inOutCubic(clamp((f - tWi + 10) / 60));
  const leave = (i: number) => walker(f, tWi - 30 + i * 6, tWi + 150 + i * 6, 20 + i * 132, -700 + i * 70, 1.05);
  const staff = (seed: number, i: number): Act => ({ seed, expr: [[0, "angry"], [tRe + i * 4, i % 3 ? "angry" : "earnest"], [tWi, "sad"]], gest: [[0, i % 2 ? "fist" : "cheer"], [tWi - 20, "carry"]], look: [[0, 0.6, -0.3], [tWi, -0.6, 0]], turn: [[0, 0.4], [tWi, -0.3]], hop: [tRe + i * 9] });
  const ilya: Act = { seed: 1601, expr: [[0, "sad"], [tSg, "nervous"], [tAp, "sad"]], gest: [[0, "clasp"], [tSg - 10, "point"], [tAp, "clasp"]], look: [[0, 0.6, 0], [tSg, 0.5, -0.4], [tAp, -0.3, 0.4]], turn: [[0, 0.4]] };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="rv" focus={1}>
        <Layer depth={0.05} name="sky"><Sky id="rv-sky" mode="day" f={f} sun={[300, 200]} x0={-1600} x1={5600} clouds={6} /></Layer>
        <Layer depth={0.4} name="hills"><Hills y={760} color={mixHex(C.hill, C.skyDayBottom, 0.35)} seed={161} amp={80} x0={-1600} x1={5600} /><Flock f={f} x0={-1600} x1={5600} y={150} n={6} seed={161} /></Layer>
        <Layer depth={0.58} name="town">
          <CityFar id="rv-cf" f={f} y={850} x0={-1600} x1={6400} seed={161} color={mixHex(C.steelBlue, C.skyDayBottom, 0.5)} hs={0.55} cranes={false} />
          <rect x={-1600} y={840} width={8000} height={700} fill={C.grass} />
        </Layer>
        <Layer depth={1} name="ground">
          <rect x={-1600} y={880} width={7400} height={800} fill={C.grass} />
          <rect x={-1600} y={880} width={7400} height={14} fill={C.grassDark} opacity={0.6} />
          <GroundDetail f={f} x0={-1600} x1={5800} y0={950} y1={1140} seed={162} n={150} />
          {/* the hall: shaken by the letter, hollow when the staff walk */}
          <g transform={`translate(${RZ.hall + shake},885)`}>
            <Hall f={f} s={1.0} id="rv-h" board={1} />
            <HallDark s={1.0} o={empty} />
          </g>
          {/* the open letter on a stand */}
          <g transform={`translate(${RZ.letter},880)`}>
            <rect x={-12} y={-200} width={24} height={200} fill={C.woodDark} />
            <path d="M-120,0 L-12,-160 M120,0 L12,-160" stroke={C.woodDark} strokeWidth={18} />
            <g transform="translate(0,-480)">
              <rect x={-290} y={-330} width={580} height={660} rx={10} fill={C.parchment} />
              <rect x={-290} y={-330} width={580} height={660} rx={10} fill="none" stroke={C.parchmentShade} strokeWidth={8} />
              {[0, 1, 2, 3].map((i) => <rect key={i} x={-240} y={-290 + i * 30} width={[480, 440, 470, 300][i]} height={12} rx={6} fill={C.parchmentShade} />)}
              {Array.from({ length: 30 }, (_, i) => (
                <g key={i} transform={`translate(${-250 + (i % 3) * 170},${-140 + Math.floor(i / 3) * 42})`}>
                  <Sig w={140} seed={i * 11} p={clamp(sig * 32 - i)} color={i % 4 === 0 ? C.navyCloth : C.ink} />
                </g>
              ))}
              {/* Ilya's own signature at the foot, in red */}
              <g transform="translate(-120,300)"><Sig w={240} seed={777} p={ilyaSig} color={C.royalRed} /></g>
            </g>
          </g>
          {/* the 770 staff as a grid of tokens; the share that signed turns green */}
          <g transform={`translate(${RZ.grid},420)`}>
            <rect x={-380} y={-260} width={760} height={520} rx={16} fill={C.frameDark} />
            <rect x={-366} y={-246} width={732} height={492} rx={10} fill={C.nightTop} />
            {Array.from({ length: 770 }, (_, i) => {
              const c = i % 35;
              const r = Math.floor(i / 35);
              const signed = rand(i, 9) < 0.95 && rand(i, 8) < dots * 1.05;
              return <circle key={i} cx={-340 + c * 20} cy={-220 + r * 21} r={7} fill={signed ? C.chartUp : C.steel} opacity={signed ? 1 : 0.5} />;
            })}
          </g>
          <rect x={RZ.grid - 12} y={680} width={24} height={200} fill={C.steelDark} />
          {/* boxes at the staff's feet: ready to quit */}
          {[0, 1, 2, 3].map((i) => <g key={i} transform={`translate(${RZ.grid - 300 + i * 200},905) scale(${popIn(f, tTh + i * 8, 20)})`}><Box s={0.7} f={f} /></g>)}
          <Character design={ILYA} act={ilya} f={f} x={ilyaW.x} y={905} scale={1.15} walk={ilyaW.walk} />
          {STAFF.map((d, i) => {
            const w = leave(i);
            return <Character key={d.id} design={d} act={staff(1610 + i, i)} f={f} x={w.x} y={905 + (i % 2) * 22} scale={1.05} facing={f > tWi - 30 ? -1 : 1} walk={w.walk} rightProp={f > tWi - 20 ? <g transform="translate(-40,-10)"><Box s={0.5} f={f} /></g> : undefined} />;
          })}
          {/* wind through the empty hall */}
          {empty > 0 && [0, 1, 2].map((i) => <path key={i} d={`M${RZ.hall - 300 + ((f * 6 + i * 200) % 700)},${600 + i * 70} q40,-20 80,0 t80,0`} stroke={C.shirtWhite} strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.5 * empty} />)}
          <Motes f={f} seed={51} n={14} color={C.windowGlow} />
        </Layer>
      </Camera>
      <Overlay>
        <Tag f={f} at={tIl} hold={tAp - tIl + 40} text="Ilya Sutskever" k={k} {...headAt(ilyaW.x, 905, 1.15)} dx={-1} dy={0} r={110} arrive="v" />
      </Overlay>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S61 five days later, he returns (147-148)
const retK = (T: T) =>
  moves([
    at(0, 760, 520, 1.0),
    at(T.find(147, "Sam") - 20, 900, 500, 1.1, 50),
    at(T.find(147, "board") - 20, 1000, 430, 0.95, 50),
    at(T.s(148) - 10, 1560, 460, 1.12, 40),
  ]);
const Return: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = retK(T);
  const tLa = T.find(147, "Late");
  const tFi = T.find(147, "five");
  const tOu = T.find(147, "ousted");
  const tSa = T.find(147, "Sam");
  const tRe = T.find(147, "returned");
  const tNe = T.find(147, "new");
  const tJu = T.find(148, "Just");
  const tDa = T.find(148, "days");
  const w = walker(f, tLa, tRe + 20, -260, 900, 1.15);
  const inDoor = clamp((f - tRe - 10) / 16);
  const on = E.inOutCubic(clamp((f - tRe - 10) / 40));
  const torn = clamp((f - tFi + 20) / (tOu - tFi + 60)) * 5;
  const sam: Act = { seed: 1701, expr: [[0, "earnest"], [tSa, "proud"], [tRe, "happy"]], gest: [[0, "rest"], [tRe - 20, "wave"]], look: [[0, 0.6, 0], [tRe - 30, 0.2, -0.3]], turn: [[0, 0.3]] };
  const cheer = (seed: number, i: number): Act => ({ seed, expr: [[0, "curious"], [tRe + i * 6, "joy"]], gest: [[0, "clasp"], [tRe + i * 6, i % 2 ? "cheer" : "wave"]], look: [[0, -0.5, -0.2]], turn: [[0, -0.3]], hop: [tRe + 10 + i * 7] });
  const nb = (seed: number): Act => ({ seed, expr: [[0, "neutral"], [tNe, "happy"]], gest: [[0, "clasp"]], look: [[0, 0, 0.3]], turn: [[0, 0]] });
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="rt" focus={1}>
        <Layer depth={0.05} name="sky"><NightSky id="rt-sky" f={f} band={0.7} /></Layer>
        <Layer depth={0.4} name="city"><Skyline y={860} seed={171} color={mixHex(C.steelBlue, C.nightTop, 0.55)} lit f={f} x0={-1400} x1={4200} hmin={160} hmax={380} /></Layer>
        <Layer depth={1} name="ground">
          <rect x={-1400} y={880} width={5600} height={800} fill={mixHex(C.grassDark, C.nightTop, 0.45)} />
          <g transform="translate(960,885)">
            <Hall f={f} s={1.0} id="rt-h" />
            <HallDark s={1.0} o={1 - on} />
            <Glow id="rt-g" x={0} y={-200} r={420} color={C.windowGlow} opacity={0.35 * on} />
            {/* the new board takes its seats on the roof */}
            {[AX.exec1, AX.exec3, AX.board2].map((d, i) => (
              <g key={d.id} opacity={fadeIn(f, tNe - 10 + i * 6, 20)}>
                <Character design={d} act={nb(1710 + i)} f={f} x={[-210, -125, 170][i]} y={-392} scale={0.55} shadow={false} />
              </g>
            ))}
            <rect x={-180} y={-410} width={360} height={26} rx={6} fill={C.woodDeep} opacity={fadeIn(f, tNe - 10, 20)} />
          </g>
          {/* the door */}
          <rect x={920} y={760} width={80} height={125} rx={6} fill={mixHex(C.woodDark, C.windowGlow, on)} />
          <g opacity={1 - inDoor}><Character design={SAM} act={sam} f={f} x={w.x} y={905} scale={1.15} walk={w.walk} /></g>
          {STAFF.slice(0, 5).map((d, i) => (
            <Character key={d.id} design={d} act={cheer(1720 + i, i)} f={f} x={1360 + i * 120} y={915 + (i % 2) * 20} scale={0.95} facing={-1} />
          ))}
          {/* a pad of five days, torn one by one, then five tally marks */}
          <g transform="translate(1560,250)"><TearPad s={0.9} torn={Math.min(torn, 4.99)} pages={5} color={C.mapleDark} /></g>
          <g transform="translate(1560,510)">
            {[0, 1, 2, 3].map((i) => <rect key={i} x={-90 + i * 50} y={-70 * popIn(f, tJu + i * 5, 14)} width={18} height={140 * popIn(f, tJu + i * 5, 14)} rx={9} fill={C.shirtWhite} />)}
            <rect x={-110} y={-9} width={220} height={18} rx={9} fill={C.mustard} transform={`rotate(-28) scale(${popIn(f, tDa - 4, 14)},1)`} />
          </g>
          <Motes f={f} seed={53} n={12} color={C.windowGlow} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S62 the charter, the people, the review, the board (149-152)
const HZ = [960, 3600, 6100];
const chK = (T: T) =>
  moves([
    at(0, HZ[0] - 60, 480, 0.95),
    at(T.find(149, "charter") - 20, HZ[0] - 300, 430, 1.15, 50),
    at(T.find(150, "reality") - 14, HZ[0] + 80, 470, 0.92, 50),
    at(T.s(151) - 8, HZ[1], 500, 1.05, 32),
    at(T.find(151, "conduct") - 20, HZ[1] + 120, 450, 1.18, 60),
    at(T.s(152) - 8, HZ[2], 500, 1.0, 32),
    at(T.find(152, "restraint") - 20, HZ[2] + 260, 470, 1.05, 50),
  ]);
const Charter: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = chK(T);
  const tTh = T.find(149, "thought");
  const tCo = T.find(149, "controlled");
  const tCh = T.find(149, "charter");
  const tRe = T.find(150, "reality");
  const tBe = T.find(150, "believed");
  const tIn = T.find(151, "investigation");
  const tAc = T.find(151, "acted");
  const tAu = T.find(151, "authority");
  const tCd = T.find(151, "conduct");
  const tRm = T.find(151, "removal");
  const tRj = T.find(152, "rejoined");
  const tEr = T.find(152, "era");
  const tRs = T.find(152, "restraint");
  const snap = clamp((f - tRe + 6) / 14);
  const lift = E.inOutCubic(clamp((f - tBe + 20) / 50));
  const chk1 = popIn(f, tAu - 10, 18);
  const chk2 = popIn(f, tRm - 10, 18);
  const wsit = walker(f, tRj - 50, tRj + 30, HZ[2] - 620, HZ[2] - 160, 1.15);
  const flip = clamp((f - tRs + 10) / 24);
  const fx = Math.cos(flip * Math.PI);
  const old = (seed: number, i: number): Act => ({ seed, expr: [[0, "proud"], [tCh, "scheming"], [tRe + i * 4, "shocked"]], gest: [[0, i === 1 ? "hold" : "fold"], [tRe + i * 4, "sides"]], look: [[0, 0.6, 0.2], [tRe, 0.7, 0]], turn: [[0, 0.4]] });
  const ppl = (seed: number, i: number): Act => ({ seed, expr: [[0, "earnest"], [tBe + i * 4, "joy"]], gest: [[0, "rest"], [tBe - 20 + i * 4, "cheer"]], look: [[0, 0, -0.8]], turn: [[0, i % 2 ? 0.2 : -0.2]] });
  const samUp: Act = { seed: 1801, expr: [[0, "happy"], [tBe, "proud"]], gest: [[0, "wave"], [tBe + 30, "hips"]], look: [[0, -0.5, 0.3]], turn: [[0, -0.2]] };
  const inv = (seed: number, i: number): Act => ({ seed, expr: [[0, "curious"], [tAc, "earnest"], [tCd + i * 6, "neutral"]], gest: [[0, "think"], [tAc + i * 10, i ? "point" : "show"]], look: [[0, i ? -0.5 : 0.5, 0.5]], turn: [[0, i ? -0.3 : 0.3]] });
  const samB: Act = { seed: 1802, expr: [[0, "earnest"], [tRj + 30, "proud"], [tRs, "scheming"]], gest: [[0, "rest"], [tRj + 40, "clasp"], [tRs, "point"]], look: [[0, 0.6, 0], [tRs, 0.8, -0.2]], turn: [[0, 0.3]] };
  const brd = (seed: number): Act => ({ seed, expr: [[0, "neutral"], [tRj + 20, "happy"]], gest: [[0, "clasp"]], look: [[0, -0.5, 0]], turn: [[0, -0.2]] });
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="ch" focus={1}>
        <Layer depth={0.85} name="walls">
          <RoomBack id="chw" f={f} wall={C.wallOchre} panels="wainscot" lamps={6} x0={-900} x1={2600}>
            <Dress theme="corporate" f={f} id="ch-d" x0={-900} x1={2300} seed={22} clear={[[560, 1400]]} />
          </RoomBack>
          <g transform={`translate(${HZ[1]},0)`}>
            <rect x={-1300} y={-400} width={2600} height={1100} fill={C.wallBlue} />
            <rect x={-1300} y={560} width={2600} height={140} fill={mixHex(C.wallBlue, C.nightTop, 0.25)} />
            <rect x={-1300} y={552} width={2600} height={10} fill={C.chrome} opacity={0.5} />
          </g>
          <g transform={`translate(${HZ[2]},0)`}>
            <rect x={-1400} y={-400} width={2800} height={1100} fill={C.wallGreen} />
            <rect x={-1400} y={540} width={2800} height={160} fill={C.wainscot} />
          </g>
        </Layer>
        <Layer depth={0.92} name="floor">
          <RoomFloor id="chf" color={C.wood} dark={C.woodDark} kind="boards" />
          <g transform={`translate(${HZ[1] - 960},0)`}><RoomFloor id="chf2" color={C.wood} dark={C.woodDark} kind="boards" /></g>
          <g transform={`translate(${HZ[2] - 960},0)`}><RoomFloor id="chf3" color={C.woodDark} dark={C.woodDeep} kind="boards" /></g>
        </Layer>
        <Layer depth={1} name="action">
          {/* zone A: the old board with the charter; strings run to the hall like a puppet */}
          <g transform={`translate(${HZ[0] - 520},905)`}>
            <path d="M-300,0 L300,0 L270,-110 L-270,-110 Z" fill={C.woodDeep} />
            <rect x={-280} y={-120} width={560} height={16} rx={6} fill={C.woodDark} />
          </g>
          {[AX.board1, AX.board3, AX.exec2].map((d, i) => <Character key={d.id} design={d} act={old(1810 + i, i)} f={f} x={HZ[0] - 720 + i * 200} y={795} scale={1.0} />)}
          <g transform={`translate(${HZ[0] - 520},250)`}>
            <rect x={-170} y={-160} width={340} height={320} rx={8} fill={C.parchment} />
            <rect x={-190} y={-180} width={380} height={30} rx={15} fill={C.parchmentShade} />
            <rect x={-190} y={150} width={380} height={30} rx={15} fill={C.parchmentShade} />
            {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={-130} y={-110 + i * 40} width={[260, 230, 250, 200, 140][i]} height={12} rx={6} fill={C.parchmentShade} />)}
            <circle cx={100} cy={110} r={34} fill={C.royalRed} />
            <circle cx={100} cy={110} r={22} fill={shade(C.royalRed, -0.2)} />
          </g>
          {/* puppet strings from the charter to the hall; they snap */}
          {[-80, 0, 80].map((dx, i) => {
            const x0 = HZ[0] - 360 + i * 20;
            const x1 = HZ[0] + 520 + dx;
            const y1 = 520 - 260 * lift;
            return snap < 1 ? (
              <path key={i} d={`M${x0},${170} Q${(x0 + x1) / 2},${220 - 40 * i} ${x1},${y1}`} stroke={C.paperShade} strokeWidth={4} fill="none" strokeDasharray={snap > 0 ? `${200 * (1 - snap)} 40` : undefined} opacity={1 - snap} />
            ) : null;
          })}
          {/* the people lift the hall on their hands; Sam on top */}
          <g transform={`translate(${HZ[0] + 520},${885 - 300 * lift})`}>
            <Hall f={f} s={0.62} id="ch-h" />
            <g opacity={lift}><Character design={SAM} act={samUp} f={f} x={0} y={-300} scale={0.8} shadow={false} /></g>
          </g>
          {STAFF.slice(0, 6).map((d, i) => {
            const w = walker(f, tRe - 6 + i * 4, tBe - 24 + i * 2, HZ[0] + 1180 + i * 110, HZ[0] + 280 + i * 96, 1.0);
            return <Character key={d.id} design={d} act={ppl(1820 + i, i)} f={f} x={w.x} y={915 + (i % 2) * 18} scale={1.0} facing={w.walk.amt > 0.05 ? -1 : 1} walk={w.walk} />;
          })}
          {/* zone B: the outside review: a thick file, two checks */}
          <Table3D x={HZ[1]} y={900} w={760} h={140} color={C.woodDark} top={C.wood} />
          <g transform={`translate(${HZ[1]},740)`}>
            {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={-170} y={-i * 12} width={340} height={12} rx={3} fill={i % 2 ? C.paper : C.paperShade} />)}
            <rect x={-180} y={-80} width={360} height={14} rx={4} fill={C.mustard} />
          </g>
          {/* the two findings: the old board's authority, Sam's conduct */}
          <g transform={`translate(${HZ[1] - 230},300)`} opacity={fadeIn(f, tIn, 24)}>
            <rect x={-180} y={-150} width={360} height={300} rx={14} fill={C.paper} />
            {[-70, 0, 70].map((x) => <circle key={x} cx={x} cy={-20} r={34} fill={C.suitGrey} />)}
            <rect x={-120} y={30} width={240} height={30} rx={8} fill={C.woodDeep} />
            <g transform={`translate(110,90) scale(${chk1})`}><circle r={48} fill={C.chartUp} /><path d="M-20,0 L-6,16 L22,-16" stroke={C.shirtWhite} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>
          </g>
          <g transform={`translate(${HZ[1] + 230},300)`} opacity={fadeIn(f, tIn + 10, 24)}>
            <rect x={-180} y={-150} width={360} height={300} rx={14} fill={C.paper} />
            <circle cy={-40} r={50} fill={C.hairBrown} />
            <circle cy={-30} r={44} fill={C.skinPeach[1]} />
            <path d="M-80,110 Q-80,30 0,30 Q80,30 80,110 Z" fill={C.navyCloth} />
            <g transform={`translate(110,90) scale(${chk2})`}><circle r={48} fill={C.chartUp} /><path d="M-20,0 L-6,16 L22,-16" stroke={C.shirtWhite} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>
          </g>
          <Character design={AX.exec3} act={inv(1830, 0)} f={f} x={HZ[1] - 560} y={905} scale={1.15} />
          <Character design={AX.scientist2} act={inv(1831, 1)} f={f} x={HZ[1] + 560} y={905} scale={1.15} facing={-1} />
          {/* zone C: Sam rejoins the board; the snail sign flips to the rocket */}
          <ChairBack x={HZ[2] - 160} y={860} s={1.05} office seat={C.leather} />
          <ChairBack x={HZ[2] + 100} y={860} s={1.05} office seat={C.leather} />
          <ChairBack x={HZ[2] + 360} y={860} s={1.05} office seat={C.leather} />
          <Character design={SAM} act={samB} f={f} x={wsit.x} y={905} scale={1.15} walk={wsit.walk} />
          <Character design={AX.exec1} act={brd(1840)} f={f} x={HZ[2] + 100} y={905} scale={1.1} />
          <Character design={AX.board2} act={brd(1841)} f={f} x={HZ[2] + 360} y={905} scale={1.1} />
          <Table3D x={HZ[2] + 100} y={960} w={760} h={110} color={C.woodDeep} top={C.woodDark} />
          <g transform={`translate(${HZ[2] + 760},905) scale(${Math.max(0.04, Math.abs(fx))},1)`}>
            <RoadSign kind={fx > 0 ? "snail" : "rocket"} s={0.95} />
          </g>
          {flip > 0.5 && <Glow id="ch-rk" x={HZ[2] + 760} y={590} r={200} color={C.fire} opacity={0.4 * flip} />}
          <LightPool id="ch-lp" x={HZ[2] + 100} y={905} rx={600} ry={50} color={C.windowGlow} o={0.25} />
          <Motes f={f} seed={55} n={12} color={C.windowGlow} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

export const CH12: EShot[] = [
  { id: "revolt", first: 143, trans: () => ({ type: "whip", dur: 26, dir: 1 }), render: (f, T) => <Revolt f={f} T={T} /> },
  { id: "return", first: 147, trans: () => ({ type: "whip", dur: 26, dir: -1 }), render: (f, T) => <Return f={f} T={T} /> },
  { id: "charter", first: 149, trans: () => ({ type: "whip", dur: 26, dir: 1 }), render: (f, T) => <Charter f={f} T={T} /> },
];
