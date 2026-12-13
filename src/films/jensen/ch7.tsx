// Chapter 7: the rebound and records, the scale of the company, Washington vs Beijing, the 2026 crisis and
// return, a gallery of his life, and the finale. Sentences 152-179.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Camera, Layer } from "../../components/camera/Camera";
import { Character } from "../../components/character/Character";
import { Act, CharacterDesign } from "../../components/character/types";
import { Pop } from "../../components/info";
import { Coin, CoinStack } from "../../components/props/biz";
import { Books } from "../../components/props/props";
import { Frame, PendantLamp, Plant, Rain, Shelf, Sky, Skyline, Tree, Hills } from "../../sets/kit";
import { C, SPR } from "../../style/tokens";
import { E, clamp, mixHex, rand, shade, tween } from "../../lib/anim";
import { JShot, walker } from "./shot";
import { T, at, moves } from "./tl";
import { Check, CrossOut, Overlay, Tag, headAt } from "../buffett/sets";
import { EX, IRIMAJIRI, JENSEN, JENSEN_90S_SUIT, JENSEN_DINER, JENSEN_HOME, JENSEN_KID } from "./cast";
import {
  Beam, BigWindow, Chip, Crowd, Curtain, Dust, GPUCard, Glow, GoldBox, Haze, LightPool, Monitor, PFloor, Papers, Rack, ScreenArt, SpotRig,
  Steam, Table3D, Teacup, Temple,
} from "./world";
import { seatY } from "./ch1";

const TS = 1.25;

/** Rising valuation tower: glass floors stacking up, with glowing rings at each trillion. */
const Tower: React.FC<{ h: number; rings: number; f: number }> = ({ h, rings, f }) => (
  <g>
    {Array.from({ length: Math.floor(h / 40) }, (_, i) => (
      <g key={i}>
        <rect x={-120 + i * 0.8} y={-40 - i * 40} width={240 - i * 1.6} height={38} fill={mixHex(C.screenBlue, C.slateBlue, (i % 2) * 0.3)} />
        {Array.from({ length: 6 }, (_, j) => <rect key={j} x={-104 + j * 36 + i * 0.8} y={-32 - i * 40} width={24} height={22} fill={(i * 7 + j) % 5 ? C.windowGlow : C.screenGlow} opacity={0.7} />)}
      </g>
    ))}
    <rect x={-130} y={-h - 30} width={260} height={30} rx={10} fill={C.steelDark} />
    <rect x={-6} y={-h - 120} width={12} height={90} fill={C.steel} />
    <circle cx={0} cy={-h - 124} r={10} fill={C.royalRed} opacity={0.5 + 0.5 * Math.sin(f / 10)} />
    {Array.from({ length: rings }, (_, i) => (
      <ellipse key={i} cx={0} cy={-(i + 1) * 160} rx={170} ry={30} fill="none" stroke={i === 3 || i === 4 ? C.gpuGreen : C.screenGlow} strokeWidth={i >= 3 ? 10 : 6} opacity={i >= 3 ? 0.9 : 0.5} />
    ))}
  </g>
);

// ───────────────────────────────────────── S36 rebound (152-156)
const rbK = (T: T) =>
  moves([
    at(0, 960, 440, 1.0),
    at(T.s(153) - 6, 960, 470, 1.15, 50),
    at(T.s(154) - 6, 2700, 540, 1.15, 30),
    at(T.s(155) - 10, 4300, 330, 0.95, 40),
    at(T.s(156) - 6, 4300, 180, 0.9, 80),
  ]);

