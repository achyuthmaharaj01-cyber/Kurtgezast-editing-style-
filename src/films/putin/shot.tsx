// Shot wrapper and shared kit for the Putin film. Every set has four Z-depth planes plus the
// character plane (BIBLE §2): far (0.25), back (0.7), mid (0.9), act (1, characters, callouts),
// fg (1.35 framing). Camera keys come from `drift`, `pushTo` or `moves`.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Camera, CamKeys, Layer } from "../../components/camera/Camera";
import { E, Key, clamp, keys, noise1, rand, shade, tween } from "../../lib/anim";
import { FONT } from "../../style/tokens";
import { P } from "./palette";

export const Shot: React.FC<{
  f: number;
  k: CamKeys;
  id: string;
  bg?: string;
  far?: React.ReactNode;
  back?: React.ReactNode;
  mid?: React.ReactNode;
  fg?: React.ReactNode;
  /** between the action and the foreground (depth 1.12): hanging lamps, near props */
  near?: React.ReactNode;
  /** screen-space air (snow, motes, glows) drawn above everything */
  air?: React.ReactNode;
  dof?: number;
  focus?: number;
  float?: number;
  depths?: [number, number, number, number];
  children?: React.ReactNode;
}> = ({ f, k, id, bg = "#000", far, back, mid, fg, near, air, dof = 0, focus = 1, float = 1, depths = [0.25, 0.7, 0.9, 1.35], children }) => (
  <AbsoluteFill style={{ background: bg }} data-cam-moving={camSpeed(k, f) > 0.25 ? "1" : "0"}>
    <Camera f={f} k={k} id={id} dof={dof} focus={focus} float={float}>
      {far && <Layer depth={depths[0]} name="far">{far}</Layer>}
      {back && <Layer depth={depths[1]} name="back">{back}</Layer>}
      {mid && <Layer depth={depths[2]} name="mid">{mid}</Layer>}
      {children && <Layer depth={1} name="act">{children}</Layer>}
      {near && <Layer depth={1.12} name="near">{near}</Layer>}
      {fg && <Layer depth={depths[3]} name="fg">{fg}</Layer>}
    </Camera>
    {air && (
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        {air}
      </svg>
    )}
  </AbsoluteFill>
);

/** On-screen camera speed in px per frame (pan scaled by zoom, plus zoom change across the frame). */
const camSpeed = (k: CamKeys, f: number) => {
  const at = (g: number) => [k.x ? keys(g, k.x) : 0, k.y ? keys(g, k.y) : 0, k.z ? keys(g, k.z) : 1];
  const [x0, y0, z0] = at(f), [x1, y1, z1] = at(f + 1);
  return Math.hypot((x1 - x0) * z1, (y1 - y0) * z1) + Math.abs(z1 - z0) * 1100;
};

export type V3 = [number, number, number];
/** Slow camera from framing a to framing b over the beat (world point x, y at zoom z). */
export const drift = (dur: number, a: V3, b: V3, ease = E.inOutSine, t0 = 0): CamKeys => ({
  x: [[t0, a[0] - 960], [dur, b[0] - 960, ease]],
  y: [[t0, a[1] - 540], [dur, b[1] - 540, ease]],
  z: [[t0, a[2]], [dur, b[2], ease]],
});
/** A list of framings [frame, x, y, z, ease?] (absolute holds between them). */
export const path = (list: [number, number, number, number, ((t: number) => number)?][]): CamKeys => ({
  x: list.map(([f, x, , , e]) => [f, x - 960, e] as Key),
  y: list.map(([f, , y, , e]) => [f, y - 540, e] as Key),
  z: list.map(([f, , , z, e]) => [f, z, e] as Key),
});
export const zAt = (k: CamKeys, f: number) => (k.z ? keys(f, k.z) : 1);
/** a shake offset for impacts: decays over `len` frames */
export const shake = (f: number, t: number, amp = 10, len = 24) => {
  const d = f - t;
  if (d < 0 || d > len) return { x: 0, y: 0 };
  const a = amp * (1 - d / len) ** 2;
  return { x: a * noise1(d * 0.9, 3), y: a * noise1(d * 0.9, 7) };
};
export const shaken = (k: CamKeys, f: number, t: number, amp = 10, len = 24): CamKeys => {
  const s = shake(f, t, amp, len);
  return { ...k, x: (k.x ?? [[0, 0]]).map(([fr, v, e]) => [fr, v + s.x, e] as Key), y: (k.y ?? [[0, 0]]).map(([fr, v, e]) => [fr, v + s.y, e] as Key) };
};

export const appear = (f: number, t: number, len = 14) => clamp((f - t) / len);
export const vanish = (f: number, t: number, len = 14) => 1 - clamp((f - t) / len);

