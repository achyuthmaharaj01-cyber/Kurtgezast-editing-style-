// Shared sets of the Putin film (BIBLE §2, STORYBOARD set list). Each returns the plane contents
// for <Shot>: { far, back, mid, near, fg } so beats only add the action and the camera.
import React from "react";
import { clamp, noise1, rand, shade } from "../../lib/anim";
import { P } from "./palette";
import { BareBranches, Bloom, Cathedral, Chandelier, Crow, Floor, KremlinWall, Portrait, Tower, VGrad, Wall } from "./shot";
import { FlatMap, LL, MAP_PAPER, MapProj, MapStyle } from "./globe";
import { GenericBust } from "./things";

export type Planes = { bg: string; far?: React.ReactNode; back?: React.ReactNode; mid?: React.ReactNode; near?: React.ReactNode; fg?: React.ReactNode };

// ------------------------------------------------------------------ Kremlin exterior (night, snow)
export const kremlinExt = (f: number, id: string, opt: { lit?: number; dusk?: number; crows?: number; star?: number } = {}): Planes & { tower: { x: number; y: number }; window: { x: number; y: number } } => {
  const { lit = 1, dusk = 0, crows = 0, star = 1 } = opt;
  const top = dusk ? "#3B3F6B" : "#0E1430";
  const hor = dusk ? "#C98A6A" : "#3A4A86";
  const towerX = 1180;
  const towerBase = 1000;
  return {
    bg: top,
    tower: { x: towerX, y: towerBase },
    window: { x: towerX, y: towerBase - 330 },
    far: (
      <g>
        <VGrad id={`${id}-sky`} y={-700} h={1900} top={top} bottom={hor} />
        <circle cx={420} cy={170} r={54} fill="#F4EBD9" opacity={0.9} />
        <Bloom id={`${id}-moon`} x={420} y={170} r={220} color="#F4EBD9" o={0.25} />
        {Array.from({ length: 60 }, (_, i) => (
          <circle key={i} cx={-300 + rand(i, 1) * 2600} cy={-200 + rand(i, 2) * 600} r={1 + rand(i, 3) * 1.6} fill="#F4EBD9" opacity={0.3 + 0.5 * (0.5 + 0.5 * Math.sin(f / 30 + i))} />
        ))}
        {/* slow cloud bank */}
        {Array.from({ length: 7 }, (_, i) => (
          <ellipse key={`c${i}`} cx={-400 + ((i * 520 + f * 0.25) % 3200)} cy={330 + (i % 3) * 40} rx={360} ry={46} fill="#5B6BB0" opacity={0.22} />
        ))}
        <Cathedral x={420} y={820} s={0.9} color="#C9C3B6" dome="#B8964A" />
        <Cathedral x={1750} y={830} s={0.75} color="#BDB7AA" dome="#A98A44" />
      </g>
    ),
    back: (
      <g>
        <Tower x={-80} y={900} w={170} h={420} color="#7E3329" roof="#2F4A3E" star={0.5 * star} />
        <Tower x={2150} y={900} w={170} h={400} color="#7E3329" roof="#2F4A3E" star={0.5 * star} />
        <KremlinWall x0={-900} x1={2900} y={760} h={260} color="#7A3128" />
        {crows > 0 &&
          Array.from({ length: 6 }, (_, i) => {
            const t = Math.max(0, f - i * 6);
            return <Crow key={i} x={700 + i * 70 - t * (1.6 + i * 0.2)} y={720 - t * (1.2 + 0.15 * i) + 10 * Math.sin(t / 10 + i)} f={f + i * 7} s={0.7 + 0.1 * (i % 3)} seed={i} />;
          })}
      </g>
    ),
    mid: (
      <g>
        <Tower x={towerX} y={towerBase} w={240} h={600} color="#A23D30" roof="#3F6B54" star={star} clock f={f} />
        {/* the one lit window */}
        <g transform={`translate(${towerX},${towerBase - 330})`}>
          <Bloom id={`${id}-win`} x={0} y={0} r={170} color="#FFCF7A" o={0.5 * lit} />
          <path d="M-30,46 L-30,-34 A30,30 0 0 1 30,-34 L30,46 Z" fill={lit ? "#FFD98C" : "#3A1E1A"} />
          {lit > 0 && (
            <g opacity={0.92}>
              <ellipse cx={4} cy={-6} rx={11} ry={13} fill="#2A2235" />
              <path d="M-14,46 Q-14,12 4,10 Q22,12 22,46 Z" fill="#2A2235" />
            </g>
          )}
          <rect x={-3} y={-60} width={6} height={106} fill="#7A2C22" />
          <rect x={-30} y={4} width={60} height={6} fill="#7A2C22" />
        </g>
        <KremlinWall x0={-900} x1={2900} y={800} h={240} color="#9C3A2E" />
        {/* snow bank */}
        <path d={`M-900,1030 Q0,990 900,1020 T2900,1010 L2900,1400 L-900,1400 Z`} fill="#E6ECF2" />
        <path d={`M-900,1060 Q300,1040 900,1060 T2900,1050 L2900,1400 L-900,1400 Z`} fill="#F4F6F8" />
      </g>
    ),
    fg: (
      <g>
        <BareBranches x={-160} y={1180} s={1.6} f={f} />
        <BareBranches x={2100} y={1220} s={1.5} flip f={f + 30} />
        <path d="M-600,1180 Q200,1120 600,1170 Q900,1200 1200,1160 Q1800,1110 2600,1180 L2600,1500 L-600,1500 Z" fill="#F7F9FB" />
      </g>
    ),
  };
};

