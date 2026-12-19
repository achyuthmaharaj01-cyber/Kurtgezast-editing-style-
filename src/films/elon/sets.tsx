// Shared sets for the Elon film. Interiors are split into depth planes so the camera's parallax
// works: the view outside (depth ~0.3), the back wall with its window holes and dressing
// (~0.85), the floor (~0.92), the action plane (1) and a foreground frame (~1.4).
import React from "react";
import { C } from "../../style/tokens";
import { clamp, fbm, mixHex, noise1, rand, shade } from "../../lib/anim";
import { Sky, Skyline, Hills, SkyMix } from "../../sets/kit";
import { Beam, Haze, LightPool, PCeiling, PFloor, Snow } from "../jensen/world";
import { DomeChurch, Petals } from "./things";
import { Stars } from "./space";

type Win = { x: number; y: number; w: number; h: number; cols?: number; rows?: number };

/** Back wall with window holes, panelling, cornice, skirting, ceiling lamps. `night` 0..1 dims it.
 *  Children are wall dressing (frames, shelves, boards) drawn on the wall. */
export const RoomBack: React.FC<{
  id: string; f: number; wall: string; wins?: Win[]; frame?: string; night?: number; x0?: number; x1?: number; floorY?: number;
  panels?: "none" | "wainscot" | "slats" | "brick" | "glass"; lamps?: number; ceiling?: string; lampColor?: string; children?: React.ReactNode;
}> = ({ id, f, wall, wins = [], frame = C.frameDark, night = 0, x0 = -900, x1 = 3000, floorY = 700, panels = "wainscot", lamps = 7, ceiling, lampColor = C.windowGlow, children }) => {
  const W0 = mixHex(wall, C.nightTop, night * 0.55);
  const holes = wins.map((w) => `M${w.x},${w.y} L${w.x + w.w},${w.y} L${w.x + w.w},${w.y + w.h} L${w.x},${w.y + w.h} Z`).join(" ");
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-wg`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={shade(W0, -0.14)} />
          <stop offset="0.6" stopColor={W0} />
          <stop offset="1" stopColor={shade(W0, -0.06)} />
        </linearGradient>
      </defs>
      <path fillRule="evenodd" d={`M${x0},-500 L${x1},-500 L${x1},${floorY} L${x0},${floorY} Z ${holes}`} fill={`url(#${id}-wg)`} />
      {panels === "slats" &&
        Array.from({ length: Math.ceil((x1 - x0) / 46) }, (_, i) => <rect key={i} x={x0 + i * 46} y={-500} width={4} height={floorY + 500} fill="#000" opacity={0.07} />)}
      {panels === "brick" &&
        Array.from({ length: Math.ceil((floorY + 500) / 40) }, (_, r) =>
          Array.from({ length: Math.ceil((x1 - x0) / 120) }, (_, i) => (
            <rect key={`${r}-${i}`} x={x0 + i * 120 + (r % 2) * 60} y={-500 + r * 40} width={112} height={34} rx={3} fill={shade(W0, (rand(r * 50 + i, 3) - 0.5) * 0.12)} />
          )),
        )}
      {panels === "wainscot" && (
        <g>
          <rect x={x0} y={floorY - 250} width={x1 - x0} height={250} fill={shade(W0, -0.12)} />
          <rect x={x0} y={floorY - 254} width={x1 - x0} height={10} fill={shade(W0, 0.12)} />
          {Array.from({ length: Math.ceil((x1 - x0) / 200) }, (_, i) => (
            <rect key={i} x={x0 + 20 + i * 200} y={floorY - 220} width={160} height={180} rx={4} fill="none" stroke={shade(W0, -0.22)} strokeWidth={4} />
          ))}
        </g>
      )}
      {/* window frames, sills and reveals */}
      {wins.map((w, i) => {
        const cols = w.cols ?? 2;
        const rows = w.rows ?? 1;
        return (
          <g key={i}>
            <rect x={w.x - 14} y={w.y - 14} width={w.w + 28} height={14} fill={frame} />
            <rect x={w.x - 14} y={w.y + w.h} width={w.w + 28} height={20} fill={frame} />
            <rect x={w.x - 24} y={w.y + w.h + 14} width={w.w + 48} height={12} rx={4} fill={shade(frame, 0.2)} />
            <rect x={w.x - 14} y={w.y} width={14} height={w.h} fill={frame} />
            <rect x={w.x + w.w} y={w.y} width={14} height={w.h} fill={frame} />
            {Array.from({ length: cols - 1 }, (_, c) => <rect key={`c${c}`} x={w.x + ((c + 1) * w.w) / cols - 6} y={w.y} width={12} height={w.h} fill={frame} />)}
            {Array.from({ length: rows - 1 }, (_, r) => <rect key={`r${r}`} x={w.x} y={w.y + ((r + 1) * w.h) / rows - 6} width={w.w} height={12} fill={frame} />)}
            <path d={`M${w.x + w.w * 0.12},${w.y + w.h} L${w.x + w.w * 0.36},${w.y} L${w.x + w.w * 0.48},${w.y} L${w.x + w.w * 0.24},${w.y + w.h} Z`} fill="#FFF" opacity={0.08 * (1 - night * 0.5)} />
          </g>
        );
      })}
      {children}
      {/* cornice and ceiling */}
      <PCeiling id={`${id}-ce`} y={-110} color={ceiling ?? shade(W0, -0.25)} lamp={lampColor} rows={2} cols={lamps} f={f} x0={x0} x1={x1} h={420} />
      <rect x={x0} y={-114} width={x1 - x0} height={22} fill={shade(W0, 0.1)} />
      <rect x={x0} y={-92} width={x1 - x0} height={6} fill="#000" opacity={0.12} />
      {/* skirting */}
      <rect x={x0} y={floorY - 26} width={x1 - x0} height={26} fill={shade(W0, -0.3)} />
      <rect x={x0} y={floorY - 26} width={x1 - x0} height={4} fill="#FFF" opacity={0.15} />
    </g>
  );
};

