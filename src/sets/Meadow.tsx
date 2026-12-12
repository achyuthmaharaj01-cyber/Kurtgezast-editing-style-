// Sunny mountain meadow with a village on the hill (day exterior). x range ~ -1200..3200.
import React from "react";
import { C, W } from "../style/tokens";
import { noise1, rand, shade } from "../lib/anim";
import { Glow, Motes } from "../components/fx/fx";

export const DaySky: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <defs>
      <linearGradient id="md-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={C.skyDayTop} />
        <stop offset="1" stopColor={C.skyDayBottom} />
      </linearGradient>
    </defs>
    <rect x={-2400} y={-1600} width={W + 4800} height={3200} fill="url(#md-sky)" />
    <Glow id="md-sun" x={1500} y={120} r={520} color="#FFF3D2" opacity={0.65} f={f} flicker={0} />
    <circle cx={1500} cy={120} r={62} fill="#FFF8E4" />
    {[[-300, 140, 1], [520, 60, 0.8], [1150, 230, 1.2], [2000, 110, 0.9], [2700, 200, 1]].map(([x, y, s], i) => (
      <g key={i} transform={`translate(${x + f * (0.25 + i * 0.04)},${y}) scale(${s})`}>
        <ellipse cx={0} cy={0} rx={150} ry={26} fill={C.cloudShade} />
        <ellipse cx={-30} cy={-24} rx={90} ry={38} fill={C.cloud} />
        <ellipse cx={50} cy={-14} rx={70} ry={30} fill={C.cloud} />
        <rect x={-150} y={0} width={300} height={26} fill={C.cloudShade} opacity={0.6} />
      </g>
    ))}
  </g>
);

const Mtn: React.FC<{ x: number; y: number; w: number; h: number; col: string; snow?: boolean }> = ({ x, y, w, h, col, snow }) => (
  <g transform={`translate(${x},${y})`}>
    <path d={`M${-w / 2},0 L0,${-h} L${w / 2},0 Z`} fill={col} />
    <path d={`M0,${-h} L${w / 2},0 L${w * 0.1},0 Z`} fill={shade(col, -0.07)} />
    {snow && <path d={`M${-w * 0.16},${-h * 0.68} L0,${-h} L${w * 0.16},${-h * 0.68} L${w * 0.08},${-h * 0.6} L0,${-h * 0.74} L${-w * 0.07},${-h * 0.62} Z`} fill={C.snow} />}
  </g>
);

export const FarMountains: React.FC = () => (
  <g>
    {[[-600, 640, 1100, 520], [200, 660, 1200, 600], [1050, 650, 1000, 480], [1800, 660, 1300, 620], [2700, 650, 1000, 500]].map(([x, y, w, h], i) => (
      <Mtn key={i} x={x} y={y} w={w} h={h} col={C.mtnFar} snow />
    ))}
    <rect x={-1500} y={640} width={5000} height={600} fill={C.mtnFar} />
  </g>
);

export const Hills: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <path d="M-1500,700 Q-800,560 -100,660 Q600,560 1300,650 Q2100,560 3500,680 L3500,1500 L-1500,1500 Z" fill={C.hill} />
    {Array.from({ length: 40 }, (_, i) => {
      const x = -1400 + i * 120 + rand(i, 2) * 60;
      const y = 660 + rand(i, 3) * 50;
      const s = 0.6 + rand(i, 4) * 0.5;
      return (
        <g key={i} transform={`translate(${x},${y}) scale(${s}) rotate(${0.6 * noise1(f / 140 + i, 4)})`}>
          {[0, 1, 2].map((k) => (
            <path key={k} d={`M${-50 + k * 10},${-k * 42} L0,${-90 - k * 42} L${50 - k * 10},${-k * 42} Z`} fill={k % 2 ? C.pineLight : C.pine} opacity={0.85} />
          ))}
        </g>
      );
    })}
  </g>
);