// ------------------------------------------------------------------ Kremlin corridor (side elevation)
/** Gilded corridor seen side-on: a far hall through arches, the portrait wall, carpet runner,
 *  near chandeliers and foreground columns. `x0..x1` = wall extent. `items` = what hangs/stands on
 *  the wall (portraits, doors) in world coords. */
export const corridor = (f: number, id: string, opt: { x0?: number; x1?: number; arches?: number[]; children?: React.ReactNode; cols?: number[]; light?: number } = {}): Planes => {
  const { x0 = -900, x1 = 4200, arches = [], children, cols = [], light = 1 } = opt;
  const wall = "#7C2E2A";
  const gold = "#D9B45A";
  const floorY = 930;
  return {
    bg: "#2A1A18",
    far: (
      <g>
        <VGrad id={`${id}-hall`} y={-400} h={1600} top="#5A2A22" bottom="#C98A4A" />
        {Array.from({ length: 14 }, (_, i) => (
          <g key={i}>
            <rect x={-600 + i * 360} y={-300} width={70} height={1400} fill="#E9D7B0" opacity={0.5} />
            <Bloom id={`${id}-fb${i}`} x={-420 + i * 360} y={200} r={160} color="#FFE2A6" o={0.35 * light} />
          </g>
        ))}
      </g>
    ),
    back: (
      <g>
        {/* the wall with arch openings (evenodd) */}
        <path
          fillRule="evenodd"
          fill={wall}
          d={`M${x0},-500 L${x1},-500 L${x1},${floorY} L${x0},${floorY} Z ${arches.map((ax) => `M${ax - 150},${floorY} L${ax - 150},220 A150,150 0 0 1 ${ax + 150},220 L${ax + 150},${floorY} Z`).join(" ")}`}
        />
        {/* damask pattern */}
        {Array.from({ length: Math.ceil((x1 - x0) / 120) }, (_, i) =>
          Array.from({ length: 6 }, (_, j) => {
            const x = x0 + i * 120 + (j % 2) * 60;
            if (arches.some((ax) => Math.abs(x - ax) < 190)) return null;
            return <path key={`${i}-${j}`} d={`M${x},${-60 + j * 110} l14,24 l-14,24 l-14,-24 Z`} fill={shade(wall, 0.12)} opacity={0.5} />;
          }),
        )}
        {arches.map((ax) => (
          <path key={ax} d={`M${ax - 170},${floorY} L${ax - 170},220 A170,170 0 0 1 ${ax + 170},220 L${ax + 170},${floorY} L${ax + 150},${floorY} L${ax + 150},220 A150,150 0 0 0 ${ax - 150},220 L${ax - 150},${floorY} Z`} fill={gold} />
        ))}
        <rect x={x0} y={-120} width={x1 - x0} height={40} fill={gold} />
        <rect x={x0} y={-80} width={x1 - x0} height={10} fill={shade(gold, -0.3)} />
        <rect x={x0} y={floorY - 300} width={x1 - x0} height={14} fill={gold} opacity={0.85} />
        {Array.from({ length: Math.ceil((x1 - x0) / 300) }, (_, i) => {
          const x = x0 + 40 + i * 300;
          if (arches.some((ax) => Math.abs(x + 110 - ax) < 300)) return null;
          return <rect key={`w${i}`} x={x} y={floorY - 262} width={220} height={210} rx={6} fill="none" stroke={shade(wall, -0.2)} strokeWidth={6} />;
        })}
        <rect x={x0} y={floorY - 30} width={x1 - x0} height={30} fill={shade(gold, -0.35)} />
      </g>
    ),
    mid: (
      <g>
        <Floor id={`${id}-fl`} y={floorY} color="#8A5E3E" kind="parquet" x0={x0} x1={x1} h={500} />
        <rect x={x0} y={floorY + 70} width={x1 - x0} height={170} fill="#8E2A2A" />
        <rect x={x0} y={floorY + 70} width={x1 - x0} height={10} fill={gold} opacity={0.8} />
        <rect x={x0} y={floorY + 230} width={x1 - x0} height={10} fill={gold} opacity={0.8} />
        {children}
      </g>
    ),
    near: (
      <g>
        {Array.from({ length: Math.ceil((x1 - x0) / 900) }, (_, i) => (
          <Chandelier key={i} id={`${id}-ch${i}`} x={x0 + 450 + i * 900} y={40} s={0.9} f={f + i * 20} lit={light} />
        ))}
      </g>
    ),
    fg: (
      <g>
        {cols.map((cx, i) => (
          <g key={i}>
            <rect x={cx - 90} y={-600} width={180} height={2200} fill="#3A1C18" />
            <rect x={cx - 90} y={-600} width={50} height={2200} fill="#4E2620" />
            <rect x={cx - 110} y={1000} width={220} height={60} fill="#2A1412" />
          </g>
        ))}
      </g>
    ),
  };
};

