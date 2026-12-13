// Chapter 6: AlexNet, the pivot to AI, DGX-1, Mellanox, the Arm fight, the boom, and the DeepSeek drop.
// Sentences 131-151.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Camera, Layer } from "../../components/camera/Camera";
import { Character } from "../../components/character/Character";
import { Act, CharacterDesign } from "../../components/character/types";
import { Pop } from "../../components/info";
import { Coin, CoinStack } from "../../components/props/biz";
import { Books } from "../../components/props/props";
import { Frame, PendantLamp, Plant, Rain, Shelf, Sky, SkyMix, Skyline, flashAt } from "../../sets/kit";
import { C, SPR } from "../../style/tokens";
import { E, clamp, mixHex, rand, shade, tween } from "../../lib/anim";
import { JShot, walker } from "./shot";
import { T, at, moves } from "./tl";
import { CrossOut, Overlay, Tag, headAt } from "../buffett/sets";
import { ALEX_K, ELLISON, EX, HINTON, ILYA, JENSEN, LISA_SU, MUSK } from "./cast";
import {
  Beam, BigWindow, Chip, Crowd, Curtain, Dust, GPUCard, Glow, GoldBox, Haze, LightPool, Monitor, PCeiling, PFloor, Papers, Rack,
  ScreenArt, Snow, Steam, Table3D, Teacup,
} from "./world";
import { seatY } from "./ch1";

const TS = 1.25;

/** A tiny photo tile (one of the training images): a simple icon on a coloured card. */
const PhotoTile: React.FC<{ i: number; s?: number }> = ({ i, s = 1 }) => {
  const k = i % 5;
  const bg = [C.skyDayBottom, C.sage, C.mustard, C.wallRose, C.teal][k];
  return (
    <g transform={`scale(${s})`}>
      <rect x={-30} y={-24} width={60} height={48} rx={4} fill={C.shirtWhite} />
      <rect x={-26} y={-20} width={52} height={40} fill={bg} />
      {k === 0 && <g><circle cx={0} cy={4} r={11} fill={C.hairBrown} /><path d="M-10,-4 L-8,-14 L-2,-6 M10,-4 L8,-14 L2,-6" fill={C.hairBrown} /></g>}
      {k === 1 && <g><rect x={-16} y={0} width={32} height={10} rx={4} fill={C.royalRed} /><rect x={-9} y={-7} width={18} height={9} rx={3} fill={C.royalRed} /><circle cx={-9} cy={12} r={4} fill={C.ink} /><circle cx={9} cy={12} r={4} fill={C.ink} /></g>}
      {k === 2 && <g><path d="M-14,14 L0,-14 L14,14 Z" fill={C.pine} /><rect x={-2} y={10} width={4} height={8} fill={C.woodDark} /></g>}
      {k === 3 && <g><ellipse cx={0} cy={6} rx={14} ry={9} fill={C.shirtWhite} /><circle cx={12} cy={-2} r={6} fill={C.shirtWhite} /><path d="M14,-2 L20,0" stroke={C.mustard} strokeWidth={3} /></g>}
      {k === 4 && <g><circle cx={0} cy={0} r={12} fill={C.mustard} /><path d="M-3,-12 Q0,-18 4,-14" stroke={C.pine} strokeWidth={3} fill="none" /></g>}
    </g>
  );
};

/** A layered neural-net diagram (nodes and links), lit by a moving pulse. */
const NeuralNet: React.FC<{ f: number; s?: number; on?: number; color?: string }> = ({ f, s = 1, on = 1, color = C.gpuGreen }) => {
  const layers = [4, 6, 6, 5, 3];
  const pos = (l: number, n: number) => [-260 + l * 130, (n - (layers[l] - 1) / 2) * 56] as const;
  const pulse = (f / 40) % 1;
  return (
    <g transform={`scale(${s})`}>
      {layers.slice(0, -1).map((cnt, l) =>
        Array.from({ length: cnt }, (_, a) =>
          Array.from({ length: layers[l + 1] }, (_, b) => {
            const [x1, y1] = pos(l, a);
            const [x2, y2] = pos(l + 1, b);
            const hot = Math.abs(pulse * 4 - l - 0.5) < 0.5;
            return <path key={`${l}-${a}-${b}`} d={`M${x1},${y1} L${x2},${y2}`} stroke={hot ? color : C.steel} strokeWidth={hot ? 2.5 : 1.5} opacity={(hot ? 0.8 : 0.3) * on} />;
          }),
        ),
      )}
      {layers.map((cnt, l) =>
        Array.from({ length: cnt }, (_, n) => {
          const [x, y] = pos(l, n);
          const hot = Math.abs(pulse * 4 - l) < 0.45;
          return <circle key={`${l}n${n}`} cx={x} cy={y} r={14} fill={hot ? color : C.steelBlue} opacity={on} />;
        }),
      )}
    </g>
  );
};

// ───────────────────────────────────────── S30 toronto (131-136)
const toK = (T: T) =>
  moves([
    at(0, 960, 470, 1.0),
    at(T.s(132) - 6, 960, 500, 1.2, 60),
    at(T.s(133) - 6, 960, 520, 1.05, 40),
    at(T.find(133, "trained") + 40, 1120, 430, 1.15, 70),
    at(T.s(134) - 6, 1400, 420, 1.3, 40),
    at(T.s(135) - 6, 420, 680, 1.6, 50),
    at(T.s(136) - 6, 960, 440, 1.05, 60),
  ]);