export const HillVillage: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <path d="M-1400,800 Q0,650 1400,760 Q2400,700 3400,800 L3400,1500 L-1400,1500 Z" fill={C.grassDark} />
    {[[-200, 745, 150, 120, C.roofRed], [0, 735, 120, 150, C.roofSlate], [180, 745, 160, 115, C.roofRed], [2050, 750, 140, 130, C.roofRed], [2240, 745, 170, 120, C.roofSlate]].map(([x, y, w, h, r], i) => (
      <g key={i} transform={`translate(${x},${y})`}>
        <rect x={0} y={-(h as number)} width={w} height={h} fill={C.timberWhite} />
        <rect x={0} y={-(h as number)} width={w} height={6} fill={C.timberBeam} />
        <rect x={0} y={-(h as number) / 2} width={w} height={5} fill={C.timberBeam} />
        <rect x={(w as number) / 2 - 3} y={-(h as number)} width={6} height={h} fill={C.timberBeam} />
        <path d={`M-14,${-(h as number) + 2} L${(w as number) / 2},${-(h as number) - (w as number) * 0.5} L${(w as number) + 14},${-(h as number) + 2} Z`} fill={r as string} />
        <path d={`M${(w as number) / 2},${-(h as number) - (w as number) * 0.5} L${(w as number) + 14},${-(h as number) + 2} L${(w as number) / 2},${-(h as number) + 2} Z`} fill={shade(r as string, -0.1)} />
        <rect x={(w as number) * 0.18} y={-(h as number) * 0.78} width={(w as number) * 0.2} height={(h as number) * 0.22} fill={C.woodDark} />
        <rect x={(w as number) * 0.62} y={-(h as number) * 0.78} width={(w as number) * 0.2} height={(h as number) * 0.22} fill={C.woodDark} />
      </g>
    ))}
    {/* windmill */}
    <g transform="translate(2600,760)">
      <path d="M-40,0 L-26,-210 L26,-210 L40,0 Z" fill={C.timberWhite} />
      <path d="M-34,-206 L0,-250 L34,-206 Z" fill={C.roofRed} />
      <g transform={`translate(0,-200) rotate(${f * 0.5})`}>
        {[0, 90, 180, 270].map((a) => (
          <g key={a} transform={`rotate(${a})`}>
            <rect x={-5} y={-150} width={10} height={150} fill={C.woodDark} />
            <rect x={5} y={-140} width={36} height={110} fill={C.cream} opacity={0.9} />
          </g>
        ))}
        <circle r={12} fill={C.woodDeep} />
      </g>
    </g>
  </g>
);

export const MeadowGround: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <defs>
      <linearGradient id="md-grass" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={C.grass} />
        <stop offset="1" stopColor={C.grassLight} />
      </linearGradient>
    </defs>
    <path d="M-1400,820 Q600,760 3400,830 L3400,1700 L-1400,1700 Z" fill="url(#md-grass)" />
    {/* dirt path */}
    <path d="M300,1700 Q700,1100 1150,840 L1300,840 Q1100,1150 1300,1700 Z" fill={C.dirt} opacity={0.8} />
    {/* grass tufts & flowers */}
    {Array.from({ length: 70 }, (_, i) => {
      const x = -1300 + rand(i, 7) * 4600;
      const y = 860 + rand(i, 8) * 500;
      const sway = 4 * noise1(f / 60 + i * 0.3, 2);
      const flower = rand(i, 9) > 0.7;
      return (
        <g key={i} transform={`translate(${x},${y})`}>
          <path d={`M-8,0 Q${-6 + sway},-14 ${-10 + sway},-22 M0,0 Q${sway},-18 ${sway},-28 M8,0 Q${6 + sway},-14 ${10 + sway},-20`} stroke={C.grassDark} strokeWidth={3} fill="none" strokeLinecap="round" />
          {flower && <circle cx={sway} cy={-30} r={5} fill={[C.cream, C.mustard, "#D98C8C"][i % 3]} />}
        </g>
      );
    })}
    {/* round-canopy tree */}
    <g transform="translate(120,905)">
      <ellipse cx={0} cy={0} rx={160} ry={18} fill="#000" opacity={0.2} />
      <path d="M-22,0 L-14,-260 L14,-260 L22,0 Z" fill={C.woodDark} />
      <path d="M-14,-180 L-70,-250 M10,-200 L60,-270" stroke={C.woodDark} strokeWidth={12} strokeLinecap="round" />
      {[[-90, -300, 90], [60, -320, 100], [-20, -400, 110], [100, -240, 70], [-120, -230, 70]].map(([x, y, r], i) => (
        <g key={i} transform={`translate(${x + 3 * noise1(f / 90 + i, 6)},${y})`}>
          <circle r={r} fill={C.pine} />
          <circle cx={-r * 0.2} cy={-r * 0.2} r={r * 0.78} fill={C.pineLight} />
          <circle cx={-r * 0.35} cy={-r * 0.35} r={r * 0.35} fill={shade(C.pineLight, 0.12)} opacity={0.7} />
        </g>
      ))}
    </g>
    {/* barrels & crates */}
    {[[260, 905], [330, 915]].map(([x, y], i) => (
      <g key={i} transform={`translate(${x},${y})`}>
        <ellipse cx={0} cy={2} rx={46} ry={8} fill="#000" opacity={0.22} />
        <path d="M-34,0 Q-42,-50 -34,-100 L34,-100 Q42,-50 34,0 Z" fill={C.wood} />
        <rect x={-38} y={-80} width={76} height={8} fill={C.steelDark} />
        <rect x={-38} y={-28} width={76} height={8} fill={C.steelDark} />
        <ellipse cx={0} cy={-100} rx={34} ry={8} fill={C.woodLight} />
      </g>
    ))}
    {[[1620, 905, 110], [1700, 905, 80], [1650, 830, 70]].map(([x, y, sz], i) => (
      <g key={i} transform={`translate(${x},${y})`}>
        {i < 2 && <ellipse cx={0} cy={2} rx={sz * 0.6} ry={7} fill="#000" opacity={0.2} />}
        <rect x={-sz / 2} y={-sz} width={sz} height={sz} rx={4} fill={C.woodLight} />
        <rect x={-sz / 2} y={-sz} width={sz} height={6} fill={shade(C.woodLight, 0.15)} />
        <path d={`M${-sz / 2 + 6},${-sz + 8} L${sz / 2 - 6},-6 M${sz / 2 - 6},${-sz + 8} L${-sz / 2 + 6},-6`} stroke={C.wood} strokeWidth={6} />
      </g>
    ))}
    {/* bunting between two poles */}
    {[400, 1900].map((x) => (
      <g key={x}>
        <rect x={x - 7} y={430} width={14} height={470} fill={C.woodDark} />
        <ellipse cx={x} cy={902} rx={30} ry={7} fill="#000" opacity={0.2} />
      </g>
    ))}
    {Array.from({ length: 16 }, (_, i) => {
      const t = (i + 0.5) / 16;
      const x = 400 + t * 1500;
      const sag = 130 * 4 * t * (1 - t);
      const y = 440 + sag;
      const sw = 6 * noise1(f / 45 + i * 0.5, 3);
      return (
        <path key={i} d={`M${x - 30},${y} L${x + 30},${y} L${x + sw},${y + 52} Z`} fill={[C.royalRed, C.mustard, C.teal, C.cream, C.navyCloth][i % 5]} />
      );
    })}
    <path d={`M400,440 Q1150,700 1900,440`} stroke={C.woodDeep} strokeWidth={3} fill="none" />
    {/* cart */}
    <g transform="translate(2150,905)">
      <ellipse cx={60} cy={0} rx={180} ry={16} fill="#000" opacity={0.22} />
      <rect x={-60} y={-150} width={240} height={90} rx={6} fill={C.wood} />
      <rect x={-60} y={-150} width={240} height={10} fill={C.woodLight} />
      {[0, 1, 2].map((k) => <rect key={k} x={-40 + k * 80} y={-200} width={60} height={50} rx={6} fill={[C.mustard, C.brick, C.apronGreen][k]} />)}
      {[-10, 130].map((x) => (
        <g key={x} transform={`translate(${x},-50)`}>
          <circle r={48} fill={C.woodDark} />
          <circle r={36} fill={C.wood} />
          {[0, 45, 90, 135].map((a) => <rect key={a} x={-3} y={-36} width={6} height={72} fill={C.woodDark} transform={`rotate(${a})`} />)}
          <circle r={8} fill={C.brass} />
        </g>
      ))}
    </g>
  </g>
);

