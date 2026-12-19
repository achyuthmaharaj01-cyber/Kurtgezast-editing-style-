// Chapter 10, rupture: 2011-2015 (sentences 124-135). Snow and ice, dusk blue, flame accents.
// Sensitive: Crimea stays inside Ukraine's recognised border on every map; the annexation is a
// hatched overlay, never a moved border. Eastern Ukraine is shown as smoke over empty steppe.
import React from "react";
import { E, clamp, rand, shade, tween } from "../../lib/anim";
import { Beats } from "./beat";
import { MEDVEDEV, P7, SOLDIER, YANUKOVYCH } from "./cast";
import { FlagCloth, FlagDefs } from "./flags";
import { Globe, LL, PLACE, gview } from "./globe";
import { CH, P } from "./palette";
import { PillCharacter, pillHead, stroll } from "./rig";
import { Planes, corridor, deskTop, mapWall } from "./sets";
import { Callout } from "./callout";
import { Chessboard, Piece } from "./ch06";
import { PumpJack } from "./ch07";
import { GlassLectern, Wheel, parliament, road } from "./ch09";
import { CITIZEN_COLORS, CitizenGrid, HAIRS, InsertHand } from "./things";
import { Bloom, Embers, Motes2, Sheet, Shot, SnowFall, StampMark, VGrad, Word, YearCard, drift, path, shaken, zAt } from "./shot";

const R = CH.rupture;
const G = CH.global;

// ------------------------------------------------------------------ kit
/** A magnifying glass; origin = lens centre. The lens shows `children` scaled up. */
const Magnifier: React.FC<{ r?: number; id: string; children?: React.ReactNode; zoom?: number; cx: number; cy: number }> = ({ r = 150, id, children, zoom = 1.8, cx, cy }) => (
  <g>
    <rect x={r * 0.62} y={r * 0.62} width={r * 0.34} height={r * 1.5} rx={r * 0.12} fill="#3A2A1E" transform={`rotate(-45,${r * 0.79},${r * 0.62})`} />
    <clipPath id={`${id}-l`}><circle r={r} /></clipPath>
    <g clipPath={`url(#${id}-l)`}>
      <circle r={r} fill="#F6EEDC" />
      {/* the lens shows a picture of what lies under it, not new layout */}
      <g data-audit-picture="1" transform={`scale(${zoom}) translate(${-cx},${-cy})`}>{children}</g>
      <circle r={r} fill="#BFE0F0" opacity={0.18} />
      <ellipse cx={-r * 0.35} cy={-r * 0.4} rx={r * 0.35} ry={r * 0.18} fill="#FFFFFF" opacity={0.35} transform={`rotate(-30,${-r * 0.35},${-r * 0.4})`} />
    </g>
    <circle r={r} fill="none" stroke="#2E2A2A" strokeWidth={r * 0.12} />
  </g>
);

/** a ballot paper (no real party names): three boxes, one ticked. Origin = top-left. */
export const Ballot: React.FC<{ smudge?: boolean }> = ({ smudge = false }) => (
  <g>
    <rect x={10} y={14} width={520} height={680} rx={6} fill={P.contact} opacity={0.25} />
    <rect width={520} height={680} rx={6} fill="#F6F2E8" />
    <rect x={40} y={40} width={440} height={30} rx={6} fill="#C9B89A" />
    {[0, 1, 2, 3].map((i) => (
      <g key={i} transform={`translate(40,${130 + i * 130})`}>
        <rect width={70} height={70} rx={6} fill="none" stroke="#3A2A1E" strokeWidth={6} />
        <rect x={100} y={14} width={280 - i * 30} height={18} rx={6} fill="#B8A888" />
        <rect x={100} y={44} width={180} height={12} rx={6} fill="#D9CDB4" />
      </g>
    ))}
    <path d="M52,280 L72,305 L105,255" stroke="#1E3A6A" strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    {smudge && <path d="M52,410 L72,435 L105,385" stroke="#1E3A6A" strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={0.75} />}
  </g>
);

/** Moscow square in winter: facades, a cathedral, the crowd with white ribbons. */
export const snowSquare = (f: number, id: string): Planes => ({
  bg: "#5A6A86",
  far: (
    <g>
      <VGrad id={`${id}-s`} y={-700} h={1600} top="#4A5A7A" bottom="#C9D3DE" />
      {Array.from({ length: 12 }, (_, i) => <rect key={i} x={-1000 + i * 320} y={300 + 80 * rand(i, 2)} width={280} height={500} fill={shade("#8A96AA", -0.05 * (i % 3))} />)}
      {Array.from({ length: 12 }, (_, i) => Array.from({ length: 12 }, (_, j) => <rect key={`${i}${j}`} x={-970 + i * 320 + (j % 3) * 80} y={350 + 80 * rand(i, 2) + Math.floor(j / 3) * 90} width={40} height={50} fill="#F2D98C" opacity={rand(i * 12 + j, 4) < 0.5 ? 0.6 : 0.15} />))}
    </g>
  ),
  back: (
    <g>
      <rect x={-1200} y={700} width={4600} height={800} fill="#E8EEF2" />
      {Array.from({ length: 8 }, (_, j) => (
        <g key={j}>
          <g transform={`translate(-500,${640 + j * 42})`}>
            <CitizenGrid f={f + j * 5} cols={32} rows={1} dx={95 - j * 2} dy={0} s={0.55 + j * 0.07} seed={j * 13 + 2} color={(n) => CITIZEN_COLORS[(n * 3 + j) % 7]} />
          </g>
          {Array.from({ length: 32 }, (_, i) => rand(i, j + 9) < 0.35 ? <rect key={`r${i}`} x={-500 + i * (95 - j * 2) - 4} y={640 + j * 42 - 60 * (0.55 + j * 0.07)} width={8} height={18} fill="#FFFFFF" /> : null)}
        </g>
      ))}
    </g>
  ),
});

/** Bench vice: jaws close by `t` (0 open, 1 shut). Origin = the centre between the jaws. */
const Vise: React.FC<{ t: number; gap?: number }> = ({ t, gap = 300 }) => {
  const g = gap * (1 - 0.6 * t);
  return (
    <g>
      <rect x={-520} y={120} width={1040} height={80} rx={14} fill="#3A3E46" />
      {[-1, 1].map((s) => (
        <g key={s} transform={`translate(${(s * g) / 2},0)`}>
          <rect x={s < 0 ? -140 : 0} y={-180} width={140} height={300} rx={14} fill="#5A6878" />
          <rect x={s < 0 ? -24 : 0} y={-180} width={24} height={300} fill="#8A98A8" />
          {Array.from({ length: 8 }, (_, i) => <rect key={i} x={s < 0 ? -24 : 0} y={-170 + i * 36} width={24} height={10} fill="#4A5868" />)}
        </g>
      ))}
      <rect x={g / 2 + 140} y={-30} width={300} height={40} rx={10} fill="#8A98A8" />
      <g transform={`translate(${g / 2 + 440},-10) rotate(${t * 540})`}>
        <rect x={-14} y={-160} width={28} height={320} rx={12} fill="#2E3640" />
        <circle r={36} fill="#4A5868" />
      </g>
    </g>
  );
};

