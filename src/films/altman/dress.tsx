// Set dressing for the Altman film (client note: "you are building vague world, make them more
// detailed"). Every piece is flat fill + bevel highlight + soft shade, no outlines, tokens only.
// Interior pieces stand on the floor line of the wall layer (origin = floor contact, y = floorY);
// wall-hung pieces take their centre. `Dress` lays out a whole wall from a theme, skipping the
// x-ranges a shot needs for its own story props (`clear`).
import React from "react";
import { C } from "../../style/tokens";
import { clamp, mixHex, noise1, rand, shade } from "../../lib/anim";
import { Glow } from "../../components/fx/fx";

const BOOK = [C.royalRed, C.teal, C.mustard, C.navyCloth, C.apronGreen, C.plum, C.brick, C.brownCloth, C.slateBlue, C.cream];
const pick = <T,>(arr: T[], r: number) => arr[Math.floor(r * arr.length) % arr.length];

/** Soft floor contact shadow. */
const Contact: React.FC<{ rx: number; o?: number }> = ({ rx, o = 0.22 }) => <ellipse cx={0} cy={2} rx={rx} ry={rx * 0.12} fill="#000" opacity={o} />;

/** A row of books standing on y=0, w wide. Some lean, some lie flat. */
export const BookRow: React.FC<{ w: number; seed: number; h?: number }> = ({ w, seed, h = 70 }) => {
  const out: React.ReactNode[] = [];
  let x = 0;
  let i = 0;
  while (x < w - 16 && i < 40) {
    const r = rand(i, seed);
    if (r > 0.93 && x < w - 70) {
      // a small stack lying flat
      for (let k = 0; k < 3; k++) out.push(<rect key={`s${i}${k}`} x={x} y={-12 * (k + 1)} width={60 - k * 6} height={11} rx={2} fill={pick(BOOK, rand(i + k, seed + 3))} />);
      x += 66;
    } else if (r > 0.86) {
      // a gap with a little object: a jar or an ornament
      out.push(<rect key={`j${i}`} x={x + 4} y={-30} width={22} height={30} rx={6} fill={C.bottleGlass} opacity={0.8} />, <rect key={`jl${i}`} x={x + 6} y={-34} width={18} height={6} rx={2} fill={C.brassDark} />);
      x += 34;
    } else {
      const bw = 12 + rand(i, seed + 1) * 12;
      const bh = h * (0.7 + rand(i, seed + 2) * 0.3);
      const lean = rand(i, seed + 4) > 0.9 ? 10 : 0;
      const col = pick(BOOK, rand(i, seed + 5));
      out.push(
        <g key={i} transform={`translate(${x},0) rotate(${lean},${bw},0)`}>
          <rect x={0} y={-bh} width={bw} height={bh} rx={2} fill={col} />
          <rect x={0} y={-bh + 8} width={bw} height={3} fill={C.brassLight} opacity={0.6} />
          <rect x={0} y={-bh} width={3} height={bh} fill="#FFF" opacity={0.14} />
        </g>,
      );
      x += bw + 2 + (lean ? 6 : 0);
    }
    i++;
  }
  return <g>{out}</g>;
};

/** Tall bookcase standing on the floor. */
export const Bookcase: React.FC<{ x: number; y?: number; w?: number; h?: number; color?: string; seed?: number; f?: number }> = ({ x, y = 700, w = 280, h = 540, color = C.woodDark, seed = 1, f = 0 }) => {
  const rows = 4;
  const rh = (h - 40) / rows;
  return (
    <g transform={`translate(${x},${y})`}>
      <Contact rx={w * 0.62} />
      <rect x={-w / 2} y={-h} width={w} height={h} rx={6} fill={color} />
      <rect x={-w / 2 + 14} y={-h + 14} width={w - 28} height={h - 40} fill={shade(color, -0.35)} />
      {Array.from({ length: rows }, (_, r) => {
        const sy = -h + 14 + (r + 1) * rh;
        return (
          <g key={r}>
            <g transform={`translate(${-w / 2 + 20},${sy - 2})`}>
              {r === 1 ? (
                <g>
                  <BookRow w={w * 0.55} seed={seed * 7 + r} h={rh - 20} />
                  <g transform={`translate(${w * 0.68},0)`}><SmallPlant s={0.7} f={f} seed={seed + r} /></g>
                </g>
              ) : r === 2 ? (
                <g>
                  <g transform={`translate(${w * 0.2},0)`}><PhotoFrame w={70} h={86} seed={seed + 5} /></g>
                  <g transform={`translate(${w * 0.42},0)`}><BookRow w={w * 0.45} seed={seed * 7 + r} h={rh - 24} /></g>
                </g>
              ) : (
                <BookRow w={w - 40} seed={seed * 7 + r} h={rh - 16} />
              )}
            </g>
            <rect x={-w / 2 + 10} y={sy - 2} width={w - 20} height={12} fill={shade(color, 0.12)} />
            <rect x={-w / 2 + 10} y={sy + 10} width={w - 20} height={4} fill="#000" opacity={0.18} />
          </g>
        );
      })}
      <rect x={-w / 2} y={-h} width={w} height={16} rx={6} fill={shade(color, 0.15)} />
      <rect x={-w / 2} y={-30} width={w} height={30} fill={shade(color, -0.12)} />
      <rect x={-w / 2} y={-h} width={8} height={h} fill="#FFF" opacity={0.08} />
    </g>
  );
};

/** Small framed photo standing on a shelf (origin = bottom centre). */
export const PhotoFrame: React.FC<{ w?: number; h?: number; seed?: number }> = ({ w = 70, h = 86, seed = 1 }) => (
  <g>
    <rect x={-w / 2} y={-h} width={w} height={h} rx={4} fill={C.brassDark} />
    <rect x={-w / 2 + 7} y={-h + 7} width={w - 14} height={h - 14} fill={pick([C.skyDayBottom, C.sage, C.wallRose, C.cream], rand(seed, 9))} />
    <circle cx={0} cy={-h * 0.62} r={w * 0.12} fill={C.skinWarm[1] ?? C.brick} />
    <path d={`M${-w * 0.22},-7 Q0,${-h * 0.5} ${w * 0.22},-7 Z`} fill={pick([C.navyCloth, C.teal, C.royalRed], rand(seed, 3))} />
  </g>
);

/** Little potted plant for shelves and desks (origin = pot bottom). */
export const SmallPlant: React.FC<{ s?: number; f?: number; seed?: number }> = ({ s = 1, f = 0, seed = 1 }) => (
  <g transform={`scale(${s})`}>
    {[-50, -20, 10, 40, -35, 25].map((a, i) => (
      <ellipse key={i} cx={0} cy={-46} rx={9} ry={30} fill={i % 2 ? C.pineLight : C.grass} transform={`rotate(${a + 4 * noise1(f / 80 + i, seed)},0,-14)`} />
    ))}
    <path d="M-22,-30 L22,-30 L17,0 L-17,0 Z" fill={pick([C.cream, C.brick, C.teal, C.slateBlue], rand(seed, 2))} />
    <rect x={-24} y={-34} width={48} height={7} rx={3} fill="#FFF" opacity={0.18} />
  </g>
);

/** Floor plant in a pot (origin = floor). kind changes the leaf shape. */
export const FloorPlant: React.FC<{ x: number; y?: number; s?: number; f: number; seed?: number; kind?: "fiddle" | "snake" | "palm" | "monstera"; pot?: string }> = ({ x, y = 700, s = 1, f, seed = 1, kind = "fiddle", pot = C.cream }) => {
  const sway = (i: number) => 3 * noise1(f / 90 + i * 0.7, seed);
  let leaves: React.ReactNode;
  if (kind === "snake") {
    leaves = [-14, -6, 2, 10, 18, -20, 24].map((a, i) => (
      <path key={i} d={`M${-8 + i * 3},-60 Q${-14 + i * 3},${-200 - rand(i, seed) * 80} ${-2 + i * 3},${-260 - rand(i, seed) * 90} Q${10 + i * 3},${-170} ${8 + i * 3},-60 Z`} fill={i % 2 ? C.pineDark : C.pine} transform={`rotate(${a + sway(i)},0,-60)`} />
    ));
  } else if (kind === "palm") {
    leaves = (
      <g>
        <rect x={-5} y={-300} width={10} height={240} rx={5} fill={C.woodDark} />
        {Array.from({ length: 7 }, (_, i) => {
          const a = -150 + i * 50 + sway(i) * 2;
          return <path key={i} d="M0,0 Q60,-30 140,10 Q60,-10 0,0 Z" fill={i % 2 ? C.palm : C.palmDark} transform={`translate(0,-300) rotate(${a})`} />;
        })}
      </g>
    );
  } else {
    const n = kind === "monstera" ? 9 : 12;
    leaves = (
      <g>
        <path d="M0,-60 Q-6,-200 4,-330" stroke={C.woodDark} strokeWidth={8} fill="none" />
        {Array.from({ length: n }, (_, i) => {
          const t = i / n;
          const yy = -90 - t * 240;
          const side = i % 2 ? 1 : -1;
          const big = kind === "monstera" ? 1.5 : 1;
          return (
            <g key={i} transform={`translate(${side * 6},${yy}) rotate(${side * (40 + rand(i, seed) * 30) + sway(i)})`}>
              <ellipse cx={0} cy={-30 * big} rx={20 * big} ry={34 * big} fill={rand(i, seed + 2) > 0.5 ? C.pine : C.pineLight} />
              <path d={`M0,0 L0,${-60 * big}`} stroke={C.pineDark} strokeWidth={2} opacity={0.5} />
            </g>
          );
        })}
      </g>
    );
  }
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <Contact rx={60} />
      {leaves}
      <path d="M-46,-80 L46,-80 L36,0 L-36,0 Z" fill={pot} />
      <path d="M-46,-80 L-10,-80 L-14,0 L-36,0 Z" fill="#FFF" opacity={0.12} />
      <rect x={-50} y={-88} width={100} height={12} rx={4} fill={shade(pot, -0.1)} />
    </g>
  );
};