const Toronto: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = toK(T);
  const GY = 900;
  const spark = T.find(132, "ignited");
  const train = T.find(133, "trained");
  const noServers = T.s(134);
  const cards = T.find(135, "two");
  const win = T.find(136, "crushed");
  const quiet = 1 - clamp((f - spark + 30) / 40);
  // day/night cycling in the window during the 5-6 days of training
  const days = clamp((f - train) / 360) * 6;
  const night = f > train && f < noServers + 60 ? 0.5 - 0.5 * Math.cos(days * Math.PI * 2) : 0.55 * quiet;
  const alexY = seatY(GY - 150, TS);
  const alex: Act = {
    seed: 701,
    expr: [[0, "tired"], [spark, "curious"], [train, "earnest"], [cards, "proud"], [win, "joy"]],
    gest: [[0, "type"], [win, "cheer"]],
    look: [[0, 0.4, 0.5], [spark, 0.6, -0.2], [train + 30, 0.4, 0.5], [win, -0.3, -0.4]],
    turn: [[0, 0.4]],
    hop: [win + 4],
  };
  const ilya: Act = {
    seed: 702,
    expr: [[0, "neutral"], [spark, "curious"], [train, "scheming"], [cards, "earnest"], [win, "proud"]],
    gest: [[0, "fold"], [spark, "think"], [train + 60, "point"], [noServers, "fold"], [win, "fist"]],
    look: [[0, -0.6, 0.4], [spark, -0.3, -0.5], [train + 60, -0.8, 0.2], [win, 0, -0.3]],
    turn: [[0, -0.3]],
    lean: [[0, 6], [win, 0]],
  };
  // Hinton famously works standing up
  const hinton: Act = {
    seed: 703,
    expr: [[0, "neutral"], [spark, "happy"], [train, "curious"], [win, "joy"]],
    gest: [[0, "hips"], [spark + 20, "explain"], [train, "clasp"], [noServers, "shrug"], [win, "cheer"]],
    look: [[0, -0.7, 0], [win, -0.2, -0.4]],
    turn: [[0, -0.4]],
    talk: [[spark + 20, T.e(132) - 10]],
    hop: [win + 10],
  };
  const flow = f > train + 50 && f < noServers + 30;
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="tor" dof={[[0, 1.2]]}>
        <Layer depth={0.3} name="winter">
          <SkyMix id="to-sky" from="day" to="night" t={f > train && f < noServers + 60 ? night : clamp((night - 0.3) / 0.4)} f={f} x0={-900} x1={3000} sun={[1700, 160]} clouds={4} />
          <rect x={-900} y={-600} width={3900} height={1400} fill={C.nightTop} opacity={night * 0.75} />
          <Skyline y={640} seed={81} color={mixHex(C.slateBlue, C.skyDayBottom, 0.4 * (1 - night))} f={f} x0={-900} x1={3000} hmin={80} hmax={360} />
          <g opacity={night}><Skyline y={640} seed={81} color={mixHex(C.slateBlue, C.skyDayBottom, 0.4 * (1 - night))} f={f} x0={-900} x1={3000} hmin={80} hmax={360} lit /></g>
          <rect x={-900} y={640} width={3900} height={300} fill={C.shirtWhiteShade} />
          <Snow f={f} n={90} x0={-900} x1={3000} y0={-300} y1={900} o={0.7} />
        </Layer>
        <Layer depth={0.85} name="lab">
          <path fillRule="evenodd" d="M-900,-500 L3000,-500 L3000,720 L-900,720 Z M300,60 L1650,60 L1650,500 L300,500 Z" fill={mixHex(C.brick, C.wallCream, 0.55)} />
          {Array.from({ length: 40 }, (_, i) => <rect key={i} x={-900 + (i % 10) * 400 + (Math.floor(i / 10) % 2) * 200} y={-480 + Math.floor(i / 10) * 300} width={390} height={4} fill={C.brick} opacity={0.15} />)}
          <BigWindow id="to-w" x={300} y={60} w={1350} h={440} cols={5} rows={2} frame={C.shirtWhite} />
          {/* radiators, cluttered shelves, a chalkboard of equations drawn as shapes */}
          <Shelf x={-460} y={160} w={460} color={C.woodDark}><Books x={-210} y={0} n={10} s={0.95} seed={8} /></Shelf>
          <Shelf x={-460} y={360} w={460} color={C.woodDark}><Books x={-210} y={0} n={7} s={0.95} seed={9} /><g transform="translate(120,0)"><Papers s={0.6} /></g></Shelf>
          <g transform="translate(2280,120)">
            <rect x={-360} y={-40} width={720} height={400} rx={8} fill={C.woodDark} />
            <rect x={-340} y={-20} width={680} height={360} fill={C.chalk} />
            <g transform="translate(0,160) scale(0.9)"><NeuralNet f={f} on={0.8} color={C.chalkLine} /></g>
          </g>
          {[400, 1100].map((x) => (
            <g key={x} transform={`translate(${x},700)`}>
              <rect x={0} y={-120} width={300} height={120} rx={8} fill={C.steel} />
              {Array.from({ length: 12 }, (_, i) => <rect key={i} x={12 + i * 24} y={-110} width={12} height={100} rx={5} fill={shade(C.steel, -0.15)} />)}
            </g>
          ))}
          <PFloor id="to-fl" y={720} x0={-900} x1={3000} depth={600} color={C.stone} dark={C.stoneDark} kind="tiles" cols={22} rows={6} />
          <PCeiling id="to-c" y={-30} color={C.shirtWhiteShade} f={f} x0={-900} x1={3000} h={300} rows={2} cols={8} />
          {/* dust drifting in the quiet years */}
          <g opacity={quiet}><Dust f={f} x0={-200} x1={2200} y0={-100} y1={700} n={30} o={0.5} /></g>
        </Layer>
        <Layer depth={1} name="team">
          {/* the training: images pour into the network on the monitor */}
          <Monitor x={900} y={GY - 120} w={420} h={250} id="to-mon" screen={C.nightTop}>
            <g transform="translate(20,0) scale(0.66)"><NeuralNet f={f} on={clamp((f - train + 10) / 20)} /></g>
            <g opacity={1 - clamp((f - train + 10) / 20)}><ScreenArt kind="code" f={f} w={390} h={220} /></g>
            {/* accuracy bar at the bottom: a tall green bar (no numbers) */}
            {f > win - 20 && (
              <g transform="translate(-190,100)">
                {[0.35, 0.4, 0.42, 1].map((h, i) => (
                  <rect key={i} x={i * 40} y={-120 * h * clamp((f - win + 20 - i * 6) / 30)} width={30} height={120 * h * clamp((f - win + 20 - i * 6) / 30)} fill={i === 3 ? C.gpuGreen : C.steel} />
                ))}
              </g>
            )}
          </Monitor>
          {flow && Array.from({ length: 26 }, (_, i) => {
            const t = (((f - train) / 70 + i / 26) % 1 + 1) % 1;
            const x = 1700 - t * 800;
            const y = GY - 640 + Math.sin(t * Math.PI * 2 + i) * 60 + (i % 3) * 40;
            return <g key={i} transform={`translate(${x},${y}) rotate(${(1 - t) * 20})`} opacity={Math.sin(t * Math.PI)}><PhotoTile i={i} s={0.9} /></g>;
          })}
          <Character design={ALEX_K} act={alex} f={f} x={520} y={alexY} scale={TS} legs={false} />
          <Character design={ILYA} act={ilya} f={f} x={1330} y={GY + 20} scale={TS} facing={-1} />
          <Character design={HINTON} act={hinton} f={f} x={1680} y={GY + 20} scale={TS} facing={-1} />
          <Table3D x={760} y={GY - 40} w={1100} d={110} h={200} color={C.woodDeep} top={C.woodDark}>
            <g transform="translate(-380,-40)"><Teacup s={0.9} /><Steam x={0} y={-30} f={f} s={0.5} /></g>
            <g transform="translate(-200,-40)"><Papers s={0.7} rot={-5} /></g>
          </Table3D>
          {/* the spark of September 2012 */}
          <Pop f={f} at={spark - 10} x={900} y={GY - 560} cfg={SPR.bouncy} out={T.s(133) - 6}>
            <g>
              <Glow id="to-sp" x={0} y={0} r={240} color={C.fire} opacity={0.6} />
              {Array.from({ length: 10 }, (_, i) => <path key={i} d="M0,0 L0,-90" stroke={C.mustard} strokeWidth={6} strokeLinecap="round" transform={`rotate(${i * 36 + f})`} />)}
              <circle r={26} fill={C.shirtWhite} />
            </g>
          </Pop>
          {/* no room of giant servers */}
          <Pop f={f} at={noServers - 6} x={1560} y={GY - 560} cfg={SPR.bouncy} out={cards}>
            <g>
              <circle r={150} fill={C.shirtWhite} />
              {[0, 1, 2].map((i) => <g key={i} transform={`translate(${-80 + i * 80},90) scale(0.42)`}><Rack x={0} y={0} f={f} seed={i} h={400} /></g>)}
              <CrossOut f={f} at={noServers + 20} s={1} />
            </g>
          </Pop>
          {/* just two gaming cards in a desktop tower under the desk */}
          <g transform={`translate(250,${GY + 30})`}>
            <rect x={-90} y={-300} width={180} height={300} rx={12} fill={C.teeBlack} />
            <rect x={-74} y={-284} width={148} height={268} rx={6} fill={C.teeBlackShade} />
            {[0, 1].map((i) => (
              <g key={i} transform={`translate(0,${-200 + i * 90}) scale(0.4)`}>
                <GPUCard s={1} spin={f * 8} glow={0.4 + 0.6 * clamp((f - cards) / 20)} />
              </g>
            ))}
            <Glow id="to-tw" x={0} y={-150} r={180} color={C.gpuGreen} opacity={0.4 * clamp((f - cards) / 20)} />
          </g>
          {/* the win: a trophy rising */}
          <Pop f={f} at={win + 20} x={1180} y={GY - 600} cfg={SPR.bouncy}>
            <g>
              <Glow id="to-tr" x={0} y={-20} r={200} color={C.mustard} opacity={0.45} />
              <path d="M-60,-90 L60,-90 Q60,10 0,20 Q-60,10 -60,-90 Z" fill={C.brass} />
              <path d="M-60,-70 Q-100,-60 -70,-20 M60,-70 Q100,-60 70,-20" stroke={C.brass} strokeWidth={12} fill="none" />
              <rect x={-12} y={20} width={24} height={40} fill={C.brassDark} />
              <rect x={-50} y={60} width={100} height={22} rx={6} fill={C.brassDark} />
              <path d="M-30,-70 Q-10,-80 -20,-30" stroke={C.brassLight} strokeWidth={8} fill="none" opacity={0.7} />
            </g>
          </Pop>
        </Layer>
        <Layer depth={1.4} name="fg">
          <Plant x={-150} y={1220} s={2.3} f={f} />
          <rect x={1980} y={760} width={300} height={500} rx={12} fill={C.steelDark} />
          <rect x={2000} y={780} width={260} height={30} fill={C.steel} />
        </Layer>
      </Camera>
      <Overlay>
        <Tag f={f} at={T.find(133, "Alex")} hold={T.find(133, "trained") - T.find(133, "Alex") + 50} text="Alex Krizhevsky" k={k} {...headAt(520, alexY, TS)} dx={-40} dy={-230} r={90} size={56} drop={150} lock />
        <Tag f={f} at={T.find(133, "Ilya")} hold={T.find(133, "trained") - T.find(133, "Ilya") + 50} text="Ilya Sutskever" k={k} {...headAt(1330, GY + 20, TS)} dx={-170} dy={-210} r={90} size={56} drop={215} />
        <Tag f={f} at={T.find(133, "Geoffrey")} hold={T.find(133, "trained") - T.find(133, "Geoffrey") + 50} text="Geoffrey Hinton" k={k} {...headAt(1680, GY + 20, TS)} dx={-20} dy={-330} r={90} size={56} drop={110} lock />
      </Overlay>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S31 dgx (137-138): the pivot at HQ, then the delivery in San Francisco
