// Chapter 14: departures, thanks, the Sky voice, the lawsuits, the trial, the dossier. Sentences 165-180.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Camera, Layer } from "../../components/camera/Camera";
import { Character } from "../../components/character/Character";
import { Act } from "../../components/character/types";
import { Glow, Motes } from "../../components/fx/fx";
import { Gavel } from "../../components/props/biz";
import { Skyline } from "../../sets/kit";
import { C } from "../../style/tokens";
import { E, clamp, mixHex, rand, shade, tween } from "../../lib/anim";
import { EShot, walker } from "./shot";
import { T, at, moves } from "./tl";
import { Overlay, Tag, headAt } from "../buffett/sets";
import { AX, ELON, ILYA, JOHANSSON, LEIKE, MURATI, SAM } from "./cast";
import { ChairBack, Hourglass, LightPool, Table3D } from "../jensen/world";
import { NightSky, RoomBack, RoomFloor } from "../elon/sets";
import { Phone } from "../elon/things";
import { Balance, Box, fadeIn, popIn } from "./props";
import { Hall, Mail } from "./ch7";
import { Bot } from "./ch8";
import { Dress } from "./dress";
import { Shield } from "./ch10";

type D = Parameters<typeof Character>[0]["design"];

/** A cloud of doubt. Origin = centre. */
const Doubt: React.FC<{ f: number; s?: number; o?: number; seed?: number }> = ({ f, s = 1, o = 1, seed = 1 }) => (
  <g transform={`scale(${s})`} opacity={o}>
    {[[-110, 10, 80], [-30, -30, 100], [70, -10, 90], [140, 20, 64], [10, 30, 84]].map(([x, y, r], i) => (
      <circle key={i} cx={x + 6 * Math.sin(f / 30 + i + seed)} cy={y} r={r} fill={i % 2 ? C.stormTop : shade(C.stormTop, -0.1)} />
    ))}
    <path d="M-12,-20 Q-12,-46 12,-46 Q36,-46 36,-24 Q36,-6 16,0 L16,16" stroke={C.windowGlow} strokeWidth={12} fill="none" strokeLinecap="round" opacity={0.8} />
    <circle cx={16} cy={40} r={8} fill={C.windowGlow} opacity={0.8} />
  </g>
);

/** A wrapped, sparkling present: the shiny product. Origin = base centre. */
const Present: React.FC<{ f: number; s?: number }> = ({ f, s = 1 }) => (
  <g transform={`scale(${s})`}>
    <rect x={-60} y={-100} width={120} height={100} rx={8} fill={C.royalRed} />
    <rect x={-70} y={-120} width={140} height={30} rx={8} fill={shade(C.royalRed, 0.1)} />
    <rect x={-10} y={-120} width={20} height={120} fill={C.mustard} />
    <path d="M0,-120 Q-40,-160 -30,-130 Z M0,-120 Q40,-160 30,-130 Z" fill={C.mustard} />
    {[0, 1, 2, 3].map((i) => {
      const a = f / 20 + i * 1.6;
      return <path key={i} d="M0,-14 L4,-4 L14,0 L4,4 L0,14 L-4,4 L-14,0 L-4,-4 Z" fill={C.windowGlow} transform={`translate(${Math.cos(a) * 90},${-70 + Math.sin(a) * 70}) scale(${0.6 + 0.5 * Math.abs(Math.sin(f / 9 + i))})`} />;
    })}
  </g>
);

/** An open-top car seen side on: front seat on the right. Children are drawn in the seats. Origin = ground under centre. */
const OpenCar: React.FC<{ s?: number; front?: React.ReactNode; back?: React.ReactNode }> = ({ s = 1, front, back }) => (
  <g transform={`scale(${s})`}>
    <ellipse cy={6} rx={320} ry={20} fill="#000" opacity={0.25} />
    <rect x={-140} y={-200} width={40} height={90} rx={10} fill={C.leatherShade} />
    <rect x={90} y={-200} width={40} height={90} rx={10} fill={C.leatherShade} />
    <g transform="translate(-60,-120)">{back}</g>
    <g transform="translate(170,-120)">{front}</g>
    <path d="M-300,-40 Q-300,-120 -230,-124 L250,-124 Q300,-120 300,-60 L300,-40 Z" fill={C.evRed} />
    <path d="M-300,-60 L300,-60" stroke={shade(C.evRed, -0.2)} strokeWidth={8} />
    <path d="M190,-124 L250,-190" stroke={C.chrome} strokeWidth={10} strokeLinecap="round" />
    {[-190, 190].map((x) => <g key={x} transform={`translate(${x},-30)`}><circle r={52} fill={C.teeBlack} /><circle r={24} fill={C.chrome} /></g>)}
    <circle cx={290} cy={-90} r={14} fill={C.windowGlow} />
  </g>
);

// ───────────────────────────────────────── S68 the departures (165-168)
const DZ = [960, 4300, 7000];
const depK = (T: T) =>
  moves([
    at(0, DZ[0], 480, 0.95),
    at(T.find(165, "hype") - 10, DZ[0] + 100, 500, 1.05, 50),
    at(T.find(166, "Ilya") - 20, DZ[0] + 300, 500, 1.0, 50),
    at(T.find(166, "safety") - 20, DZ[0] + 800, 490, 1.0, 60),
    at(T.s(167) - 6, DZ[1], 500, 1.0, 32),
    at(T.find(167, "backseat") - 30, DZ[1] + 140, 540, 1.18, 50),
    at(T.s(168) - 6, DZ[2], 500, 1.05, 32),
  ]);