/** Velvet-rope stanchions (foreground props). */
export const Stanchions: React.FC<{ x0: number; x1: number; y: number; n?: number }> = ({ x0, x1, y, n = 4 }) => {
  const xs = Array.from({ length: n }, (_, i) => x0 + ((x1 - x0) * i) / (n - 1));
  return (
    <g>
      {xs.slice(1).map((x, i) => (
        <path key={i} d={`M${xs[i]},${y - 150} Q${(xs[i] + x) / 2},${y - 70} ${x},${y - 150}`} stroke="#8E1E2A" strokeWidth={16} fill="none" />
      ))}
      {xs.map((x, i) => (
        <g key={`s${i}`}>
          <rect x={x - 8} y={y - 170} width={16} height={170} fill="#C9A227" />
          <circle cx={x} cy={y - 176} r={16} fill="#D9B45A" />
          <ellipse cx={x} cy={y} rx={40} ry={10} fill="#A9861E" />
        </g>
      ))}
    </g>
  );
};

/** Wall of portraits for the corridor (generic leaders, no likeness) plus slots for cast busts. */
export const PortraitRow: React.FC<{ f: number; xs: number[]; y?: number; w?: number; h?: number; special?: Record<number, React.ReactNode>; empty?: number[] }> = ({ xs, y = 160, w = 220, h = 280, special = {}, empty = [] }) => (
  <g>
    {xs.map((x, i) => (
      <Portrait key={i} x={x - w / 2} y={y} w={w} h={h} bg={empty.includes(i) ? "#5A2422" : "#6A5844"}>
        {empty.includes(i) ? null : special[i] ?? <GenericBust w={w} h={h} seed={i + 2} />}
      </Portrait>
    ))}
  </g>
);