const Megaphone: React.FC<{ squash?: number }> = ({ squash = 0 }) => (
  <g transform={`scale(${1 - 0.45 * squash},${1 + 0.1 * squash})`}>
    <path d="M-120,-40 L80,-120 L80,120 L-120,40 Z" fill="#E8E2D6" />
    <ellipse cx={80} cy={0} rx={30} ry={120} fill="#C9C2B4" />
    <rect x={-170} y={-40} width={60} height={80} rx={12} fill="#C0392B" />
    <rect x={-120} y={30} width={30} height={90} rx={10} fill="#3A3E46" />
  </g>
);

const stadium = (f: number, id: string): Planes => ({
  bg: "#1C2A4A",
  far: (
    <g>
      <VGrad id={`${id}-s`} y={-700} h={1500} top="#141E3A" bottom="#5A6E9A" />
      <path d="M-1200,520 L-700,160 L-300,360 L200,120 L700,380 L1200,140 L1700,360 L2200,180 L3400,420 L3400,700 L-1200,700 Z" fill="#7A8AA8" />
      <path d="M-700,160 L-610,240 L-790,240 Z M200,120 L290,200 L110,200 Z M1200,140 L1290,220 L1110,220 Z M2200,180 L2290,260 L2110,260 Z" fill="#F4F6F8" />
      {[0, 1, 2, 3].map((i) => {
        const t = ((f + i * 37) % 110) / 110;
        return (
          <g key={i} transform={`translate(${300 + i * 460},${140 + (i % 2) * 60})`} opacity={0.9 * (1 - t)}>
            {Array.from({ length: 12 }, (_, j) => { const a = (j / 12) * Math.PI * 2; return <circle key={j} cx={Math.cos(a) * 90 * t} cy={Math.sin(a) * 90 * t + 20 * t * t} r={4} fill={[R.flame, "#E07A3F", "#9EC5E8", "#F4F6F8"][i]} />; })}
          </g>
        );
      })}
    </g>
  ),
  back: (
    <g>
      <rect x={-1200} y={680} width={4600} height={200} fill="#3C5A86" />
      {Array.from({ length: 30 }, (_, i) => <path key={i} d={`M${-1200 + i * 160},${720 + 10 * Math.sin(f / 30 + i)} q60,-10 120,0`} stroke="#9EC5E8" strokeWidth={4} fill="none" opacity={0.5} />)}
      {/* the stadium bowl */}
      <path d="M240,860 Q240,560 960,540 Q1680,560 1680,860 Z" fill="#E8ECF0" />
      <path d="M320,860 Q330,620 960,606 Q1590,620 1600,860 Z" fill="#C9D3DE" />
      {Array.from({ length: 24 }, (_, i) => <rect key={i} x={340 + i * 52} y={640 + Math.abs(i - 11.5) * 6} width={4} height={220} fill="#A8B4C4" />)}
      {Array.from({ length: 80 }, (_, i) => <circle key={`l${i}`} cx={360 + rand(i, 3) * 1200} cy={660 + rand(i, 4) * 180} r={3} fill="#FFF4D0" opacity={0.4 + 0.6 * Math.abs(Math.sin(f / 7 + i))} />)}
      <rect x={-1200} y={860} width={4600} height={600} fill="#2A3A5A" />
    </g>
  ),
  mid: (
    <g>
      {/* the torch cauldron on a tall arch */}
      <g transform="translate(1820,900)">
        <path d="M-60,0 Q-40,-300 0,-420 Q40,-300 60,0 Z" fill="#E8ECF0" />
        <path d="M-70,-420 L70,-420 L50,-470 L-50,-470 Z" fill="#C9D3DE" />
        {[0, 1, 2].map((i) => <ellipse key={i} cx={8 * Math.sin(f / 5 + i)} cy={-520 - i * 30} rx={50 - i * 12} ry={80 - i * 16} fill={[R.flame, "#F29A3F", "#FFF0C0"][i]} />)}
        <Bloom id={`${id}-fl`} x={0} y={-540} r={300} color={R.flame} o={0.55} />
      </g>
    </g>
  ),
});

/** Kyiv's square at night: tents, a column, smoke, blue-and-yellow flags. */
const maidan = (f: number, id: string): Planes => ({
  bg: "#141828",
  far: (
    <g>
      <VGrad id={`${id}-s`} y={-700} h={1600} top="#0E1222" bottom="#3C4F76" />
      {Array.from({ length: 10 }, (_, i) => <rect key={i} x={-900 + i * 380} y={260 + 60 * rand(i, 2)} width={340} height={600} fill="#2A3048" />)}
      {Array.from({ length: 10 }, (_, i) => Array.from({ length: 9 }, (_, j) => <rect key={`${i}${j}`} x={-870 + i * 380 + (j % 3) * 100} y={300 + 60 * rand(i, 2) + Math.floor(j / 3) * 100} width={50} height={60} fill="#F2D98C" opacity={rand(i * 9 + j, 3) < 0.4 ? 0.55 : 0.1} />))}
      {/* the column */}
      <rect x={930} y={40} width={60} height={760} fill="#E8E2D6" />
      <rect x={900} y={20} width={120} height={30} fill="#E8E2D6" />
      <path d="M940,20 Q960,-80 980,20 Z" fill={R.flame} />
      {Array.from({ length: 6 }, (_, k) => {
        const t = ((f * 0.5 + k * 60) % 360) / 360;
        return <circle key={k} cx={1400 + t * 160 + 40 * Math.sin(k)} cy={740 - t * 520} r={60 + t * 160} fill="#4A4A54" opacity={0.4 * (1 - t)} />;
      })}
    </g>
  ),
  back: (
    <g>
      <FlagDefs />
      <rect x={-1200} y={780} width={4600} height={700} fill="#2A2E3E" />
      {Array.from({ length: 9 }, (_, i) => (
        <g key={i} transform={`translate(${-300 + i * 300},${820 + (i % 2) * 30})`}>
          <path d="M-110,0 L0,-120 L110,0 Z" fill={["#5A7A9A", "#7A8A5A", "#9A7A5A", "#6A6A8A"][i % 4]} />
          <path d="M0,-120 L110,0 L40,0 Z" fill="#000" opacity={0.2} />
          <Bloom id={`${id}-t${i}`} x={0} y={-30} r={120} color={R.flame} o={0.25} />
        </g>
      ))}
      {[200, 760, 1260, 1720].map((x, i) => (
        <g key={x} transform={`translate(${x},${780})`}>
          <rect x={-3} y={-320} width={6} height={320} fill="#9AA0AA" />
          <g transform="translate(3,-320)"><FlagCloth id="ua" w={150} h={100} wave={0.35} phase={f / 18 + i} /></g>
        </g>
      ))}
    </g>
  ),
  mid: (
    <g>
      <rect x={-1400} y={940} width={5200} height={700} fill="#1E2232" />
      {Array.from({ length: 3 }, (_, j) => (
        <g key={j} transform={`translate(-600,${960 + j * 40})`}>
          <CitizenGrid f={f} cols={30} rows={1} dx={110} dy={0} s={0.7 + j * 0.12} seed={40 + j * 7} color={() => "#2A3048"} o={() => 0.95} />
        </g>
      ))}
      {Array.from({ length: 8 }, (_, i) => <path key={i} d={`M${-400 + i * 380},940 l40,-30 l60,10 l40,-40 l30,60`} stroke="#5A5048" strokeWidth={16} fill="none" strokeLinejoin="round" />)}
    </g>
  ),
});

