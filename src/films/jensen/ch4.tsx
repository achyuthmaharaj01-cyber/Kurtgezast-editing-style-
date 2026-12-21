// Chapter 4: the name, NV1's failure, the Sega rescue, RIVA 128, the IPO and the first GPU, and
// the parallel-computing idea. Sentences 66-106.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Camera, Layer } from "../../components/camera/Camera";
import { Character } from "../../components/character/Character";
import { Act, CharacterDesign } from "../../components/character/types";
import { Motes } from "../../components/fx/fx";
import { FitText, Pop } from "../../components/info";
import { Coin, CoinStack, Telephone } from "../../components/props/biz";
import { Books } from "../../components/props/props";
import { Frame, Plant, Sconce, Shelf, Sky, Skyline } from "../../sets/kit";
import { C, SPR } from "../../style/tokens";
import { E, clamp, fbm, mixHex, noise1, rand, shade, spr, tween } from "../../lib/anim";
import { JShot, say, walker } from "./shot";
import { T, at, moves } from "./tl";
import { CrossOut, Overlay, Tag, Thought, headAt } from "../buffett/sets";
import { CHRIS, CURTIS, EX, IRIMAJIRI, JENSEN, JENSEN_90S, JENSEN_90S_SUIT, SEGA_AIDE } from "./cast";
import {
  Beam, BigWindow, ChairBack, Chip, Crowd, Dust, GPUCard, Glow, Haze, Hourglass, LightPool, Monitor, PCeiling, PFloor, Papers, Rack,
  ScreenArt, SpotRig, Steam, Table3D, Teacup,
} from "./world";
import { BoardroomFloor, BoardroomWall, TokyoView, seatY } from "./ch1";

const TS = 1.25;

/** Shipping carton (no printing). */
const Box: React.FC<{ s?: number; color?: string; open?: number }> = ({ s = 1, color = C.parchmentShade, open = 0 }) => (
  <g transform={`scale(${s})`}>
    <rect x={-60} y={-80} width={120} height={80} fill={color} />
    <path d="M-60,-80 L-40,-100 L80,-100 L60,-80 Z" fill={shade(color, 0.15)} />
    <path d="M60,-80 L80,-100 L80,-20 L60,0 Z" fill={shade(color, -0.2)} />
    <rect x={-6} y={-80} width={12} height={80} fill={shade(color, -0.12)} />
    {open > 0 && <path d={`M-60,-80 L${-60 - 50 * open},${-80 - 60 * open} L${-10 - 50 * open},${-80 - 60 * open} L0,-80 Z`} fill={shade(color, 0.08)} />}
  </g>
);

/** Name card pinned to a whiteboard. */
const NameCard: React.FC<{ text: string; w?: number; color?: string; tilt?: number }> = ({ text, w = 380, color = C.paper, tilt = 0 }) => (
  <g transform={`rotate(${tilt})`}>
    <rect x={-w / 2 + 6} y={-54} width={w} height={112} rx={10} fill="#000" opacity={0.15} />
    <rect x={-w / 2} y={-60} width={w} height={112} rx={10} fill={color} />
    <circle cx={0} cy={-50} r={9} fill={C.royalRed} />
    <FitText text={text} x={0} y={-2} w={w - 50} size={60} fill={C.ink} />
  </g>
);

// ───────────────────────────────────────── S17 naming (66-72)
const nameK = (T: T) =>
  moves([
    at(0, 960, 500, 1.1),
    at(T.s(67) - 10, 760, 400, 1.35, 50),
    at(T.s(67) + 45, 790, 410, 1.48, Math.max(60, T.s(68) - T.s(67) - 65)),
    at(T.s(68) - 10, 1160, 400, 1.35, 50),
    at(T.find(68, "ugly") - 10, 1080, 420, 1.42, 100),
    at(T.s(69) - 10, 960, 520, 1.2, 50),
    at(T.s(70) - 10, 760, 400, 1.35, 50),
    at(T.s(71) - 10, 1150, 420, 1.35, 50),
    at(T.s(72) - 10, 960, 400, 1.45, 50),
  ]);

