// Parametric set kit (DESIGN_BIBLE §5): rooms, windows, furniture, skies, streets, buildings.
// Every piece follows the house surface rules: flat fills, soft gradient volume, bevel highlight,
// contact shadow, no outlines. Scenes assemble sets from these parts and dress them with props.
import React from "react";
import { FitText } from "../components/info";
import { C } from "../style/tokens";
import { noise1, rand, shade, mixHex } from "../lib/anim";
import { Glow } from "../components/fx/fx";

// ---------------------------------------------------------------- interiors
export const RoomWall: React.FC<{
  id: string; x0?: number; x1?: number; wb?: number; wall?: string; seams?: "planks" | "stripes" | "plain" | "bricks";
  stripe?: string; wainscot?: string | null; floor?: string; floorDark?: string; tiles?: boolean; boards?: boolean;
}> = ({ id, x0 = -600, x1 = 2600, wb = 770, wall = C.wallCream, seams = "planks", stripe, wainscot = C.wainscot, floor = C.floor, floorDark = C.floorDark, tiles = false, boards = true }) => {
  const w = x1 - x0;
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-wall`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={shade(wall, -0.2)} />
          <stop offset="0.7" stopColor={wall} />
          <stop offset="1" stopColor={shade(wall, -0.06)} />
        </linearGradient>
        <linearGradient id={`${id}-floor`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={floorDark} />
          <stop offset="1" stopColor={floor} />
        </linearGradient>
        {/* small repeating wallpaper motif: a diamond with four dots */}
        <pattern id={`${id}-pat`} x={x0} y={0} width={70} height={84} patternUnits="userSpaceOnUse">
          <path d="M35,30 L43,42 L35,54 L27,42 Z" fill={shade(wall, -0.16)} />
          <circle cx={35} cy={42} r={2.6} fill={shade(wall, 0.14)} />
          <circle cx={0} cy={0} r={3} fill={shade(wall, -0.14)} />
          <circle cx={70} cy={0} r={3} fill={shade(wall, -0.14)} />
          <circle cx={0} cy={84} r={3} fill={shade(wall, -0.14)} />
          <circle cx={70} cy={84} r={3} fill={shade(wall, -0.14)} />
        </pattern>
      </defs>
      <rect x={x0} y={-500} width={w} height={wb + 500} fill={`url(#${id}-wall)`} />
      {seams !== "bricks" && <rect x={x0} y={-500} width={w} height={wb + 500} fill={`url(#${id}-pat)`} opacity={0.42} />}
      {/* cornice and ceiling line */}
      <rect x={x0} y={-500} width={w} height={500} fill="#000" opacity={0.12} />
      <rect x={x0} y={-14} width={w} height={34} fill={shade(wall, 0.1)} />
      <rect x={x0} y={20} width={w} height={8} fill={shade(wall, -0.24)} />
      <rect x={x0} y={-14} width={w} height={5} fill="#FFFFFF" opacity={0.25} />
      {Array.from({ length: Math.ceil(w / 36) }, (_, i) => (
        <rect key={`dt${i}`} x={x0 + i * 36} y={0} width={18} height={12} fill={shade(wall, -0.12)} />
      ))}
      {/* picture rail */}
      <rect x={x0} y={92} width={w} height={6} fill={shade(wall, -0.2)} opacity={0.8} />
      <rect x={x0} y={92} width={w} height={2} fill="#FFFFFF" opacity={0.2} />
      {seams === "planks" &&
        Array.from({ length: Math.ceil(w / 115) }, (_, i) => (
          <g key={i}>
            <rect x={x0 + i * 115} y={-500} width={115} height={wb + 500} fill={i % 2 ? "#000" : "#FFF"} opacity={0.025} />
            <rect x={x0 + i * 115} y={-500} width={3} height={wb + 500} fill={shade(wall, -0.22)} opacity={0.5} />
          </g>
        ))}
      {seams === "stripes" &&
        Array.from({ length: Math.ceil(w / 70) }, (_, i) => (
          <rect key={i} x={x0 + i * 70} y={-500} width={26} height={wb + 500} fill={stripe ?? shade(wall, -0.08)} opacity={0.55} />
        ))}
      {seams === "bricks" &&
        Array.from({ length: 26 }, (_, r) =>
          Array.from({ length: Math.ceil(w / 90) + 1 }, (_, i) => (
            <rect key={`${r}-${i}`} x={x0 + i * 90 - (r % 2) * 45} y={-480 + r * 44} width={84} height={38} rx={4}
              fill={shade(wall, (rand(i + r * 50, 3) - 0.5) * 0.14)} />
          )),
        )}
      {wainscot && (
        <g>
          <rect x={x0} y={wb - 190} width={w} height={190} fill={wainscot} />
          <rect x={x0} y={wb - 196} width={w} height={14} fill={shade(wainscot, -0.2)} />
          <rect x={x0} y={wb - 196} width={w} height={4} fill={shade(wainscot, 0.18)} />
          {Array.from({ length: Math.ceil(w / 190) }, (_, i) => (
            <rect key={i} x={x0 + 40 + i * 190} y={wb - 160} width={150} height={130} rx={6} fill={shade(wainscot, -0.2)} opacity={0.45} />
          ))}
        </g>
      )}
      {/* floor */}
      <rect x={x0} y={wb} width={w} height={900} fill={`url(#${id}-floor)`} />
      {boards &&
        !tiles &&
        Array.from({ length: Math.ceil(w / 100) }, (_, i) => {
          const x = x0 + i * 100;
          const vx = (x0 + x1) / 2;
          return <line key={i} x1={x} y1={wb} x2={x + (x - vx) * 0.9} y2={wb + 800} stroke={floorDark} strokeWidth={2} opacity={0.35} />;
        })}
      {tiles &&
        Array.from({ length: 10 }, (_, r) => (
          <line key={r} x1={x0} y1={wb + 14 + r * r * 9} x2={x1} y2={wb + 14 + r * r * 9} stroke={floorDark} strokeWidth={2} opacity={0.35} />
        ))}
      {tiles &&
        Array.from({ length: Math.ceil(w / 120) }, (_, i) => {
          const x = x0 + i * 120;
          const vx = (x0 + x1) / 2;
          return <line key={`t${i}`} x1={x} y1={wb} x2={x + (x - vx) * 1.2} y2={wb + 800} stroke={floorDark} strokeWidth={2} opacity={0.3} />;
        })}
      {/* plank joints and knots */}
      {boards &&
        !tiles &&
        Array.from({ length: Math.ceil(w / 100) * 3 }, (_, i) => {
          const col = i % Math.ceil(w / 100);
          const row = Math.floor(i / Math.ceil(w / 100));
          const yy = wb + 40 + row * 95 + rand(i, 41) * 50;
          const x = x0 + col * 100 + ((x0 + col * 100) - (x0 + x1) / 2) * 0.9 * ((yy - wb) / 800);
          return <rect key={`j${i}`} x={x + 30} y={yy} width={46 + row * 12} height={3} fill={floorDark} opacity={0.3} />;
        })}
      {/* skirting board */}
      <rect x={x0} y={wb - 30} width={w} height={32} fill={shade(wainscot ?? wall, -0.12)} />
      <rect x={x0} y={wb - 30} width={w} height={5} fill="#FFFFFF" opacity={0.16} />
      <rect x={x0} y={wb - 8} width={w} height={10} fill={shade(wainscot ?? wall, -0.3)} />
      <rect x={x0} y={wb} width={w} height={12} fill="#000" opacity={0.18} />
    </g>
  );
};