const Helicopter: React.FC<{ f: number; s?: number }> = ({ f, s = 1 }) => (
  <g transform={`scale(${s})`}>
    <ellipse cx={0} cy={10} rx={300} ry={20} fill={P.contact} opacity={0.35} />
    <rect x={-160} y={-30} width={320} height={14} rx={6} fill="#2A2E36" />
    {[-90, 90].map((x) => <rect key={x} x={x - 6} y={-60} width={12} height={36} fill="#2A2E36" />)}
    <path d="M-200,-60 Q-200,-200 -40,-210 L80,-210 Q160,-200 170,-120 L170,-60 Z" fill="#E8ECF0" />
    <path d="M170,-140 L420,-160 L430,-120 L170,-90 Z" fill="#E8ECF0" />
    <rect x={400} y={-220} width={20} height={90} rx={6} fill="#2F5D8A" />
    <path d="M-170,-120 Q-160,-190 -60,-190 L-60,-120 Z" fill="#9EC5E8" />
    <rect x={-200} y={-110} width={370} height={20} fill="#2F5D8A" />
    <rect x={-10} y={-240} width={20} height={30} fill="#2A2E36" />
    <g transform="translate(0,-240)">
      <rect x={-380 * Math.abs(Math.cos(f / 1.5))} y={-6} width={760 * Math.abs(Math.cos(f / 1.5))} height={12} rx={6} fill="#2A2E36" opacity={0.8} />
      <ellipse cx={0} cy={0} rx={380} ry={18} fill="#2A2E36" opacity={0.15} />
    </g>
  </g>
);

const ArmyTruck: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <ellipse cx={0} cy={8} rx={330} ry={20} fill={P.contact} opacity={0.4} />
    <rect x={-300} y={-260} width={400} height={200} rx={20} fill="#4E5A3A" />
    <path d="M-300,-260 Q-100,-300 100,-260 L100,-240 L-300,-240 Z" fill="#5E6A48" />
    <path d="M110,-200 L230,-200 L300,-130 L300,-60 L110,-60 Z" fill="#56603F" />
    <path d="M140,-186 L220,-186 L270,-130 L140,-130 Z" fill="#9EB4C4" />
    <rect x={-310} y={-70} width={620} height={30} rx={8} fill="#3A4430" />
    {[-200, -80, 220].map((x) => <g key={x}><circle cx={x} cy={-30} r={44} fill="#1E1E24" /><circle cx={x} cy={-30} r={16} fill="#5A6070" /></g>)}
    <rect x={250} y={-70} width={60} height={26} rx={4} fill="#3A4430" />
  </g>
);

const warshipsBay = (f: number, id: string): Planes => ({
  bg: "#6E86A6",
  far: (
    <g>
      <VGrad id={`${id}-s`} y={-700} h={1500} top="#5E7A9E" bottom="#E8EEF2" />
      <path d="M-1200,520 Q-500,300 200,420 Q800,260 1400,400 Q2100,280 3400,440 L3400,760 L-1200,760 Z" fill="#9AAA8A" />
      {Array.from({ length: 60 }, (_, i) => {
        const x = -900 + rand(i, 2) * 3600, y = 380 + rand(i, 3) * 260;
        return <g key={i}><rect x={x} y={y} width={60 + 40 * rand(i, 4)} height={50} fill="#F4F0E6" /><rect x={x} y={y - 14} width={60 + 40 * rand(i, 4)} height={16} fill="#B85A4A" /></g>;
      })}
    </g>
  ),
  back: (
    <g>
      <rect x={-1200} y={700} width={4600} height={800} fill="#4E6A8A" />
      {Array.from({ length: 24 }, (_, i) => <path key={i} d={`M${-1100 + i * 200 + ((f * 0.4) % 200)},${760 + (i % 4) * 50} q40,-8 80,0`} stroke="#9EB4C8" strokeWidth={4} fill="none" opacity={0.5} />)}
      {[[-200, 780, 0.7], [600, 820, 0.85], [1400, 790, 0.75], [2100, 830, 0.9]].map(([x, y, s], i) => (
        <g key={i} transform={`translate(${x},${y + 4 * Math.sin(f / 30 + i)}) scale(${s})`}>
          <path d="M-320,0 L340,0 L300,60 L-280,60 Z" fill="#6E7680" />
          <rect x={-200} y={-70} width={260} height={70} fill="#8A929C" />
          <rect x={-120} y={-150} width={110} height={80} fill="#8A929C" />
          <rect x={-70} y={-250} width={10} height={100} fill="#5A626C" />
          <rect x={100} y={-40} width={140} height={40} fill="#7A828C" />
          <rect x={220} y={-30} width={120} height={10} fill="#5A626C" />
          <path d="M-320,60 L300,60" stroke="#E8ECF0" strokeWidth={4} opacity={0.5} />
        </g>
      ))}
    </g>
  ),
});

/** Donbas-style steppe: slag-heap cones, smoke plumes; no people. */
export const steppe = (f: number, id: string): Planes => ({
  bg: "#4A3A3A",
  far: (
    <g>
      <VGrad id={`${id}-s`} y={-700} h={1600} top="#3A3048" bottom="#C98A5A" />
      {[[-200, 620, 420], [500, 640, 300], [1300, 600, 500], [2100, 640, 340]].map(([x, y, h], i) => <path key={i} d={`M${x - h * 1.3},${y + 80} L${x},${y + 80 - h} L${x + h * 1.3},${y + 80} Z`} fill={shade("#5A4A4A", -0.05 * i)} />)}
      {[300, 1100, 1700].map((x, i) => Array.from({ length: 7 }, (_, k) => {
        const t = ((f * 0.45 + k * 45 + i * 20) % 315) / 315;
        return <circle key={`${i}${k}`} cx={x + t * 260 + 30 * Math.sin(k * 2 + i)} cy={700 - t * 560} r={50 + t * 180} fill="#3A3438" opacity={0.42 * (1 - t)} />;
      }))}
    </g>
  ),
  back: (
    <g>
      <path d="M-1200,720 Q0,660 1200,700 Q2400,740 3400,690 L3400,1400 L-1200,1400 Z" fill="#8A7A4A" />
      {Array.from({ length: 40 }, (_, i) => <path key={i} d={`M${-1100 + i * 115},${760 + 30 * rand(i, 2)} l10,-30 l10,30`} stroke="#6A5A3A" strokeWidth={4} fill="none" />)}
      {Array.from({ length: 8 }, (_, i) => <rect key={`p${i}`} x={-800 + i * 520} y={560} width={10} height={160} fill="#4A3A2A" />)}
      <path d={`M-800,580 ${Array.from({ length: 8 }, (_, i) => `Q${-540 + i * 520},620 ${-280 + i * 520},580`).join(" ")}`} stroke="#3A2A20" strokeWidth={3} fill="none" />
    </g>
  ),
  mid: <path d="M-1400,900 Q960,860 3800,920 L3800,1600 L-1400,1600 Z" fill="#7A6A3A" />,
});