const Naming: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = nameK(T);
  const GY = 880;
  const cards: { t: string; at: number; x: number; y: number; out?: number; tilt: number }[] = [
    { t: "Primal Graphics", at: T.find(67, "Primal") - 6, x: 620, y: 300, out: T.find(67, "left"), tilt: -3 },
    { t: "Huaprimal", at: T.find(68, "Huaprimal") - 6, x: 1180, y: 300, out: T.e(68) - 20, tilt: 3 },
    { t: "NV", at: T.find(69, "NV") - 6, x: 900, y: 170, tilt: -2 },
    { t: "NVision", at: T.find(70, "NVision") - 6, x: 620, y: 430, out: T.find(70, "toilet") + 10, tilt: 2 },
    { t: "Invidia", at: T.find(71, "invidia") - 6, x: 1180, y: 430, tilt: -3 },
  ];
  const drop = T.find(72, "Drop");
  const nv = T.find(72, "Nvidia");
  const founders: [CharacterDesign, number, Act][] = [
    [CURTIS, 420, { seed: 401, expr: [[0, "curious"], [cards[0].out!, "nervous"], [T.s(69), "proud"], [nv, "joy"]], gest: [[0, "think"], [T.s(69), "show"], [T.s(69) + 120, "rest"], [nv, "cheer"]], look: [[0, 0.6, -0.6]], turn: [[0, 0.4]], hop: [nv + 6], talk: [say(T, 69)] }],
    [JENSEN_90S, 960, { seed: 402, expr: [[0, "earnest"], [cards[0].at + 20, "curious"], [T.find(67, "left") - 6, "sad"], [T.s(68), "nervous"], [T.s(70), "shocked"], [T.find(70, "toilet"), "joy"], [T.s(71), "curious"], [nv, "joy"]], gest: [[0, "think"], [T.find(67, "left") - 10, "chest"], [T.s(68), "shrug"], [T.s(70), "point"], [T.find(70, "toilet"), "rest"], [T.s(71), "think"], [nv, "cheer"]], look: [[0, 0, -0.7], [T.find(67, "left"), 0, 0]], turn: [[0, 0]], hop: [nv + 2] }],
    [CHRIS, 1500, { seed: 403, expr: [[0, "neutral"], [T.s(68), "nervous"], [T.find(70, "toilet"), "joy"], [nv, "joy"]], gest: [[0, "fold"], [T.s(68), "shrug"], [T.s(69), "fold"], [nv, "cheer"]], look: [[0, -0.6, -0.6]], turn: [[0, -0.4]], hop: [nv + 10] }],
  ];
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="name" dof={[[0, 1.2]]}>
        <Layer depth={0.3} name="out">
          <Sky id="nm-sky" mode="day" f={f} x0={-900} x1={3000} sun={[2000, 120]} />
          <Skyline y={700} seed={41} color={mixHex(C.slateBlue, C.skyDayBottom, 0.5)} f={f} x0={-900} x1={3000} hmin={60} hmax={240} />
          <Haze id="nm-h" y0={300} y1={720} color={C.skyDayBottom} o={0.4} />
        </Layer>
        <Layer depth={0.85} name="condo">
          <path fillRule="evenodd" d="M-900,-500 L3000,-500 L3000,720 L-900,720 Z M1800,120 L2400,120 L2400,560 L1800,560 Z M-700,120 L-100,120 L-100,560 L-700,560 Z" fill={C.wallRose} />
          <BigWindow id="nm-w1" x={1800} y={120} w={600} h={440} cols={2} rows={2} frame={C.shirtWhite} />
          <BigWindow id="nm-w2" x={-700} y={120} w={600} h={440} cols={2} rows={2} frame={C.shirtWhite} />
          {/* wall clutter of a first office: sketches pinned to a cork board, a shelf, sconces */}
          <rect x={-60} y={60} width={300} height={360} rx={8} fill={C.woodDark} />
          <rect x={-46} y={74} width={272} height={332} rx={4} fill={C.woodLight} />
          {Array.from({ length: 30 }, (_, i) => <circle key={i} cx={-40 + rand(i, 1) * 260} cy={80 + rand(i, 2) * 320} r={2} fill={C.woodDark} opacity={0.4} />)}
          {[[-10, 110, -4], [110, 130, 5], [20, 260, 3], [140, 290, -6]].map(([x, y, r], i) => (
            <g key={i} transform={`translate(${x},${y}) rotate(${r})`}>
              <rect x={0} y={0} width={110} height={130} fill={C.paper} />
              {i % 2 ? (
                <g transform="translate(55,64)"><rect x={-30} y={-30} width={60} height={60} rx={6} fill="none" stroke={C.steelBlue} strokeWidth={4} />{[-18, 0, 18].map((d) => <path key={d} d={`M${d},-30 L${d},-42 M${d},30 L${d},42 M-30,${d} L-42,${d} M30,${d} L42,${d}`} stroke={C.steelBlue} strokeWidth={3} />)}</g>
              ) : (
                <g transform="translate(55,64)" fill="none" stroke={C.inkSoft} strokeWidth={3}><path d="M-34,20 L0,-30 L34,20 Z M-34,20 L0,4 L34,20 M0,-30 L0,4" /></g>
              )}
              <circle cx={55} cy={8} r={6} fill={[C.royalRed, C.teal, C.mustard, C.gpuGreen][i]} />
            </g>
          ))}
          <Shelf x={1710} y={-20} w={170} color={C.woodDark}>
            <Books x={-70} y={0} n={5} s={0.9} />
          </Shelf>
          <Sconce id="nm-sc1" x={260} y={-40} f={f} />
          <Sconce id="nm-sc2" x={1660} y={-140} f={f} />
          {/* the whiteboard */}
          <rect x={300} y={40} width={1320} height={560} rx={12} fill={C.steel} />
          <rect x={316} y={56} width={1288} height={528} rx={6} fill={C.shirtWhite} />
          <path d="M360,520 Q480,470 600,530 M1300,90 Q1400,140 1560,100" stroke={C.steelBlue} strokeWidth={3} fill="none" opacity={0.35} />
          <rect x={300} y={600} width={1320} height={18} fill={C.steelDark} />
          {[0, 1, 2].map((i) => <rect key={i} x={360 + i * 60} y={588} width={44} height={12} rx={4} fill={[C.royalRed, C.steelBlue, C.ink][i]} />)}
          <g transform="translate(1540,600)">
            <path d="M-22,-44 L22,-44 L18,0 L-18,0 Z" fill={C.royalRed} />
            <path d="M22,-34 Q38,-26 20,-12" stroke={C.royalRed} strokeWidth={6} fill="none" />
            <Steam x={0} y={-50} f={f} s={0.6} />
          </g>
          <PFloor id="nm-fl" y={720} x0={-900} x1={3000} depth={600} color={C.rugGold} dark={shade(C.rugGold, -0.3)} kind="carpet" cols={30} />
          {/* desk with a computer and boxes from moving in */}
          <g transform="translate(1950,720)">
            <rect x={-200} y={-140} width={400} height={20} fill={C.woodDark} />
            <rect x={-190} y={-120} width={20} height={120} fill={C.woodDark} />
            <rect x={170} y={-120} width={20} height={120} fill={C.woodDark} />
          </g>
          <g transform="translate(-260,720)"><Box s={1.4} /></g>
          <g transform="translate(-120,720)"><Box s={1.1} color={C.parchment} /></g>
        </Layer>
        <Layer depth={0.92} name="board-cards">
          {cards.map((c, i) => (
            <Pop key={i} f={f} at={c.at} x={c.x} y={c.y} cfg={SPR.bouncy}>
              <g opacity={c.out ? 1 - 0.45 * clamp((f - c.out - 20) / 20) : 1}>
                {c.t === "Invidia" && f >= drop ? (
                  <g transform={`rotate(${c.tilt})`}>
                    <rect x={-184} y={-54} width={380} height={112} rx={10} fill="#000" opacity={0.15} />
                    <rect x={-190} y={-60} width={380} height={112} rx={10} fill={mixHex(C.paper, C.gpuGreen, clamp((f - nv) / 30) * 0.35)} />
                    <circle cx={0} cy={-50} r={9} fill={C.royalRed} />
                    <FitText text={f >= nv - 10 ? "Nvidia" : "nvidia"} x={10} y={-2} w={300} size={60} fill={C.ink} />
                  </g>
                ) : (
                  <NameCard text={c.t} tilt={c.tilt} />
                )}
              </g>
              {c.out !== undefined && (
                <g transform="translate(0,-4)">
                  <CrossOut f={f} at={c.out} s={0.8} />
                </g>
              )}
              {c.t === "NV" && f > T.find(69, "next") && <circle cx={0} cy={-4} r={110} fill="none" stroke={C.royalRed} strokeWidth={8} strokeDasharray="700" strokeDashoffset={700 * (1 - clamp((f - T.find(69, "next")) / 30))} />}
            </Pop>
          ))}
          {/* the dropped first letter falls off the card */}
          {f >= drop && f < drop + 44 && (
            <g transform={`translate(${1180 - 130 - (f - drop) * 2.6},${430 - (f - drop) * 3.4 + Math.pow((f - drop) / 10, 2) * 8}) rotate(${-(f - drop) * 4})`} opacity={1 - clamp((f - drop - 20) / 22)}>
              <FitText text="I" x={0} y={0} w={60} size={60} fill={C.ink} noCase />
            </g>
          )}
          {/* the toilet paper roll that already owned "NVision" */}
          <Pop f={f} at={T.find(70, "toilet") - 4} x={390} y={170} cfg={SPR.bouncy} out={T.e(70) + 30}>
            <g>
              <ellipse cx={0} cy={0} rx={70} ry={80} fill={C.shirtWhite} />
              <rect x={-70} y={-80} width={120} height={160} fill={C.shirtWhite} />
              <ellipse cx={50} cy={0} rx={30} ry={80} fill={C.shirtWhiteShade} />
              <ellipse cx={50} cy={0} rx={12} ry={30} fill={C.woodLight} />
              <path d="M-70,80 Q-90,120 -60,150 L20,150 Q-10,120 -10,80 Z" fill={C.shirtWhite} />
            </g>
          </Pop>
          {/* envy: a green glint over the Latin word */}
          <Pop f={f} at={T.find(71, "envy") - 4} x={1420} y={360} cfg={SPR.bouncy} out={T.s(72) + 30}>
            <g>
              <ellipse cx={0} cy={0} rx={60} ry={34} fill={C.shirtWhite} />
              <circle cx={0} cy={0} r={22} fill={C.gpuGreen} />
              <circle cx={0} cy={0} r={10} fill={C.ink} />
              <circle cx={6} cy={-6} r={4} fill="#FFF" />
              <path d="M-60,0 Q0,-60 60,0" stroke={C.ink} strokeWidth={5} fill="none" />
            </g>
          </Pop>
        </Layer>
        <Layer depth={1} name="team">
          {founders.map(([d, x, a], i) => <Character key={i} design={d} act={a} f={f} x={x} y={GY + 20} scale={TS} />)}
          <Glow id="nm-g" x={1180} y={430} r={360} color={C.gpuGreen} opacity={0.3 * clamp((f - nv) / 20) * (1 - clamp((f - nv - 120) / 60))} />
        </Layer>
        <Layer depth={1.35} name="fg">
          <Plant x={-180} y={1180} s={2.2} f={f} />
          <g transform="translate(2150,1250)"><Box s={2.4} /></g>
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S18 tattoo + worldwide (73-74)
const tatK = (T: T) => moves([at(0, 960, 520, 1.45), at(T.find(73, "tattooed") - 20, 1100, 470, 1.9, 60), at(T.s(74) - 6, 960, 470, 1.05, 80)]);
const Tattoo: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = tatK(T);
  const GY = 900;
  const tat = T.find(73, "tattooed");
  const jen: Act = {
    seed: 411,
    expr: [[0, "happy"], [tat - 20, "proud"], [tat + 30, "joy"], [T.s(74), "happy"]],
    gest: [[0, "rest"], [tat - 30, "chest"], [T.s(74), "explainHi"]],
    look: [[0, 0.3, 0.2], [tat - 20, 0.7, 0.3], [T.s(74), 0, 0]],
    turn: [[0, 0.3], [T.s(74), 0]],
    gesticulate: [[T.s(74) + 20, T.e(74)]],
  };
  const rot = f / 6;
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="tat" dof={[[0, 1.6]]}>
        <Layer depth={0.4} name="globe">
          <rect x={-900} y={-600} width={3900} height={2000} fill={C.stageDark} />
          <g transform="translate(960,420)">
            <circle r={420} fill={C.nightBottom} />
            <circle r={420} fill={C.screenBlue} opacity={0.3} />
            {/* longitude lines turning */}
            {Array.from({ length: 8 }, (_, i) => {
              const a = ((rot + i * 22.5) % 180) * (Math.PI / 180);
              return <ellipse key={i} cx={0} cy={0} rx={Math.abs(Math.cos(a)) * 420} ry={420} fill="none" stroke={C.screenGlow} strokeWidth={2} opacity={0.25} />;
            })}
            {[-260, -130, 0, 130, 260].map((y, i) => <ellipse key={i} cx={0} cy={y} rx={Math.sqrt(420 * 420 - y * y)} ry={14} fill="none" stroke={C.screenGlow} strokeWidth={2} opacity={0.25} />)}
            {/* city lights lighting up across the globe */}
            {Array.from({ length: 60 }, (_, i) => {
              const lon = (rand(i, 3) * 360 + rot) % 360;
              const lat = (rand(i, 5) - 0.5) * 140;
              const vis = Math.cos((lon - 180) * (Math.PI / 180));
              if (vis < 0) return null;
              const x = Math.sin(((lon - 180) * Math.PI) / 180) * Math.cos((lat * Math.PI) / 180) * 410;
              const y = Math.sin((lat * Math.PI) / 180) * 410;
              const on = clamp((f - T.s(74) - rand(i, 7) * 120) / 20);
              return <circle key={i} cx={x} cy={y} r={5 + 3 * on} fill={C.gpuGreen} opacity={(0.2 + 0.8 * on) * vis} />;
            })}
            <circle r={440} fill="none" stroke={C.gpuGreen} strokeWidth={6} opacity={0.3 * clamp((f - T.s(74)) / 30)} />
          </g>
          <Glow id="tat-gl" x={960} y={420} r={700} color={C.screenGlow} opacity={0.2} />
        </Layer>
        <Layer depth={0.9} name="spots">
          <SpotRig x0={-200} x1={2100} y={-300} n={8} f={f} />
          <Beam id="tat-b" x={960} y={-280} w0={50} w1={500} h={1200} o={0.3} />
        </Layer>
        <Layer depth={1} name="man">
          <LightPool id="tat-lp" x={960} y={GY} rx={340} ry={60} color={C.spot} o={0.5} />
          <Character design={JENSEN} act={jen} f={f} x={960} y={GY} scale={1.4} />
          {/* magnifier bubble on his upper arm: the tattoo on the skin underneath */}
          <Pop f={f} at={tat - 6} x={1230} y={GY - 420} cfg={SPR.bouncy} out={T.s(74) + 20}>
            <g>
              <path d="M-80,80 L-150,170" stroke={C.label} strokeWidth={10} strokeLinecap="round" />
              <circle r={120} fill={C.label} />
              <circle r={108} fill={C.skinGold[0]} />
              <circle r={108} fill={C.skinGold[2]} opacity={0.15} />
              {/* an abstract green eye swirl (not a real company mark) */}
              <g transform={`scale(${clamp((f - tat) / 24)})`}>
                <path d="M-60,10 Q-20,-50 50,-20 Q10,-30 -10,0 Q20,20 50,0 Q0,60 -60,10 Z" fill={C.gpuGreenDark} />
                <circle cx={0} cy={0} r={12} fill={C.gpuGreenDark} />
              </g>
            </g>
          </Pop>
        </Layer>
        <Layer depth={1.35} name="crowd">
          <Crowd f={f} x0={-900} x1={2900} y={1100} rows={2} seed={11} s={1.3} cheer={0.5 * clamp((f - T.s(74)) / 30)} dark={0.65} phones={0.25} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S19 nv1 (75-82)