/** Framed wall art (centre origin). */
export const Art: React.FC<{ x: number; y: number; w?: number; h?: number; kind?: "abstract" | "landscape" | "circles" | "stripes" | "map"; seed?: number; frame?: string; night?: number }> = ({
  x, y, w = 200, h = 150, kind = "abstract", seed = 1, frame = C.frameDark, night = 0,
}) => {
  const iw = w - 24;
  const ih = h - 24;
  let art: React.ReactNode;
  const pal = [C.teal, C.mustard, C.royalRed, C.skyDayBottom, C.sage, C.coralBlouse, C.plum];
  if (kind === "landscape") {
    art = (
      <g>
        <rect x={-iw / 2} y={-ih / 2} width={iw} height={ih} fill={C.skyDayBottom} />
        <circle cx={iw * 0.25} cy={-ih * 0.18} r={ih * 0.12} fill={C.cream} />
        <path d={`M${-iw / 2},${ih * 0.2} L${-iw * 0.1},${-ih * 0.15} L${iw * 0.1},${ih * 0.05} L${iw * 0.3},${-ih * 0.1} L${iw / 2},${ih * 0.15} L${iw / 2},${ih / 2} L${-iw / 2},${ih / 2} Z`} fill={C.hill} />
        <path d={`M${-iw / 2},${ih * 0.32} Q0,${ih * 0.18} ${iw / 2},${ih * 0.3} L${iw / 2},${ih / 2} L${-iw / 2},${ih / 2} Z`} fill={C.grass} />
      </g>
    );
  } else if (kind === "circles") {
    art = (
      <g>
        <rect x={-iw / 2} y={-ih / 2} width={iw} height={ih} fill={C.cream} />
        {[0, 1, 2].map((i) => <circle key={i} cx={(i - 1) * iw * 0.26} cy={(rand(i, seed) - 0.5) * ih * 0.3} r={ih * (0.16 + rand(i, seed + 1) * 0.14)} fill={pick(pal, rand(i, seed + 2))} opacity={0.9} />)}
      </g>
    );
  } else if (kind === "stripes") {
    art = (
      <g>
        {Array.from({ length: 5 }, (_, i) => <rect key={i} x={-iw / 2 + (i * iw) / 5} y={-ih / 2} width={iw / 5 + 1} height={ih} fill={pick(pal, rand(i, seed))} />)}
      </g>
    );
  } else if (kind === "map") {
    art = (
      <g>
        <rect x={-iw / 2} y={-ih / 2} width={iw} height={ih} fill={C.parchment} />
        <path d={`M${-iw * 0.4},${-ih * 0.1} Q${-iw * 0.2},${-ih * 0.4} 0,${-ih * 0.2} Q${iw * 0.3},${-ih * 0.3} ${iw * 0.38},0 Q${iw * 0.2},${ih * 0.35} ${-iw * 0.1},${ih * 0.3} Q${-iw * 0.42},${ih * 0.2} ${-iw * 0.4},${-ih * 0.1} Z`} fill={C.sage} />
        <path d={`M${-iw * 0.3},${ih * 0.1} L${iw * 0.2},${-ih * 0.1}`} stroke={C.royalRed} strokeWidth={3} strokeDasharray="8 6" />
      </g>
    );
  } else {
    art = (
      <g>
        <rect x={-iw / 2} y={-ih / 2} width={iw} height={ih} fill={pick([C.cream, C.wallCream, C.parchment], rand(seed, 1))} />
        <path d={`M${-iw / 2},${ih * 0.1} Q${-iw * 0.1},${-ih * 0.5} ${iw * 0.2},${ih * 0.1} T${iw / 2},${-ih * 0.1} L${iw / 2},${ih / 2} L${-iw / 2},${ih / 2} Z`} fill={pick(pal, rand(seed, 4))} />
        <rect x={-iw * 0.3} y={-ih * 0.35} width={iw * 0.22} height={ih * 0.5} fill={pick(pal, rand(seed, 5))} opacity={0.85} />
        <circle cx={iw * 0.22} cy={-ih * 0.2} r={ih * 0.14} fill={pick(pal, rand(seed, 6))} />
      </g>
    );
  }
  return (
    <g transform={`translate(${x},${y})`}>
      <rect x={-w / 2 + 6} y={-h / 2 + 10} width={w} height={h} rx={4} fill="#000" opacity={0.16} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={4} fill={frame} />
      <rect x={-w / 2 + 6} y={-h / 2 + 6} width={w - 12} height={h - 12} fill={C.paper} />
      <g transform="scale(0.94)">{art}</g>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={4} fill={C.nightTop} opacity={0.35 * night} />
      <path d={`M${-w / 2 + 8},${h / 2 - 8} L${-w * 0.1},${-h / 2 + 8} L${w * 0.05},${-h / 2 + 8} L${-w / 2 + 30},${h / 2 - 8} Z`} fill="#FFF" opacity={0.1} />
    </g>
  );
};

/** Floating wall shelf with ornaments (origin = shelf top centre). */
export const WallShelf: React.FC<{ x: number; y: number; w?: number; seed?: number; f?: number; color?: string }> = ({ x, y, w = 260, seed = 1, f = 0, color = C.woodDark }) => (
  <g transform={`translate(${x},${y})`}>
    <g transform={`translate(${-w / 2 + 14},0)`}><BookRow w={w * 0.45} seed={seed * 11} h={64} /></g>
    <g transform={`translate(${w * 0.12},0)`}><SmallPlant s={0.62} f={f} seed={seed} /></g>
    <g transform={`translate(${w * 0.34},0)`}>
      <rect x={-14} y={-46} width={28} height={46} rx={10} fill={pick([C.teal, C.mustard, C.coralBlouse], rand(seed, 7))} />
      <rect x={-10} y={-46} width={6} height={40} rx={3} fill="#FFF" opacity={0.2} />
    </g>
    <rect x={-w / 2} y={0} width={w} height={14} rx={3} fill={color} />
    <rect x={-w / 2} y={0} width={w} height={4} fill="#FFF" opacity={0.15} />
    <rect x={-w / 2 + 8} y={14} width={w - 16} height={6} fill="#000" opacity={0.16} />
  </g>
);