export const SkyGrad: React.FC<{ id: string; mode: "day" | "dusk" | "night" | "storm" }> = ({ id, mode }) => {
  const [t, b] =
    mode === "day" ? [C.skyDayTop, C.skyDayBottom] : mode === "dusk" ? [C.duskTop, C.duskBottom] : mode === "night" ? [C.nightTop, C.nightBottom] : [C.stormTop, C.stormBottom];
  return (
    <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor={t} />
      <stop offset="1" stopColor={b} />
    </linearGradient>
  );
};

export const Window: React.FC<{ id: string; x: number; y: number; w: number; h: number; mode?: "day" | "dusk" | "night"; f: number; curtain?: string; frame?: string }> = ({
  id, x, y, w, h, mode = "day", f, curtain, frame = C.woodDark,
}) => (
  <g transform={`translate(${x},${y})`}>
    <defs>
      <SkyGrad id={`${id}-sky`} mode={mode} />
      <clipPath id={`${id}-clip`}>
        <rect x={-w / 2} y={-h / 2} width={w} height={h} />
      </clipPath>
    </defs>
    <rect x={-w / 2 - 16} y={-h / 2 - 16} width={w + 32} height={h + 32} rx={4} fill={frame} />
    <rect x={-w / 2} y={-h / 2} width={w} height={h} fill={`url(#${id}-sky)`} />
    <g clipPath={`url(#${id}-clip)`}>
      {mode === "night" && (
        <g>
          <circle cx={w * 0.22} cy={-h * 0.22} r={h * 0.11} fill={C.moon} />
          {Array.from({ length: 12 }, (_, i) => (
            <circle key={i} cx={-w / 2 + rand(i, 5) * w} cy={-h / 2 + rand(i, 6) * h * 0.6} r={1.6} fill={C.star} opacity={0.5 + 0.5 * Math.sin(f / 20 + i)} />
          ))}
        </g>
      )}
      {mode !== "night" && (
        <g>
          {[0, 1].map((i) => (
            <g key={i} transform={`translate(${((f * 0.15 + i * w * 0.6) % (w * 1.4)) - w * 0.7},${-h * 0.2 + i * h * 0.18})`}>
              <ellipse rx={w * 0.16} ry={h * 0.05} fill={C.cloud} opacity={0.85} />
              <ellipse cx={w * 0.08} cy={-h * 0.03} rx={w * 0.1} ry={h * 0.05} fill={C.cloud} opacity={0.85} />
            </g>
          ))}
          <path d={`M${-w / 2},${h * 0.32} Q${-w * 0.1},${h * 0.18} ${w / 2},${h * 0.3} L${w / 2},${h / 2} L${-w / 2},${h / 2} Z`} fill={mode === "dusk" ? shade(C.hillShade, -0.3) : C.hill} opacity={0.85} />
        </g>
      )}
    </g>
    {/* mullions */}
    <rect x={-5} y={-h / 2} width={10} height={h} fill={frame} />
    <rect x={-w / 2} y={-5} width={w} height={10} fill={frame} />
    <rect x={-w / 2 - 26} y={h / 2 + 12} width={w + 52} height={16} rx={3} fill={shade(frame, 0.15)} />
    <rect x={-w / 2} y={-h / 2} width={w} height={h} fill="#FFFFFF" opacity={0.05} />
    <path d={`M${-w * 0.42},${-h * 0.3} L${-w * 0.2},${-h * 0.46}`} stroke="#FFFFFF" strokeWidth={6} opacity={0.18} strokeLinecap="round" />
    {curtain &&
      [-1, 1].map((s) => (
        <path key={s} transform={`scale(${s},1)`} d={`M${-w / 2 - 40},${-h / 2 - 30} Q${-w / 2 + 10 + 4 * noise1(f / 80, 3)},${0} ${-w / 2 - 20},${h / 2 + 30} L${-w / 2 - 70},${h / 2 + 30} L${-w / 2 - 70},${-h / 2 - 30} Z`} fill={curtain} />
      ))}
    {curtain && <rect x={-w / 2 - 80} y={-h / 2 - 44} width={w + 160} height={14} rx={7} fill={C.brassDark} />}
  </g>
);

export const Door: React.FC<{ x: number; y: number; w?: number; h?: number; color?: string }> = ({ x, y, w = 190, h = 360, color = C.wood }) => (
  <g transform={`translate(${x},${y})`}>
    <rect x={-w / 2 - 14} y={-h - 14} width={w + 28} height={h + 14} fill={shade(color, -0.35)} />
    <rect x={-w / 2} y={-h} width={w} height={h} fill={color} />
    <rect x={-w / 2 + 22} y={-h + 26} width={w - 44} height={h * 0.38} rx={6} fill={shade(color, -0.14)} />
    <rect x={-w / 2 + 22} y={-h * 0.5} width={w - 44} height={h * 0.4} rx={6} fill={shade(color, -0.14)} />
    <circle cx={w / 2 - 26} cy={-h * 0.5} r={8} fill={C.brass} />
    <rect x={-w / 2} y={-h} width={10} height={h} fill="#FFFFFF" opacity={0.08} />
  </g>
);