const nv1K = (T: T) =>
  moves([
    at(0, 960, 520, 1.15),
    at(40, 1010, 530, 1.25, Math.max(60, T.find(76, "million") - 70)),
    at(T.find(76, "million") - 20, 960, 560, 1.45, 50),
    at(T.s(77) - 10, 3400, 520, 1.25, 30),
    at(T.s(79) - 10, 3400, 380, 1.4, 60),
    at(T.s(81) - 10, 3300, 560, 1.6, 50),
    at(T.s(82) - 10, 3400, 470, 1.1, 60),
  ]);

const NV1: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = nv1K(T);
  const GY = 880;
  const money = T.find(76, "million");
  const curve = clamp((f - T.find(79, "curved") + 10) / 30);
  const tri = clamp((f - T.find(80, "triangles") + 10) / 30);
  const dead = clamp((f - T.find(81, "obsolete")) / 40);
  const ships = T.find(82, "shipped");
  const returns = T.find(82, "returns");
  const inv = (seed: number, i: number): Act => ({
    seed,
    expr: [[0, "scheming"], [T.s(75) + 30, i === 1 ? "angry" : "neutral"], [money - 30, "curious"], [money, "proud"]],
    gest: [[0, i === 1 ? "fold" : "clasp"], [money - 20, i === 1 ? "present" : "clasp"]],
    look: [[0, i === 0 ? 0.6 : -0.6, 0.1]],
    turn: [[0, i === 0 ? 0.4 : -0.4]],
  });
  const jen: Act = {
    seed: 421,
    expr: [[0, "earnest"], [T.s(75) + 20, "nervous"], [money, "joy"], [T.s(77), "proud"], [T.s(78), "curious"], [T.s(80) + 40, "shocked"], [T.s(81), "sad"], [returns, "tired"]],
    gest: [[0, "explain"], [money, "cheer"], [T.s(77), "present"], [T.s(79), "point"], [T.s(80) + 40, "fold"], [T.s(81), "rest"], [returns, "think"]],
    talk: [[0, T.s(75) - 10]],
    look: [[0, 0.7, 0], [T.s(77), 0.6, -0.4], [T.s(81), 0.4, 0.5]],
    turn: [[0, 0.4]],
    gesticulate: [[0, T.s(75) + 30]],
    hop: [money + 6],
  };
  const inLab = f >= T.s(77) - 20;
  const parts = [
    { at: T.find(77, "2D"), x: -260, y: -260, c: C.steelBlue, d: <rect x={-30} y={-30} width={60} height={60} fill={C.shirtWhite} /> },
    { at: T.find(77, "3D", 10), x: -90, y: -320, c: C.teal, d: <g fill="none" stroke={C.shirtWhite} strokeWidth={5}><rect x={-26} y={-16} width={40} height={40} /><path d="M-26,-16 L-12,-30 L28,-30 L14,-16 M28,-30 L28,10 L14,24" /></g> },
    { at: T.find(77, "sound"), x: 90, y: -320, c: C.mustard, d: <g fill={C.shirtWhite}><path d="M-24,-12 L-8,-12 L10,-28 L10,28 L-8,12 L-24,12 Z" /><path d="M18,-14 Q30,0 18,14" stroke={C.shirtWhite} strokeWidth={4} fill="none" /></g> },
    { at: T.find(77, "controller"), x: 260, y: -260, c: C.royalRed, d: <g fill={C.shirtWhite}><rect x={-34} y={-16} width={68} height={32} rx={16} /><circle cx={16} cy={0} r={5} fill={C.royalRed} /><rect x={-24} y={-3} width={16} height={6} fill={C.royalRed} /></g> },
  ];
  const nBoxes = Math.floor(clamp((f - returns + 10) / 120) * 14);
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="nv1" dof={[[0, 1.3]]}>
        <Layer depth={0.3} name="out">
          <Sky id="nv-sky" mode="dusk" f={f} x0={-900} x1={5000} sun={[400, 200]} />
          <Skyline y={700} seed={51} color={mixHex(C.slateBlue, C.duskTop, 0.4)} f={f} x0={-900} x1={5000} hmin={60} hmax={300} lit />
        </Layer>
        <Layer depth={0.85} name="rooms">
          {/* the venture firm: wood panels, a long window, art without words */}
          <path fillRule="evenodd" d="M-900,-500 L2300,-500 L2300,720 L-900,720 Z M500,90 L1420,90 L1420,520 L500,520 Z" fill={C.woodDark} />
          {Array.from({ length: 25 }, (_, i) => <rect key={i} x={-900 + i * 130} y={-500} width={3} height={1220} fill="#000" opacity={0.2} />)}
          <BigWindow id="nv-w" x={500} y={90} w={920} h={430} cols={4} rows={1} frame={C.teeBlack} />
          {[0, 1].map((i) => (
            <g key={i} transform={`translate(${i ? 1800 : 120},260)`}>
              <rect x={-140} y={-110} width={280} height={220} fill={C.brass} />
              <rect x={-124} y={-94} width={248} height={188} fill={i ? C.teal : C.mustard} />
              <circle cx={i ? 40 : -30} cy={-10} r={50} fill={i ? C.royalRed : C.navyCloth} opacity={0.8} />
              <rect x={-90} y={30} width={180} height={30} fill={C.shirtWhite} opacity={0.6} />
            </g>
          ))}
          <PFloor id="nv-fl" y={720} x0={-900} x1={2300} depth={600} color={C.rugRed} dark={shade(C.rugRed, -0.3)} kind="carpet" cols={30} />
          {/* the lab */}
          <rect x={2300} y={-500} width={2800} height={1220} fill={C.wallBlue} />
          <rect x={2290} y={-500} width={30} height={1220} fill={C.teeBlackShade} />
          <PCeiling id="nv-c" y={-20} color={C.shirtWhiteShade} rows={3} cols={6} f={f} x0={2300} x1={5100} h={400} vx={3600} />
          {Array.from({ length: 4 }, (_, i) => <Rack key={i} x={2500 + i * 230} y={720} f={f} s={0.9} seed={i} h={600} />)}
          <PFloor id="nv-fl2" y={720} x0={2300} x1={5100} vx={3600} depth={600} color={C.stone} dark={C.stoneDark} kind="tiles" cols={24} rows={6} />
        </Layer>
        <Layer depth={1} name="action">
          {/* VC desk with three partners */}
          {[EX.investor1, EX.investor2, EX.investor3].map((d, i) => (
            <Character key={i} design={d} act={inv(430 + i, i)} f={f} x={600 + i * 300} y={seatY(GY - 160, 1.15)} scale={1.15} legs={false} facing={i === 0 ? 1 : -1} />
          ))}
          <Table3D x={900} y={GY - 50} w={1100} d={110} h={200} color={C.woodDeep} top={C.woodDark}>
            <g transform="translate(-300,-50)"><Papers s={0.8} rot={-4} /></g>
            <Pop f={f} at={money - 10} x={150} y={-60} cfg={SPR.bouncy}>
              <g>
                <CoinStack n={8} r={28} />
                <g transform="translate(70,0)"><CoinStack n={6} r={28} /></g>
                <g transform="translate(-70,0)"><CoinStack n={5} r={28} /></g>
              </g>
            </Pop>
          </Table3D>
          <Character design={JENSEN_90S_SUIT} act={jen} f={f} x={inLab ? 3000 : 1650} y={GY + 30} scale={TS} facing={inLab ? 1 : -1} />
          {/* lab bench with the NV1 board */}
          <Table3D x={3500} y={GY - 40} w={900} d={110} h={200} color={C.steelDark} top={C.steel}>
            <g transform={`translate(0,-80)`}>
              <g opacity={1 - dead * 0.5}>
                <rect x={-200} y={-20} width={400} height={60} rx={6} fill={C.pcb} />
                {Array.from({ length: 6 }, (_, i) => <rect key={i} x={-180 + i * 64} y={-10} width={40} height={30} rx={4} fill={C.teeBlack} />)}
                {Array.from({ length: 20 }, (_, i) => <rect key={`p${i}`} x={-180 + i * 18} y={40} width={10} height={10} fill={C.brass} />)}
              </g>
              <rect x={-200} y={-20} width={400} height={60} rx={6} fill={C.greyCloth} opacity={dead * 0.6} />
            </g>
          </Table3D>
          {/* the four-in-one features pop out of the board */}
          {parts.map((p, i) => (
            <Pop key={i} f={f} at={p.at - 4} x={3500 + p.x} y={GY - 140 + p.y} cfg={SPR.bouncy} out={T.e(77) + 20}>
              <g>
                <circle r={60} fill={p.c} />
                {p.d}
              </g>
            </Pop>
          ))}
          {/* the curved-patch hologram, then the triangles that replaced it */}
          <g transform={`translate(3500,${GY - 470})`} opacity={curve * (1 - tri)}>
            <Glow id="nv-holo" x={0} y={0} r={300} color={C.screenGlow} opacity={0.3} />
            {Array.from({ length: 7 }, (_, i) => (
              <path key={i} d={`M-220,${-120 + i * 40} Q0,${-200 + i * 40 + 30 * Math.sin(f / 30)} 220,${-120 + i * 40}`} stroke={C.screenGlow} strokeWidth={3} fill="none" />
            ))}
            {Array.from({ length: 7 }, (_, i) => (
              <path key={`v${i}`} d={`M${-210 + i * 70},-140 Q${-190 + i * 70 + 20 * Math.sin(f / 40)},20 ${-210 + i * 70},140`} stroke={C.screenGlow} strokeWidth={3} fill="none" />
            ))}
          </g>
          <g transform={`translate(3500,${GY - 470})`} opacity={tri}>
            <Glow id="nv-tri" x={0} y={0} r={300} color={C.gpuGreen} opacity={0.3} />
            <g transform={`scale(${2.2 * (0.6 + 0.4 * tri)})`}><ScreenArt kind="mesh" f={f} w={200} h={150} /></g>
          </g>
          {/* units ship, then come back as returns piling up */}
          {Array.from({ length: 14 }, (_, i) => {
            const shown = i < nBoxes;
            const x = 4050 + (i % 4) * 130 - Math.floor(i / 4) * 20;
            const y = GY + 30 - Math.floor(i / 4) * 80;
            return shown ? (
              <Pop key={i} f={f} at={returns - 10 + i * 8} x={x} y={y} cfg={SPR.bouncy}>
                <Box s={1.05} color={i % 3 ? C.parchmentShade : C.parchment} />
              </Pop>
            ) : null;
          })}
          {f > ships - 10 && f < returns + 30 && Array.from({ length: 5 }, (_, i) => {
            const t = clamp((f - ships - i * 10) / 50);
            return t > 0 && t < 1 ? <g key={i} transform={`translate(${3700 + t * 900},${GY - 60 - Math.sin(t * Math.PI) * 120})`}><Box s={0.7} /></g> : null;
          })}
        </Layer>
        <Layer depth={1.35} name="fg">
          <ChairBack x={300} y={1330} s={1.4} office seat={C.suitBrownDark} />
          <Plant x={2150} y={1200} s={2} f={f} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S20 tokyo96b (83-92)