const Departures: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = depK(T);
  const tBu = T.find(165, "But");
  const tHy = T.find(165, "hype");
  const tIl = T.find(166, "Ilya");
  const tLe = T.find(166, "left");
  const tSf = T.find(166, "safety");
  const tDa = T.find(167, "Days");
  const tJa = T.find(167, "Jan");
  const tRe = T.find(167, "resigned");
  const tWr = T.find(167, "writing");
  const tCu = T.find(167, "culture");
  const tBa = T.find(167, "backseat");
  const tSh = T.find(167, "shiny");
  const tMi = T.find(168, "Mira");
  const tLf = T.find(168, "left");
  const pop = clamp((f - tHy - 10) / 30);
  const dim = clamp((f - tHy - 10) / 60);
  const wi = walker(f, tLe - 20, tSf + 50, DZ[0] + 120, DZ[0] + 900, 1.15);
  const lab = E.outBack(clamp((f - tSf + 10) / 30));
  const swap = E.inOutCubic(clamp((f - tBa + 20) / 40));
  const note = clamp((f - tWr) / 50);
  const wm = walker(f, tMi + 10, tLf + 90, DZ[2] - 160, DZ[2] + 700, 1.15);
  const ilya: Act = { seed: 2401, expr: [[0, "sad"], [tSf, "earnest"]], gest: [[0, "carry"]], look: [[0, 0.6, 0]], turn: [[0, 0.3]] };
  const leike: Act = { seed: 2402, expr: [[0, "nervous"], [tRe, "sad"], [tCu, "angry"], [tSh, "sad"]], gest: [[0, "clasp"], [tWr, "type"], [tBa, "point"], [tSh + 20, "sides"]], look: [[0, 0.6, 0], [tBa, 0.5, 0.3]], turn: [[0, 0.3]] };
  const mira: Act = { seed: 2403, expr: [[0, "neutral"], [tMi, "earnest"], [tLf, "sad"]], gest: [[0, "clasp"], [tLf, "wave"], [tLf + 40, "rest"]], look: [[0, -0.5, 0], [tLf + 30, 0.6, 0]], turn: [[0, -0.3], [tLf + 20, 0.3]] };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="dp" focus={1}>
        <Layer depth={0.05} name="sky"><NightSky id="dp-sky" f={f} band={0.5} /></Layer>
        <Layer depth={0.4} name="city"><Skyline y={860} seed={201} color={mixHex(C.steelBlue, C.nightTop, 0.55)} lit f={f} x0={-1400} x1={3600} hmin={160} hmax={420} /></Layer>
        <Layer depth={0.85} name="walls">
          <g transform={`translate(${DZ[1]},0)`}><rect x={-1500} y={-400} width={3000} height={1100} fill={mixHex(C.duskTop, C.nightTop, 0.4)} /></g>
          <g transform={`translate(${DZ[2]},0)`}>
            <rect x={-1400} y={-400} width={2800} height={1100} fill={C.wallBlue} />
            <rect x={-1400} y={540} width={2800} height={160} fill={C.wainscot} />
          </g>
        </Layer>
        <Layer depth={0.92} name="floor">
          <g transform={`translate(${DZ[2] - 960},0)`}><RoomFloor id="dpf" color={C.wood} dark={C.woodDark} kind="boards" /></g>
        </Layer>
        <Layer depth={1} name="ground">
          <rect x={-1400} y={880} width={4200} height={800} fill={mixHex(C.slate, C.nightTop, 0.4)} />
          {/* zone A: the hype stage: spotlights and balloons that pop */}
          <g transform={`translate(${DZ[0] - 300},885)`}><Hall f={f} s={0.95} id="dp-h" /></g>
          {[0, 1, 2, 3].map((i) => (
            <path key={i} d={`M${DZ[0] - 700 + i * 260},-200 L${DZ[0] - 640 + i * 260},-200 L${DZ[0] - 520 + i * 160},880 L${DZ[0] - 820 + i * 160},880 Z`} fill={C.windowGlow} opacity={0.12 * (1 - dim)} />
          ))}
          {Array.from({ length: 9 }, (_, i) => {
            const x = DZ[0] - 760 + i * 140;
            const y = 300 + 40 * Math.sin(f / 30 + i) + (i % 3) * 50;
            const burst = clamp(pop * 1.6 - rand(i, 1) * 0.6);
            const col = [C.royalRed, C.mustard, C.teal, C.coralBlouse][i % 4];
            return burst < 1 ? (
              <g key={i}>
                <path d={`M${x},${y + 60} Q${x + 10},${y + 160} ${x - 6},${y + 260}`} stroke={C.paperShade} strokeWidth={3} fill="none" opacity={1 - burst} />
                <ellipse cx={x} cy={y} rx={46 * (1 - burst * 0.4)} ry={58 * (1 - burst * 0.4)} fill={col} opacity={1 - burst} />
                {burst > 0 && [0, 1, 2, 3, 4].map((j) => <path key={j} d={`M${x},${y} l${Math.cos(j * 1.25) * 60 * burst},${Math.sin(j * 1.25) * 60 * burst}`} stroke={col} strokeWidth={6} strokeLinecap="round" opacity={1 - burst} />)}
              </g>
            ) : null;
          })}
          {/* Ilya walks off to a small safety lab */}
          <g transform={`translate(${DZ[0] + 1240},885) scale(${lab})`}>
            <rect x={-200} y={-300} width={400} height={300} rx={8} fill={C.wallCream} />
            <path d="M-220,-296 L0,-400 L220,-296 Z" fill={C.roofSlate} />
            {[-110, 110].map((x) => <rect key={x} x={x - 40} y={-240} width={80} height={90} rx={8} fill={C.windowGlow} opacity={0.8} />)}
            <rect x={-40} y={-120} width={80} height={120} rx={6} fill={C.woodDark} />
            <g transform="translate(0,-460)"><Shield s={1.2} /></g>
          </g>
          <Character design={ILYA} act={ilya} f={f} x={wi.x} y={905} scale={1.15} walk={wi.walk} rightProp={<g transform="translate(-40,-10)"><Box s={0.55} f={f} /></g>} />
          {/* zone B: the shiny product rides up front; safety is in the back seat */}
          <rect x={DZ[1] - 1500} y={880} width={3000} height={800} fill={C.slate} />
          <rect x={DZ[1] - 1500} y={940} width={3000} height={10} fill={C.chalkLine} opacity={0.4} />
          <g transform={`translate(${DZ[1] + 180},905)`}>
            <OpenCar s={1.3}
              front={<g transform={`translate(0,${-30 * swap})`}>{swap > 0.02 ? <Present f={f} s={0.8 * swap} /> : <Shield s={1.0} />}</g>}
              back={<g transform={`translate(0,${-20 + 10 * swap})`}>{swap > 0.5 ? <g transform="translate(0,-40)"><Shield s={0.8} /></g> : <Present f={f} s={0} />}</g>} />
          </g>
          <Character design={LEIKE} act={leike} f={f} x={DZ[1] - 420} y={905} scale={1.15} />
          {/* his note flies off */}
          <g transform={`translate(${tween(note, 0, 1, DZ[1] - 360, DZ[1] - 900)},${560 - 200 * Math.sin(note * Math.PI)}) rotate(${-20 * note})`} opacity={note > 0 && note < 1 ? 1 : 0}><Mail s={0.8} /></g>
          {/* zone C: Mira rises from her chair and goes; the chairs stand empty */}
          {[-460, -160, 140].map((x, i) => <ChairBack key={x} x={DZ[2] + x} y={860} s={1.05} office seat={i === 1 ? C.leather : C.leatherShade} />)}
          <Character design={MURATI} act={mira} f={f} x={wm.x} y={905} scale={1.15} walk={wm.walk} facing={wm.walk.amt > 0.05 ? 1 : -1} />
          <Motes f={f} seed={71} n={12} color={C.windowGlow} />
        </Layer>
      </Camera>
      <Overlay>
        <Tag f={f} at={tIl} hold={tSf - tIl + 30} text="Ilya Sutskever" k={k} {...headAt(wi.x, 905, 1.15)} dx={-1} dy={0} r={110} arrive="v" />
        <Tag f={f} at={tJa} hold={tBa - tJa - 40} text="Jan Leike" k={k} {...headAt(DZ[1] - 420, 905, 1.15)} dx={-1} dy={0} r={110} arrive="v" />
        <Tag f={f} at={tMi} hold={tLf - tMi + 20} text="Mira Murati" k={k} {...headAt(wm.x, 905, 1.15)} dx={1} dy={0} r={110} arrive="v" />
      </Overlay>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S69 thanks, and more work to do (169)
