// Set kit for the Jensen Huang film: deeper, more "3D" pieces than the base kit.
// Perspective floors and ceilings, 3/4 tables you see the top of, booths, shoji walls, stage and
// crowds, racks, GPU cards, planes, plus atmosphere (haze bands, light pools, dust).
// House surface rules: flat fills, soft gradient volume, bevel highlight, contact shadow, no outlines.
import React from "react";
import { C } from "../../style/tokens";
import { clamp, fbm, noise1, rand, shade, mixHex } from "../../lib/anim";
import { Glow } from "../../components/fx/fx";

// ---------------------------------------------------------------- atmosphere
/** Atmospheric haze band between planes: fades whatever is behind toward `color`. */
export const Haze: React.FC<{ id: string; y0: number; y1: number; color: string; o?: number; x0?: number; x1?: number; dir?: "up" | "down" }> = ({ id, y0, y1, color, o = 0.35, x0 = -1600, x1 = 4800, dir = "up" }) => (
  <g>
    <defs>
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={color} stopOpacity={dir === "up" ? 0 : o} />
        <stop offset="1" stopColor={color} stopOpacity={dir === "up" ? o : 0} />
      </linearGradient>
    </defs>
    <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} fill={`url(#${id})`} />
  </g>
);

/** Soft elliptical pool of light on a floor or table. */
export const LightPool: React.FC<{ id: string; x: number; y: number; rx: number; ry: number; color?: string; o?: number }> = ({ id, x, y, rx, ry, color = C.glowWarm, o = 0.35 }) => (
  <g>
    <defs>
      <radialGradient id={id}>
        <stop offset="0" stopColor={color} stopOpacity={o} />
        <stop offset="1" stopColor={color} stopOpacity={0} />
      </radialGradient>
    </defs>
    <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={`url(#${id})`} />
  </g>
);

/** Floating dust in a beam (cheap: no filters). */
export const Dust: React.FC<{ f: number; x0: number; x1: number; y0: number; y1: number; n?: number; seed?: number; color?: string; o?: number }> = ({ f, x0, x1, y0, y1, n = 26, seed = 1, color = "#FFFFFF", o = 0.5 }) => (
  <g>
    {Array.from({ length: n }, (_, i) => {
      const x = x0 + rand(i, seed) * (x1 - x0) + 30 * fbm(f / 240 + i, seed + i);
      const y = y0 + ((rand(i, seed + 3) * (y1 - y0) - f * (0.12 + rand(i, seed + 5) * 0.2)) % (y1 - y0) + (y1 - y0)) % (y1 - y0);
      const tw = 0.5 + 0.5 * Math.sin(f / 30 + i * 1.7);
      return <circle key={i} cx={x} cy={y} r={1.4 + rand(i, seed + 7) * 2.2} fill={color} opacity={o * tw} />;
    })}
  </g>
);

/** Volumetric beam: a soft trapezoid from (x, y) spreading to the floor. */
export const Beam: React.FC<{ id: string; x: number; y: number; w0: number; w1: number; h: number; color?: string; o?: number; tilt?: number }> = ({ id, x, y, w0, w1, h, color = C.spot, o = 0.28, tilt = 0 }) => (
  <g>
    <defs>
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={color} stopOpacity={o} />
        <stop offset="1" stopColor={color} stopOpacity={0} />
      </linearGradient>
    </defs>
    <path d={`M${x - w0 / 2},${y} L${x + w0 / 2},${y} L${x + tilt + w1 / 2},${y + h} L${x + tilt - w1 / 2},${y + h} Z`} fill={`url(#${id})`} />
  </g>
);

// ---------------------------------------------------------------- perspective floor / ceiling
/** Floor plane with real perspective: rows get further apart toward the viewer, columns converge
 *  to a vanishing point (vx, horizon). kind: boards | tiles | checker | tatami | carpet. */
export const PFloor: React.FC<{
  id: string; y: number; x0?: number; x1?: number; vx?: number; depth?: number; color: string; dark: string;
  kind?: "boards" | "tiles" | "checker" | "tatami" | "carpet"; cols?: number; rows?: number; light?: string;
}> = ({ id, y, x0 = -1400, x1 = 3400, vx = 960, depth = 900, color, dark, kind = "boards", cols = 40, rows = 9, light }) => {
  const rowY = (r: number) => y + depth * Math.pow(r / rows, 1.8);
  const colX = (c: number, yy: number) => {
    const xb = vx + (c - cols / 2) * ((x1 - x0) / cols) * 0.42;
    const t = (yy - y) / depth;
    return xb + (xb - vx) * t * 2.4;
  };
  const els: React.ReactNode[] = [];
  if (kind === "checker" || kind === "tatami") {
    for (let r = 0; r < rows; r++) {
      const ya = rowY(r);
      const yb = rowY(r + 1);
      for (let c = 0; c < cols; c++) {
        if (kind === "checker" && (r + c) % 2) continue;
        const p = `M${colX(c, ya)},${ya} L${colX(c + 1, ya)},${ya} L${colX(c + 1, yb)},${yb} L${colX(c, yb)},${yb} Z`;
        els.push(<path key={`${r}-${c}`} d={p} fill={kind === "checker" ? dark : (r + c) % 2 ? shade(color, -0.05) : color} opacity={kind === "checker" ? 0.85 : 1} />);
        if (kind === "tatami") els.push(<path key={`b${r}-${c}`} d={`M${colX(c, ya)},${ya} L${colX(c, yb)},${yb}`} stroke={dark} strokeWidth={6} opacity={0.6} />);
      }
      if (kind === "tatami") els.push(<rect key={`h${r}`} x={x0} y={ya - 3} width={x1 - x0} height={6} fill={dark} opacity={0.6} />);
    }
  } else {
    for (let c = 0; c <= cols; c++)
      els.push(<path key={`c${c}`} d={`M${colX(c, y)},${y} L${colX(c, y + depth)},${y + depth}`} stroke={dark} strokeWidth={kind === "carpet" ? 1 : 2.2} opacity={kind === "carpet" ? 0.12 : 0.35} />);
    if (kind === "tiles")
      for (let r = 1; r <= rows; r++) els.push(<rect key={`r${r}`} x={x0} y={rowY(r)} width={x1 - x0} height={2 + r * 0.4} fill={dark} opacity={0.3} />);
    if (kind === "boards")
      for (let i = 0; i < cols * 3; i++) {
        const c = i % cols;
        const r = Math.floor(i / cols);
        const yy = rowY(r * 3 + 1 + rand(i, 9) * 2);
        const xa = colX(c, yy);
        const xb = colX(c + 1, yy);
        els.push(<rect key={`j${i}`} x={Math.min(xa, xb)} y={yy} width={Math.abs(xb - xa)} height={2 + r} fill={dark} opacity={0.28} />);
      }
    if (kind === "carpet")
      for (let i = 0; i < 160; i++) els.push(<circle key={`s${i}`} cx={x0 + rand(i, 4) * (x1 - x0)} cy={y + Math.pow(rand(i, 6), 1.6) * depth} r={2 + rand(i, 8) * 3} fill={dark} opacity={0.12} />);
  }
  return (
    <g>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={shade(color, -0.22)} />
          <stop offset="0.5" stopColor={color} />
          <stop offset="1" stopColor={light ?? shade(color, 0.06)} />
        </linearGradient>
      </defs>
      <rect x={x0} y={y} width={x1 - x0} height={depth + 400} fill={`url(#${id})`} />
      {els}
      <rect x={x0} y={y} width={x1 - x0} height={40} fill="#000" opacity={0.14} />
    </g>
  );
};