/** Brass wall sconce with a warm wash (centre origin). */
export const WallLight: React.FC<{ id: string; x: number; y: number; f: number; lit?: number; s?: number }> = ({ id, x, y, f, lit = 1, s = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M-70,-120 L70,-120 L150,160 L-150,160 Z" fill={C.windowGlow} opacity={0.07 * lit} />
    <rect x={-14} y={-6} width={28} height={50} rx={6} fill={C.brassDark} />
    <path d="M-30,-40 L30,-40 L22,6 L-22,6 Z" fill={mixHex(C.cream, C.windowGlow, 0.5 * lit)} />
    <rect x={-32} y={-44} width={64} height={8} rx={3} fill={C.brass} />
    <Glow id={id} x={0} y={-18} r={110} color={C.windowGlow} opacity={(0.32 + 0.03 * noise1(f / 30, 7)) * lit} />
  </g>
);

/** Radiator under a window (origin = floor centre). */
export const Radiator: React.FC<{ x: number; y?: number; w?: number }> = ({ x, y = 700, w = 220 }) => (
  <g transform={`translate(${x},${y - 30})`}>
    <rect x={-w / 2} y={-110} width={w} height={110} rx={10} fill={C.shirtWhiteShade} />
    {Array.from({ length: Math.floor(w / 22) }, (_, i) => <rect key={i} x={-w / 2 + 8 + i * 22} y={-102} width={12} height={94} rx={6} fill={shade(C.shirtWhiteShade, -0.08)} />)}
    <rect x={-w / 2} y={-110} width={w} height={8} rx={4} fill="#FFF" opacity={0.25} />
    <rect x={-w / 2 + 10} y={0} width={8} height={30} fill={C.steelDark} />
    <rect x={w / 2 - 18} y={0} width={8} height={30} fill={C.steelDark} />
  </g>
);

/** Power socket / light switch plate. */
export const Socket: React.FC<{ x: number; y: number; sw?: boolean }> = ({ x, y, sw = false }) => (
  <g transform={`translate(${x},${y})`}>
    <rect x={-16} y={-20} width={32} height={40} rx={5} fill={C.shirtWhite} />
    {sw ? <rect x={-5} y={-12} width={10} height={16} rx={3} fill={C.shirtWhiteShade} /> : <g><rect x={-7} y={-9} width={4} height={9} fill={C.steelDark} /><rect x={3} y={-9} width={4} height={9} fill={C.steelDark} /></g>}
  </g>
);

/** Low cabinet with ornaments on top (origin = floor centre). */
export const Credenza: React.FC<{ x: number; y?: number; w?: number; color?: string; seed?: number; f?: number }> = ({ x, y = 700, w = 340, color = C.woodDark, seed = 1, f = 0 }) => (
  <g transform={`translate(${x},${y})`}>
    <Contact rx={w * 0.6} />
    <rect x={-w / 2 + 14} y={-30} width={10} height={30} fill={shade(color, -0.3)} />
    <rect x={w / 2 - 24} y={-30} width={10} height={30} fill={shade(color, -0.3)} />
    <rect x={-w / 2} y={-170} width={w} height={142} rx={6} fill={color} />
    {[0, 1, 2].map((i) => (
      <g key={i}>
        <rect x={-w / 2 + 12 + (i * (w - 24)) / 3} y={-158} width={(w - 24) / 3 - 8} height={118} rx={4} fill={shade(color, 0.06)} />
        <rect x={-w / 2 + 12 + ((i + 0.5) * (w - 24)) / 3 - 16} y={-104} width={20} height={6} rx={3} fill={C.brass} />
      </g>
    ))}
    <rect x={-w / 2 - 6} y={-178} width={w + 12} height={12} rx={4} fill={shade(color, 0.14)} />
    {/* top: lamp, books, bowl */}
    <g transform={`translate(${-w * 0.3},-178)`}>
      <rect x={-6} y={-80} width={12} height={80} fill={C.brassDark} />
      <path d="M-44,-80 L44,-80 L30,-140 L-30,-140 Z" fill={C.cream} />
      <Glow id={`cz${seed}`} x={0} y={-110} r={90} color={C.windowGlow} opacity={0.25} />
    </g>
    <g transform={`translate(${-w * 0.02},-178)`}><BookRow w={90} seed={seed + 31} h={50} /></g>
    <g transform={`translate(${w * 0.3},-178)`}><SmallPlant s={0.8} f={f} seed={seed + 2} /></g>
  </g>
);

/** Filing cabinet (origin = floor centre). */
export const Cabinet: React.FC<{ x: number; y?: number; color?: string; n?: number }> = ({ x, y = 700, color = C.steel, n = 3 }) => (
  <g transform={`translate(${x},${y})`}>
    <Contact rx={70} />
    <rect x={-60} y={-n * 90 - 10} width={120} height={n * 90 + 10} rx={6} fill={color} />
    {Array.from({ length: n }, (_, i) => (
      <g key={i}>
        <rect x={-52} y={-n * 90 + i * 90} width={104} height={80} rx={4} fill={shade(color, 0.08)} />
        <rect x={-18} y={-n * 90 + i * 90 + 14} width={36} height={8} rx={4} fill={C.steelDark} />
        <rect x={-14} y={-n * 90 + i * 90 + 30} width={28} height={14} rx={2} fill={C.paper} />
      </g>
    ))}
    <rect x={-60} y={-n * 90 - 10} width={10} height={n * 90 + 10} fill="#FFF" opacity={0.1} />
  </g>
);

/** Corkboard with notes, photos and pins (centre origin). No words: squiggle lines only. */
export const Corkboard: React.FC<{ x: number; y: number; w?: number; h?: number; seed?: number }> = ({ x, y, w = 260, h = 180, seed = 1 }) => (
  <g transform={`translate(${x},${y})`}>
    <rect x={-w / 2 + 6} y={-h / 2 + 10} width={w} height={h} rx={6} fill="#000" opacity={0.15} />
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={6} fill={C.woodLight} />
    <rect x={-w / 2 + 10} y={-h / 2 + 10} width={w - 20} height={h - 20} rx={3} fill={mixHex(C.woodLight, C.mustard, 0.3)} />
    {Array.from({ length: 6 }, (_, i) => {
      const nx = -w / 2 + 30 + rand(i, seed) * (w - 90);
      const ny = -h / 2 + 24 + rand(i, seed + 1) * (h - 80);
      const col = pick([C.paper, C.mustard, C.skyDayBottom, C.coralBlouse, C.sage], rand(i, seed + 2));
      return (
        <g key={i} transform={`translate(${nx},${ny}) rotate(${(rand(i, seed + 3) - 0.5) * 16})`}>
          <rect x={0} y={0} width={52} height={46} fill={col} />
          {[0, 1, 2].map((l) => <rect key={l} x={8} y={12 + l * 10} width={30 - l * 6} height={3} rx={1.5} fill={C.inkSoft} opacity={0.35} />)}
          <circle cx={26} cy={4} r={5} fill={pick([C.royalRed, C.teal, C.mustard], rand(i, seed + 4))} />
        </g>
      );
    })}
  </g>
);

/** Whiteboard with doodled boxes, arrows and a curve (centre origin). */
export const Doodleboard: React.FC<{ x: number; y: number; w?: number; h?: number; seed?: number }> = ({ x, y, w = 360, h = 220, seed = 1 }) => (
  <g transform={`translate(${x},${y})`}>
    <rect x={-w / 2 + 6} y={-h / 2 + 10} width={w} height={h} rx={6} fill="#000" opacity={0.15} />
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={6} fill={C.chrome} />
    <rect x={-w / 2 + 8} y={-h / 2 + 8} width={w - 16} height={h - 16} rx={3} fill={C.shirtWhite} />
    <rect x={-w * 0.4} y={-h * 0.3} width={w * 0.2} height={h * 0.18} rx={6} fill="none" stroke={C.teal} strokeWidth={4} />
    <rect x={-w * 0.05} y={-h * 0.3} width={w * 0.2} height={h * 0.18} rx={6} fill="none" stroke={C.royalRed} strokeWidth={4} />
    <path d={`M${-w * 0.2},${-h * 0.21} L${-w * 0.07},${-h * 0.21}`} stroke={C.ink} strokeWidth={3} />
    <path d={`M${-w * 0.4},${h * 0.32} Q${-w * 0.1},${h * 0.25} ${w * 0.05},${h * 0.05} T${w * 0.4},${-h * 0.25}`} stroke={C.steelBlue} strokeWidth={4} fill="none" />
    {[0, 1, 2].map((i) => <rect key={i} x={w * 0.22} y={-h * 0.32 + i * 26} width={w * (0.16 - i * 0.03)} height={5} rx={2.5} fill={C.inkSoft} opacity={0.4} />)}
    <rect x={-w / 2 + 20} y={h / 2 - 4} width={w - 40} height={10} rx={3} fill={C.chromeDark} />
    <rect x={-w * 0.2} y={h / 2 - 12} width={30} height={8} rx={4} fill={pick([C.royalRed, C.teal], rand(seed, 1))} />
  </g>
);

/** Floor lamp (origin = floor). */
export const FloorLamp: React.FC<{ id: string; x: number; y?: number; s?: number; f: number; lit?: number }> = ({ id, x, y = 700, s = 1, f, lit = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <Contact rx={50} />
    <ellipse cx={0} cy={-6} rx={40} ry={9} fill={C.steelDark} />
    <rect x={-5} y={-380} width={10} height={376} fill={C.steelDark} />
    <path d="M-60,-380 L60,-380 L44,-460 L-44,-460 Z" fill={mixHex(C.cream, C.windowGlow, 0.4 * lit)} />
    <path d="M-60,-380 L60,-380 L120,-60 L-120,-60 Z" fill={C.windowGlow} opacity={0.06 * lit} />
    <Glow id={id} x={0} y={-410} r={160} color={C.windowGlow} opacity={(0.3 + 0.02 * noise1(f / 40, 3)) * lit} />
  </g>
);

/** Side table with a lamp and a mug (origin = floor). */
export const SideTable: React.FC<{ x: number; y?: number; color?: string; seed?: number }> = ({ x, y = 700, color = C.wood, seed = 1 }) => (
  <g transform={`translate(${x},${y})`}>
    <Contact rx={70} />
    <rect x={-50} y={-150} width={10} height={150} fill={shade(color, -0.25)} />
    <rect x={40} y={-150} width={10} height={150} fill={shade(color, -0.25)} />
    <rect x={-66} y={-164} width={132} height={18} rx={5} fill={color} />
    <rect x={-56} y={-80} width={112} height={8} fill={shade(color, -0.1)} />
    <g transform="translate(-60,-80)"><BookRow w={100} seed={seed + 50} h={40} /></g>
    <g transform="translate(20,-164)">
      <rect x={-14} y={-28} width={28} height={28} rx={5} fill={pick([C.shirtWhite, C.teal, C.mustard], rand(seed, 2))} />
      <path d="M14,-22 Q26,-16 14,-8" stroke={C.shirtWhiteShade} strokeWidth={5} fill="none" />
    </g>
  </g>
);

/** Couch seen from the front, against the wall (origin = floor centre). */
export const Couch: React.FC<{ x: number; y?: number; w?: number; color?: string }> = ({ x, y = 700, w = 420, color = C.teal }) => (
  <g transform={`translate(${x},${y})`}>
    <Contact rx={w * 0.6} />
    <rect x={-w / 2 + 20} y={-24} width={14} height={24} fill={C.woodDark} />
    <rect x={w / 2 - 34} y={-24} width={14} height={24} fill={C.woodDark} />
    <rect x={-w / 2 + 20} y={-200} width={w - 40} height={120} rx={26} fill={shade(color, -0.08)} />
    <rect x={-w / 2 + 30} y={-110} width={w - 60} height={80} rx={16} fill={color} />
    <rect x={-w / 2} y={-150} width={56} height={126} rx={22} fill={shade(color, -0.04)} />
    <rect x={w / 2 - 56} y={-150} width={56} height={126} rx={22} fill={shade(color, -0.04)} />
    <rect x={-w * 0.2} y={-170} width={70} height={60} rx={14} fill={C.mustard} transform={`rotate(-8,${-w * 0.2},-140)`} />
    <rect x={-w / 2 + 30} y={-110} width={w - 60} height={10} rx={5} fill="#FFF" opacity={0.12} />
  </g>
);

/** Office desk against the wall with a glowing monitor (origin = floor centre, seen from the front). */
export const WallDesk: React.FC<{ id: string; x: number; y?: number; w?: number; f: number; seed?: number; screen?: string }> = ({ id, x, y = 700, w = 300, f, seed = 1, screen = C.screenBlue }) => (
  <g transform={`translate(${x},${y})`}>
    <Contact rx={w * 0.6} />
    <rect x={-w / 2 + 10} y={-200} width={12} height={200} fill={C.steelDark} />
    <rect x={w / 2 - 22} y={-200} width={12} height={200} fill={C.steelDark} />
    <rect x={-w / 2} y={-212} width={w} height={16} rx={4} fill={C.woodLight} />
    {/* monitor */}
    <rect x={-8} y={-250} width={16} height={40} fill={C.steelDark} />
    <rect x={-70} y={-218} width={140} height={8} rx={4} fill={C.steelDark} />
    <rect x={-100} y={-370} width={200} height={124} rx={8} fill={C.teeBlack} />
    <rect x={-92} y={-362} width={184} height={108} rx={4} fill={screen} />
    {[0, 1, 2, 3].map((l) => <rect key={l} x={-80} y={-350 + l * 22} width={60 + rand(l, seed) * 90} height={6} rx={3} fill={C.screenGlow} opacity={0.35 + 0.25 * Math.max(0, Math.sin(f / 20 + l))} />)}
    <Glow id={id} x={0} y={-310} r={160} color={C.screenGlow} opacity={0.22} />
    {/* mug, papers, keyboard */}
    <rect x={-60} y={-224} width={120} height={12} rx={3} fill={C.steel} />
    <rect x={w * 0.28} y={-244} width={26} height={32} rx={5} fill={pick([C.royalRed, C.shirtWhite, C.mustard], rand(seed, 3))} />
    <rect x={-w * 0.45} y={-220} width={60} height={8} fill={C.paper} transform={`rotate(-4,${-w * 0.42},-216)`} />
  </g>
);

/** Water cooler (origin = floor). */
export const Cooler: React.FC<{ x: number; y?: number }> = ({ x, y = 700 }) => (
  <g transform={`translate(${x},${y})`}>
    <Contact rx={50} />
    <rect x={-40} y={-200} width={80} height={200} rx={8} fill={C.shirtWhite} />
    <rect x={-28} y={-150} width={20} height={14} rx={3} fill={C.royalRed} />
    <rect x={8} y={-150} width={20} height={14} rx={3} fill={C.teal} />
    <path d="M-34,-200 L34,-200 Q40,-300 0,-310 Q-40,-300 -34,-200 Z" fill={C.skyDayBottom} opacity={0.85} />
    <rect x={-20} y={-290} width={10} height={70} rx={5} fill="#FFF" opacity={0.3} />
  </g>
);

/** Coat stand with a coat and a scarf (origin = floor). */
export const CoatStand: React.FC<{ x: number; y?: number }> = ({ x, y = 700 }) => (
  <g transform={`translate(${x},${y})`}>
    <Contact rx={50} />
    <path d="M-40,0 L0,-30 L40,0" stroke={C.woodDark} strokeWidth={10} fill="none" />
    <rect x={-5} y={-420} width={10} height={400} fill={C.woodDark} />
    <path d="M-30,-400 L30,-400" stroke={C.woodDark} strokeWidth={8} strokeLinecap="round" />
    <path d="M6,-400 Q46,-380 40,-260 L-6,-250 Z" fill={C.brownCloth} />
    <path d="M-6,-396 Q-30,-340 -24,-280 L-10,-280 Q-14,-340 4,-392 Z" fill={C.royalRed} />
  </g>
);

/** Ceiling pendant lights hanging into view (drawn in the wall layer). */
export const Pendants: React.FC<{ id: string; xs: number[]; y?: number; f: number; len?: number; color?: string; lit?: number }> = ({ id, xs, y = -90, f, len = 120, color = C.teeBlack, lit = 1 }) => (
  <g>
    {xs.map((x, i) => {
      const sw = 2 * noise1(f / 90 + i, 5);
      return (
        <g key={i} transform={`translate(${x},${y}) rotate(${sw})`}>
          <rect x={-1.5} y={0} width={3} height={len} fill={C.inkSoft} />
          <path d={`M-46,${len + 46} L46,${len + 46} L22,${len} L-22,${len} Z`} fill={color} />
          <ellipse cx={0} cy={len + 46} rx={38} ry={7} fill={C.windowGlow} opacity={0.9 * lit} />
          <path d={`M-40,${len + 46} L40,${len + 46} L120,${len + 360} L-120,${len + 360} Z`} fill={C.windowGlow} opacity={0.06 * lit} />
          <Glow id={`${id}-${i}`} x={0} y={len + 50} r={120} color={C.windowGlow} opacity={0.3 * lit} />
        </g>
      );
    })}
  </g>
);

/** Air vent / AC grille high on a wall. */
export const Vent: React.FC<{ x: number; y: number; w?: number }> = ({ x, y, w = 160 }) => (
  <g transform={`translate(${x},${y})`}>
    <rect x={-w / 2} y={-26} width={w} height={52} rx={6} fill={C.shirtWhiteShade} />
    {Array.from({ length: 5 }, (_, i) => <rect key={i} x={-w / 2 + 10} y={-18 + i * 8} width={w - 20} height={4} rx={2} fill={shade(C.shirtWhiteShade, -0.15)} />)}
  </g>
);

/** Stage truss with par cans (drawn in the wall layer above a stage). */
export const Truss: React.FC<{ id: string; x0: number; x1: number; y: number; f: number; colors?: string[] }> = ({ id, x0, x1, y, f, colors = [C.windowGlow, C.teal, C.coralBlouse] }) => (
  <g>
    <rect x={x0} y={y - 18} width={x1 - x0} height={6} fill={C.steel} />
    <rect x={x0} y={y + 12} width={x1 - x0} height={6} fill={C.steel} />
    {Array.from({ length: Math.ceil((x1 - x0) / 40) }, (_, i) => <path key={i} d={`M${x0 + i * 40},${y - 12} L${x0 + i * 40 + 20},${y + 12} L${x0 + i * 40 + 40},${y - 12}`} stroke={C.steelDark} strokeWidth={3} fill="none" />)}
    {Array.from({ length: Math.floor((x1 - x0) / 260) }, (_, i) => {
      const cx = x0 + 130 + i * 260;
      const col = colors[i % colors.length];
      const on = 0.6 + 0.4 * Math.max(0, Math.sin(f / 50 + i * 1.3));
      return (
        <g key={`p${i}`} transform={`translate(${cx},${y + 18}) rotate(${(i % 2 ? 1 : -1) * 12})`}>
          <rect x={-18} y={0} width={36} height={46} rx={6} fill={C.teeBlack} />
          <ellipse cx={0} cy={46} rx={15} ry={5} fill={col} opacity={on} />
          <path d="M-14,46 L14,46 L120,700 L-120,700 Z" fill={col} opacity={0.05 * on} />
          <Glow id={`${id}-${i}`} x={0} y={48} r={60} color={col} opacity={0.4 * on} />
        </g>
      );
    })}
  </g>
);

type Theme = "home" | "office" | "startup" | "corporate" | "lab" | "court" | "studio" | "hall";

/** Lays out a whole wall from a theme, keeping `clear` x-ranges empty (for story props, doors,
 *  windows). Draw it inside the wall layer, after the RoomBack (or as its children). */
export const Dress: React.FC<{ theme: Theme; f: number; id: string; x0: number; x1: number; clear?: [number, number][]; seed?: number; floorY?: number; night?: number; hung?: boolean; standing?: boolean; wood?: string; clearLow?: [number, number][] }> = ({
  theme, f, id, x0, x1, clear = [], seed = 1, floorY = 700, night = 0, hung: hung0 = true, standing: standing0 = true, wood, clearLow = [],
}) => {
  const free = (a: number, b: number) => clear.every(([c, d]) => b < c || a > d);
  const freeLow = (a: number, b: number) => clearLow.every(([c, d]) => b < c || a > d);
  const items: React.ReactNode[] = [];
  const W = wood ?? (theme === "court" || theme === "corporate" ? C.woodDeep : theme === "lab" || theme === "office" ? C.steel : C.woodDark);
  const kinds: Record<Theme, string[]> = {
    home: ["bookcase", "art+couch", "plant", "art+side", "lamp", "shelf"],
    office: ["cork+cabinet", "plant", "board", "art+cooler", "shelf+desk", "lamp"],
    startup: ["board", "plant", "cork+desk", "art+couch", "shelf", "bookcase"],
    corporate: ["art+credenza", "plant", "sconce", "bookcase", "art+credenza", "plant"],
    lab: ["cabinet", "board", "shelf+desk", "plant", "cork+cabinet", "vent"],
    court: ["bookcase", "sconce", "bookcase", "art+credenza", "sconce", "plant"],
    studio: ["plant", "art", "shelf", "lamp", "art", "plant"],
    hall: ["art", "sconce", "plant", "art", "sconce", "bench"],
  };
  const list = kinds[theme];
  let x = x0 + 80;
  let i = 0;
  while (x < x1 - 120 && i < 60) {
    const k = list[(i + seed) % list.length];
    const wid = k === "plant" || k === "sconce" || k === "lamp" || k === "vent" ? 200 : k === "bookcase" || k === "cabinet" ? 340 : 440;
    const cx = x + wid / 2;
    if (free(x, x + wid)) {
      const s = seed * 31 + i;
      const hung = hung0;
      const standing = standing0 && freeLow(x, x + wid);
      const top = floorY - 470;
      if (k === "bookcase" && standing) items.push(<Bookcase key={i} x={cx} y={floorY} seed={s} f={f} color={W} h={Math.min(560, floorY + 40)} />);
      else if (k === "cabinet" && standing) items.push(<Cabinet key={i} x={cx} y={floorY} color={C.steel} n={4} />);
      else if (k === "plant" && standing) items.push(<FloorPlant key={i} x={cx} y={floorY} f={f} seed={s} kind={pick(["fiddle", "snake", "monstera", "palm"] as const, rand(s, 3))} pot={pick([C.cream, C.teal, C.brick, C.slateBlue], rand(s, 4))} />);
      else if (k === "lamp" && standing) items.push(<FloorLamp key={i} id={`${id}-fl${i}`} x={cx} y={floorY} f={f} lit={0.6 + 0.4 * night} />);
      else if (k === "sconce" && hung) items.push(<WallLight key={i} id={`${id}-sc${i}`} x={cx} y={top + 140} f={f} lit={0.5 + 0.5 * night} />);
      else if (k === "vent" && hung) items.push(<Vent key={i} x={cx} y={top} />);
      else if (k === "shelf" && hung) items.push(<WallShelf key={i} x={cx} y={top + 150} w={300} seed={s} f={f} color={W} />);
      else if (k === "board" && hung) items.push(<Doodleboard key={i} x={cx} y={top + 150} seed={s} />);
      else if (k === "art" && hung) items.push(<Art key={i} x={cx} y={top + 140} w={230} h={170} kind={pick(["abstract", "landscape", "circles", "stripes", "map"] as const, rand(s, 5))} seed={s} night={night} />);
      else if (k === "bench" && standing) items.push(<g key={i} transform={`translate(${cx},${floorY})`}><Contact rx={170} /><rect x={-150} y={-90} width={300} height={22} rx={8} fill={W} /><rect x={-130} y={-70} width={16} height={70} fill={shade(W, -0.3)} /><rect x={114} y={-70} width={16} height={70} fill={shade(W, -0.3)} /></g>);
      else if (k.includes("+")) {
        const [a, b] = k.split("+");
        const hungEl =
          a === "art" ? <Art x={cx} y={top + 110} w={260} h={180} kind={pick(["abstract", "landscape", "circles", "stripes"] as const, rand(s, 6))} seed={s} night={night} />
          : a === "cork" ? <Corkboard x={cx} y={top + 110} seed={s} />
          : a === "shelf" ? <WallShelf x={cx} y={top + 90} w={320} seed={s} f={f} color={W} /> : null;
        const standEl =
          b === "couch" ? <Couch x={cx} y={floorY} w={400} color={pick([C.teal, C.plum, C.sage, C.mustard], rand(s, 7))} />
          : b === "side" ? <SideTable x={cx} y={floorY} seed={s} />
          : b === "credenza" ? <Credenza x={cx} y={floorY} w={340} color={W} seed={s} f={f} />
          : b === "cabinet" ? <Cabinet x={cx} y={floorY} n={3} />
          : b === "cooler" ? <Cooler x={cx} y={floorY} />
          : b === "desk" ? <WallDesk id={`${id}-wd${i}`} x={cx} y={floorY} f={f} seed={s} /> : null;
        items.push(<g key={i}>{hung && hungEl}{standing && standEl}</g>);
      }
      // sockets along the skirting
      if (standing && rand(s, 8) > 0.5) items.push(<Socket key={`so${i}`} x={x + 30} y={floorY - 60} />);
    }
    x += wid + 30;
    i++;
  }
  return <g>{items}</g>;
};

// ───────────────────────────────────────── exteriors

/** Street furniture along a pavement: lamps, trees in grates, benches, hydrants, bins, bollards,
 *  bike racks, a post box. Origin y = the pavement line where things stand. */
export const StreetDress: React.FC<{ id: string; f: number; x0: number; x1: number; y: number; clear?: [number, number][]; seed?: number; night?: number; s?: number; lamps?: boolean; kinds?: string[] }> = ({
  id, f, x0, x1, y, clear = [], seed = 1, night = 0, s = 0.85, lamps = true, kinds,
}) => {
  const free = (a: number, b: number) => clear.every(([c, d]) => b < c || a > d);
  const out: React.ReactNode[] = [];
  const list = kinds ?? ["lamp", "tree", "bench", "hydrant", "tree", "bin", "bike", "lamp", "tree", "post", "bollards"];
  let x = x0 + 60;
  let i = 0;
  while (x < x1 && i < 80) {
    const k = list[(i + seed) % list.length];
    const w = k === "bench" || k === "bike" ? 240 : k === "tree" ? 220 : 140;
    if (free(x - 20, x + w + 20)) {
      const cx = x + w / 2;
      const r = rand(i, seed);
      if (k === "lamp" && lamps) out.push(
        <g key={i} transform={`translate(${cx},${y}) scale(${s})`}>
          <ellipse cx={0} cy={4} rx={40} ry={6} fill="#000" opacity={0.2} />
          <rect x={-14} y={-30} width={28} height={30} rx={4} fill={C.ink} />
          <rect x={-6} y={-470} width={12} height={440} fill={C.ink} />
          <path d="M0,-460 Q0,-500 50,-500 L70,-500" stroke={C.ink} strokeWidth={10} fill="none" />
          <path d="M44,-504 L96,-504 L86,-480 L54,-480 Z" fill={C.ink} />
          <ellipse cx={70} cy={-478} rx={18} ry={5} fill={C.windowGlow} opacity={0.3 + 0.7 * night} />
          {night > 0.05 && <path d="M54,-478 L86,-478 L170,0 L-30,0 Z" fill={C.windowGlow} opacity={0.08 * night} />}
          {night > 0.05 && <Glow id={`${id}-l${i}`} x={70} y={-474} r={110} color={C.windowGlow} opacity={0.5 * night} />}
        </g>,
      );
      else if (k === "tree") out.push(
        <g key={i} transform={`translate(${cx},${y}) scale(${s})`}>
          <rect x={-60} y={-8} width={120} height={14} rx={4} fill={C.stoneDark} />
          <rect x={-10} y={-200} width={20} height={200} fill={C.woodDark} />
          {[[-60, -250, 80], [50, -260, 84], [0, -320, 96], [-30, -200, 64], [40, -200, 60]].map(([dx, dy, rr], j) => (
            <circle key={j} cx={dx + 4 * noise1(f / 80 + j, seed + i)} cy={dy} r={rr} fill={j % 2 ? mixHex(C.pine, C.nightTop, 0.5 * night) : mixHex(C.pineLight, C.nightTop, 0.5 * night)} />
          ))}
          <circle cx={-20} cy={-340} r={34} fill="#FFF" opacity={0.08} />
        </g>,
      );
      else if (k === "bench") out.push(
        <g key={i} transform={`translate(${cx},${y}) scale(${s})`}>
          <ellipse cx={0} cy={4} rx={120} ry={10} fill="#000" opacity={0.18} />
          <rect x={-110} y={-100} width={220} height={14} rx={5} fill={C.wood} />
          <rect x={-110} y={-78} width={220} height={14} rx={5} fill={C.wood} />
          <rect x={-110} y={-56} width={220} height={16} rx={5} fill={C.woodLight} />
          <rect x={-100} y={-44} width={12} height={44} fill={C.ink} />
          <rect x={88} y={-44} width={12} height={44} fill={C.ink} />
        </g>,
      );
      else if (k === "hydrant") out.push(
        <g key={i} transform={`translate(${cx},${y}) scale(${s})`}>
          <ellipse cx={0} cy={3} rx={30} ry={5} fill="#000" opacity={0.2} />
          <rect x={-18} y={-80} width={36} height={80} rx={8} fill={C.royalRed} />
          <path d="M-22,-80 Q0,-110 22,-80 Z" fill={C.royalRed} />
          <rect x={-28} y={-60} width={56} height={14} rx={6} fill={shade(C.royalRed, -0.2)} />
          <rect x={-14} y={-80} width={6} height={74} fill="#FFF" opacity={0.18} />
        </g>,
      );
      else if (k === "bin") out.push(
        <g key={i} transform={`translate(${cx},${y}) scale(${s})`}>
          <ellipse cx={0} cy={3} rx={36} ry={5} fill="#000" opacity={0.2} />
          <path d="M-30,-110 L30,-110 L24,0 L-24,0 Z" fill={C.tealDark} />
          <rect x={-34} y={-118} width={68} height={12} rx={4} fill={C.ink} />
          {[0, 1, 2].map((j) => <rect key={j} x={-22 + j * 16} y={-96} width={6} height={80} rx={3} fill="#000" opacity={0.15} />)}
        </g>,
      );
      else if (k === "bike") out.push(
        <g key={i} transform={`translate(${cx},${y}) scale(${s})`}>
          {[-60, 60].map((bx, j) => <circle key={j} cx={bx} cy={-46} r={42} fill="none" stroke={C.ink} strokeWidth={6} />)}
          <path d="M-60,-46 L-10,-46 L20,-100 L-30,-100 Z M-10,-46 L60,-46 L20,-100 M20,-100 L26,-120 M-30,-100 L-36,-118 L-14,-118" stroke={pick([C.teal, C.royalRed, C.mustard], r)} strokeWidth={7} fill="none" strokeLinejoin="round" />
          <path d="M-110,0 Q-110,-90 -60,-90 L60,-90 Q110,-90 110,0" stroke={C.steel} strokeWidth={6} fill="none" opacity={0.7} />
        </g>,
      );
      else if (k === "post") out.push(
        <g key={i} transform={`translate(${cx},${y}) scale(${s})`}>
          <ellipse cx={0} cy={3} rx={34} ry={5} fill="#000" opacity={0.2} />
          <rect x={-28} y={-150} width={56} height={150} rx={10} fill={C.navyCloth} />
          <path d="M-28,-150 Q0,-186 28,-150 Z" fill={C.navyCloth} />
          <rect x={-18} y={-120} width={36} height={8} rx={4} fill={C.ink} />
        </g>,
      );
      else if (k === "bollards") out.push(
        <g key={i} transform={`translate(${cx},${y}) scale(${s})`}>
          {[-40, 0, 40].map((bx, j) => <g key={j}><rect x={bx - 8} y={-60} width={16} height={60} rx={8} fill={C.steelDark} /><rect x={bx - 8} y={-50} width={16} height={6} fill={C.mustard} /></g>)}
        </g>,
      );
    }
    x += w + 40 + rand(i, seed + 9) * 120;
    i++;
  }
  return <g>{out}</g>;
};

/** Pavement and kerb band with joints and drains (draw under the action). */
export const Pavement: React.FC<{ x0: number; x1: number; y: number; h?: number; color?: string; kerb?: string; night?: number }> = ({ x0, x1, y, h = 60, color = C.stone, kerb = C.stoneDark, night = 0 }) => {
  const c = mixHex(color, C.nightTop, 0.45 * night);
  return (
    <g>
      <rect x={x0} y={y - h} width={x1 - x0} height={h} fill={c} />
      {Array.from({ length: Math.ceil((x1 - x0) / 120) }, (_, i) => <rect key={i} x={x0 + i * 120} y={y - h} width={3} height={h} fill="#000" opacity={0.08} />)}
      <rect x={x0} y={y - h} width={x1 - x0} height={4} fill="#FFF" opacity={0.12} />
      <rect x={x0} y={y} width={x1 - x0} height={16} fill={mixHex(kerb, C.nightTop, 0.45 * night)} />
      {Array.from({ length: Math.ceil((x1 - x0) / 700) }, (_, i) => <rect key={`d${i}`} x={x0 + 300 + i * 700} y={y + 2} width={60} height={12} rx={2} fill={C.ink} opacity={0.4} />)}
    </g>
  );
};

/** Far city silhouettes with antennas, water towers, cranes and blinking aircraft lights. */
export const CityFar: React.FC<{ id: string; f: number; y: number; x0: number; x1: number; seed?: number; color?: string; night?: number; cranes?: boolean; hs?: number }> = ({ id, f, y, x0, x1, seed = 1, color = C.steelBlue, night = 0, cranes = true, hs = 1 }) => {
  const out: React.ReactNode[] = [];
  let x = x0;
  let i = 0;
  while (x < x1 && i < 120) {
    const w = 90 + rand(i, seed) * 150;
    const h = (160 + rand(i, seed + 1) * 380) * hs;
    const c = mixHex(color, C.nightTop, 0.15 + rand(i, seed + 2) * 0.2 + 0.3 * night);
    out.push(<rect key={i} x={x} y={y - h} width={w} height={h} fill={c} />);
    const r = rand(i, seed + 3);
    if (r > 0.75) {
      out.push(<rect key={`a${i}`} x={x + w / 2 - 3} y={y - h - 90} width={6} height={90} fill={c} />);
      const blink = Math.sin(f / 18 + i) > 0.6 ? 1 : 0.25;
      out.push(<circle key={`b${i}`} cx={x + w / 2} cy={y - h - 92} r={5} fill={C.tickerRed} opacity={blink} />);
    } else if (r > 0.6) {
      out.push(<path key={`t${i}`} d={`M${x + w * 0.3},${y - h} L${x + w * 0.3},${y - h - 40} M${x + w * 0.6},${y - h} L${x + w * 0.6},${y - h - 40}`} stroke={c} strokeWidth={5} />, <rect key={`tt${i}`} x={x + w * 0.22} y={y - h - 90} width={w * 0.46} height={52} rx={10} fill={c} />);
    } else if (r > 0.5) {
      out.push(<path key={`s${i}`} d={`M${x},${y - h} L${x + w / 2},${y - h - 70} L${x + w},${y - h} Z`} fill={c} />);
    }
    if (night > 0.2) {
      for (let k = 0; k < 6; k++) {
        if (rand(i * 10 + k, seed + 5) > 0.55) out.push(<rect key={`w${i}-${k}`} x={x + 10 + rand(i * 10 + k, seed + 6) * (w - 24)} y={y - h + 20 + rand(i * 10 + k, seed + 7) * (h - 40)} width={8} height={10} fill={C.windowWarm} opacity={0.5 * night} />);
      }
    }
    x += w + 6;
    i++;
  }
  // two construction cranes
  for (let k = 0; k < (cranes ? 2 : 0); k++) {
    const cx = x0 + (x1 - x0) * (0.3 + k * 0.4);
    const c = mixHex(color, C.nightTop, 0.3 + 0.3 * night);
    out.push(
      <g key={`cr${k}`} transform={`translate(${cx},${y})`}>
        <rect x={-6} y={-640} width={12} height={640} fill={c} />
        <rect x={-180} y={-650} width={420} height={10} fill={c} />
        <path d={`M0,-700 L-180,-646 M0,-700 L240,-646`} stroke={c} strokeWidth={3} />
        <rect x={150 + 30 * Math.sin(f / 200 + k)} y={-640} width={2} height={160} fill={c} />
        <circle cx={0} cy={-704} r={5} fill={C.tickerRed} opacity={Math.sin(f / 22 + k * 2) > 0.5 ? 1 : 0.2} />
      </g>,
    );
  }
  return <g>{out}</g>;
};

/** Countryside for a far layer: field stripes, hedges, tree clumps, farmhouses, power poles and
 *  turning wind turbines. y = horizon line. */
export const Countryside: React.FC<{ f: number; y: number; x0: number; x1: number; seed?: number; dusk?: number; night?: number; turbines?: boolean }> = ({ f, y, x0, x1, seed = 1, dusk = 0, night = 0, turbines = true }) => {
  const tint = (c: string) => mixHex(mixHex(c, C.duskBottom, 0.35 * dusk), C.nightTop, 0.6 * night);
  const out: React.ReactNode[] = [];
  // field stripes
  for (let i = 0; i < Math.ceil((x1 - x0) / 420); i++) {
    const fx = x0 + i * 420;
    out.push(<path key={`f${i}`} d={`M${fx},${y} L${fx + 420},${y} L${fx + 440},${y + 60} L${fx - 20},${y + 60} Z`} fill={tint(pick([C.grassLight, C.sage, C.mustard, C.grass], rand(i, seed)))} opacity={0.7} />);
  }
  // hedges and tree clumps: three overlapping crowns, a dark underside and a short trunk
  for (let i = 0; i < Math.ceil((x1 - x0) / 160); i++) {
    const tx = x0 + i * 160 + rand(i, seed + 1) * 80;
    const r = 14 + rand(i, seed + 2) * 18;
    const dark = tint(rand(i, seed + 3) > 0.5 ? C.pineDark : C.pine);
    const light = tint(rand(i, seed + 3) > 0.5 ? C.pine : C.pineLight);
    out.push(
      <g key={`t${i}`} transform={`translate(${tx},${y})`}>
        <rect x={-3} y={-r * 0.9} width={6} height={r * 0.9} fill={tint(C.woodDark)} />
        <circle cx={-r * 0.6} cy={-r * 1.1} r={r * 0.75} fill={dark} />
        <circle cx={r * 0.6} cy={-r * 1.05} r={r * 0.8} fill={dark} />
        <circle cx={0} cy={-r * 1.6} r={r} fill={light} />
        <circle cx={-r * 0.3} cy={-r * 1.9} r={r * 0.4} fill="#FFF" opacity={0.08} />
      </g>,
    );
  }
  // farmhouses and barns
  for (let i = 0; i < Math.ceil((x1 - x0) / 1300); i++) {
    const hx = x0 + 400 + i * 1300 + rand(i, seed + 4) * 300;
    const barn = rand(i, seed + 5) > 0.5;
    out.push(
      <g key={`h${i}`} transform={`translate(${hx},${y + 6})`}>
        <rect x={-40} y={-50} width={80} height={50} fill={tint(barn ? C.brick : C.timberWhite)} />
        <path d="M-50,-50 L0,-86 L50,-50 Z" fill={tint(barn ? C.roofRedDark : C.roofSlate)} />
        <rect x={-10} y={-26} width={20} height={26} fill={tint(C.woodDark)} />
        {!barn && [-28, 16].map((wx) => <rect key={wx} x={wx} y={-40} width={12} height={12} fill={dusk > 0.3 || night > 0.3 ? C.windowWarm : tint(C.skyDayBottom)} />)}
        <rect x={-50} y={-50} width={100} height={4} fill="#000" opacity={0.15} />
        {barn && <g><rect x={50} y={-90} width={30} height={90} rx={14} fill={tint(C.steel)} /><path d="M50,-90 Q65,-110 80,-90 Z" fill={tint(C.steelDark)} /></g>}
      </g>,
    );
  }
  // power poles with sagging wires
  const poles = Array.from({ length: Math.ceil((x1 - x0) / 500) }, (_, i) => x0 + 120 + i * 500);
  poles.forEach((px, i) => {
    out.push(<g key={`p${i}`}><rect x={px - 3} y={y - 150} width={6} height={150} fill={tint(C.woodDark)} /><rect x={px - 26} y={y - 142} width={52} height={5} fill={tint(C.woodDark)} /></g>);
    if (i < poles.length - 1) out.push(<path key={`w${i}`} d={`M${px - 22},${y - 140} Q${px + 250},${y - 100} ${px + 478},${y - 140} M${px + 22},${y - 140} Q${px + 250},${y - 96} ${px + 522},${y - 140}`} stroke={tint(C.inkSoft)} strokeWidth={2} fill="none" opacity={0.6} />);
  });
  // wind turbines
  if (turbines)
    for (let i = 0; i < 3; i++) {
      const wx = x0 + (x1 - x0) * (0.18 + i * 0.3) + rand(i, seed + 7) * 200;
      const rot = f * 0.6 + i * 40;
      out.push(
        <g key={`wt${i}`} transform={`translate(${wx},${y - 10}) scale(0.5)`} opacity={0.75}>
          <path d="M-6,0 L-3,-260 L3,-260 L6,0 Z" fill={tint(C.shirtWhiteShade)} />
          <g transform={`translate(0,-262) rotate(${rot})`}>
            {[0, 120, 240].map((a) => <path key={a} d="M-4,0 L-8,-120 Q0,-130 8,-120 L4,0 Z" fill={tint(C.shirtWhiteShade)} transform={`rotate(${a})`} />)}
            <circle r={7} fill={tint(C.shirtWhiteShade)} />
          </g>
        </g>,
      );
    }
  return <g>{out}</g>;
};

/** Ground detail for an exterior action plane: grass tufts, flowers, rocks and pebbles. */
export const GroundDetail: React.FC<{ f: number; x0: number; x1: number; y0: number; y1: number; seed?: number; n?: number; clear?: [number, number][]; night?: number; flowers?: boolean }> = ({
  f, x0, x1, y0, y1, seed = 1, n = 80, clear = [], night = 0, flowers = true,
}) => {
  const free = (x: number) => clear.every(([a, b]) => x < a || x > b);
  const out: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const x = x0 + rand(i, seed) * (x1 - x0);
    if (!free(x)) continue;
    const y = y0 + rand(i, seed + 1) * (y1 - y0);
    const s = 0.6 + ((y - y0) / Math.max(1, y1 - y0)) * 0.8;
    const r = rand(i, seed + 2);
    const g = mixHex(C.grassDark, C.nightTop, 0.5 * night);
    if (r < 0.55) {
      const sw = 3 * noise1(f / 60 + i * 0.3, seed);
      out.push(<g key={i} transform={`translate(${x},${y}) scale(${s})`}>{[-12, -4, 4, 12].map((a, j) => <path key={j} d={`M${a * 0.6},0 Q${a + sw},-18 ${a * 1.6 + sw},-30 Q${a * 0.9},-14 ${a * 0.6 + 4},0 Z`} fill={j % 2 ? g : mixHex(C.grass, C.nightTop, 0.5 * night)} />)}</g>);
    } else if (r < 0.75 && flowers) {
      const col = pick([C.mustard, C.coralBlouse, C.shirtWhite, C.plum], rand(i, seed + 3));
      out.push(<g key={i} transform={`translate(${x},${y}) scale(${s})`}><path d="M0,0 L0,-26" stroke={g} strokeWidth={3} />{[0, 72, 144, 216, 288].map((a) => <circle key={a} cx={Math.cos((a * Math.PI) / 180) * 6} cy={-28 + Math.sin((a * Math.PI) / 180) * 6} r={5} fill={mixHex(col, C.nightTop, 0.5 * night)} />)}<circle cx={0} cy={-28} r={4} fill={C.mustard} /></g>);
    } else {
      out.push(<g key={i} transform={`translate(${x},${y}) scale(${s})`}><ellipse cx={0} cy={0} rx={22} ry={12} fill={mixHex(C.stoneDark, C.nightTop, 0.4 * night)} /><ellipse cx={-6} cy={-4} rx={10} ry={5} fill="#FFF" opacity={0.12} /></g>);
    }
  }
  return <g>{out}</g>;
};

/** A flock of birds crossing the sky. */
export const Flock: React.FC<{ f: number; x0: number; x1: number; y: number; n?: number; seed?: number; speed?: number; color?: string }> = ({ f, x0, x1, y, n = 5, seed = 1, speed = 1.2, color = C.inkSoft }) => (
  <g>
    {Array.from({ length: n }, (_, i) => {
      const span = x1 - x0;
      const x = x0 + ((f * speed + rand(i, seed) * span) % span);
      const yy = y + rand(i, seed + 1) * 80 + 8 * Math.sin(f / 30 + i);
      const flap = Math.sin(f / 5 + i * 2) * 8;
      return <path key={i} d={`M${x - 14},${yy} Q${x - 7},${yy - flap} ${x},${yy} Q${x + 7},${yy - flap} ${x + 14},${yy}`} stroke={color} strokeWidth={3} fill="none" strokeLinecap="round" />;
    })}
  </g>
);

/** A small plane with a contrail, crossing a day sky. */
export const Plane: React.FC<{ f: number; x0: number; x1: number; y: number; speed?: number }> = ({ f, x0, x1, y, speed = 2 }) => {
  const x = x0 + ((f * speed) % (x1 - x0));
  return (
    <g>
      <path d={`M${x - 600},${y + 6} L${x - 20},${y}`} stroke={C.shirtWhite} strokeWidth={6} opacity={0.5} strokeLinecap="round" />
      <path d={`M${x - 24},${y} L${x + 20},${y - 2} L${x + 26},${y + 2} L${x - 20},${y + 6} Z M${x - 6},${y + 2} L${x - 16},${y + 16} L${x - 2},${y + 2} M${x - 20},${y + 2} L${x - 26},${y - 8} L${x - 16},${y + 2}`} fill={C.shirtWhiteShade} />
    </g>
  );
};

/** Foreground framing foliage for a depth >= 1.3 layer: large dark leaves at a frame edge. */
export const ForeLeaves: React.FC<{ x: number; y: number; s?: number; f: number; seed?: number; flip?: boolean; color?: string }> = ({ x, y, s = 1, f, seed = 1, flip = false, color = C.pineDark }) => (
  <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`} opacity={0.95}>
    {Array.from({ length: 7 }, (_, i) => (
      <ellipse key={i} cx={0} cy={-120} rx={42} ry={130} fill={i % 2 ? color : shade(color, -0.15)} transform={`rotate(${-60 + i * 18 + 3 * noise1(f / 70 + i, seed)},0,0)`} />
    ))}
    <ellipse cx={0} cy={-120} rx={8} ry={120} fill="#FFF" opacity={0.05} transform="rotate(-10)" />
  </g>
);

/** Foreground desk corner with a mug and papers (depth >= 1.3 layer; origin = desk front corner). */
export const ForeDesk: React.FC<{ x: number; y: number; s?: number; flip?: boolean; color?: string }> = ({ x, y, s = 1, flip = false, color = C.woodDark }) => (
  <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`}>
    <path d="M0,0 L520,0 L560,-60 L40,-60 Z" fill={shade(color, 0.08)} />
    <rect x={0} y={0} width={520} height={300} fill={color} />
    <rect x={0} y={0} width={520} height={10} fill="#FFF" opacity={0.12} />
    <rect x={120} y={-110} width={66} height={80} rx={10} fill={C.shirtWhite} />
    <path d="M186,-96 Q216,-80 186,-56" stroke={C.shirtWhiteShade} strokeWidth={10} fill="none" />
    <rect x={260} y={-70} width={180} height={14} rx={3} fill={C.paper} transform="rotate(-5,350,-63)" />
  </g>
);

