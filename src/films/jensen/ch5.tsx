// Chapter 5: Ian Buck and CUDA, the lonely bet, rivals, the flat culture, and the Stanford talk.
// Sentences 107-130.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Camera, Layer } from "../../components/camera/Camera";
import { Character } from "../../components/character/Character";
import { Act, CharacterDesign } from "../../components/character/types";
import { Pop } from "../../components/info";
import { Coin, CoinStack } from "../../components/props/biz";
import { Books } from "../../components/props/props";
import { Door, Frame, PendantLamp, Plant, Rain, Shelf, Sky, SkyMix, Skyline, Tree, flashAt } from "../../sets/kit";
import { C, SPR } from "../../style/tokens";
import { E, clamp, mixHex, rand, shade, tween } from "../../lib/anim";
import { JShot, say, walker } from "./shot";
import { T, at, moves } from "./tl";
import { CrossOut, Overlay, Tag, headAt } from "../buffett/sets";
import { EX, IAN_BUCK, JENSEN } from "./cast";
import {
  Beam, BigWindow, Chip, Crowd, Curtain, Dust, GPUCard, Glow, Haze, LightPool, Monitor, PCeiling, PFloor, Palm, Papers, Rack, ScreenArt, SpotRig,
  Table3D,
} from "./world";
import { seatY } from "./ch1";

const TS = 1.25;
const SAND = mixHex(C.parchment, C.brick, 0.28);

/** Sandstone arcade (round arches on columns) with a red tile roof. */
const Arcade: React.FC<{ x0: number; x1: number; y: number; h?: number }> = ({ x0, x1, y, h = 300 }) => {
  const n = Math.floor((x1 - x0) / 180);
  return (
    <g>
      <path d={`M${x0 - 40},${y - h - 40} L${x1 + 40},${y - h - 40} L${x1},${y - h - 110} L${x0},${y - h - 110} Z`} fill={C.brick} />
      {Array.from({ length: Math.ceil((x1 - x0) / 30) }, (_, i) => <rect key={i} x={x0 + i * 30} y={y - h - 106} width={4} height={66} fill={shade(C.brick, -0.2)} />)}
      <rect x={x0 - 20} y={y - h - 40} width={x1 - x0 + 40} height={h + 40} fill={SAND} />
      {Array.from({ length: n }, (_, i) => {
        const cx = x0 + 90 + i * 180;
        return (
          <g key={i}>
            <path d={`M${cx - 70},${y} L${cx - 70},${y - h + 140} A70,70 0 0 1 ${cx + 70},${y - h + 140} L${cx + 70},${y} Z`} fill={shade(SAND, -0.42)} />
            <path d={`M${cx - 70},${y - h + 140} A70,70 0 0 1 ${cx + 70},${y - h + 140}`} stroke={shade(SAND, 0.12)} strokeWidth={10} fill="none" />
            <rect x={cx + 70} y={y - h + 120} width={40} height={h - 120} fill={shade(SAND, -0.08)} />
          </g>
        );
      })}
      <rect x={x0 - 20} y={y - 12} width={x1 - x0 + 40} height={12} fill={shade(SAND, -0.2)} />
    </g>
  );
};

// ───────────────────────────────────────── S24 stanford (107-108)
const stK = (T: T) =>
  moves([
    at(0, 960, 520, 1.05),
    at(T.find(107, "proved") - 10, 1100, 520, 1.5, 60),
    at(T.s(108) - 6, 960, 540, 1.2, 60),
    at(T.find(108, "loneliest") - 20, 760, 560, 1.55, 90),
  ]);

const Stanford: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = stK(T);
  const GY = 900;
  const race = T.find(107, "proved");
  const hired = T.find(108, "hired");
  const lonely = T.find(108, "loneliest");
  const dark = clamp((f - lonely + 20) / 50);
  const jw = walker(f, T.s(108) - 30, hired - 6, 1960, 1240, TS);
  const cpu = clamp((f - race) / 260);
  const gpu = clamp((f - race) / 50);
  const ian: Act = {
    seed: 501,
    expr: [[0, "curious"], [race, "earnest"], [race + 60, "joy"], [hired, "happy"]],
    gest: [[0, "type"], [race + 50, "cheer"], [race + 120, "present"], [hired - 10, "handshake"], [hired + 70, "rest"]],
    look: [[0, 0.7, 0.2], [race + 50, 0.2, -0.3], [T.s(108), 0.9, 0]],
    turn: [[0, 0.5], [T.s(108), 0.6]],
    hop: [race + 54],
    talk: [[race + 120, T.e(107) - 10]],
  };
  const jen: Act = {
    seed: 502,
    expr: [[0, "curious"], [hired - 10, "happy"], [lonely - 10, "earnest"], [lonely + 40, "proud"]],
    gest: [[0, "rest"], [hired - 10, "handshake"], [hired + 70, "rest"], [lonely, "fold"]],
    look: [[0, -0.9, 0], [lonely, 0, -0.5]],
    turn: [[0, -0.5], [lonely, 0]],
  };
  const ianX = 820;
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="stan" dof={[[0, 1.2]]}>
        <Layer depth={0.3} name="campus">
          <Sky id="st-sky" mode="day" f={f} x0={-900} x1={3000} sun={[1800, 140]} clouds={5} />
          <g opacity={1 - dark * 0.6}>
            <Arcade x0={-700} x1={2900} y={620} h={260} />
            {Array.from({ length: 10 }, (_, i) => <Palm key={i} x={-600 + i * 380} y={640} s={0.75} f={f} seed={i} lean={i % 2 ? 1 : -1} />)}
          </g>
          <Haze id="st-h" y0={300} y1={660} color={C.skyDayBottom} o={0.3} />
        </Layer>
        <Layer depth={0.85} name="lab">
          <path fillRule="evenodd" d="M-900,-500 L3000,-500 L3000,720 L-900,720 Z M-200,80 L1700,80 L1700,520 L-200,520 Z" fill={mixHex(C.wallCream, C.nightTop, 0.08 + 0.55 * dark)} />
          <BigWindow id="st-w" x={-200} y={80} w={1900} h={440} cols={6} rows={2} frame={C.woodDark} />
          {Array.from({ length: 3 }, (_, i) => <Rack key={i} x={1950 + i * 230} y={720} f={f} s={0.95} seed={20 + i} h={600} />)}
          <Shelf x={-560} y={240} w={420} color={C.woodDark}><Books x={-190} y={0} n={9} s={0.95} seed={4} /></Shelf>
          <Shelf x={-560} y={440} w={420} color={C.woodDark}><Books x={-190} y={0} n={8} s={0.95} seed={6} /></Shelf>
          <PFloor id="st-fl" y={720} x0={-900} x1={3000} depth={600} color={C.floor} dark={C.floorDark} kind="boards" />
          <PCeiling id="st-c" y={-40} color={C.shirtWhiteShade} f={f} x0={-900} x1={3000} h={300} rows={2} cols={8} />
        </Layer>
        <Layer depth={1} name="race">
          {/* the workstation: a big screen showing the race between the two chips */}
          <Monitor x={ianX + 300} y={GY - 120} w={520} h={300} id="st-mon" screen={C.nightTop}>
            {/* top lane: one slow worker; bottom lane: a swarm finishing at once */}
            <rect x={-230} y={-110} width={460} height={70} rx={10} fill={C.teeBlackShade} />
            <rect x={-230} y={-110} width={460 * cpu} height={70} rx={10} fill={C.steelBlue} />
            <g transform={`translate(${-210 + 420 * cpu},-75)`}><Chip s={0.3} color={C.steelDark} /></g>
            <rect x={-230} y={30} width={460} height={70} rx={10} fill={C.teeBlackShade} />
            {Array.from({ length: 23 }, (_, i) => (
              <rect key={i} x={-230 + i * 20} y={30} width={18} height={70} fill={C.gpuGreen} opacity={clamp(gpu * 1.6 - rand(i, 3) * 0.6)} />
            ))}
            {gpu >= 1 && <circle cx={200} cy={65} r={26} fill={C.shirtWhite} opacity={0.9 * clamp((f - race - 50) / 10)} />}
            {gpu >= 1 && <path d="M188,66 L198,76 L214,54" stroke={C.gpuGreenDark} strokeWidth={6} fill="none" strokeLinecap="round" />}
          </Monitor>
          <Table3D x={ianX + 200} y={GY - 30} w={900} d={100} h={200} color={C.woodDeep} top={C.woodDark}>
            <g transform="translate(-300,-46)"><GPUCard s={0.45} spin={f * 4} glow={0.5} /></g>
            <g transform="translate(330,-40)"><Papers s={0.7} rot={6} /></g>
          </Table3D>
          {/* the formulas he was running: floating maths glyphs (no words) */}
          {Array.from({ length: 8 }, (_, i) => {
            const t = ((f / 160 + rand(i, 2)) % 1);
            return (
              <g key={i} transform={`translate(${ianX + 40 + rand(i, 5) * 560},${GY - 420 - t * 280})`} opacity={Math.sin(t * Math.PI) * 0.7 * (1 - dark)}>
                {i % 3 === 0 ? <path d="M-14,-14 L14,14 M14,-14 L-14,14" stroke={C.steelBlue} strokeWidth={5} /> : i % 3 === 1 ? <path d="M-16,0 L16,0 M0,-16 L0,16" stroke={C.teal} strokeWidth={5} /> : <circle r={12} fill="none" stroke={C.mustard} strokeWidth={5} />}
              </g>
            );
          })}
          <Character design={IAN_BUCK} act={ian} f={f} x={ianX} y={f < T.s(108) - 30 ? seatY(GY - 150, TS) : GY + 20} scale={TS} legs={f >= T.s(108) - 30} />
          <Character design={JENSEN} act={jen} f={f} x={jw.x} y={GY + 20} scale={TS} walk={jw.walk} facing={-1} />
          {/* the lonely bet: the room goes dark around one man in a spotlight */}
          <rect x={-900} y={-600} width={3900} height={2000} fill={C.nightTop} opacity={0.55 * dark} />
          <Beam id="st-sp" x={jw.x} y={-200} w0={60} w1={420} h={1180} o={0.42 * dark} />
          <LightPool id="st-lp" x={jw.x} y={GY + 20} rx={240} ry={40} color={C.spot} o={0.5 * dark} />
          <g opacity={dark}>
            <Character design={JENSEN} act={jen} f={f} x={jw.x} y={GY + 20} scale={TS} facing={-1} />
          </g>
        </Layer>
        <Layer depth={1.4} name="fg">
          <Plant x={-160} y={1200} s={2.3} f={f} />
          <Rack x={2160} y={1300} f={f} s={1.3} seed={31} />
          <rect x={-900} y={-600} width={3900} height={2200} fill={C.nightTop} opacity={0.45 * dark} />
        </Layer>
      </Camera>
      <Overlay>
        <Tag f={f} at={T.find(107, "Ian")} hold={T.e(107) - T.find(107, "Ian") - 20} text="Ian Buck" k={k} {...headAt(ianX, seatY(GY - 150, TS), TS)} dx={-60} dy={-230} r={90} />
      </Overlay>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S25 cuda (109-114)