/** Ceiling in perspective with a grid of light panels (offices, labs). */
export const PCeiling: React.FC<{ id: string; y: number; x0?: number; x1?: number; vx?: number; h?: number; color: string; lamp?: string; rows?: number; cols?: number; f: number }> = ({
  id, y, x0 = -1400, x1 = 3400, vx = 960, h = 600, color, lamp = C.windowGlow, rows = 5, cols = 9, f,
}) => {
  const rowY = (r: number) => y - h * Math.pow(r / rows, 1.8);
  const span = (x1 - x0) / cols;
  return (
    <g>
      <rect x={x0} y={y - h - 300} width={x1 - x0} height={h + 300} fill={shade(color, -0.08)} />
      {Array.from({ length: rows }, (_, r) =>
        Array.from({ length: cols }, (_, c) => {
          const ya = rowY(r + 0.3);
          const yb = rowY(r + 0.65);
          const t = (y - ya) / h;
          const tb = (y - yb) / h;
          const xc = vx + (c - cols / 2 + 0.5) * span * 0.5;
          const xa = xc + (xc - vx) * t * 2.2;
          const xb = xc + (xc - vx) * tb * 2.2;
          const wa = span * 0.16 * (1 + t * 2.2);
          const wb = span * 0.16 * (1 + tb * 2.2);
          const fl = 0.85 + 0.15 * noise1(f / 40 + r * 3 + c, 11);
          return <path key={`${r}-${c}`} d={`M${xb - wb},${yb} L${xb + wb},${yb} L${xa + wa},${ya} L${xa - wa},${ya} Z`} fill={lamp} opacity={0.85 * fl} />;
        }),
      )}
      <rect x={x0} y={y - 10} width={x1 - x0} height={10} fill={shade(color, -0.3)} />
    </g>
  );
};

// ---------------------------------------------------------------- furniture
/** A table seen from slightly above: top as a trapezoid (far edge narrower), front apron and legs.
 *  Origin = centre of the front edge of the top. children render on the top (origin same). */
export const Table3D: React.FC<{ x: number; y: number; w: number; d?: number; h?: number; color?: string; top?: string; cloth?: string; legs?: boolean; children?: React.ReactNode }> = ({
  x, y, w, d = 120, h = 250, color = C.woodDark, top = C.wood, cloth, legs = true, children,
}) => {
  const inset = d * 0.22;
  return (
    <g transform={`translate(${x},${y})`}>
      <ellipse cx={0} cy={h + 6} rx={w * 0.55} ry={24} fill="#000" opacity={0.18} />
      {legs && (
        <g>
          {[-1, 1].map((s) => (
            <g key={s}>
              <rect x={s * (w / 2 - 40) - 14} y={0} width={28} height={h} fill={shade(color, -0.2)} />
              <rect x={s * (w / 2 - 40 - inset * 0.6) - 10} y={-d + 10} width={20} height={h + d - 40} fill={shade(color, -0.38)} />
            </g>
          ))}
        </g>
      )}
      {/* top */}
      <path d={`M${-w / 2},0 L${w / 2},0 L${w / 2 - inset},${-d} L${-w / 2 + inset},${-d} Z`} fill={cloth ?? top} />
      <path d={`M${-w / 2 + inset},${-d} L${w / 2 - inset},${-d} L${w / 2 - inset * 0.7},${-d * 0.75} L${-w / 2 + inset * 0.7},${-d * 0.75} Z`} fill="#000" opacity={0.08} />
      <path d={`M${-w / 2},0 L${w / 2},0 L${w / 2 - inset * 0.25},${-d * 0.25} L${-w / 2 + inset * 0.25},${-d * 0.25} Z`} fill="#FFF" opacity={0.1} />
      {!cloth && Array.from({ length: 5 }, (_, i) => <path key={i} d={`M${-w / 2 + inset * (i * 0.18 + 0.1)},${-d * (i * 0.18 + 0.1)} L${w / 2 - inset * (i * 0.18 + 0.1)},${-d * (i * 0.18 + 0.1)}`} stroke={shade(top, -0.14)} strokeWidth={2} opacity={0.5} />)}
      {/* apron */}
      <rect x={-w / 2} y={0} width={w} height={cloth ? 120 : 34} fill={cloth ? shade(cloth, -0.12) : color} />
      <rect x={-w / 2} y={0} width={w} height={4} fill="#FFF" opacity={0.2} />
      {cloth && Array.from({ length: Math.ceil(w / 60) }, (_, i) => <rect key={i} x={-w / 2 + i * 60 + 26} y={4} width={8} height={116} fill="#000" opacity={0.06} />)}
      {children}
    </g>
  );
};

/** Chair seen from behind (foreground) or front. Origin = floor centre. */
export const ChairBack: React.FC<{ x: number; y: number; s?: number; color?: string; seat?: string; office?: boolean }> = ({ x, y, s = 1, color = C.woodDark, seat, office = false }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <ellipse cx={0} cy={4} rx={110} ry={16} fill="#000" opacity={0.22} />
    {office ? (
      <g>
        {[-1, 0, 1].map((k) => <rect key={k} x={k * 60 - 6} y={-40} width={12} height={40} rx={6} fill={C.steelDark} />)}
        <rect x={-8} y={-140} width={16} height={100} fill={C.steelDark} />
        <rect x={-90} y={-170} width={180} height={40} rx={18} fill={seat ?? C.teeBlack} />
        <rect x={-84} y={-420} width={168} height={250} rx={40} fill={seat ?? C.teeBlack} />
        <rect x={-70} y={-404} width={20} height={210} rx={10} fill="#FFF" opacity={0.08} />
      </g>
    ) : (
      <g>
        <rect x={-80} y={-170} width={16} height={170} fill={shade(color, -0.2)} />
        <rect x={64} y={-170} width={16} height={170} fill={shade(color, -0.2)} />
        <rect x={-90} y={-186} width={180} height={26} rx={8} fill={seat ?? color} />
        <rect x={-80} y={-420} width={16} height={250} fill={color} />
        <rect x={64} y={-420} width={16} height={250} fill={color} />
        <rect x={-86} y={-430} width={172} height={60} rx={14} fill={color} />
        <rect x={-64} y={-350} width={128} height={20} rx={8} fill={color} />
        <rect x={-84} y={-428} width={168} height={8} rx={4} fill="#FFF" opacity={0.18} />
      </g>
    )}
  </g>
);