export const Frame: React.FC<{ x: number; y: number; w: number; h: number; color?: string; mat?: string; children?: React.ReactNode; rot?: number }> = ({ x, y, w, h, color = C.woodDark, mat = C.cream, children, rot = 0 }) => (
  <g transform={`translate(${x},${y}) rotate(${rot})`}>
    <rect x={-w / 2 + 6} y={-h / 2 + 10} width={w} height={h} rx={3} fill="#000" opacity={0.16} />
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={3} fill={color} />
    <rect x={-w / 2 + 10} y={-h / 2 + 10} width={w - 20} height={h - 20} fill={mat} />
    <g>{children}</g>
    <rect x={-w / 2} y={-h / 2} width={w} height={5} fill="#FFFFFF" opacity={0.12} />
  </g>
);

export const Shelf: React.FC<{ x: number; y: number; w: number; color?: string; children?: React.ReactNode }> = ({ x, y, w, color = C.wood, children }) => (
  <g transform={`translate(${x},${y})`}>
    <rect x={-w / 2 + 6} y={6} width={w} height={20} fill="#000" opacity={0.15} />
    {children}
    <rect x={-w / 2} y={0} width={w} height={18} rx={3} fill={color} />
    <rect x={-w / 2} y={0} width={w} height={4} fill={shade(color, 0.2)} />
    {[-w / 2 + 30, w / 2 - 30].map((bx, i) => (
      <path key={i} d={`M${bx - 6},18 L${bx + 6},18 L${bx + 6},44 Z`} fill={shade(color, -0.25)} />
    ))}
  </g>
);

export const Desk: React.FC<{ x: number; y: number; w?: number; h?: number; color?: string; drawers?: boolean }> = ({ x, y, w = 420, h = 170, color = C.wood, drawers = true }) => (
  <g transform={`translate(${x},${y})`}>
    <ellipse cx={0} cy={4} rx={w * 0.6} ry={16} fill="#000" opacity={0.22} />
    <rect x={-w / 2 + 14} y={-h} width={20} height={h} fill={shade(color, -0.3)} />
    <rect x={w / 2 - 34} y={-h} width={20} height={h} fill={shade(color, -0.3)} />
    {drawers && (
      <g>
        <rect x={w / 2 - 150} y={-h + 18} width={136} height={h - 22} fill={shade(color, -0.1)} />
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <rect x={w / 2 - 142} y={-h + 26 + i * ((h - 40) / 3)} width={120} height={(h - 40) / 3 - 8} rx={3} fill={shade(color, -0.2)} />
            <rect x={w / 2 - 92} y={-h + 26 + i * ((h - 40) / 3) + ((h - 40) / 3 - 8) / 2 - 3} width={20} height={6} rx={3} fill={C.brass} />
          </g>
        ))}
      </g>
    )}
    <rect x={-w / 2 - 14} y={-h - 20} width={w + 28} height={24} rx={4} fill={color} />
    <rect x={-w / 2 - 14} y={-h - 20} width={w + 28} height={5} fill={shade(color, 0.22)} />
    <rect x={-w / 2 - 14} y={-h} width={w + 28} height={6} fill="#000" opacity={0.15} />
  </g>
);

export const Chair: React.FC<{ x: number; y: number; color?: string; s?: number; flip?: boolean }> = ({ x, y, color = C.woodDark, s = 1, flip = false }) => (
  <g transform={`translate(${x},${y}) scale(${s * (flip ? -1 : 1)},${s})`}>
    <ellipse cx={0} cy={3} rx={70} ry={10} fill="#000" opacity={0.2} />
    <rect x={-50} y={-210} width={16} height={210} rx={5} fill={shade(color, -0.1)} />
    <rect x={40} y={-90} width={14} height={90} rx={5} fill={shade(color, -0.2)} />
    <rect x={-46} y={-90} width={14} height={90} rx={5} fill={shade(color, -0.2)} />
    <rect x={-56} y={-100} width={116} height={18} rx={6} fill={color} />
    <rect x={-54} y={-210} width={22} height={110} rx={8} fill={color} />
  </g>
);

export const Counter: React.FC<{ x: number; y: number; w: number; h?: number; color?: string; top?: string }> = ({ x, y, w, h = 230, color = C.wood, top = C.woodLight }) => (
  <g transform={`translate(${x},${y})`}>
    <ellipse cx={0} cy={6} rx={w * 0.55} ry={18} fill="#000" opacity={0.25} />
    <rect x={-w / 2} y={-h} width={w} height={h} fill={color} />
    {Array.from({ length: Math.max(1, Math.round(w / 160)) }, (_, i) => {
      const n = Math.max(1, Math.round(w / 160));
      return <rect key={i} x={-w / 2 + 20 + (i * (w - 40)) / n} y={-h + 40} width={(w - 40) / n - 20} height={h - 70} rx={6} fill={shade(color, -0.15)} />;
    })}
    <rect x={-w / 2 - 16} y={-h - 22} width={w + 32} height={26} rx={4} fill={top} />
    <rect x={-w / 2 - 16} y={-h - 22} width={w + 32} height={5} fill={shade(top, 0.2)} />
    <rect x={-w / 2} y={-h + 4} width={w} height={8} fill="#000" opacity={0.15} />
  </g>
);

export const Plant: React.FC<{ x: number; y: number; s?: number; f: number }> = ({ x, y, s = 1, f }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <ellipse cx={0} cy={2} rx={44} ry={8} fill="#000" opacity={0.2} />
    {[-40, -15, 10, 35, -28, 22].map((a, i) => (
      <ellipse key={i} cx={0} cy={-60} rx={13} ry={46} fill={i % 2 ? C.pineLight : C.pine} transform={`rotate(${a + 3 * noise1(f / 70 + i, 4)},0,-10)`} />
    ))}
    <path d="M-30,-40 L30,-40 L22,0 L-22,0 Z" fill={C.brick} />
    <rect x={-34} y={-46} width={68} height={10} rx={3} fill={shade(C.brick, 0.15)} />
  </g>
);