// ------------------------------------------------------------------ ambient
export const SnowFall: React.FC<{ f: number; n?: number; seed?: number; o?: number; size?: number; speed?: number; wind?: number; x0?: number; x1?: number; y0?: number; y1?: number; color?: string }> = ({
  f, n = 90, seed = 1, o = 0.85, size = 1, speed = 1, wind = 0.4, x0 = -100, x1 = 2020, y0 = -60, y1 = 1140, color = "#FFFFFF",
}) => (
  <g>
    {Array.from({ length: n }, (_, i) => {
      const r = (1.6 + rand(i, seed) * 3.6) * size;
      const sp = (0.6 + r / 4) * speed;
      const H = y1 - y0;
      const y = y0 + ((rand(i, seed + 1) * H + f * sp * 1.4) % H);
      const x = x0 + ((rand(i, seed + 2) * (x1 - x0) + f * wind * sp + 18 * Math.sin(f / 50 + i)) % (x1 - x0) + (x1 - x0)) % (x1 - x0);
      return <circle key={i} cx={x} cy={y} r={r} fill={color} opacity={o * (0.45 + 0.55 * rand(i, seed + 3))} />;
    })}
  </g>
);

export const Embers: React.FC<{ f: number; n?: number; seed?: number; x0?: number; x1?: number; y0?: number; y1?: number; o?: number; color?: string }> = ({ f, n = 40, seed = 3, x0 = 0, x1 = 1920, y0 = 0, y1 = 1080, o = 0.9, color = "#FFB25A" }) => (
  <g>
    {Array.from({ length: n }, (_, i) => {
      const H = y1 - y0;
      const sp = 0.8 + rand(i, seed) * 1.6;
      const y = y1 - ((rand(i, seed + 1) * H + f * sp) % H);
      const x = x0 + rand(i, seed + 2) * (x1 - x0) + 30 * Math.sin(f / 30 + i * 2);
      const fl = 0.5 + 0.5 * Math.sin(f / 5 + i);
      return <circle key={i} cx={x} cy={y} r={1.5 + rand(i, seed + 4) * 2.5} fill={color} opacity={o * fl * clamp((y - y0) / 200)} />;
    })}
  </g>
);

export const Motes2: React.FC<{ f: number; n?: number; seed?: number; x0?: number; x1?: number; y0?: number; y1?: number; o?: number; color?: string }> = ({ f, n = 34, seed = 5, x0 = 0, x1 = 1920, y0 = 0, y1 = 1080, o = 0.5, color = "#FFF4DC" }) => (
  <g>
    {Array.from({ length: n }, (_, i) => {
      const x = x0 + rand(i, seed) * (x1 - x0) + 40 * noise1(f / 140 + i, seed);
      const y = y0 + rand(i, seed + 1) * (y1 - y0) + 30 * noise1(f / 170 + i, seed + 2) - ((f * 0.15 * (0.5 + rand(i, 3))) % 80);
      return <circle key={i} cx={x} cy={y} r={1.2 + rand(i, seed + 3) * 2.2} fill={color} opacity={o * (0.3 + 0.7 * (0.5 + 0.5 * Math.sin(f / 40 + i)))} />;
    })}
  </g>
);

/** Soft radial glow (no filter: a gradient), world space. */
export const Bloom: React.FC<{ id: string; x: number; y: number; r: number; color: string; o?: number; ry?: number }> = ({ id, x, y, r, color, o = 0.5, ry }) => (
  <>
    <defs>
      <radialGradient id={id}>
        <stop offset="0" stopColor={color} stopOpacity={o} />
        <stop offset="0.45" stopColor={color} stopOpacity={o * 0.35} />
        <stop offset="1" stopColor={color} stopOpacity={0} />
      </radialGradient>
    </defs>
    <ellipse cx={x} cy={y} rx={r} ry={ry ?? r} fill={`url(#${id})`} />
  </>
);

export const VGrad: React.FC<{ id: string; x?: number; y: number; w?: number; h: number; top: string; bottom: string }> = ({ id, x = -1200, y, w = 4300, h, top, bottom }) => (
  <>
    <defs>
      <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor={top} />
        <stop offset="1" stopColor={bottom} />
      </linearGradient>
    </defs>
    <rect x={x} y={y} width={w} height={h} fill={`url(#${id})`} />
  </>
);

export const Shadow: React.FC<{ x: number; y: number; rx: number; ry?: number; o?: number }> = ({ x, y, rx, ry, o = 0.3 }) => <ellipse cx={x} cy={y} rx={rx} ry={ry ?? rx * 0.14} fill={P.contact} opacity={o} />;