/** Diner booth: tall tufted vinyl back with chrome trim. Origin = floor centre, w = width. */
export const Booth: React.FC<{ x: number; y: number; w?: number; h?: number; color?: string; dark?: string; flip?: boolean }> = ({ x, y, w = 420, h = 520, color = C.vinylRed, dark = C.vinylRedDark }) => (
  <g transform={`translate(${x},${y})`}>
    <rect x={-w / 2} y={-h} width={w} height={h} rx={34} fill={dark} />
    <rect x={-w / 2 + 14} y={-h + 14} width={w - 28} height={h - 210} rx={26} fill={color} />
    {Array.from({ length: Math.floor((w - 60) / 70) }, (_, i) => (
      <g key={i}>
        <rect x={-w / 2 + 40 + i * 70} y={-h + 30} width={46} height={h - 250} rx={20} fill="#FFF" opacity={0.07} />
        <rect x={-w / 2 + 84 + i * 70} y={-h + 30} width={4} height={h - 250} fill={dark} opacity={0.6} />
      </g>
    ))}
    <rect x={-w / 2} y={-h} width={w} height={14} rx={7} fill={C.chrome} />
    <rect x={-w / 2} y={-h} width={w} height={4} rx={2} fill="#FFF" opacity={0.6} />
    <rect x={-w / 2 - 6} y={-200} width={w + 12} height={60} rx={20} fill={color} />
    <rect x={-w / 2 - 6} y={-200} width={w + 12} height={12} rx={6} fill="#FFF" opacity={0.15} />
    <rect x={-w / 2} y={-140} width={w} height={140} fill={dark} />
    <rect x={-w / 2} y={-146} width={w} height={8} fill={C.chrome} />
  </g>
);

/** Shoji screen wall section: wooden lattice over glowing paper. */
export const Shoji: React.FC<{ id: string; x: number; y: number; w: number; h: number; glow?: number; cols?: number; rows?: number }> = ({ id, x, y, w, h, glow = 0.6, cols = 4, rows = 6 }) => (
  <g transform={`translate(${x},${y})`}>
    <defs>
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={mixHex(C.shoji, C.windowGlow, glow * 0.4)} />
        <stop offset="1" stopColor={C.shojiShade} />
      </linearGradient>
    </defs>
    <rect x={0} y={0} width={w} height={h} fill={`url(#${id})`} />
    {Array.from({ length: cols - 1 }, (_, i) => <rect key={`c${i}`} x={((i + 1) * w) / cols - 3} y={0} width={6} height={h} fill={C.shojiFrame} />)}
    {Array.from({ length: rows - 1 }, (_, i) => <rect key={`r${i}`} x={0} y={((i + 1) * h) / rows - 3} width={w} height={6} fill={C.shojiFrame} />)}
    <rect x={0} y={h - h / rows} width={w} height={h / rows} fill={C.shojiFrame} opacity={0.85} />
    <rect x={-12} y={-12} width={w + 24} height={18} fill={shade(C.shojiFrame, -0.2)} />
    <rect x={-12} y={h - 6} width={w + 24} height={18} fill={shade(C.shojiFrame, -0.2)} />
    <rect x={-12} y={-12} width={14} height={h + 24} fill={shade(C.shojiFrame, -0.1)} />
    <rect x={w - 2} y={-12} width={14} height={h + 24} fill={shade(C.shojiFrame, -0.1)} />
  </g>
);

/** Heavy drape with folds that sway a little. Origin = top-left. */
export const Curtain: React.FC<{ x: number; y: number; w: number; h: number; color: string; f: number; seed?: number; tie?: boolean }> = ({ x, y, w, h, color, f, seed = 1, tie = true }) => {
  const n = Math.max(3, Math.round(w / 42));
  const sw = 6 * fbm(f / 200, seed);
  return (
    <g transform={`translate(${x},${y})`}>
      <path d={`M0,0 L${w},0 L${w + sw},${h} ${tie ? `Q${w * 0.5},${h * 0.62} ${sw * 0.3},${h}` : `L${sw},${h}`} Z`} fill={color} />
      {Array.from({ length: n }, (_, i) => {
        const xx = ((i + 0.5) * w) / n;
        return <path key={i} d={`M${xx},0 Q${xx + sw * 0.5},${h * 0.5} ${xx + sw + (tie ? (w / 2 - xx) * 0.25 : 0)},${h}`} stroke={shade(color, i % 2 ? -0.28 : 0.12)} strokeWidth={w / n / 2.4} fill="none" opacity={0.55} />;
      })}
      <rect x={-20} y={-24} width={w + 40} height={24} rx={10} fill={C.brassDark} />
      <rect x={-20} y={-24} width={w + 40} height={6} rx={3} fill={C.brassLight} opacity={0.6} />
      {tie && <ellipse cx={w * 0.35 + sw} cy={h * 0.62} rx={w * 0.36} ry={12} fill={C.brass} />}
    </g>
  );
};