const TABLE_BACK = 742;
const TABLE_D = 150;
const tk2K = (T: T) =>
  moves([
    at(0, 960, 520, 1.12),
    at(T.s(84) - 6, 560, 620, 1.9, 50),
    at(T.s(85) - 6, 960, 620, 1.6, 50),
    at(T.s(86) - 10, 700, 430, 1.35, 50),
    at(T.s(88) - 10, 960, 600, 1.3, 50),
    at(T.find(88, "eye") - 10, 1300, 560, 1.75, 40),
    at(T.s(89) + 10, 1380, 560, 1.85, 40),
    at(T.s(90) + 30, 1100, 580, 1.4, 50),
    at(T.s(91) - 6, 600, 600, 1.8, 50),
    at(T.s(92) - 6, 1300, 560, 1.35, 50),
    at(T.find(92, "never") - 20, 960, 360, 1.05, 90),
  ]);

const Tokyo96b: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = tk2K(T);
  const jy = seatY(TABLE_BACK, 1.32);
  const bow = T.find(88, "admitted");
  const refill = T.find(91, "six");
  const sand = f < refill ? tween(f, 0, T.s(87) + 60, 0.16, 0.02) : tween(f, refill, refill + 70, 0.02, 1, E.inOutCubic);
  const flip = clamp((f - refill + 30) / 30) * 180 * (f < refill + 40 ? 1 : 1);
  const grow = clamp((f - T.find(92, "never") + 20) / 160);
  const jen: Act = {
    seed: 441,
    expr: [[0, "nervous"], [T.s(86), "sad"], [T.s(87), "shocked"], [T.s(88), "earnest"], [bow, "sad"], [T.s(90), "curious"], [T.find(90, "stay"), "joy"], [T.s(91), "happy"]],
    gest: [[0, "clasp"], [T.s(86), "think"], [T.s(88), "rest"], [bow - 10, "sides"], [T.find(88, "keep") - 10, "explain"], [T.s(89), "clasp"], [T.find(90, "stay"), "cheer"], [T.find(90, "stay") + 60, "clasp"]],
    talk: [[T.find(88, "admitted"), T.e(88)]],
    look: [[0, 0.7, 0.1], [T.s(86), 0, -0.5], [T.s(88), 0.9, 0], [bow, 0.4, 0.6], [T.find(88, "keep"), 0.9, 0]],
    turn: [[0, 0.5]],
    lean: [[0, 0], [bow, 24], [bow + 60, 6], [T.s(89), 2]],
    hop: [T.find(90, "stay") + 4],
  };
  const iri: Act = {
    seed: 442,
    expr: [[0, "neutral"], [bow, "curious"], [T.s(89), "angry"], [T.s(90), "earnest"], [T.find(90, "honesty"), "proud"], [T.s(92), "joy"]],
    gest: [[0, "fold"], [T.s(89), "fist"], [T.s(90), "think"], [T.find(90, "convinced") - 10, "phone"], [T.s(91), "handshake"], [T.s(92), "wave"]],
    talk: [[T.find(90, "convinced"), T.e(90)]],
    look: [[0, -0.8, 0.1], [T.find(90, "convinced"), 0.3, -0.3], [T.s(91), -0.8, 0]],
    turn: [[0, -0.5], [T.find(90, "convinced"), 0], [T.s(91), -0.5]],
    lean: [[0, 0], [T.s(89), -6], [T.s(90), 2], [T.find(90, "honesty"), 8], [T.find(90, "honesty") + 50, 0]],
  };
  const aide: Act = { seed: 443, expr: [[0, "nervous"], [T.find(90, "stay"), "happy"]], gest: [[0, "clasp"]], look: [[0, -0.8, 0.2]], turn: [[0, -0.55]] };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="tk2" dof={[[0, 2]]}>
        <Layer depth={0.3} name="view">
          <TokyoView f={f} id="tk2" />
        </Layer>
        <Layer depth={0.82} name="wall">
          <BoardroomWall f={f} id="tk2w" />
        </Layer>
        <Layer depth={0.9} name="floor">
          <BoardroomFloor id="tk2f" />
          <ChairBack x={590} y={790} s={1.0} office seat={C.suitBrownDark} />
          <ChairBack x={1370} y={790} s={1.0} office seat={C.suitBrownDark} />
          <ChairBack x={1700} y={790} s={0.95} office seat={C.suitBrownDark} />
        </Layer>
        <Layer depth={1} name="table">
          <Character design={JENSEN_90S_SUIT} act={jen} f={f} x={600} y={jy} scale={1.32} legs={false} />
          <Character design={IRIMAJIRI} act={iri} f={f} x={1360} y={jy} scale={1.32} facing={-1} legs={false} />
          <Character design={SEGA_AIDE} act={aide} f={f} x={1700} y={jy + 6} scale={1.27} facing={-1} legs={false} />
          <Table3D x={980} y={TABLE_BACK + TABLE_D} w={1900} d={TABLE_D} h={300} color={C.lacquer} top={shade(C.lacquer, 0.12)}>
            <g transform="translate(-660,-40)"><Teacup s={0.9} /></g>
            <g transform="translate(560,-40)"><Teacup s={0.9} /></g>
            {/* the contract with the same broken chip on it */}
            <g transform="translate(-60,-70)">
              <path d="M-120,-50 L120,-50 L140,30 L-140,30 Z" fill={C.paper} />
              {[0, 1, 2, 3].map((i) => <rect key={i} x={-100 + i * 4} y={-36 + i * 14} width={180 - i * 10} height={4} fill={C.inkSoft} opacity={0.3} />)}
              <path d="M40,14 Q60,0 90,14" stroke={C.royalRed} strokeWidth={4} fill="none" />
              <g transform="translate(-40,-60)"><Chip s={0.6} crack={1} /></g>
            </g>
            {/* the hourglass: empty, then flipped and refilled */}
            <g transform={`translate(-470,-56) rotate(${f < refill - 30 ? 0 : flip})`}>
              <Hourglass s={0.42} fill={sand} f={f} />
            </g>
            <Glow id="tk2-hg" x={-470} y={-56} r={120} color={C.mustard} opacity={0.35 * clamp((f - refill) / 30)} />
            {/* Sega's later sale: a happy stack */}
            <Pop f={f} at={T.find(92, "sold") - 6} x={640} y={-60} cfg={SPR.bouncy}>
              <g><CoinStack n={7} r={28} /><g transform="translate(64,0)"><CoinStack n={9} r={28} /></g></g>
            </Pop>
            {/* the seedling that becomes a giant */}
            <Pop f={f} at={T.find(92, "never") - 40} x={-20} y={-90} cfg={SPR.bouncy}>
              <g>
                <path d="M-30,0 L30,0 L22,40 L-22,40 Z" fill={C.brick} transform="translate(0,-40)" />
                <g transform={`translate(0,-40) scale(${1 + grow * 6})`}>
                  <rect x={-3} y={-40} width={6} height={40} fill={C.woodDark} />
                  <ellipse cx={-12} cy={-40} rx={14} ry={8} fill={C.gpuGreen} transform="rotate(-30,-12,-40)" />
                  <ellipse cx={12} cy={-46} rx={14} ry={8} fill={C.gpuGreenDark} transform="rotate(30,12,-46)" />
                  {grow > 0.3 && <circle cx={0} cy={-70} r={30 * clamp((grow - 0.3) * 2)} fill={C.gpuGreen} opacity={0.85} />}
                  {grow > 0.3 && <circle cx={0} cy={-70} r={40 * clamp((grow - 0.3) * 2)} fill={C.gpuGreen} opacity={0.2} />}
                </g>
              </g>
            </Pop>
          </Table3D>
          {/* the dilemma: two thought clouds over the founder */}
          <Pop f={f} at={T.s(86) - 6} x={380} y={250} cfg={SPR.bouncy} out={T.s(88) - 6}>
            <Thought x={0} y={0} r={110} tail={[1, 1]}>
              <g transform={`scale(0.9)`}><Chip s={0.9} crack={clamp((f - T.find(86, "fail")) / 20)} /></g>
            </Thought>
          </Pop>
          <Pop f={f} at={T.s(87) - 6} x={830} y={230} cfg={SPR.bouncy} out={T.s(88) - 6}>
            <Thought x={0} y={0} r={110} tail={[-1, 1]}>
              <g transform="translate(0,-4) scale(0.45)"><Hourglass fill={0} f={f} /></g>
            </Thought>
          </Pop>
        </Layer>
        <Layer depth={1.4} name="fg">
          <ChairBack x={-120} y={1330} s={1.4} office seat={C.suitBrownDark} />
          <ChairBack x={2080} y={1330} s={1.4} office seat={C.suitBrownDark} />
        </Layer>
      </Camera>
      <Overlay>
        <Tag f={f} at={T.find(88, "Shoichiro")} hold={T.e(88) - T.find(88, "Shoichiro")} text="Shoichiro Irimajiri" k={k} {...headAt(1360, jy, 1.32)} dx={-60} dy={-250} r={100} />
      </Overlay>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S21 riva (93-96)