const Rebound: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = rbK(T);
  const GY = 900;
  const clear = clamp((f - 10) / 80);
  const adopt = T.find(153, "companies");
  const roar = T.s(154);
  const four = T.find(155, "trillion");
  const five = T.find(156, "trillion");
  const towerH = tween(f, T.s(155) - 30, four, 300, 640, E.inOutCubic) + tween(f, T.s(156) - 20, five, 0, 160, E.inOutCubic);
  const rings = f < four - 10 ? Math.floor(clamp((f - T.s(155) + 30) / (four - T.s(155) + 20)) * 4) : f < five - 10 ? 4 : 5;
  const jen: Act = {
    seed: 901,
    expr: [[0, "earnest"], [30, "happy"], [adopt, "proud"], [roar, "joy"], [T.s(155), "proud"], [four, "joy"]],
    gest: [[0, "fold"], [40, "hips"], [T.s(153) + 30, "explain"], [roar, "present"], [four, "cheer"], [four + 90, "hips"]],
    look: [[0, 0.4, -0.5], [T.s(153), 0.6, 0], [four, 0.4, -0.7]],
    turn: [[0, 0.3]],
    gesticulate: [[T.s(153) + 30, adopt + 60]],
    hop: [four + 4, five + 4],
  };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="reb" dof={[[0, 1.1]]}>
        <Layer depth={0.3} name="sky">
          <Sky id="rb-sky" mode="dusk" f={f} x0={-900} x1={6000} sun={[4200, 200]} clouds={4} />
          <rect x={-900} y={-900} width={6900} height={2000} fill={C.slateBlue} opacity={0.55 * (1 - clear)} />
          {clear < 1 && <g opacity={1 - clear}><Rain f={f} n={120} x0={-900} x1={3000} opacity={0.4} /></g>}
          <Beam id="rb-sun" x={4200} y={160} w0={120} w1={900} h={900} color={C.glowWarm} o={0.25 * clear} />
        </Layer>
        <Layer depth={0.6} name="city">
          {/* a valley of companies: offices lighting green as they adopt AI */}
          {Array.from({ length: 26 }, (_, i) => {
            const x = -800 + i * 140 + rand(i, 1) * 40;
            const h = 160 + rand(i, 2) * 320;
            const lit = clamp((f - adopt + 30 - rand(i, 3) * 90) / 20);
            return (
              <g key={i}>
                <rect x={x} y={720 - h} width={120} height={h} fill={mixHex(C.slateBlue, C.nightTop, 0.3)} />
                {Array.from({ length: Math.floor(h / 40) * 3 }, (_, j) => (
                  <rect key={j} x={x + 12 + (j % 3) * 36} y={720 - h + 16 + Math.floor(j / 3) * 40} width={22} height={20} fill={lit > 0 && (j + i) % 3 ? C.gpuGreen : C.windowGlow} opacity={0.35 + 0.55 * (lit > 0 && (j + i) % 3 ? lit : 0.3)} />
                ))}
              </g>
            );
          })}
          <Hills y={760} color={C.hillShade} seed={7} amp={40} x0={-900} x1={6000} />
        </Layer>
        <Layer depth={0.92} name="roof">
          {/* a rooftop terrace: railing, planters and string lights */}
          <rect x={-900} y={640} width={2700} height={80} fill={C.stone} />
          {Array.from({ length: 30 }, (_, i) => <rect key={i} x={-880 + i * 90} y={540} width={10} height={100} fill={C.steelDark} />)}
          <rect x={-900} y={532} width={2700} height={14} rx={7} fill={C.steel} />
          {[-500, 300, 1500].map((x, i) => <g key={i}><rect x={x - 90} y={560} width={180} height={80} rx={8} fill={C.woodDark} /><Plant x={x} y={570} s={1.4} f={f} /></g>)}
          <path d={`M-900,300 Q-400,380 100,300 Q600,380 1100,300 Q1500,370 1800,300`} stroke={C.teeBlack} strokeWidth={3} fill="none" />
          {Array.from({ length: 24 }, (_, i) => {
            const x = -880 + i * 115;
            const seg = Math.floor((x + 900) / 500);
            const u = ((x + 900) % 500) / 500;
            const y = 300 + 80 * 4 * u * (1 - u) - (seg >= 4 ? 6 : 0);
            return <g key={i}><Glow id={`rb-b${i}`} x={x} y={y + 8} r={30} color={C.glowWarm} opacity={0.5 * clear} /><circle cx={x} cy={y + 8} r={7} fill={C.windowGlow} /></g>;
          })}
        </Layer>
        <Layer depth={0.85} name="plant">
          {/* the shipping yard for the new chips */}
          <rect x={1900} y={300} width={1600} height={420} fill={C.steelDark} />
          {Array.from({ length: 8 }, (_, i) => <rect key={i} x={1920 + i * 200} y={320} width={180} height={120} rx={6} fill={C.steel} />)}
          <path d="M1880,300 L2700,180 L3520,300 Z" fill={C.steel} />
          <PFloor id="rb-fl" y={720} x0={-900} x1={6000} depth={600} color={C.stone} dark={C.stoneDark} kind="tiles" cols={40} rows={6} vx={2700} />
        </Layer>
        <Layer depth={1} name="action">
          <Character design={JENSEN} act={jen} f={f} x={960} y={GY + 20} scale={TS} />
          {/* trucks loading crates of chips, a queue that never ends */}
          {f > roar - 40 && Array.from({ length: 6 }, (_, i) => {
            const x = 3800 - ((f - roar + 40) * 5 + i * 420) % 2400;
            return (
              <g key={i} transform={`translate(${x},${GY + 10})`}>
                <rect x={-150} y={-180} width={220} height={150} rx={8} fill={C.shirtWhite} />
                <rect x={70} y={-130} width={90} height={100} rx={12} fill={[C.teal, C.royalRed, C.mustard][i % 3]} />
                <rect x={92} y={-118} width={50} height={40} rx={6} fill={C.skyDayBottom} />
                <circle cx={-100} cy={-22} r={26} fill={C.teeBlack} />
                <circle cx={110} cy={-22} r={26} fill={C.teeBlack} />
                <g transform="translate(-40,-104) scale(0.4)"><GPUCard s={1} spin={f * 6} glow={0.5} /></g>
              </g>
            );
          })}
          {/* the valuation tower */}
          <g transform={`translate(4300,${GY})`}>
            <Glow id="rb-tg" x={0} y={-towerH / 2} r={600} color={C.gpuGreen} opacity={0.2 + 0.25 * (rings >= 4 ? 1 : 0)} />
            <Tower h={towerH} rings={rings} f={f} />
          </g>
          {/* fireworks on each record */}
          {[four, five].map((t0, j) => f > t0 && f < t0 + 140 && Array.from({ length: 4 }, (_, i) => {
            const t = clamp((f - t0 - i * 12) / 70);
            const cx = 3900 + i * 280;
            const cy = GY - 860 - j * 160 + (i % 2) * 120;
            return (
              <g key={`${j}${i}`} opacity={1 - t}>
                {Array.from({ length: 12 }, (_, q) => {
                  const a = (q / 12) * Math.PI * 2;
                  return <circle key={q} cx={cx + Math.cos(a) * 130 * t} cy={cy + Math.sin(a) * 130 * t} r={8} fill={[C.gpuGreen, C.mustard, C.screenGlow][q % 3]} />;
                })}
              </g>
            );
          }))}
          <Crowd f={f} x0={3300} x1={5400} y={GY + 140} rows={1} seed={111} s={1} cheer={0.3 + 0.6 * clamp((f - four) / 30)} dark={0.4} phones={0.4} />
        </Layer>
        <Layer depth={1.35} name="fg">
          <Plant x={-200} y={1220} s={2.2} f={f} />
          <g transform="translate(2000,1250)"><rect x={-200} y={-140} width={400} height={140} fill={C.woodLight} /><rect x={-200} y={-140} width={400} height={18} fill={C.wood} /></g>
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S37 spark (157)
const spK = (T: T) => moves([at(0, 960, 520, 1.15), at(T.find(157, "SpaceX") - 30, 1250, 480, 1.05, 70), at(T.find(157, "OpenAI") - 10, 3300, 540, 1.2, 30)]);
const Spark: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = spK(T);
  const GY = 900;
  const sx = T.find(157, "SpaceX");
  const oa = T.find(157, "OpenAI");
  const jw = walker(f, 20, sx - 20, 500, 1000, TS);
  const jen: Act = {
    seed: 911,
    expr: [[0, "happy"], [sx, "joy"], [oa, "proud"]],
    gest: [[0, "carry"], [sx, "present"], [sx + 80, "wave"], [oa, "present"]],
    look: [[0, 0.6, 0], [sx + 60, 0.4, -0.6], [oa, 0.6, 0]],
    turn: [[0, 0.4]],
  };
  const lift = clamp((f - sx - 60) / 200);
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="spark" dof={[[0, 1.1]]}>
        <Layer depth={0.3} name="sky">
          <Sky id="sp-sky" mode="day" f={f} x0={-900} x1={4600} sun={[300, 120]} clouds={6} />
          <Hills y={640} color={mixHex(C.woodLight, C.skyDayBottom, 0.3)} seed={11} amp={50} x0={-900} x1={2400} />
          <Skyline y={620} seed={121} color={mixHex(C.slateBlue, C.skyDayBottom, 0.45)} f={f} x0={2400} x1={4600} hmin={60} hmax={260} />
        </Layer>
        <Layer depth={0.85} name="sites">
          {/* the launch site: a rocket on its pad (plain white, no markings) */}
          <rect x={-900} y={640} width={3300} height={80} fill={C.woodLight} />
          <g transform={`translate(1500,${700 - 900 * E.inCubic(lift)})`}>
            {lift > 0 && <g><ellipse cx={0} cy={60} rx={60 + 40 * Math.sin(f / 2)} ry={140} fill={C.fire} opacity={0.85} /><ellipse cx={0} cy={40} rx={30} ry={80} fill={C.mustard} /></g>}
            <rect x={-46} y={-520} width={92} height={520} rx={20} fill={C.shirtWhite} />
            <path d="M-46,-500 Q0,-640 46,-500 Z" fill={C.shirtWhite} />
            <rect x={-46} y={-300} width={92} height={14} fill={C.steel} />
            <path d="M-46,-80 L-100,0 L-46,0 Z M46,-80 L100,0 L46,0 Z" fill={C.steelDark} />
            {Array.from({ length: 6 }, (_, i) => <rect key={i} x={-30 + (i % 2) * 40} y={-480 + i * 70} width={20} height={4} fill={C.steel} opacity={0.6} />)}
          </g>
          <g transform="translate(1700,700)">
            <rect x={0} y={-640} width={40} height={640} fill={C.royalRed} />
            {Array.from({ length: 16 }, (_, i) => <path key={i} d={`M0,${-i * 40} L40,${-i * 40 - 40}`} stroke={C.lacquer} strokeWidth={6} />)}
          </g>
          {lift > 0 && Array.from({ length: 14 }, (_, i) => <circle key={i} cx={1500 + (rand(i, 2) - 0.5) * 600 * lift} cy={700 - rand(i, 3) * 120} r={60 + 40 * lift} fill={C.shirtWhiteShade} opacity={0.6 * (1 - lift * 0.6)} />)}
          {/* the lab in the city */}
          <path fillRule="evenodd" d="M2400,-500 L4600,-500 L4600,720 L2400,720 Z M2700,60 L4300,60 L4300,460 L2700,460 Z" fill={C.wallCream} />
          <BigWindow id="sp-w" x={2700} y={60} w={1600} h={400} cols={5} rows={2} frame={C.steelDark} />
          <PFloor id="sp-fl" y={720} x0={-900} x1={4600} depth={600} color={C.stone} dark={C.stoneDark} kind="tiles" cols={36} rows={6} />
        </Layer>
        <Layer depth={1} name="action">
          {[EX.engineer3, EX.student2].map((d, i) => (
            <Character key={i} design={d} f={f} x={1150 + i * 230} y={GY + 20} scale={TS} facing={-1}
              act={{ seed: 912 + i, expr: [[0, "curious"], [sx, "joy"]], gest: [[0, "rest"], [sx - 10, i ? "cheer" : "handshake"], [sx + 80, "cheer"]], look: [[0, -0.7, 0], [sx + 80, 0.3, -0.7]], turn: [[0, -0.4]], hop: [sx + 6 + i * 10] }} />
          ))}
          <Character design={JENSEN} act={jen} f={f} x={f < oa - 30 ? jw.x : 3150} y={GY + 20} scale={TS} walk={f < sx ? jw.walk : undefined}
            rightProp={f < sx ? <g transform="translate(0,20)"><GoldBox s={0.25} glow={0.4} /></g> : undefined} />
          {f >= sx && f < oa - 30 && <g transform={`translate(1100,${GY - 160})`}><GoldBox s={0.3} glow={0.5} /></g>}
          {[EX.engineer1, EX.student3, EX.official2].map((d, i) => (
            <Character key={i} design={d} f={f} x={3500 + i * 230} y={GY + 20} scale={TS} facing={-1}
              act={{ seed: 920 + i, expr: [[0, "curious"], [oa + 20, "joy"]], gest: [[0, "rest"], [oa + 20 + i * 6, "cheer"]], look: [[0, -0.8, 0]], turn: [[0, -0.4]], hop: [oa + 24 + i * 8] }} />
          ))}
          {f >= oa - 30 && (
            <g transform={`translate(3330,${GY - 140})`}>
              <rect x={-110} y={0} width={220} height={140} fill={C.woodDark} />
              <g transform="translate(0,-2)"><GoldBox s={0.3} glow={0.6} /></g>
            </g>
          )}
        </Layer>
        <Layer depth={1.35} name="fg">
          <rect x={-900} y={1100} width={5500} height={300} fill={C.steelDark} />
          {Array.from({ length: 30 }, (_, i) => <rect key={i} x={-880 + i * 190} y={1060} width={12} height={120} fill={C.mustard} />)}
          <rect x={-900} y={1060} width={5500} height={12} fill={C.mustard} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S38 scale (158-160)