const cuK = (T: T) =>
  moves([
    at(0, 960, 520, 1.1),
    at(T.s(110) - 6, 960, 560, 1.45, 50),
    at(T.s(111) - 6, 2050, 560, 1.3, 40),
    at(T.s(112) - 6, 3250, 520, 1.25, 40),
    at(T.find(113, "investors") - 30, 1250, 560, 1.25, 50),
    at(T.s(114) - 6, 1000, 470, 1.75, 30),
  ]);

const Cuda: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = cuK(T);
  const GY = 900;
  const add = T.s(110);
  const begged = T.find(113, "investors");
  const refuse = T.s(114);
  const storm = clamp((f - T.find(113, "2008") + 10) / 40);
  const belt = f * 2.4;
  const jen: Act = {
    seed: 511,
    expr: [[0, "proud"], [T.find(109, "free") , "joy"], [add, "earnest"], [T.s(111), "curious"], [begged, "earnest"], [refuse, "angry"], [refuse + 80, "proud"]],
    gest: [[0, "present"], [T.find(109, "programmers"), "explainHi"], [add - 10, "hold"], [T.s(111), "rest"], [begged, "fold"], [refuse - 4, "fist"], [refuse + 70, "fold"]],
    look: [[0, 0.6, -0.3], [add, 0.4, 0.6], [begged, 0.8, 0], [refuse, 0, 0]],
    turn: [[0, 0.3], [refuse, 0.05]],
    gesticulate: [[T.s(109) + 20, add - 20]],
    lean: [[0, 0], [add, 8], [T.s(111), 0], [refuse, -4]],
  };
  const gamer = (i: number): Act => ({
    seed: 520 + i,
    expr: [[0, "curious"], [T.find(111, "pay") , i ? "angry" : "neutral"]],
    gest: [[0, "hold"], [T.s(111) + 20 + i * 10, "shrug"], [T.find(111, "pay"), i ? "fold" : "shrug"]],
    look: [[0, -0.7, 0.3]],
    turn: [[0, -0.4]],
  });
  const trader = (i: number): Act => ({
    seed: 530 + i,
    expr: [[0, "angry"], [T.s(113), "nervous"], [begged, "sad"]],
    gest: [[0, i % 2 ? "fist" : "phone"], [T.s(113), "think"], [begged, "clasp"]],
    look: [[0, i % 2 ? 0.5 : -0.5, 0.4], [begged, -0.9, 0]],
    turn: [[0, i % 2 ? 0.4 : -0.4], [begged, -0.6]],
    talk: [[T.s(112), T.e(112)]],
    hop: [T.s(112) + i * 8],
  });
  // investors walk from the trading floor to plead with him
  const inv = [0, 1, 2].map((i) => walker(f, begged - 80 + i * 10, begged + 30 + i * 10, 3700 + i * 260, 1380 + i * 170, TS));
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="cuda" dof={[[0, 1.3]]}>
        <Layer depth={0.3} name="out">
          <SkyMix id="cu-sky" from="dusk" to="storm" t={storm} f={f} x0={-900} x1={4800} sun={[600, 160]} />
          <Skyline y={640} seed={71} color={mixHex(C.slateBlue, C.nightTop, 0.3 + 0.4 * storm)} f={f} x0={-900} x1={4800} hmin={80} hmax={320} lit />
          {storm > 0 && <g opacity={storm}><Rain f={f} n={160} x0={-900} x1={4800} opacity={0.5} /></g>}
          {storm > 0 && <rect x={-900} y={-600} width={5700} height={1400} fill={C.shirtWhite} opacity={0.3 * storm * flashAt(f, 90, T.find(113, "2008"))} />}
        </Layer>
        <Layer depth={0.85} name="hall">
          {/* the chip plant */}
          <path fillRule="evenodd" d="M-900,-500 L2600,-500 L2600,720 L-900,720 Z M-600,60 L300,60 L300,440 L-600,440 Z M1500,60 L2400,60 L2400,440 L1500,440 Z" fill={C.steelDark} />
          <BigWindow id="cu-w1" x={-600} y={60} w={900} h={380} cols={5} rows={2} frame={C.teeBlack} />
          <BigWindow id="cu-w2" x={1500} y={60} w={900} h={380} cols={5} rows={2} frame={C.teeBlack} />
          {/* pipes and ducts along the ceiling */}
          {[0, 1, 2].map((i) => <rect key={i} x={-900} y={-80 + i * 46} width={3500} height={26} rx={13} fill={[C.steel, C.teal, C.mustard][i]} opacity={0.85} />)}
          {Array.from({ length: 8 }, (_, i) => <rect key={i} x={-760 + i * 440} y={-90} width={14} height={140} fill={C.teeBlack} />)}
          {/* robot arms over the line */}
          {[0, 1, 2].map((i) => {
            const a = 20 * Math.sin(f / 30 + i * 2);
            return (
              <g key={i} transform={`translate(${-200 + i * 900},40)`}>
                <rect x={-40} y={-20} width={80} height={30} fill={C.steelDark} />
                <g transform={`rotate(${a})`}>
                  <rect x={-12} y={0} width={24} height={220} rx={12} fill={C.mustard} />
                  <g transform={`translate(0,220) rotate(${-2 * a})`}>
                    <circle r={18} fill={C.steel} />
                    <rect x={-10} y={0} width={20} height={150} rx={10} fill={C.mustard} />
                    <path d="M-20,150 L-10,180 M20,150 L10,180" stroke={C.steel} strokeWidth={8} strokeLinecap="round" />
                  </g>
                </g>
              </g>
            );
          })}
          {/* machine cabinets with status lights along the back wall */}
          {Array.from({ length: 9 }, (_, i) => (
            <g key={`cab${i}`} transform={`translate(${-820 + i * 380},720)`}>
              <rect x={0} y={-230} width={300} height={230} rx={8} fill={i % 2 ? C.steel : shade(C.steel, -0.1)} />
              <rect x={20} y={-200} width={120} height={80} rx={6} fill={C.nightTop} />
              <g transform="translate(80,-160)"><ScreenArt kind={i % 2 ? "waves" : "grid"} f={f + i * 17} w={110} h={70} seed={i} /></g>
              {[0, 1, 2].map((j) => <circle key={j} cx={190 + j * 30} cy={-180} r={9} fill={[C.gpuGreen, C.mustard, C.royalRed][j]} opacity={0.4 + 0.6 * ((Math.floor(f / 20) + i + j) % 3 === 0 ? 1 : 0)} />)}
              <rect x={170} y={-140} width={110} height={100} rx={6} fill={shade(C.steel, -0.25)} />
              {Array.from({ length: 5 }, (_, j) => <rect key={j} x={180} y={-130 + j * 18} width={90} height={6} fill={C.steelDark} />)}
            </g>
          ))}
          {[0, 1, 2, 3, 4, 5].map((i) => <PendantLamp key={`pl${i}`} id={`cu-pl${i}`} x={-500 + i * 560} y={-60} f={f} color={C.steelDark} len={180} />)}
          <PFloor id="cu-fl" y={720} x0={-900} x1={2600} depth={600} color={C.stone} dark={C.stoneDark} kind="tiles" cols={24} rows={6} />
          {/* the trading floor next door */}
          <rect x={2600} y={-500} width={2300} height={1220} fill={C.stageMid} />
          {[0, 1, 2].map((r) => (
            <g key={r}>
              <rect x={2600} y={-20 + r * 110} width={2300} height={80} fill={C.teeBlack} />
              {Array.from({ length: 16 }, (_, i) => {
                const x = ((i * 160 - f * (2 + r)) % 2400 + 2400) % 2400 + 2600;
                const red = rand(i + r * 30, 3) > 0.25 + 0.5 * (1 - storm);
                return <rect key={i} x={x} y={0 + r * 110} width={110} height={40} rx={6} fill={red ? C.tickerRed : C.tickerGreen} opacity={0.85} />;
              })}
            </g>
          ))}
          {/* a big wall chart: margins sliding down */}
          <g transform="translate(3700,470)">
            <rect x={-330} y={-130} width={660} height={260} rx={10} fill={C.teeBlack} />
            <path d={`M-300,${-80} ${Array.from({ length: 21 }, (_, i) => `L${-300 + i * 30},${-80 + (i / 20) * 180 * clamp((f - T.s(113)) / 120) + 14 * Math.sin(i * 1.7)}`).join(" ")}`} stroke={C.tickerRed} strokeWidth={8} fill="none" strokeLinejoin="round" />
          </g>
          <PFloor id="cu-fl2" y={720} x0={2600} x1={4900} vx={3700} depth={600} color={C.stageMid} dark={C.stageDark} kind="tiles" cols={16} rows={6} />
        </Layer>
        <Layer depth={1} name="line">
          {/* the conveyor of gaming chips, each getting an extra glowing block */}
          <g>
            <rect x={-900} y={GY - 250} width={3500} height={40} fill={C.teeBlack} />
            <rect x={-900} y={GY - 210} width={3500} height={210} fill={C.steelDark} />
            {Array.from({ length: 50 }, (_, i) => <circle key={i} cx={-880 + ((i * 70 + belt) % 3500)} cy={GY - 230} r={12} fill={C.steel} />)}
            {Array.from({ length: 14 }, (_, i) => {
              const x = ((i * 260 + belt) % 3640) - 1000;
              const extra = clamp((x - 900) / 40) * (f > add ? 1 : 0);
              return (
                <g key={i} transform={`translate(${x},${GY - 290})`}>
                  <Chip s={0.55} glow={0.2} />
                  {extra > 0 && <g opacity={extra}><rect x={-26} y={-80} width={52} height={36} rx={8} fill={C.gpuGreen} /><Glow id={`cu-x${i}`} x={0} y={-62} r={60} color={C.gpuGreen} opacity={0.5} /></g>}
                </g>
              );
            })}
          </g>
          <Character design={JENSEN} act={jen} f={f} x={980} y={GY + 30} scale={TS} />
          {/* the free platform he hands out: a glowing green cube */}
          <Pop f={f} at={T.find(109, "free") - 10} x={1140} y={GY - 480} cfg={SPR.bouncy} out={add - 10}>
            <g>
              <Glow id="cu-cube" x={0} y={0} r={160} color={C.gpuGreen} opacity={0.45} />
              <path d="M0,-70 L70,-35 L0,0 L-70,-35 Z" fill={C.gpuGreen} />
              <path d="M-70,-35 L0,0 L0,80 L-70,45 Z" fill={C.gpuGreenDark} />
              <path d="M70,-35 L0,0 L0,80 L70,45 Z" fill={shade(C.gpuGreen, -0.15)} />
              <path d="M-30,-34 L0,-20 L30,-34" stroke={C.shirtWhite} strokeWidth={5} fill="none" opacity={0.7} />
            </g>
          </Pop>
          {/* gamers: shrugging at a feature they never asked for */}
          {[EX.student1, EX.student2].map((d, i) => (
            <Character key={i} design={d} act={gamer(i)} f={f} x={2050 + i * 210} y={GY + 30} scale={TS * 0.95} facing={-1}
              rightProp={i === 0 ? <g><rect x={-46} y={-22} width={92} height={44} rx={22} fill={C.teeBlack} /><circle cx={22} cy={0} r={7} fill={C.royalRed} /></g> : undefined} />
          ))}
          {/* the traders */}
          {[EX.trader1, EX.trader2, EX.investor1, EX.investor2, EX.investor3].map((d, i) => {
            const isInv = i >= 2;
            const w = isInv ? inv[i - 2] : null;
            return (
              <Character key={i} design={d} act={trader(i)} f={f} x={w ? w.x : 3000 + i * 330} y={GY + 30} scale={TS} facing={w && f > begged - 80 ? -1 : i % 2 ? -1 : 1} walk={w ? w.walk : undefined} />
            );
          })}
          {/* he refuses: a firm hand stops the falling coins */}
          <Pop f={f} at={refuse} x={1260} y={GY - 520} cfg={SPR.bouncy} out={T.e(114) + 40}>
            <g>
              <circle r={70} fill={C.royalRed} />
              <rect x={-40} y={-10} width={80} height={20} rx={8} fill={C.shirtWhite} />
            </g>
          </Pop>
        </Layer>
        <Layer depth={1.4} name="fg">
          <rect x={-900} y={1100} width={5800} height={300} fill={C.teeBlack} />
          {Array.from({ length: 14 }, (_, i) => <rect key={i} x={-860 + i * 420} y={1060} width={30} height={120} fill={C.steelDark} />)}
          <rect x={-900} y={1050} width={5800} height={16} fill={C.mustard} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S26 lockin (115-117)