const rivaK = (T: T) =>
  moves([
    at(0, 960, 520, 1.15),
    at(T.find(93, "RIVA") - 30, 1080, 560, 1.7, 50),
    at(T.s(94) - 6, 960, 520, 1.3, 50),
    at(T.s(95) - 6, 1350, 420, 1.45, 50),
    at(T.s(96) - 6, 1100, 500, 1.1, 70),
  ]);

const Riva: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = rivaK(T);
  const GY = 880;
  const bet = T.find(93, "everything");
  const ship = T.find(96, "selling");
  const team: [CharacterDesign, number][] = [
    [CURTIS, 420],
    [EX.engineer1, 1500],
    [CHRIS, 1680],
  ];
  const jen: Act = {
    seed: 451,
    expr: [[0, "earnest"], [bet, "angry"], [T.find(93, "RIVA"), "proud"], [T.s(94), "earnest"], [T.s(95), "proud"], [T.find(96, "saved"), "joy"]],
    gest: [[0, "explain"], [bet - 10, "present"], [T.find(93, "RIVA") - 10, "show"], [T.s(94), "fist"], [T.s(95), "point"], [T.find(96, "saved"), "cheer"]],
    look: [[0, 0.3, 0], [T.find(93, "RIVA"), 0.5, -0.4], [T.s(95), 0.8, -0.5], [T.s(96), 0, 0]],
    turn: [[0, 0.3]],
    hop: [T.find(96, "saved") + 4, T.find(96, "saved") + 40],
  };
  const chips = 1 - clamp((f - bet) / 50);
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="riva" dof={[[0, 1.4]]}>
        <Layer depth={0.3} name="out">
          <Sky id="rv-sky" mode="night" f={f} x0={-900} x1={3000} sun={[1700, 150]} />
          <Skyline y={700} seed={61} color={shade(C.nightTop, 0.1)} f={f} x0={-900} x1={3000} hmin={60} hmax={260} lit />
        </Layer>
        <Layer depth={0.85} name="lab">
          <path fillRule="evenodd" d="M-900,-500 L3000,-500 L3000,720 L-900,720 Z M1500,100 L2300,100 L2300,500 L1500,500 Z" fill={shade(C.wallBlue, -0.3)} />
          <BigWindow id="rv-w" x={1500} y={100} w={800} h={400} cols={4} rows={2} frame={C.teeBlack} />
          {Array.from({ length: 5 }, (_, i) => <Rack key={i} x={-500 + i * 240} y={720} f={f} s={0.95} seed={i + 3} h={620} />)}
          {/* the big screen with the triangle mesh */}
          <g transform="translate(900,260)">
            <rect x={-260} y={-170} width={520} height={340} rx={10} fill={C.teeBlack} />
            <rect x={-244} y={-154} width={488} height={308} fill={C.nightTop} />
            <g transform="scale(2.2)"><ScreenArt kind="mesh" f={f * (f > T.s(95) ? 3 : 1)} w={200} h={130} /></g>
            {f > T.s(95) && Array.from({ length: 8 }, (_, i) => <rect key={i} x={-240 + ((f * 18 + i * 70) % 480)} y={-140 + i * 36} width={60} height={4} fill={C.gpuGreen} opacity={0.6} />)}
          </g>
          <PFloor id="rv-fl" y={720} x0={-900} x1={3000} depth={600} color={shade(C.stone, -0.35)} dark={shade(C.stoneDark, -0.3)} kind="tiles" cols={24} rows={6} />
          <Beam id="rv-b" x={900} y={-40} w0={60} w1={500} h={800} color={C.screenGlow} o={0.15} />
        </Layer>
        <Layer depth={1} name="bench">
          {team.map(([d, x], i) => (
            <Character key={i} design={{ ...d, kind: "adult" }} f={f} x={x} y={GY + 20} scale={TS * 0.95} facing={x > 960 ? -1 : 1}
              act={{ seed: 460 + i, expr: [[0, "tired"], [T.s(94), "earnest"], [T.find(96, "saved"), "joy"]], gest: [[0, i === 1 ? "type" : "fold"], [T.find(96, "saved") + i * 8, "cheer"]], look: [[0, x > 960 ? -0.7 : 0.7, 0]], turn: [[0, x > 960 ? -0.4 : 0.4]], hop: [T.find(96, "saved") + 6 + i * 10] }} />
          ))}
          <Character design={JENSEN_90S} act={jen} f={f} x={980} y={GY + 30} scale={TS} />
          <Table3D x={1100} y={GY - 20} w={1300} d={100} h={180} color={C.steelDark} top={C.steel}>
            {/* all the chips pushed in: a pile of coins slides to the centre */}
            {Array.from({ length: 8 }, (_, i) => (
              <g key={i} transform={`translate(${tween(f, bet, bet + 50, -500 + i * 40, -20 + (i % 4) * 20, E.inOutCubic)},${-40 - Math.floor(i / 4) * 16})`} opacity={0.4 + 0.6 * chips}>
                <CoinStack n={3} r={22} />
              </g>
            ))}
            <Pop f={f} at={T.find(93, "RIVA") - 10} x={180} y={-90} cfg={SPR.bouncy}>
              <Chip s={1} glow={0.8} />
            </Pop>
            {/* "no more unusual shortcuts": the curved patch crossed out */}
            <Pop f={f} at={T.s(94) - 6} x={-300} y={-120} cfg={SPR.bouncy} out={T.e(94) + 30}>
              <g>
                {Array.from({ length: 4 }, (_, i) => <path key={i} d={`M-60,${-30 + i * 20} Q0,${-60 + i * 20} 60,${-30 + i * 20}`} stroke={C.screenGlow} strokeWidth={4} fill="none" />)}
                <CrossOut f={f} at={T.s(94) + 20} s={0.8} />
              </g>
            </Pop>
          </Table3D>
          {/* a million boxes: a conveyor of shipping cartons */}
          {f > ship - 30 && Array.from({ length: 12 }, (_, i) => {
            const x = ((f - ship) * 6 + i * 200) % 2600 - 400;
            return <g key={i} transform={`translate(${x},${GY - 340 + 10 * Math.sin(i)})`} opacity={clamp((f - ship + 30) / 30)}><Box s={0.8} color={i % 2 ? C.parchment : C.parchmentShade} /></g>;
          })}
          {f > ship - 30 && <rect x={-600} y={GY - 340} width={3200} height={14} fill={C.steelDark} opacity={clamp((f - ship + 30) / 30)} />}
        </Layer>
        <Layer depth={1.35} name="fg">
          <Rack x={-150} y={1250} f={f} s={1.4} seed={9} />
          <Rack x={2100} y={1250} f={f} s={1.4} seed={10} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S22 ipo (97-99)
