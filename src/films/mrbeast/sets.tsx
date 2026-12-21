// Shared sets of the MrBeast film (films/mrbeast/storyboard.py SETS). Each returns the four depth
// planes (far 0.25, back 0.7, mid 0.9, fg 1.35) plus anchors; characters go in the Shot's act
// plane. Sets used by one chapter only live in that chapter's file.
import React from "react";
import { E, clamp, noise1, rand, shade, tween } from "../../lib/anim";
import { Planes } from "../putin/sets";
import { Bloom, Floor, Motes2, VGrad } from "../putin/shot";
import { P } from "./palette";
import { Calendar, FitWord, Laptop } from "./props";

export type { Planes };

// ------------------------------------------------------------------ the bedroom (motif A)
export type BedMode = "night" | "lamp" | "grind" | "day" | "storm" | "pastel" | "mogul";
/** Anchors of the bedroom layout (world px). */
export const BED = { floor: 905, deskTop: 770, deskX0: 520, deskX1: 1400, lapX: 800, chairX: 1110, winX: 1250, winY: 190, winW: 430, winH: 380 };

const BED_LOOK: Record<BedMode, { wall: string; wall2: string; floor: string; sky: [string, string]; key: string; keyO: number; glow: number; lamp: number }> = {
  night: { wall: "#26335A", wall2: "#1F2A4C", floor: "#2B2F48", sky: ["#0B1028", "#24345E"], key: P.monitor, keyO: 0.3, glow: 1, lamp: 0 },
  lamp: { wall: "#3A3550", wall2: "#2E2A44", floor: "#35304A", sky: ["#0B1028", "#24345E"], key: "#F2B33D", keyO: 0.3, glow: 0.8, lamp: 1 },
  grind: { wall: "#222839", wall2: "#1B2030", floor: "#23273A", sky: ["#06080F", "#141A2C"], key: "#8A93A8", keyO: 0.2, glow: 0.9, lamp: 0 },
  day: { wall: "#C9B69A", wall2: "#B9A585", floor: "#8C5A3C", sky: ["#8EC3E6", "#DCEFF7"], key: "#FFF1D0", keyO: 0.35, glow: 0.3, lamp: 0 },
  storm: { wall: "#262A38", wall2: "#1E2230", floor: "#262A38", sky: ["#141824", "#3C4256"], key: "#9AA3B5", keyO: 0.2, glow: 0.8, lamp: 0 },
  pastel: { wall: "#F6C6C7", wall2: "#EFB7B9", floor: "#CBB7E4", sky: ["#A9D6E5", "#FBE3C3"], key: "#FFF4DC", keyO: 0.35, glow: 0.5, lamp: 0.6 },
  mogul: { wall: "#2E2A44", wall2: "#26233A", floor: "#302B42", sky: ["#0D1230", "#26346B"], key: "#F2B33D", keyO: 0.3, glow: 0.8, lamp: 1 },
};