export const Crate: React.FC<{ s?: number; color?: string; seed?: number }> = ({ s = 1, color = "#A8743A", seed = 1 }) => (
  <g transform={`scale(${s})`}>
    <rect x={-160} y={-220} width={320} height={220} rx={8} fill={color} />
    {[0, 1, 2].map((i) => <rect key={i} x={-160} y={-210 + i * 72} width={320} height={10} fill={shade(color, -0.2)} />)}
    <path d="M-160,-220 L160,0 M160,-220 L-160,0" stroke={shade(color, -0.15)} strokeWidth={16} />
    <rect x={-70} y={-150} width={140} height={60} rx={6} fill="#F2E3C6" opacity={0.85} />
    <path d={`M-50,-120 l${30 + 20 * rand(seed, 2)},0 M-50,-104 l60,0`} stroke="#3A2A1E" strokeWidth={6} />
  </g>
);

const Padlock: React.FC<{ s?: number; shut?: number }> = ({ s = 1, shut = 1 }) => (
  <g transform={`scale(${s})`}>
    <path d={`M-40,-50 L-40,${-110 - 30 * (1 - shut)} Q-40,${-160 - 30 * (1 - shut)} 0,${-160 - 30 * (1 - shut)} Q40,${-160 - 30 * (1 - shut)} 40,${-110 - 30 * (1 - shut)} L40,-50`} stroke="#9AA0AA" strokeWidth={18} fill="none" />
    <rect x={-70} y={-60} width={140} height={110} rx={16} fill={G.brass} />
    <circle cx={0} cy={-10} r={14} fill="#3A2A1E" />
    <rect x={-5} y={-4} width={10} height={30} fill="#3A2A1E" />
  </g>
);

/** Crimea (approximate outline, lon/lat) for the annexation hatch. */
const CRIMEA: LL[] = [[32.48, 45.35], [33.2, 45.95], [33.7, 46.15], [34.4, 45.95], [35.0, 45.7], [35.4, 45.42], [35.8, 45.45], [36.6, 45.4], [36.45, 45.05], [35.4, 45.0], [35.1, 44.8], [34.4, 44.68], [34.15, 44.5], [33.75, 44.39], [33.5, 44.6], [33.6, 44.95], [33.36, 45.2], [32.9, 45.3]];