const scK = (T: T) =>
  moves([
    at(0, 960, 470, 1.05),
    at(30, 860, 500, 1.14, Math.max(60, T.find(158, "net") - 50)),
    at(T.find(158, "net") - 10, 1150, 470, 1.15, 50),
    at(T.s(159) - 10, 3300, 460, 1.0, 40),
    at(T.find(159, "research") - 20, 3500, 520, 1.2, 50),
    at(T.s(160) - 6, 5600, 520, 1.25, 40),
  ]);

const Scale: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = scK(T);
  const GY = 900;
  const rev = T.find(158, "revenue");
  const net = T.find(158, "net");
  const emp = T.s(159);
  const rnd = T.find(159, "research");
  const fortune = T.s(160);
  // the piles build while each figure is spoken
  const revH = clamp((f - Math.min(rev - 60, T.find(158, "brought") - 10)) / Math.max(80, rev + 20 - T.find(158, "brought")));
  const netH = clamp((f - Math.min(net - 30, T.find(158, "120") - 10)) / Math.max(80, net + 50 - T.find(158, "120")));
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="scale" dof={[[0, 1.1]]}>
        <Layer depth={0.45} name="hall">
          <rect x={-900} y={-600} width={7900} height={1400} fill={C.nightTop} />
          <SpotRig x0={-500} x1={6500} y={-320} n={16} f={f} color={C.glowWarm} />
          <Haze id="sc-h" y0={100} y1={720} color={C.glowWarm} o={0.12} x0={-900} x1={7000} />
          {/* backdrop: tall light panels and a raised stage */}
          {Array.from({ length: 30 }, (_, i) => (
            <g key={i}>
              <rect x={-860 + i * 260} y={-300} width={180} height={860} rx={12} fill={C.stageMid} />
              <rect x={-840 + i * 260} y={-280} width={140} height={820} rx={8} fill={C.glowWarm} opacity={0.08 + 0.06 * Math.sin(f / 50 + i)} />
            </g>
          ))}
          <rect x={-900} y={600} width={8000} height={120} fill={C.stageMid} />
          <rect x={-900} y={600} width={8000} height={10} fill={C.brass} />
          <PFloor id="sc-fl" y={720} x0={-900} x1={7000} depth={600} color={C.stageMid} dark={C.stageDark} kind="tiles" cols={50} rows={6} vx={3000} />
        </Layer>
        <Layer depth={1} name="stage">
          {/* two mountains of coins: revenue, then profit */}
          {[{ x: 640, h: revH, rows: 5 }, { x: 1380, h: netH, rows: 4 }].map((m, j) => (
            <g key={j} transform={`translate(${m.x},${GY - 40})`}>
              <LightPool id={`sc-lp${j}`} x={0} y={0} rx={340} ry={50} color={C.mustard} o={0.4 * m.h} />
              {Array.from({ length: m.rows }, (_, r) => Array.from({ length: m.rows - r }, (_, c) => {
                const idx = r * m.rows + c;
                const t = clamp(m.h * (m.rows + 1) - r - c * 0.15);
                return (
                  <g key={`${r}-${c}`} transform={`translate(${(c - (m.rows - r - 1) / 2) * 74},${-r * 64 - (1 - t) * 40})`} opacity={t}>
                    <CoinStack n={5 + ((idx * 7) % 3)} r={30} />
                  </g>
                );
              }))}
              <Glow id={`sc-g${j}`} x={0} y={-200} r={360} color={C.mustard} opacity={0.3 * m.h} />
            </g>
          ))}
          {/* the globe of employees: 38 pins, crowds at their feet, lab coats everywhere */}
          <g transform={`translate(3300,${GY - 460})`} opacity={clamp((f - emp + 40) / 30)}>
            <circle r={300} fill={C.screenBlue} />
            <circle r={300} fill={C.nightTop} opacity={0.3} />
            {Array.from({ length: 6 }, (_, i) => <ellipse key={i} cx={0} cy={0} rx={Math.abs(Math.cos((f / 4 + i * 30) * Math.PI / 180)) * 300} ry={300} fill="none" stroke={C.screenGlow} strokeWidth={2} opacity={0.3} />)}
            {Array.from({ length: 38 }, (_, i) => {
              const a = rand(i, 1) * Math.PI * 2;
              const r = Math.sqrt(rand(i, 2)) * 270;
              const t = clamp((f - emp - i * 3) / 14);
              return (
                <g key={i} transform={`translate(${Math.cos(a) * r},${Math.sin(a) * r * 0.9}) scale(${t})`}>
                  <path d="M0,0 L-10,-24 A12,12 0 1 1 10,-24 Z" fill={C.royalRed} />
                  <circle cx={0} cy={-28} r={5} fill={C.shirtWhite} />
                </g>
              );
            })}
          </g>
          {Array.from({ length: 22 }, (_, i) => {
            const coat = i % 4 !== 0;
            const x = 2500 + i * 75;
            const show = clamp((f - emp - 20 - i * 3) / 16);
            const toCoat = coat ? clamp((f - rnd - i * 2) / 20) : 0;
            return (
              <g key={i} transform={`translate(${x},${GY + 40 - (i % 2) * 30}) scale(${show})`}>
                <ellipse cx={0} cy={4} rx={22} ry={6} fill="#000" opacity={0.2} />
                <rect x={-18} y={-80} width={36} height={60} rx={14} fill={mixHex([C.teal, C.mustard, C.royalRed, C.navyCloth][i % 4], C.shirtWhite, toCoat)} />
                <rect x={-12} y={-24} width={10} height={24} fill={C.navyCloth} />
                <rect x={2} y={-24} width={10} height={24} fill={C.navyCloth} />
                <circle cx={0} cy={-104} r={24} fill={[C.skinGold[1], C.skinPeach[1], C.skinTan[1], C.skinDeep[1]][i % 4]} />
                <circle cx={-8} cy={-106} r={5} fill={C.ink} />
                <circle cx={8} cy={-106} r={5} fill={C.ink} />
                {toCoat > 0.5 && <rect x={-20} y={-70} width={8} height={30} fill={C.screenGlow} />}
              </g>
            );
          })}
          {/* the personal fortune: he shrugs it off and points to the work */}
          <Character design={JENSEN} f={f} x={5400} y={GY + 20} scale={TS}
            act={{ seed: 931, expr: [[0, "happy"], [fortune + 20, "proud"], [fortune + 80, "happy"]], gest: [[0, "hips"], [fortune + 10, "shrug"], [fortune + 90, "point"]], look: [[0, 0.6, 0], [fortune + 90, 0.9, -0.4]], turn: [[0, 0.3]] }} />
          <Pop f={f} at={fortune - 10} x={5830} y={GY - 20} cfg={SPR.bouncy}>
            <g>
              <Glow id="sc-v" x={0} y={-160} r={320} color={C.mustard} opacity={0.45} />
              <rect x={-200} y={-360} width={400} height={360} rx={18} fill={C.steelDark} />
              <rect x={-180} y={-340} width={360} height={320} rx={12} fill={C.steel} />
              <circle cx={0} cy={-180} r={110} fill={C.steelDark} />
              <circle cx={0} cy={-180} r={80} fill={C.steel} />
              {Array.from({ length: 6 }, (_, i) => <rect key={i} x={-6} y={-260} width={12} height={160} rx={6} fill={C.steelDark} transform={`rotate(${i * 30 + f / 3},0,-180)`} />)}
              <g transform="translate(-260,0)"><CoinStack n={10} r={30} /></g>
              <g transform="translate(260,0)"><CoinStack n={12} r={30} /></g>
            </g>
          </Pop>
        </Layer>
        <Layer depth={1.35} name="fg">
          <Crowd f={f} x0={-900} x1={7000} y={1200} rows={1} seed={131} s={1.4} cheer={0.3} dark={0.7} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S39 rivalry (161-163)
const rlK = (T: T) =>
  moves([
    at(0, 960, 500, 1.15),
    at(T.s(162) - 6, 960, 440, 0.95, 50),
    at(T.s(163) - 6, 960, 520, 1.2, 50),
    at(T.find(163, "lawmakers") - 10, 1250, 480, 1.1, 60),
    at(T.find(163, "overseas") - 20, 1500, 430, 1.0, 70),
  ]);