const lkK = (T: T) =>
  moves([
    at(0, 960, 520, 1.1),
    at(T.find(115, "millions") - 20, 960, 380, 0.95, 60),
    at(T.s(116) - 6, 1300, 560, 1.45, 50),
    at(T.s(117) - 6, 960, 450, 1.25, 60),
    at(T.find(117, "still") - 10, 940, 470, 1.4, 140),
  ]);

const LockIn: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = lkK(T);
  const GY = 900;
  const mil = T.find(115, "millions");
  const sw = T.find(116, "switching");
  const lock = T.s(117);
  const devs: CharacterDesign[] = [EX.engineer1, EX.student3, EX.engineer2, EX.engineer4];
  const lit = (i: number) => clamp((f - mil + 20 - rand(i, 4) * 120) / 20);
  const rival = clamp((f - sw + 20) / 40);
  const pile = clamp((f - sw - 30) / 80);
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="lock" dof={[[0, 1.2]]}>
        <Layer depth={0.45} name="wall-of-machines">
          <rect x={-900} y={-600} width={3900} height={1500} fill={C.nightTop} />
          {/* millions of machines: a wall of tiny screens lighting up green */}
          {Array.from({ length: 22 * 12 }, (_, i) => {
            const c = i % 22;
            const r = Math.floor(i / 22);
            const l = lit(i);
            return (
              <g key={i} transform={`translate(${-800 + c * 170},${-420 + r * 90})`}>
                <rect x={0} y={0} width={140} height={70} rx={6} fill={C.teeBlackShade} />
                <rect x={8} y={8} width={124} height={54} rx={3} fill={mixHex(C.screenBlue, C.gpuGreenDark, l)} opacity={0.5 + 0.5 * l} />
                {l > 0 && <rect x={16} y={18 + (i % 3) * 10} width={60 + (i % 5) * 10} height={6} fill={C.gpuGreen} opacity={l} />}
              </g>
            );
          })}
          <Glow id="lk-wg" x={960} y={100} r={1200} color={C.gpuGreen} opacity={0.18 * clamp((f - mil) / 60)} />
        </Layer>
        <Layer depth={0.9} name="room">
          <rect x={-900} y={560} width={3900} height={160} fill={C.teeBlack} />
          <PFloor id="lk-fl" y={720} x0={-900} x1={3000} depth={600} color={C.navyCloth} dark={shade(C.navyCloth, -0.3)} kind="carpet" cols={28} />
          {[0, 1, 2, 3, 4].map((i) => <PendantLamp key={i} id={`lk-pl${i}`} x={-200 + i * 520} y={-300} f={f} color={C.teal} len={300} />)}
        </Layer>
        <Layer depth={1} name="devs">
          {devs.map((d, i) => {
            const x = 180 + i * 470;
            return (
              <g key={i}>
                <Character design={d} f={f} x={x} y={seatY(GY - 140, TS)} scale={TS} legs={false}
                  act={{ seed: 540 + i, expr: [[0, "earnest"], [mil, "joy"], [sw, i === 2 ? "shocked" : "nervous"], [lock, "happy"]], gest: [[0, "type"], [mil + i * 6, "cheer"], [mil + 80, "type"], [sw + 30, i === 2 ? "think" : "type"]], look: [[0, 0.2, 0.6], [sw, i < 2 ? 0.8 : -0.8, 0]], turn: [[0, 0.2]], hop: [mil + i * 6] }} />
                <Monitor x={x + 250} y={GY - 140} w={200} h={130} s={1} id={`lk-m${i}`} screen={C.nightTop}>
                  <ScreenArt kind="code" f={f + i * 30} w={180} h={110} seed={i} color={C.gpuGreen} />
                </Monitor>
              </g>
            );
          })}
          <Table3D x={960} y={GY - 40} w={2000} d={110} h={200} color={C.woodDeep} top={C.woodDark}>
            {Array.from({ length: 4 }, (_, i) => <g key={i} transform={`translate(${-560 + i * 440},-40)`}><rect x={-70} y={-10} width={140} height={14} rx={4} fill={C.steelDark} /></g>)}
          </Table3D>
          {/* switching: a red rival chip arrives with a tower of rewrite paperwork */}
          <g transform={`translate(${tween(f, sw - 20, sw + 30, 2300, 1780, E.outBack)},${GY - 640})`} opacity={rival * (1 - clamp((f - lock) / 30))}>
            <Chip s={1} color={C.lacquer} />
            <g transform="translate(190,80)">
              {Array.from({ length: Math.floor(pile * 14) }, (_, i) => (
                <rect key={i} x={-90 + rand(i, 3) * 20} y={-i * 18} width={170} height={14} rx={2} fill={i % 2 ? C.paper : C.parchment} transform={`rotate(${(rand(i, 5) - 0.5) * 6})`} />
              ))}
            </g>
          </g>
          {/* the lock: hardware and software click together like puzzle pieces */}
          <Pop f={f} at={lock - 10} x={960} y={GY - 520} cfg={SPR.bouncy}>
            <g>
              <Glow id="lk-lg" x={0} y={0} r={300} color={C.gpuGreen} opacity={0.5} />
              <g transform={`translate(${-60 + 60 * clamp((f - lock) / 30)},0)`}>
                <path d="M-160,-80 L-20,-80 L-20,-30 Q10,-30 10,0 Q10,30 -20,30 L-20,80 L-160,80 Z" fill={C.gpuGreenDark} />
                <g transform="translate(-90,0)"><Chip s={0.45} /></g>
              </g>
              <g transform={`translate(${60 - 60 * clamp((f - lock) / 30)},0)`}>
                <path d="M160,-80 L-20,-80 L-20,-30 Q10,-30 10,0 Q10,30 -20,30 L-20,80 L160,80 Z" fill={C.screenBlue} />
                <g transform="translate(80,0)"><ScreenArt kind="code" f={f} w={120} h={110} color={C.shirtWhite} /></g>
              </g>
              <path d="M-50,-80 L-50,-150 A50,50 0 0 1 50,-150 L50,-80" stroke={C.brass} strokeWidth={22} fill="none" opacity={clamp((f - lock - 20) / 20)} />
            </g>
          </Pop>
        </Layer>
        <Layer depth={1.4} name="fg">
          <Plant x={-180} y={1220} s={2.4} f={f} />
          <Plant x={2140} y={1220} s={2.2} f={f} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S27 rivals (118-119)