/** Pines, a house across the street with its porch light, stars: the view from the window. */
const WindowView: React.FC<{ f: number; id: string; mode: BedMode; flash?: number }> = ({ f, id, mode, flash = 0 }) => {
  const L = BED_LOOK[mode];
  const W = BED;
  const day = mode === "day" || mode === "pastel";
  return (
    <g>
      <VGrad id={`${id}-sky`} x={-600} y={-300} w={3200} h={1300} top={L.sky[0]} bottom={L.sky[1]} />
      {!day && Array.from({ length: 70 }, (_, i) => (
        <circle key={i} cx={-200 + rand(i, 11) * 2400} cy={-100 + rand(i, 12) * 700} r={1 + rand(i, 13) * 1.8} fill="#F4EBD9" opacity={(0.3 + 0.7 * Math.abs(Math.sin(f / (30 + i) + i))) * (mode === "storm" ? 0.2 : 0.9)} />
      ))}
      {!day && mode !== "storm" && <circle cx={W.winX + W.winW * 0.78} cy={W.winY + 90} r={34} fill="#F4EBD9" opacity={0.9} />}
      {day && Array.from({ length: 4 }, (_, i) => <ellipse key={i} cx={((W.winX - 200 + i * 260 + f * 0.25) % 1200) + W.winX - 300} cy={W.winY + 60 + i * 30} rx={90} ry={22} fill="#FFFFFF" opacity={0.7} />)}
      {/* house across the street */}
      <g transform={`translate(${W.winX + 120},${W.winY + 300})`}>
        <path d="M-40,0 L80,-90 L200,0 Z" fill={day ? "#8C5A4A" : "#141A2C"} />
        <rect x={-30} y={0} width={220} height={140} fill={day ? "#C9A27A" : "#1B223A"} />
        <rect x={40} y={40} width={40} height={50} fill={day ? "#6F7F95" : "#F2B33D"} opacity={day ? 1 : 0.9} />
        {!day && <Bloom id={`${id}-porch`} x={150} y={60} r={90} color="#F2B33D" o={0.6} />}
        <circle cx={150} cy={58} r={6} fill={day ? "#E9E2D0" : "#FFE2A0"} />
      </g>
      {/* pines */}
      {Array.from({ length: 9 }, (_, i) => {
        const x = W.winX - 140 + i * 90 + rand(i, 4) * 40;
        const h = 160 + rand(i, 5) * 160;
        const y = W.winY + W.winH + 40;
        const c = day ? shade("#3E6B4A", -0.1 * (i % 3)) : shade("#0A0F1E", 0.05 * (i % 3));
        const sw = 3 * Math.sin(f / 60 + i);
        return <path key={i} d={`M${x},${y} L${x + 40},${y} L${x + 20 + sw},${y - h} Z M${x - 10},${y - h * 0.35} L${x + 50},${y - h * 0.35} L${x + 20 + sw},${y - h * 0.9} Z`} fill={c} />;
      })}
      {flash > 0 && <rect x={-600} y={-300} width={3200} height={1300} fill="#E9F0FF" opacity={0.7 * flash} />}
    </g>
  );
};

/**
 * Jimmy's bedroom. The boy sits behind the desk facing camera, the laptop at the left of the desk
 * angled toward him (its screen glow lights his face). Returns planes plus `deskFront` (draw it
 * after the character, it hides his legs) and `laptop` (draw after the character too).
 */