const dgK = (T: T) =>
  moves([
    at(0, 960, 470, 1.0),
    at(T.find(137, "pivoted") - 10, 960, 420, 1.2, 60),
    at(T.s(138) - 10, 4200, 520, 1.15, 28),
    at(T.find(138, "first") - 10, 4250, 540, 1.45, 60),
    at(T.find(138, "nonprofit") - 10, 4250, 480, 1.15, 60),
  ]);

const Dgx: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = dgK(T);
  const GY = 900;
  const pivot = T.find(137, "pivoted");
  const deliver = T.s(138);
  const sign = T.find(138, "nonprofit");
  const wave = (x: number) => clamp((f - pivot - (x + 600) / 30) / 20);
  const jw = walker(f, deliver + 10, deliver + 120, 3500, 3980, TS);
  const jen: Act = {
    seed: 721,
    expr: [[0, "earnest"], [pivot - 20, "scheming"], [pivot + 30, "proud"], [deliver, "happy"], [sign, "joy"]],
    gest: [[0, "rest"], [pivot - 10, "point"], [pivot + 80, "explainHi"], [deliver, "carry"], [deliver + 120, "rest"], [sign - 10, "present"]],
    look: [[0, 0.3, -0.3], [pivot, 0.8, -0.4], [deliver, 0.6, 0], [sign, 0.5, 0.2]],
    turn: [[0, 0.3]],
    talk: [[T.s(137) + 10, pivot - 10]],
    gesticulate: [[pivot + 80, T.e(137)]],
  };
  const staff = [EX.engineer1, EX.engineer2, EX.student1, EX.engineer4, EX.student3];
  const team: CharacterDesign[] = [EX.student2, EX.engineer3, EX.student1];
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="dgx" dof={[[0, 1.2]]}>
        <Layer depth={0.3} name="out">
          <Sky id="dg-sky" mode="day" f={f} x0={-900} x1={5600} sun={[4600, 140]} clouds={6} />
          <Skyline y={560} seed={91} color={mixHex(C.slateBlue, C.skyDayBottom, 0.45)} f={f} x0={-900} x1={2600} hmin={60} hmax={240} />
          {/* San Francisco: hills of painted houses */}
          <path d="M2600,700 Q3400,330 4200,470 Q5000,380 5800,600 L5800,900 L2600,900 Z" fill={mixHex(C.hill, C.skyDayBottom, 0.35)} />
          {Array.from({ length: 34 }, (_, i) => {
            const x = 2700 + i * 90;
            const y = 520 + 80 * Math.sin(i / 4) + (i % 3) * 20;
            return <g key={i}><rect x={x} y={y} width={70} height={60} fill={[C.wallRose, C.mustard, C.skyDayBottom, C.sage, C.shirtWhite][i % 5]} /><path d={`M${x - 4},${y} L${x + 35},${y - 26} L${x + 74},${y} Z`} fill={C.brick} /></g>;
          })}
          <Haze id="dg-h" y0={300} y1={700} color={C.skyDayBottom} o={0.3} />
        </Layer>
        <Layer depth={0.85} name="rooms">
          {/* HQ: a vast floor of screens */}
          <path fillRule="evenodd" d="M-900,-500 L2600,-500 L2600,720 L-900,720 Z M-700,40 L2400,40 L2400,300 L-700,300 Z" fill={C.wallCream} />
          <BigWindow id="dg-w" x={-700} y={40} w={3100} h={260} cols={12} rows={1} frame={C.steelDark} />
          {Array.from({ length: 12 }, (_, i) => {
            const x = -760 + i * 280;
            const w = wave(x);
            return (
              <g key={i} transform={`translate(${x},640)`}>
                <rect x={0} y={-250} width={240} height={150} rx={8} fill={C.teeBlack} />
                <rect x={10} y={-240} width={220} height={130} fill={C.nightTop} />
                <g transform="translate(120,-175)">
                  <g opacity={1 - w}><ScreenArt kind="mesh" f={f + i * 13} w={200} h={120} /></g>
                  <g opacity={w} transform="scale(0.3)"><NeuralNet f={f + i * 10} /></g>
                </g>
                <rect x={110} y={-100} width={20} height={100} fill={C.steelDark} />
              </g>
            );
          })}
          <PFloor id="dg-fl" y={720} x0={-900} x1={2600} depth={600} color={C.floor} dark={C.floorDark} kind="boards" />
          {/* the small nonprofit office: a converted loft */}
          <path fillRule="evenodd" d="M2600,-500 L5800,-500 L5800,720 L2600,720 Z M3300,20 L5200,20 L5200,500 L3300,500 Z" fill={C.brick} />
          {Array.from({ length: 21 }, (_, r) => {
            const y = -500 + r * 60;
            if (y > 0 && y < 520) return <g key={r}><rect x={2600} y={y} width={700} height={4} fill={shade(C.brick, -0.25)} /><rect x={5200} y={y} width={600} height={4} fill={shade(C.brick, -0.25)} /></g>;
            return <rect key={r} x={2600} y={y} width={3200} height={4} fill={shade(C.brick, -0.25)} />;
          })}
          <rect x={2590} y={-500} width={24} height={1220} fill={C.teeBlackShade} />
          <BigWindow id="dg-sf" x={3300} y={20} w={1900} h={480} cols={6} rows={2} frame={C.teeBlack} />
          {[0, 1, 2, 3].map((i) => <PendantLamp key={i} id={`dg-pl${i}`} x={3200 + i * 560} y={-300} f={f} color={C.mustard} len={260} />)}
          <Frame x={2900} y={260} w={180} h={220}><rect x={-75} y={-95} width={150} height={190} fill={C.teal} /><circle cx={0} cy={-10} r={40} fill={C.mustard} /></Frame>
          <PFloor id="dg-fl2" y={720} x0={2600} x1={5800} vx={4200} depth={600} color={C.woodLight} dark={C.wood} kind="boards" />
        </Layer>
        <Layer depth={1} name="action">
          {/* HQ staff turn to watch as their screens flip to neural nets */}
          {staff.map((d, i) => (
            <Character key={i} design={d} f={f} x={-300 + i * 230 + (i > 2 ? 1100 : 0)} y={GY + 10} scale={1.1} facing={i > 2 ? -1 : 1}
              act={{ seed: 730 + i, expr: [[0, "neutral"], [pivot + 20, "shocked"], [pivot + 80, "joy"]], gest: [[0, "fold"], [pivot + 90, "cheer"]], look: [[0, i > 2 ? -0.7 : 0.7, -0.2]], turn: [[0, i > 2 ? -0.4 : 0.4]], hop: [pivot + 90 + i * 6] }} />
          ))}
          <Character design={JENSEN} act={jen} f={f} x={f < deliver ? 960 : jw.x} y={GY + 20} scale={TS} walk={f >= deliver ? jw.walk : undefined}
            rightProp={f >= deliver - 10 && f < deliver + 130 ? <g transform="translate(0,40)"><GoldBox s={0.45} glow={0.4} /></g> : undefined} />
          {/* the delivered machine on its cart, with his signed note */}
          {f >= deliver + 120 && (
            <g transform={`translate(4280,${GY + 20})`}>
              <rect x={-150} y={-30} width={300} height={30} rx={6} fill={C.steelDark} />
              <circle cx={-110} cy={6} r={14} fill={C.teeBlack} />
              <circle cx={110} cy={6} r={14} fill={C.teeBlack} />
              <g transform="translate(0,-30)"><GoldBox s={1} glow={0.5 + 0.3 * Math.sin(f / 15)} /></g>
              <Pop f={f} at={sign + 10} x={60} y={-150} cfg={SPR.bouncy}>
                <g transform="rotate(-6)">
                  <rect x={-60} y={-40} width={120} height={80} fill={C.paper} />
                  <path d="M-44,-14 Q-20,-30 0,-12 T40,-14 M-44,10 Q-10,0 30,12" stroke={C.ink} strokeWidth={4} fill="none" />
                </g>
              </Pop>
            </g>
          )}
          {team.map((d, i) => (
            <Character key={i} design={d} f={f} x={4600 + i * 220} y={GY + 20} scale={TS} facing={-1}
              act={{ seed: 740 + i, expr: [[0, "curious"], [deliver + 120, "shocked"], [deliver + 180, "joy"]], gest: [[0, i === 1 ? "type" : "rest"], [deliver + 130, "cheer"], [sign + 40, "clasp"]], look: [[0, -0.8, 0]], turn: [[0, -0.5]], hop: [deliver + 132 + i * 8] }} />
          ))}
        </Layer>
        <Layer depth={1.35} name="fg">
          <Plant x={-200} y={1200} s={2.2} f={f} />
          <Plant x={2400} y={1220} s={2.4} f={f} />
          <g transform="translate(5300,1250)"><rect x={-300} y={-260} width={600} height={260} rx={30} fill={C.sage} /><rect x={-300} y={-300} width={600} height={80} rx={30} fill={shade(C.sage, 0.1)} /></g>
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S32 datacenter (139)
const dcK = (T: T) =>
  moves([
    at(0, 960, 520, 1.25),
    at(T.find(139, "Mellanox") - 10, 960, 480, 1.05, 80),
    at(T.find(139, "thousands") - 10, 960, 420, 0.85, 120),
    at(T.find(139, "giant") - 20, 960, 400, 1.0, 90),
  ]);