const rvK = (T: T) =>
  moves([
    at(0, 960, 520, 1.15),
    at(T.find(118, "outlasted") - 20, 960, 560, 1.4, 50),
    at(T.find(119, "bought") - 10, 960, 470, 1.2, 50),
    at(T.find(119, "Xbox") - 30, 1250, 430, 1.45, 50),
    at(T.find(119, "battled") - 10, 960, 520, 1.25, 50),
  ]);

const Rivals: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = rvK(T);
  const GY = 880;
  const out = T.find(118, "outlasted");
  const bought = T.find(119, "bought");
  const xbox = T.find(119, "Xbox");
  const fight = T.find(119, "battled");
  const ko = clamp((f - out - 30) / 40);
  const jen: Act = {
    seed: 551,
    expr: [[0, "earnest"], [out, "proud"], [bought, "scheming"], [xbox, "joy"], [fight, "angry"]],
    gest: [[0, "fist"], [out + 40, "hips"], [bought, "carry"], [xbox - 10, "cheer"], [fight, "fist"]],
    look: [[0, 0.8, 0], [bought, 0.5, 0.3], [xbox, 0.6, -0.5], [fight, 0.9, 0]],
    turn: [[0, 0.4]],
    hop: [xbox + 4],
  };
  const swayX = 12 * Math.sin(f / 16);
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="rv" dof={[[0, 1.4]]}>
        <Layer depth={0.4} name="arena">
          <rect x={-900} y={-600} width={3900} height={1500} fill={C.stageDark} />
          {/* upper tier: a far, darker crowd under a lighting truss with hanging banners */}
          <Crowd f={f} x0={-900} x1={2900} y={330} rows={3} seed={47} s={0.6} cheer={0.4 + 0.3 * Math.sin(f / 50)} dark={0.62} phones={0.3} />
          <rect x={-900} y={-140} width={3900} height={26} fill={C.steelDark} />
          {Array.from({ length: 60 }, (_, i) => <path key={i} d={`M${-900 + i * 66},-140 L${-867 + i * 66},-114 L${-834 + i * 66},-140`} stroke={C.steel} strokeWidth={4} fill="none" />)}
          <rect x={-900} y={-118} width={3900} height={6} fill={C.steelDark} />
          {Array.from({ length: 8 }, (_, i) => (
            <g key={i} transform={`translate(${-500 + i * 420},-110) rotate(${2 * Math.sin(f / 60 + i)})`}>
              <path d="M-60,0 L60,0 L60,200 L0,240 L-60,200 Z" fill={[C.royalRed, C.steelBlue, C.mustard, C.teal][i % 4]} />
              <circle cx={0} cy={100} r={34} fill={C.shirtWhite} opacity={0.85} />
              <path d="M-20,100 L20,100 M0,80 L0,120" stroke={[C.royalRed, C.steelBlue, C.mustard, C.teal][i % 4]} strokeWidth={8} />
            </g>
          ))}
          <SpotRig x0={-300} x1={2200} y={-320} n={10} f={f} />
          <Crowd f={f} x0={-900} x1={2900} y={560} rows={3} seed={41} s={0.8} cheer={0.5 + 0.3 * Math.sin(f / 40)} dark={0.45} phones={0.2} />
          <Haze id="rv-h" y0={200} y1={700} color={C.spot} o={0.12} />
        </Layer>
        <Layer depth={1} name="ring">
          {/* the ring */}
          <path d="M-200,860 L2120,860 L1980,700 L-60,700 Z" fill={C.navyCloth} />
          <path d="M-200,860 L2120,860 L2120,920 L-200,920 Z" fill={shade(C.navyCloth, -0.3)} />
          <LightPool id="rv-lp" x={960} y={790} rx={800} ry={70} color={C.spot} o={0.35} />
          {[0, 1, 2].map((i) => <path key={i} d={`M-60,${600 - i * 70} L1980,${600 - i * 70}`} stroke={[C.royalRed, C.shirtWhite, C.steelBlue][i]} strokeWidth={8} />)}
          {[-60, 1980].map((x) => <rect key={x} x={x - 14} y={420} width={28} height={290} rx={8} fill={C.steel} />)}
          {/* the early rival: tires out and sits down */}
          <Character design={EX.engineer3} f={f} x={1380 + swayX * (1 - ko)} y={GY - 20} scale={TS} facing={-1}
            act={{ seed: 552, expr: [[0, "angry"], [out, "tired"], [out + 40, "sad"]], gest: [[0, "fist"], [out + 30, "rest"]], look: [[0, -0.8, 0], [out + 40, -0.3, 0.6]], turn: [[0, -0.4]], lean: [[0, 0], [out + 20, 14], [out + 60, 22]] }} />
          {/* the rival's crate of parts carried over to his corner */}
          <g transform={`translate(${tween(f, bought, bought + 60, 1600, 420, E.inOutCubic)},${GY - 60}) scale(${f > bought ? 1 : 0})`}>
            <rect x={-80} y={-90} width={160} height={90} fill={C.woodLight} />
            <rect x={-80} y={-90} width={160} height={14} fill={C.wood} />
            {[0, 1, 2].map((i) => <g key={i} transform={`translate(${-44 + i * 44},-100)`}><Chip s={0.3} color={C.steelBlue} /></g>)}
          </g>
          {/* the console advance: a plain console box with stacks of coins */}
          <Pop f={f} at={xbox - 20} x={1320} y={GY - 520} cfg={SPR.bouncy} out={fight + 20}>
            <g>
              <Glow id="rv-xg" x={0} y={0} r={220} color={C.gpuGreen} opacity={0.4} />
              <rect x={-110} y={-70} width={220} height={140} rx={18} fill={C.teeBlack} />
              <circle cx={0} cy={0} r={34} fill="none" stroke={C.gpuGreen} strokeWidth={10} />
              <rect x={-90} y={40} width={60} height={10} rx={4} fill={C.steel} />
              <g transform="translate(170,70)"><CoinStack n={7} r={26} /></g>
              <g transform="translate(-170,70)"><CoinStack n={9} r={26} /></g>
            </g>
          </Pop>
          {/* two red-shirted rivals step in for the long fight */}
          {[EX.trader1, EX.official2].map((d, i) => (
            <Pop key={i} f={f} at={fight - 10 + i * 12} x={1450 + i * 230} y={GY + 10} cfg={SPR.snap}>
              <Character design={{ ...d, shirt: C.royalRed, shirtShade: C.lacquer }} f={f} x={0} y={0} scale={TS} facing={-1}
                act={{ seed: 560 + i, expr: [[0, "angry"]], gest: [[0, "fist"]], look: [[0, -0.8, 0]], turn: [[0, -0.4]], hop: [fight + 40 + i * 30] }} />
            </Pop>
          ))}
          <Character design={JENSEN} act={jen} f={f} x={tween(f, bought, bought + 60, 700, 560) + (f > fight ? swayX : 0)} y={GY + 10} scale={TS} />
        </Layer>
        <Layer depth={1.4} name="fg">
          <Crowd f={f} x0={-900} x1={2900} y={1180} rows={1} seed={43} s={1.5} cheer={0.6} dark={0.7} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S28 culture (120-127)