export const bedroom = (
  f: number,
  id: string,
  opt: { mode?: BedMode; calendar?: string[]; cans?: number; flash?: number; screen?: React.ReactNode; crack?: number; nameTag?: React.ReactNode; lapGlow?: number } = {},
): Planes & { deskFront: React.ReactNode; laptop: React.ReactNode; look: (typeof BED_LOOK)[BedMode] } => {
  const { mode = "night", calendar, cans = 0, flash = 0, screen, crack = 0, nameTag, lapGlow = 1 } = opt;
  const L = BED_LOOK[mode];
  const W = BED;
  const wallPath = `M-900,-600 L2900,-600 L2900,${W.floor} L-900,${W.floor} Z M${W.winX},${W.winY} L${W.winX + W.winW},${W.winY} L${W.winX + W.winW},${W.winY + W.winH} L${W.winX},${W.winY + W.winH} Z`;
  const deskC = mode === "pastel" ? "#E7CFA0" : mode === "day" ? "#A87650" : "#5A4636";
  const lamp = L.lamp;
  return {
    bg: L.wall2,
    look: L,
    far: (
      <g>
        <rect x={-900} y={-600} width={3800} height={2200} fill={L.wall2} />
        <g transform="translate(0,0)">
          <WindowView f={f} id={id} mode={mode} flash={flash} />
          {mode === "mogul" && (
            <g>
              {/* the warehouse glowing through the window, far off */}
              <rect x={W.winX + 30} y={W.winY + 250} width={300} height={90} fill="#3A3550" />
              {Array.from({ length: 6 }, (_, i) => <rect key={i} x={W.winX + 46 + i * 46} y={W.winY + 262} width={30} height={20} fill="#FFD23F" opacity={0.85} />)}
              <Bloom id={`${id}-wh`} x={W.winX + 180} y={W.winY + 280} r={260} color="#FFD23F" o={0.45} />
            </g>
          )}
        </g>
      </g>
    ),
    back: (
      <g>
        <path d={wallPath} fill={L.wall} fillRule="evenodd" />
        {/* wallpaper stripes */}
        {Array.from({ length: 40 }, (_, i) => <rect key={i} x={-900 + i * 100} y={-600} width={34} height={W.floor + 600} fill={L.wall2} opacity={0.35} />)}
        <path d={wallPath} fill="none" />
        {/* window frame, sill, curtains */}
        <rect x={W.winX - 18} y={W.winY - 18} width={W.winW + 36} height={W.winH + 36} fill="none" stroke={shade(L.wall, 0.25)} strokeWidth={20} />
        <rect x={W.winX + W.winW / 2 - 6} y={W.winY} width={12} height={W.winH} fill={shade(L.wall, 0.25)} />
        <rect x={W.winX} y={W.winY + W.winH / 2 - 6} width={W.winW} height={12} fill={shade(L.wall, 0.25)} />
        <rect x={W.winX - 40} y={W.winY + W.winH + 10} width={W.winW + 80} height={22} rx={6} fill={shade(L.wall, 0.3)} />
        {[-1, 1].map((s) => {
          const cx = s < 0 ? W.winX - 40 : W.winX + W.winW + 40;
          const sw = 6 * Math.sin(f / 70 + s);
          return <path key={s} d={`M${cx - 60},${W.winY - 50} L${cx + 60},${W.winY - 50} Q${cx + 50 + sw},${W.winY + 200} ${cx + 70 + sw},${W.winY + W.winH + 60} L${cx - 70 + sw},${W.winY + W.winH + 60} Q${cx - 50 + sw},${W.winY + 200} ${cx - 60},${W.winY - 50} Z`} fill={mode === "pastel" ? "#CBB7E4" : "#3C6FB4"} opacity={0.92} />;
        })}
        <rect x={W.winX - 160} y={W.winY - 62} width={W.winW + 320} height={12} rx={6} fill="#8A8F99" />
        {/* posters: generic shapes only */}
        <g transform="translate(130,150)">
          <rect x={0} y={0} width={220} height={300} rx={6} fill="#E2574C" />
          <path d="M110,40 L170,220 L50,220 Z" fill="#F7F1E3" />
          <circle cx={110} cy={250} r={18} fill="#FFD23F" />
          <rect x={30} y={268} width={160} height={10} rx={5} fill="#F7F1E3" opacity={0.6} />
        </g>
        <g transform="translate(420,200)">
          <rect x={0} y={0} width={180} height={240} rx={6} fill="#3FA34D" />
          <circle cx={90} cy={100} r={56} fill="#F7F1E3" />
          <path d="M60,100 Q90,60 120,100 Q90,140 60,100 Z" fill="#3FA34D" />
          <rect x={30} y={190} width={120} height={10} rx={5} fill="#F7F1E3" opacity={0.6} />
        </g>
        {/* shelf with a little trophy, books */}
        <g transform="translate(700,330)">
          <rect x={0} y={0} width={360} height={16} rx={4} fill="#7A5236" />
          {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={20 + i * 26} y={-70 + (i % 2) * 10} width={22} height={70 - (i % 2) * 10} rx={3} fill={["#E2574C", "#2F80ED", "#FFD23F", "#3FA34D", "#C46BD8", "#E8A85B"][i]} />)}
          <g transform="translate(260,0)">
            <rect x={-26} y={-16} width={52} height={16} fill="#5A4636" />
            <rect x={-6} y={-46} width={12} height={30} fill="#D9B45A" />
            <path d="M-26,-90 Q0,-40 26,-90 Z" fill="#D9B45A" />
            <circle cx={0} cy={-104} r={14} fill="#F4F1EA" />
          </g>
        </g>
        {calendar && (
          <g transform="translate(1800,170) scale(0.62)">
            <Calendar lines={calendar} head="#E2574C" />
          </g>
        )}
        {nameTag}
        {/* skirting */}
        <rect x={-900} y={W.floor - 22} width={3800} height={22} fill={shade(L.wall, -0.25)} />
      </g>
    ),
    mid: (
      <g>
        <Floor id={`${id}-fl`} y={W.floor} color={L.floor} kind="carpet" />
        {/* floor lamp (amber pool when on) */}
        <g transform="translate(1600,905)">
          <rect x={-6} y={-420} width={12} height={420} fill="#4A4F5C" />
          <ellipse cx={0} cy={0} rx={60} ry={14} fill="#4A4F5C" />
          <path d="M-70,-420 L70,-420 L46,-500 L-46,-500 Z" fill={lamp > 0 ? "#F7D99A" : "#8A8F99"} />
          {lamp > 0 && <Bloom id={`${id}-lmp`} x={0} y={-440} r={420} color="#F2B33D" o={0.42 * lamp} />}
        </g>
        {/* the swivel chair behind the boy */}
        <g transform={`translate(${W.chairX},${W.floor})`}>
          <rect x={-90} y={-470} width={180} height={230} rx={50} fill="#30343F" />
          <rect x={-76} y={-456} width={152} height={30} rx={14} fill="#454B5A" opacity={0.7} />
          <rect x={-8} y={-160} width={16} height={130} fill="#22252E" />
          {[-1, 1].map((s) => <rect key={s} x={s > 0 ? 0 : -80} y={-34} width={80} height={12} rx={6} fill="#22252E" transform={`rotate(${s * 8})`} />)}
        </g>
        <Bloom id={`${id}-key`} x={W.lapX + 260} y={W.deskTop - 200} r={700} color={L.key} o={L.keyO} />
      </g>
    ),
    fg: (
      <g>
        {/* the bed corner with its duvet and a game controller */}
        <path d={`M-400,${W.floor + 40} L300,${W.floor + 40} Q360,${W.floor + 40} 360,${W.floor + 100} L360,1400 L-400,1400 Z`} fill={mode === "pastel" ? "#A9D6E5" : mode === "day" ? "#5B7FA6" : "#2C3E66"} />
        <path d={`M-400,${W.floor + 30} Q0,${W.floor - 10} 330,${W.floor + 50} L360,${W.floor + 130} Q0,${W.floor + 80} -400,${W.floor + 110} Z`} fill={mode === "pastel" ? "#CBE6EF" : mode === "day" ? "#7FA0C4" : "#3A5080"} />
        {Array.from({ length: 4 }, (_, i) => <path key={i} d={`M${-300 + i * 150},${W.floor + 60} q40,30 90,10`} stroke="#000" strokeWidth={4} fill="none" opacity={0.12} />)}
        <g transform={`translate(140,${W.floor + 50}) rotate(-12)`}>
          <path d="M-70,-10 Q-80,30 -50,36 Q-30,40 -20,20 L20,20 Q30,40 50,36 Q80,30 70,-10 Q60,-30 0,-28 Q-60,-30 -70,-10 Z" fill="#22252E" />
          <circle cx={-36} cy={-6} r={9} fill="#3A3F52" />
          {[0, 1, 2, 3].map((k) => <circle key={k} cx={34 + [0, 10, 0, -10][k]} cy={-6 + [-10, 0, 10, 0][k]} r={4.5} fill={["#3FA34D", "#E2574C", "#2F80ED", "#FFD23F"][k]} />)}
        </g>
      </g>
    ),
    deskFront: (
      <g>
        {/* the desk: top, front panel with drawer, cans */}
        <rect x={W.deskX0 - 20} y={W.deskTop} width={W.deskX1 - W.deskX0 + 40} height={26} rx={6} fill={shade(deskC, 0.15)} />
        <rect x={W.deskX0} y={W.deskTop + 26} width={W.deskX1 - W.deskX0} height={W.floor - W.deskTop - 26} fill={deskC} />
        <rect x={W.deskX1 - 300} y={W.deskTop + 60} width={260} height={70} rx={6} fill={shade(deskC, 0.08)} />
        <rect x={W.deskX1 - 200} y={W.deskTop + 90} width={60} height={10} rx={5} fill={shade(deskC, -0.3)} />
        <rect x={W.deskX0} y={W.deskTop + 26} width={W.deskX1 - W.deskX0} height={14} fill="#000" opacity={0.18} />
        {Array.from({ length: cans }, (_, i) => {
          const x = W.deskX0 + 470 + (i % 6) * 52 + rand(i, 3) * 20;
          const y = W.deskTop + 2 - Math.floor(i / 6) * 0;
          const down = i % 4 === 3;
          return down ? (
            <rect key={i} x={x - 30} y={y - 30} width={60} height={30} rx={12} fill={["#E2574C", "#3FA34D", "#2F80ED"][i % 3]} transform={`rotate(${rand(i, 6) * 30 - 15},${x},${y - 15})`} />
          ) : (
            <g key={i}>
              <rect x={x - 16} y={y - 60} width={32} height={60} rx={6} fill={["#E2574C", "#3FA34D", "#2F80ED", "#C9CCD3"][i % 4]} />
              <rect x={x - 16} y={y - 60} width={32} height={8} rx={4} fill="#C9CCD3" />
            </g>
          );
        })}
      </g>
    ),
    laptop: (
      <g transform={`translate(${W.lapX},${W.deskTop + 6}) rotate(-4)`}>
        <g transform="skewY(4)">
          <Laptop id={`${id}-lap`} w={330} h={220} glow={L.glow * lapGlow} crack={crack}>
            {screen}
          </Laptop>
        </g>
      </g>
    ),
  };
};