/** Big window with a skyline behind glass, mullions, sill and glare. Children = the view. */
export const BigWindow: React.FC<{ id: string; x: number; y: number; w: number; h: number; frame?: string; cols?: number; rows?: number; children?: React.ReactNode; glare?: number }> = ({
  id, x, y, w, h, frame = C.woodDark, cols = 3, rows = 2, children, glare = 0.16,
}) => (
  <g>
    <defs>
      <clipPath id={`${id}-clip`}>
        <rect x={x} y={y} width={w} height={h} />
      </clipPath>
    </defs>
    <g clipPath={`url(#${id}-clip)`}>
      {children}
      <path d={`M${x + w * 0.1},${y + h} L${x + w * 0.35},${y} L${x + w * 0.5},${y} L${x + w * 0.25},${y + h} Z`} fill="#FFF" opacity={glare} />
      <path d={`M${x + w * 0.55},${y + h} L${x + w * 0.7},${y} L${x + w * 0.74},${y} L${x + w * 0.59},${y + h} Z`} fill="#FFF" opacity={glare * 0.7} />
    </g>
    {Array.from({ length: cols - 1 }, (_, i) => <rect key={`c${i}`} x={x + ((i + 1) * w) / cols - 7} y={y} width={14} height={h} fill={frame} />)}
    {Array.from({ length: rows - 1 }, (_, i) => <rect key={`r${i}`} x={x} y={y + ((i + 1) * h) / rows - 7} width={w} height={14} fill={frame} />)}
    <rect x={x - 22} y={y - 22} width={w + 44} height={22} fill={frame} />
    <rect x={x - 22} y={y} width={22} height={h} fill={frame} />
    <rect x={x + w} y={y} width={22} height={h} fill={shade(frame, -0.15)} />
    <rect x={x - 40} y={y + h} width={w + 80} height={26} rx={6} fill={shade(frame, 0.12)} />
    <rect x={x - 40} y={y + h} width={w + 80} height={5} fill="#FFF" opacity={0.2} />
    <rect x={x - 40} y={y + h + 26} width={w + 80} height={14} fill="#000" opacity={0.15} />
  </g>
);

// ---------------------------------------------------------------- tech props
/** Chip: square package with gold pins; crack = 0..1 draws a crack across it. */
export const Chip: React.FC<{ s?: number; crack?: number; glow?: number; color?: string }> = ({ s = 1, crack = 0, glow = 0, color = C.pcbDark }) => (
  <g transform={`scale(${s})`}>
    {glow > 0 && <circle r={90} fill={C.gpuGreen} opacity={0.25 * glow} />}
    {[-1, 1].map((k) =>
      Array.from({ length: 7 }, (_, i) => (
        <g key={`${k}-${i}`}>
          <rect x={-42 + i * 12} y={k * 52 - 5} width={6} height={10} fill={C.brass} />
          <rect x={k * 52 - 5} y={-42 + i * 12} width={10} height={6} fill={C.brass} />
        </g>
      )),
    )}
    <rect x={-48} y={-48} width={96} height={96} rx={8} fill={color} />
    <rect x={-30} y={-30} width={60} height={60} rx={4} fill={shade(color, 0.18)} />
    <rect x={-48} y={-48} width={96} height={8} rx={4} fill="#FFF" opacity={0.15} />
    <circle cx={-36} cy={-36} r={4} fill={shade(color, 0.4)} />
    {crack > 0 && (
      <path d="M-48,-20 L-20,-8 L-26,10 L4,18 L0,34 L30,40 L48,30" stroke={C.ink} strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="220" strokeDashoffset={220 * (1 - crack)} />
    )}
  </g>
);

/** A graphics card side view. glow lights the fans; spin turns them. Origin = centre. */
export const GPUCard: React.FC<{ s?: number; spin?: number; glow?: number; shroud?: string; gold?: boolean }> = ({ s = 1, spin = 0, glow = 0.4, shroud = C.teeBlack, gold = false }) => (
  <g transform={`scale(${s})`}>
    <rect x={-170} y={40} width={300} height={16} fill={C.pcb} />
    {Array.from({ length: 14 }, (_, i) => <rect key={i} x={-150 + i * 18} y={56} width={10} height={10} fill={C.brass} />)}
    <rect x={150} y={-70} width={16} height={130} fill={C.steel} />
    <rect x={-180} y={-60} width={330} height={104} rx={18} fill={gold ? C.dgxGold : shroud} />
    <rect x={-180} y={-60} width={330} height={12} rx={6} fill="#FFF" opacity={0.15} />
    <rect x={-180} y={30} width={330} height={14} rx={6} fill={C.gpuGreen} opacity={0.35 + glow * 0.6} />
    {[-90, 50].map((cx, i) => (
      <g key={i} transform={`translate(${cx},-8)`}>
        <circle r={40} fill={shade(shroud, -0.3)} />
        <g transform={`rotate(${spin * (i ? -1 : 1)})`}>
          {Array.from({ length: 7 }, (_, j) => <path key={j} d="M0,0 Q14,-20 6,-36 L-4,-34 Q4,-18 0,0" fill={C.steelDark} transform={`rotate(${j * 51.4})`} />)}
        </g>
        <circle r={10} fill={C.steel} />
        <circle r={40} fill="none" stroke={C.gpuGreen} strokeWidth={3} opacity={glow} />
      </g>
    ))}
  </g>
);

/** Server rack with blinking lights. Origin = floor centre. */
export const Rack: React.FC<{ x: number; y: number; f: number; s?: number; seed?: number; h?: number; light?: string }> = ({ x, y, f, s = 1, seed = 1, h = 560, light = C.gpuGreen }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <ellipse cx={0} cy={4} rx={110} ry={14} fill="#000" opacity={0.3} />
    <rect x={-100} y={-h} width={200} height={h} rx={8} fill={C.teeBlackShade} />
    <rect x={-100} y={-h} width={10} height={h} fill="#FFF" opacity={0.06} />
    {Array.from({ length: Math.floor((h - 40) / 46) }, (_, i) => (
      <g key={i} transform={`translate(0,${-h + 24 + i * 46})`}>
        <rect x={-86} y={0} width={172} height={38} rx={4} fill={C.teeBlack} />
        {Array.from({ length: 10 }, (_, j) => <rect key={j} x={-74 + j * 10} y={10} width={5} height={18} fill={C.steelDark} opacity={0.6} />)}
        {[0, 1, 2].map((j) => {
          const on = noise1(f / (8 + j * 3) + i * 1.7 + j, seed + i) > -0.1;
          return <circle key={j} cx={40 + j * 14} cy={19} r={4} fill={j === 2 ? C.windowGlow : light} opacity={on ? 1 : 0.2} />;
        })}
      </g>
    ))}
  </g>
);