const Rivalry: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = rlK(T);
  const GY = 900;
  const tug = T.s(162);
  const barred = T.find(163, "barred");
  const probe = T.find(163, "lawmakers");
  const ships = T.find(163, "overseas");
  const pull = 30 * Math.sin((f - tug) / 40) * clamp((f - tug) / 30);
  const jen: Act = {
    seed: 941,
    expr: [[0, "earnest"], [tug, "nervous"], [barred, "sad"], [probe, "nervous"]],
    gest: [[0, "show"], [tug, "hold"], [barred, "show"], [probe, "think"]],
    look: [[0, 0, 0], [tug, -0.8, 0], [tug + 60, 0.8, 0], [barred, 0.5, 0.4], [probe, 0.7, -0.2]],
    turn: [[0, 0]],
  };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="riv" dof={[[0, 1.1]]}>
        <Layer depth={0.3} name="sky">
          <Sky id="rl-sky" mode="dusk" f={f} x0={-900} x1={3200} sun={[960, 260]} clouds={5} />
          {/* left: a white dome on columns; right: a tiered red pavilion */}
          <g transform="translate(220,640)">
            <rect x={-380} y={-140} width={760} height={140} fill={C.shirtWhiteShade} />
            {Array.from({ length: 10 }, (_, i) => <rect key={i} x={-350 + i * 76} y={-130} width={22} height={130} fill={C.shirtWhite} />)}
            <rect x={-220} y={-220} width={440} height={80} fill={C.shirtWhite} />
            <path d="M-200,-220 Q-200,-440 0,-450 Q200,-440 200,-220 Z" fill={C.shirtWhite} />
            <rect x={-20} y={-500} width={40} height={60} fill={C.shirtWhite} />
          </g>
          <g transform="translate(1750,640)"><Temple x={0} y={0} s={1.4} f={f} /></g>
          <Haze id="rl-h" y0={300} y1={700} color={C.duskBottom} o={0.3} />
          <rect x={-900} y={640} width={4100} height={300} fill={C.hillShade} />
        </Layer>
        <Layer depth={1} name="tug">
          {/* the tug of war over a chip */}
          <g transform={`translate(${pull},0)`}>
            <path d={`M-200,${GY - 190} L2100,${GY - 190}`} stroke={C.woodLight} strokeWidth={16} />
          </g>
          {[EX.official, EX.investor2].map((d, i) => (
            <Character key={i} design={d} f={f} x={140 + i * 200 + pull} y={GY + 20} scale={TS}
              act={{ seed: 950 + i, expr: [[0, "angry"]], gest: [[0, "paddle"]], look: [[0, 0.8, 0]], turn: [[0, 0.5]], lean: [[0, -14]] }} />
          ))}
          {[EX.engineer1, EX.official2].map((d, i) => (
            <Character key={i} design={d} f={f} x={1780 - i * 200 + pull} y={GY + 20} scale={TS} facing={-1}
              act={{ seed: 955 + i, expr: [[0, "angry"]], gest: [[0, "paddle"]], look: [[0, -0.8, 0]], turn: [[0, -0.5]], lean: [[0, 14]] }} />
          ))}
          <Character design={JENSEN} act={jen} f={f} x={960} y={GY + 20} scale={TS} rightProp={<g transform="translate(0,6)"><Chip s={0.42} glow={0.5} /></g>} />
          {/* export rules: a barrier gate drops over a crate of top chips */}
          <Pop f={f} at={barred - 20} x={640} y={GY - 20} cfg={SPR.bouncy} out={ships + 40}>
            <g>
              <rect x={-90} y={-140} width={180} height={140} fill={C.woodLight} />
              <rect x={-90} y={-140} width={180} height={16} fill={C.wood} />
              <g transform="translate(0,-170)"><Chip s={0.45} glow={0.6} /></g>
              <rect x={-160} y={-260} width={22} height={260} fill={C.steelDark} />
              <g transform={`translate(-150,-240) rotate(${tween(f, barred, barred + 30, -80, 0, E.outBack)})`}>
                <rect x={0} y={-14} width={340} height={28} rx={8} fill={C.shirtWhite} />
                {[0, 1, 2, 3].map((i) => <rect key={i} x={30 + i * 80} y={-14} width={40} height={28} fill={C.royalRed} />)}
              </g>
            </g>
          </Pop>
          {/* investigators with magnifiers */}
          {[EX.official, EX.investor1].map((d, i) => (
            <Pop key={i} f={f} at={probe + i * 10} x={2000 + i * 220} y={GY + 20} cfg={SPR.snap} out={T.e(163) + 30}>
              <Character design={d} f={f} x={0} y={0} scale={TS} facing={-1}
                act={{ seed: 960 + i, expr: [[0, "scheming"]], gest: [[0, "hold"]], look: [[0, -0.6, 0.3]], turn: [[0, -0.4]] }}
                rightProp={<g><circle cx={0} cy={-40} r={30} fill={C.skyDayBottom} opacity={0.4} /><circle cx={0} cy={-40} r={30} fill="none" stroke={C.brassDark} strokeWidth={8} /><rect x={-5} y={-10} width={10} height={40} fill={C.woodDark} /></g>} />
            </Pop>
          ))}
          {/* overseas networks: a dotted map route with little boxes slipping along it */}
          {f > ships - 10 && (
            <g opacity={clamp((f - ships + 10) / 20)}>
              <path d={`M400,${GY - 620} Q1300,${GY - 900} 2400,${GY - 600}`} stroke={C.shirtWhite} strokeWidth={6} strokeDasharray="14 14" fill="none" opacity={0.7} />
              {Array.from({ length: 5 }, (_, i) => {
                const t = (((f - ships) / 160 + i / 5) % 1);
                const x = 400 + 2000 * t;
                const y = GY - 620 - Math.sin(t * Math.PI) * 220 + 20 * t;
                return <g key={i} transform={`translate(${x},${y})`}><rect x={-24} y={-18} width={48} height={36} rx={4} fill={C.woodLight} /><rect x={-24} y={-18} width={48} height={8} fill={C.wood} /></g>;
              })}
            </g>
          )}
        </Layer>
        <Layer depth={1.35} name="fg">
          {Array.from({ length: 10 }, (_, i) => <Tree key={i} x={-700 + i * 420} y={1520} s={1.3} f={f} seed={i + 40} />)}
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S40 crisis (164-167)
const crK = (T: T) =>
  moves([
    at(0, 960, 520, 1.0),
    at(50, 900, 540, 1.18, Math.min(200, T.s(165) - 70)),
    at(T.s(165) - 6, 1200, 460, 1.1, 60),
    at(T.find(165, "investigating") - 20, 1500, 420, 1.0, 60),
    at(T.s(166) - 6, 760, 560, 1.45, 50),
    at(T.find(166, "apologizing") - 10, 620, 600, 1.75, 60),
    at(T.s(167) - 6, 960, 540, 1.15, 60),
  ]);