const DataCenter: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = dcK(T);
  const GY = 900;
  const wire = T.find(139, "wire");
  const one = T.find(139, "giant");
  const link = clamp((f - wire) / 120);
  const unify = clamp((f - one + 20) / 60);
  const jen: Act = {
    seed: 751,
    expr: [[0, "proud"], [wire, "scheming"], [one, "joy"]],
    gest: [[0, "hips"], [wire - 10, "explainHi"], [one, "present"]],
    look: [[0, 0.4, -0.3], [wire, 0, -0.6], [one, 0.2, -0.5]],
    turn: [[0, 0.2]],
  };
  // rows of racks in perspective (back rows smaller)
  const rows = [0, 1, 2, 3];
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="dc" dof={[[0, 1.1]]}>
        <Layer depth={0.5} name="hall">
          <rect x={-1200} y={-800} width={4400} height={1800} fill={C.nightTop} />
          <PCeiling id="dc-c" y={-60} color={C.teeBlackShade} lamp={C.screenGlow} f={f} x0={-1200} x1={3200} h={500} rows={3} cols={10} />
          {rows.map((r) => {
            const s = 0.45 + r * 0.17;
            const y = 520 + r * 70;
            const n = Math.ceil(4000 / (220 * s));
            return (
              <g key={r}>
                {Array.from({ length: n }, (_, i) => <Rack key={i} x={-1100 + i * 220 * s} y={y} f={f + r * 40} s={s} seed={r * 50 + i} h={560} light={unify > 0 ? mixHex(C.gpuGreen, C.screenGlow, 0.5 * Math.sin(f / 20 + i)) : C.gpuGreen} />)}
                {/* overhead cable trays with light pulses */}
                <rect x={-1100} y={y - 560 * s - 30} width={4400} height={10} fill={C.steelDark} />
                {Array.from({ length: 16 }, (_, i) => {
                  const x = ((i * 280 + (f - wire) * (6 + r)) % 4400) - 1100;
                  return <rect key={i} x={x} y={y - 560 * s - 32} width={60} height={14} rx={7} fill={C.gpuGreen} opacity={link} />;
                })}
                <rect x={-1100} y={y} width={4400} height={14} fill={C.teeBlackShade} />
              </g>
            );
          })}
          {/* the whole room pulses as one machine */}
          <Glow id="dc-one" x={960} y={300} r={1400} color={C.gpuGreen} opacity={0.3 * unify * (0.7 + 0.3 * Math.sin(f / 12))} />
          <Haze id="dc-h" y0={200} y1={800} color={C.screenGlow} o={0.15} x0={-1200} x1={3200} />
        </Layer>
        <Layer depth={0.9} name="catwalk">
          <rect x={-1200} y={GY - 120} width={4400} height={30} fill={C.steel} />
          <PFloor id="dc-fl" y={GY - 90} x0={-1200} x1={3200} depth={400} color={C.steelDark} dark={C.teeBlack} kind="tiles" cols={30} rows={4} />
          {Array.from({ length: 30 }, (_, i) => <rect key={i} x={-1180 + i * 150} y={GY - 260} width={8} height={140} fill={C.steel} />)}
          <rect x={-1200} y={GY - 270} width={4400} height={12} rx={6} fill={C.steel} />
        </Layer>
        <Layer depth={1} name="man">
          <LightPool id="dc-lp" x={960} y={GY} rx={300} ry={50} color={C.gpuGreen} o={0.4} />
          <Character design={JENSEN} act={jen} f={f} x={960} y={GY} scale={1.3} />
          {/* the networking piece: a glowing switch with cables fanning out */}
          <Pop f={f} at={T.find(139, "networking") - 10} x={1360} y={GY - 360} cfg={SPR.bouncy} out={one + 30}>
            <g>
              <rect x={-120} y={-34} width={240} height={68} rx={10} fill={C.teeBlack} />
              {Array.from({ length: 10 }, (_, i) => <rect key={i} x={-104 + i * 21} y={-12} width={14} height={24} rx={3} fill={C.gpuGreen} opacity={0.4 + 0.6 * ((Math.floor(f / 8) + i) % 3 === 0 ? 1 : 0)} />)}
              {Array.from({ length: 8 }, (_, i) => (
                <path key={i} d={`M${-90 + i * 26},34 Q${-90 + i * 26},${120 + i * 6} ${-300 + i * 90},${200 + (i % 2) * 40}`} stroke={[C.teal, C.mustard, C.royalRed, C.gpuGreen][i % 4]} strokeWidth={6} fill="none" strokeDasharray="400" strokeDashoffset={400 * (1 - link)} />
              ))}
            </g>
          </Pop>
        </Layer>
        <Layer depth={1.4} name="fg">
          <Rack x={-260} y={1300} f={f} s={1.5} seed={99} />
          <Rack x={2180} y={1300} f={f} s={1.5} seed={98} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S33 arm (140-144)