// ------------------------------------------------------------------ the counter stage (motif C)
/** Paper-theatre stage with a cyclorama, card cut-outs and footlights; the odometer goes at (960, 470). */
export const counterStage = (f: number, id: string, opt: { top?: string; bottom?: string; cards?: string[]; floor?: string; spot?: string; lights?: string } = {}): Planes => {
  const { top = "#0D1230", bottom = "#26346B", cards = ["#2B3A75", "#1E2A5A", "#151E45"], floor = "#151B3A", spot = "#5B6BB0", lights = "#FFD23F" } = opt;
  return {
    bg: top,
    far: (
      <g>
        <VGrad id={`${id}-cyc`} y={-800} h={2400} top={top} bottom={bottom} />
        <Bloom id={`${id}-sp`} x={960} y={420} r={900} color={spot} o={0.45} />
        {Array.from({ length: 6 }, (_, i) => {
          const a = -0.5 + i * 0.2 + 0.03 * Math.sin(f / 90 + i);
          return <path key={i} d={`M960,-200 L${960 + Math.sin(a) * 1600 - 60},1300 L${960 + Math.sin(a) * 1600 + 60},1300 Z`} fill="#FFFFFF" opacity={0.035} />;
        })}
      </g>
    ),
    back: (
      <g>
        {cards.map((c, i) => {
          const y = 700 + i * 60;
          return (
            <path key={i} d={`M-1400,${y} ${Array.from({ length: 30 }, (_, k) => {
              const x = -1400 + k * 180;
              const h = 80 + 160 * rand(k, i * 7 + 3);
              return `L${x},${y - h} L${x + 90},${y - h - 40 * rand(k, i + 9)}`;
            }).join(" ")} L4000,${y} L4000,1800 L-1400,1800 Z`} fill={c} />
          );
        })}
      </g>
    ),
    mid: (
      <g>
        <rect x={-1600} y={860} width={5200} height={900} fill={floor} />
        <rect x={-1600} y={860} width={5200} height={10} fill={shade(floor, 0.25)} />
        <ellipse cx={960} cy={880} rx={760} ry={60} fill="#000" opacity={0.25} />
      </g>
    ),
    fg: (
      <g>
        <rect x={-1600} y={1100} width={5200} height={400} fill={shade(floor, -0.3)} />
        {Array.from({ length: 22 }, (_, i) => {
          const x = -800 + i * 180;
          return (
            <g key={i}>
              <path d={`M${x - 40},1100 L${x + 40},1100 L${x + 30},1060 L${x - 30},1060 Z`} fill="#2A2F45" />
              <ellipse cx={x} cy={1062} rx={26} ry={8} fill={lights} opacity={0.9} />
              <Bloom id={`${id}-fl${i}`} x={x} y={1050} r={120} color={lights} o={0.25 + 0.05 * Math.sin(f / 20 + i)} />
            </g>
          );
        })}
      </g>
    ),
  };
};