// ------------------------------------------------------------------ room kit
/** Back wall with panelling (wainscot) or plain, cornice and skirting. */
export const Wall: React.FC<{ id: string; x0?: number; x1?: number; y0?: number; floor: number; color: string; lower?: string; kind?: "wainscot" | "plain" | "paper" | "tile" | "brick" | "panel"; trim?: string }> = ({
  id, x0 = -1200, x1 = 3100, y0 = -700, floor, color, lower, kind = "plain", trim,
}) => {
  const tr = trim ?? shade(color, -0.25);
  const lo = lower ?? shade(color, -0.12);
  const H = floor - y0;
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-wg`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={shade(color, -0.16)} />
          <stop offset="0.6" stopColor={color} />
          <stop offset="1" stopColor={shade(color, -0.06)} />
        </linearGradient>
      </defs>
      <rect x={x0} y={y0} width={x1 - x0} height={H} fill={`url(#${id}-wg)`} />
      {kind === "paper" &&
        Array.from({ length: Math.ceil((x1 - x0) / 60) }, (_, i) => (
          <rect key={i} x={x0 + i * 60} y={y0} width={18} height={H} fill={shade(color, 0.06)} opacity={0.5} />
        ))}
      {kind === "tile" &&
        Array.from({ length: Math.ceil((x1 - x0) / 70) }, (_, i) => <rect key={i} x={x0 + i * 70} y={floor - 380} width={2} height={380} fill={shade(color, -0.12)} />)}
      {kind === "tile" && Array.from({ length: 6 }, (_, j) => <rect key={`r${j}`} x={x0} y={floor - 380 + j * 64} width={x1 - x0} height={2} fill={shade(color, -0.12)} />)}
      {kind === "brick" &&
        Array.from({ length: Math.ceil(H / 34) }, (_, j) =>
          Array.from({ length: Math.ceil((x1 - x0) / 90) }, (_, i) => (
            <rect key={`${i}-${j}`} x={x0 + i * 90 + (j % 2) * 45} y={y0 + j * 34} width={84} height={28} rx={3} fill={shade(color, (rand(i * 31 + j, 4) - 0.5) * 0.12)} />
          )),
        )}
      {(kind === "wainscot" || kind === "panel") && (
        <g>
          <rect x={x0} y={floor - 300} width={x1 - x0} height={300} fill={lo} />
          <rect x={x0} y={floor - 306} width={x1 - x0} height={14} fill={tr} />
          {Array.from({ length: Math.ceil((x1 - x0) / 240) }, (_, i) => (
            <g key={i}>
              <rect x={x0 + i * 240 + 22} y={floor - 270} width={196} height={220} rx={6} fill={shade(lo, 0.05)} />
              <rect x={x0 + i * 240 + 22} y={floor - 270} width={196} height={6} fill={shade(lo, -0.15)} />
            </g>
          ))}
          {kind === "panel" &&
            Array.from({ length: Math.ceil((x1 - x0) / 240) }, (_, i) => (
              <rect key={`u${i}`} x={x0 + i * 240 + 22} y={y0 + 140} width={196} height={floor - 340 - y0 - 160} rx={8} fill="none" stroke={shade(color, -0.12)} strokeWidth={6} />
            ))}
        </g>
      )}
      <rect x={x0} y={y0} width={x1 - x0} height={36} fill={tr} />
      <rect x={x0} y={floor - 26} width={x1 - x0} height={26} fill={tr} />
    </g>
  );
};

export const Floor: React.FC<{ id: string; y: number; color: string; kind?: "boards" | "parquet" | "carpet" | "tile" | "concrete" | "snow"; x0?: number; x1?: number; h?: number }> = ({ id, y, color, kind = "boards", x0 = -1200, x1 = 3100, h = 900 }) => (
  <g>
    <defs>
      <linearGradient id={`${id}-fg`} x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor={shade(color, -0.12)} />
        <stop offset="1" stopColor={shade(color, 0.05)} />
      </linearGradient>
    </defs>
    <rect x={x0} y={y} width={x1 - x0} height={h} fill={`url(#${id}-fg)`} />
    {kind === "boards" && Array.from({ length: 12 }, (_, j) => <rect key={j} x={x0} y={y + 20 + j * j * 7} width={x1 - x0} height={2 + j * 0.2} fill={shade(color, -0.18)} opacity={0.5} />)}
    {kind === "parquet" &&
      Array.from({ length: 10 }, (_, j) =>
        Array.from({ length: 40 }, (_, i) => <rect key={`${i}-${j}`} x={x0 + i * 110 + (j % 2) * 55} y={y + 10 + j * j * 6} width={3} height={6 + j * 6} fill={shade(color, -0.2)} opacity={0.5} />),
      )}
    {kind === "tile" &&
      Array.from({ length: 9 }, (_, j) => <rect key={j} x={x0} y={y + 12 + j * j * 8} width={x1 - x0} height={2} fill={shade(color, -0.16)} opacity={0.6} />)}
    {kind === "carpet" && <rect x={x0} y={y} width={x1 - x0} height={10} fill={shade(color, -0.25)} opacity={0.4} />}
    {kind === "snow" && Array.from({ length: 14 }, (_, i) => <ellipse key={i} cx={x0 + rand(i, 3) * (x1 - x0)} cy={y + 30 + rand(i, 4) * 260} rx={90 + rand(i, 5) * 160} ry={10} fill={P.white} opacity={0.35} />)}
  </g>
);