const Crisis: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = crK(T);
  const GY = 900;
  const reports = T.s(165);
  const probe = T.find(165, "investigating");
  const mail = T.find(166, "email");
  const sorry = T.find(166, "apologizing");
  const resign = T.find(167, "resigned");
  const forfeit = T.find(167, "forfeited");
  const offJacket = resign + 20;
  const jw = walker(f, forfeit + 30, forfeit + 200, 760, 1500, TS);
  const leaving = f >= forfeit + 30;
  const jen: Act = {
    seed: 971,
    expr: [[0, "sad"], [reports, "shocked"], [reports + 80, "nervous"], [mail, "earnest"], [sorry, "sad"], [resign, "tired"], [forfeit, "sad"]],
    gest: [[0, "think"], [reports, "rest"], [mail - 10, "type"], [sorry, "chest"], [resign, "sides"], [offJacket + 30, "rest"]],
    look: [[0, 0.5, 0.4], [reports, 0.8, -0.4], [mail, 0.3, 0.5], [sorry, 0.6, 0.6], [resign, 0, 0.3]],
    turn: [[0, 0.4], [leaving ? forfeit + 30 : 99999, 0.5]],
    lean: [[0, 6], [sorry, 14], [resign, 4]],
  };
  const seated = f < resign;
  const design = f < offJacket ? JENSEN : JENSEN_HOME;
  const jx = leaving ? jw.x : 760;
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="cri" dof={[[0, 1.3]]}>
        <Layer depth={0.3} name="night">
          <Sky id="cr-sky" mode="storm" f={f} x0={-900} x1={3200} sun={[1600, 160]} />
          <Skyline y={680} seed={141} color={shade(C.nightTop, 0.05)} f={f} x0={-900} x1={3200} hmin={60} hmax={240} lit />
          <Rain f={f} n={140} x0={-900} x1={3200} opacity={0.45} />
        </Layer>
        <Layer depth={0.85} name="study">
          <path fillRule="evenodd" d="M-900,-500 L3100,-500 L3100,720 L-900,720 Z M1100,40 L2500,40 L2500,500 L1100,500 Z" fill={shade(C.wallBlue, -0.5)} />
          <BigWindow id="cr-w" x={1100} y={40} w={1400} h={460} cols={4} rows={2} frame={C.teeBlack} />
          <Shelf x={-300} y={120} w={520} color={C.woodDark}><Books x={-240} y={0} n={11} s={0.95} seed={12} /></Shelf>
          <Shelf x={-300} y={330} w={520} color={C.woodDark}><Books x={-240} y={0} n={8} s={0.95} seed={14} /></Shelf>
          {/* a lamp pool: the only warm light */}
          <PendantLamp id="cr-pl" x={700} y={-300} f={f} color={C.mustard} len={360} />
          <PFloor id="cr-fl" y={720} x0={-900} x1={3100} depth={600} color={shade(C.floor, -0.45)} dark={shade(C.floorDark, -0.4)} kind="boards" />
          {/* a coat stand, waiting */}
          <g transform="translate(2750,720)">
            <rect x={-8} y={-520} width={16} height={520} fill={C.woodDark} />
            <path d="M-80,0 L0,-40 L80,0" stroke={C.woodDark} strokeWidth={14} fill="none" />
            <path d="M-50,-500 L0,-470 L50,-500" stroke={C.woodDark} strokeWidth={10} fill="none" />
          </g>
        </Layer>
        <Layer depth={1} name="desk">
          <LightPool id="cr-lp" x={760} y={GY - 40} rx={420} ry={70} color={C.glowWarm} o={0.4} />
          <Character design={design} act={jen} f={f} x={jx} y={seated ? seatY(GY - 150, TS) : GY + 20} scale={TS} legs={!seated} walk={leaving ? jw.walk : undefined} facing={leaving ? 1 : 1} />
          <Table3D x={760} y={GY - 40} w={900} d={110} h={200} color={C.woodDeep} top={C.woodDark}>
            {/* laptop */}
            <g transform="translate(120,-40)">
              <path d="M-110,0 L110,0 L130,12 L-130,12 Z" fill={C.steel} />
              <rect x={-100} y={-140} width={200} height={140} rx={8} fill={C.steelDark} />
              <rect x={-90} y={-130} width={180} height={120} fill={C.screenBlue} />
              <Glow id="cr-lap" x={0} y={-70} r={220} color={C.screenGlow} opacity={0.35} />
            </g>
            {/* the family photo */}
            <g transform="translate(-300,-40)">
              <rect x={-60} y={-110} width={120} height={110} rx={6} fill={C.brass} />
              <rect x={-50} y={-100} width={100} height={90} fill={C.skyDayBottom} />
              {[[-24, C.skinGold[1], C.hairBlack], [6, C.skinPeach[1], C.hairBrown], [26, C.skinGold[1], C.hairBlack]].map(([x, sk, h], i) => (
                <g key={i}><circle cx={x as number} cy={-62 + (i === 2 ? 6 : 0)} r={i === 2 ? 10 : 13} fill={sk as string} /><path d={`M${(x as number) - 13},${-66} Q${x},${-84} ${(x as number) + 13},${-66}`} fill={h as string} /><rect x={(x as number) - 12} y={-48} width={24} height={34} rx={8} fill={[C.teeBlack, C.sage, C.mustard][i]} /></g>
              ))}
              <Glow id="cr-ph" x={0} y={-60} r={120} color={C.glowWarm} opacity={0.3 * clamp((f - sorry) / 30)} />
            </g>
            {/* the jacket, folded on the desk after he takes it off */}
            {f >= offJacket && (
              <g transform="translate(-60,-30)">
                <path d="M-80,0 L80,0 L70,-40 L-70,-40 Z" fill={C.teeBlack} />
                <path d="M-70,-40 L-30,-60 L30,-60 L70,-40" fill={C.teeBlackShade} />
                <path d="M0,-60 L0,0" stroke={C.steel} strokeWidth={3} />
              </g>
            )}
          </Table3D>
          {/* the news breaks: phones buzzing with alerts */}
          {f > reports - 10 && f < mail && Array.from({ length: 7 }, (_, i) => {
            const t = clamp((f - reports - i * 10) / 20);
            const x = 1250 + (i % 4) * 230;
            const y = 200 + Math.floor(i / 4) * 230 + 6 * Math.sin(f / 3 + i);
            return (
              <g key={i} transform={`translate(${x},${y}) scale(${t}) rotate(${(i % 2 ? 4 : -4)})`} opacity={1 - clamp((f - mail + 30) / 30)}>
                <rect x={-50} y={-90} width={100} height={180} rx={16} fill={C.teeBlack} />
                <rect x={-42} y={-78} width={84} height={150} rx={8} fill={C.screenBlue} />
                {[0, 1, 2].map((j) => <rect key={j} x={-34} y={-60 + j * 40} width={68} height={28} rx={6} fill={C.shirtWhite} opacity={0.85} />)}
                <circle cx={44} cy={-84} r={16} fill={C.royalRed} />
              </g>
            );
          })}
          {/* the investigation: magnifier over a data center */}
          <Pop f={f} at={probe - 10} x={2350} y={GY - 360} cfg={SPR.bouncy} out={mail}>
            <g>
              <g transform="scale(0.5)">{[0, 1, 2].map((i) => <Rack key={i} x={-220 + i * 220} y={300} f={f} seed={i + 70} h={500} />)}</g>
              <circle cx={40} cy={-20} r={110} fill={C.skyDayBottom} opacity={0.25} />
              <circle cx={40} cy={-20} r={110} fill="none" stroke={C.brassDark} strokeWidth={16} />
              <rect x={120} y={60} width={30} height={140} rx={12} fill={C.woodDark} transform="rotate(-40,120,60)" />
            </g>
          </Pop>
          {/* the apology email goes out to everyone */}
          {f > mail + 40 && f < resign && Array.from({ length: 14 }, (_, i) => {
            const t = clamp((f - mail - 40 - i * 6) / 70);
            if (t <= 0 || t >= 1) return null;
            return (
              <g key={i} transform={`translate(${880 + t * (600 + i * 90)},${GY - 240 - Math.sin(t * Math.PI) * (200 + i * 12)})`} opacity={1 - t}>
                <rect x={-26} y={-18} width={52} height={36} rx={4} fill={C.shirtWhite} />
                <path d="M-26,-18 L0,4 L26,-18" stroke={C.steel} strokeWidth={3} fill="none" />
              </g>
            );
          })}
          {/* forfeited stock: coin stacks fading to dust */}
          <Pop f={f} at={forfeit - 30} x={1300} y={GY - 60} cfg={SPR.bouncy}>
            <g opacity={1 - clamp((f - forfeit) / 60)}>
              {[0, 1, 2, 3].map((i) => <g key={i} transform={`translate(${i * 70},${-clamp((f - forfeit) / 60) * 40 * i})`}><CoinStack n={6 + i * 2} r={26} /></g>)}
            </g>
          </Pop>
          {f > forfeit && <Dust f={f} x0={1250} x1={1600} y0={GY - 400} y1={GY - 40} n={24} color={C.mustard} o={0.6 * (1 - clamp((f - forfeit - 120) / 60))} />}
        </Layer>
        <Layer depth={1.35} name="fg">
          <rect x={-900} y={-600} width={300} height={2000} fill={C.teeBlack} />
          <Curtain x={-620} y={-400} w={300} h={1600} color={shade(C.navyCloth, -0.2)} f={f} seed={7} tie={false} />
          <Plant x={2300} y={1220} s={2.4} f={f} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S41 return (168-170)
const reK = (T: T) =>
  moves([
    at(0, 960, 500, 1.05),
    at(T.find(168, "unanimously") - 10, 1150, 470, 1.15, 50),
    at(T.find(168, "officials") - 10, 1500, 480, 1.25, 50),
    at(T.s(169) - 6, 960, 420, 1.0, 50),
    at(T.s(170) - 6, 760, 560, 1.45, 50),
    at(T.find(170, "cut") - 6, 740, 570, 1.6, Math.max(40, T.find(170, "compliance") - T.find(170, "cut") - 12)),
    at(T.find(170, "compliance") - 10, 960, 500, 1.1, 60),
  ]);