export const Rug: React.FC<{ x: number; y: number; rx: number; ry: number; color?: string; trim?: string }> = ({ x, y, rx, ry, color = C.rugRed, trim = C.rugGold }) => (
  <g transform={`translate(${x},${y})`}>
    <ellipse rx={rx} ry={ry} fill={color} />
    <ellipse rx={rx * 0.86} ry={ry * 0.8} fill="none" stroke={trim} strokeWidth={4} opacity={0.8} />
  </g>
);

export const PendantLamp: React.FC<{ id: string; x: number; y: number; f: number; color?: string; len?: number }> = ({ id, x, y, f, color = C.apronGreen, len = 260 }) => {
  const sw = 2 * noise1(f / 90, 7);
  return (
    <g transform={`translate(${x},${y}) rotate(${sw})`}>
      <line x1={0} y1={-len} x2={0} y2={0} stroke={C.ink} strokeWidth={3} />
      <path d="M-70,40 L70,40 L36,0 L-36,0 Z" fill={color} />
      <path d="M-70,40 L70,40 L64,48 L-64,48 Z" fill={shade(color, -0.2)} />
      <ellipse cx={0} cy={44} rx={26} ry={8} fill={C.glowWarm} />
      <Glow id={`${id}-g`} x={0} y={70} r={220} color={C.glowWarm} opacity={0.35} f={f} />
    </g>
  );
};

// ---------------------------------------------------------------- exteriors
export const Sky: React.FC<{ id: string; mode: "day" | "dusk" | "night" | "storm"; f: number; sun?: [number, number]; x0?: number; x1?: number; clouds?: number }> = ({ id, mode, f, sun, x0 = -1400, x1 = 3400, clouds = 6 }) => (
  <g>
    <defs>
      <SkyGrad id={`${id}-g`} mode={mode} />
      <radialGradient id={`${id}-sun`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor={mode === "night" ? C.moon : "#FFF3D6"} stopOpacity="0.55" />
        <stop offset="1" stopColor={mode === "night" ? C.moon : "#FFF3D6"} stopOpacity="0" />
      </radialGradient>
    </defs>
    <rect x={x0} y={-900} width={x1 - x0} height={2400} fill={`url(#${id}-g)`} />
    {mode === "night" &&
      Array.from({ length: 90 }, (_, i) => (
        <circle key={i} cx={x0 + rand(i, 11) * (x1 - x0)} cy={-500 + rand(i, 12) * 1000} r={0.8 + rand(i, 13) * 1.8} fill={C.star} opacity={0.35 + 0.45 * Math.abs(Math.sin(f / (30 + 20 * rand(i, 2)) + i))} />
      ))}
    {sun && (
      <g>
        <circle cx={sun[0]} cy={sun[1]} r={260} fill={`url(#${id}-sun)`} />
        <circle cx={sun[0]} cy={sun[1]} r={64} fill={mode === "night" ? C.moon : "#FFF1D2"} />
        {mode === "night" && <circle cx={sun[0] + 18} cy={sun[1] - 10} r={12} fill={C.moonShade} opacity={0.6} />}
      </g>
    )}
    {(mode === "day" || mode === "dusk") &&
      Array.from({ length: 7 }, (_, i) => {
        const span = x1 - x0;
        const bx = x0 + ((rand(i, 61) * span + f * (0.9 + 0.5 * rand(i, 62))) % span);
        const by = -120 + rand(i, 63) * 260 + 10 * Math.sin(f / 50 + i);
        const flap = 6 + 5 * Math.sin(f / 5 + i * 1.7);
        const bs = 0.7 + rand(i, 64) * 0.6;
        return (
          <path key={`b${i}`} d={`M${-14 * bs},${-flap * bs * 0.4} Q${-7 * bs},${-flap * bs} 0,0 Q${7 * bs},${-flap * bs} ${14 * bs},${-flap * bs * 0.4}`}
            transform={`translate(${bx},${by})`} stroke={mode === "dusk" ? C.inkSoft : shade(C.slate, -0.2)} strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.55} />
        );
      })}
    {mode !== "night" &&
      Array.from({ length: clouds }, (_, i) => {
        const span = x1 - x0;
        const cx = x0 + ((rand(i, 21) * span + f * (0.12 + 0.1 * rand(i, 22))) % span);
        const cy = -260 + rand(i, 23) * 420;
        const s = 0.7 + rand(i, 24) * 0.8;
        const col = mode === "storm" ? shade(C.stormTop, 0.12) : mode === "dusk" ? mixHex(C.cloud, C.duskBottom, 0.35) : C.cloud;
        return (
          <g key={i} transform={`translate(${cx},${cy}) scale(${s})`} opacity={mode === "storm" ? 0.95 : 0.9}>
            <ellipse cx={0} cy={0} rx={150} ry={34} fill={col} />
            <ellipse cx={-50} cy={-22} rx={70} ry={40} fill={col} />
            <ellipse cx={40} cy={-30} rx={80} ry={48} fill={col} />
            <ellipse cx={0} cy={14} rx={150} ry={18} fill={mode === "storm" ? shade(col, -0.25) : C.cloudShade} opacity={0.7} />
          </g>
        );
      })}
  </g>
);

export const Hills: React.FC<{ y: number; color: string; seed?: number; amp?: number; x0?: number; x1?: number }> = ({ y, color, seed = 1, amp = 60, x0 = -1400, x1 = 3400 }) => {
  const pts: string[] = [];
  for (let x = x0; x <= x1; x += 200) pts.push(`${x},${y - amp * (0.5 + 0.5 * noise1(x / 700, seed))}`);
  const ridge = (x: number) => y - amp * (0.5 + 0.5 * noise1(x / 700, seed));
  return (
    <g>
      {/* small far trees along the ridge */}
      {Array.from({ length: Math.ceil((x1 - x0) / 90) }, (_, i) => {
        if (rand(i, seed + 70) < 0.55) return null;
        const x = x0 + i * 90 + rand(i, seed + 71) * 40;
        const r = 14 + rand(i, seed + 72) * 12;
        return (
          <g key={`t${i}`} transform={`translate(${x},${ridge(x) + r * 0.6})`}>
            <rect x={-2} y={-r * 0.4} width={4} height={r} fill={shade(color, -0.3)} />
            <circle cx={0} cy={-r * 0.7} r={r} fill={shade(color, -0.14)} />
            <circle cx={-r * 0.25} cy={-r * 0.95} r={r * 0.55} fill={shade(color, -0.04)} />
          </g>
        );
      })}
      <path d={`M${x0},${y + 900} L${pts.join(" L")} L${x1},${y + 900} Z`} fill={color} />
      {/* field rows */}
      {Array.from({ length: 5 }, (_, r) => (
        <path key={`r${r}`} d={`M${x0},${y + 30 + r * r * 14} Q${(x0 + x1) / 2},${y + 10 + r * r * 14} ${x1},${y + 30 + r * r * 14}`} stroke={shade(color, -0.08)} strokeWidth={4 + r} fill="none" opacity={0.5} />
      ))}
    </g>
  );
};