// ------------------------------------------------------------------ the production warehouse
/** A cathedral-sized warehouse. `door` 0..1 opens the big roll-up door at the back (backlight). */
export const warehouse = (f: number, id: string, opt: { door?: number; warm?: number; sets?: boolean } = {}): Planes & { doorX: number; floor: number } => {
  const { door = 0, warm = 1, sets = true } = opt;
  const floor = 880;
  const doorX = 960;
  return {
    bg: "#1B1E2B",
    doorX,
    floor,
    far: (
      <g>
        <rect x={-1400} y={-800} width={4800} height={2400} fill="#1B1E2B" />
        {/* skylights and their shafts */}
        {Array.from({ length: 7 }, (_, i) => {
          const x = -400 + i * 480;
          return (
            <g key={i}>
              <rect x={x} y={-160} width={240} height={90} fill="#9FB4D8" opacity={0.8} />
              <path d={`M${x},-70 L${x + 240},-70 L${x + 520},${floor} L${x + 160},${floor} Z`} fill="#CFE0F5" opacity={0.07 + 0.02 * Math.sin(f / 80 + i)} />
            </g>
          );
        })}
      </g>
    ),
    back: (
      <g>
        {/* corrugated back wall */}
        <rect x={-1400} y={-40} width={4800} height={floor + 40} fill="#2B3042" />
        {Array.from({ length: 120 }, (_, i) => <rect key={i} x={-1400 + i * 40} y={-40} width={14} height={floor + 40} fill="#252A3A" />)}
        {/* the big door */}
        <rect x={doorX - 300} y={floor - 560} width={600} height={560} fill="#FFE9B8" opacity={door} />
        <Bloom id={`${id}-door`} x={doorX} y={floor - 200} r={900} color="#FFE9B8" o={0.55 * door} />
        <rect x={doorX - 300} y={floor - 560} width={600} height={560 * (1 - door)} fill="#3A4055" />
        {Array.from({ length: 14 }, (_, i) => (i * 40 < 560 * (1 - door) ? <rect key={i} x={doorX - 300} y={floor - 560 + i * 40} width={600} height={6} fill="#2B3042" /> : null))}
        <rect x={doorX - 320} y={floor - 580} width={640} height={20} fill="#4A5068" />
        {/* trusses */}
        {[-20, 120].map((y, r) => (
          <g key={r}>
            <rect x={-1400} y={y} width={4800} height={10} fill="#4A5068" />
            <rect x={-1400} y={y + 70} width={4800} height={10} fill="#4A5068" />
            {Array.from({ length: 60 }, (_, i) => <path key={i} d={`M${-1400 + i * 80},${y + 10} L${-1360 + i * 80},${y + 70}`} stroke="#4A5068" strokeWidth={6} />)}
          </g>
        ))}
        {/* lighting rigs hanging from the truss */}
        {Array.from({ length: 12 }, (_, i) => {
          const x = -300 + i * 220;
          const on = 0.6 + 0.4 * Math.sin(f / 50 + i * 1.7);
          return (
            <g key={i}>
              <rect x={x - 4} y={200} width={8} height={40} fill="#3A3F52" />
              <rect x={x - 22} y={236} width={44} height={50} rx={8} fill="#22252E" />
              <ellipse cx={x} cy={290} rx={16} ry={6} fill="#FFE9B8" opacity={on * warm} />
              <path d={`M${x - 16},292 L${x + 16},292 L${x + 120},${floor} L${x - 120},${floor} Z`} fill="#FFE9B8" opacity={0.04 * on * warm} />
            </g>
          );
        })}
      </g>
    ),
    mid: (
      <g>
        <Floor id={`${id}-fl`} y={floor} color="#3A3E4C" kind="concrete" />
        {sets && (
          <g>
            {/* set pieces under construction: a castle flat, a giant red ball, scaffold, a stair */}
            <g transform={`translate(-80,${floor})`}>
              <path d="M0,0 L0,-360 L60,-360 L60,-320 L110,-320 L110,-360 L170,-360 L170,-320 L220,-320 L220,-360 L280,-360 L280,0 Z" fill="#8A7F9C" />
              <path d="M110,0 L110,-120 Q140,-170 170,-120 L170,0 Z" fill="#3A3550" />
              {Array.from({ length: 5 }, (_, i) => <rect key={i} x={-10} y={-80 - i * 60} width={300} height={6} fill="#6E6585" />)}
            </g>
            <g transform={`translate(420,${floor})`}>
              {[0, 1, 2, 3].map((i) => <rect key={i} x={0} y={-i * 110 - 110} width={240} height={8} fill="#8A93A8" />)}
              {[0, 1, 2].map((i) => <rect key={i} x={i * 116} y={-440} width={8} height={440} fill="#8A93A8" />)}
              <path d="M0,-110 L240,-330" stroke="#8A93A8" strokeWidth={6} />
            </g>
            <g transform={`translate(1500,${floor})`}>
              <circle cx={0} cy={-200} r={200} fill="#E2574C" />
              <circle cx={-60} cy={-270} r={60} fill="#FFFFFF" opacity={0.18} />
              <ellipse cx={0} cy={-2} rx={180} ry={20} fill="#000" opacity={0.3} />
            </g>
            <g transform={`translate(1880,${floor})`}>
              {Array.from({ length: 6 }, (_, i) => <rect key={i} x={i * 60} y={-60 - i * 60} width={360 - i * 60} height={60 + i * 60} fill={shade("#FFD23F", -0.05 * i)} />)}
            </g>
          </g>
        )}
      </g>
    ),
    fg: (
      <g>
        {/* flight cases and cables */}
        <g transform="translate(-140,1080)">
          <rect x={0} y={-260} width={340} height={260} rx={10} fill="#22252E" />
          <rect x={0} y={-260} width={340} height={20} fill="#C9CCD3" opacity={0.6} />
          {[0, 1].map((i) => <rect key={i} x={20 + i * 260} y={-240} width={40} height={240} fill="#3A3F52" />)}
          <rect x={120} y={-160} width={100} height={40} rx={6} fill="#C9CCD3" opacity={0.5} />
        </g>
        <g transform="translate(1800,1100)">
          <rect x={0} y={-200} width={300} height={200} rx={10} fill="#262A36" />
          <rect x={0} y={-200} width={300} height={16} fill="#C9CCD3" opacity={0.5} />
        </g>
        <path d={`M-200,1120 C300,1040 600,1160 1100,1080 S1800,1140 2200,1060`} stroke="#14161E" strokeWidth={14} fill="none" />
      </g>
    ),
  };
};