const Return: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = reK(T);
  const GY = 900;
  const vote = T.find(168, "unanimously");
  const clear = T.find(168, "risk");
  const jump = T.s(169);
  const dollar = T.find(170, "$1");
  const comp = T.find(170, "compliance");
  const jacketOn = vote + 40;
  const jen: Act = {
    seed: 981,
    expr: [[0, "nervous"], [vote + 10, "shocked"], [vote + 60, "happy"], [jump, "joy"], [dollar, "earnest"], [comp, "proud"]],
    gest: [[0, "clasp"], [vote + 10, "chest"], [vote + 80, "rest"], [jump, "cheer"], [dollar - 10, "show"], [comp, "explain"]],
    look: [[0, 0.8, 0], [vote, 0.8, -0.3], [jump, 0.2, -0.6], [dollar, 0.3, 0.2], [comp, 0.6, 0]],
    turn: [[0, 0.4]],
    hop: [jump + 4],
    gesticulate: [[comp + 20, T.e(170)]],
  };
  const board: CharacterDesign[] = [EX.investor1, EX.official2, EX.investor3, EX.official, EX.investor2];
  const up = clamp((f - jump) / 90);
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="ret" dof={[[0, 1.2]]}>
        <Layer depth={0.3} name="out">
          <Sky id="re-sky" mode="day" f={f} x0={-900} x1={3200} sun={[2000, 140]} clouds={5} />
          <Skyline y={640} seed={151} color={mixHex(C.slateBlue, C.skyDayBottom, 0.45)} f={f} x0={-900} x1={3200} hmin={80} hmax={320} />
          <Haze id="re-h" y0={300} y1={680} color={C.skyDayBottom} o={0.3} />
        </Layer>
        <Layer depth={0.85} name="room">
          <path fillRule="evenodd" d="M-900,-500 L3100,-500 L3100,720 L-900,720 Z M-500,20 L2600,20 L2600,460 L-500,460 Z" fill={C.woodDark} />
          <BigWindow id="re-w" x={-500} y={20} w={3100} h={440} cols={8} rows={1} frame={C.teeBlack} />
          {/* the market screen */}
          <g transform="translate(2850,250)">
            <rect x={-200} y={-150} width={400} height={300} rx={10} fill={C.teeBlack} />
            <polyline points={Array.from({ length: 16 }, (_, i) => `${-180 + i * 24},${60 - (i > 11 ? (i - 11) * 34 * up : 0) + 8 * Math.sin(i)}`).join(" ")} stroke={up > 0 ? C.tickerGreen : C.steel} strokeWidth={8} fill="none" />
          </g>
          <PFloor id="re-fl" y={720} x0={-900} x1={3100} depth={600} color={C.rugGold} dark={shade(C.rugGold, -0.3)} kind="carpet" cols={30} />
        </Layer>
        <Layer depth={1} name="table">
          {board.map((d, i) => (
            <Character key={i} design={d} f={f} x={1100 + i * 230} y={seatY(GY - 160, 1.15)} scale={1.15} legs={false} facing={-1}
              act={{ seed: 990 + i, expr: [[0, "neutral"], [vote + i * 4, "earnest"], [clear, "happy"]], gest: [[0, "clasp"], [vote + i * 6, "raise"], [vote + 120, "clasp"]], look: [[0, -0.7, 0]], turn: [[0, -0.4]] }} />
          ))}
          <Table3D x={1560} y={GY - 50} w={1300} d={110} h={200} color={C.woodDeep} top={C.lacquer}>
            {[-420, 0, 420].map((x) => <g key={x} transform={`translate(${x},-40)`}><Papers s={0.6} rot={x / 60} /></g>)}
          </Table3D>
          <Character design={f < jacketOn ? JENSEN_HOME : JENSEN} act={jen} f={f} x={760} y={GY + 20} scale={TS} />
          {/* the jacket goes back on: a quick swirl */}
          {f > jacketOn - 20 && f < jacketOn + 20 && <Glow id="re-sw" x={760} y={GY - 260} r={220} color={C.shirtWhite} opacity={0.6 * (1 - Math.abs(f - jacketOn) / 20)} />}
          {/* officials: all clear */}
          <Pop f={f} at={clear - 30} x={2400} y={GY + 20} cfg={SPR.snap} out={jump + 20}>
            <Character design={EX.official} f={f} x={0} y={0} scale={TS} facing={-1}
              act={{ seed: 999, expr: [[0, "earnest"], [20, "happy"]], gest: [[0, "rest"], [10, "show"]], look: [[0, -0.8, 0]], turn: [[0, -0.4]] }} />
          </Pop>
          <g transform={`translate(2400,${GY - 480})`}><Check f={f} at={clear} s={1.2} /></g>
          {/* shares leap: a big green arrow up */}
          <g transform={`translate(1500,${GY - 200 - 520 * E.outCubic(up)})`} opacity={up > 0 ? 1 - clamp((f - jump - 150) / 40) : 0}>
            <path d="M-60,300 L60,300 L60,0 L130,0 L0,-160 L-130,0 L-60,0 Z" fill={C.tickerGreen} />
          </g>
          {/* salary of one coin */}
          <Pop f={f} at={dollar - 10} x={520} y={GY - 430} cfg={SPR.bouncy} out={comp}>
            <g>
              <ellipse cx={0} cy={30} rx={100} ry={24} fill={C.shirtWhite} />
              <g transform="translate(0,4)"><Coin r={34} spin={f / 6} /></g>
            </g>
          </Pop>
          {/* compliance: binders and a shield */}
          <Pop f={f} at={comp - 6} x={470} y={GY - 470} cfg={SPR.bouncy}>
            <g>
              <path d="M0,-120 L100,-80 Q100,40 0,100 Q-100,40 -100,-80 Z" fill={C.steelBlue} />
              <path d="M0,-90 L70,-60 Q70,30 0,70 Q-70,30 -70,-60 Z" fill={C.screenBlue} />
              <path d="M-30,-6 L-6,20 L36,-30" stroke={C.shirtWhite} strokeWidth={12} fill="none" strokeLinecap="round" />
              {[0, 1, 2, 3].map((i) => <rect key={i} x={-300 + i * 40} y={-60} width={34} height={140} rx={4} fill={[C.royalRed, C.teal, C.mustard, C.navyCloth][i]} />)}
            </g>
          </Pop>
        </Layer>
        <Layer depth={1.35} name="fg">
          <Plant x={-200} y={1220} s={2.4} f={f} />
          <Plant x={2300} y={1220} s={2.2} f={f} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S42 recap gallery (171-176)
const FRAMES = [
  { x: 960, when: 172 },
  { x: 2560, when: 173 },
  { x: 4160, when: 174 },
  { x: 5760, when: 175 },
  { x: 7360, when: 176 },
];
const gaK = (T: T) =>
  moves([
    at(0, 960, 480, 0.8),
    at(30, 960, 470, 0.9, Math.max(60, T.s(FRAMES[0].when) - 50)),
    ...FRAMES.flatMap((fr, i) => {
      const a = T.s(fr.when) - (i ? 30 : 10);
      const land = a + (i ? 50 : 70);
      const next = i + 1 < FRAMES.length ? T.s(FRAMES[i + 1].when) - 30 : T.find(176, "caught") - 10;
      // after landing on a frame, keep creeping in on it until the walk to the next
      return [at(a, fr.x, 420, 1.12, i ? 50 : 70), ...(next - land > 90 ? [at(land + 10, fr.x + 10, 440, 1.17, next - land - 20)] : [])];
    }),
    at(T.find(176, "caught") - 10, 7360, 440, 0.95, 60),
  ]);