export const Tree: React.FC<{ x: number; y: number; s?: number; f: number; kind?: "round" | "pine"; seed?: number; color?: string; light?: string }> = ({ x, y, s = 1, f, kind = "round", seed = 1, color = C.pine, light = C.pineLight }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <ellipse cx={0} cy={0} rx={120} ry={14} fill="#000" opacity={0.2} />
    {kind === "pine" ? (
      <g>
        <rect x={-10} y={-50} width={20} height={50} fill={C.woodDark} />
        {[0, 1, 2].map((i) => (
          <path key={i} d={`M${-90 + i * 18},${-40 - i * 70} L0,${-170 - i * 70} L${90 - i * 18},${-40 - i * 70} Z`} fill={i % 2 ? light : color} />
        ))}
      </g>
    ) : (
      <g>
        <path d="M-18,0 L-11,-200 L11,-200 L18,0 Z" fill={C.woodDark} />
        {[[-70, -230, 70], [50, -250, 80], [-10, -320, 90], [80, -190, 55], [-95, -180, 55]].map(([cx, cy, r], i) => (
          <g key={i} transform={`translate(${cx + 3 * noise1(f / 90 + i + seed, 6)},${cy})`}>
            <circle r={r} fill={color} />
            <circle cx={-r * 0.2} cy={-r * 0.2} r={r * 0.78} fill={light} />
            <circle cx={-r * 0.35} cy={-r * 0.35} r={r * 0.33} fill={shade(light, 0.12)} opacity={0.7} />
          </g>
        ))}
      </g>
    )}
  </g>
);

export const House: React.FC<{
  x: number; y: number; w?: number; h?: number; wall?: string; roof?: string; door?: string; trim?: string; lit?: boolean; f: number; porch?: boolean; dormer?: boolean; chimney?: boolean;
  /** name board on the wall between the roof line and the door (or porch roof); text always fits */
  sign?: string; signShow?: number;
}> = ({ x, y, w = 420, h = 260, wall = C.timberWhite, roof = C.roofSlate, door = C.royalRed, trim = C.shirtWhite, lit = false, f, porch = false, dormer = false, chimney = true, sign, signShow = 1 }) => {
  const win = lit ? C.windowWarm : C.slateBlue;
  return (
    <g transform={`translate(${x},${y})`}>
      <ellipse cx={0} cy={4} rx={w * 0.62} ry={18} fill="#000" opacity={0.22} />
      {chimney && <rect x={w * 0.22} y={-h - h * 0.62} width={34} height={h * 0.5} fill={C.brickWall} />}
      <rect x={-w / 2} y={-h} width={w} height={h} fill={wall} />
      <rect x={-w / 2} y={-h} width={w * 0.5} height={h} fill="#FFFFFF" opacity={0.05} />
      <path d={`M${-w / 2 - 30},${-h + 6} L0,${-h - h * 0.62} L${w / 2 + 30},${-h + 6} Z`} fill={roof} />
      <path d={`M${-w / 2 - 30},${-h + 6} L0,${-h - h * 0.62} L0,${-h - h * 0.62 + 14} L${-w / 2 - 14},${-h + 6} Z`} fill="#FFFFFF" opacity={0.08} />
      <rect x={-w / 2} y={-h} width={w} height={12} fill="#000" opacity={0.12} />
      {dormer && (
        <g transform={`translate(0,${-h - h * 0.2})`}>
          <rect x={-40} y={-36} width={80} height={56} fill={wall} />
          <path d="M-54,-30 L0,-70 L54,-30 Z" fill={shade(roof, -0.1)} />
          <rect x={-24} y={-24} width={48} height={36} fill={win} />
        </g>
      )}
      {[-1, 1].map((s) => (
        <g key={s} transform={`translate(${s * w * 0.28},${-h * 0.58})`}>
          <rect x={-46} y={-40} width={92} height={80} fill={win} />
          {lit && <rect x={-46} y={-40} width={92} height={80} fill={C.windowGlow} opacity={0.3 + 0.1 * noise1(f / 40 + s, 3)} />}
          <rect x={-3} y={-40} width={6} height={80} fill={trim} />
          <rect x={-46} y={-3} width={92} height={6} fill={trim} />
          <rect x={-54} y={40} width={108} height={10} fill={trim} />
          {[-1, 1].map((k) => (
            <rect key={k} x={k * 54 - (k > 0 ? 0 : 22)} y={-44} width={22} height={88} fill={shade(door, -0.1)} />
          ))}
        </g>
      ))}
      <rect x={-42} y={-h * 0.62} width={84} height={h * 0.62} fill={door} />
      <circle cx={26} cy={-h * 0.3} r={5} fill={C.brass} />
      {porch && (
        <g>
          <rect x={-w / 2 - 20} y={-h * 0.78} width={w + 40} height={14} fill={shade(roof, 0.05)} />
          {[-w / 2 - 6, -w / 4, w / 4, w / 2 + 6].map((px, i) => (
            <rect key={i} x={px - 6} y={-h * 0.78} width={12} height={h * 0.78} fill={trim} />
          ))}
          <rect x={-w / 2 - 20} y={-14} width={w + 40} height={14} fill={shade(wall, -0.25)} />
        </g>
      )}
      {sign && (() => {
        const top = -h + 14;
        const bot = porch ? -h * 0.78 - 4 : -h * 0.62 - 6;
        const bh = Math.min(64, bot - top - 8);
        const bw = w - 40;
        const cy = (top + bot) / 2;
        return (
          <g transform={`translate(0,${cy}) scale(${Math.max(0.001, signShow)})`} opacity={Math.min(1, signShow * 2)}>
            <rect x={-bw / 2 + 4} y={-bh / 2 + 5} width={bw} height={bh} rx={6} fill="#000" opacity={0.22} />
            <rect x={-bw / 2} y={-bh / 2} width={bw} height={bh} rx={6} fill={C.woodDark} />
            <rect x={-bw / 2 + 4} y={-bh / 2 + 4} width={bw - 8} height={bh - 8} rx={4} fill={C.cream} />
            <FitText text={sign} x={0} y={0} w={bw - 30} size={bh * 0.6} fill={C.ink} />
          </g>
        );
      })()}
    </g>
  );
};