/** CRT monitor / computer. Children render on the screen (origin = screen centre, 200x150). */
export const CRT: React.FC<{ x: number; y: number; s?: number; body?: string; screen?: string; children?: React.ReactNode; id: string }> = ({ x, y, s = 1, body = C.parchment, screen = C.nightTop, children, id }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <ellipse cx={0} cy={6} rx={170} ry={14} fill="#000" opacity={0.2} />
    <rect x={-150} y={-60} width={300} height={60} rx={8} fill={shade(body, -0.08)} />
    <rect x={-100} y={-44} width={130} height={10} rx={3} fill={shade(body, -0.3)} />
    <rect x={-130} y={-290} width={260} height={230} rx={22} fill={body} />
    <rect x={-130} y={-290} width={260} height={10} rx={5} fill="#FFF" opacity={0.3} />
    <defs>
      <clipPath id={`${id}-scr`}>
        <rect x={-100} y={-250} width={200} height={150} rx={14} />
      </clipPath>
    </defs>
    <rect x={-104} y={-254} width={208} height={158} rx={16} fill={shade(body, -0.35)} />
    <g clipPath={`url(#${id}-scr)`}>
      <rect x={-100} y={-250} width={200} height={150} fill={screen} />
      <g transform="translate(0,-175)">{children}</g>
      {Array.from({ length: 30 }, (_, i) => <rect key={i} x={-100} y={-250 + i * 5} width={200} height={2} fill="#000" opacity={0.12} />)}
      <ellipse cx={-30} cy={-225} rx={70} ry={20} fill="#FFF" opacity={0.08} />
    </g>
    <circle cx={110} cy={-80} r={5} fill={C.gpuGreen} />
  </g>
);

/** Flat monitor on a stand. Children render on the screen (origin = centre, w x h). */
export const Monitor: React.FC<{ x: number; y: number; w?: number; h?: number; s?: number; id: string; screen?: string; children?: React.ReactNode }> = ({ x, y, w = 300, h = 180, s = 1, id, screen = C.screenBlue, children }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-50} y={-10} width={100} height={10} rx={4} fill={C.steelDark} />
    <rect x={-10} y={-70} width={20} height={62} fill={C.steelDark} />
    <rect x={-w / 2 - 10} y={-h - 80} width={w + 20} height={h + 20} rx={10} fill={C.teeBlack} />
    <defs>
      <clipPath id={`${id}-m`}>
        <rect x={-w / 2} y={-h - 70} width={w} height={h} rx={4} />
      </clipPath>
    </defs>
    <g clipPath={`url(#${id}-m)`}>
      <rect x={-w / 2} y={-h - 70} width={w} height={h} fill={screen} />
      <g transform={`translate(0,${-h / 2 - 70})`}>{children}</g>
      <path d={`M${-w / 2},${-70} L${-w / 2 + w * 0.3},${-h - 70} L${-w / 2 + w * 0.42},${-h - 70} L${-w / 2 + w * 0.12},-70 Z`} fill="#FFF" opacity={0.07} />
    </g>
  </g>
);

/** Abstract screen content: code lines, bars or a triangle mesh (no words). */
export const ScreenArt: React.FC<{ kind: "code" | "mesh" | "grid" | "chip" | "waves"; f: number; w?: number; h?: number; seed?: number; color?: string }> = ({ kind, f, w = 200, h = 150, seed = 1, color = C.screenGlow }) => {
  if (kind === "code")
    return (
      <g>
        {Array.from({ length: 9 }, (_, i) => {
          const len = 30 + rand(i + Math.floor(f / 40), seed) * (w * 0.6);
          return <rect key={i} x={-w / 2 + 14 + (i % 3) * 12} y={-h / 2 + 12 + i * (h / 10)} width={len} height={h / 22} rx={2} fill={i % 4 === 0 ? C.gpuGreen : color} opacity={0.8} />;
        })}
      </g>
    );
  if (kind === "mesh") {
    const pts = Array.from({ length: 16 }, (_, i) => [-w * 0.35 + (i % 4) * w * 0.23 + 10 * Math.sin(f / 30 + i), -h * 0.32 + Math.floor(i / 4) * h * 0.21 + 6 * Math.cos(f / 36 + i)]);
    const tris: number[][] = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { const a = r * 4 + c; tris.push([a, a + 1, a + 4], [a + 1, a + 5, a + 4]); }
    return (
      <g>
        {tris.map((t, i) => (
          <path key={i} d={`M${pts[t[0]][0]},${pts[t[0]][1]} L${pts[t[1]][0]},${pts[t[1]][1]} L${pts[t[2]][0]},${pts[t[2]][1]} Z`} fill={i % 3 ? C.gpuGreen : color} opacity={0.25 + 0.4 * rand(i, seed)} stroke={C.gpuGreen} strokeWidth={1.5} />
        ))}
      </g>
    );
  }
  if (kind === "grid")
    return (
      <g>
        {Array.from({ length: 24 }, (_, i) => {
          const on = rand(i + Math.floor(f / 12), seed) > 0.4;
          return <rect key={i} x={-w / 2 + 12 + (i % 6) * (w - 24) / 6} y={-h / 2 + 12 + Math.floor(i / 6) * (h - 24) / 4} width={(w - 24) / 6 - 6} height={(h - 24) / 4 - 6} rx={3} fill={on ? C.gpuGreen : color} opacity={on ? 0.85 : 0.3} />;
        })}
      </g>
    );
  if (kind === "chip")
    return (
      <g>
        {Array.from({ length: 8 }, (_, i) => <rect key={i} x={-w / 2 + 10} y={-h / 2 + 10 + i * (h - 20) / 8} width={w - 20} height={2} fill={color} opacity={0.3} />)}
        {Array.from({ length: 10 }, (_, i) => <rect key={`v${i}`} x={-w / 2 + 10 + i * (w - 20) / 10} y={-h / 2 + 10} width={2} height={h - 20} fill={color} opacity={0.3} />)}
        {Array.from({ length: 12 }, (_, i) => <rect key={`b${i}`} x={-w / 2 + 16 + rand(i, seed) * (w - 60)} y={-h / 2 + 16 + rand(i, seed + 2) * (h - 50)} width={14 + rand(i, seed + 4) * 30} height={10 + rand(i, seed + 6) * 20} fill={i % 3 ? color : C.gpuGreen} opacity={0.65} />)}
      </g>
    );
  return (
    <g>
      {[0, 1, 2].map((k) => (
        <path key={k} d={Array.from({ length: 21 }, (_, i) => `${i ? "L" : "M"}${-w / 2 + (i * w) / 20},${Math.sin(i / 2 + f / 18 + k) * h * 0.2 + (k - 1) * h * 0.22}`).join(" ")} stroke={k === 1 ? C.gpuGreen : color} strokeWidth={3} fill="none" />
      ))}
    </g>
  );
};