const thK = (T: T) =>
  moves([
    at(0, 900, 500, 1.1),
    at(T.find(169, "acknowledged") - 20, 1060, 450, 1.0, 60),
    at(T.find(169, "safety") - 10, 1000, 470, 1.15, 60),
  ]);
const Thanks: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = thK(T);
  const tTh = T.find(169, "thanked");
  const tAc = T.find(169, "acknowledged");
  const tMu = T.find(169, "much");
  const tWo = T.find(169, "work");
  const list = fadeIn(f, tAc - 20, 30);
  const sam: Act = { seed: 2501, expr: [[0, "earnest"], [tTh, "sad"], [tAc, "earnest"], [tMu, "nervous"]], gest: [[0, "clasp"], [tTh, "chest"], [tAc, "explain"], [tWo, "presentL"]], look: [[0, 0, 0.1], [tAc, 0.4, -0.2]], turn: [[0, 0.1]] };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="th" focus={1}>
        <Layer depth={0.85} name="room">
          <RoomBack id="thw" f={f} wall={C.stageDark} panels="slats" lamps={0} x0={-900} x1={3000}>
            {/* the safety list: a shield and rows, only a few ticked */}
            <g transform="translate(1340,330)" opacity={list}>
              <rect x={-300} y={-250} width={600} height={500} rx={16} fill={C.paper} />
              <g transform="translate(-190,-150)"><Shield s={1.1} /></g>
              <rect x={-110} y={-176} width={340} height={24} rx={8} fill={C.inkSoft} />
              <rect x={-110} y={-130} width={340} height={22} rx={11} fill={C.paperShade} />
              <rect x={-110} y={-130} width={340 * 0.25} height={22} rx={11} fill={C.chartUp} />
              {Array.from({ length: 5 }, (_, i) => (
                <g key={i} transform={`translate(-240,${-40 + i * 56})`}>
                  <rect x={-18} y={-18} width={36} height={36} rx={6} fill="none" stroke={C.inkSoft} strokeWidth={5} />
                  {i < 1 && <path d="M-10,0 L-2,8 L12,-10" stroke={C.chartUp} strokeWidth={6} fill="none" strokeLinecap="round" />}
                  <rect x={36} y={-8} width={300 - i * 30} height={16} rx={8} fill={C.paperShade} />
                </g>
              ))}
            </g>
          </RoomBack>
        </Layer>
        <Layer depth={0.92} name="floor"><RoomFloor id="thf" color={C.stageMid} dark={C.stageDark} kind="boards" /></Layer>
        <Layer depth={1} name="action">
          <path d="M760,-200 L1040,-200 L1140,905 L660,905 Z" fill={C.windowGlow} opacity={0.14} />
          <LightPool id="th-lp" x={900} y={905} rx={300} ry={40} color={C.windowGlow} o={0.4} />
          {/* the mic stand */}
          <g transform="translate(1040,905)">
            <rect x={-40} y={-8} width={80} height={10} rx={4} fill={C.steelDark} />
            <rect x={-4} y={-330} width={8} height={330} fill={C.steelDark} />
            <path d="M0,-330 L-60,-380" stroke={C.steelDark} strokeWidth={8} strokeLinecap="round" />
            <rect x={-82} y={-410} width={36} height={56} rx={18} fill={C.teeCharcoal} transform="rotate(-40,-64,-382)" />
          </g>
          <Character design={SAM} act={sam} f={f} x={900} y={905} scale={1.2} />
          <Motes f={f} seed={73} n={10} color={C.windowGlow} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S70 the Sky voice (170-172)