export const Street: React.FC<{ y: number; x0?: number; x1?: number; road?: string; walk?: string }> = ({ y, x0 = -1400, x1 = 3400, road = C.slate, walk = C.stone }) => (
  <g>
    <rect x={x0} y={y} width={x1 - x0} height={60} fill={walk} />
    {Array.from({ length: Math.ceil((x1 - x0) / 150) }, (_, i) => (
      <rect key={i} x={x0 + i * 150} y={y} width={3} height={60} fill={shade(walk, -0.2)} />
    ))}
    <rect x={x0} y={y + 60} width={x1 - x0} height={14} fill={shade(walk, -0.25)} />
    {Array.from({ length: Math.ceil((x1 - x0) / 75) }, (_, i) => (
      <rect key={`k${i}`} x={x0 + i * 75} y={y + 60} width={2} height={14} fill={shade(walk, -0.4)} opacity={0.6} />
    ))}
    {Array.from({ length: Math.ceil((x1 - x0) / 150) }, (_, i) =>
      rand(i, 81) > 0.7 ? (
        <path key={`c${i}`} d={`M${x0 + i * 150 + 30},${y + 8} l14,16 l-6,12 l12,18`} stroke={shade(walk, -0.22)} strokeWidth={2} fill="none" opacity={0.7} />
      ) : null,
    )}
    <rect x={x0} y={y} width={x1 - x0} height={4} fill="#FFFFFF" opacity={0.18} />
    <rect x={x0} y={y + 74} width={x1 - x0} height={900} fill={road} />
    <rect x={x0} y={y + 74} width={x1 - x0} height={18} fill="#000" opacity={0.14} />
    {Array.from({ length: Math.ceil((x1 - x0) / 700) }, (_, i) => (
      <g key={`d${i}`} transform={`translate(${x0 + 340 + i * 700},${y + 84})`}>
        <rect x={-34} y={0} width={68} height={12} rx={3} fill={shade(road, -0.3)} />
        {[0, 1, 2, 3, 4].map((k) => <rect key={k} x={-28 + k * 13} y={2} width={6} height={8} fill={shade(road, -0.5)} />)}
      </g>
    ))}
    {Array.from({ length: Math.ceil((x1 - x0) / 900) }, (_, i) => (
      <g key={`m${i}`} transform={`translate(${x0 + 620 + i * 900},${y + 160})`}>
        <ellipse rx={56} ry={13} fill={shade(road, -0.22)} />
        <ellipse rx={46} ry={9} fill="none" stroke={shade(road, 0.12)} strokeWidth={2} opacity={0.6} />
      </g>
    ))}
    {Array.from({ length: 40 }, (_, i) => (
      <rect key={`g${i}`} x={x0 + rand(i, 91) * (x1 - x0)} y={y + 100 + rand(i, 92) * 300} width={10 + rand(i, 93) * 30} height={3} rx={1.5} fill={shade(road, rand(i, 94) > 0.5 ? 0.1 : -0.15)} opacity={0.6} />
    ))}
    {Array.from({ length: Math.ceil((x1 - x0) / 260) }, (_, i) => (
      <rect key={i} x={x0 + i * 260} y={y + 230} width={130} height={10} rx={5} fill={C.cream} opacity={0.55} />
    ))}
  </g>
);

export const Lamppost: React.FC<{ id: string; x: number; y: number; s?: number; lit?: boolean; f: number }> = ({ id, x, y, s = 1, lit = false, f }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <ellipse cx={0} cy={2} rx={30} ry={6} fill="#000" opacity={0.2} />
    <rect x={-6} y={-330} width={12} height={330} fill={C.ink} />
    <rect x={-14} y={-20} width={28} height={20} fill={C.ink} />
    <path d="M-24,-330 L24,-330 L16,-370 L-16,-370 Z" fill={lit ? C.windowWarm : C.steel} />
    <path d="M-30,-330 L30,-330 L22,-322 L-22,-322 Z" fill={C.ink} />
    {lit && <Glow id={`${id}-g`} x={0} y={-345} r={120} color={C.glowWarm} opacity={0.5} f={f} />}
  </g>
);

/** Two skies crossfaded by t (0 = `from`, 1 = `to`), so a change of weather or time of day never pops. */
export const SkyMix: React.FC<{ id: string; from: "day" | "dusk" | "night" | "storm"; to: "day" | "dusk" | "night" | "storm"; t: number; f: number; sun?: [number, number]; x0?: number; x1?: number; clouds?: number }> = ({ id, from, to, t, ...rest }) => {
  const k = Math.max(0, Math.min(1, t));
  const e = k * k * (3 - 2 * k);
  return (
    <g>
      {e < 1 && <Sky id={`${id}-a`} mode={from} {...rest} />}
      {e > 0 && <g opacity={e}><Sky id={`${id}-b`} mode={to} {...rest} /></g>}
    </g>
  );
};

/** A lightning flash level 0..1 that eases up over 10 frames and decays over ~40, once every `every` frames. */
export const flashAt = (f: number, every: number, offset = 0) => {
  const p = (((f - offset) % every) + every) % every;
  const u = p / 10;
  return p < 10 ? u * u * (3 - 2 * u) : Math.exp(-(p - 10) / 13);
};

