// Moonlit village establishing set. Layers are separate components so the camera can parallax them.
import React from "react";
import { C, W } from "../style/tokens";
import { noise1, rand, shade } from "../lib/anim";
import { Glow, Motes } from "../components/fx/fx";

export const MOON = { x: 960, y: 250, r: 115 };

export const NightSky: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <defs>
      <linearGradient id="nv-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={C.nightTop} />
        <stop offset="0.6" stopColor={C.nightMid} />
        <stop offset="1" stopColor={C.nightBottom} />
      </linearGradient>
    </defs>
    <rect x={-2000} y={-3000} width={W + 4000} height={5200} fill="url(#nv-sky)" />
    {Array.from({ length: 220 }, (_, i) => {
      const x = -1200 + rand(i, 1) * (W + 2400);
      const y = -2600 + rand(i, 2) * 3400;
      const big = rand(i, 3) > 0.9;
      const tw = 0.55 + 0.45 * Math.sin(f / (14 + rand(i, 4) * 26) + i);
      return big ? (
        <g key={i} transform={`translate(${x},${y}) scale(${0.8 + tw * 0.3})`} opacity={0.9}>
          <path d="M0,-7 L1.6,-1.6 L7,0 L1.6,1.6 L0,7 L-1.6,1.6 L-7,0 L-1.6,-1.6 Z" fill={C.star} />
        </g>
      ) : (
        <circle key={i} cx={x} cy={y} r={1 + rand(i, 5) * 1.6} fill={C.star} opacity={0.35 + 0.55 * tw} />
      );
    })}
    {/* soft drifting clouds */}
    {[0, 1, 2].map((k) => (
      <g key={k} transform={`translate(${-400 + k * 900 + f * (0.2 + k * 0.08)},${-60 + k * 140})`} opacity={0.18}>
        <ellipse cx={0} cy={0} rx={260} ry={34} fill="#9AA3D0" />
        <ellipse cx={90} cy={-24} rx={130} ry={40} fill="#9AA3D0" />
      </g>
    ))}
  </g>
);

export const Moon: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <Glow id="nv-moonglow" x={MOON.x} y={MOON.y} r={MOON.r * 3.2} color="#C9D0FF" opacity={0.38} f={f} flicker={0.01} />
    <defs>
      <radialGradient id="nv-moon" cx="0.38" cy="0.32" r="0.8">
        <stop offset="0" stopColor="#FFF9E6" />
        <stop offset="1" stopColor={C.moonShade} />
      </radialGradient>
    </defs>
    <circle cx={MOON.x} cy={MOON.y} r={MOON.r} fill="url(#nv-moon)" />
    {[
      [-34, -20, 22], [30, 28, 16], [10, -48, 10], [44, -12, 9], [-20, 44, 12],
    ].map(([dx, dy, r], i) => (
      <circle key={i} cx={MOON.x + dx} cy={MOON.y + dy} r={r} fill={C.moonShade} opacity={0.7} />
    ))}
  </g>
);

export const NightMountains: React.FC<{ f: number }> = () => (
  <g>
    <path d="M-1400,760 L-900,470 L-600,620 L-200,380 L200,600 L520,430 L900,640 L1300,400 L1700,610 L2100,450 L2500,650 L3300,500 L3300,1600 L-1400,1600 Z" fill="#2E3566" />
    {[[-200, 380], [520, 430], [1300, 400], [2100, 450]].map(([x, y], i) => (
      <path key={i} d={`M${x - 70},${y + 50} L${x},${y} L${x + 70},${y + 50} L${x + 40},${y + 40} L${x},${y + 62} L${x - 30},${y + 40} Z`} fill="#4A527F" />
    ))}
  </g>
);

const House: React.FC<{ x: number; y: number; w: number; h: number; roof: string; f: number; seed: number; chimney?: boolean }> = ({ x, y, w, h, roof, f, seed, chimney }) => {
  const lit = (k: number) => (rand(k, seed) > 0.3 ? 1 : 0);
  return (
    <g transform={`translate(${x},${y})`}>
      <rect x={0} y={-h} width={w} height={h} fill={shade(C.timberWhite, -0.42)} />
      {/* timber beams */}
      <rect x={0} y={-h} width={w} height={8} fill={shade(C.timberBeam, -0.3)} />
      <rect x={0} y={-h * 0.5} width={w} height={7} fill={shade(C.timberBeam, -0.3)} />
      {[0, 0.33, 0.66, 1].map((t, i) => (
        <rect key={i} x={t * w - (t === 1 ? 7 : 0)} y={-h} width={7} height={h} fill={shade(C.timberBeam, -0.3)} />
      ))}
      <path d={`M-18,${-h + 2} L${w / 2},${-h - w * 0.55} L${w + 18},${-h + 2} Z`} fill={shade(roof, -0.35)} />
      {chimney && <rect x={w * 0.68} y={-h - w * 0.5} width={22} height={60} fill={shade(C.stone, -0.5)} />}
      {[0, 1, 2, 3].map((k) => {
        const wx = (k % 2) * w * 0.5 + w * 0.14;
        const wy = k < 2 ? -h * 0.86 : -h * 0.38;
        const on = lit(k + seed * 4);
        const fl = 0.85 + 0.15 * noise1(f / 30 + k, seed);
        return (
          <g key={k}>
            <rect x={wx} y={wy} width={w * 0.22} height={h * 0.26} rx={3} fill={on ? C.windowWarm : "#262B4E"} opacity={on ? fl : 1} />
            <rect x={wx + w * 0.105} y={wy} width={3} height={h * 0.26} fill={shade(C.timberBeam, -0.3)} />
          </g>
        );
      })}
      {chimney &&
        [0, 1, 2, 3, 4].map((k) => {
          const t = ((f + k * 36 + seed * 13) % 180) / 180;
          return <circle key={k} cx={w * 0.68 + 11 + t * 40 + 10 * noise1(f / 50 + k, seed)} cy={-h - w * 0.5 - t * 160} r={10 + t * 22} fill="#8A90B8" opacity={0.35 * (1 - t)} />;
        })}
    </g>
  );
};