/** The small gold supercomputer box. Origin = bottom centre. */
export const GoldBox: React.FC<{ s?: number; glow?: number }> = ({ s = 1, glow = 0.5 }) => (
  <g transform={`scale(${s})`}>
    <ellipse cx={0} cy={4} rx={150} ry={14} fill="#000" opacity={0.25} />
    <rect x={-140} y={-170} width={280} height={170} rx={10} fill={C.dgxGold} />
    <path d="M-140,-170 L-110,-196 L170,-196 L140,-170 Z" fill={shade(C.dgxGold, 0.2)} />
    <path d="M140,-170 L170,-196 L170,-26 L140,0 Z" fill={C.dgxGoldDark} />
    {Array.from({ length: 6 }, (_, r) =>
      Array.from({ length: 11 }, (_, c) => <circle key={`${r}-${c}`} cx={-115 + c * 23} cy={-148 + r * 25} r={7} fill={C.dgxGoldDark} />),
    )}
    <rect x={-140} y={-170} width={280} height={8} fill="#FFF" opacity={0.25} />
    <rect x={-110} y={-10} width={220} height={6} fill={C.gpuGreen} opacity={0.4 + glow * 0.6} />
  </g>
);

// ---------------------------------------------------------------- crowds & stage
/** A crowd seen from behind/front: rows of simple heads and shoulders that bob. */
export const Crowd: React.FC<{ f: number; x0: number; x1: number; y: number; rows?: number; seed?: number; s?: number; cheer?: number; dark?: number; phones?: number }> = ({
  f, x0, x1, y, rows = 4, seed = 1, s = 1, cheer = 0, dark = 0.4, phones = 0,
}) => {
  const tones = [C.skinPeach[1], C.skinTan[1], C.skinDeep[1], C.skinGold[1], C.skinPale[1], C.skinWarm[1]];
  const hairs = [C.hairDark, C.hairBrown, C.hairBlack, C.hairBlond, C.hairAuburn, C.hairGrey];
  const shirts = [C.crowd, C.crowdLight, C.navyCloth, C.teal, C.royalRed, C.mustard, C.greyCloth, C.plum];
  return (
    <g>
      {Array.from({ length: rows }, (_, r) => {
        const rs = s * (0.7 + r * 0.14);
        const yy = y + r * 70 * s;
        const n = Math.ceil((x1 - x0) / (90 * rs));
        return (
          <g key={r} opacity={1}>
            {Array.from({ length: n }, (_, i) => {
              const id = r * 100 + i;
              const x = x0 + i * 90 * rs + (r % 2) * 45 * rs + rand(id, seed) * 20;
              const bob = Math.abs(Math.sin(f / (9 + rand(id, seed + 1) * 5) + id)) * 10 * cheer + 2 * noise1(f / 60 + id, seed);
              const arm = cheer > 0.3 && rand(id, seed + 2) > 0.55;
              const ph = phones > 0 && rand(id, seed + 9) < phones;
              const shirt = shirts[Math.floor(rand(id, seed + 3) * shirts.length)];
              return (
                <g key={i} transform={`translate(${x},${yy - bob}) scale(${rs})`}>
                  <path d="M-40,60 Q-40,8 0,6 Q40,8 40,60 Z" fill={shade(shirt, -dark * 0.6)} />
                  <circle cx={0} cy={-18} r={26} fill={shade(tones[Math.floor(rand(id, seed + 4) * tones.length)], -dark * 0.7)} />
                  <path d="M-26,-20 Q-28,-48 0,-48 Q28,-48 26,-20 Q14,-34 -26,-20 Z" fill={shade(hairs[Math.floor(rand(id, seed + 5) * hairs.length)], -dark * 0.4)} />
                  {arm && <path d={`M${rand(id, 7) > 0.5 ? 30 : -30},20 L${rand(id, 7) > 0.5 ? 46 : -46},${-60 - 10 * Math.sin(f / 8 + id)}`} stroke={shade(shirt, -dark * 0.6)} strokeWidth={14} strokeLinecap="round" />}
                  {ph && (
                    <g transform={`translate(${rand(id, 8) > 0.5 ? 34 : -34},-70)`}>
                      <rect x={-10} y={-16} width={20} height={32} rx={4} fill={C.teeBlack} />
                      <rect x={-7} y={-12} width={14} height={24} rx={2} fill={C.screenGlow} opacity={0.9} />
                    </g>
                  )}
                </g>
              );
            })}
          </g>
        );
      })}
    </g>
  );
};

/** Spotlight rig hanging over a stage. */
export const SpotRig: React.FC<{ x0: number; x1: number; y: number; n?: number; f: number; color?: string }> = ({ x0, x1, y, n = 8, f, color = C.spot }) => (
  <g>
    <rect x={x0 - 60} y={y - 18} width={x1 - x0 + 120} height={22} rx={8} fill={C.stageDark} />
    {Array.from({ length: n }, (_, i) => {
      const x = x0 + ((i + 0.5) * (x1 - x0)) / n;
      const a = 14 * Math.sin(f / 90 + i * 1.3);
      return (
        <g key={i} transform={`translate(${x},${y}) rotate(${a})`}>
          <rect x={-16} y={0} width={32} height={46} rx={8} fill={C.teeBlack} />
          <circle cx={0} cy={48} r={14} fill={color} />
          <circle cx={0} cy={48} r={26} fill={color} opacity={0.25} />
        </g>
      );
    })}
  </g>
);