const arK = (T: T) =>
  moves([
    at(0, 960, 470, 1.05),
    at(T.s(141) - 6, 760, 520, 1.35, 50),
    at(T.s(142) - 6, 900, 470, 1.05, 50),
    at(T.find(142, "regulators") - 10, 1400, 380, 1.3, 50),
    at(T.s(143) - 6, 860, 540, 1.3, 50),
    at(T.s(143) + 50, 830, 550, 1.45, Math.max(60, T.s(144) - T.s(143) - 66)),
    at(T.s(144) - 6, 3100, 580, 1.45, 30),
    at(T.find(144, "rolled") - 6, 3080, 575, 1.58, Math.max(40, T.find(144, "Google") - T.find(144, "rolled") - 16)),
    at(T.find(144, "Google") - 10, 3420, 560, 1.25, 60),
    at(T.find(144, "Google") + 56, 3400, 565, 1.38, Math.max(60, T.e(144) - T.find(144, "Google") - 40)),
  ]);

const Arm: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = arK(T);
  const GY = 900;
  const storm = clamp((f - T.s(140)) / 40) * (1 - clamp((f - T.s(141)) / 40));
  const deal = T.find(141, "buy");
  const protest = T.s(142);
  const vote = T.find(142, "unanimously");
  const regs = T.find(142, "regulators");
  const walk = T.s(143);
  const charge = T.find(143, "charge");
  const lisa = T.find(144, "Lisa");
  const others = T.find(144, "Google");
  const jw = walker(f, walk + 10, walk + 150, 760, 380, TS);
  const coins = 1 - 0.6 * clamp((f - charge) / 40);
  const jen: Act = {
    seed: 761,
    expr: [[0, "earnest"], [T.s(140), "nervous"], [deal, "proud"], [protest, "curious"], [vote, "shocked"], [regs, "sad"], [walk, "tired"], [lisa - 10, "curious"], [others, "earnest"]],
    gest: [[0, "rest"], [deal - 10, "handshake"], [deal + 70, "present"], [protest, "think"], [vote, "rest"], [regs, "fold"], [walk, "rest"], [lisa, "fold"]],
    look: [[0, 0.3, -0.4], [deal, 0.8, 0], [protest, 0.8, -0.2], [regs, 0.6, -0.5], [walk, -0.6, 0.3], [lisa, 0.8, 0]],
    turn: [[0, 0.4], [walk, -0.3], [lisa - 40, 0.4]],
  };
  // the hearing panel
  const panel: CharacterDesign[] = [EX.official, EX.official2, EX.investor2, EX.investor3, EX.official];
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="arm" dof={[[0, 1.2]]}>
        <Layer depth={0.82} name="chamber">
          <rect x={-900} y={-600} width={5400} height={1330} fill={C.woodDeep} />
          {Array.from({ length: 30 }, (_, i) => (
            <g key={i}>
              <rect x={-880 + i * 180} y={-560} width={160} height={600} rx={6} fill={C.woodDark} />
              <rect x={-866 + i * 180} y={-546} width={132} height={572} rx={4} fill="none" stroke={C.wood} strokeWidth={3} opacity={0.5} />
            </g>
          ))}
          <rect x={-900} y={40} width={5400} height={20} fill={C.brass} />
          {/* tall windows with heavy curtains */}
          {[-300, 2300, 4100].map((x, i) => (
            <g key={i}>
              <rect x={x} y={-420} width={300} height={440} rx={150} fill={mixHex(C.skyDayBottom, C.slateBlue, 0.4 + 0.4 * storm)} />
              <Curtain x={x - 80} y={-440} w={120} h={500} color={C.lacquer} f={f} seed={i} />
              <Curtain x={x + 260} y={-440} w={120} h={500} color={C.lacquer} f={f} seed={i + 5} />
            </g>
          ))}
          <PFloor id="ar-fl" y={720} x0={-900} x1={4500} depth={600} color={C.rugRed} dark={shade(C.rugRed, -0.3)} kind="carpet" cols={34} vx={1600} />
          {/* the raised dais of officials */}
          <g transform="translate(1600,560)">
            <rect x={-560} y={-20} width={1120} height={200} fill={C.woodDark} />
            <rect x={-580} y={-40} width={1160} height={30} rx={8} fill={C.wood} />
          </g>
        </Layer>
        <Layer depth={0.9} name="panel">
          {panel.map((d, i) => (
            <Character key={i} design={d} f={f} x={1180 + i * 210} y={seatY(500, 0.95)} scale={0.95} legs={false} facing={i < 2 ? 1 : -1}
              act={{ seed: 770 + i, expr: [[0, "neutral"], [protest, "angry"], [vote + 20, "proud"]], gest: [[0, "clasp"], [vote + i * 6, "raise"], [vote + 120, "clasp"]], look: [[0, -0.5, 0.3]], turn: [[0, i < 2 ? 0.2 : -0.2]] }} />
          ))}
          <g transform="translate(1600,560)"><rect x={-560} y={-20} width={1120} height={200} fill={C.woodDark} /><rect x={-580} y={-40} width={1160} height={30} rx={8} fill={C.wood} /></g>
          {/* gavel */}
          <g transform={`translate(1990,500) rotate(${f > vote + 40 && f < vote + 80 ? -30 * Math.sin((f - vote - 40) / 40 * Math.PI) : 0})`}>
            <rect x={-6} y={-60} width={12} height={60} fill={C.woodLight} />
            <rect x={-30} y={-80} width={60} height={30} rx={8} fill={C.woodDark} />
          </g>
        </Layer>
        <Layer depth={1} name="floor">
          {/* the deal table: chip blueprint and a mountain of coins */}
          <Table3D x={900} y={GY - 40} w={900} d={110} h={200} color={C.woodDeep} top={C.woodDark}>
            <g transform="translate(-60,-60)">
              <rect x={-130} y={-40} width={260} height={80} fill={C.screenBlue} />
              {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M${-110 + i * 44},-30 L${-110 + i * 44},30`} stroke={C.shirtWhite} strokeWidth={2} opacity={0.5} />)}
              <rect x={-40} y={-24} width={80} height={48} fill="none" stroke={C.shirtWhite} strokeWidth={3} />
            </g>
            <g transform={`translate(260,-50) scale(${coins})`} opacity={coins}>
              <CoinStack n={10} r={30} />
              <g transform="translate(70,0)"><CoinStack n={8} r={30} /></g>
              <g transform="translate(-70,0)"><CoinStack n={7} r={30} /></g>
            </g>
          </Table3D>
          {f > charge && Array.from({ length: 6 }, (_, i) => {
            const t = clamp((f - charge - i * 6) / 50);
            return <g key={i} transform={`translate(${1160 + i * 20},${GY - 90 + t * 200})`} opacity={1 - t}><Coin r={20} spin={f / 4 + i} /></g>;
          })}
          {/* the seller across the table */}
          <Character design={EX.investor1} f={f} x={1320} y={GY + 20} scale={TS} facing={-1}
            act={{ seed: 781, expr: [[0, "happy"], [vote, "nervous"], [walk, "sad"]], gest: [[0, "rest"], [deal - 10, "handshake"], [deal + 70, "rest"], [walk, "shrug"]], look: [[0, -0.8, 0]], turn: [[0, -0.4]] }} />
          <Character design={JENSEN} act={jen} f={f} x={f < walk ? 760 : jw.x} y={GY + 20} scale={TS} walk={f >= walk ? jw.walk : undefined} facing={f >= walk + 10 && f < walk + 150 ? -1 : 1} />
          {/* protesting tech giants: raised hands holding red stop paddles */}
          {[EX.trader1, EX.trader2, EX.engineer3].map((d, i) => (
            <Pop key={i} f={f} at={protest - 6 + i * 8} x={60 + i * 210} y={GY + 20} cfg={SPR.snap} out={walk}>
              <Character design={d} f={f} x={0} y={0} scale={TS * 0.95}
                act={{ seed: 790 + i, expr: [[0, "angry"]], gest: [[0, "raise"]], look: [[0, 0.8, -0.2]], turn: [[0, 0.4]], talk: [[0, 80]] }}
                rightProp={<g transform="translate(0,-110)"><rect x={-4} y={0} width={8} height={110} fill={C.wood} /><circle cx={0} cy={-20} r={44} fill={C.royalRed} /><rect x={-26} y={-26} width={52} height={12} rx={4} fill={C.shirtWhite} /></g>} />
            </Pop>
          ))}
          {/* the rivals' corner: a red chip, then three more home-made chips */}
          <g transform="translate(3300,0)">
            <rect x={-900} y={-600} width={1800} height={1320} fill="none" />
          </g>
          <Character design={LISA_SU} f={f} x={3000} y={GY + 20} scale={TS} facing={1}
            act={{ seed: 801, expr: [[0, "neutral"], [lisa, "proud"], [others, "happy"]], gest: [[0, "rest"], [lisa - 10, "show"], [others, "hips"]], look: [[0, 0.5, -0.2]], turn: [[0, 0.3]] }}
            rightProp={<g transform="translate(0,-10)"><Chip s={0.5} color={C.lacquer} glow={0.4} /></g>} />
          {[EX.engineer1, EX.engineer4, EX.official2].map((d, i) => (
            <Pop key={i} f={f} at={others + i * 12} x={3450 + i * 230} y={GY + 20} cfg={SPR.snap}>
              <Character design={d} f={f} x={0} y={0} scale={TS} facing={-1}
                act={{ seed: 810 + i, expr: [[0, "proud"]], gest: [[0, "show"]], look: [[0, -0.5, -0.2]], turn: [[0, -0.3]] }}
                rightProp={<g transform="translate(0,-10)"><Chip s={0.42} color={[C.steelBlue, C.mustard, C.teal][i]} glow={0.3} /></g>} />
            </Pop>
          ))}
        </Layer>
        <Layer depth={1.35} name="fg">
          {Array.from({ length: 8 }, (_, i) => (
            <g key={i} transform={`translate(${-500 + i * 640},1240)`}>
              <rect x={-240} y={-200} width={480} height={200} rx={20} fill={C.woodDark} />
              <rect x={-240} y={-220} width={480} height={40} rx={20} fill={C.wood} />
            </g>
          ))}
          {/* the storm of pushback */}
          <g opacity={storm}>
            <rect x={-900} y={-600} width={5400} height={1800} fill={C.slateBlue} opacity={0.35} />
            <Rain f={f} n={100} x0={-900} x1={4500} opacity={0.4} />
          </g>
        </Layer>
      </Camera>
      <Overlay>
        <Tag f={f} at={lisa} hold={T.e(144) - lisa - 30} text="Lisa Su" k={k} {...headAt(3000, GY + 20, TS)} dx={-40} dy={-240} r={90} />
      </Overlay>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S34 boom (145-147)
const bmK = (T: T) =>
  moves([
    at(0, 960, 470, 1.15),
    // creep in on Jensen while the release is described
    at(40, 940, 450, 1.26, Math.max(60, T.find(146, "boom") - 90)),
    at(T.find(146, "boom") - 20, 960, 420, 0.95, 60),
    at(T.s(147) - 10, 3400, 520, 1.15, 30),
    at(T.find(147, "dinner") - 10, 3400, 540, 1.3, 60),
  ]);

const Boom: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = bmK(T);
  const GY = 900;
  const rel = T.find(146, "released");
  const boom = T.find(146, "boom");
  const dinner = T.s(147);
  const bubbles = Math.floor(clamp((f - rel) / 150) * 18);
  const elonX = 3000;
  const larryX = 3820;
  const jenX = 3420;
  const jen: Act = {
    seed: 821,
    expr: [[0, "curious"], [100, "earnest"], [rel, "proud"], [boom, "joy"], [dinner, "happy"], [T.find(147, "lobby"), "scheming"]],
    gest: [[0, "rest"], [100, "think"], [Math.min(rel, boom - 60), "present"], [boom, "cheer"], [dinner, "clasp"], [T.find(147, "lobby") + 20, "explain"]],
    look: [[0, 0, -0.3], [100, -0.5, -0.4], [Math.min(rel, boom - 60), 0.4, -0.2], [dinner, -0.6, 0], [T.find(147, "lobby"), 0.6, 0]],
    turn: [[0, 0]],
    hop: [boom + 4],
  };
  // Musk talks with big hands; Ellison leans in, composed
  const elon: Act = {
    seed: 822,
    expr: [[0, "earnest"], [T.find(147, "lobby"), "nervous"]],
    gest: [[0, "explain"], [T.find(147, "lobby"), "clasp"]],
    look: [[0, 0.8, 0]],
    turn: [[0, 0.5]],
    talk: [[dinner + 30, T.find(147, "lobby")]],
    gesticulate: [[dinner + 30, T.find(147, "lobby")]],
    lean: [[0, 4], [T.find(147, "lobby"), 12]],
  };
  const larry: Act = {
    seed: 823,
    expr: [[0, "proud"], [T.find(147, "lobby"), "scheming"]],
    gest: [[0, "fold"], [T.find(147, "lobby") + 10, "present"]],
    look: [[0, -0.8, 0]],
    turn: [[0, -0.5]],
    talk: [[T.find(147, "lobby") + 10, T.e(147)]],
    lean: [[0, 0], [T.find(147, "lobby"), -10]],
  };
  const jy = seatY(GY - 150, TS);
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="boom" dof={[[0, 1.2]]}>
        <Layer depth={0.3} name="out">
          <Sky id="bm-sky" mode="night" f={f} x0={-900} x1={5000} sun={[1700, 140]} />
          <Skyline y={700} seed={101} color={shade(C.nightTop, 0.12)} f={f} x0={-900} x1={5000} hmin={100} hmax={420} lit />
          {/* fireworks of the boom */}
          {f > boom - 10 && Array.from({ length: 6 }, (_, i) => {
            const t = ((f - boom + i * 40) % 120) / 120;
            const cx = 200 + i * 320;
            const cy = 100 + (i % 3) * 90;
            return (
              <g key={i} opacity={1 - t}>
                {Array.from({ length: 14 }, (_, j) => {
                  const a = (j / 14) * Math.PI * 2;
                  return <circle key={j} cx={cx + Math.cos(a) * 140 * t} cy={cy + Math.sin(a) * 140 * t} r={7} fill={[C.gpuGreen, C.mustard, C.screenGlow, C.royalRed][i % 4]} />;
                })}
              </g>
            );
          })}
        </Layer>
        <Layer depth={0.85} name="rooms">
          {/* an apartment at night: one laptop lighting a dark room */}
          <path fillRule="evenodd" d="M-900,-500 L2500,-500 L2500,720 L-900,720 Z M-600,40 L2200,40 L2200,520 L-600,520 Z" fill={shade(C.wallBlue, -0.45)} />
          <BigWindow id="bm-w" x={-600} y={40} w={2800} h={480} cols={6} rows={2} frame={C.teeBlack} />
          <PFloor id="bm-fl" y={720} x0={-900} x1={2500} depth={600} color={shade(C.floor, -0.35)} dark={shade(C.floorDark, -0.3)} kind="boards" />
          {/* the restaurant: warm wood, paper lanterns, a sushi counter */}
          <rect x={2500} y={-500} width={2600} height={1220} fill={C.woodDark} />
          {Array.from({ length: 22 }, (_, i) => <rect key={i} x={2500 + i * 120} y={-500} width={60} height={1220} fill={C.woodDeep} opacity={0.6} />)}
          {Array.from({ length: 6 }, (_, i) => (
            <g key={i} transform={`translate(${2700 + i * 420},${-60 + 10 * Math.sin(f / 50 + i)})`}>
              <Glow id={`bm-l${i}`} x={0} y={60} r={160} color={C.glowWarm} opacity={0.4} />
              <rect x={-2} y={-200} width={4} height={200} fill={C.teeBlack} />
              <ellipse cx={0} cy={60} rx={50} ry={70} fill={C.parchment} />
              {[0, 1, 2, 3].map((j) => <path key={j} d={`M-48,${20 + j * 26} Q0,${28 + j * 26} 48,${20 + j * 26}`} stroke={C.parchmentShade} strokeWidth={3} fill="none" />)}
            </g>
          ))}
          <g transform="translate(3400,560)">
            <rect x={-700} y={-20} width={1400} height={160} fill={C.woodLight} />
            {Array.from({ length: 12 }, (_, i) => <g key={i} transform={`translate(${-620 + i * 112},-380)`}><rect x={-14} y={-70} width={28} height={70} rx={8} fill={[C.apronGreen, C.brick, C.mustard][i % 3]} opacity={0.85} /><rect x={-6} y={-90} width={12} height={22} fill={C.teeBlack} /></g>)}
            <rect x={-660} y={-380} width={1320} height={14} fill={C.woodLight} />
          </g>
          <PFloor id="bm-fl2" y={720} x0={2500} x1={5100} vx={3400} depth={600} color={C.woodLight} dark={C.wood} kind="boards" />
        </Layer>
        <Layer depth={1} name="action">
          {/* the laptop on a desk, chat bubbles multiplying out of it */}
          <Character design={EX.student2} f={f} x={760} y={seatY(GY - 150, TS)} scale={TS} legs={false}
            act={{ seed: 830, expr: [[0, "curious"], [rel + 20, "shocked"], [boom, "joy"]], gest: [[0, "type"], [boom, "cheer"]], look: [[0, 0.5, 0.5], [rel + 20, 0.3, -0.4]], turn: [[0, 0.4]], hop: [boom + 4] }} />
          <Table3D x={960} y={GY - 40} w={800} d={100} h={200} color={C.woodDeep} top={C.woodDark}>
            <g transform="translate(60,-40)">
              <path d="M-120,0 L120,0 L140,14 L-140,14 Z" fill={C.steel} />
              <rect x={-110} y={-150} width={220} height={150} rx={8} fill={C.steelDark} />
              <rect x={-100} y={-140} width={200} height={130} fill={C.screenBlue} />
              <Glow id="bm-lap" x={0} y={-80} r={260} color={C.screenGlow} opacity={0.4} />
            </g>
          </Table3D>
          {Array.from({ length: bubbles }, (_, i) => {
            const t = clamp((f - rel - i * 8) / 40);
            const x = 1020 + (rand(i, 2) - 0.5) * 1400 * (0.3 + 0.7 * clamp((f - boom) / 60));
            const y = 560 - i * 26 - rand(i, 3) * 200;
            return (
              <g key={i} transform={`translate(${x},${y}) scale(${t})`}>
                <rect x={-60} y={-30} width={120} height={60} rx={24} fill={i % 2 ? C.shirtWhite : C.gpuGreen} />
                <path d="M-30,30 L-40,48 L-10,30 Z" fill={i % 2 ? C.shirtWhite : C.gpuGreen} />
                {[0, 1, 2].map((j) => <circle key={j} cx={-24 + j * 24} cy={0} r={7} fill={i % 2 ? C.steel : C.shirtWhite} />)}
              </g>
            );
          })}
          {/* dinner in Palo Alto: two titans court Jensen */}
          <Character design={MUSK} act={elon} f={f} x={elonX} y={jy} scale={TS} legs={false} />
          <Character design={JENSEN} act={jen} f={f} x={jenX} y={jy - 10} scale={TS} legs={false} />
          <Character design={ELLISON} act={larry} f={f} x={larryX} y={jy} scale={TS} legs={false} facing={-1} />
          <Table3D x={3420} y={GY - 20} w={1300} d={120} h={200} color={C.woodDeep} top={C.lacquer}>
            {[-380, 0, 380].map((x, i) => (
              <g key={i} transform={`translate(${x},-60)`}>
                <ellipse cx={0} cy={0} rx={70} ry={18} fill={C.shirtWhite} />
                {[0, 1, 2].map((j) => <g key={j} transform={`translate(${-30 + j * 30},-8)`}><rect x={-12} y={-8} width={24} height={14} rx={6} fill={C.shirtWhite} /><rect x={-12} y={-12} width={24} height={8} rx={4} fill={[C.royalRed, C.mustard, C.wallRose][j]} /></g>)}
              </g>
            ))}
            <g transform="translate(-190,-50)"><Teacup s={0.8} /></g>
            <g transform="translate(190,-50)"><Teacup s={0.8} /></g>
            {/* the thing they want: a glowing chip passed across */}
            <Pop f={f} at={T.find(147, "chips") - 6} x={0} y={-140} cfg={SPR.bouncy}>
              <g><Glow id="bm-ch" x={0} y={0} r={140} color={C.gpuGreen} opacity={0.5} /><Chip s={0.6} glow={0.6} /></g>
            </Pop>
          </Table3D>
        </Layer>
        <Layer depth={1.35} name="fg">
          <Plant x={-200} y={1220} s={2.2} f={f} />
          <g transform="translate(2550,1250)"><rect x={-60} y={-700} width={120} height={700} fill={C.woodDeep} /></g>
          <Plant x={4700} y={1220} s={2.4} f={f} />
        </Layer>
      </Camera>
      <Overlay>
        <Tag f={f} at={T.find(147, "Elon")} hold={T.e(147) - T.find(147, "Elon") - 20} text="Elon Musk" k={k} {...headAt(elonX, jy, TS)} dx={-70} dy={-220} r={80} />
        <Tag f={f} at={T.find(147, "Larry")} hold={T.e(147) - T.find(147, "Larry") - 20} text="Larry Ellison" k={k} {...headAt(larryX, jy, TS)} dx={70} dy={-220} r={80} size={56} drop={135} lock />
      </Overlay>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S35 storm (148-151)
const smK = (T: T) =>
  moves([
    at(0, 960, 420, 0.95),
    at(T.find(148, "storm") - 10, 960, 380, 1.15, 60),
    at(T.s(149) - 10, 3400, 500, 1.1, 30),
    at(T.find(149, "stunned") - 10, 3500, 500, 1.3, 50),
    at(T.s(150) - 6, 5900, 520, 1.1, 30),
    at(T.s(151) - 6, 5900, 440, 0.95, 60),
  ]);

const Storm: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = smK(T);
  const GY = 900;
  const storm = clamp((f - T.find(148, "storm") + 20) / 40);
  const deep = T.find(149, "startup");
  const cheap = T.find(149, "under");
  const panic = T.s(150);
  const plunge = T.find(151, "plunged");
  const drop = clamp((f - plunge + 10) / 90, 0, 1);
  const jen: Act = {
    seed: 841,
    expr: [[0, "proud"], [T.find(148, "storm"), "shocked"]],
    gest: [[0, "cheer"], [T.find(148, "storm") + 10, "fold"]],
    look: [[0, 0, -0.4], [T.find(148, "storm"), 0.6, -0.6]],
    turn: [[0, 0]],
  };
  const traders: CharacterDesign[] = [EX.trader1, EX.trader2, EX.investor1, EX.investor3, EX.official2];
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="storm" dof={[[0, 1.2]]}>
        <Layer depth={0.3} name="sky">
          <SkyMix id="sm-sky" from="dusk" to="storm" t={storm} f={f} x0={-900} x1={7000} sun={[300, 160]} />
          {storm > 0 && <g opacity={storm}><Rain f={f} n={180} x0={-900} x1={7000} opacity={0.5} /></g>}
          {storm > 0 && <rect x={-900} y={-600} width={7900} height={1600} fill={C.shirtWhite} opacity={0.32 * storm * flashAt(f, 110)} />}
          {storm > 0 && <path d="M1500,-200 L1440,0 L1490,0 L1420,220" stroke={C.mustard} strokeWidth={14} fill="none" strokeLinejoin="round" opacity={storm * flashAt(f, 110)} />}
        </Layer>
        <Layer depth={0.8} name="summit">
          {/* a mountain built from chips */}
          <path d="M-900,900 L300,300 L700,420 L960,120 L1220,400 L1700,260 L2800,900 Z" fill={C.pcbDark} />
          {Array.from({ length: 60 }, (_, i) => {
            const x = 100 + rand(i, 1) * 1700;
            const y = 300 + rand(i, 2) * 560;
            const peak = 120 + Math.abs(x - 960) * 0.6;
            return y > peak ? <g key={i} transform={`translate(${x},${y}) rotate(${(rand(i, 3) - 0.5) * 30})`}><Chip s={0.35 + rand(i, 4) * 0.2} /></g> : null;
          })}
          {/* DeepSeek's lab: a small modest room with a laptop-sized model */}
          <rect x={2600} y={-600} width={1700} height={1320} fill={C.wallCream} />
          <BigWindow id="sm-w" x={2800} y={60} w={1300} h={420} cols={4} rows={2} frame={C.steelDark} />
          <PFloor id="sm-fl" y={720} x0={2600} x1={4300} vx={3450} depth={600} color={C.woodLight} dark={C.wood} kind="boards" />
          {/* the trading floor */}
          <rect x={4300} y={-600} width={3000} height={1320} fill={C.stageDark} />
          <rect x={4290} y={-600} width={20} height={1320} fill={C.teeBlackShade} />
          {[0, 1].map((r) => (
            <g key={r}>
              <rect x={4300} y={-120 + r * 100} width={3000} height={70} fill={C.teeBlack} />
              {Array.from({ length: 22 }, (_, i) => {
                const x = ((i * 150 - f * (2 + r)) % 3300 + 3300) % 3300 + 4300;
                const red = f > panic - 20 ? rand(i + r * 30, 3) > 0.08 : rand(i + r * 30, 3) > 0.6;
                return <rect key={i} x={x} y={-104 + r * 100} width={100} height={38} rx={6} fill={red ? C.tickerRed : C.tickerGreen} opacity={0.85} />;
              })}
            </g>
          ))}
          {/* the giant wall chart */}
          <g transform="translate(5900,330)">
            <rect x={-560} y={-200} width={1120} height={420} rx={14} fill={C.teeBlack} />
            <rect x={-540} y={-180} width={1080} height={380} fill={C.nightTop} />
            {(() => {
              const pts = Array.from({ length: 30 }, (_, i) => {
                const x = -520 + i * 36;
                const base = -120 + i * -2 + 10 * Math.sin(i * 1.3);
                const fall = i > 20 ? (i - 20) / 9 : 0;
                return `${x},${base + fall * 300 * drop}`;
              });
              return <polyline points={pts.join(" ")} stroke={drop > 0 ? C.tickerRed : C.tickerGreen} strokeWidth={10} fill="none" strokeLinejoin="round" />;
            })()}
          </g>
          <PFloor id="sm-fl2" y={720} x0={4300} x1={7300} vx={5900} depth={600} color={C.stageMid} dark={C.stageDark} kind="tiles" cols={20} rows={6} />
        </Layer>
        <Layer depth={1} name="action">
          <Character design={JENSEN} act={jen} f={f} x={960} y={150} scale={0.9} />
          {/* storm cloud rolling over the summit */}
          <g transform={`translate(${tween(f, T.find(148, "storm") - 20, T.find(148, "storm") + 40, 2400, 1300, E.outCubic)},-60)`} opacity={storm}>
            {[[-140, 0, 120], [0, -50, 150], [150, -10, 130], [60, 40, 140]].map(([x, y, r], i) => <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.7} fill={shade(C.slateBlue, -0.2)} />)}
          </g>
          {/* the startup's tiny model: a small chip with a tiny coin stack */}
          {[EX.engineer1, EX.student3].map((d, i) => (
            <Character key={i} design={d} f={f} x={3150 + i * 620} y={GY + 20} scale={TS} facing={i ? -1 : 1}
              act={{ seed: 850 + i, expr: [[0, "earnest"], [cheap, "proud"]], gest: [[0, "fold"], [cheap, "present"]], look: [[0, i ? -0.8 : 0.8, -0.2]], turn: [[0, i ? -0.4 : 0.4]] }} />
          ))}
          <Pop f={f} at={deep - 10} x={3460} y={GY - 300} cfg={SPR.bouncy} out={panic}>
            <g>
              <Glow id="sm-dc" x={0} y={-30} r={200} color={C.screenGlow} opacity={0.45} />
              <g transform="translate(0,-60)"><NeuralNet f={f} s={0.5} color={C.screenGlow} /></g>
              <Pop f={f} at={cheap - 6} x={0} y={70} cfg={SPR.bouncy}><g><CoinStack n={3} r={22} /></g></Pop>
            </g>
          </Pop>
          {/* Silicon Valley onlookers, stunned */}
          {[EX.investor2, EX.engineer2].map((d, i) => (
            <Character key={i} design={d} f={f} x={2780 + i * 1300} y={GY + 30} scale={TS * 0.95} facing={i ? -1 : 1}
              act={{ seed: 860 + i, expr: [[0, "curious"], [T.find(149, "stunned"), "shocked"]], gest: [[0, "rest"], [T.find(149, "stunned") + 6, "think"]], look: [[0, i ? -0.7 : 0.7, 0]], turn: [[0, i ? -0.4 : 0.4]] }} />
          ))}
          {/* the traders panic */}
          {traders.map((d, i) => (
            <Character key={i} design={d} f={f} x={5000 + i * 340} y={GY + 30} scale={TS} facing={i % 2 ? -1 : 1}
              act={{ seed: 870 + i, expr: [[0, "nervous"], [panic, "shocked"], [plunge, i % 2 ? "sad" : "angry"]], gest: [[0, "phone"], [panic, "think"], [plunge, i % 2 ? "shrug" : "fist"]], look: [[0, 0, -0.5], [panic, i % 2 ? -0.5 : 0.5, -0.3]], turn: [[0, i % 2 ? -0.3 : 0.3]], hop: [panic + i * 6], talk: [[panic, T.e(150) + 40]] }} />
          ))}
          {/* the plunge: a huge red arrow crashing through the floor, coins spilling */}
          <g transform={`translate(5900,${-200 + 700 * E.inCubic(drop)})`} opacity={drop > 0 ? 1 - clamp((f - plunge - 140) / 40) : 0}>
            <path d="M-60,-300 L60,-300 L60,0 L130,0 L0,160 L-130,0 L-60,0 Z" fill={C.tickerRed} />
            <path d="M-40,-300 L-40,0" stroke={C.shirtWhite} strokeWidth={8} opacity={0.3} />
          </g>
          {f > plunge + 40 && Array.from({ length: 30 }, (_, i) => {
            const t = (f - plunge - 40 - i * 3) / 60;
            if (t < 0 || t > 1.5) return null;
            const a = (rand(i, 3) - 0.5) * Math.PI;
            return <g key={i} transform={`translate(${5900 + Math.sin(a) * 600 * t},${GY - 40 - Math.cos(a) * 400 * t + 600 * t * t})`}><Coin r={18} spin={f / 4 + i} /></g>;
          })}
        </Layer>
        <Layer depth={1.35} name="fg">
          <rect x={-900} y={1080} width={8200} height={300} fill={C.teeBlack} />
          {Array.from({ length: 20 }, (_, i) => <g key={i} transform={`translate(${4400 + i * 160},1120)`}><rect x={-60} y={-60} width={120} height={60} rx={6} fill={C.steelDark} /><rect x={-50} y={-54} width={100} height={40} fill={C.nightTop} /><rect x={-40} y={-40} width={50 + (i % 3) * 10} height={6} fill={f > plunge ? C.tickerRed : C.tickerGreen} /></g>)}
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

export const CH6: JShot[] = [
  { id: "toronto", first: 131, trans: () => ({ type: "whip", dur: 28, dir: 1 }), render: (f, T) => <Toronto f={f} T={T} /> },
  { id: "dgx", first: 137, trans: () => ({ type: "bloom", dur: 40, x: 960, y: 420, color: C.gpuGreen }), render: (f, T) => <Dgx f={f} T={T} /> },
  { id: "datacenter", first: 139, trans: () => ({ type: "whip", dur: 28, dir: -1 }), render: (f, T) => <DataCenter f={f} T={T} /> },
  { id: "arm", first: 140, trans: () => ({ type: "iris", dur: 40, x: 960, y: 500 }), render: (f, T) => <Arm f={f} T={T} /> },
  { id: "boom", first: 145, trans: () => ({ type: "bloom", dur: 40, x: 960, y: 400, color: C.screenGlow }), render: (f, T) => <Boom f={f} T={T} /> },
  { id: "storm", first: 148, trans: () => ({ type: "whip", dur: 28, dir: 1 }), render: (f, T) => <Storm f={f} T={T} /> },
];