const SZ = [960, 3700];
const skyK = (T: T) =>
  moves([
    at(0, SZ[0], 490, 1.0),
    at(T.find(170, "Scarlett") - 20, SZ[0] - 200, 480, 1.15, 50),
    at(T.find(170, "voice") - 20, SZ[0] + 120, 470, 1.05, 50),
    at(T.find(170, "similar") - 20, SZ[0] + 200, 440, 1.2, 50),
    at(T.find(171, "twice") - 20, SZ[0] - 40, 500, 1.05, 40),
    at(T.find(172, "paused") - 20, SZ[0] + 200, 460, 1.15, 40),
    at(T.find(172, "insisted") - 10, SZ[1], 500, 1.0, 34),
    at(T.find(172, "actress") - 10, SZ[1] + 100, 480, 1.1, 60),
  ]);
const Sky: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = skyK(T);
  const tSc = T.find(170, "Scarlett");
  const tAc = T.find(170, "accused");
  const tVo = T.find(170, "voice");
  const tSk = T.find(170, "Sky");
  const tSi = T.find(170, "similar");
  const tTw = T.find(171, "twice");
  const tDe = T.find(171, "declined");
  const tOf = T.find(171, "offers");
  const tPa = T.find(172, "paused");
  const tAp = T.find(172, "apologized");
  const tIn = T.find(172, "insisted");
  const tDi = T.find(172, "different");
  const tHi = T.find(172, "hired");
  const tRe = T.find(172, "reached");
  const wave = fadeIn(f, tVo - 20, 20);
  const paused = fadeIn(f, tPa - 6, 14);
  const match = fadeIn(f, tSi - 10, 30);
  const off1 = clamp((f - tTw + 10) / 30);
  const off2 = clamp((f - tOf + 10) / 30);
  const amp = (1 - paused * 0.9);
  const wv = (col: string, ph: number, o: number, y: number) => {
    let d = "";
    for (let i = 0; i <= 60; i++) {
      const x = -300 + i * 10;
      const a = Math.sin(i * 0.45 + f / 6 + ph) * Math.sin(i * 0.11) * 70 * amp;
      d += `${i ? "L" : "M"}${x},${y + a}`;
    }
    return <path d={d} stroke={col} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={o} />;
  };
  const sj: Act = { seed: 2601, expr: [[0, "neutral"], [tSc, "curious"], [tVo + 20, "shocked"], [tSi, "angry"], [tTw, "earnest"], [tDe, "angry"], [tPa, "neutral"]], gest: [[0, "rest"], [tAc, "point"], [tSi + 20, "fold"], [tTw, "raise"], [tOf + 20, "fold"]], look: [[0, 0.6, 0], [tVo, 0.6, -0.2]], turn: [[0, 0.3]] };
  const sam: Act = { seed: 2602, expr: [[0, "happy"], [tAc, "nervous"], [tTw, "earnest"], [tAp, "sad"]], gest: [[0, "rest"], [tTw - 20, "show"], [tOf + 30, "clasp"], [tAp, "chest"]], look: [[0, -0.6, 0]], turn: [[0, -0.3]] };
  const actress: Act = { seed: 2603, expr: [[0, "happy"]], gest: [[0, "explain"]], look: [[0, 0.5, 0]], turn: [[0, 0.3]] };
  const sam2: Act = { seed: 2604, expr: [[0, "earnest"]], gest: [[0, "phone"]], look: [[0, -0.5, 0]], turn: [[0, -0.3]] };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="sk" focus={1}>
        <Layer depth={0.85} name="room">
          <RoomBack id="skw" f={f} wall={C.wallRose} panels="wainscot" lamps={4} x0={-900} x1={2800}>
            <Dress theme="home" f={f} id="sk-d" x0={-900} x1={2400} seed={20} clear={[[560, 1460]]} />
          </RoomBack>
          <g transform={`translate(${SZ[1]},0)`}>
            <rect x={-1300} y={-400} width={2600} height={1100} fill={mixHex(C.stageDark, C.slateBlue, 0.1)} />
            {Array.from({ length: 10 }, (_, i) => <path key={i} d={`M${-1200 + i * 240},-200 l100,0 l-50,80 Z`} fill={C.teeCharcoal} />)}
          </g>
        </Layer>
        <Layer depth={0.92} name="floor">
          <RoomFloor id="skf" color={C.wood} dark={C.woodDark} kind="boards" x1={2400} />
          <rect x={SZ[1] - 1300} y={700} width={2600} height={900} fill={C.stageMid} />
        </Layer>
        <Layer depth={1} name="action">
          <Character design={JOHANSSON} act={sj} f={f} x={SZ[0] - 520} y={905} scale={1.2} />
          {/* her own voice and the chatbot's voice, laid over each other */}
          <g transform={`translate(${SZ[0] + 60},360)`} opacity={wave}>
            <rect x={-340} y={-160} width={680} height={320} rx={24} fill={C.nightTop} opacity={0.85} />
            {wv(C.mustard, 0, match, 0)}
            {wv(C.skyDayTop, 0.25, 1, 0)}
            {/* the pause */}
            <g opacity={paused}>
              <circle r={90} fill={C.shirtWhite} opacity={0.9} />
              <rect x={-34} y={-40} width={22} height={80} rx={8} fill={C.nightTop} />
              <rect x={12} y={-40} width={22} height={80} rx={8} fill={C.nightTop} />
            </g>
          </g>
          {/* the phone it came from */}
          {/* two offers, both turned down */}
          {[off1, off2].map((o, i) => {
            const back = clamp((o - 0.5) * 2);
            return o > 0 ? (
              <g key={i} transform={`translate(${tween(o, 0, 0.5, SZ[0] + 260, SZ[0] - 240) + (o > 0.5 ? back * 480 : 0)},${640 - i * 120 - 60 * Math.sin(o * Math.PI)}) rotate(${i ? 8 : -8})`} opacity={1 - clamp((o - 0.92) / 0.08)}>
                <rect x={-80} y={-100} width={160} height={200} rx={8} fill={C.paper} />
                {[0, 1, 2].map((r) => <rect key={r} x={-60} y={-70 + r * 30} width={120 - r * 20} height={12} rx={6} fill={C.paperShade} />)}
                <path d="M-50,60 Q-20,40 0,60 T50,56" stroke={C.inkSoft} strokeWidth={4} fill="none" />
                <g opacity={back}><path d="M-60,-60 L60,60 M60,-60 L-60,60" stroke={C.tickerRed} strokeWidth={16} strokeLinecap="round" /></g>
              </g>
            ) : null;
          })}
          <Character design={SAM} act={sam} f={f} x={SZ[0] + 760} y={905} scale={1.15} facing={-1} rightProp={f < tTw - 20 ? <g transform="translate(0,-30)" opacity={wave}><Phone s={0.35} /></g> : undefined} />
          {/* zone B: the other actress, recorded first; Sam's call comes after */}
          <g transform={`translate(${SZ[1] - 200},905)`}>
            <rect x={-4} y={-380} width={8} height={380} fill={C.steelDark} />
            <rect x={-40} y={-8} width={80} height={10} rx={4} fill={C.steelDark} />
            <circle cy={-400} r={34} fill={C.teeCharcoal} />
            <circle cx={70} cy={-400} r={50} fill="none" stroke={C.steel} strokeWidth={6} />
          </g>
          <Character design={AX.user2} act={actress} f={f} x={SZ[1] - 420} y={905} scale={1.15} />
          {/* a timeline: her mark first, the phone call later */}
          <g transform={`translate(${SZ[1] + 300},360)`}>
            <rect x={-320} y={-10} width={640} height={20} rx={10} fill={C.chrome} />
            <g transform={`translate(-200,0) scale(${popIn(f, tHi - 10, 20)})`}>
              <circle r={44} fill={C.skyDayTop} />
              <circle cy={-10} r={14} fill={C.shirtWhite} />
              <path d="M-22,26 Q-22,4 0,4 Q22,4 22,26 Z" fill={C.shirtWhite} />
            </g>
            <g transform={`translate(200,0) scale(${popIn(f, tRe - 10, 20)})`}>
              <circle r={44} fill={C.chartUp} />
              <path d="M-14,-18 Q-14,-28 -4,-28 L4,-12 L-2,-6 Q4,6 12,12 L18,6 L30,16 Q30,26 18,26 Q-14,22 -14,-18 Z" fill={C.shirtWhite} transform="translate(-6,0)" />
            </g>
            <path d="M-120,-60 L100,-60" stroke={C.windowGlow} strokeWidth={6} markerEnd="" opacity={fadeIn(f, tRe, 20)} />
            <path d="M100,-60 L80,-74 M100,-60 L80,-46" stroke={C.windowGlow} strokeWidth={6} strokeLinecap="round" opacity={fadeIn(f, tRe, 20)} />
          </g>
          <Character design={SAM} act={sam2} f={f} x={SZ[1] + 820} y={905} scale={1.1} facing={-1} />
          <Motes f={f} seed={75} n={12} color={C.windowGlow} />
        </Layer>
      </Camera>
      <Overlay>
        <Tag f={f} at={tSc} hold={tSk - tSc + 40} text="Scarlett Johansson" k={k} {...headAt(SZ[0] - 520, 905, 1.2)} dx={1} dy={0} r={110} arrive="v" />
      </Overlay>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S71 the lawsuits (173-174)