const clK = (T: T) =>
  moves([
    at(0, 960, 520, 1.2),
    at(T.s(121) - 6, 960, 360, 1.2, 50),
    at(T.s(122) - 6, 960, 380, 1.1, 50),
    at(T.s(123) - 10, 3300, 500, 1.15, 40),
    at(T.find(123, "everyone") - 10, 3300, 480, 1.0, 60),
    at(T.s(124) - 10, 5500, 520, 1.25, 40),
    at(T.find(124, "watch") - 10, 5420, 470, 1.7, 40),
    at(T.find(124, "seven") - 10, 5500, 470, 1.3, 40),
    at(T.s(125) - 6, 5500, 470, 1.05, 50),
    at(T.s(126) - 6, 5420, 520, 1.5, 50),
    at(T.s(127) - 6, 5700, 520, 1.3, 50),
  ]);

const Culture: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = clK(T);
  const GY = 900;
  const typical = T.s(121);
  const sixty = T.s(122);
  const meet = T.s(123);
  const office = T.s(124);
  const watch = T.find(124, "watch");
  const seven = T.find(124, "seven");
  const mails = T.s(125);
  const reads = T.s(126);
  const bad = T.find(126, "bad");
  const push = T.s(127);
  // office crowd at desks
  const staff: CharacterDesign[] = [EX.engineer1, EX.engineer2, EX.student1, EX.engineer3, EX.student2, EX.engineer4, EX.student3, EX.official2];
  const deskRow = (y: number, n: number, x0: number, seed: number, s: number) =>
    Array.from({ length: n }, (_, i) => {
      const d = staff[(i + seed) % staff.length];
      const x = x0 + i * 380;
      return (
        <g key={`${seed}-${i}`}>
          <Character design={d} f={f} x={x} y={seatY(y - 120 * s, s)} scale={s} legs={false}
            act={{ seed: 600 + seed * 10 + i, expr: [[0, "earnest"], [meet, "curious"], [mails, "happy"]], gest: [[0, "type"], [mails + (i % 4) * 10, "show"], [mails + 60 + (i % 4) * 10, "type"]], look: [[0, 0.3, 0.6]], turn: [[0, 0.3]] }} />
          <Monitor x={x + 175 * s} y={y - 70 * s} w={140} h={90} s={s} id={`cl-m${seed}${i}`} screen={C.nightTop}><ScreenArt kind={i % 2 ? "code" : "grid"} f={f + i * 20} w={130} h={80} seed={i} /></Monitor>
        </g>
      );
    });
  const deskTop = (y: number, x0: number, x1: number, s: number) => (
    <Table3D x={(x0 + x1) / 2} y={y} w={x1 - x0} d={80 * s} h={160 * s} color={C.shirtWhiteShade} top={C.shirtWhite} />
  );
  const jMeet = walker(f, meet - 60, meet + 10, 2000, 3150, TS);
  const jen: Act = {
    seed: 611,
    expr: [[0, "earnest"], [meet, "earnest"], [office, "proud"], [watch, "happy"], [reads, "curious"], [bad, "earnest"], [push, "angry"], [push + 120, "proud"]],
    gest: [[0, "rest"], [meet + 10, "explainHi"], [office, "present"], [watch - 6, "show"], [seven, "explain"], [reads, "hold"], [push, "point"], [push + 130, "hips"]],
    look: [[0, 0.5, 0], [meet + 10, 0.9, 0.1], [office, 0.3, 0], [watch, 0.6, 0.4], [reads, 0.2, 0.6], [push, 0.9, 0.2]],
    turn: [[0, 0.3], [meet, 0.1], [office, 0.3]],
    talk: [[meet + 20, T.e(123)]],
    gesticulate: [[meet + 20, T.e(123) - 10]],
  };
  const jx = f < office - 40 ? jMeet.x : 5300;
  const envelopes = Array.from({ length: 24 }, (_, i) => i);
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="cult" dof={[[0, 1.1]]}>
        <Layer depth={0.35} name="out">
          <Sky id="cl-sky" mode="day" f={f} x0={-900} x1={6800} sun={[3000, 120]} clouds={6} />
          {Array.from({ length: 30 }, (_, i) => <Tree key={i} x={-800 + i * 260} y={520} s={0.6} f={f} seed={i} />)}
          <Haze id="cl-h" y0={300} y1={600} color={C.skyDayBottom} o={0.35} />
        </Layer>
        <Layer depth={0.8} name="building">
          {/* one enormous open floor under a lattice ceiling, glass all round */}
          <path fillRule="evenodd" d="M-900,-500 L6800,-500 L6800,720 L-900,720 Z M-800,-20 L6700,-20 L6700,420 L-800,420 Z" fill={C.wallCream} />
          <BigWindow id="cl-w" x={-800} y={-20} w={7500} h={440} cols={30} rows={1} frame={C.steelDark} />
          {Array.from({ length: 40 }, (_, i) => (
            <path key={i} d={`M${-900 + i * 200},-500 L${-800 + i * 200},-300 L${-900 + i * 200 + 200},-500`} stroke={C.steel} strokeWidth={8} fill="none" opacity={0.6} />
          ))}
          <rect x={-900} y={-310} width={7700} height={16} fill={C.steel} />
          <PFloor id="cl-fl" y={720} x0={-900} x1={6800} depth={600} color={C.floor} dark={C.floorDark} kind="boards" vx={3000} />
          {/* a meeting room with its door crossed out (no private one-on-ones) */}
          <g transform="translate(4620,720)">
            <rect x={-220} y={-420} width={440} height={420} fill={C.skyDayBottom} opacity={0.45} />
            <rect x={-220} y={-420} width={440} height={420} fill="none" stroke={C.steelDark} strokeWidth={10} />
            <Door x={0} y={0} w={150} h={300} color={C.woodDark} />
            <g transform="translate(0,-170)"><CrossOut f={f} at={office + 20} s={1.1} /></g>
          </g>
          {[0, 1, 2, 3].map((i) => <Plant key={i} x={-300 + i * 1900} y={720} s={1.5} f={f} />)}
        </Layer>
        <Layer depth={0.95} name="desks">
          {deskRow(GY - 40, 7, -200, 1, 1)}
          {deskTop(GY - 40, -500, 2500, 1)}
        </Layer>
        <Layer depth={1} name="near">
          {/* org chart in the air: the usual pyramid, then a ring of sixty around one man */}
          <g opacity={clamp((f - typical + 10) / 20) * (1 - clamp((f - sixty) / 20))}>
            <g transform="translate(960,60)">
              <circle r={30} fill={C.royalRed} />
              {Array.from({ length: 6 }, (_, i) => {
                const x = -300 + i * 120;
                return (
                  <g key={i}>
                    <path d={`M0,30 L${x},120`} stroke={C.shirtWhite} strokeWidth={4} />
                    <circle cx={x} cy={130} r={22} fill={C.steelBlue} />
                    {[0, 1, 2].map((j) => <g key={j}><path d={`M${x},152 L${x - 30 + j * 30},220`} stroke={C.shirtWhite} strokeWidth={3} /><circle cx={x - 30 + j * 30} cy={228} r={12} fill={C.teal} /></g>)}
                  </g>
                );
              })}
            </g>
          </g>
          <g opacity={clamp((f - sixty + 10) / 20) * (1 - clamp((f - meet + 30) / 30))}>
            <g transform="translate(960,200)">
              <circle r={44} fill={C.teeBlack} />
              <circle r={22} cy={-6} fill={C.skinGold[1]} />
              {Array.from({ length: 60 }, (_, i) => {
                const a = (i / 60) * Math.PI * 2;
                const t = clamp((f - sixty - i * 1.5) / 20);
                const r = 150 + (i % 2) * 40;
                return (
                  <g key={i} opacity={t}>
                    <path d={`M0,0 L${Math.cos(a) * r * t},${Math.sin(a) * r * 0.6 * t}`} stroke={C.gpuGreen} strokeWidth={2} opacity={0.5} />
                    <circle cx={Math.cos(a) * r * t} cy={Math.sin(a) * r * 0.6 * t} r={11} fill={[C.teal, C.mustard, C.steelBlue, C.royalRed][i % 4]} />
                  </g>
                );
              })}
            </g>
          </g>
          {/* the big open meeting: Jensen at a whiteboard, everyone listening */}
          <g transform="translate(3300,720)">
            <rect x={-420} y={-520} width={840} height={400} rx={10} fill={C.steel} />
            <rect x={-404} y={-504} width={808} height={368} fill={C.shirtWhite} />
            <g transform="translate(0,-320)">
              <circle cx={-200} cy={0} r={70} fill="none" stroke={C.steelBlue} strokeWidth={6} />
              <path d="M-130,0 L60,0" stroke={C.royalRed} strokeWidth={6} />
              <path d="M40,-20 L60,0 L40,20" stroke={C.royalRed} strokeWidth={6} fill="none" />
              <g transform="translate(200,0)"><Chip s={0.6} glow={0.4} /></g>
            </g>
          </g>
          {[EX.engineer1, EX.student3, EX.engineer4, EX.student1, EX.engineer2, EX.official2].map((d, i) => (
            <Character key={i} design={d} f={f} x={[2250, 2470, 2690, 3650, 3870, 4090][i]} y={seatY(GY - 30, 1.1)} scale={1.1} legs={false} facing={i < 3 ? 1 : -1}
              act={{ seed: 640 + i, expr: [[0, "curious"], [meet + 60, i % 3 ? "earnest" : "happy"]], gest: [[0, i % 2 ? "fold" : "think"]], look: [[0, i < 3 ? 0.6 : -0.6, -0.4]], turn: [[0, i < 3 ? 0.3 : -0.3]] }} />
          ))}
          {/* Jensen's spot on the open floor: just a standing table */}
          <g transform="translate(5560,720)">
            <rect x={-150} y={20} width={300} height={16} fill={C.woodDark} />
            <rect x={-10} y={36} width={20} height={150} fill={C.steelDark} />
          </g>
          {/* stacks of the emails he reads */}
          {f > reads - 20 && (
            <g transform={`translate(5560,${720 + 20})`}>
              {Array.from({ length: Math.floor(clamp((f - reads + 20) / 80) * 16) }, (_, i) => (
                <rect key={i} x={-100 + (i % 2) * 6} y={-14 - i * 10} width={150} height={9} rx={2} fill={i % 3 ? C.paper : C.parchment} />
              ))}
            </g>
          )}
          <Character design={JENSEN} act={jen} f={f} x={jx} y={GY + 20} scale={TS} walk={f < office - 40 ? jMeet.walk : undefined} />
          {/* top-5 emails fly in from every desk */}
          {f > mails && envelopes.map((i) => {
            const t = clamp((f - mails - i * 6) / 70);
            if (t <= 0 || t >= 1) return null;
            const x0 = 4400 + rand(i, 2) * 2200;
            const y0 = 200 + rand(i, 3) * 300;
            const x = x0 + (5560 - x0) * t;
            const y = y0 + (700 - y0) * t - Math.sin(t * Math.PI) * 220;
            return (
              <g key={i} transform={`translate(${x},${y}) rotate(${(1 - t) * 30})`}>
                <rect x={-30} y={-20} width={60} height={40} rx={4} fill={C.shirtWhite} />
                <path d="M-30,-20 L0,4 L30,-20" stroke={C.steel} strokeWidth={3} fill="none" />
              </g>
            );
          })}
          {/* bad news arrives raw: a red envelope he opens first */}
          <Pop f={f} at={bad - 6} x={5640} y={GY - 430} cfg={SPR.bouncy} out={push - 10}>
            <g>
              <rect x={-50} y={-34} width={100} height={68} rx={6} fill={C.royalRed} />
              <path d="M-50,-34 L0,6 L50,-34" stroke={C.shirtWhite} strokeWidth={4} fill="none" />
              <path d="M0,-80 L0,-56 M-30,-70 L-20,-52 M30,-70 L20,-52" stroke={C.royalRed} strokeWidth={5} strokeLinecap="round" />
            </g>
          </Pop>
          {/* no watch: a bare wrist bubble */}
          <Pop f={f} at={watch - 4} x={5720} y={GY - 460} cfg={SPR.bouncy} out={seven - 6}>
            <g>
              <circle r={70} fill={C.shirtWhite} />
              <circle r={36} fill="none" stroke={C.steelDark} strokeWidth={8} />
              <path d="M0,0 L0,-22 M0,0 L16,8" stroke={C.steelDark} strokeWidth={6} strokeLinecap="round" />
              <CrossOut f={f} at={watch + 6} s={0.5} />
            </g>
          </Pop>
          {/* seven days a week: seven suns and moons sweeping over the window */}
          {f > seven - 10 && f < mails + 20 && Array.from({ length: 7 }, (_, i) => {
            const t = clamp((f - seven - i * 9) / 30);
            const x = 5100 + i * 120;
            return (
              <g key={i} transform={`translate(${x},${120 - Math.sin(t * Math.PI) * 60})`} opacity={t * (1 - clamp((f - mails) / 20))}>
                <circle r={26} fill={i % 2 ? C.mustard : C.shirtWhiteShade} />
                {i % 2 === 0 && <circle cx={10} cy={-6} r={22} fill={C.wallCream} opacity={0.9} />}
              </g>
            );
          })}
          {/* the engineer he pushes, sweating, then nailing it */}
          <Character design={EX.engineer2} f={f} x={5900} y={GY + 20} scale={TS} facing={-1}
            act={{ seed: 650, expr: [[0, "earnest"], [push, "nervous"], [push + 140, "joy"]], gest: [[0, "rest"], [push + 10, "type"], [push + 140, "cheer"]], look: [[0, -0.8, 0], [push + 10, -0.2, 0.5]], turn: [[0, -0.4]], hop: [push + 144] }} />
          {f > push && f < push + 140 && [0, 1, 2].map((i) => {
            const t = ((f - push) / 30 + i / 3) % 1;
            return <path key={i} d="M0,0 Q-8,12 0,18 Q8,12 0,0 Z" fill={C.screenGlow} transform={`translate(${5960 + i * 14},${GY - 380 + t * 60})`} opacity={1 - t} />;
          })}
        </Layer>
        <Layer depth={1.35} name="fg">
          {Array.from({ length: 9 }, (_, i) => <Plant key={i} x={-600 + i * 900} y={1260} s={2.4} f={f} />)}
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S29 lecture (128-130)
const leK = (T: T) =>
  moves([
    at(0, 960, 470, 1.0),
    at(T.find(128, "pain") - 20, 960, 480, 1.45, 50),
    at(T.s(129) - 6, 960, 420, 1.15, 60),
    at(T.find(129, "thirty", 6) - 20, 960, 360, 1.35, 60),
    at(T.s(130) - 6, 960, 480, 1.05, 60),
    at(T.find(130, "subscribe") - 10, 960, 470, 1.2, 120),
  ]);