const ipoK = (T: T) =>
  moves([
    at(0, 960, 470, 1.05),
    at(T.find(97, "public") - 20, 960, 400, 1.35, 50),
    at(T.s(98) - 6, 960, 560, 1.1, 60),
    at(T.s(99) - 6, 960, 470, 1.5, 70),
    at(T.find(99, "graphics") - 20, 960, 400, 1.6, 70),
  ]);

const IPO: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = ipoK(T);
  const GY = 880;
  const bell = T.find(97, "public");
  const reveal = T.find(99, "GeForce");
  const team = Array.from({ length: 12 }, (_, i) => [EX.engineer1, EX.engineer2, EX.engineer3, EX.engineer4, CHRIS, CURTIS][i % 6]);
  const jen: Act = {
    seed: 471,
    expr: [[0, "joy"], [T.s(98), "proud"], [T.find(98, "lost"), "nervous"], [reveal, "joy"]],
    gest: [[0, "raise"], [bell + 80, "cheer"], [T.s(98), "explain"], [T.find(98, "lost"), "shrug"], [reveal - 20, "present"]],
    look: [[0, 0.3, -0.6], [T.s(98), 0, 0], [reveal, 0.7, -0.2]],
    turn: [[0, 0], [reveal, 0.4]],
    hop: [bell + 2, bell + 40],
  };
  const lift = clamp((f - reveal) / 60);
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="ipo" dof={[[0, 1.2]]}>
        <Layer depth={0.75} name="floor">
          <rect x={-900} y={-600} width={3900} height={1400} fill={C.stageMid} />
          {/* ticker boards: coloured bars only, no symbols */}
          {[0, 1, 2].map((r) => (
            <g key={r}>
              <rect x={-900} y={-40 + r * 110} width={3900} height={80} fill={C.teeBlack} />
              {Array.from({ length: 30 }, (_, i) => {
                const x = ((i * 160 - f * (2 + r)) % 4800 + 4800) % 4800 - 900;
                const up = rand(i + r * 30, 3) > 0.4;
                return <rect key={i} x={x} y={-20 + r * 110} width={100 + rand(i, r) * 40} height={40} rx={6} fill={up ? C.tickerGreen : C.tickerRed} opacity={0.85} />;
              })}
            </g>
          ))}
          {/* the bell podium balcony */}
          <rect x={560} y={300} width={800} height={30} fill={C.brass} />
          <rect x={560} y={330} width={800} height={160} fill={C.woodDark} />
          <PFloor id="ipo-fl" y={720} x0={-900} x1={3000} depth={600} color={C.stageMid} dark={C.stageDark} kind="tiles" cols={20} rows={6} light={shade(C.stageMid, 0.2)} />
          <Crowd f={f} x0={-900} x1={2900} y={640} rows={2} seed={21} s={0.9} cheer={0.6} dark={0.4} />
        </Layer>
        <Layer depth={1} name="stage">
          <g transform={`translate(1240,240) rotate(${f > bell && f < bell + 100 ? 14 * Math.sin((f - bell) / 3) : 0})`}>
            <path d="M-50,40 Q-50,-40 0,-50 Q50,-40 50,40 Z" fill={C.brass} />
            <rect x={-56} y={36} width={112} height={12} rx={6} fill={C.brassDark} />
            <circle cx={0} cy={56} r={10} fill={C.brassDark} />
          </g>
          {f > bell && f < bell + 100 && [1, 2, 3].map((j) => <circle key={j} cx={1240} cy={250} r={60 + ((f - bell) * 4 + j * 30) % 120} fill="none" stroke={C.brassLight} strokeWidth={4} opacity={0.5 * (1 - ((f - bell) * 4 + j * 30) % 120 / 120)} />)}
          {team.map((d, i) => (
            <Character key={i} design={{ ...d, kind: "adult" }} f={f} x={200 + i * 135 + (i >= 6 ? 220 : 0)} y={GY - 10 + (i % 2) * 20} scale={0.95}
              act={{ seed: 480 + i, expr: [[0, "joy"], [T.find(98, "lost"), i % 2 ? "nervous" : "happy"], [reveal, "shocked"]], gest: [[0, i % 3 ? "cheer" : "wave"], [T.s(98), "rest"], [reveal + 30, "cheer"]], look: [[0, 0, -0.4]], hop: [bell + i * 4] }} />
          ))}
          <Character design={JENSEN_90S_SUIT} act={jen} f={f} x={960} y={GY + 20} scale={TS} />
          {/* money lost every year: coins trickle out of a cracked jar */}
          <Pop f={f} at={T.find(98, "lost") - 10} x={1500} y={GY - 560} cfg={SPR.bouncy} out={reveal - 10}>
            <g>
              <path d="M-50,-60 L50,-60 L60,60 Q60,80 40,80 L-40,80 Q-60,80 -60,60 Z" fill={C.skyDayBottom} opacity={0.6} />
              <path d="M30,0 L10,20 L24,40" stroke={C.ink} strokeWidth={3} fill="none" />
              {Array.from({ length: 4 }, (_, i) => {
                const t = ((f / 40 + i / 4) % 1);
                return <g key={i} transform={`translate(${40 + t * 30},${40 + t * 160})`} opacity={1 - t}><Coin r={14} spin={f / 5 + i} /></g>;
              })}
            </g>
          </Pop>
          {/* the first GPU rises out of its box */}
          <Pop f={f} at={reveal - 30} x={960} y={GY - 500} cfg={SPR.bouncy}>
            <g>
              <Glow id="ipo-gpu" x={0} y={-120 * lift} r={420} color={C.gpuGreen} opacity={0.45 * lift} />
              {Array.from({ length: 10 }, (_, i) => <rect key={i} x={-4} y={-420} width={8} height={220} fill={C.gpuGreen} opacity={0.25 * lift} transform={`rotate(${i * 36 + f / 3},0,-120)`} />)}
              <g transform="translate(0,90)"><Box s={1.4} color={C.teeBlack} open={lift} /></g>
              <g transform={`translate(0,${40 - 180 * lift})`}><GPUCard s={0.75} spin={f * 6} glow={0.6 + 0.4 * Math.sin(f / 10)} /></g>
            </g>
          </Pop>
          {/* confetti */}
          {f > bell && Array.from({ length: 70 }, (_, i) => {
            const t = f - bell - rand(i, 4) * 60;
            if (t < 0) return null;
            const x = rand(i, 5) * 2400 - 240 + 30 * Math.sin(t / 20 + i);
            const y = -200 + t * (2 + rand(i, 6) * 2);
            if (y > 1200) return null;
            return <rect key={i} x={x} y={y} width={14} height={8} fill={[C.mustard, C.teal, C.royalRed, C.gpuGreen, C.shirtWhite][i % 5]} transform={`rotate(${t * 6 + i * 40},${x},${y})`} />;
          })}
        </Layer>
        <Layer depth={1.35} name="fg">
          <Crowd f={f} x0={-900} x1={2900} y={1140} rows={1} seed={23} s={1.4} cheer={0.8} dark={0.65} phones={0.3} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S23 parallel (100-106)