const LZ = [960, 3600];
const lawK = (T: T) =>
  moves([
    at(0, LZ[0] - 200, 480, 1.0),
    at(T.find(173, "sued") - 20, LZ[0] + 200, 470, 0.95, 60),
    at(T.find(173, "families") - 20, LZ[0] + 400, 500, 1.05, 50),
    at(T.s(174) - 6, LZ[1], 470, 1.0, 32),
    at(T.find(174, "training") - 10, LZ[1] + 120, 480, 1.06, 60),
    at(T.find(174, "safety") - 20, LZ[1] + 260, 460, 1.1, 50),
  ]);
const Lawsuits: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = lawK(T);
  const tPu = T.find(173, "publishers");
  const tSu = T.find(173, "sued");
  const tTr = T.find(173, "training");
  const tFa = T.find(173, "families");
  const tFi = T.find(173, "filed");
  const tAr = T.find(174, "argued");
  const tFu = T.find(174, "fair");
  const tSa = T.find(174, "safety");
  const tUp = T.find(174, "updates");
  const march = clamp((f - tPu) / 200);
  const tip = -0.6 + 0.6 * E.inOutCubic(clamp((f - tFu + 10) / 40));
  const spin = clamp((f - tSa + 10) / 20);
  const fam = (seed: number, i: number): Act => ({ seed, expr: [[0, "sad"], [tFi, i % 2 ? "earnest" : "sad"]], gest: [[0, i % 2 ? "hold" : "clasp"]], look: [[0, 0.6, 0]], turn: [[0, 0.3]] });
  const sam: Act = { seed: 2701, expr: [[0, "earnest"], [tFu, "proud"], [tSa, "earnest"]], gest: [[0, "explain"], [tFu, "presentL"], [tUp, "point"]], look: [[0, 0.6, -0.2]], turn: [[0, 0.3]] };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="lw" focus={1}>
        <Layer depth={0.05} name="sky"><NightSky id="lw-sky" f={f} band={0.2} /></Layer>
        <Layer depth={0.4} name="city"><Skyline y={860} seed={211} color={mixHex(C.steelBlue, C.duskTop, 0.4)} f={f} x0={-1400} x1={5600} hmin={140} hmax={380} /></Layer>
        <Layer depth={1} name="ground">
          <rect x={-1400} y={880} width={7000} height={800} fill={C.stone} />
          {/* the courthouse */}
          <g transform={`translate(${LZ[0] + 560},880)`}>
            <rect x={-460} y={-480} width={920} height={480} fill={C.limestone} />
            <path d="M-500,-480 L0,-640 L500,-480 Z" fill={C.limestoneShade} />
            {[-360, -216, -72, 72, 216, 360].map((x) => <rect key={x} x={x - 30} y={-460} width={60} height={460} rx={10} fill={C.shirtWhite} />)}
            <g transform="translate(0,-560) scale(0.32)"><Balance tip={0} /></g>
            {[0, 1, 2].map((i) => <rect key={i} x={-520 + i * 20} y={-10 + i * 10 - 30} width={1040 - i * 40} height={20} fill={shade(C.limestone, -0.05 * i)} />)}
          </g>
          {/* newspapers marching in as stacks; families with papers */}
          {[0, 1, 2, 3].map((i) => {
            const x = tween(clamp(march * 1.4 - i * 0.1), 0, 1, LZ[0] - 1100 - i * 200, LZ[0] + 60 - i * 170);
            return (
              <g key={i} transform={`translate(${x},905)`}>
                {Array.from({ length: 6 }, (_, j) => (
                  <g key={j} transform={`translate(${(j % 2) * 6},${-j * 26})`}>
                    <rect x={-80} y={-26} width={160} height={26} rx={3} fill={C.paper} />
                    <rect x={-74} y={-20} width={90} height={6} fill={C.inkSoft} />
                    <rect x={-74} y={-10} width={130} height={4} fill={C.paperShade} />
                  </g>
                ))}
              </g>
            );
          })}
          {[AX.exec3, AX.kid2, AX.board3, AX.kid1].map((d, i) => {
            const w = walker(f, tFa - 30 + i * 6, tFi + 120, LZ[0] - 700 + i * 120, LZ[0] + 40 + i * 110, i % 2 ? 0.8 : 1.1);
            return <Character key={d.id} design={d} act={fam(2710 + i, i)} f={f} x={w.x} y={905 + (i % 2) * 14} scale={i % 2 ? 0.8 : 1.1} walk={w.walk} rightProp={i % 2 ? undefined : <g transform="translate(0,-30)"><rect x={-30} y={-40} width={60} height={80} rx={4} fill={C.paper} /></g>} />;
          })}
          {/* zone B: fair use on the scales; safety updates turning */}
          <g transform={`translate(${LZ[1]},905)`}>
            <Balance s={1.0} tip={tip}
              left={<g transform="translate(0,-40)"><circle r={60} fill={C.screenBlue} /><path d="M-60,0 L60,0 M0,-60 Q-40,0 0,60 Q40,0 0,-60" stroke={C.shirtWhite} strokeWidth={5} fill="none" /></g>}
              right={<g transform="translate(0,-20)">{[0, 1, 2].map((i) => <rect key={i} x={-60} y={-i * 24 - 20} width={120} height={22} rx={4} fill={[C.royalRed, C.teal, C.mustard][i]} />)}</g>} />
          </g>
          <g transform={`translate(${LZ[1] + 560},420)`}>
            <Shield s={1.4} />
            <g transform={`rotate(${f * 3 * spin})`} opacity={spin}>
              <path d="M-100,0 A100,100 0 0,1 90,-40" stroke={C.chartUp} strokeWidth={12} fill="none" strokeLinecap="round" />
              <path d="M100,0 A100,100 0 0,1 -90,40" stroke={C.chartUp} strokeWidth={12} fill="none" strokeLinecap="round" />
              <path d="M90,-40 L100,-80 M90,-40 L56,-60" stroke={C.chartUp} strokeWidth={12} strokeLinecap="round" />
              <path d="M-90,40 L-100,80 M-90,40 L-56,60" stroke={C.chartUp} strokeWidth={12} strokeLinecap="round" />
            </g>
          </g>
          <Character design={SAM} act={sam} f={f} x={LZ[1] - 600} y={905} scale={1.15} />
          <Motes f={f} seed={77} n={12} color={C.windowGlow} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S72 the trial (175-178)