/** A tall window; `view` draws the world outside in window-local coordinates (0..w, 0..h). */
export const TallWindow: React.FC<{ id: string; x: number; y: number; w: number; h: number; frame?: string; view: React.ReactNode; cols?: number; rows?: number; curtain?: string; f?: number; glass?: number; arch?: boolean; sill?: boolean }> = ({
  id, x, y, w, h, frame = "#E9E2D3", view, cols = 2, rows = 3, curtain, f = 0, glass = 0.12, arch = false, sill = true,
}) => {
  const r = arch ? w / 2 : 6;
  const shape = arch ? `M0,${h} L0,${r} A${r},${r} 0 0 1 ${w},${r} L${w},${h} Z` : `M0,0 L${w},0 L${w},${h} L0,${h} Z`;
  return (
    <g transform={`translate(${x},${y})`}>
      <defs>
        <clipPath id={`${id}-clip`}>
          <path d={shape} />
        </clipPath>
        <linearGradient id={`${id}-gl`} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity={glass * 1.6} />
          <stop offset="0.5" stopColor="#FFFFFF" stopOpacity={0} />
          <stop offset="0.7" stopColor="#FFFFFF" stopOpacity={glass} />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity={0} />
        </linearGradient>
      </defs>
      <path d={shape} transform="translate(-16,-16) scale(1)" fill={shade(frame, -0.3)} opacity={0.35} />
      <g clipPath={`url(#${id}-clip)`}>
        {view}
        <rect width={w} height={h} fill={`url(#${id}-gl)`} />
      </g>
      <path d={shape} fill="none" stroke={frame} strokeWidth={16} />
      {Array.from({ length: cols - 1 }, (_, i) => <rect key={`c${i}`} x={((i + 1) * w) / cols - 4} y={0} width={8} height={h} fill={frame} />)}
      {Array.from({ length: rows - 1 }, (_, i) => <rect key={`r${i}`} x={0} y={((i + 1) * h) / rows - 4} width={w} height={8} fill={frame} />)}
      {sill && <rect x={-26} y={h} width={w + 52} height={20} rx={4} fill={shade(frame, -0.1)} />}
      {curtain && (
        <>
          <path d={`M${-70},-30 L${30},-30 Q${10 + 8 * Math.sin(f / 60)},${h * 0.5} ${40},${h + 30} L${-70},${h + 30} Z`} fill={curtain} />
          <path d={`M${w + 70},-30 L${w - 30},-30 Q${w - 10 - 8 * Math.sin(f / 70)},${h * 0.5} ${w - 40},${h + 30} L${w + 70},${h + 30} Z`} fill={curtain} />
          <rect x={-90} y={-46} width={w + 180} height={18} rx={9} fill={P.brass} />
        </>
      )}
    </g>
  );
};

export const Chandelier: React.FC<{ id: string; x: number; y: number; s?: number; f: number; lit?: number }> = ({ id, x, y, s = 1, f, lit = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s}) rotate(${1.2 * Math.sin(f / 90)},0,-300)`}>
    <rect x={-3} y={-320} width={6} height={260} fill={P.brass} />
    <Bloom id={`${id}-b`} x={0} y={-10} r={260} color="#FFE2A6" o={0.35 * lit} />
    <ellipse cx={0} cy={-40} rx={26} ry={34} fill={P.brass} />
    {[-1, 1].map((sd) => (
      <g key={sd}>
        <path d={`M0,-30 Q${sd * 60},10 ${sd * 120},-20`} stroke={P.brass} strokeWidth={7} fill="none" />
        <path d={`M0,-20 Q${sd * 40},30 ${sd * 70},0`} stroke={P.brass} strokeWidth={6} fill="none" />
      </g>
    ))}
    {[-120, -70, 70, 120, 0].map((cx, i) => (
      <g key={i}>
        <rect x={cx - 4} y={-46 + (i === 4 ? -20 : 0)} width={8} height={24} rx={3} fill="#F3EAD6" />
        <circle cx={cx} cy={-52 + (i === 4 ? -20 : 0)} r={9} fill="#FFE7B0" opacity={0.9 * lit} />
      </g>
    ))}
    {Array.from({ length: 9 }, (_, i) => <path key={`d${i}`} d={`M${-80 + i * 20},0 l-5,18 l5,10 l5,-10 Z`} fill="#F7F0E4" opacity={0.75} />)}
  </g>
);

/** Framed portrait; `who` draws its sitter (window-local, 0..w 0..h). */
export const Portrait: React.FC<{ x: number; y: number; w: number; h: number; frame?: string; bg?: string; children?: React.ReactNode; light?: number }> = ({ x, y, w, h, frame = P.brass, bg = "#5C4A3A", children, light = 0 }) => (
  <g transform={`translate(${x},${y})`}>
    <rect x={-22} y={-22} width={w + 44} height={h + 44} rx={6} fill={shade(frame, -0.25)} />
    <rect x={-16} y={-16} width={w + 32} height={h + 32} rx={4} fill={frame} />
    <rect width={w} height={h} fill={bg} />
    <g>
      <clipPath id={`pt-${x}-${y}`}>
        <rect width={w} height={h} />
      </clipPath>
      <g clipPath={`url(#pt-${x}-${y})`}>{children}</g>
    </g>
    {light > 0 && <rect width={w} height={h} fill="#FFF3D6" opacity={light} />}
  </g>
);

