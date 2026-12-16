// Space-age props for the Elon film: rockets (unbadged), plumes, smoke, launch towers with catch
// arms, drone barge, sea, satellites, station, capsule, Earth, Mars, stars. Origins are the
// ground/base centre unless noted. No words, no logos.
import React from "react";
import { C } from "../../style/tokens";
import { clamp, fbm, mixHex, noise1, rand, shade } from "../../lib/anim";

// ───────────────────────────────────────── sky and space
export const Stars: React.FC<{ f: number; x0?: number; x1?: number; y0?: number; y1?: number; n?: number; seed?: number; o?: number }> = ({
  f, x0 = -1400, x1 = 3400, y0 = -900, y1 = 700, n = 220, seed = 3, o = 1,
}) => (
  <g opacity={o}>
    {Array.from({ length: n }, (_, i) => {
      const x = x0 + rand(i, seed) * (x1 - x0);
      const y = y0 + rand(i, seed + 1) * (y1 - y0);
      const r = 0.8 + rand(i, seed + 2) * 2.4;
      const tw = 0.55 + 0.45 * Math.sin(f / (16 + rand(i, seed + 3) * 30) + i);
      return <circle key={i} cx={x} cy={y} r={r} fill={rand(i, seed + 4) > 0.85 ? C.windowGlow : C.star} opacity={tw} />;
    })}
  </g>
);