const trK = (T: T) =>
  moves([
    at(0, 960, 470, 0.9),
    at(T.find(176, "Elon") - 20, 640, 520, 1.15, 50),
    at(T.find(176, "betraying") - 20, 960, 500, 1.0, 50),
    at(T.find(177, "faced") - 20, 960, 560, 1.15, 50),
    at(T.find(178, "jury") - 20, 1480, 460, 1.1, 50),
    at(T.find(178, "finding") - 20, 900, 520, 1.0, 50),
    at(T.find(178, "waited") - 10, 560, 560, 1.2, 40),
  ]);
const Trial: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = trK(T);
  const tCo = T.find(175, "courtroom");
  const tEl = T.find(176, "Elon");
  const tSu = T.find(176, "sued");
  const tBe = T.find(176, "betraying");
  const tMi = T.find(176, "mission");
  const tFa = T.find(177, "faced");
  const tJu = T.find(178, "jury");
  const tRu = T.find(178, "ruled");
  const tFi = T.find(178, "finding");
  const tWa = T.find(178, "waited");
  const papers = clamp((f - tSu + 10) / 50);
  const crack = clamp((f - tBe) / 30);
  const bang = f > tRu ? Math.max(0, 1 - (f - tRu) / 12) : 0;
  const sand = 1 - clamp((f - tFi + 30) / 80);
  const elon: Act = { seed: 2801, expr: [[0, "angry"], [tSu, "scheming"], [tBe, "angry"], [tRu, "shocked"], [tWa, "angry"]], gest: [[0, "fold"], [tSu, "point"], [tMi + 20, "fold"], [tFa, "fist"], [tRu, "sides"], [tWa, "fold"]], look: [[0, 0.6, 0]], turn: [[0, 0.4]] };
  const sam: Act = { seed: 2802, expr: [[0, "nervous"], [tFa, "earnest"], [tRu, "joy"]], gest: [[0, "clasp"], [tFa, "fold"], [tRu + 10, "cheer"], [tFi, "chest"]], look: [[0, -0.6, 0]], turn: [[0, -0.4]], hop: [tRu + 14] };
  const jur = (seed: number, i: number): Act => ({ seed, expr: [[0, "neutral"], [tJu + i * 4, "earnest"]], gest: [[0, "clasp"], [tRu, i === 0 ? "raise" : "clasp"]], look: [[0, -0.6, 0]], turn: [[0, -0.4]] });
  const judge: Act = { seed: 2810, expr: [[0, "neutral"], [tRu, "earnest"]], gest: [[0, "clasp"]], look: [[0, 0, 0.2]], turn: [[0, 0]] };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="tr" focus={1}>
        <Layer depth={0.85} name="room">
          <RoomBack id="trw" f={f} wall={C.courtWood} panels="wainscot" lamps={5} x0={-900} x1={3000}>
            {[290, 1650].map((x) => <g key={x}><rect x={x - 130} y={90} width={260} height={340} rx={10} fill={C.woodDeep} /><rect x={x - 112} y={108} width={224} height={304} rx={6} fill={C.royalRed} opacity={0.55} /></g>)}
            <g transform="translate(960,200) scale(0.36)"><Balance tip={0} /></g>
          </RoomBack>
        </Layer>
        <Layer depth={0.92} name="floor"><RoomFloor id="trf" color={C.courtWood} dark={C.woodDeep} kind="boards" /></Layer>
        <Layer depth={1} name="action">
          {/* the bench */}
          <Character design={AX.judge} act={judge} f={f} x={960} y={700} scale={0.9} />
          <path d="M700,760 L1220,760 L1240,620 L680,620 Z" fill={C.woodDeep} />
          <rect x={670} y={600} width={580} height={30} rx={6} fill={C.woodDark} />
          <g transform={`translate(1170,600) rotate(${-30 + 40 * bang})`}><Gavel s={0.6} /></g>
          {/* the jury box */}
          {[AX.user1, AX.founder4, AX.user3, AX.scientist2, AX.exec2, AX.founder2].map((d, i) => (
            <Character key={d.id} design={d} act={jur(2820 + i, i)} f={f} x={1420 + (i % 3) * 140 + (i > 2 ? 60 : 0)} y={i > 2 ? 780 : 740} scale={0.85} facing={-1} />
          ))}
          <path d="M1360,820 L1880,820 L1880,700 L1360,700 Z" fill={C.woodDark} />
          <rect x={1350} y={690} width={540} height={20} rx={6} fill={C.wood} />
          {/* the two tables */}
          <Character design={ELON} act={elon} f={f} x={420} y={905} scale={1.15} />
          <Table3D x={480} y={960} w={460} h={110} color={C.woodDeep} top={C.woodDark} />
          <Character design={SAM} act={sam} f={f} x={1300} y={905} scale={1.15} facing={-1} />
          <Table3D x={1240} y={960} w={460} h={110} color={C.woodDeep} top={C.woodDark} />
          {/* the complaint flies across; the nonprofit hall cracks */}
          {[0, 1, 2].map((i) => {
            const p = clamp(papers * 1.4 - i * 0.2);
            return p > 0 && p < 1 ? <g key={i} transform={`translate(${tween(p, 0, 1, 520, 1220)},${640 - 160 * Math.sin(p * Math.PI) - i * 20}) rotate(${p * 180})`}><rect x={-40} y={-50} width={80} height={100} rx={4} fill={C.paper} /></g> : null;
          })}
          <g transform="translate(960,860)" opacity={fadeIn(f, tBe - 10, 20) * (1 - fadeIn(f, tFa, 20))}>
            <g transform="scale(0.35)"><Hall f={f} id="tr-h" /></g>
            <path d="M-10,-170 L8,-120 L-12,-80 L10,-30 L0,0" stroke={C.ink} strokeWidth={6} fill="none" pathLength={1} strokeDasharray={`${crack} 1`} />
          </g>
          {/* the hourglass that ran out on Musk's side */}
          <g transform="translate(660,800)" opacity={fadeIn(f, tFi - 30, 20)}><Hourglass s={0.55} fill={sand} f={f} /></g>
          <Motes f={f} seed={79} n={12} color={C.windowGlow} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S73 the dossier (179-180)