// ------------------------------------------------------------------ screen insert
/** A monitor seen straight on, its bezel near the frame edge. Content draws in the act plane in
 * the screen box (80..1840, 60..900). The keyboard edge is the foreground. */
export const screenInsert = (f: number, id: string, opt: { screen?: string; glow?: string; desk?: string } = {}): Planes & { box: [number, number, number, number] } => {
  const { screen = "#121826", glow = P.monitor, desk = "#3B2F2A" } = opt;
  const box: [number, number, number, number] = [110, 70, 1810, 900];
  return {
    bg: "#0A0D16",
    box,
    far: (
      <g>
        <rect x={-800} y={-600} width={3600} height={2400} fill="#0A0D16" />
        <Bloom id={`${id}-room`} x={960} y={480} r={1500} color={glow} o={0.25} />
      </g>
    ),
    back: (
      <g>
        <rect x={-800} y={940} width={3600} height={1200} fill={desk} />
        <rect x={60} y={20} width={1800} height={940} rx={30} fill="#1B1E26" />
        <rect x={box[0]} y={box[1]} width={box[2] - box[0]} height={box[3] - box[1]} rx={10} fill={screen} />
        <rect x={60} y={20} width={1800} height={12} rx={6} fill="#FFFFFF" opacity={0.06} />
      </g>
    ),
    fg: (
      <g>
        <path d="M-300,1180 L2200,1180 L2100,1010 L-200,1010 Z" fill="#20232C" />
        {Array.from({ length: 3 }, (_, r) => (
          <g key={r}>
            {Array.from({ length: 22 }, (_, i) => <rect key={i} x={-120 + i * 100 - r * 14} y={1030 + r * 44} width={84} height={34} rx={8} fill="#2E323E" />)}
          </g>
        ))}
        <Bloom id={`${id}-kb`} x={960} y={1010} r={900} color={glow} o={0.12} ry={120} />
      </g>
    ),
  };
};