const Gallery: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = gaK(T);
  const GY = 940;
  const W = 1000;
  const H = 600;
  const FY = 140;
  // present-day Jensen walks the gallery, a step behind the camera
  const legs = FRAMES.map((fr, i) => walker(f, T.s(fr.when) - 40, T.s(fr.when) + 40, i ? FRAMES[i - 1].x + 560 : 300, fr.x + 560, TS));
  const cur = FRAMES.reduce((a, fr, i) => (f >= T.s(fr.when) - 40 ? i : a), -1);
  const jx = cur < 0 ? 300 : legs[cur].x;
  const jen: Act = {
    seed: 1001,
    expr: [[0, "earnest"], [T.s(172), "happy"], [T.s(173), "proud"], [T.s(174), "sad"], [T.s(174) + 120, "happy"], [T.s(175), "proud"], [T.s(176), "joy"]],
    gest: [[0, "fold"], [T.s(172) + 40, "clasp"], [T.s(173) + 40, "hips"], [T.s(174) + 40, "chest"], [T.s(175) + 40, "fold"], [T.s(176) + 40, "present"]],
    look: [[0, -0.6, -0.5]],
    turn: [[0, -0.3]],
  };
  const scene = (i: number) => {
    const local = f;
    switch (i) {
      case 0:
        return (
          <g>
            <Sky id="g0-sky" mode="day" f={local} x0={-600} x1={600} sun={[300, -200]} clouds={3} />
            <Hills y={60} color={C.hill} seed={3} amp={40} x0={-600} x1={600} />
            <rect x={-600} y={100} width={1200} height={300} fill={C.grass} />
            <g transform="translate(260,90)"><rect x={-90} y={-120} width={180} height={120} fill={C.brick} /><path d="M-110,-120 L0,-200 L110,-120 Z" fill={C.lacquer} /></g>
            <Character design={JENSEN_KID} f={local} x={-80} y={260} scale={1.0}
              act={{ seed: 1010, expr: [[0, "nervous"]], gest: [[0, "carry"]], look: [[0, 0.6, 0]], turn: [[0, 0.4]] }}
              rightProp={<g transform="translate(0,40)"><rect x={-40} y={-40} width={80} height={60} rx={8} fill={C.brownCloth} /><rect x={-14} y={-52} width={28} height={14} rx={6} fill="none" stroke={C.woodDark} strokeWidth={5} /></g>} />
          </g>
        );
      case 1:
        return (
          <g>
            <rect x={-600} y={-400} width={1200} height={800} fill={C.teal} />
            <rect x={-600} y={100} width={1200} height={300} fill={C.floor} />
            {Array.from({ length: 12 }, (_, j) => <rect key={j} x={-600 + j * 100} y={100} width={50} height={300} fill={C.shirtWhite} opacity={0.15} />)}
            <rect x={-500} y={-40} width={500} height={140} fill={C.steel} />
            {Array.from({ length: 6 }, (_, j) => <ellipse key={j} cx={-440 + j * 70} cy={-50 - j * 6} rx={40} ry={8} fill={C.shirtWhite} />)}
            <Character design={JENSEN_DINER} f={local} x={-180} y={280} scale={1.0}
              act={{ seed: 1011, expr: [[0, "earnest"], [T.s(173) + 60, "happy"]], gest: [[0, "wash"]], look: [[0, 0.2, 0.6]], turn: [[0, 0.2]] }} />
            <Steam x={-260} y={-60} f={local} s={0.8} />
          </g>
        );
      case 2:
        return (
          <g>
            <rect x={-600} y={-400} width={1200} height={800} fill={C.woodLight} />
            <rect x={-600} y={-400} width={1200} height={260} fill={mixHex(C.duskTop, C.skyDayBottom, 0.4)} />
            <rect x={-600} y={100} width={1200} height={300} fill={C.rugRed} />
            <Character design={JENSEN_90S_SUIT} f={local} x={-170} y={280} scale={1.0}
              act={{ seed: 1012, expr: [[0, "earnest"]], gest: [[0, "handshake"]], look: [[0, 0.8, 0]], turn: [[0, 0.4]], lean: [[0, 10]] }} />
            <Character design={IRIMAJIRI} f={local} x={170} y={280} scale={1.0} facing={-1}
              act={{ seed: 1013, expr: [[0, "proud"]], gest: [[0, "handshake"]], look: [[0, -0.8, 0]], turn: [[0, -0.4]] }} />
          </g>
        );
      case 3:
        return (
          <g>
            <rect x={-600} y={-400} width={1200} height={800} fill={C.wallCream} />
            <rect x={-600} y={100} width={1200} height={300} fill={C.floor} />
            {Array.from({ length: 24 }, (_, j) => {
              const a = (j / 24) * Math.PI * 2;
              return <circle key={j} cx={Math.cos(a) * 340} cy={-60 + Math.sin(a) * 200} r={20} fill={[C.teal, C.mustard, C.steelBlue, C.royalRed][j % 4]} />;
            })}
            <g transform="translate(220,-120)">
              <path d="M0,-50 L50,-25 L0,0 L-50,-25 Z" fill={C.gpuGreen} />
              <path d="M-50,-25 L0,0 L0,56 L-50,31 Z" fill={C.gpuGreenDark} />
              <path d="M50,-25 L0,0 L0,56 L50,31 Z" fill={shade(C.gpuGreen, -0.15)} />
            </g>
            <Character design={JENSEN} f={local} x={-40} y={280} scale={1.0}
              act={{ seed: 1014, expr: [[0, "proud"]], gest: [[0, "explainHi"]], look: [[0, 0.3, -0.4]], turn: [[0, 0.2]], gesticulate: [[0, 99999]] }} />
          </g>
        );
      default:
        return (
          <g>
            <rect x={-600} y={-400} width={1200} height={800} fill={C.nightTop} />
            <g transform="translate(0,-40)">
              <circle r={240} fill={C.screenBlue} />
              {Array.from({ length: 40 }, (_, j) => {
                const a = rand(j, 1) * Math.PI * 2;
                const r = Math.sqrt(rand(j, 2)) * 220;
                return <circle key={j} cx={Math.cos(a) * r} cy={Math.sin(a) * r} r={7} fill={C.gpuGreen} opacity={0.4 + 0.6 * (0.5 + 0.5 * Math.sin(local / 10 + j))} />;
              })}
              <g transform="scale(0.55)"><NeuralNetMini f={local} /></g>
            </g>
          </g>
        );
    }
  };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="gal" dof={[[0, 1.1]]}>
        <Layer depth={0.8} name="walls">
          <rect x={-900} y={-600} width={10000} height={1330} fill={C.wallCream} />
          <rect x={-900} y={560} width={10000} height={160} fill={shade(C.wallCream, -0.08)} />
          <rect x={-900} y={556} width={10000} height={10} fill={C.woodDark} />
          {Array.from({ length: 14 }, (_, i) => <PendantLamp key={i} id={`ga-pl${i}`} x={-400 + i * 700} y={-400} f={f} color={C.steelDark} len={200} />)}
          <PFloor id="ga-fl" y={720} x0={-900} x1={9100} depth={600} color={C.woodLight} dark={C.wood} kind="boards" vx={4160} />
        </Layer>
        <Layer depth={0.92} name="frames">
          {FRAMES.map((fr, i) => (
            <g key={i}>
              <Beam id={`ga-b${i}`} x={fr.x} y={-300} w0={80} w1={W + 100} h={760} color={C.glowWarm} o={0.18} />
              <rect x={fr.x - W / 2 - 34} y={FY - 34} width={W + 68} height={H + 68} rx={6} fill={C.brassDark} />
              <rect x={fr.x - W / 2 - 22} y={FY - 22} width={W + 44} height={H + 44} rx={4} fill={C.brass} />
              <defs>
                <clipPath id={`ga-c${i}`}><rect x={fr.x - W / 2} y={FY} width={W} height={H} /></clipPath>
              </defs>
              <g clipPath={`url(#ga-c${i})`}>
                <g transform={`translate(${fr.x},${FY + H / 2})`}>{scene(i)}</g>
              </g>
              <rect x={fr.x - W / 2} y={FY} width={W} height={H} fill="none" stroke={C.brassLight} strokeWidth={3} opacity={0.6} />
              <rect x={fr.x - 30} y={FY + H + 60} width={60} height={30} rx={4} fill={C.brassDark} />
            </g>
          ))}
        </Layer>
        <Layer depth={1} name="visitor">
          <Character design={JENSEN} act={jen} f={f} x={jx} y={GY} scale={TS} walk={cur >= 0 ? legs[cur].walk : undefined} facing={cur >= 0 && f < T.s(FRAMES[cur].when) + 40 ? 1 : -1} />
          <g transform="translate(0,0)">{Array.from({ length: 6 }, (_, i) => <g key={i} transform={`translate(${200 + i * 1600},${GY + 20})`}><rect x={-160} y={-60} width={320} height={60} rx={10} fill={C.woodDark} /><rect x={-150} y={-74} width={300} height={20} rx={8} fill={C.suitBrownDark} /></g>)}</g>
        </Layer>
        <Layer depth={1.35} name="fg">
          {Array.from({ length: 8 }, (_, i) => <Plant key={i} x={-300 + i * 1300} y={1240} s={2.3} f={f} />)}
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