const parK = (T: T) =>
  moves([
    at(0, 960, 480, 1.0),
    at(30, 960, 465, 1.16, Math.min(160, T.s(101) - 50)),
    at(T.s(101) - 6, 520, 470, 1.35, 50),
    at(T.s(101) + 50, 545, 480, 1.5, Math.max(60, T.s(102) - T.s(101) - 66)),
    at(T.s(102) - 6, 1420, 470, 1.35, 40),
    at(T.s(103) - 6, 960, 520, 1.05, 50),
    at(T.s(104) - 6, 700, 560, 1.6, 50),
    at(T.s(106) - 10, 960, 440, 1.0, 70),
  ]);

const Parallel: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = parK(T);
  const GY = 900;
  const cpuStart = T.s(101);
  const gpuStart = T.find(102, "thousands") - 10;
  const cols = 24;
  const rows = 14;
  const cell = 20;
  // mural: a sunrise landscape (colour by row)
  const muralCol = (r: number, c: number) => (r < 5 ? mixHex(C.duskTop, C.mustard, r / 5) : r < 9 ? (Math.abs(c - 12) < 9 - r + 6 ? C.hillShade : C.duskBottom) : r < 11 ? C.hill : C.grass);
  const cpuDone = Math.floor(Math.max(0, f - cpuStart) / 9);
  const gpuT = clamp((f - gpuStart) / 70);
  const rivals = T.s(103);
  const deeper = T.s(104);
  const finale = T.s(106);
  const MY = 320;
  const Mural: React.FC<{ x: number; done: (i: number) => number }> = ({ x, done }) => (
    <g transform={`translate(${x - (cols * cell) / 2},${MY})`}>
      <rect x={-20} y={-20} width={cols * cell + 40} height={rows * cell + 40} rx={10} fill={C.woodDark} />
      <rect x={-8} y={-8} width={cols * cell + 16} height={rows * cell + 16} fill={C.shirtWhite} />
      {Array.from({ length: rows * cols }, (_, i) => {
        const r = Math.floor(i / cols);
        const c = i % cols;
        const d = done(i);
        return d > 0 ? <rect key={i} x={c * cell} y={r * cell} width={cell + 0.5} height={cell + 0.5} fill={muralCol(r, c)} opacity={d} /> : null;
      })}
    </g>
  );
  const painters = Array.from({ length: 48 }, (_, i) => i);
  const jen: Act = {
    seed: 491,
    expr: [[0, "curious"], [deeper, "earnest"], [T.s(105), "scheming"], [finale, "joy"]],
    gest: [[0, "fold"], [deeper, "think"], [T.s(105), "explain"], [finale, "explainHi"]],
    look: [[0, 0.3, -0.3], [deeper, 0.8, -0.6], [T.s(105), 0, 0], [finale, 0.4, -0.6]],
    turn: [[0, 0.3]],
    gesticulate: [[T.s(105), T.e(105)]],
  };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="par" dof={[[0, 0], [deeper, 1.5]]}>
        <Layer depth={0.6} name="studio">
          <rect x={-900} y={-600} width={3900} height={1400} fill={mixHex(C.wallCream, C.nightTop, 0.15)} />
          {Array.from({ length: 30 }, (_, i) => <rect key={i} x={-900 + i * 130} y={-600} width={4} height={1400} fill="#000" opacity={0.06} />)}
          <PFloor id="par-fl" y={640} x0={-900} x1={3000} depth={600} color={C.floor} dark={C.floorDark} kind="boards" />
          {/* skylit studio: high windows, framed small works, shelves of paint, easels */}
          {[-700, -250, 820, 1900, 2400].map((x, i) => (
            <g key={i}>
              <rect x={x} y={-70} width={300} height={200} rx={6} fill={C.woodDark} />
              <rect x={x + 12} y={-58} width={276} height={176} fill={C.skyDayBottom} />
              <rect x={x + 148} y={-58} width={6} height={176} fill={C.woodDark} />
              <rect x={x + 12} y={26} width={276} height={6} fill={C.woodDark} />
            </g>
          ))}
          <Frame x={970} y={400} w={200} h={150}><rect x={-80} y={-55} width={160} height={110} fill={C.teal} /><circle cx={30} cy={-10} r={30} fill={C.mustard} /></Frame>
          <Frame x={80} y={230} w={140} h={180}><rect x={-55} y={-75} width={110} height={150} fill={C.duskTop} /><path d="M-55,40 L-10,-10 L20,20 L55,-20 L55,75 L-55,75 Z" fill={C.hillShade} /></Frame>
          <Frame x={970} y={190} w={220} h={160}><rect x={-95} y={-65} width={190} height={130} fill={C.sage} /><circle cx={-30} cy={0} r={40} fill={C.royalRed} opacity={0.8} /></Frame>
          <Shelf x={1840} y={420} w={340} color={C.woodDark}>
            {Array.from({ length: 6 }, (_, i) => (
              <g key={i} transform={`translate(${-150 + i * 60},0)`}>
                <rect x={-22} y={-56} width={44} height={56} rx={5} fill={C.steel} />
                <rect x={-22} y={-56} width={44} height={14} fill={[C.royalRed, C.mustard, C.teal, C.gpuGreen, C.plum, C.navyCloth][i]} />
              </g>
            ))}
          </Shelf>
          {[[-120, 1], [2050, -1]].map(([x, d], i) => (
            <g key={`e${i}`} transform={`translate(${x},640) scale(${d},1)`}>
              <path d="M-80,0 L-20,-420 M80,0 L20,-420 M0,-420 L0,0" stroke={C.wood} strokeWidth={12} strokeLinecap="round" />
              <rect x={-100} y={-360} width={200} height={160} fill={C.paper} />
              <path d="M-80,-240 Q-30,-320 20,-260 T90,-300" stroke={[C.teal, C.royalRed][i]} strokeWidth={10} fill="none" strokeLinecap="round" />
              <rect x={-110} y={-200} width={220} height={12} fill={C.woodDark} />
            </g>
          ))}
          <Beam id="par-b1" x={520} y={-200} w0={60} w1={600} h={900} color={C.windowGlow} o={0.2} />
          <Beam id="par-b2" x={1420} y={-200} w0={60} w1={600} h={900} color={C.windowGlow} o={0.2} />
        </Layer>
        <Layer depth={0.9} name="murals">
          {/* left: one giant painter (a normal processor), tile after tile */}
          <Mural x={520} done={(i) => (i < cpuDone ? 1 : 0)} />
          {/* right: thousands of tiny painters, all at once */}
          <Mural x={1420} done={(i) => clamp(gpuT * 3 - rand(i, 9) * 2)} />
          {/* thousands of tiny painters swarm the right mural, then step away */}
          {painters.map((i) => {
            const c = i % 12;
            const r = Math.floor(i / 12);
            const x = 1420 - (cols * cell) / 2 + 20 + c * 38 + rand(i, 2) * 8;
            const y = MY + 30 + r * 64 + rand(i, 3) * 10;
            const jit = 3 * Math.sin(f / 4 + i);
            const o = clamp((f - gpuStart + 30) / 20) * (1 - clamp((f - gpuStart - 110 - rand(i, 4) * 30) / 30));
            return o > 0 ? (
              <g key={i} transform={`translate(${x},${y + jit})`} opacity={o}>
                <circle r={8} fill={[C.skinGold[1], C.skinPeach[1], C.skinTan[1], C.skinDeep[1]][i % 4]} />
                <rect x={-6} y={7} width={12} height={14} rx={5} fill={[C.teal, C.mustard, C.royalRed, C.navyCloth][i % 4]} />
                <rect x={6} y={-16 + 6 * Math.sin(f / 3 + i)} width={3} height={16} fill={C.wood} />
              </g>
            ) : null;
          })}
          <Glow id="par-gg" x={1420} y={300} r={420} color={C.gpuGreen} opacity={0.3 * clamp((f - finale) / 30)} />
        </Layer>
        <Layer depth={1} name="painters">
          {[0, 1, 2].map((i) => (
            <g key={`pot${i}`} transform={`translate(${60 + i * 70},${GY - 30 + (i % 2) * 14})`}>
              <ellipse cx={0} cy={0} rx={34} ry={8} fill="#000" opacity={0.2} />
              <rect x={-26} y={-50} width={52} height={50} rx={6} fill={C.steel} />
              <ellipse cx={0} cy={-50} rx={26} ry={8} fill={[C.duskTop, C.hill, C.mustard][i]} />
            </g>
          ))}
          <Character design={{ ...EX.engineer3, id: "bigpainter" }} f={f} x={260} y={GY - 40} scale={1.35}
            act={{ seed: 492, expr: [[0, "earnest"], [cpuStart + 200, "tired"]], gest: [[0, "point"]], look: [[0, 0.9, -0.5]], turn: [[0, 0.5]] }}
            rightProp={<g><rect x={-5} y={0} width={10} height={90} fill={C.wood} /><rect x={-10} y={-30} width={20} height={34} rx={6} fill={C.royalRed} /></g>} />
          {/* rivals holding up game boxes */}
          {[EX.trader1, EX.trader2].map((d, i) => (
            <Pop key={i} f={f} at={rivals + i * 10} x={1500 + i * 220} y={GY + 20} cfg={SPR.snap} out={T.s(104) + 60}>
              <Character design={d} f={f} x={0} y={0} scale={1.1} facing={-1}
                act={{ seed: 495 + i, expr: [[0, "proud"]], gest: [[0, "hold"]], look: [[0, -0.5, 0]], turn: [[0, -0.3]] }}
                rightProp={<g><rect x={-40} y={-60} width={80} height={60} rx={8} fill={[C.royalRed, C.teal][i]} /><rect x={-26} y={-46} width={52} height={30} rx={4} fill={C.nightTop} /></g>} />
            </Pop>
          ))}
          {/* Jensen looks deeper: through a magnifier at the grid of tiny workers */}
          <Pop f={f} at={deeper - 30} x={760} y={GY + 20} cfg={SPR.snap}>
            <Character design={JENSEN_90S} act={jen} f={f} x={0} y={0} scale={TS} />
          </Pop>
          <Pop f={f} at={deeper + 10} x={1000} y={GY - 430} cfg={SPR.bouncy} out={T.s(105) + 20}>
            <g>
              <circle r={90} fill={C.skyDayBottom} opacity={0.3} />
              <circle r={90} fill="none" stroke={C.brassDark} strokeWidth={14} />
              <rect x={60} y={60} width={24} height={110} rx={10} fill={C.woodDark} transform="rotate(-45,60,60)" />
              <g>{Array.from({ length: 9 }, (_, i) => <rect key={i} x={-48 + (i % 3) * 34} y={-48 + Math.floor(i / 3) * 34} width={26} height={26} rx={4} fill={C.gpuGreen} opacity={0.4 + 0.5 * (0.5 + 0.5 * Math.sin(f / 8 + i))} />)}</g>
            </g>
          </Pop>
          {/* the video game fades as the real opportunity appears */}
          <Pop f={f} at={T.find(105, "game") - 10} x={1220} y={GY - 120} cfg={SPR.bouncy} out={T.e(105) - 10}>
            <g opacity={1 - clamp((f - T.find(105, "never")) / 40) * 0.7}>
              <rect x={-60} y={-30} width={120} height={60} rx={30} fill={C.teeBlack} />
              <circle cx={30} cy={0} r={9} fill={C.royalRed} />
              <rect x={-40} y={-5} width={28} height={10} fill={C.shirtWhite} />
              <rect x={-31} y={-14} width={10} height={28} fill={C.shirtWhite} />
            </g>
          </Pop>
        </Layer>
        <Layer depth={1.35} name="fg">
          <g transform="translate(-200,1150)">
            <rect x={-200} y={-120} width={400} height={120} rx={10} fill={C.woodDark} />
            {[0, 1, 2, 3].map((i) => <ellipse key={i} cx={-140 + i * 90} cy={-130} rx={36} ry={14} fill={[C.royalRed, C.mustard, C.teal, C.sage][i]} />)}
          </g>
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