export const MeadowFG: React.FC<{ f: number }> = ({ f }) => (
  <g>
    {[[-260, 1120, 1.6], [2150, 1140, 1.8]].map(([x, y, s], i) => (
      <g key={i} transform={`translate(${x},${y}) scale(${s})`}>
        {Array.from({ length: 9 }, (_, k) => {
          const sw = 6 * noise1(f / 50 + k, i + 3);
          return <path key={k} d={`M${k * 18 - 80},40 Q${k * 18 - 80 + sw},-30 ${k * 18 - 86 + sw * 2},-90`} stroke={k % 2 ? C.grassDark : C.pine} strokeWidth={10} fill="none" strokeLinecap="round" />;
        })}
      </g>
    ))}
    <Motes f={f} n={50} seed={12} color="#FFFBE8" size={[1.5, 3.2]} speed={[0.15, 0.45]} rise={-0.1} opacity={0.65} area={[-600, -100, 3400, 1300]} />
  </g>
);

/** A small flock crossing the sky: flapping V shapes on a gentle sine path. */
export const Birds: React.FC<{ f: number; start: number; n?: number; y?: number; speed?: number }> = ({ f, start, n = 7, y = 260, speed = 4.2 }) => {
  const t = f - start;
  if (t < 0) return null;
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const row = Math.floor((i + 1) / 2);
        const side = i % 2 ? 1 : -1;
        const x = -300 + t * speed - row * 46;
        const yy = y + side * row * 22 + 14 * Math.sin(t / 40 + i);
        const flap = Math.sin(t / 4.5 + i * 0.9);
        const w = 16;
        return (
          <path key={i} d={`M${x - w},${yy - flap * 9} Q${x - w / 2},${yy - 4} ${x},${yy} Q${x + w / 2},${yy - 4} ${x + w},${yy - flap * 9}`} stroke={C.woodDeep} strokeWidth={3.4} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={0.75} />
        );
      })}
    </g>
  );
};