export const SpaceBg: React.FC<{ id: string; f: number; o?: number }> = ({ id, f, o = 1 }) => (
  <g opacity={o}>
    <defs>
      <linearGradient id={`${id}-g`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={C.spaceTop} />
        <stop offset="1" stopColor={C.spaceBottom} />
      </linearGradient>
      <radialGradient id={`${id}-neb`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor={C.plum} stopOpacity={0.35} />
        <stop offset="1" stopColor={C.plum} stopOpacity={0} />
      </radialGradient>
    </defs>
    <rect x={-1600} y={-1200} width={5200} height={3400} fill={`url(#${id}-g)`} />
    <ellipse cx={400} cy={100} rx={900} ry={420} fill={`url(#${id}-neb)`} />
    <ellipse cx={1700} cy={-100} rx={700} ry={360} fill={`url(#${id}-neb)`} opacity={0.6} />
    <Stars f={f} x0={-1600} x1={3600} y0={-1200} y1={1600} n={340} />
  </g>
);

/** Earth seen from orbit: ocean disc, drifting continents, clouds, atmosphere rim. Origin = centre. */
export const Globe: React.FC<{ id: string; r: number; f: number; spin?: number; night?: number; lights?: number }> = ({ id, r, f, spin = 0, night = 0, lights = 0 }) => {
  const land = [
    [-0.5, -0.2, 0.38, 0.26], [-0.2, 0.25, 0.22, 0.34], [0.25, -0.35, 0.3, 0.2], [0.5, 0.1, 0.24, 0.3], [-0.7, 0.4, 0.16, 0.14], [0.05, -0.02, 0.14, 0.18],
  ];
  const off = ((spin + f / 900) % 2) * 2 - 1;
  return (
    <g>
      <defs>
        <clipPath id={`${id}-c`}>
          <circle r={r} />
        </clipPath>
        <radialGradient id={`${id}-sh`} cx="0.3" cy="0.3" r="0.9">
          <stop offset="0" stopColor="#FFF" stopOpacity={0.25} />
          <stop offset="0.55" stopColor="#FFF" stopOpacity={0} />
          <stop offset="1" stopColor="#000" stopOpacity={0.55 + 0.3 * night} />
        </radialGradient>
        <radialGradient id={`${id}-at`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0.86" stopColor={C.screenGlow} stopOpacity={0} />
          <stop offset="0.93" stopColor={C.screenGlow} stopOpacity={0.55} />
          <stop offset="1" stopColor={C.screenGlow} stopOpacity={0} />
        </radialGradient>
      </defs>
      <circle r={r * 1.08} fill={`url(#${id}-at)`} />
      <g clipPath={`url(#${id}-c)`}>
        <circle r={r} fill={C.earthBlue} />
        {[-2, 0].map((k) =>
          land.map(([x, y, w, h], i) => (
            <g key={`${k}-${i}`}>
              <ellipse cx={(x + off + k + 1) * r} cy={y * r} rx={w * r} ry={h * r} fill={C.earthGreen} />
              <ellipse cx={(x + off + k + 1) * r + w * r * 0.4} cy={y * r + h * r * 0.3} rx={w * r * 0.5} ry={h * r * 0.4} fill={C.sandstone} opacity={0.55} />
              {lights > 0 && Array.from({ length: 6 }, (_, j) => (
                <circle key={j} cx={(x + off + k + 1) * r + (rand(i * 7 + j, 2) - 0.5) * w * r} cy={y * r + (rand(i * 7 + j, 3) - 0.5) * h * r} r={r * 0.012} fill={C.windowGlow} opacity={lights} />
              ))}
            </g>
          )),
        )}
        {Array.from({ length: 9 }, (_, i) => (
          <ellipse key={i} cx={((rand(i, 5) * 2 - 1 + off * 1.3 + 3) % 2 - 1) * r} cy={(rand(i, 6) * 1.6 - 0.8) * r} rx={r * (0.18 + rand(i, 7) * 0.2)} ry={r * 0.05} fill="#FFF" opacity={0.6} />
        ))}
        <circle r={r} fill={`url(#${id}-sh)`} />
      </g>
    </g>
  );
};

/** Mars disc. Origin = centre. */
export const MarsDisc: React.FC<{ id: string; r: number; f: number }> = ({ id, r, f }) => (
  <g>
    <defs>
      <radialGradient id={`${id}-m`} cx="0.32" cy="0.3" r="0.9">
        <stop offset="0" stopColor={C.marsDust} />
        <stop offset="0.6" stopColor={C.marsRed} />
        <stop offset="1" stopColor={C.marsDark} />
      </radialGradient>
      <clipPath id={`${id}-c`}>
        <circle r={r} />
      </clipPath>
    </defs>
    <circle r={r * 1.06} fill={C.marsDust} opacity={0.15} />
    <circle r={r} fill={`url(#${id}-m)`} />
    <g clipPath={`url(#${id}-c)`}>
      {Array.from({ length: 8 }, (_, i) => (
        <ellipse key={i} cx={(rand(i, 11) - 0.5) * 1.6 * r + Math.sin(f / 400) * r * 0.05} cy={(rand(i, 12) - 0.5) * 1.6 * r} rx={r * (0.1 + rand(i, 13) * 0.18)} ry={r * (0.05 + rand(i, 14) * 0.08)} fill={C.marsDark} opacity={0.35} />
      ))}
      <ellipse cx={-r * 0.1} cy={-r * 0.92} rx={r * 0.4} ry={r * 0.12} fill={C.snowBlue} opacity={0.85} />
    </g>
  </g>
);

// ───────────────────────────────────────── rockets
export type RocketKind = "f1" | "f9" | "booster" | "starship" | "missile";

/** Unbadged rocket. Origin = base centre (engine bell exit). Heights at s=1: f1 400, f9 760,
 *  booster 700, starship 560, missile 420. `legs` 0..1 deploys landing legs (f9),
 *  `fins` 0..1 grid fins out, `scorch` darkens the lower body. */
export const Rocket: React.FC<{ kind: RocketKind; s?: number; legs?: number; fins?: number; scorch?: number; id: string; spin?: number }> = ({
  kind, s = 1, legs = 0, fins = 0, scorch = 0, id, spin = 0,
}) => {
  const spec = {
    f1: { h: 400, w: 34, nose: 70, body: C.rocketWhite, band: C.interstage },
    f9: { h: 760, w: 42, nose: 0, body: C.rocketWhite, band: C.interstage },
    booster: { h: 700, w: 84, nose: 0, body: C.stainless, band: C.stainlessDark },
    starship: { h: 560, w: 84, nose: 140, body: C.stainless, band: C.stainlessDark },
    missile: { h: 420, w: 40, nose: 90, body: C.oliveCloth, band: C.steelDark },
  }[kind];
  const { h, w, nose, body, band } = spec;
  const steel = kind === "booster" || kind === "starship";
  return (
    <g transform={`scale(${s}) rotate(${spin})`}>
      <defs>
        <linearGradient id={`${id}-cyl`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={shade(body, -0.28)} />
          <stop offset="0.3" stopColor={steel ? C.stainlessHi : body} />
          <stop offset="0.55" stopColor={body} />
          <stop offset="1" stopColor={shade(body, -0.34)} />
        </linearGradient>
        <linearGradient id={`${id}-sc`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor={C.interstage} stopOpacity={0.85 * scorch} />
          <stop offset="1" stopColor={C.interstage} stopOpacity={0} />
        </linearGradient>
      </defs>
      {/* engine bells */}
      {kind === "booster" ? (
        [-50, -18, 18, 50].map((x, i) => <path key={i} d={`M${x - 12},-30 L${x - 16},0 L${x + 16},0 L${x + 12},-30 Z`} fill={C.steelDark} />)
      ) : (
        <path d={`M${-w * 0.42},-40 L${-w * 0.62},0 L${w * 0.62},0 L${w * 0.42},-40 Z`} fill={C.steelDark} />
      )}
      {/* body */}
      <rect x={-w} y={-h + nose} width={w * 2} height={h - nose - 36} rx={4} fill={`url(#${id}-cyl)`} />
      {nose > 0 && (
        <path d={`M${-w},${-h + nose + 2} Q${-w},${-h + nose * 0.3} 0,${-h} Q${w},${-h + nose * 0.3} ${w},${-h + nose + 2} Z`} fill={`url(#${id}-cyl)`} />
      )}
      <rect x={-w} y={-h + nose} width={w * 2} height={h - nose - 36} fill={`url(#${id}-sc)`} />
      {/* panel seams and the interstage band */}
      {Array.from({ length: Math.floor((h - nose) / 60) }, (_, i) => (
        <rect key={i} x={-w} y={-h + nose + 40 + i * 60} width={w * 2} height={2} fill="#000" opacity={steel ? 0.12 : 0.06} />
      ))}
      {kind === "f9" && (
        <>
          <rect x={-w} y={-h + 4} width={w * 2} height={70} fill={band} />
          <rect x={-w} y={-h + 4} width={w * 0.5} height={70} fill="#FFF" opacity={0.08} />
          <path d={`M${-w * 1.05},${-h + 4} L${w * 1.05},${-h + 4} L${w * 0.9},${-h - 30} L${-w * 0.9},${-h - 30} Z`} fill={C.rocketShade} />
          <rect x={-w} y={-130} width={w * 2} height={40} fill={band} opacity={0.9} />
        </>
      )}
      {kind === "f1" && <rect x={-w} y={-h * 0.52} width={w * 2} height={16} fill={band} />}
      {kind === "missile" && (
        <>
          {[0.32, 0.62].map((t, i) => <rect key={i} x={-w} y={-h * t} width={w * 2} height={10} fill={band} />)}
          {[-1, 1].map((d) => <path key={d} d={`M${d * w},-80 L${d * (w + 40)},-36 L${d * w},-40 Z`} fill={shade(body, -0.25)} />)}
        </>
      )}
      {kind === "starship" && (
        <>
          {[-1, 1].map((d) => <path key={d} d={`M${d * w},${-h + 150} L${d * (w + 40)},${-h + 200} L${d * w},${-h + 230} Z`} fill={C.stainlessDark} />)}
          {[-1, 1].map((d) => <path key={`b${d}`} d={`M${d * w},-90 L${d * (w + 60)},-50 L${d * (w + 50)},-10 L${d * w},-40 Z`} fill={C.stainlessDark} />)}
          <path d={`M${-w + 4},${-h + nose} L${w - 4},${-h + nose}`} stroke={C.interstage} strokeWidth={3} opacity={0.4} />
          <rect x={-w} y={-h + nose} width={w * 0.9} height={h - nose - 40} fill={C.interstage} opacity={0.18} />
        </>
      )}
      {kind === "booster" && (
        <>
          <rect x={-w} y={-h} width={w * 2} height={28} fill={C.stainlessDark} />
          {[-1, 1].map((d) => (
            <g key={d} transform={`translate(${d * w},${-h + 60})`}>
              <rect x={d > 0 ? 0 : -14} y={-24} width={14} height={8} fill={C.stainlessDark} />
              <rect x={d > 0 ? 0 : -14} y={16} width={14} height={8} fill={C.stainlessDark} />
            </g>
          ))}
        </>
      )}
      {/* grid fins */}
      {(kind === "f9" || kind === "booster") &&
        [-1, 1].map((d) => {
          const out = kind === "booster" ? 1 : fins;
          return (
            <g key={`gf${d}`} transform={`translate(${d * w},${-h + (kind === "f9" ? 100 : 80)}) rotate(${d * (90 - 90 * out)})`}>
              <rect x={d > 0 ? 0 : -38} y={-14} width={38} height={28} rx={3} fill={C.interstage} />
              {[0.33, 0.66].map((t) => <rect key={t} x={d > 0 ? 38 * t - 1 : -38 * t - 1} y={-14} width={2} height={28} fill={C.steelDark} />)}
              <rect x={d > 0 ? 0 : -38} y={-1} width={38} height={2} fill={C.steelDark} />
            </g>
          );
        })}
      {/* landing legs */}
      {kind === "f9" &&
        [-1, 1].map((d) => (
          <g key={`lg${d}`} transform={`translate(${d * w * 0.9},-150) rotate(${-d * (4 + 30 * legs)})`}>
            <path d={`M0,0 L${d * 8},150 L${d * 16},150 L${d * 12},0 Z`} fill={C.interstage} />
            <rect x={d > 0 ? 6 : -22} y={146} width={16} height={8} rx={3} fill={C.steelDark} />
          </g>
        ))}
      {/* highlight streak */}
      <rect x={-w * 0.5} y={-h + nose + 10} width={w * 0.16} height={h - nose - 70} rx={3} fill="#FFF" opacity={steel ? 0.35 : 0.22} />
    </g>
  );
};

/** Engine plume below a rocket base. Origin = nozzle exit. `p` power 0..1. */
export const Plume: React.FC<{ f: number; s?: number; p?: number; len?: number; seed?: number; wide?: number }> = ({ f, s = 1, p = 1, len = 1, seed = 1, wide = 1 }) => {
  if (p <= 0.01) return null;
  const fl = 1 + 0.08 * Math.sin(f * 1.7 + seed) + 0.05 * noise1(f / 3, seed);
  const L = 260 * len * p * fl;
  const W = 46 * wide;
  return (
    <g transform={`scale(${s})`}>
      <ellipse cx={0} cy={L * 0.45} rx={W * 2.4} ry={L * 0.7} fill={C.plumeOuter} opacity={0.18 * p} />
      <path d={`M${-W * 0.6},0 Q${-W * 1.4},${L * 0.5} 0,${L} Q${W * 1.4},${L * 0.5} ${W * 0.6},0 Z`} fill={C.plumeOuter} opacity={0.85 * p} />
      <path d={`M${-W * 0.45},0 Q${-W},${L * 0.4} 0,${L * 0.78} Q${W},${L * 0.4} ${W * 0.45},0 Z`} fill={C.plume} />
      <path d={`M${-W * 0.3},0 Q${-W * 0.5},${L * 0.25} 0,${L * 0.5} Q${W * 0.5},${L * 0.25} ${W * 0.3},0 Z`} fill={C.plumeCore} />
      {[0.18, 0.34].map((t, i) => <ellipse key={i} cx={0} cy={L * t} rx={W * 0.28} ry={6} fill="#FFF" opacity={0.6 * p} />)}
    </g>
  );
};

/** Billowing exhaust / dust cloud on the ground. Origin = ground centre. `t` 0..1 growth. */
export const Billow: React.FC<{ f: number; t: number; s?: number; seed?: number; color?: string; w?: number; o?: number }> = ({ f, t, s = 1, seed = 2, color = C.cloud, w = 700, o = 1 }) => {
  if (t <= 0.001) return null;
  return (
    <g transform={`scale(${s})`} opacity={o}>
      {Array.from({ length: 16 }, (_, i) => {
        const side = i % 2 ? 1 : -1;
        const k = (i >> 1) / 8;
        const x = side * (40 + k * w * 0.5) * clamp(t * 1.4);
        const r = (60 + 80 * rand(i, seed)) * (0.4 + 0.6 * t) * (1 - k * 0.3);
        const y = -r * 0.6 - 30 * fbm(f / 60 + i, seed) - k * 40 * t;
        return (
          <g key={i}>
            <circle cx={x} cy={y} r={r} fill={shade(color, -0.12)} />
            <circle cx={x - r * 0.2} cy={y - r * 0.25} r={r * 0.8} fill={color} />
          </g>
        );
      })}
    </g>
  );
};

/** Fireball. Origin = centre. `t` 0..1 (burst then fade into smoke). */
export const Fireball: React.FC<{ t: number; s?: number; seed?: number; f: number }> = ({ t, s = 1, seed = 4, f }) => {
  if (t <= 0 || t >= 1) return null;
  const g = clamp(t / 0.25);
  const fade = clamp((t - 0.35) / 0.65);
  return (
    <g transform={`scale(${s * (0.4 + 0.9 * g + 0.3 * fade)})`}>
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2 + rand(i, seed);
        const d = 70 + 50 * rand(i, seed + 1);
        const r = 70 + 40 * rand(i, seed + 2);
        return <circle key={i} cx={Math.cos(a) * d} cy={Math.sin(a) * d * 0.8 - 40 * fade} r={r} fill={mixHex(C.plumeOuter, C.stormTop, fade)} opacity={1 - fade * 0.6} />;
      })}
      <circle r={110 * (1 - fade * 0.6)} fill={C.plume} opacity={1 - fade} />
      <circle r={60 * (1 - fade)} fill={C.plumeCore} opacity={1 - fade} />
      {Array.from({ length: 14 }, (_, i) => {
        const a = (i / 14) * Math.PI * 2 + 0.3;
        const d = 120 + 260 * g + 60 * fade;
        return <circle key={`d${i}`} cx={Math.cos(a) * d} cy={Math.sin(a) * d * 0.7 + 80 * fade * fade} r={8 * (1 - fade)} fill={C.fire} opacity={1 - fade} />;
      })}
      <circle r={30 + 6 * Math.sin(f)} fill="#FFF" opacity={0.5 * (1 - g)} />
    </g>
  );
};

// ───────────────────────────────────────── launch infrastructure
/** Steel lattice tower. Origin = base centre. `arms` adds catch arms; `armY` height of the arms
 *  above the base, `armOpen` 0 closed .. 1 open. */
export const LaunchTower: React.FC<{ h?: number; s?: number; arms?: boolean; armY?: number; armOpen?: number; f: number; color?: string; w?: number }> = ({
  h = 820, s = 1, arms = false, armY = 560, armOpen = 1, f, color = C.steelDark, w = 120,
}) => (
  <g transform={`scale(${s})`}>
    <rect x={-w / 2} y={-h} width={w} height={h} fill="none" />
    {[-w / 2, w / 2].map((x, i) => <rect key={i} x={x - 6} y={-h} width={12} height={h} fill={color} />)}
    {Array.from({ length: Math.floor(h / 60) }, (_, i) => (
      <g key={i}>
        <rect x={-w / 2} y={-i * 60 - 4} width={w} height={6} fill={color} />
        <path d={`M${-w / 2},${-i * 60} L${w / 2},${-i * 60 - 60}`} stroke={color} strokeWidth={4} />
        <path d={`M${w / 2},${-i * 60} L${-w / 2},${-i * 60 - 60}`} stroke={color} strokeWidth={3} opacity={0.6} />
      </g>
    ))}
    <rect x={-w / 2 - 10} y={-h - 30} width={w + 20} height={30} fill={shade(color, -0.2)} />
    <rect x={-4} y={-h - 120} width={8} height={90} fill={color} />
    <circle cx={0} cy={-h - 120} r={7} fill={C.tickerRed} opacity={0.5 + 0.5 * Math.sin(f / 10)} />
    {arms &&
      [-1, 1].map((d) => {
        const a = d * 7 * armOpen;
        return (
          <g key={d} transform={`translate(${-w / 2 - 10},${-armY + d * 14}) rotate(${a})`} opacity={d < 0 ? 0.85 : 1}>
            <path d={`M0,-16 L${-360},-12 L${-380},0 L${-360},12 L0,16 Z`} fill={shade(color, 0.12)} />
            {Array.from({ length: 6 }, (_, i) => <rect key={i} x={-340 + i * 56} y={-14} width={4} height={28} fill={shade(color, -0.25)} />)}
            <rect x={-380} y={-6} width={60} height={12} fill={C.hazard} opacity={0.8} />
          </g>
        );
      })}
  </g>
);

/** Concrete pad with a flame trench. Origin = pad surface centre. */
export const Pad: React.FC<{ w?: number; s?: number; scorch?: number }> = ({ w = 520, s = 1, scorch = 0 }) => (
  <g transform={`scale(${s})`}>
    <path d={`M${-w / 2 - 60},40 L${-w / 2},0 L${w / 2},0 L${w / 2 + 60},40 Z`} fill={C.stoneDark} />
    <rect x={-w / 2} y={-14} width={w} height={14} fill={C.stone} />
    <rect x={-w / 2} y={-14} width={w} height={4} fill="#FFF" opacity={0.25} />
    <rect x={-70} y={-14} width={140} height={14} fill={C.interstage} />
    <ellipse cx={0} cy={-8} rx={w * 0.4} ry={10} fill={C.interstage} opacity={0.5 * scorch} />
    {[-1, 1].map((d) => <rect key={d} x={d * 120 - 12} y={-70} width={24} height={56} fill={C.steelDark} />)}
  </g>
);

/** Autonomous drone barge on the sea. Origin = waterline centre. */
export const Barge: React.FC<{ s?: number; f: number; tilt?: number }> = ({ s = 1, f, tilt = 0 }) => (
  <g transform={`scale(${s}) rotate(${tilt + 1.2 * Math.sin(f / 50)})`}>
    <path d="M-380,-30 L380,-30 L350,30 L-350,30 Z" fill={C.steelDark} />
    <rect x={-380} y={-40} width={760} height={14} fill={C.steel} />
    <rect x={-380} y={-40} width={760} height={4} fill="#FFF" opacity={0.3} />
    {[-340, 300].map((x, i) => (
      <g key={i}>
        <rect x={x} y={-100} width={40} height={60} fill={C.steel} />
        <rect x={x + 6} y={-90} width={28} height={10} fill={C.interstage} />
      </g>
    ))}
    <circle cx={0} cy={-36} r={70} fill="none" stroke={C.shirtWhite} strokeWidth={4} opacity={0.6} />
    <circle cx={-300} cy={-108} r={6} fill={C.tickerRed} opacity={0.5 + 0.5 * Math.sin(f / 8)} />
  </g>
);

/** Sea surface with rolling bands of waves (y = horizon). */
export const Sea: React.FC<{ y: number; f: number; x0?: number; x1?: number; color?: string; dark?: string; depth?: number }> = ({
  y, f, x0 = -1400, x1 = 3400, color = C.ocean, dark = C.oceanDark, depth = 700,
}) => (
  <g>
    <rect x={x0} y={y} width={x1 - x0} height={depth} fill={color} />
    {Array.from({ length: 9 }, (_, r) => {
      const yy = y + Math.pow((r + 1) / 9, 1.7) * depth;
      const amp = 3 + r * 2.2;
      const len = 60 + r * 30;
      let d = `M${x0},${yy}`;
      for (let x = x0; x <= x1; x += len / 2) d += ` Q${x + len / 4},${yy - amp * Math.sin(f / 30 + x / 90 + r)} ${x + len / 2},${yy}`;
      return (
        <g key={r}>
          <path d={`${d} L${x1},${yy + 40 + r * 8} L${x0},${yy + 40 + r * 8} Z`} fill={mixHex(color, dark, r / 9)} opacity={0.5} />
          <path d={d} stroke={C.oceanFoam} strokeWidth={1.5 + r * 0.4} fill="none" opacity={0.25} />
        </g>
      );
    })}
    <rect x={x0} y={y - 2} width={x1 - x0} height={4} fill={C.oceanFoam} opacity={0.3} />
  </g>
);

// ───────────────────────────────────────── orbit hardware
/** Flat-panel internet satellite. Origin = centre. */
export const Sat: React.FC<{ s?: number; rot?: number; glow?: number }> = ({ s = 1, rot = 0, glow = 0 }) => (
  <g transform={`rotate(${rot}) scale(${s})`}>
    <rect x={-70} y={-14} width={140} height={28} rx={4} fill={C.stainlessDark} />
    <rect x={-70} y={-14} width={140} height={6} fill="#FFF" opacity={0.3} />
    <rect x={-170} y={-50} width={90} height={100} fill={C.blueprint} />
    {[0, 1, 2].map((i) => <rect key={i} x={-168 + i * 30} y={-48} width={2} height={96} fill={C.blueprintLine} opacity={0.4} />)}
    <rect x={80} y={-50} width={90} height={100} fill={C.blueprint} />
    {[0, 1, 2].map((i) => <rect key={`r${i}`} x={110 + i * 30} y={-48} width={2} height={96} fill={C.blueprintLine} opacity={0.4} />)}
    {glow > 0 && <circle r={40} fill={C.screenGlow} opacity={0.3 * glow} />}
  </g>
);

/** Space station: truss, modules and solar wings. Origin = centre. */
export const Station: React.FC<{ s?: number; f: number }> = ({ s = 1, f }) => (
  <g transform={`scale(${s}) rotate(${2 * Math.sin(f / 300)})`}>
    <rect x={-420} y={-8} width={840} height={16} fill={C.stainlessDark} />
    {Array.from({ length: 14 }, (_, i) => <path key={i} d={`M${-420 + i * 60},-8 L${-360 + i * 60},8`} stroke={C.steel} strokeWidth={3} />)}
    {[-380, -260, 260, 380].map((x, i) => (
      <g key={i}>
        <rect x={x - 40} y={-200} width={80} height={180} fill={C.dgxGold} />
        <rect x={x - 40} y={20} width={80} height={180} fill={C.dgxGold} />
        {[-1, 1].map((d) => Array.from({ length: 6 }, (_, j) => <rect key={`${d}${j}`} x={x - 40} y={d < 0 ? -200 + j * 30 : 20 + j * 30} width={80} height={2} fill={C.dgxGoldDark} />))}
      </g>
    ))}
    <rect x={-120} y={-30} width={240} height={60} rx={28} fill={C.rocketWhite} />
    <rect x={-30} y={-90} width={60} height={180} rx={28} fill={C.rocketShade} />
    <rect x={-120} y={-30} width={240} height={14} rx={7} fill="#FFF" opacity={0.4} />
    {[-140, 160].map((x, i) => <rect key={`r${i}`} x={x} y={-70} width={14} height={140} fill={C.stainless} />)}
  </g>
);

/** Crew/cargo capsule with its trunk. Origin = centre of the capsule base. */
export const Capsule: React.FC<{ s?: number; trunk?: boolean; windows?: boolean }> = ({ s = 1, trunk = true, windows = true }) => (
  <g transform={`scale(${s})`}>
    {trunk && (
      <>
        <rect x={-62} y={0} width={124} height={130} fill={C.rocketWhite} />
        <rect x={-62} y={30} width={60} height={90} fill={C.interstage} opacity={0.8} />
        <rect x={2} y={30} width={60} height={90} fill={C.blueprint} />
      </>
    )}
    <path d="M-70,0 L-44,-110 Q0,-140 44,-110 L70,0 Z" fill={C.rocketWhite} />
    <path d="M-70,0 L-44,-110 Q-30,-120 -20,-122 L-40,0 Z" fill="#FFF" opacity={0.4} />
    <rect x={-74} y={-8} width={148} height={14} rx={6} fill={C.interstage} />
    <path d="M-40,-122 Q0,-150 40,-122 L36,-112 Q0,-136 -36,-112 Z" fill={C.interstage} />
    {windows && [-30, 0, 30].map((x, i) => <circle key={i} cx={x} cy={-70} r={9} fill={C.screenBlue} stroke={C.interstage} strokeWidth={3} />)}
  </g>
);

// ───────────────────────────────────────── Mars
export const MarsGround: React.FC<{ id: string; y: number; f: number; x0?: number; x1?: number }> = ({ id, y, f, x0 = -1400, x1 = 3400 }) => (
  <g>
    <defs>
      <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={mixHex(C.marsSky, C.duskTop, 0.35)} />
        <stop offset="1" stopColor={C.marsSky} />
      </linearGradient>
    </defs>
    <rect x={x0} y={-1200} width={x1 - x0} height={y + 1300} fill={`url(#${id}-sky)`} />
    <circle cx={1500} cy={140} r={40} fill={C.spot} opacity={0.85} />
    <circle cx={1500} cy={140} r={110} fill={C.spot} opacity={0.12} />
    {[[y - 120, C.marsDust, 80, 5], [y - 60, mixHex(C.marsRed, C.marsDust, 0.5), 60, 8], [y, C.marsRed, 40, 12]].map(([yy, col, amp, sd], r) => {
      let d = `M${x0},${yy}`;
      for (let x = x0; x <= x1; x += 80) d += ` L${x},${(yy as number) - (amp as number) * (0.5 + 0.5 * fbm(x / 700, sd as number))}`;
      return <path key={r} d={`${d} L${x1},${y + 900} L${x0},${y + 900} Z`} fill={col as string} />;
    })}
    {Array.from({ length: 40 }, (_, i) => (
      <ellipse key={i} cx={x0 + rand(i, 31) * (x1 - x0)} cy={y + 40 + rand(i, 32) * 500} rx={10 + rand(i, 33) * 40} ry={4 + rand(i, 34) * 12} fill={C.marsDark} opacity={0.5} />
    ))}
    {Array.from({ length: 6 }, (_, i) => (
      <ellipse key={`cr${i}`} cx={x0 + 300 + i * 700 + rand(i, 35) * 200} cy={y + 120 + rand(i, 36) * 300} rx={120} ry={22} fill={C.marsDark} opacity={0.3} />
    ))}
    {Array.from({ length: 12 }, (_, i) => (
      <circle key={`dust${i}`} cx={x0 + ((rand(i, 37) * (x1 - x0) + f * (0.6 + rand(i, 38))) % (x1 - x0))} cy={y - 40 + rand(i, 39) * 300} r={2 + rand(i, 40) * 3} fill={C.marsDust} opacity={0.5} />
    ))}
  </g>
);

/** A tiny robotic greenhouse lander with a plant. Origin = ground centre. `grow` 0..1. */
export const Greenhouse: React.FC<{ s?: number; grow?: number; f: number }> = ({ s = 1, grow = 1, f }) => (
  <g transform={`scale(${s})`}>
    <ellipse cx={0} cy={4} rx={150} ry={14} fill="#000" opacity={0.2} />
    {[-1, 1].map((d) => <path key={d} d={`M${d * 60},-40 L${d * 120},0`} stroke={C.steelDark} strokeWidth={10} strokeLinecap="round" />)}
    <rect x={-90} y={-70} width={180} height={40} rx={8} fill={C.dgxGold} />
    <rect x={-90} y={-70} width={180} height={8} fill="#FFF" opacity={0.3} />
    {[-1, 1].map((d) => <rect key={`p${d}`} x={d > 0 ? 90 : -210} y={-64} width={120} height={28} fill={C.blueprint} />)}
    {/* glass dome */}
    <path d="M-70,-70 Q-70,-190 0,-190 Q70,-190 70,-70 Z" fill={C.screenGlow} opacity={0.25} />
    <path d="M-52,-84 Q-50,-170 -6,-178" stroke="#FFF" strokeWidth={6} opacity={0.5} fill="none" strokeLinecap="round" />
    {/* the plant */}
    <g transform={`translate(0,-74) scale(${0.2 + 0.8 * grow})`}>
      <rect x={-22} y={-20} width={44} height={20} rx={4} fill={C.marsDark} />
      <path d={`M0,-20 Q${4 * Math.sin(f / 40)},-60 0,-90`} stroke={C.grassDark} strokeWidth={6} fill="none" />
      <ellipse cx={-22} cy={-60} rx={22} ry={11} fill={C.grass} transform={`rotate(-30 -22 -60)`} />
      <ellipse cx={22} cy={-74} rx={22} ry={11} fill={C.grassLight} transform={`rotate(30 22 -74)`} />
      <ellipse cx={0} cy={-96} rx={14} ry={18} fill={C.grass} />
    </g>
  </g>
);