// ------------------------------------------------------------------ table-top insert
/** Light wood table seen from above, a soft lamp pool. Objects go in the act plane. */
export const tableTop = (f: number, id: string, opt: { wood?: string; light?: string; dark?: number } = {}): Planes => {
  const { wood = "#B8875A", light = "#FFE9C2", dark = 0 } = opt;
  return {
    bg: shade(wood, -0.4),
    far: <rect x={-1600} y={-1200} width={5200} height={3600} fill={shade(wood, -0.45)} />,
    back: (
      <g>
        <rect x={-1400} y={-900} width={4800} height={3000} fill={wood} />
        {Array.from({ length: 18 }, (_, i) => (
          <g key={i}>
            <rect x={-1400} y={-900 + i * 170} width={4800} height={4} fill={shade(wood, -0.2)} />
            {Array.from({ length: 4 }, (_, k) => (
              <path key={k} d={`M-1400,${-860 + i * 170 + k * 34} C0,${-850 + i * 170 + k * 34 + 14 * noise1(i + k, 2)} 1600,${-870 + i * 170 + k * 34} 3400,${-860 + i * 170 + k * 34}`} stroke={shade(wood, -0.08)} strokeWidth={3} fill="none" opacity={0.5} />
            ))}
          </g>
        ))}
        <Bloom id={`${id}-l`} x={900} y={420} r={1300} color={light} o={0.3} />
        {dark > 0 && <rect x={-1400} y={-900} width={4800} height={3000} fill="#0A0D16" opacity={dark} />}
      </g>
    ),
  };
};

export { Motes2, clamp, E, tween, FitWord };