export const RoomFloor: React.FC<{ id: string; y?: number; color: string; dark: string; kind?: "boards" | "tiles" | "checker" | "carpet"; night?: number; pool?: string; poolO?: number; x0?: number; x1?: number }> = ({
  id, y = 700, color, dark, kind = "boards", night = 0, pool = C.windowGlow, poolO = 0.16, x0 = -900, x1 = 3000,
}) => (
  <g>
    <PFloor id={`${id}-f`} y={y} x0={x0} x1={x1} vx={960} depth={700} color={mixHex(color, C.nightTop, night * 0.5)} dark={mixHex(dark, C.nightTop, night * 0.5)} kind={kind} cols={30} />
    <LightPool id={`${id}-lp`} x={960} y={y + 180} rx={900} ry={140} color={pool} o={poolO} />
  </g>
);

/** City outside the windows: sky, two skyline planes and haze. */
export const CityView: React.FC<{ id: string; f: number; mode: "day" | "dusk" | "night"; seed?: number; sunX?: number }> = ({ id, f, mode, seed = 3, sunX = 1500 }) => {
  const far = mode === "night" ? mixHex(C.nightTop, C.slateBlue, 0.25) : mode === "dusk" ? mixHex(C.duskTop, C.slateBlue, 0.4) : C.mtnFarShade;
  const near = mode === "night" ? mixHex(C.nightTop, C.slateBlue, 0.45) : mode === "dusk" ? mixHex(C.slateBlue, C.nightTop, 0.4) : C.steelBlue;
  return (
    <g>
      <Sky id={`${id}-sky`} mode={mode} f={f} x0={-1400} x1={3400} sun={[sunX, mode === "day" ? 160 : 420]} clouds={5} />
      {mode === "night" && <Stars f={f} x0={-1400} x1={3400} y0={-700} y1={400} n={120} seed={seed} />}
      <Skyline y={560} seed={seed} color={far} f={f} x0={-1400} x1={3400} hmin={80} hmax={280} lit={mode !== "day"} />
      <Haze id={`${id}-h`} y0={260} y1={640} color={mode === "night" ? C.nightBottom : mode === "dusk" ? C.duskBottom : C.skyDayBottom} o={0.4} />
      <Skyline y={680} seed={seed + 4} color={near} f={f} x0={-1400} x1={3400} hmin={140} hmax={420} lit={mode !== "day"} />
    </g>
  );
};

/** Moscow in snow: storm-dusk sky, onion domes, snowy roofs, falling snow. */
export const SnowView: React.FC<{ id: string; f: number; x?: number }> = ({ id, f, x = 1100 }) => (
  <g>
    <Sky id={`${id}-sky`} mode="storm" f={f} x0={-1400} x1={3400} clouds={6} />
    <Skyline y={600} seed={41} color={mixHex(C.stormTop, C.snowWall, 0.25)} f={f} x0={-1400} x1={3400} hmin={80} hmax={240} lit />
    <g transform={`translate(${x},640)`}>
      <DomeChurch s={0.85} f={f} />
    </g>
    <Haze id={`${id}-h`} y0={300} y1={700} color={C.stormBottom} o={0.35} />
    <Skyline y={720} seed={43} color={mixHex(C.stormTop, C.nightTop, 0.3)} f={f} x0={-1400} x1={3400} hmin={60} hmax={180} lit />
    {/* snow caps on the near roofs */}
    <rect x={-1400} y={700} width={4800} height={30} fill={C.snow} opacity={0.6} />
    <Snow f={f} n={90} x0={-1400} x1={3400} y0={-600} y1={900} o={0.8} />
  </g>
);

/** Pretoria street in spring: jacaranda canopy, a whitewashed house with a red roof, a low wall. */
export { Petals };

/** Generic gentle night sky with a milky band. */
export const NightSky: React.FC<{ id: string; f: number; band?: number }> = ({ id, f, band = 1 }) => (
  <g>
    <defs>
      <linearGradient id={`${id}-g`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={C.spaceTop} />
        <stop offset="0.6" stopColor={C.nightTop} />
        <stop offset="1" stopColor={mixHex(C.nightBottom, C.duskBottom, 0.25)} />
      </linearGradient>
      <radialGradient id={`${id}-mw`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor={C.screenGlow} stopOpacity={0.16 * band} />
        <stop offset="0.5" stopColor={C.plum} stopOpacity={0.1 * band} />
        <stop offset="1" stopColor={C.plum} stopOpacity={0} />
      </radialGradient>
    </defs>
    <rect x={-1600} y={-1400} width={5200} height={2800} fill={`url(#${id}-g)`} />
    <ellipse cx={900} cy={-100} rx={2600} ry={260} fill={`url(#${id}-mw)`} transform="rotate(-18 900 -100)" />
    <Stars f={f} x0={-1600} x1={3600} y0={-1400} y1={700} n={300} seed={7} />
  </g>
);

export { Sky, Skyline, Hills, SkyMix, Beam, Haze, LightPool, Snow, fbm, noise1, clamp };