// ------------------------------------------------------------------ Kremlin pieces
/** Crenellated (swallow-tail merlon) red wall from x0..x1, top at y, ground at y + h. */
export const KremlinWall: React.FC<{ x0: number; x1: number; y: number; h: number; color?: string; snow?: boolean }> = ({ x0, x1, y, h, color = "#9C3A2E", snow = true }) => {
  const m = 46;
  const n = Math.ceil((x1 - x0) / (m * 1.6));
  return (
    <g>
      <rect x={x0} y={y} width={x1 - x0} height={h} fill={color} />
      {Array.from({ length: Math.ceil(h / 26) }, (_, j) => <rect key={j} x={x0} y={y + 10 + j * 26} width={x1 - x0} height={2} fill={shade(color, -0.15)} opacity={0.6} />)}
      {Array.from({ length: n }, (_, i) => {
        const cx = x0 + i * m * 1.6 + m * 0.5;
        return (
          <g key={i}>
            <path d={`M${cx - m / 2},${y} L${cx - m / 2},${y - 58} L${cx - m / 2 + 8},${y - 70} L${cx},${y - 46} L${cx + m / 2 - 8},${y - 70} L${cx + m / 2},${y - 58} L${cx + m / 2},${y} Z`} fill={color} />
            {snow && <path d={`M${cx - m / 2 - 2},${y - 58} L${cx - m / 2 + 8},${y - 72} L${cx},${y - 48} L${cx + m / 2 - 8},${y - 72} L${cx + m / 2 + 2},${y - 58} L${cx + m / 2},${y - 54} L${cx - m / 2},${y - 54} Z`} fill="#F4F6F8" opacity={0.85} />}
          </g>
        );
      })}
      {snow && <rect x={x0} y={y - 6} width={x1 - x0} height={8} rx={4} fill="#F4F6F8" opacity={0.85} />}
    </g>
  );
};

/** A Kremlin-style tower: square body, tiered tent roof, spire with a star or none. */
export const Tower: React.FC<{ x: number; y: number; w?: number; h?: number; color?: string; roof?: string; star?: number; lit?: number[]; clock?: boolean; f?: number }> = ({ x, y, w = 200, h = 520, color = "#A23D30", roof = "#3F6B54", star = 0, lit = [], clock = false, f = 0 }) => {
  const c2 = shade(color, -0.14);
  return (
    <g transform={`translate(${x},${y})`}>
      <rect x={-w / 2} y={-h} width={w} height={h} fill={color} />
      <rect x={w * 0.2} y={-h} width={w * 0.3} height={h} fill={c2} opacity={0.6} />
      {/* tier 2 */}
      <rect x={-w * 0.36} y={-h - 150} width={w * 0.72} height={150} fill={color} />
      <rect x={w * 0.12} y={-h - 150} width={w * 0.24} height={150} fill={c2} opacity={0.6} />
      {/* white trim */}
      {[-h, -h - 150].map((yy, i) => <rect key={i} x={-w * (i ? 0.4 : 0.54)} y={yy - 10} width={w * (i ? 0.8 : 1.08)} height={14} fill="#EDE6DA" />)}
      {/* tent roof */}
      <path d={`M${-w * 0.36},${-h - 150} L0,${-h - 420} L${w * 0.36},${-h - 150} Z`} fill={roof} />
      <path d={`M0,${-h - 420} L${w * 0.36},${-h - 150} L${w * 0.08},${-h - 150} Z`} fill={shade(roof, -0.2)} />
      {Array.from({ length: 4 }, (_, i) => <rect key={i} x={-w * 0.36 + i * 6} y={-h - 150 - 60 - i * 60} width={w * 0.72 - i * 12} height={4} fill="#EDE6DA" opacity={0.25} />)}
      <rect x={-3} y={-h - 470} width={6} height={60} fill={P.brass} />
      {star > 0 && (
        <g transform={`translate(0,${-h - 490})`}>
          <Bloom id={`tw-${x}`} x={0} y={0} r={90} color="#FF6A4A" o={0.45 * star} />
          <path d="M0,-30 L8,-9 L30,-9 L12,4 L19,26 L0,13 L-19,26 L-12,4 L-30,-9 L-8,-9 Z" fill="#E0463A" />
        </g>
      )}
      {clock && (
        <g transform={`translate(0,${-h + 110})`}>
          <circle r={56} fill="#25352D" />
          <circle r={48} fill="#2E4237" />
          <rect x={-2.5} y={-40} width={5} height={40} fill={P.brass} transform={`rotate(${f * 0.1})`} />
          <rect x={-2.5} y={-30} width={5} height={30} fill={P.brass} transform="rotate(130)" />
        </g>
      )}
      {/* windows */}
      {[0, 1, 2].map((j) =>
        [-1, 1].map((s) => {
          const on = lit.includes(j * 2 + (s > 0 ? 1 : 0));
          return (
            <g key={`${j}${s}`}>
              {on && <Bloom id={`tl-${x}-${j}-${s}`} x={s * w * 0.22} y={-h * 0.3 - j * 120} r={70} color="#FFD27A" o={0.5} />}
              <path d={`M${s * w * 0.22 - 14},${-h * 0.3 - j * 120 + 30} L${s * w * 0.22 - 14},${-h * 0.3 - j * 120 - 16} A14,14 0 0 1 ${s * w * 0.22 + 14},${-h * 0.3 - j * 120 - 16} L${s * w * 0.22 + 14},${-h * 0.3 - j * 120 + 30} Z`} fill={on ? "#FFD98C" : shade(color, -0.45)} />
            </g>
          );
        }),
      )}
    </g>
  );
};