// ------------------------------------------------------------------ map table (top-down insert)
export const mapTable = (f: number, id: string, opt: { center?: LL; scale?: number; style?: MapStyle; hl?: Record<string, string>; extra?: (pr: MapProj) => React.ReactNode; paper?: [number, number, number, number]; lamp?: number; fine?: boolean } = {}): Planes => {
  const { center = [95, 62], scale = 900, style = MAP_PAPER, hl, extra, paper = [-700, -420, 3300, 1920], lamp = 1, fine = false } = opt;
  return {
    bg: "#2A1E16",
    far: (
      <g>
        <rect x={-1600} y={-1200} width={5200} height={3600} fill="#3A2A1E" />
        <Bloom id={`${id}-lamp`} x={960} y={420} r={1500} color="#FFD7A0" o={0.28 * lamp} />
      </g>
    ),
    back: (
      <g>
        {/* table */}
        <rect x={-1400} y={-1000} width={4800} height={3200} fill={P.woodDark} />
        {Array.from({ length: 30 }, (_, i) => (
          <path key={i} d={`M-1400,${-1000 + i * 110 + 20 * Math.sin(i)} Q960,${-980 + i * 110 + 40 * noise1(i, 3)} 3400,${-1000 + i * 110}`} stroke={shade(P.woodDark, 0.08)} strokeWidth={6} fill="none" opacity={0.5} />
        ))}
      </g>
    ),
    mid: (
      <g>
        <rect x={paper[0] + 16} y={paper[1] + 22} width={paper[2]} height={paper[3]} rx={10} fill={P.contact} opacity={0.35} />
        <FlatMap id={`${id}-map`} cx={960} cy={540} scale={scale} center={center} style={style} hl={hl} clip={paper} extra={extra} fine={fine} />
        <rect x={paper[0]} y={paper[1]} width={paper[2]} height={paper[3]} rx={6} fill="none" stroke={shade(style.land, -0.2)} strokeWidth={10} />
        {/* paper fold lines */}
        <rect x={paper[0]} y={paper[1] + paper[3] / 2} width={paper[2]} height={3} fill="#000" opacity={0.06} />
        <rect x={paper[0] + paper[2] / 3} y={paper[1]} width={3} height={paper[3]} fill="#000" opacity={0.06} />
        <rect x={paper[0] + (paper[2] * 2) / 3} y={paper[1]} width={3} height={paper[3]} fill="#000" opacity={0.06} />
      </g>
    ),
  };
};

// ------------------------------------------------------------------ metaphor stage
/** A paper-theatre stage: cyclorama gradient, layered card cut-outs, a floor with an edge. */
export const stage = (f: number, id: string, opt: { top?: string; bottom?: string; floor?: string; cards?: string[]; spot?: [number, number]; spotColor?: string; skyline?: "kremlin" | "city" | "none"; floorY?: number } = {}): Planes => {
  const { top = "#1C2550", bottom = "#5B6BB0", floor = "#2A2F55", cards = ["#33407A", "#26346B"], spot = [960, 420], spotColor = "#F4EBD9", skyline = "kremlin", floorY = 820 } = opt;
  return {
    bg: top,
    far: (
      <g>
        <VGrad id={`${id}-cyc`} y={-800} h={2400} top={top} bottom={bottom} />
        <Bloom id={`${id}-spot`} x={spot[0]} y={spot[1]} r={900} color={spotColor} o={0.22} />
      </g>
    ),
    back: (
      <g>
        {/* layered card cut-outs */}
        {cards.map((c, i) => {
          const y = floorY - 140 + i * 70;
          const seed = i * 5 + 1;
          return (
            <path
              key={i}
              d={`M-1400,${y} ${Array.from({ length: 24 }, (_, k) => `L${-1400 + k * 210},${y - 60 - 120 * rand(k, seed) * (skyline === "none" ? 0.4 : 1)}`).join(" ")} L3600,${y} L3600,1600 L-1400,1600 Z`}
              fill={c}
            />
          );
        })}
        {skyline === "kremlin" && (
          <g opacity={0.9}>
            <path d={`M300,${floorY - 120} L300,${floorY - 330} L330,${floorY - 380} L360,${floorY - 330} L360,${floorY - 120} Z M1500,${floorY - 120} L1500,${floorY - 300} L1540,${floorY - 360} L1580,${floorY - 300} L1580,${floorY - 120} Z`} fill={shade(cards[0], -0.15)} />
            <path d={`M900,${floorY - 120} L900,${floorY - 240} Q960,${floorY - 330} 1020,${floorY - 240} L1020,${floorY - 120} Z`} fill={shade(cards[0], -0.15)} />
          </g>
        )}
      </g>
    ),
    mid: (
      <g>
        <rect x={-1600} y={floorY} width={5200} height={900} fill={floor} />
        <rect x={-1600} y={floorY} width={5200} height={14} fill={shade(floor, 0.15)} />
        {Array.from({ length: 10 }, (_, i) => <rect key={i} x={-1600} y={floorY + 40 + i * i * 9} width={5200} height={2} fill={shade(floor, -0.2)} opacity={0.6} />)}
      </g>
    ),
  };
};