/** Ceiling band with recessed lights for tall interiors (wall layer, above the cornice). */
export const CeilingLights: React.FC<{ id: string; x0: number; x1: number; y?: number; f: number; step?: number; lit?: number }> = ({ id, x0, x1, y = -150, f, step = 360, lit = 1 }) => (
  <g>
    {Array.from({ length: Math.ceil((x1 - x0) / step) }, (_, i) => (
      <g key={i}>
        <rect x={x0 + 120 + i * step} y={y} width={120} height={14} rx={7} fill={C.windowGlow} opacity={0.85 * lit} />
        <Glow id={`${id}-${i}`} x={x0 + 180 + i * step} y={y + 8} r={110} color={C.windowGlow} opacity={(0.18 + 0.02 * noise1(f / 50 + i, 2)) * lit} />
      </g>
    ))}
  </g>
);

export const clampN = clamp;

/** Low lab counter with flasks, a microscope and a test-tube rack (origin = floor centre); fits
 *  under a board: about 190 px tall. */
export const LabBench: React.FC<{ id: string; x: number; y?: number; w?: number; f: number; seed?: number; color?: string }> = ({ id, x, y = 700, w = 460, f, seed = 1, color = C.steel }) => {
  const liquid = [C.teal, C.chartUp, C.coralBlouse, C.mustard, C.skyDayBottom];
  return (
    <g transform={`translate(${x},${y})`}>
      <Contact rx={w * 0.58} />
      <rect x={-w / 2} y={-110} width={w} height={110} rx={4} fill={shade(color, -0.12)} />
      {[0, 1, 2].map((i) => <rect key={i} x={-w / 2 + 12 + (i * (w - 24)) / 3} y={-96} width={(w - 24) / 3 - 10} height={84} rx={4} fill={shade(color, -0.04)} />)}
      {[0, 1, 2].map((i) => <rect key={`h${i}`} x={-w / 2 + 12 + ((i + 0.5) * (w - 24)) / 3 - 20} y={-86} width={30} height={6} rx={3} fill={C.chromeDark} />)}
      <rect x={-w / 2 - 8} y={-122} width={w + 16} height={14} rx={3} fill={C.slateDark} />
      {/* flasks */}
      {[0, 1, 2].map((i) => {
        const fx = -w * 0.4 + i * 54;
        const col = pick(liquid, rand(i, seed));
        const lv = 0.5 + 0.08 * Math.sin(f / 30 + i);
        return (
          <g key={`f${i}`} transform={`translate(${fx},-122)`}>
            <path d="M-8,-70 L8,-70 L8,-46 L26,0 L-26,0 L-8,-46 Z" fill={C.bottleGlass} opacity={0.55} />
            <path d={`M${-26 + 18 * (1 - lv)},${-46 * lv} L${26 - 18 * (1 - lv)},${-46 * lv} L26,0 L-26,0 Z`} fill={col} opacity={0.85} />
            <rect x={-10} y={-76} width={20} height={8} rx={3} fill={C.chromeDark} />
          </g>
        );
      })}
      {/* microscope */}
      <g transform={`translate(${w * 0.12},-122)`}>
        <rect x={-30} y={-10} width={60} height={10} rx={3} fill={C.teeBlack} />
        <path d="M14,-10 Q22,-60 -2,-86" stroke={C.teeBlack} strokeWidth={10} fill="none" strokeLinecap="round" />
        <rect x={-18} y={-118} width={16} height={50} rx={5} fill={C.chrome} transform="rotate(-24,-10,-92)" />
        <rect x={-26} y={-44} width={40} height={6} rx={2} fill={C.chromeDark} />
      </g>
      {/* test tube rack */}
      <g transform={`translate(${w * 0.34},-122)`}>
        <rect x={-46} y={-30} width={92} height={8} rx={2} fill={C.woodLight} />
        <rect x={-46} y={-6} width={92} height={6} rx={2} fill={C.woodLight} />
        {[0, 1, 2, 3, 4].map((i) => (
          <g key={i}>
            <rect x={-38 + i * 18} y={-56} width={10} height={54} rx={5} fill={C.bottleGlass} opacity={0.5} />
            <rect x={-38 + i * 18} y={-26} width={10} height={24} rx={5} fill={pick(liquid, rand(i, seed + 3))} />
          </g>
        ))}
      </g>
      <Glow id={id} x={-w * 0.3} y={-150} r={90} color={C.screenGlow} opacity={0.12} />
    </g>
  );
};