const Lecture: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = leK(T);
  const GY = 860;
  const pain = T.find(128, "pain");
  const motto = T.find(129, "thirty", 6);
  const sub = T.s(130);
  const jen: Act = {
    seed: 661,
    expr: [[0, "happy"], [pain - 30, "scheming"], [pain + 10, "joy"], [T.s(129), "earnest"], [motto, "proud"], [sub, "happy"]],
    gest: [[0, "explain"], [pain - 20, "present"], [pain + 60, "chest"], [T.s(129), "explainHi"], [motto, "point"], [sub, "wave"]],
    look: [[0, 0.5, 0.1], [pain, 0, 0], [motto, -0.4, -0.6], [sub, 0, 0]],
    turn: [[0, 0.2], [motto, -0.2], [sub, 0]],
    talk: [[0, T.e(128)]],
    gesticulate: [[0, pain - 20], [T.s(129), motto - 10]],
  };
  // a ring of thirty days that keeps draining and refilling
  const ringT = f > motto - 30 ? ((f - motto + 30) / 220) % 1 : 1;
  const days = Math.round(30 * (1 - ringT));
  const storm = clamp((f - pain + 10) / 20) * (1 - clamp((f - T.s(129)) / 30));
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="lec" dof={[[0, 1.3]]}>
        <Layer depth={0.6} name="hall">
          <rect x={-900} y={-600} width={3900} height={1500} fill={C.woodDeep} />
          {Array.from({ length: 22 }, (_, i) => <rect key={i} x={-900 + i * 180} y={-600} width={170} height={1500} fill={i % 2 ? C.woodDark : C.woodDeep} />)}
          {/* the screen */}
          <rect x={460} y={-60} width={1000} height={560} rx={10} fill={C.teeBlack} />
          <rect x={476} y={-44} width={968} height={528} fill={C.nightTop} />
          <g transform="translate(960,220)">
            {Array.from({ length: 30 }, (_, i) => {
              const a = (i / 30) * Math.PI * 2 - Math.PI / 2;
              const on = i < days;
              return <circle key={i} cx={Math.cos(a) * 190} cy={Math.sin(a) * 190} r={16} fill={on ? C.gpuGreen : C.teeBlackShade} opacity={clamp((f - motto + 40) / 30)} />;
            })}
            <g opacity={clamp((f - motto + 40) / 30)}><Chip s={1} glow={0.5} /></g>
            <g opacity={1 - clamp((f - motto + 40) / 30)}><ScreenArt kind="mesh" f={f} w={400} h={300} /></g>
          </g>
          {/* stage curtains, wall sconces and the stage lip */}
          <Curtain x={240} y={-200} w={300} h={1000} color={C.royalRed} f={f} seed={3} />
          <Curtain x={1680} y={-200} w={300} h={1000} color={C.royalRed} f={f} seed={4} />
          {[-500, -100, 2020, 2420].map((x, i) => (
            <g key={i}>
              <rect x={x - 70} y={-20} width={140} height={300} rx={70} fill={C.woodLight} opacity={0.25} />
              <Glow id={`lec-sc${i}`} x={x} y={80} r={160} color={C.glowWarm} opacity={0.4} />
              <rect x={x - 12} y={70} width={24} height={50} rx={10} fill={C.brass} />
            </g>
          ))}
          <Beam id="lec-b" x={960} y={-300} w0={60} w1={700} h={1300} o={0.18} />
          <rect x={-900} y={GY - 130} width={3900} height={30} fill={C.woodDark} />
          <PFloor id="lec-fl" y={GY - 120} x0={-900} x1={3000} depth={500} color={C.woodLight} dark={C.wood} kind="boards" />
        </Layer>
        <Layer depth={1} name="stage">
          {/* the lectern */}
          <Character design={JENSEN} act={jen} f={f} x={880} y={GY} scale={1.4} />
          <g transform="translate(1120,900) scale(1.25)">
            <path d="M-100,-200 L100,-200 L80,0 L-80,0 Z" fill={C.woodDark} />
            <rect x={-110} y={-214} width={220} height={24} rx={6} fill={C.wood} />
            <rect x={-6} y={-290} width={12} height={80} fill={C.steelDark} />
            <circle cx={0} cy={-294} r={12} fill={C.teeBlack} />
          </g>
          {/* pain and suffering: a little storm cloud over the lectern */}
          <g transform={`translate(1000,${300 - 20 * storm})`} opacity={storm}>
            <ellipse cx={-50} cy={0} rx={70} ry={50} fill={C.slateBlue} />
            <ellipse cx={30} cy={-20} rx={80} ry={60} fill={C.slateBlue} />
            <ellipse cx={90} cy={10} rx={60} ry={44} fill={shade(C.slateBlue, -0.1)} />
            <path d={`M10,40 L-14,90 L12,90 L-8,140`} stroke={C.mustard} strokeWidth={10} fill="none" strokeLinejoin="round" opacity={(f % 40) < 20 ? 1 : 0.3} />
            {Array.from({ length: 6 }, (_, i) => <rect key={i} x={-80 + i * 34} y={50 + ((f * 4 + i * 30) % 80)} width={4} height={20} fill={C.screenGlow} />)}
          </g>
          {/* subscribe: a red play button and a bell (no words) */}
          <Pop f={f} at={sub + 20} x={1500} y={GY - 420} cfg={SPR.bouncy} out={T.e(130) + 10}>
            <g>
              <circle r={110} fill="#000" opacity={0.18} cy={8} />
              <circle r={110} fill={C.cola} />
              <circle r={86} fill={shade(C.cola, 0.12)} />
              <path d="M-40,40 L40,40 M-30,40 Q-30,-40 0,-44 Q30,-40 30,40" fill={C.shirtWhite} stroke={C.shirtWhite} strokeWidth={6} />
              <circle cx={0} cy={56} r={10} fill={C.shirtWhite} />
              <g transform={`translate(170,-100) rotate(${f > T.find(130, "never") ? 18 * Math.sin((f - T.find(130, "never")) / 3) * Math.exp(-(f - T.find(130, "never")) / 60) : 0})`}>
                <path d="M-36,30 Q-36,-40 0,-44 Q36,-40 36,30 Z" fill={C.mustard} />
                <rect x={-44} y={26} width={88} height={12} rx={6} fill={C.brassDark} />
                <circle cx={0} cy={46} r={10} fill={C.brassDark} />
              </g>
            </g>
          </Pop>
        </Layer>
        <Layer depth={1.25} name="students">
          {/* tiered seating: rows of students from behind and to the side */}
          <Crowd f={f} x0={-900} x1={2900} y={1000} rows={2} seed={61} s={1.1} cheer={0.15 * clamp((f - sub) / 30)} dark={0.35} />
          {[EX.student1, EX.student2, EX.student3, EX.engineer4].map((d, i) => (
            <Character key={i} design={d} f={f} x={[-120, 300, 1650, 2050][i]} y={seatY(980, 1.5)} scale={1.5} legs={false} facing={i < 2 ? 1 : -1}
              act={{ seed: 670 + i, expr: [[0, "curious"], [pain + 6, "shocked"], [pain + 80, i % 2 ? "nervous" : "happy"], [motto, "earnest"]], gest: [[0, "think"], [pain + 6, "rest"], [motto, "clasp"]], look: [[0, i < 2 ? 0.7 : -0.7, -0.5]], turn: [[0, i < 2 ? 0.4 : -0.4]] }} />
          ))}
          {[0, 1, 2].map((r) => <rect key={r} x={-900} y={1080 + r * 120} width={3900} height={40} fill={C.woodDark} />)}
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

export const CH5: JShot[] = [
  { id: "stanford", first: 107, trans: () => ({ type: "whip", dur: 28, dir: 1 }), render: (f, T) => <Stanford f={f} T={T} /> },
  { id: "cuda", first: 109, trans: () => ({ type: "bloom", dur: 40, x: 960, y: 460, color: C.gpuGreen }), render: (f, T) => <Cuda f={f} T={T} /> },
  { id: "lockin", first: 115, trans: () => ({ type: "whip", dur: 28, dir: -1 }), render: (f, T) => <LockIn f={f} T={T} /> },
  { id: "rivals", first: 118, trans: () => ({ type: "iris", dur: 40, x: 960, y: 500 }), render: (f, T) => <Rivals f={f} T={T} /> },
  { id: "culture", first: 120, trans: () => ({ type: "whip", dur: 28, dir: 1 }), render: (f, T) => <Culture f={f} T={T} /> },
  { id: "lecture", first: 128, trans: () => ({ type: "whip", dur: 28, dir: -1 }), render: (f, T) => <Lecture f={f} T={T} /> },
];