/** Compact neural net used inside the gallery globe. */
const NeuralNetMini: React.FC<{ f: number }> = ({ f }) => {
  const layers = [3, 5, 5, 3];
  const pos = (l: number, n: number) => [-240 + l * 160, (n - (layers[l] - 1) / 2) * 70] as const;
  return (
    <g>
      {layers.slice(0, -1).map((c, l) => Array.from({ length: c }, (_, a) => Array.from({ length: layers[l + 1] }, (_, b) => {
        const [x1, y1] = pos(l, a);
        const [x2, y2] = pos(l + 1, b);
        return <path key={`${l}${a}${b}`} d={`M${x1},${y1} L${x2},${y2}`} stroke={C.shirtWhite} strokeWidth={2} opacity={0.3} />;
      })))}
      {layers.map((c, l) => Array.from({ length: c }, (_, n) => {
        const [x, y] = pos(l, n);
        return <circle key={`${l}n${n}`} cx={x} cy={y} r={16} fill={Math.abs(((f / 40) % 1) * 4 - l) < 0.5 ? C.gpuGreen : C.shirtWhite} />;
      }))}
    </g>
  );
};

// ───────────────────────────────────────── S43 finale (177-179)
const fiK = (T: T) =>
  moves([
    at(0, 960, 470, 1.2),
    at(T.s(178) - 10, 960, 380, 0.9, 70),
    at(T.s(179) - 10, 960, 520, 1.15, 120),
    at(T.e(179) - 20, 960, 500, 1.3, 200),
  ]);

const Finale: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = fiK(T);
  const GY = 900;
  const crack = T.find(177, "gaming");
  const engine = T.s(178);
  const end = T.s(179);
  const open = clamp((f - crack - 20) / 50);
  const power = clamp((f - engine) / 60);
  const jen: Act = {
    seed: 1101,
    expr: [[0, "earnest"], [crack, "scheming"], [engine, "proud"], [end, "happy"]],
    gest: [[0, "fold"], [crack + 10, "present"], [engine + 30, "explainHi"], [end, "clasp"]],
    look: [[0, 0.5, -0.4], [engine, 0, -0.6], [end, 0, 0]],
    turn: [[0, 0.3], [end, 0]],
  };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="fin" dof={[[0, 1.2]]}>
        <Layer depth={0.3} name="city">
          <Sky id="fi-sky" mode="night" f={f} x0={-900} x1={3000} sun={[1700, 140]} />
          <Skyline y={700} seed={161} color={shade(C.nightTop, 0.1)} f={f} x0={-900} x1={3000} hmin={120} hmax={460} lit />
          {/* the city lights up green as the engine powers on */}
          {Array.from({ length: 90 }, (_, i) => {
            const x = -800 + rand(i, 1) * 3700;
            const y = 300 + rand(i, 2) * 380;
            const on = clamp((power - Math.abs(x - 960) / 2400) * 3);
            return <rect key={i} x={x} y={y} width={14} height={16} fill={C.gpuGreen} opacity={on * 0.9} />;
          })}
          <Haze id="fi-h" y0={300} y1={720} color={C.gpuGreen} o={0.2 * power} />
        </Layer>
        <Layer depth={0.85} name="stage">
          <rect x={-900} y={720} width={3900} height={300} fill={C.stageDark} />
          <SpotRig x0={-300} x1={2200} y={-300} n={8} f={f} />
          <PFloor id="fi-fl" y={720} x0={-900} x1={3000} depth={600} color={C.stageMid} dark={C.stageDark} kind="tiles" cols={20} rows={6} light={shade(C.stageMid, 0.2)} />
        </Layer>
        <Layer depth={0.95} name="engine">
          {/* a giant game controller splits open to reveal the engine inside */}
          <g transform="translate(960,330)">
            <g transform={`translate(${-260 * open},0) rotate(${-10 * open})`} opacity={1 - power * 0.8}>
              <path d="M0,-150 L-300,-150 Q-480,-150 -480,40 Q-480,200 -360,200 Q-280,200 -220,110 L0,110 Z" fill={C.teeBlack} />
              <rect x={-380} y={-40} width={110} height={34} rx={8} fill={C.steel} />
              <rect x={-342} y={-78} width={34} height={110} rx={8} fill={C.steel} />
            </g>
            <g transform={`translate(${260 * open},0) rotate(${10 * open})`} opacity={1 - power * 0.8}>
              <path d="M0,-150 L300,-150 Q480,-150 480,40 Q480,200 360,200 Q280,200 220,110 L0,110 Z" fill={C.teeBlack} />
              {[[300, -60, C.royalRed], [360, -10, C.mustard], [300, 40, C.teal], [240, -10, C.gpuGreen]].map(([x, y, c], i) => <circle key={i} cx={x as number} cy={y as number} r={24} fill={c as string} />)}
            </g>
            {/* the engine: rings of chips turning around a glowing core */}
            <g opacity={open}>
              <Glow id="fi-core" x={0} y={0} r={520} color={C.gpuGreen} opacity={0.35 + 0.35 * power} />
              {[0, 1, 2].map((r) => (
                <g key={r} transform={`rotate(${(r % 2 ? -1 : 1) * f * (0.4 + r * 0.25) * (0.3 + power)})`}>
                  <circle r={110 + r * 70} fill="none" stroke={C.steelDark} strokeWidth={26} />
                  {Array.from({ length: 8 + r * 4 }, (_, i) => {
                    const a = (i / (8 + r * 4)) * 360;
                    return <g key={i} transform={`rotate(${a}) translate(${110 + r * 70},0) rotate(90)`}><Chip s={0.26} glow={power} /></g>;
                  })}
                </g>
              ))}
              <circle r={70} fill={C.gpuGreen} opacity={0.8 + 0.2 * Math.sin(f / 6)} />
              <circle r={40} fill={C.shirtWhite} opacity={0.8} />
              {/* power lines running out to the city */}
              {Array.from({ length: 10 }, (_, i) => {
                const a = (i / 10) * Math.PI * 2;
                return <path key={i} d={`M${Math.cos(a) * 330},${Math.sin(a) * 330} L${Math.cos(a) * 1400},${Math.sin(a) * 900}`} stroke={C.gpuGreen} strokeWidth={6} strokeDasharray="30 40" strokeDashoffset={-f * 4} opacity={0.6 * power} />;
              })}
            </g>
          </g>
        </Layer>
        <Layer depth={1} name="man">
          <Beam id="fi-sp" x={960} y={-300} w0={60} w1={500} h={1300} o={0.3 + 0.2 * clamp((f - end) / 60)} />
          <LightPool id="fi-lp" x={960} y={GY} rx={340} ry={60} color={C.spot} o={0.55} />
          <Character design={JENSEN} act={jen} f={f} x={960} y={GY} scale={1.4} />
        </Layer>
        <Layer depth={1.35} name="crowd">
          <Crowd f={f} x0={-900} x1={2900} y={1130} rows={2} seed={171} s={1.3} cheer={0.3 + 0.5 * clamp((f - end) / 40)} dark={0.7} phones={0.4} />
        </Layer>
      </Camera>
      <Overlay>
        <Tag f={f} at={T.find(179, "Jensen")} hold={T.e(179) - T.find(179, "Jensen") + 80} text="Jensen Huang" k={k} {...headAt(960, GY, 1.4)} dx={-60} dy={-260} r={100} />
      </Overlay>
    </AbsoluteFill>
  );
};

export const CH7: JShot[] = [
  { id: "rebound", first: 152, trans: () => ({ type: "bloom", dur: 40, x: 960, y: 300, color: C.glowWarm }), render: (f, T) => <Rebound f={f} T={T} /> },
  { id: "spark", first: 157, trans: () => ({ type: "whip", dur: 28, dir: 1 }), render: (f, T) => <Spark f={f} T={T} /> },
  { id: "scale", first: 158, trans: () => ({ type: "whip", dur: 28, dir: -1 }), render: (f, T) => <Scale f={f} T={T} /> },
  { id: "rivalry", first: 161, trans: () => ({ type: "iris", dur: 40, x: 960, y: 480 }), render: (f, T) => <Rivalry f={f} T={T} /> },
  { id: "crisis", first: 164, trans: () => ({ type: "iris", dur: 46, x: 760, y: 520 }), render: (f, T) => <Crisis f={f} T={T} /> },
  { id: "return", first: 168, trans: () => ({ type: "bloom", dur: 40, x: 960, y: 360, color: C.glowWarm }), render: (f, T) => <Return f={f} T={T} /> },
  { id: "gallery", first: 171, trans: () => ({ type: "whip", dur: 28, dir: 1 }), render: (f, T) => <Gallery f={f} T={T} /> },
  { id: "finale", first: 177, trans: () => ({ type: "bloom", dur: 46, x: 960, y: 330, color: C.gpuGreen }), render: (f, T) => <Finale f={f} T={T} /> },
];