const dsK = (T: T) =>
  moves([
    at(0, 960, 500, 1.0),
    at(T.find(179, "report") - 20, 1060, 470, 1.12, 50),
    at(T.find(180, "dossier") - 20, 960, 480, 1.0, 50),
    at(T.find(180, "pattern") - 20, 960, 380, 0.92, 60),
  ]);
const Dossier: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = dsK(T);
  const tWi = T.find(179, "win");
  const tRe = T.find(179, "report");
  const tRv = T.find(179, "revived");
  const tDo = T.find(179, "doubts");
  const tDs = T.find(180, "dossier");
  const tCo = T.find(180, "compiled");
  const tPa = T.find(180, "pattern");
  const mag = clamp((f - tRe + 10) / 30);
  const open = E.inOutCubic(clamp((f - tDs + 10) / 40));
  const clouds = clamp((f - tRv) / 200);
  const pages = clamp((f - tCo) / 140);
  const sam: Act = { seed: 2901, expr: [[0, "joy"], [tWi + 30, "happy"], [tRv, "nervous"], [tPa, "sad"]], gest: [[0, "cheer"], [tWi + 40, "rest"], [tRv, "clasp"], [tPa, "shrug"]], look: [[0, 0, -0.5], [tRv, 0.5, -0.6]], turn: [[0, 0.2]] };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="ds" focus={1}>
        <Layer depth={0.85} name="room">
          <RoomBack id="dsw" f={f} wall={C.wallGreen} panels="wainscot" lamps={3} night={0.35 + 0.3 * clouds} x0={-900} x1={3000}>
            <Dress theme="home" f={f} id="ds-d" x0={-900} x1={3000} seed={21} clear={[[420, 1480]]} night={0.35 + 0.3 * clouds} />
          </RoomBack>
        </Layer>
        <Layer depth={0.92} name="floor"><RoomFloor id="dsf" color={C.wood} dark={C.woodDark} kind="boards" night={0.2 + 0.3 * clouds} /></Layer>
        <Layer depth={1} name="action">
          {/* doubts gather over Sam's head */}
          {[[-520, 160, 0.9], [-80, 90, 1.1], [380, 150, 0.95], [-300, 280, 0.7], [220, 300, 0.75]].map(([x, y, s], i) => (
            <g key={i} transform={`translate(${960 + x + 30 * Math.sin(f / 40 + i)},${y})`}><Doubt f={f} s={s * clamp(clouds * 2 - i * 0.2)} o={clamp(clouds * 2 - i * 0.2)} seed={i} /></g>
          ))}
          <Table3D x={1160} y={960} w={760} h={140} color={C.woodDeep} top={C.woodDark} />
          {/* the magazine falls open on the table */}
          <g transform={`translate(${tween(mag, 0, 1, 1600, 1460)},${tween(E.outCubic(mag), 0, 1, 300, 780)}) rotate(${-20 + 20 * mag})`} opacity={fadeIn(f, tRe - 6, 10)}>
            <rect x={-110} y={-70} width={220} height={140} rx={6} fill={C.paper} />
            <rect x={-96} y={-56} width={90} height={112} rx={4} fill={C.stormTop} />
            {[0, 1, 2, 3].map((r) => <rect key={r} x={8} y={-50 + r * 26} width={86 - r * 10} height={10} rx={5} fill={C.paperShade} />)}
          </g>
          {/* the thick dossier */}
          <g transform="translate(1040,800)">
            {Array.from({ length: 14 }, (_, i) => <rect key={i} x={-170} y={-i * 5} width={340} height={5} fill={i % 2 ? C.paper : C.paperShade} />)}
            <g transform={`translate(0,-70) scale(1,${1 - open})`}>
              <rect x={-176} y={-12} width={352} height={14} rx={4} fill={C.mapleDark} />
            </g>
            {/* pages lifting off one after another */}
            {Array.from({ length: 10 }, (_, i) => {
              const p = clamp(pages * 2 - i * 0.12);
              return p > 0 && p < 1 ? (
                <g key={i} transform={`translate(${tween(p, 0, 1, 0, (i % 2 ? 1 : -1) * (260 + i * 30))},${-80 - 360 * Math.sin(p * Math.PI * 0.6)}) rotate(${(i % 2 ? 1 : -1) * p * 60})`} opacity={1 - p}>
                  <rect x={-70} y={-90} width={140} height={180} rx={4} fill={C.paper} />
                  {[0, 1, 2, 3].map((r) => <rect key={r} x={-54} y={-70 + r * 30} width={108 - r * 14} height={10} rx={5} fill={C.paperShade} />)}
                </g>
              ) : null;
            })}
          </g>
          <Character design={SAM} act={sam} f={f} x={620} y={905} scale={1.2} />
          <Motes f={f} seed={81} n={10} color={C.windowGlow} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

export const CH14: EShot[] = [
  { id: "departures", first: 165, trans: () => ({ type: "whip", dur: 26, dir: 1 }), render: (f, T) => <Departures f={f} T={T} /> },
  { id: "thanks", first: 169, trans: () => ({ type: "whip", dur: 26, dir: -1 }), render: (f, T) => <Thanks f={f} T={T} /> },
  { id: "sky", first: 170, trans: () => ({ type: "whip", dur: 26, dir: 1 }), render: (f, T) => <Sky f={f} T={T} /> },
  { id: "lawsuits", first: 173, trans: () => ({ type: "whip", dur: 26, dir: -1 }), render: (f, T) => <Lawsuits f={f} T={T} /> },
  { id: "trial", first: 175, trans: () => ({ type: "whip", dur: 26, dir: 1 }), render: (f, T) => <Trial f={f} T={T} /> },
  { id: "dossier", first: 179, trans: () => ({ type: "whip", dur: 26, dir: -1 }), render: (f, T) => <Dossier f={f} T={T} /> },
];
export { Doubt };
void Bot; void Glow;