// ---------------------------------------------------------------- outdoors
/** Palm tree that sways. Origin = base. */
export const Palm: React.FC<{ x: number; y: number; s?: number; f: number; seed?: number; lean?: number }> = ({ x, y, s = 1, f, seed = 1, lean = 1 }) => {
  const sw = 4 * fbm(f / 140, seed);
  const tx = 60 * lean;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <ellipse cx={0} cy={4} rx={60} ry={10} fill="#000" opacity={0.18} />
      <path d={`M-14,0 Q${tx * 0.3},-200 ${tx},-420 L${tx + 16},-416 Q${tx * 0.3 + 18},-200 14,0 Z`} fill={C.woodDark} />
      {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${-12 + tx * (i / 9) * 0.9},${-i * 46} q${14},-10 ${28},0`} stroke={C.woodDeep} strokeWidth={4} fill="none" opacity={0.5} />)}
      <g transform={`translate(${tx + 8},-420) rotate(${sw})`}>
        {Array.from({ length: 8 }, (_, i) => {
          const a = -170 + i * 45 + 6 * Math.sin(f / 50 + i);
          return (
            <g key={i} transform={`rotate(${a})`}>
              <path d="M0,0 Q90,-40 190,20 Q100,-6 0,14 Z" fill={i % 2 ? C.palm : C.palmDark} />
              <path d="M10,4 Q90,-24 180,18" stroke={shade(C.palm, 0.2)} strokeWidth={3} fill="none" opacity={0.6} />
            </g>
          );
        })}
        <circle cx={-6} cy={10} r={12} fill={C.woodDeep} />
        <circle cx={10} cy={14} r={11} fill={C.woodDeep} />
      </g>
    </g>
  );
};

/** Thai temple roof stack (tiered, gold finials). Origin = base centre. */
export const Temple: React.FC<{ x: number; y: number; s?: number; f: number }> = ({ x, y, s = 1, f }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-240} y={-200} width={480} height={200} fill={C.timberWhite} />
    {Array.from({ length: 7 }, (_, i) => <rect key={i} x={-220 + i * 70} y={-180} width={26} height={180} fill={C.templeGold} opacity={0.75} />)}
    <rect x={-60} y={-150} width={120} height={150} rx={50} fill={C.templeRoofDark} />
    {[0, 1, 2].map((t) => {
      const w = 330 - t * 70;
      const yy = -200 - t * 110;
      return (
        <g key={t}>
          <path d={`M${-w},${yy} Q${-w + 30},${yy - 30} ${-w * 0.45},${yy - 110} L${w * 0.45},${yy - 110} Q${w - 30},${yy - 30} ${w},${yy} Z`} fill={t % 2 ? C.templeRoofDark : C.templeRoof} />
          <path d={`M${-w},${yy} Q${-w - 20},${yy - 10} ${-w - 30},${yy - 50}`} stroke={C.templeGold} strokeWidth={10} fill="none" strokeLinecap="round" />
          <path d={`M${w},${yy} Q${w + 20},${yy - 10} ${w + 30},${yy - 50}`} stroke={C.templeGold} strokeWidth={10} fill="none" strokeLinecap="round" />
          <rect x={-w} y={yy - 6} width={2 * w} height={10} fill={C.templeGold} />
        </g>
      );
    })}
    <path d="M-12,-530 L0,-640 L12,-530 Z" fill={C.templeGold} />
    <circle cx={0} cy={-640} r={6} fill={C.brassLight} opacity={0.5 + 0.5 * Math.sin(f / 20)} />
  </g>
);

/** Passenger jet, side view, facing right. Origin = centre. */
export const Jet: React.FC<{ s?: number; f: number; stripe?: string }> = ({ s = 1, f, stripe = C.teal }) => (
  <g transform={`scale(${s})`}>
    <path d="M-120,-10 L-300,-150 L-240,-150 L-40,-14 Z" fill={C.jetShade} />
    <path d="M-520,-10 Q-520,-70 -440,-70 L380,-70 Q480,-66 520,-20 Q500,10 400,14 L-440,14 Q-520,14 -520,-10 Z" fill={C.jetWhite} />
    <path d="M-480,-70 L-560,-210 L-490,-210 L-380,-70 Z" fill={stripe} />
    <rect x={-500} y={-14} width={960} height={12} fill={stripe} />
    {Array.from({ length: 26 }, (_, i) => <rect key={i} x={-380 + i * 28} y={-50} width={14} height={18} rx={6} fill={C.steelBlue} />)}
    <path d="M440,-56 Q480,-52 500,-34 L456,-34 Z" fill={C.steelBlue} />
    <path d="M-60,4 L-240,130 L-170,130 L60,8 Z" fill={C.jetShade} />
    <rect x={-170} y={36} width={120} height={46} rx={22} fill={C.steel} />
    <circle cx={-50} cy={59} r={18} fill={C.steelDark} />
    <path d="M-520,-30 L-540,-30" stroke={C.jetShade} strokeWidth={6} />
    <circle cx={-470} cy={-150} r={6} fill={C.royalRed} opacity={0.5 + 0.5 * Math.sin(f / 6)} />
    <rect x={-520} y={-70} width={1000} height={10} fill="#FFF" opacity={0.3} />
  </g>
);

/** Moto scooter with rider-less seat. Origin = ground centre. */
export const Scooter: React.FC<{ s?: number; color?: string; roll?: number }> = ({ s = 1, color = C.teal, roll = 0 }) => (
  <g transform={`scale(${s})`}>
    <ellipse cx={0} cy={4} rx={110} ry={10} fill="#000" opacity={0.22} />
    {[-70, 72].map((cx, i) => (
      <g key={i} transform={`translate(${cx},-30) rotate(${roll})`}>
        <circle r={30} fill={C.teeBlack} />
        <circle r={14} fill={C.steel} />
        <rect x={-2} y={-14} width={4} height={28} fill={C.steelDark} />
      </g>
    ))}
    <path d="M-100,-40 Q-100,-100 -30,-96 L20,-96 Q40,-60 60,-60 L80,-120 L96,-120 L84,-40 Z" fill={color} />
    <rect x={-80} y={-110} width={90} height={18} rx={9} fill={C.teeBlack} />
    <rect x={76} y={-160} width={10} height={44} fill={C.steelDark} />
    <rect x={60} y={-166} width={44} height={10} rx={5} fill={C.steelDark} />
    <circle cx={104} cy={-120} r={10} fill={C.windowGlow} />
    <path d="M-100,-46 Q-60,-90 0,-92" stroke="#FFF" strokeWidth={4} opacity={0.25} fill="none" />
  </g>
);

/** Paper lantern on a string. */
export const Lantern: React.FC<{ x: number; y: number; s?: number; f: number; color?: string; seed?: number }> = ({ x, y, s = 1, f, color = C.royalRed, seed = 1 }) => (
  <g transform={`translate(${x},${y}) rotate(${4 * fbm(f / 90, seed)}) scale(${s})`}>
    <rect x={-1.5} y={-50} width={3} height={50} fill={C.ink} opacity={0.6} />
    <circle cx={0} cy={36} r={60} fill={C.windowGlow} opacity={0.15} />
    <rect x={-18} y={0} width={36} height={10} rx={3} fill={C.ink} />
    <ellipse cx={0} cy={36} rx={34} ry={30} fill={color} />
    <ellipse cx={-10} cy={30} rx={10} ry={18} fill="#FFF" opacity={0.18} />
    {[-16, 0, 16].map((k) => <path key={k} d={`M${k},8 Q${k * 1.6},36 ${k},64`} stroke={shade(color, -0.3)} strokeWidth={2} fill="none" />)}
    <rect x={-14} y={62} width={28} height={8} rx={3} fill={C.ink} />
    <rect x={-2} y={70} width={4} height={18} fill={C.brass} />
  </g>
);

/** Distant refinery / factory stacks with a flare (Bangkok). */
export const Refinery: React.FC<{ x: number; y: number; s?: number; f: number; color?: string }> = ({ x, y, s = 1, f, color = C.mtnFarShade }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    {[[-200, 240], [-120, 320], [-40, 200], [60, 380], [160, 260]].map(([cx, h], i) => (
      <g key={i}>
        <rect x={cx - 16} y={-h} width={32} height={h} fill={color} />
        {Array.from({ length: Math.floor(h / 60) }, (_, j) => <rect key={j} x={cx - 18} y={-h + 30 + j * 60} width={36} height={6} fill={shade(color, -0.15)} />)}
      </g>
    ))}
    {[[-300, 120, 140], [260, 160, 150]].map(([cx, r, h], i) => (
      <g key={`t${i}`}>
        <rect x={cx - r / 2} y={-h} width={r} height={h} fill={shade(color, 0.05)} />
        <ellipse cx={cx} cy={-h} rx={r / 2} ry={14} fill={shade(color, 0.15)} />
      </g>
    ))}
    <path d={`M60,-380 Q${54 + 6 * Math.sin(f / 7)},-430 60,-460 Q${70 + 6 * Math.sin(f / 5)},-420 60,-380 Z`} fill={C.fire} opacity={0.9} />
    <circle cx={60} cy={-410} r={40} fill={C.fire} opacity={0.15} />
  </g>
);

/** Snow falling (cheap). */
export const Snow: React.FC<{ f: number; n?: number; x0?: number; x1?: number; y0?: number; y1?: number; o?: number }> = ({ f, n = 120, x0 = -300, x1 = 2300, y0 = -200, y1 = 1200, o = 0.8 }) => (
  <g>
    {Array.from({ length: n }, (_, i) => {
      const sp = 0.8 + rand(i, 3) * 1.4;
      const y = y0 + (((rand(i, 5) * (y1 - y0) + f * sp) % (y1 - y0)) + (y1 - y0)) % (y1 - y0);
      const x = x0 + rand(i, 7) * (x1 - x0) + 20 * Math.sin(f / 50 + i);
      return <circle key={i} cx={x} cy={y} r={2 + rand(i, 9) * 4} fill="#FFF" opacity={o * (0.5 + rand(i, 11) * 0.5)} />;
    })}
  </g>
);

/** Hourglass prop (a recurring motif: thirty days left). fill = 0..1 sand remaining on top. */
export const Hourglass: React.FC<{ s?: number; fill?: number; f?: number }> = ({ s = 1, fill = 0.5, f = 0 }) => {
  const top = clamp(fill);
  return (
    <g transform={`scale(${s})`}>
      <rect x={-80} y={-170} width={160} height={20} rx={8} fill={C.woodDark} />
      <rect x={-80} y={150} width={160} height={20} rx={8} fill={C.woodDark} />
      {[-1, 1].map((k) => <rect key={k} x={k * 66 - 6} y={-150} width={12} height={300} fill={C.wood} />)}
      <path d="M-56,-150 L56,-150 Q56,-60 8,0 Q56,60 56,150 L-56,150 Q-56,60 -8,0 Q-56,-60 -56,-150 Z" fill={C.chalk} opacity={0.35} />
      <path d={`M${-44 * top},${-10 - 120 * top} L${44 * top},${-10 - 120 * top} L6,-6 L-6,-6 Z`} fill={C.mustard} />
      <path d={`M-48,148 L48,148 L${30 * (1 - top) + 6},${148 - 110 * (1 - top)} L${-30 * (1 - top) - 6},${148 - 110 * (1 - top)} Z`} fill={C.mustard} />
      {top > 0.01 && <rect x={-1.5} y={-6} width={3} height={150} fill={C.mustard} opacity={0.8 + 0.2 * Math.sin(f / 3)} />}
      <path d="M-40,-140 Q-40,-80 -10,-30" stroke="#FFF" strokeWidth={6} opacity={0.35} fill="none" />
    </g>
  );
};

/** Steam wisps over a cup or dish. */
export const Steam: React.FC<{ x: number; y: number; f: number; s?: number; seed?: number }> = ({ x, y, f, s = 1, seed = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    {[0, 1, 2].map((i) => {
      const t = ((f / 70 + i / 3 + seed * 0.13) % 1);
      return <path key={i} d={`M${-10 + i * 10},0 q${12 * Math.sin(f / 20 + i)},-30 0,-60 q${-12 * Math.sin(f / 22 + i)},-30 0,-60`} stroke="#FFF" strokeWidth={6} strokeLinecap="round" fill="none" opacity={0.35 * Math.sin(t * Math.PI)} transform={`translate(0,${-t * 30})`} />;
    })}
  </g>
);

/** Teacup with saucer (boardroom). */
export const Teacup: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <ellipse cx={0} cy={0} rx={46} ry={12} fill={C.shirtWhiteShade} />
    <path d="M-28,-40 L28,-40 Q26,-6 0,-4 Q-26,-6 -28,-40 Z" fill={C.shirtWhite} />
    <ellipse cx={0} cy={-40} rx={28} ry={7} fill={C.sage} />
    <path d="M-24,-34 Q-22,-14 -8,-8" stroke="#FFF" strokeWidth={4} opacity={0.5} fill="none" />
  </g>
);

/** Plain papers stack, pencil and folder (no words). */
export const Papers: React.FC<{ s?: number; rot?: number; n?: number }> = ({ s = 1, rot = 0, n = 3 }) => (
  <g transform={`scale(${s}) rotate(${rot})`}>
    {Array.from({ length: n }, (_, i) => (
      <g key={i} transform={`translate(${i * 4},${-i * 4}) rotate(${(i - 1) * 3})`}>
        <path d="M-60,-10 L60,-10 L70,12 L-70,12 Z" fill={i === n - 1 ? C.paper : C.paperShade} />
        {i === n - 1 && [0, 1, 2].map((k) => <rect key={k} x={-46 + k * 4} y={-4 + k * 5} width={70 - k * 10} height={2} fill={C.inkSoft} opacity={0.3} />)}
      </g>
    ))}
  </g>
);

/** Bowl of food / plate (diner). */
export const Plate: React.FC<{ s?: number; food?: string }> = ({ s = 1, food = C.mustard }) => (
  <g transform={`scale(${s})`}>
    <ellipse cx={0} cy={0} rx={60} ry={16} fill={C.shirtWhiteShade} />
    <ellipse cx={0} cy={-4} rx={56} ry={13} fill={C.shirtWhite} />
    <ellipse cx={-6} cy={-8} rx={30} ry={8} fill={food} />
    <ellipse cx={14} cy={-6} rx={16} ry={6} fill={C.royalRed} opacity={0.8} />
  </g>
);

/** A Glow wrapper re-export for convenience in shots. */
export { Glow };