export const Skyline: React.FC<{ y: number; seed?: number; color: string; lit?: boolean; f: number; x0?: number; x1?: number; hmin?: number; hmax?: number; winColor?: string }> = ({
  y, seed = 1, color, lit = false, f, x0 = -1400, x1 = 3400, hmin = 200, hmax = 600, winColor,
}) => {
  const out: React.ReactNode[] = [];
  let x = x0;
  let i = 0;
  while (x < x1) {
    const w = 110 + rand(i, seed) * 160;
    const h = hmin + rand(i + 50, seed) * (hmax - hmin);
    const c = shade(color, (rand(i + 99, seed) - 0.5) * 0.12);
    out.push(
      <g key={i}>
        <rect x={x} y={y - h} width={w - 8} height={h + 10} fill={c} />
        {/* lit side, roof ledge and a few rooftop details */}
        <rect x={x} y={y - h} width={(w - 8) * 0.22} height={h + 10} fill="#FFFFFF" opacity={0.05} />
        <rect x={x - 4} y={y - h - 8} width={w} height={10} fill={shade(c, 0.1)} />
        {rand(i + 7, seed) > 0.6 && <rect x={x + w * 0.3} y={y - h - 40} width={w * 0.3} height={40} fill={c} />}
        {rand(i + 17, seed) > 0.72 && (
          <g transform={`translate(${x + w * 0.7},${y - h - 8})`}>
            <rect x={-3} y={-22} width={4} height={22} fill={shade(c, -0.25)} />
            <rect x={13} y={-22} width={4} height={22} fill={shade(c, -0.25)} />
            <path d="M-6,-22 L20,-22 L20,-50 Q7,-58 -6,-50 Z" fill={shade(c, -0.12)} />
            <path d="M-8,-50 L7,-64 L22,-50 Z" fill={shade(c, -0.2)} />
          </g>
        )}
        {rand(i + 27, seed) > 0.75 && <rect x={x + w * 0.18} y={y - h - 70} width={3} height={62} fill={shade(c, -0.3)} />}
        {Array.from({ length: Math.floor(h / 46) }, (_, r) =>
          Array.from({ length: Math.floor((w - 20) / 34) }, (_, k) => {
            const on = rand(i * 31 + r * 7 + k, seed + 3) > (lit ? 0.45 : 0.7);
            return on ? (
              <rect key={`${r}-${k}`} x={x + 12 + k * 34} y={y - h + 18 + r * 46} width={18} height={24} fill={winColor ?? (lit ? C.windowWarm : shade(c, 0.18))}
                opacity={lit ? 0.75 + 0.25 * noise1(f / 60 + i + r + k, 2) : 0.6} />
            ) : null;
          }),
        )}
      </g>,
    );
    x += w;
    i++;
  }
  return <g>{out}</g>;
};

export const ColumnBuilding: React.FC<{ x: number; y: number; w: number; h: number; color?: string; dome?: boolean; cols?: number; steps?: boolean; sign?: string }> = ({ x, y, w, h, color = C.marble, dome = false, cols = 6, steps = true }) => {
  const sh = shade(color, -0.18);
  return (
    <g transform={`translate(${x},${y})`}>
      <ellipse cx={0} cy={6} rx={w * 0.6} ry={22} fill="#000" opacity={0.22} />
      {dome && (
        <g>
          <rect x={-w * 0.18} y={-h - 200} width={w * 0.36} height={120} fill={color} />
          {Array.from({ length: 7 }, (_, i) => (
            <rect key={i} x={-w * 0.17 + i * (w * 0.34) / 6 - 4} y={-h - 196} width={8} height={112} fill={sh} />
          ))}
          <path d={`M${-w * 0.2},${-h - 200} Q0,${-h - 420} ${w * 0.2},${-h - 200} Z`} fill={color} />
          <path d={`M${-w * 0.2},${-h - 200} Q${-w * 0.1},${-h - 360} 0,${-h - 372} L0,${-h - 200} Z`} fill="#FFFFFF" opacity={0.12} />
          <rect x={-8} y={-h - 450} width={16} height={60} fill={color} />
          <circle cx={0} cy={-h - 455} r={10} fill={color} />
        </g>
      )}
      <rect x={-w / 2} y={-h} width={w} height={h} fill={sh} />
      <path d={`M${-w / 2 - 30},${-h} L0,${-h - 120} L${w / 2 + 30},${-h} Z`} fill={color} />
      <path d={`M${-w / 2},${-h + 2} L0,${-h - 100} L${w / 2},${-h + 2} Z`} fill={sh} opacity={0.6} />
      <rect x={-w / 2 - 30} y={-h} width={w + 60} height={30} fill={color} />
      {Array.from({ length: cols }, (_, i) => {
        const cx = -w / 2 + 40 + (i * (w - 80)) / (cols - 1);
        return (
          <g key={i}>
            <rect x={cx - 20} y={-h + 30} width={40} height={h - 60} fill={color} />
            <rect x={cx - 20} y={-h + 30} width={12} height={h - 60} fill="#FFFFFF" opacity={0.18} />
            <rect x={cx + 10} y={-h + 30} width={10} height={h - 60} fill="#000" opacity={0.08} />
            <rect x={cx - 26} y={-h + 30} width={52} height={14} fill={color} />
            <rect x={cx - 26} y={-44} width={52} height={14} fill={color} />
          </g>
        );
      })}
      {steps &&
        [0, 1, 2].map((i) => <rect key={i} x={-w / 2 - 40 - i * 20} y={-30 + i * 10} width={w + 80 + i * 40} height={12} fill={shade(color, -0.05 * i)} />)}
    </g>
  );
};