// ------------------------------------------------------------------ desk insert (top-down)
export const deskTop = (f: number, id: string, opt: { wood?: string; leather?: string; lamp?: number; light?: string } = {}): Planes => {
  const { wood = P.wood, leather = "#2E4A3A", lamp = 1, light = "#FFE2B0" } = opt;
  return {
    bg: shade(wood, -0.4),
    far: (
      <g>
        <rect x={-1600} y={-1200} width={5200} height={3600} fill={shade(wood, -0.45)} />
      </g>
    ),
    back: (
      <g>
        <rect x={-1400} y={-900} width={4800} height={3000} fill={wood} />
        {Array.from({ length: 34 }, (_, i) => (
          <path key={i} d={`M-1400,${-900 + i * 90} C0,${-860 + i * 90 + 30 * noise1(i, 2)} 1600,${-940 + i * 90} 3400,${-900 + i * 90 + 20 * noise1(i, 5)}`} stroke={shade(wood, -0.12)} strokeWidth={4 + (i % 3) * 2} fill="none" opacity={0.45} />
        ))}
        <rect x={-200} y={-120} width={2320} height={1320} rx={18} fill={leather} />
        <rect x={-170} y={-90} width={2260} height={1260} rx={12} fill="none" stroke={P.brass} strokeWidth={4} opacity={0.6} />
        {/* the blotter is sewn from panels: two seams, each a crease and a row of stitches */}
        {[300, 1620].map((x) => (
          <g key={x}>
            <path d={`M${x},-120 C${x + 6},300 ${x - 6},700 ${x},1200`} stroke={shade(leather, -0.3)} strokeWidth={5} fill="none" />
            <path d={`M${x + 16},-110 C${x + 22},300 ${x + 10},700 ${x + 16},1190`} stroke={shade(leather, 0.3)} strokeWidth={3} strokeDasharray="14 10" fill="none" opacity={0.8} />
            <path d={`M${x - 16},-110 C${x - 10},300 ${x - 22},700 ${x - 16},1190`} stroke={shade(leather, 0.3)} strokeWidth={3} strokeDasharray="14 10" fill="none" opacity={0.8} />
          </g>
        ))}
        {/* worn creases in the leather */}
        {[[520, 180, 760, 260], [1180, 860, 1460, 820], [380, 900, 560, 1010], [1500, 140, 1700, 230]].map(([x1, y1, x2, y2], i) => (
          <path key={i} d={`M${x1},${y1} Q${(x1 + x2) / 2},${(y1 + y2) / 2 - 30} ${x2},${y2}`} stroke={shade(leather, -0.2)} strokeWidth={3} fill="none" opacity={0.7} />
        ))}
        <Bloom id={`${id}-l`} x={1300} y={300} r={1400} color={light} o={0.25 * lamp} />
      </g>
    ),
  };
};

export const clampO = clamp;

/** A camera flash or flicker as a smooth envelope (0..1): eased rise over `rise` frames, then an
 * exponential fall. Repeats every `period` frames. Never a one-frame step. */
export const pulse = (f: number, period: number, offset = 0, rise = 6, decay = 12) => {
  const t = (((f + offset) % period) + period) % period;
  if (t < rise) { const u = t / rise; return u * u * (3 - 2 * u); }
  return Math.exp(-(t - rise) / decay);
};

// ------------------------------------------------------------------ the wall map (motif B)
export const USSR = ["643", "804", "112", "398", "860", "795", "417", "762", "268", "051", "031", "498", "440", "428", "233"];
export const ussrFill = (color: string) => Object.fromEntries(USSR.map((id) => [id, color]));

/** Jagged crack polyline from (x, y): a main run toward `ang` plus branches. Returns paths with
 *  their lengths for draw-on. Deterministic by seed. */
export const crackPaths = (x: number, y: number, ang: number, len: number, seed = 1, branches = 4) => {
  const out: { d: string; len: number; at: number }[] = [];
  const run = (x0: number, y0: number, a: number, L: number, at: number, depth: number, sd: number) => {
    const n = Math.max(4, Math.round(L / 26));
    let px = x0, py = y0;
    let d = `M${px.toFixed(1)},${py.toFixed(1)}`;
    for (let i = 1; i <= n; i++) {
      const aa = a + (rand(i, sd) - 0.5) * 0.9;
      px += Math.cos(aa) * (L / n);
      py += Math.sin(aa) * (L / n);
      d += ` L${px.toFixed(1)},${py.toFixed(1)}`;
      if (depth < 2 && i % Math.max(2, Math.round(n / branches)) === 0 && rand(i, sd + 7) > 0.35) run(px, py, a + (rand(i, sd + 3) > 0.5 ? 0.9 : -0.9), L * 0.38, at + i / n, depth + 1, sd * 3 + i);
    }
    out.push({ d, len: L * 1.15, at });
  };
  run(x, y, ang, len, 0, 0, seed);
  return out;
};