/** Onion-dome cathedral silhouette (far plane). */
export const Cathedral: React.FC<{ x: number; y: number; s?: number; color?: string; dome?: string; gold?: boolean }> = ({ x, y, s = 1, color = "#E8E1D3", dome = "#D9B45A", gold = true }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-170} y={-260} width={340} height={260} fill={color} />
    {[-110, 0, 110].map((cx, i) => (
      <g key={i}>
        <rect x={cx - 34} y={-360 - (i === 1 ? 60 : 0)} width={68} height={110 + (i === 1 ? 60 : 0)} fill={color} />
        <path d={`M${cx - 44},${-356 - (i === 1 ? 60 : 0)} Q${cx - 50},${-430 - (i === 1 ? 60 : 0)} ${cx},${-470 - (i === 1 ? 70 : 0)} Q${cx + 50},${-430 - (i === 1 ? 60 : 0)} ${cx + 44},${-356 - (i === 1 ? 60 : 0)} Z`} fill={gold ? dome : shade(color, -0.3)} />
        <rect x={cx - 2} y={-510 - (i === 1 ? 70 : 0)} width={4} height={44} fill={dome} />
        <rect x={cx - 12} y={-496 - (i === 1 ? 70 : 0)} width={24} height={4} fill={dome} />
      </g>
    ))}
    {[-120, -40, 40, 120].map((wx) => <rect key={wx} x={wx - 12} y={-200} width={24} height={60} rx={12} fill={shade(color, -0.25)} />)}
  </g>
);

export const Crow: React.FC<{ x: number; y: number; f: number; s?: number; seed?: number }> = ({ x, y, f, s = 1, seed = 1 }) => {
  const flap = Math.sin(f / 4 + seed);
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <ellipse cx={0} cy={0} rx={12} ry={6} fill="#1A1820" />
      <path d={`M-4,0 Q-16,${-12 * flap} -30,${-6 * flap}`} stroke="#1A1820" strokeWidth={5} fill="none" strokeLinecap="round" />
      <path d={`M4,0 Q16,${-12 * flap} 30,${-6 * flap}`} stroke="#1A1820" strokeWidth={5} fill="none" strokeLinecap="round" />
    </g>
  );
};