export const Factory: React.FC<{ x: number; y: number; w: number; h: number; f: number; color?: string; roof?: string }> = ({ x, y, w, h, f, color = C.brickWall, roof = C.slateDark }) => {
  const n = Math.max(3, Math.round(w / 140));
  const tw = w / n;
  return (
    <g transform={`translate(${x},${y})`}>
      <ellipse cx={0} cy={6} rx={w * 0.6} ry={20} fill="#000" opacity={0.22} />
      {[w * 0.32, w * 0.42].map((cx, i) => (
        <g key={i}>
          <rect x={cx - 22} y={-h - 260} width={44} height={260} fill={shade(color, -0.12)} />
          <rect x={cx - 28} y={-h - 270} width={56} height={16} fill={shade(color, -0.25)} />
          <Smoke x={cx} y={-h - 280} f={f + i * 70} s={1.2} />
        </g>
      ))}
      <rect x={-w / 2} y={-h} width={w} height={h} fill={color} />
      {Array.from({ length: n }, (_, i) => (
        <g key={i}>
          <path d={`M${-w / 2 + i * tw},${-h} L${-w / 2 + i * tw},${-h - 70} L${-w / 2 + (i + 1) * tw},${-h} Z`} fill={roof} />
          <path d={`M${-w / 2 + i * tw + 6},${-h - 6} L${-w / 2 + i * tw + 6},${-h - 56} L${-w / 2 + i * tw + tw * 0.55},${-h - 26} L${-w / 2 + i * tw + tw * 0.55},${-h - 6} Z`} fill={C.slateBlue} opacity={0.8} />
          {[0, 1].map((r) => (
            <rect key={r} x={-w / 2 + i * tw + tw * 0.2} y={-h + 40 + r * (h * 0.4)} width={tw * 0.6} height={h * 0.25} rx={tw * 0.3 * (r === 0 ? 1 : 0)} fill={C.slateBlue} />
          ))}
        </g>
      ))}
      {Array.from({ length: Math.round(h / 22) }, (_, r) => (
        <rect key={r} x={-w / 2} y={-h + r * 22} width={w} height={2} fill="#000" opacity={0.07} />
      ))}
    </g>
  );
};

export const Smoke: React.FC<{ x: number; y: number; f: number; s?: number; color?: string; n?: number }> = ({ x, y, f, s = 1, color = C.cloudShade, n = 6 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    {Array.from({ length: n }, (_, i) => {
      const t = ((f / 160 + i / n) % 1 + 1) % 1;
      return (
        <circle key={i} cx={t * 90 + 14 * noise1(f / 60 + i, 3)} cy={-t * 220} r={18 + t * 44} fill={color} opacity={0.55 * (1 - t)} />
      );
    })}
  </g>
);

export const Car: React.FC<{ x: number; y: number; s?: number; color?: string; f: number; roll?: number }> = ({ x, y, s = 1, color = C.suitNavy, f, roll = 0 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <ellipse cx={0} cy={6} rx={250} ry={18} fill="#000" opacity={0.28} />
    <path d="M-230,-40 Q-232,-96 -170,-104 L-110,-108 Q-70,-180 0,-182 L70,-180 Q120,-176 150,-110 L210,-100 Q246,-90 240,-40 Z" fill={color} />
    <path d="M-92,-112 Q-60,-166 -4,-166 L-4,-112 Z" fill={C.slateBlue} />
    <path d="M10,-166 L66,-164 Q104,-156 126,-112 L10,-112 Z" fill={C.slateBlue} />
    <path d="M-80,-130 L-40,-160" stroke="#FFFFFF" strokeWidth={6} opacity={0.18} strokeLinecap="round" />
    <rect x={-236} y={-52} width={476} height={14} rx={7} fill={C.steel} />
    <path d="M-220,-90 L220,-90" stroke="#FFFFFF" strokeWidth={4} opacity={0.12} />
    <ellipse cx={226} cy={-70} rx={12} ry={9} fill={C.windowGlow} />
    {[-140, 140].map((wx, i) => (
      <g key={i} transform={`translate(${wx},-30)`}>
        <circle r={44} fill={C.ink} />
        <circle r={22} fill={C.steel} />
        <g transform={`rotate(${roll})`}>
          {[0, 60, 120].map((a) => (
            <rect key={a} x={-2} y={-20} width={4} height={40} fill={C.steelDark} transform={`rotate(${a})`} />
          ))}
        </g>
      </g>
    ))}
    <path d="M-60,-110 L-60,-40 M60,-110 L60,-40" stroke={shade(color, -0.25)} strokeWidth={3} />
  </g>
);

export const Fence: React.FC<{ x0: number; x1: number; y: number; color?: string }> = ({ x0, x1, y, color = C.shirtWhite }) => (
  <g>
    <rect x={x0} y={y - 60} width={x1 - x0} height={10} fill={shade(color, -0.1)} />
    <rect x={x0} y={y - 26} width={x1 - x0} height={10} fill={shade(color, -0.1)} />
    {Array.from({ length: Math.ceil((x1 - x0) / 40) }, (_, i) => (
      <path key={i} d={`M${x0 + i * 40},${y} L${x0 + i * 40},${y - 80} L${x0 + i * 40 + 12},${y - 92} L${x0 + i * 40 + 24},${y - 80} L${x0 + i * 40 + 24},${y} Z`} fill={color} />
    ))}
  </g>
);

export const Rain: React.FC<{ f: number; n?: number; x0?: number; x1?: number; opacity?: number }> = ({ f, n = 140, x0 = -300, x1 = 2300, opacity = 0.45 }) => (
  <g opacity={opacity}>
    {Array.from({ length: n }, (_, i) => {
      const x = x0 + rand(i, 31) * (x1 - x0) - ((f * 6) % 200);
      const y = ((rand(i, 32) * 1400 + f * (22 + 8 * rand(i, 33))) % 1400) - 200;
      return <line key={i} x1={x} y1={y} x2={x - 8} y2={y + 34} stroke={C.rain} strokeWidth={2} strokeLinecap="round" />;
    })}
  </g>
);

/** Wall sconce: brass plate, curved arm, small shade, warm glow. Origin = wall plate centre. */
export const Sconce: React.FC<{ id: string; x: number; y: number; s?: number; f: number; lit?: boolean }> = ({ id, x, y, s = 1, f, lit = true }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    {lit && <Glow id={`${id}-g`} x={0} y={-46} r={110} color={C.glowWarm} opacity={0.32} f={f} />}
    <rect x={-9} y={-16} width={18} height={40} rx={8} fill={C.brassDark} />
    <path d="M0,6 Q22,6 22,-24" stroke={C.brassDark} strokeWidth={6} fill="none" strokeLinecap="round" />
    <path d="M8,-26 L36,-26 L30,-60 L14,-60 Z" fill={lit ? C.windowWarm : C.paper} />
    <path d="M8,-26 L36,-26 L33,-34 L11,-34 Z" fill="#000" opacity={0.08} />
  </g>
);