// ------------------------------------------------------------------ beats
export const CH10: Beats = {
  // the tandem wobbles to a stop; he climbs off the front
  s124: (lf, { dur }) => {
    const slow = tween(lf, 0, 70, 0, 1, E.outCubic);
    const scroll = 7 * (lf - 35 * slow * slow);
    const S = road(lf, "rd124", scroll);
    const k = drift(dur, [960, 720, 1.22], [1060, 700, 1.15]);
    const bx = 960, by = 1030;
    const wob = 4 * Math.sin(lf / 4) * (1 - clamp((lf - 60) / 40));
    const off = tween(lf, 50, 90, 0, 1, E.inOutCubic);
    const a = scroll / 90;
    return (
      <Shot f={lf} k={k} id="rd124" bg={S.bg} far={S.far} back={S.back} mid={S.mid}>
        <g transform={`translate(${bx},${by}) rotate(${wob},0,0)`}>
          <ellipse cx={0} cy={8} rx={420} ry={18} fill={P.contact} opacity={0.35} />
          <g transform="translate(-300,-90)"><Wheel r={90} a={a} /></g>
          <g transform="translate(320,-90)"><Wheel r={90} a={a} /></g>
          <path d="M-300,-90 L-180,-250 L120,-250 L320,-90 M-180,-250 L-60,-90 L200,-250 M-60,-90 L120,-250" stroke={G.red} strokeWidth={14} fill="none" strokeLinejoin="round" />
          <path d="M200,-250 L230,-340 L290,-340" stroke="#3A3A40" strokeWidth={12} fill="none" strokeLinecap="round" />
          {[-200, 110].map((sx) => <rect key={sx} x={sx - 40} y={-290} width={80} height={20} rx={10} fill="#2A2A30" />)}
          <rect x={-360} y={-520} width={6} height={430} fill="#9AA0AA" />
          <g transform="translate(-354,-520)">
            <path d="M0,0 L230,10 L230,68 L0,74 Z" fill={G.blue} />
            <Word x={115} y={50} text="president" size={30} weight={700} color="#F4F0E6" />
          </g>
          <PillCharacter d={MEDVEDEV} f={lf} x={-200} y={-150} scale={0.95} sit={1} shadow={false} act={{ seed: 1241, expr: [[0, "happy"], [40, "nervous"]], gest: [[0, "clasp"], [50, "hold"]], turn: [[0, 0.4]], look: [[0, 0.8, 0], [60, 0.9, -0.2]] }} />
        </g>
        <PillCharacter d={P7} f={lf} x={bx + 130 + 300 * off} y={by - 150 * (1 - off)} scale={1.0} sit={1 - off} shadow={off > 0.8} act={{ seed: 1242, expr: [[0, "neutral"], [60, "scheming"]], gest: [[0, "type"], [50, "rest"]], turn: [[0, 0.6], [80, -0.3]], look: [[0, 0.9, 0], [80, -0.7, 0]] }} />
      </Shot>
    );
  },

  // September 2011: the congress stage, he raises a hand; the other man claps
  s125: (lf, { dur }) => {
    const k = drift(dur, [960, 600, 1.12], [960, 590, 1.22]);
    const clap = (i: number) => (Math.floor((lf - 20 + i) / 9) % 2 ? "clasp" : "present");
    return (
      <Shot f={lf} k={k} id="cg125" bg="#1A2240"
        far={
          <g>
            <VGrad id="cg125-w" y={-700} h={1700} top="#141A34" bottom="#2F4A86" />
            {Array.from({ length: 5 }, (_, i) => <rect key={i} x={-1200} y={60 + i * 80} width={4600} height={30} fill={["#F4F0E6", "#2F5DA8", "#C0392B", "#F4F0E6", "#2F5DA8"][i]} opacity={0.18} />)}
            <Bloom id="cg125-s" x={960} y={200} r={1100} color="#FFE7B8" o={0.25} />
          </g>
        }
        back={
          <g>
            <g transform="translate(400,180)"><rect x={-10} y={-10} width={300} height={240} rx={14} fill="#0E1428" /><YearCard year="2011" sub="september" w={280} h={220} color={G.red} /></g>
            <rect x={-1200} y={900} width={4600} height={600} fill="#22305A" />
            <rect x={-1200} y={900} width={4600} height={10} fill="#9EC5F0" opacity={0.5} />
          </g>
        }>
        <PillCharacter d={P7} f={lf} x={960} y={920} scale={1.15} act={{ seed: 1251, expr: [[0, "proud"]], gest: [[0, "rest"], [30, "raise"], [150, "present"]], look: [[0, 0, -0.1]], talk: [[160, dur - 10]] }} />
        <g transform="translate(960,930)"><GlassLectern s={0.9} mic={false} /></g>
        <PillCharacter d={MEDVEDEV} f={lf} x={1450} y={920} scale={1.05} facing={-1} act={{ seed: 1252, expr: [[0, "happy"]], gest: Array.from({ length: 14 }, (_, i) => [i * 18 + 20, clap(i)] as [number, "clasp" | "present"]), look: [[0, -0.8, 0]], turn: [[0, -0.35]] }} />
      </Shot>
    );
  },

  // December 2011: a ballot under a magnifying glass
  s126: (lf, { dur }) => {
    const S = deskTop(lf, "dt126", { wood: "#5A4434", leather: "#2E3A4A" });
    const k = drift(dur, [960, 540, 1.05], [960, 540, 1.12]);
    const mx = tween(lf, 10, dur - 20, 820, 1120, E.inOutSine), my = tween(lf, 10, dur - 20, 380, 760, E.inOutSine);
    const bx = 700, by = 200;
    const ballot = <g transform={`translate(${bx},${by})`}><Ballot smudge /></g>;
    return (
      <Shot f={lf} k={k} id="dt126" bg={S.bg} far={S.far} back={S.back}>
        {ballot}
        <g transform={`translate(1440,160) rotate(6)`}><Sheet w={300} h={380} lines={9} seed={6} /></g>
        <g transform={`translate(${mx},${my})`}>
          <Magnifier r={170} id="mg126" cx={mx} cy={my}>{ballot}</Magnifier>
        </g>
        <InsertHand x={mx + 290} y={my + 320} rot={-40} sleeve={R.dusk} cuff={R.snow} shape="fist" s={0.8} />
      </Shot>
    );
  },

  // tens of thousands in the snow, white ribbons and balloons
  "s126.tens": (lf, { dur }) => {
    const S = snowSquare(lf, "sq126");
    const k = drift(dur, [960, 520, 1.0], [1020, 540, 1.08]);
    return (
      <Shot f={lf} k={k} id="sq126" bg={S.bg} far={S.far} back={S.back} air={<SnowFall f={lf} n={70} seed={21} o={0.7} />}>
        {Array.from({ length: 10 }, (_, i) => {
          const y = 600 - ((lf * (0.8 + rand(i, 3) * 0.6) + i * 70) % 700);
          const x = 100 + i * 180 + 30 * Math.sin(lf / 30 + i);
          return (
            <g key={i}>
              <path d={`M${x},${y + 40} q10,40 0,90`} stroke="#E8ECF0" strokeWidth={2} fill="none" />
              <ellipse cx={x} cy={y} rx={30} ry={38} fill="#F4F6F8" />
              <ellipse cx={x - 10} cy={y - 12} rx={8} ry={12} fill="#FFFFFF" />
            </g>
          );
        })}
      </Shot>
    );
  },

  // March 2012: the measured walk down the gilded corridor
  s127: (lf, { dur }) => {
    const S = corridor(lf, "cr127", { arches: [2400] });
    const w = stroll(lf, 0, dur, 200, 1500, 130);
    const k = path([[0, 520, 640, 1.25], [dur, 1500, 620, 1.3, E.inOutSine]]);
    return (
      <Shot f={lf} k={k} id="cr127" bg={S.bg} far={S.far} back={<g>{S.back}<g transform="translate(1720,330)"><rect x={-160} y={-140} width={320} height={260} rx={12} fill="#5A2A22" /><g transform="translate(-140,-120)"><YearCard year="2012" w={280} h={220} color={G.red} /></g></g></g>} mid={S.mid} near={S.near}>
        <PillCharacter d={P7} f={lf} x={w.x} y={930} scale={1.05} walk={w.walk} act={{ seed: 1271, expr: [[0, "proud"]], gest: [[0, "rest"]], turn: [[0, 0.5]], look: [[0, 0.9, 0]] }} />
      </Shot>
    );
  },

  // a bench vice tightens on a megaphone
  "s127.and": (lf, { dur }) => {
    const S = deskTop(lf, "dt127", { wood: "#4A4E56", leather: "#3A3E46", light: "#DDE6F0" });
    const t = tween(lf, 6, dur, 0, 1, E.inOutSine);
    const k = drift(dur, [960, 560, 1.0], [980, 560, 1.08]);
    return (
      <Shot f={lf} k={k} id="dt127" bg={S.bg} far={S.far} back={S.back}>
        <g transform="translate(860,540)">
          <Megaphone squash={t} />
          <Vise t={t} gap={420} />
        </g>
      </Shot>
    );
  },

  // the vice crushes a newspaper and a folder stamped "foreign agent"
  "s127.foreignfunded": (lf, { dur }) => {
    const S = deskTop(lf, "dt127b", { wood: "#4A4E56", leather: "#3A3E46", light: "#DDE6F0" });
    const t = tween(lf, 0, dur - 10, 0.3, 1, E.inOutCubic);
    const k = shaken(drift(dur, [960, 540, 1.15], [960, 540, 1.22]), lf, dur - 30, 6, 16);
    const sq = 1 - 0.28 * t;
    return (
      <Shot f={lf} k={k} id="dt127b" bg={S.bg} far={S.far} back={S.back}>
        <g transform="translate(900,560)">
          <g transform={`scale(${sq},1)`}>
            <g transform="translate(-60,-200) rotate(-4)">
              <rect x={-170} y={0} width={340} height={420} fill="#E8E4DA" />
              <rect x={-150} y={20} width={300} height={44} fill="#3A3E46" />
              {Array.from({ length: 8 }, (_, i) => <rect key={i} x={-150} y={90 + i * 36} width={i % 3 === 0 ? 300 : 140} height={14} fill="#A8A296" />)}
              <rect x={10} y={126} width={140} height={120} fill="#B8B2A6" />
            </g>
            <g transform="translate(80,-150) rotate(5)">
              <rect x={-150} y={0} width={300} height={360} rx={8} fill="#C9A86A" />
              <rect x={-150} y={-20} width={120} height={30} rx={6} fill="#C9A86A" />
              <g transform="translate(-10,200)"><StampMark text="foreign agent" w={280} size={24} rot={-12} /></g>
            </g>
          </g>
          <Vise t={0.6 + 0.4 * t} gap={760} />
        </g>
      </Shot>
    );
  },

  // February 2014: Sochi on the Black Sea
  s128: (lf, { dur }) => {
    const v = gview(lf, [[0, 37, 54, 1000], [Math.round(dur * 0.8), 39.7, 43.8, 3000]]);
    return (
      <Globe f={lf} {...v} id="g-s128" edge={0.5}
        pins={[{ at: PLACE.sochi, t: 60, label: "sochi", label2: "february 2014", t2: 86, flag: "ru", side: 1 }]} />
    );
  },

  // the seaside stadium, torch and fireworks (no rings, no logos)
  "s128.olympics": (lf, { dur }) => {
    const S = stadium(lf, "sd128");
    const k = drift(dur, [960, 560, 1.0], [1100, 540, 1.08]);
    return <Shot f={lf} k={k} id="sd128" bg={S.bg} far={S.far} back={S.back} mid={S.mid} air={<SnowFall f={lf} n={30} seed={23} o={0.5} />} />;
  },

  // the globe drifts west from Sochi to Kyiv
  s129: (lf, { dur }) => {
    const v = gview(lf, [[0, 39.7, 43.8, 3000], [Math.round(dur * 0.85), 32, 48, 2600]], E.inOutSine);
    return (
      <Globe f={lf} {...v} id="g-s129" edge={0.5}
        arcs={[{ from: PLACE.sochi, to: PLACE.kyiv, t0: 4, t1: 70 }]}
        pins={[{ at: PLACE.sochi, t: -40, label: "sochi", side: 1 }, { at: PLACE.kyiv, t: 60, label: "kyiv", flag: "ua", side: -1 }]} />
    );
  },

  // Kyiv's square at night: tents, smoke, flags
  "s129.protests": (lf, { dur }) => {
    const S = maidan(lf, "md129");
    const k = drift(dur, [960, 560, 1.0], [960, 580, 1.1]);
    return <Shot f={lf} k={k} id="md129" bg={S.bg} far={S.far} back={S.back} mid={S.mid} air={<g><Embers f={lf} n={40} /><SnowFall f={lf} n={20} seed={29} o={0.4} /></g>} />;
  },

  // Viktor Yanukovych hurries from a palace door toward a helicopter
  "s129.viktor": (lf, { dur, T }) => {
    const w = stroll(lf, -10, dur + 30, 760, 1240, 110);
    const sc = 1.0;
    const k = drift(dur, [1000, 640, 1.3], [1080, 640, 1.34]);
    const hd = pillHead(YANUKOVYCH, w.x, 940, sc);
    const tV = Math.max(4, T.find(129, "viktor") - 0);
    return (
      <Shot f={lf} k={k} id="vk129" bg="#2A3048"
        far={<g><VGrad id="vk129-s" y={-700} h={1600} top="#1E2440" bottom="#8A96B4" /></g>}
        back={
          <g>
            <rect x={-200} y={200} width={1000} height={740} fill="#E8E2D6" />
            {Array.from({ length: 5 }, (_, i) => <rect key={i} x={-160 + i * 200} y={260} width={50} height={680} fill="#F4F0E6" />)}
            <path d="M-240,210 L300,60 L840,210 Z" fill="#D9D2C2" />
            <rect x={560} y={600} width={160} height={340} fill="#5A3B2A" />
            <rect x={-1200} y={940} width={4600} height={600} fill="#7A8A7A" />
            <g transform="translate(1700,940) scale(0.9)"><Helicopter f={lf} /></g>
          </g>
        }>
        <PillCharacter d={YANUKOVYCH} f={lf} x={w.x} y={940} scale={sc} walk={w.walk} act={{ seed: 1291, expr: [[0, "nervous"]], gest: [[0, "rest"]], turn: [[0, 0.5], [30, -0.5], [60, 0.4]], look: [[0, 0.8, 0], [28, -0.9, 0], [60, 0.8, 0]] }} />
        <Callout f={lf} at={tV} text="viktor yanukovych" x={hd.wx} y={hd.wy} r={hd.r} side={1} z={zAt(k, tV)} tone="light" size={52} />
      </Shot>
    );
  },

  // his eyes snap open; a chess piece slides hard
  s130: (lf, { dur }) => {
    const snap = 42;
    const hd = pillHead(P7, 960, 1500, 2.4);
    const k = shaken(path([[0, hd.wx, hd.wy, 2.1], [snap - 2, hd.wx, hd.wy, 2.25], [snap + 10, 960, 2380, 1.0, E.inOutCubic], [dur, 960, 2380, 1.04]]), lf, snap + 26, 14, 20);
    const slide = tween(lf, snap + 14, snap + 26, 0, 1, E.inQuint);
    return (
      <Shot f={lf} k={k} id="ch130" bg="#141018" far={<g><rect x={-1200} y={-800} width={4600} height={4000} fill="#1E1824" /><Bloom id="ch130-l" x={960} y={900} r={1200} color="#C98A5A" o={0.25} /></g>}>
        <PillCharacter d={P7} f={lf} x={960} y={1500} scale={2.4} act={{ seed: 1301, expr: [[0, "tired"], [snap - 6, "angry"]], gest: [[0, "clasp"]], look: [[0, 0, 0.3], [snap - 6, 0, 0]] }} />
        <g transform="translate(960,2420)">
          <Chessboard size={130} persp={0.4} />
          <g transform={`translate(${-260 + 390 * slide},${-60 - 52 * slide})`}><Piece kind="king" color="#B23A48" s={1.1} /></g>
          <g transform="translate(260,-120)"><Piece kind="pawn" color="#E8E2D6" s={0.9} /></g>
          <g transform="translate(-130,60)"><Piece kind="pawn" color="#E8E2D6" s={0.9} /></g>
          {slide > 0 && slide < 1 && <path d={`M${-260},-60 L${-260 + 390 * slide - 80},${-60 - 52 * slide}`} stroke="#F4F0E6" strokeWidth={10} opacity={0.4} strokeLinecap="round" />}
        </g>
      </Shot>
    );
  },

  // unmarked troops at a parliament door; a truck without plates
  s131: (lf, { dur }) => {
    const k = drift(dur, [960, 620, 1.15], [1000, 620, 1.22]);
    return (
      <Shot f={lf} k={k} id="cr131" bg="#9AAAC0"
        far={<g><VGrad id="cr131-s" y={-700} h={1500} top="#7F93AB" bottom="#E0E6EC" /></g>}
        back={
          <g>
            <rect x={200} y={180} width={1520} height={760} fill="#E8E4DA" />
            {Array.from({ length: 10 }, (_, i) => <rect key={i} x={260 + i * 150} y={250} width={60} height={690} fill="#F6F2E8" />)}
            <rect x={160} y={150} width={1600} height={50} fill="#D9D2C2" />
            <rect x={860} y={600} width={200} height={340} fill="#5A3B2A" />
            <rect x={950} y={-60} width={8} height={220} fill="#9AA0AA" />
            <rect x={-1200} y={940} width={4600} height={600} fill="#9A9488" />
            {Array.from({ length: 12 }, (_, i) => <rect key={`s${i}`} x={160 + i * 140} y={940 + (i % 2) * 6} width={120} height={8} fill="#B8B2A6" />)}
          </g>
        }>
        <g transform="translate(1500,1000)"><ArmyTruck s={0.85} /></g>
        {[780, 1140].map((x, i) => (
          <PillCharacter key={i} d={SOLDIER} f={lf} x={x} y={960} scale={0.95} act={{ seed: 1311 + i, expr: [[0, "neutral"]], gest: [[0, "hold"]], look: [[0, 0, 0]] }} />
        ))}
      </Shot>
    );
  },

  // a bay of grey warships under a white city on hills
  "s131.home": (lf, { dur }) => {
    const S = warshipsBay(lf, "wb131");
    const k = drift(dur, [960, 560, 1.0], [1060, 560, 1.06]);
    return <Shot f={lf} k={k} id="wb131" bg={S.bg} far={S.far} back={S.back} air={<Motes2 f={lf} n={10} o={0.2} />} />;
  },

  // March 2014: a referendum box under a magnifying glass
  s132: (lf, { dur }) => {
    const S = deskTop(lf, "dt132", { wood: "#5A4434", leather: "#3A3446" });
    const k = drift(dur, [960, 540, 1.05], [960, 540, 1.12]);
    const mx = tween(lf, 10, dur - 20, 760, 1080, E.inOutSine), my = tween(lf, 10, dur - 20, 480, 600, E.inOutSine);
    const box = (
      <g transform="translate(960,560)">
        <rect x={-300} y={-220} width={600} height={440} rx={10} fill="#C9E0F0" opacity={0.55} />
        <rect x={-300} y={-260} width={600} height={50} rx={8} fill="#5A6070" />
        <rect x={-90} y={-250} width={180} height={18} rx={6} fill="#1E1E24" />
        {Array.from({ length: 9 }, (_, i) => <rect key={i} x={-260 + (i % 5) * 110} y={60 + Math.floor(i / 5) * 70 + 10 * rand(i, 2)} width={90} height={60} rx={4} fill="#F6F2E8" transform={`rotate(${(rand(i, 3) - 0.5) * 40},${-215 + (i % 5) * 110},${90 + Math.floor(i / 5) * 70})`} />)}
        <rect x={-300} y={-220} width={600} height={440} rx={10} fill="none" stroke="#9EB4C8" strokeWidth={8} />
        <g transform="translate(0,-40)"><Word x={0} y={0} text="2014" size={64} weight={800} color="#2E3A4A" /></g>
      </g>
    );
    return (
      <Shot f={lf} k={k} id="dt132" bg={S.bg} far={S.far} back={S.back}>
        {box}
        <g transform={`translate(${mx},${my})`}><Magnifier r={160} id="mg132" cx={mx} cy={my}>{box}</Magnifier></g>
        <InsertHand x={mx + 280} y={my + 310} rot={-40} sleeve={R.dusk} cuff={R.snow} shape="fist" s={0.8} />
      </Shot>
    );
  },

  // a world assembly raises red voting cards
  "s132.rejected": (lf, { dur }) => {
    const S = parliament(lf, "as132", { mode: "front", wall: "#3A4A5A", card: "#C0392B", raise: (j, x) => (rand(Math.round(x / 50), j + 40) < 0.72 ? clamp((lf - 10 - Math.abs(x - 960) * 0.02 - (4 - j) * 5) / 16) : 0) });
    const k = drift(dur, [960, 640, 1.08], [960, 620, 1.16]);
    return <Shot f={lf} k={k} id="as132" bg={S.bg} far={S.far} back={S.back} mid={S.mid} />;
  },

  // he signs; behind him the map gains a hatched Crimea (the recognised border unchanged)
  "s132.putin": (lf, { dur }) => {
    const center: LL = [36, 47];
    const scale = 2400;
    const rect: [number, number, number, number] = [260, 40, 1400, 560];
    const h = tween(lf, 30, 90, 0, 1, E.inOutCubic);
    const S = mapWall(lf, "mw132", {
      center, scale, rect, lamp: 0.6,
      extra: (pr) => {
        const pts = CRIMEA.map((p) => pr(p));
        const d = pts.map((p, i) => `${i ? "L" : "M"}${p[0]},${p[1]}`).join(" ") + " Z";
        const c = pr([34.1, 45.2]);
        return (
          <g>
            <defs>
              <pattern id="mw132-h" width={22} height={22} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <rect width={22} height={22} fill="#C0392B" opacity={0.25} />
                <rect width={8} height={22} fill="#9E2A2B" />
              </pattern>
            </defs>
            <g transform={`translate(${(1 - h) * 160},${-(1 - h) * 40})`} opacity={h}>
              <path d={d} fill="url(#mw132-h)" stroke="#9E2A2B" strokeWidth={4} />
            </g>
            <Word x={c[0]} y={c[1] + 110} text="crimea" size={44} weight={800} color="#3A2A1E" o={clamp((lf - 60) / 14)} />
          </g>
        );
      },
    });
    const write = tween(lf, 20, dur - 10, 0, 1);
    const k = drift(dur, [960, 600, 1.05], [960, 590, 1.12]);
    return (
      <Shot f={lf} k={k} id="mw132" bg={S.bg} far={S.far} back={S.back} mid={S.mid}>
        <PillCharacter d={P7} f={lf} x={960} y={1060} scale={0.95} sit={1} act={{ seed: 1321, expr: [[0, "neutral"], [70, "scheming"]], gest: [[0, "type"]], look: [[0, 0, 0.7], [80, 0.2, 0.3]] }} />
        <g transform="translate(960,960)">
          <rect x={-560} y={0} width={1120} height={30} rx={8} fill="#B8963A" />
          <rect x={-540} y={30} width={1080} height={200} fill="#8A6A2A" />
          <g transform="translate(-40,-12)"><rect x={-120} y={-8} width={240} height={14} fill={P.paper} /><rect x={-80} y={-6} width={160 * write} height={4} fill="#1E3A6A" /></g>
        </g>
      </Shot>
    );
  },

  // smoke and embers over the eastern steppe (no people)
  s133: (lf, { dur }) => {
    const S = steppe(lf, "sp133");
    const k = drift(dur, [960, 560, 1.0], [1040, 560, 1.06]);
    return <Shot f={lf} k={k} id="sp133" bg={S.bg} far={S.far} back={S.back} mid={S.mid} air={<Embers f={lf} n={50} />} />;
  },

  // padlocks and chains snap onto trade crates
  s134: (lf, { dur }) => {
    const k = shaken(drift(dur, [960, 600, 1.05], [960, 600, 1.1]), lf, 22, 8, 14);
    const shut = (i: number) => tween(lf, 10 + i * 10, 18 + i * 10, 0, 1, E.inQuint);
    return (
      <Shot f={lf} k={k} id="cr134" bg="#3A3E46"
        far={<g><rect x={-1200} y={-800} width={4600} height={2400} fill="#4A4E58" /><Bloom id="cr134-l" x={960} y={300} r={1100} color="#DDE6F0" o={0.2} /></g>}
        back={<rect x={-1200} y={880} width={4600} height={800} fill="#5A5E66" />}>
        {[0, 1, 2].map((i) => (
          <g key={i} transform={`translate(${520 + i * 440},${900 - (i === 1 ? 230 : 0)})`}>
            <Crate s={1} seed={i} color={["#A8743A", "#8A6A3A", "#B8844A"][i]} />
            <path d="M-170,-150 L170,-70" stroke="#9AA0AA" strokeWidth={14} strokeDasharray="30 10" opacity={shut(i)} />
            <path d="M-170,-70 L170,-150" stroke="#9AA0AA" strokeWidth={14} strokeDasharray="30 10" opacity={shut(i)} />
            <g transform={`translate(0,${-110 - 80 * (1 - shut(i))})`} opacity={clamp(shut(i) * 3)}><Padlock s={0.8} shut={shut(i)} /></g>
          </g>
        ))}
      </Shot>
    );
  },

  // the oil gauge needle falls; a coin rolls into a crack
  "s134.falling": (lf, { dur }) => {
    const needle = tween(lf, 10, dur - 40, -60, 70, E.inOutCubic);
    const coin = tween(lf, 60, dur - 10, 0, 1, E.inCubic);
    const k = drift(dur, [960, 540, 1.0], [960, 560, 1.06]);
    return (
      <Shot f={lf} k={k} id="og134" bg="#5A4430"
        far={<g><VGrad id="og134-s" y={-700} h={1700} top="#5A3E30" bottom="#C98A5A" /></g>}
        back={<g><path d="M-1200,700 Q960,650 3400,720 L3400,1600 L-1200,1600 Z" fill="#8A6A40" /><g transform="translate(1600,700) scale(0.5)"><PumpJack f={lf * 0.3} /></g></g>}
        mid={<g><path d="M-1400,900 L3800,900 L3800,1600 L-1400,1600 Z" fill="#7A5A38" /><path d="M500,900 L560,960 L520,1010 L600,1080 L560,1200" stroke="#2A1E14" strokeWidth={14} fill="none" strokeLinejoin="round" /></g>}>
        <g transform="translate(900,560)">
          <rect x={-330} y={-330} width={660} height={500} rx={40} fill="#3A3E46" />
          <path d="M-260,60 A260,260 0 0 1 260,60" fill="#E8E2D6" />
          <path d="M-260,60 A260,260 0 0 1 -184,-124" stroke="#C0392B" strokeWidth={30} fill="none" />
          <path d="M184,-124 A260,260 0 0 1 260,60" stroke="#5BA05B" strokeWidth={30} fill="none" />
          {Array.from({ length: 11 }, (_, i) => { const a = Math.PI + (i / 10) * Math.PI; return <path key={i} d={`M${Math.cos(a) * 200},${60 + Math.sin(a) * 200} L${Math.cos(a) * 236},${60 + Math.sin(a) * 236}`} stroke="#3A3E46" strokeWidth={6} />; })}
          <g transform={`translate(0,60) rotate(${-needle})`}><path d="M-10,0 L0,-220 L10,0 Z" fill="#1E1E24" /></g>
          <circle cx={0} cy={60} r={24} fill="#1E1E24" />
          <g transform="translate(0,120)"><rect x={-70} y={-24} width={140} height={48} rx={10} fill="#2A2420" /><circle cx={0} cy={0} r={14} fill="#1E1E24" /></g>
        </g>
        <g transform={`translate(${1500 - 960 * coin},${1000 + (coin > 0.9 ? (coin - 0.9) * 1200 : 0)}) rotate(${-coin * 900})`} opacity={1 - clamp((coin - 0.95) * 20)}>
          <circle r={50} fill={G.brass} />
          <circle r={36} fill="none" stroke={shade(G.brass, 0.3)} strokeWidth={6} />
          <rect x={-6} y={-24} width={12} height={48} fill={shade(G.brass, -0.3)} />
        </g>
      </Shot>
    );
  },

  // a stadium rally; the approval meter swings past 80%
  s135: (lf, { dur, T }) => {
    const t80 = Math.max(40, T.find(135, "80") - 10);
    const v = tween(lf, 10, t80 + 10, 40, 83, E.inOutCubic);
    const k = drift(dur, [960, 560, 1.0], [960, 540, 1.08]);
    return (
      <Shot f={lf} k={k} id="rl135" bg="#1E2440"
        far={<g><VGrad id="rl135-s" y={-700} h={1600} top="#141A34" bottom="#3C4F76" /><Bloom id="rl135-b" x={960} y={200} r={1100} color="#FFE7B8" o={0.25} /></g>}
        back={
          <g>
            <FlagDefs />
            {Array.from({ length: 6 }, (_, j) => (
              <g key={j} transform={`translate(-600,${560 + j * 70})`}>
                <CitizenGrid f={lf + j * 3} cols={36} rows={1} dx={90} dy={0} s={0.5 + j * 0.08} seed={70 + j * 5} />
              </g>
            ))}
            {Array.from({ length: 12 }, (_, i) => (
              <g key={`f${i}`} transform={`translate(${-300 + i * 230 + 40 * rand(i, 2)},${600 + (i % 3) * 80})`}>
                <rect x={-2} y={-160} width={4} height={160} fill="#9AA0AA" />
                <g transform="translate(2,-160)"><FlagCloth id="ru" w={90} h={60} wave={0.4} phase={lf / 12 + i} /></g>
              </g>
            ))}
          </g>
        }
        air={<Motes2 f={lf} n={20} o={0.25} />}>
        <g transform="translate(960,440)">
          <rect x={-380} y={-300} width={760} height={460} rx={30} fill="#0E1428" opacity={0.9} />
          <path d="M-280,80 A280,280 0 0 1 280,80" stroke="#3A4A6A" strokeWidth={50} fill="none" />
          <path d="M-280,80 A280,280 0 0 1 280,80" stroke={R.flame} strokeWidth={50} fill="none" strokeDasharray={`${Math.PI * 280 * (v / 100)} 2000`} />
          <g transform={`translate(0,80) rotate(${-90 + 180 * (v / 100)})`}><path d="M-12,0 L0,-250 L12,0 Z" fill="#F4F0E6" /></g>
          <circle cx={0} cy={80} r={22} fill="#F4F0E6" />
          <Word x={0} y={-30} text={`${Math.round(v)}%`} size={96} weight={800} color="#F4F0E6" />
          <Word x={0} y={140} text="approval" size={40} weight={600} color="#C9D3DE" />
        </g>
      </Shot>
    );
  },
};