/** Draw cracks progressively: prog 0..1 over the whole crack network. */
export const Crack: React.FC<{ paths: { d: string; len: number; at: number }[]; prog: number; color?: string; w?: number; glow?: string }> = ({ paths, prog, color = "#1E1A22", w = 5, glow }) => (
  <g>
    {paths.map((p, i) => {
      const t = clamp((prog - p.at * 0.6) / 0.4);
      if (t <= 0) return null;
      return (
        <g key={i}>
          {glow && <path d={p.d} stroke={glow} strokeWidth={w * 3.2} fill="none" opacity={0.35} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${p.len} ${p.len}`} strokeDashoffset={p.len * (1 - t)} />}
          <path d={p.d} stroke={color} strokeWidth={w * (i === paths.length - 1 ? 1 : 0.6)} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${p.len} ${p.len}`} strokeDashoffset={p.len * (1 - t)} />
        </g>
      );
    })}
  </g>
);

/** A wall map on wood panelling in a dark room, lit by a desk lamp. The map occupies
 *  `rect` (world coords); `extra` draws on it with the projection. */
export const mapWall = (f: number, id: string, opt: { center?: LL; scale?: number; style?: MapStyle; hl?: Record<string, string>; extra?: (pr: MapProj) => React.ReactNode; rect?: [number, number, number, number]; lamp?: number; dark?: number } = {}): Planes => {
  const { center = [80, 58], scale = 820, style = MAP_PAPER, hl, extra, rect = [160, 60, 1600, 900], lamp = 1, dark = 0 } = opt;
  const [rx, ry, rw, rh] = rect;
  return {
    bg: "#1E1612",
    far: <rect x={-1600} y={-1200} width={5200} height={3600} fill="#1E1612" />,
    back: (
      <g>
        <rect x={-1400} y={-900} width={4800} height={3000} fill="#4E3A30" />
        {Array.from({ length: 26 }, (_, i) => <rect key={i} x={-1400 + i * 190} y={-900} width={6} height={3000} fill="#3E2E26" />)}
        <rect x={-1400} y={980} width={4800} height={30} fill="#3E2E26" />
      </g>
    ),
    mid: (
      <g>
        <rect x={rx + 18} y={ry + 24} width={rw} height={rh} fill={P.contact} opacity={0.4} />
        <rect x={rx - 24} y={ry - 24} width={rw + 48} height={rh + 48} fill="#7A5A3A" />
        <FlatMap id={`${id}-map`} cx={rx + rw / 2} cy={ry + rh / 2} scale={scale} center={center} style={style} hl={hl} clip={[rx, ry, rw, rh]} extra={extra} />
        {/* brass pins at the corners */}
        {[[rx, ry], [rx + rw, ry], [rx, ry + rh], [rx + rw, ry + rh]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={10} fill={P.brass} />)}
        {/* lamp light and room dark */}
        <rect x={-1400} y={-900} width={4800} height={3000} fill="#0E0A08" opacity={0.25 + 0.4 * dark} />
        <Bloom id={`${id}-lp`} x={rx + rw * 0.35} y={ry + rh * 0.55} r={rw * 0.8} color="#FFE2B0" o={0.3 * lamp} />
      </g>
    ),
    fg: (
      <g>
        {/* desk lamp silhouette */}
        <g transform="translate(1900,1260)">
          <rect x={-120} y={-30} width={240} height={30} rx={10} fill="#1A1412" />
          <rect x={-8} y={-300} width={16} height={280} fill="#1A1412" transform="rotate(-20)" />
          <path d="M-160,-360 L60,-420 L80,-330 Z" fill="#2A2018" />
          <Bloom id={`${id}-lb`} x={-40} y={-340} r={160} color="#FFE2B0" o={0.5 * lamp} />
        </g>
      </g>
    ),
  };
};