/** Birch / bare tree branches (foreground framing). */
export const BareBranches: React.FC<{ x: number; y: number; s?: number; flip?: boolean; color?: string; snow?: boolean; f?: number }> = ({ x, y, s = 1, flip = false, color = "#5A4E58", snow = true, f = 0 }) => (
  <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s}) rotate(${0.6 * Math.sin(f / 70)})`}>
    <path d="M0,0 C40,-80 60,-160 140,-240 M60,-120 C110,-140 160,-130 220,-160 M100,-190 C120,-230 110,-280 130,-330 M140,-240 C190,-250 230,-280 270,-270 M20,-60 C-20,-110 -30,-160 -10,-220" stroke={color} strokeWidth={9} fill="none" strokeLinecap="round" />
    <path d="M160,-140 C190,-170 230,-175 260,-200 M120,-290 C140,-300 160,-320 175,-345 M-10,-220 C10,-250 30,-260 50,-290" stroke={color} strokeWidth={4} fill="none" strokeLinecap="round" />
    {snow && <path d="M60,-122 C110,-142 160,-132 220,-162 M140,-242 C190,-252 230,-282 270,-272" stroke="#F4F6F8" strokeWidth={3.5} fill="none" strokeLinecap="round" opacity={0.85} transform="translate(0,-5)" />}
  </g>
);

// ------------------------------------------------------------------ diegetic props
/** Black rotary phone (motif A). ring 0..1 shakes the handset. Origin = base centre. */
export const RotaryPhone: React.FC<{ s?: number; ring?: number; f?: number; lifted?: number; color?: string }> = ({ s = 1, ring = 0, f = 0, lifted = 0, color = P.phone }) => {
  const sh = ring * 3 * Math.sin(f * 2.2);
  return (
    <g transform={`scale(${s})`}>
      <ellipse cx={0} cy={4} rx={120} ry={14} fill={P.contact} opacity={0.35} />
      <path d="M-100,0 L-80,-90 Q0,-112 80,-90 L100,0 Z" fill={color} />
      <path d="M-80,-90 Q0,-112 80,-90 L70,-80 Q0,-98 -70,-80 Z" fill={shade(color, 0.18)} />
      <circle cx={0} cy={-46} r={42} fill={shade(color, 0.1)} />
      <circle cx={0} cy={-46} r={36} fill="#E8E2D6" />
      {Array.from({ length: 10 }, (_, i) => {
        const a = (i / 10) * Math.PI * 1.6 - Math.PI * 1.25;
        return <circle key={i} cx={Math.cos(a) * 25} cy={-46 + Math.sin(a) * 25} r={6.5} fill={shade(color, 0.1)} />;
      })}
      <circle cx={0} cy={-46} r={11} fill="#E8E2D6" />
      <g transform={`translate(${sh},${-112 - lifted * 140}) rotate(${sh * 2 + lifted * -20})`}>
        <path d="M-110,0 Q-118,-34 -84,-38 L84,-38 Q118,-34 110,0 L86,8 Q78,-12 60,-14 L-60,-14 Q-78,-12 -86,8 Z" fill={color} />
        <path d="M-84,-38 L84,-38 L80,-30 L-80,-30 Z" fill={shade(color, 0.2)} />
      </g>
      {ring > 0.05 &&
        [0, 1].map((i) => (
          <path key={i} d={`M${130 + i * 26},${-120} q16,30 0,60 M${-130 - i * 26},${-120} q-16,30 0,60`} stroke="#F2E6C8" strokeWidth={5} fill="none" strokeLinecap="round" opacity={ring * (0.5 + 0.5 * Math.sin(f / 3 + i))} />
        ))}
    </g>
  );
};

/** Paper sheet with typed lines. Origin = top-left. */
export const Sheet: React.FC<{ w?: number; h?: number; lines?: number; color?: string; seed?: number; rot?: number; children?: React.ReactNode }> = ({ w = 300, h = 400, lines = 10, color = P.paper, seed = 1, rot = 0, children }) => (
  <g transform={`rotate(${rot},${w / 2},${h / 2})`}>
    <rect x={6} y={8} width={w} height={h} fill={P.contact} opacity={0.22} />
    <rect width={w} height={h} fill={color} />
    {Array.from({ length: lines }, (_, i) => (
      <rect key={i} x={30} y={60 + i * ((h - 100) / lines)} width={(w - 60) * (0.5 + 0.5 * rand(i, seed))} height={7} rx={3} fill={shade(color, -0.35)} opacity={0.55} />
    ))}
    {children}
  </g>
);

/** Rubber-stamp impression; text in caps (stamps are diegetic). Origin = centre. */
export const StampMark: React.FC<{ text: string; w?: number; color?: string; rot?: number; o?: number; size?: number }> = ({ text, w = 340, color = P.stampRed, rot = -10, o = 0.9, size = 52 }) => (
  <g transform={`rotate(${rot})`} opacity={o}>
    <rect x={-w / 2} y={-size * 0.95} width={w} height={size * 1.6} rx={10} fill="none" stroke={color} strokeWidth={7} />
    <rect x={-w / 2 + 10} y={-size * 0.95 + 10} width={w - 20} height={size * 1.6 - 20} rx={6} fill="none" stroke={color} strokeWidth={2.5} />
    <text x={0} y={size * 0.32} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={size} fill={color} style={{ letterSpacing: 4 }}>
      {text}
    </text>
  </g>
);

/** Hand-held rubber stamp. Origin = stamp face centre. */
export const RubberStamp: React.FC<{ s?: number; color?: string }> = ({ s = 1, color = P.woodDark }) => (
  <g transform={`scale(${s})`}>
    <rect x={-60} y={-22} width={120} height={22} rx={4} fill="#2A2A2A" />
    <rect x={-52} y={-46} width={104} height={26} rx={6} fill={color} />
    <rect x={-14} y={-110} width={28} height={66} rx={10} fill={color} />
    <ellipse cx={0} cy={-122} rx={34} ry={26} fill={shade(color, 0.1)} />
  </g>
);

/** Manila folder / dossier with a stamped label. Origin = top-left. */
export const Dossier: React.FC<{ w?: number; h?: number; label?: string; stamp?: string; open?: number; color?: string; seed?: number }> = ({ w = 360, h = 460, label, stamp, open = 0, color = "#D9B877", seed = 2 }) => (
  <g>
    <rect x={8} y={10} width={w} height={h} rx={8} fill={P.contact} opacity={0.25} />
    <path d={`M0,0 L${w * 0.35},0 L${w * 0.4},-24 L${w * 0.75},-24 L${w * 0.8},0 L${w},0 L${w},${h} L0,${h} Z`} fill={shade(color, -0.1)} />
    {open > 0 && <Sheet w={w - 30} h={h - 30} seed={seed} />}
    <g transform={`translate(0,0) scale(${1 - open * 0.0},1)`}>
      <rect width={w} height={h} rx={8} fill={color} opacity={1 - open} />
      {label && (
        <g opacity={1 - open}>
          <rect x={w * 0.18} y={h * 0.16} width={w * 0.64} height={60} rx={4} fill={P.paper} />
          <text x={w / 2} y={h * 0.16 + 42} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={30} fill={P.ink}>
            {label}
          </text>
        </g>
      )}
      {stamp && (
        <g transform={`translate(${w / 2},${h * 0.62})`} opacity={1 - open}>
          <StampMark text={stamp} w={w * 0.8} size={44} />
        </g>
      )}
    </g>
  </g>
);

/** Brass desk nameplate. Origin = bottom centre. */
export const NamePlate: React.FC<{ text: string; w?: number }> = ({ text, w = 420 }) => (
  <g>
    <path d={`M${-w / 2},0 L${-w / 2 + 20},-74 L${w / 2 - 20},-74 L${w / 2},0 Z`} fill={P.woodDark} />
    <rect x={-w / 2 + 34} y={-64} width={w - 68} height={50} rx={4} fill={P.brass} />
    <rect x={-w / 2 + 34} y={-64} width={w - 68} height={8} rx={4} fill="#F2D98A" opacity={0.6} />
    <text x={0} y={-28} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={30} fill="#3A2A14">
      {text}
    </text>
  </g>
);

/** Tear-off wall calendar showing a year. Origin = top-left. */
export const YearCard: React.FC<{ year: string; w?: number; h?: number; color?: string; sub?: string }> = ({ year, w = 220, h = 240, color = P.stampRed, sub }) => (
  <g>
    <rect x={8} y={10} width={w} height={h} rx={10} fill={P.contact} opacity={0.25} />
    <rect width={w} height={h} rx={10} fill={P.paper} />
    <rect width={w} height={h * 0.26} rx={10} fill={color} />
    <rect y={h * 0.16} width={w} height={h * 0.1} fill={color} />
    {[0.25, 0.75].map((t) => <circle key={t} cx={w * t} cy={h * 0.08} r={8} fill={shade(color, -0.35)} />)}
    <text x={w / 2} y={h * 0.7} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={w * 0.3} fill={P.ink}>
      {year}
    </text>
    {sub && (
      <text x={w / 2} y={h * 0.9} textAnchor="middle" fontFamily={FONT} fontWeight={600} fontSize={w * 0.1} fill={shade(P.ink, 0.35)}>
        {sub}
      </text>
    )}
  </g>
);

/** Plain lowercase on-set sign (door plate, card). Origin = centre. */
export const Plate: React.FC<{ text: string; w?: number; h?: number; bg?: string; fg?: string; size?: number; rx?: number }> = ({ text, w = 260, h = 70, bg = P.brass, fg = "#2B2216", size = 34, rx = 6 }) => (
  <g>
    <rect x={-w / 2 + 4} y={-h / 2 + 5} width={w} height={h} rx={rx} fill={P.contact} opacity={0.25} />
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={rx} fill={bg} />
    <text x={0} y={size * 0.36} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={size} fill={fg}>
      {text}
    </text>
  </g>
);

/** Cardboard box (setback motif). Origin = bottom centre. */
export const Box: React.FC<{ w?: number; h?: number; open?: number; stuff?: boolean }> = ({ w = 180, h = 130, open = 1, stuff = true }) => (
  <g>
    {stuff && (
      <g>
        <rect x={-w * 0.3} y={-h - 40} width={50} height={60} rx={4} fill={P.paper} transform={`rotate(-8,${-w * 0.3},${-h})`} />
        <rect x={-w * 0.05} y={-h - 56} width={20} height={70} rx={4} fill={P.brass} />
        <circle cx={w * 0.22} cy={-h - 26} r={26} fill="#5E8C61" />
        <rect x={w * 0.18} y={-h - 10} width={10} height={20} fill={P.wood} />
      </g>
    )}
    <rect x={-w / 2} y={-h} width={w} height={h} rx={4} fill="#C49A62" />
    <rect x={-w / 2} y={-h} width={w} height={h * 0.18} fill="#AE8653" />
    <path d={`M${-w / 2},${-h} L${-w / 2 - 30 * open},${-h - 40 * open} L${-w / 2 + 50},${-h - 30 * open} L${-w / 2 + 60},${-h} Z`} fill="#D3AB75" />
    <path d={`M${w / 2},${-h} L${w / 2 + 30 * open},${-h - 40 * open} L${w / 2 - 50},${-h - 30 * open} L${w / 2 - 60},${-h} Z`} fill="#B58C57" />
  </g>
);

/** Small clock face for map overlays. */
export const MiniClock: React.FC<{ r?: number; hour: number; on?: number; color?: string }> = ({ r = 26, hour, on = 1, color = P.paper }) => (
  <g opacity={0.35 + 0.65 * on}>
    <circle r={r + 4} fill={P.ink} opacity={0.35} />
    <circle r={r} fill={on > 0.5 ? color : shade(color, -0.4)} />
    <rect x={-1.6} y={-r * 0.55} width={3.2} height={r * 0.55} fill={P.ink} transform={`rotate(${hour * 30})`} />
    <rect x={-1.4} y={-r * 0.8} width={2.8} height={r * 0.8} fill={P.ink} />
    <circle r={2.5} fill={P.stampRed} />
  </g>
);

/** Text on an object in the world (lowercase diegetic). */
export const Word: React.FC<{ x: number; y: number; text: string; size?: number; color?: string; weight?: number; anchor?: "start" | "middle" | "end"; o?: number; rot?: number; ls?: number }> = ({ x, y, text, size = 40, color = P.ink, weight = 700, anchor = "middle", o = 1, rot = 0, ls = 0 }) => (
  <text x={x} y={y} textAnchor={anchor} fontFamily={FONT} fontWeight={weight} fontSize={size} fill={color} opacity={o} transform={rot ? `rotate(${rot},${x},${y})` : undefined} style={{ letterSpacing: ls }}>
    {text}
  </text>
);

export { tween, E, clamp, rand, shade, noise1 };