export const CH4: JShot[] = [
  { id: "naming", first: 66, trans: () => ({ type: "whip", dur: 28, dir: 1 }), render: (f, T) => <Naming f={f} T={T} /> },
  { id: "tattoo", first: 73, trans: () => ({ type: "bloom", dur: 40, x: 960, y: 400, color: C.gpuGreen }), render: (f, T) => <Tattoo f={f} T={T} /> },
  { id: "nv1", first: 75, trans: () => ({ type: "whip", dur: 28, dir: -1 }), render: (f, T) => <NV1 f={f} T={T} /> },
  { id: "tokyo96b", first: 83, trans: () => ({ type: "iris", dur: 40, x: 960, y: 520 }), render: (f, T) => <Tokyo96b f={f} T={T} /> },
  { id: "riva", first: 93, trans: () => ({ type: "whip", dur: 28, dir: 1 }), render: (f, T) => <Riva f={f} T={T} /> },
  { id: "ipo", first: 97, trans: () => ({ type: "whip", dur: 28, dir: -1 }), render: (f, T) => <IPO f={f} T={T} /> },
  { id: "parallel", first: 100, trans: () => ({ type: "bloom", dur: 40, x: 960, y: 420, color: C.gpuGreen }), render: (f, T) => <Parallel f={f} T={T} /> },
];