export const NightVillage: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <path d="M-1200,850 Q-200,760 900,800 Q1900,760 3100,840 L3100,1700 L-1200,1700 Z" fill="#283058" />
    {/* church tower */}
    <g transform="translate(1180,760)">
      <rect x={0} y={-330} width={90} height={330} fill="#3A4170" />
      <path d="M-14,-326 L45,-450 L104,-326 Z" fill="#2B3260" />
      <circle cx={45} cy={-260} r={22} fill={C.windowWarm} opacity={0.9} />
    </g>
    {[
      [-560, 860, 240, 200, C.roofRed, 1, true],
      [-250, 850, 170, 260, C.roofSlate, 2, false],
      [0, 870, 250, 170, C.roofRed, 3, true],
      [330, 845, 190, 280, C.roofSlate, 4, true],
      [590, 875, 270, 200, C.roofRed, 5, false],
      [930, 860, 190, 240, C.roofRed, 6, true],
      [1340, 870, 240, 190, C.roofSlate, 7, true],
      [1640, 850, 200, 270, C.roofRed, 8, false],
      [1900, 875, 260, 180, C.roofRed, 9, true],
      [2220, 860, 190, 230, C.roofSlate, 10, true],
    ].map(([x, y, w, h, roof, seed, ch]) => (
      <House key={seed as number} x={x as number} y={y as number} w={w as number} h={h as number} roof={roof as string} f={f} seed={seed as number} chimney={ch as boolean} />
    ))}
    {/* window glows */}
    {[-400, 120, 430, 720, 1000, 1430, 1980, 2280].map((x, i) => (
      <Glow key={i} id={`nv-wg-${i}`} x={x} y={720} r={160} opacity={0.18} f={f} />
    ))}
    <path d="M-1200,872 Q900,850 3100,880 L3100,1700 L-1200,1700 Z" fill="#232A4E" />
    {/* street lamps */}
    {[-380, 470, 1180, 2080].map((x, i) => (
      <g key={i}>
        <rect x={x - 4} y={760} width={8} height={120} fill="#151A33" />
        <rect x={x - 12} y={742} width={24} height={22} rx={4} fill={C.windowGlow} />
        <Glow id={`nv-sl-${i}`} x={x} y={752} r={110} opacity={0.35} f={f} />
      </g>
    ))}
  </g>
);

/** Back row: smaller, cooler, lower contrast houses + pines on a rising hill (atmospheric perspective). */
export const NightVillageBack: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <path d="M-1300,760 Q-500,600 300,690 Q1000,600 1700,680 Q2400,610 3200,720 L3200,1600 L-1300,1600 Z" fill="#2A3160" />
    {Array.from({ length: 16 }, (_, i) => {
      const x = -1100 + i * 260 + rand(i, 31) * 90;
      const y = 700 - Math.sin(i * 0.7) * 40;
      return (
        <g key={i} opacity={0.9}>
          <House x={x} y={y} w={130 + rand(i, 32) * 40} h={110 + rand(i, 33) * 70} roof={i % 2 ? C.roofSlate : C.roofRed} f={f} seed={40 + i} chimney={i % 3 === 0} />
        </g>
      );
    })}
    {Array.from({ length: 14 }, (_, i) => {
      const x = -1000 + i * 300 + rand(i, 35) * 120;
      const y = 720 - Math.sin(i * 0.9) * 30;
      const sc = 0.7 + rand(i, 36) * 0.5;
      return (
        <g key={i} transform={`translate(${x},${y}) scale(${sc})`}>
          {[0, 1, 2].map((k) => (
            <path key={k} d={`M${-46 + k * 9},${-k * 40} L0,${-84 - k * 40} L${46 - k * 9},${-k * 40} Z`} fill="#222A52" />
          ))}
        </g>
      );
    })}
    <rect x={-1300} y={740} width={4500} height={60} fill="#2A3160" opacity={0.6} />
  </g>
);

export const NightForeground: React.FC<{ f: number }> = ({ f }) => (
  <g>
    {/* pine silhouettes framing the edges */}
    {[[-120, 1150, 1.5], [180, 1200, 1.1], [1820, 1180, 1.3], [2100, 1160, 1.7]].map(([x, y, s], i) => (
      <g key={i} transform={`translate(${x},${y}) scale(${s}) rotate(${0.8 * noise1(f / 120 + i, 5)})`}>
        <rect x={-10} y={-40} width={20} height={60} fill="#151A33" />
        {[0, 1, 2, 3].map((k) => (
          <path key={k} d={`M${-120 + k * 22},${-40 - k * 80} L0,${-180 - k * 80} L${120 - k * 22},${-40 - k * 80} Z`} fill="#181E3C" />
        ))}
      </g>
    ))}
    {/* fence */}
    <rect x={-400} y={1010} width={2800} height={10} fill="#1B2140" />
    {Array.from({ length: 30 }, (_, i) => (
      <rect key={i} x={-380 + i * 95} y={975} width={14} height={110} rx={4} fill="#1B2140" />
    ))}
    <Motes f={f} n={36} seed={8} color="#FFE6A0" size={[2, 4]} speed={[0.05, 0.25]} rise={-0.2} opacity={0.8} area={[-400, 300, 2800, 800]} />
  </g>
);
