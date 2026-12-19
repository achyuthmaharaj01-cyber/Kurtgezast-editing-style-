// Chapter 11, crisis: 2020-2023 (sentences 136-152). Charcoal, ash and burnt orange.
// Sensitive: the war is shown through maps, empty landscapes, machines and objects. No combat
// against people, no casualties; the jet crash is a distant smoke trail over a tree line.
import React from "react";
import { E, clamp, rand, shade, tween } from "../../lib/anim";
import { Beats } from "./beat";
import { OFFICIAL, OFFICER_GREY, P8, PRIGOZHIN, SOLDIER, VOTER } from "./cast";
import { FlagCloth, FlagDefs } from "./flags";
import { Globe, LL, PLACE, gview, mapProjector } from "./globe";
import { CH, P } from "./palette";
import { PillCharacter, pillHead, stroll } from "./rig";
import { Crack, Planes, corridor, crackPaths, deskTop, kremlinExt, mapTable, mapWall, stage } from "./sets";
import { Callout } from "./callout";
import { kremlinOffice, pressRoom } from "./ch05";
import { Tank } from "./ch04";
import { Piece } from "./ch06";
import { Monitor } from "./ch08";
import { conference, GlassLectern } from "./ch09";
import { InsertHand } from "./things";
import { Bloom, Embers, Motes2, RotaryPhone, Sheet, Shot, VGrad, Word, YearCard, drift, path, shaken, zAt } from "./shot";

const C = CH.crisis;
const RO: LL = [39.72, 47.23]; // Rostov-on-Don
const UA_RED = "#C1440E";

// ------------------------------------------------------------------ kit
/** A wall calendar page (origin = centre). */
export const Calendar: React.FC<{ day: string; month: string; year: string; w?: number; color?: string }> = ({ day, month, year, w = 420, color = C.red }) => {
  const h = w * 1.15;
  return (
    <g>
      <rect x={-w / 2 + 12} y={-h / 2 + 16} width={w} height={h} rx={14} fill={P.contact} opacity={0.3} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={14} fill="#F4F0E6" />
      <rect x={-w / 2} y={-h / 2} width={w} height={h * 0.24} rx={14} fill={color} />
      <rect x={-w / 2} y={-h / 2 + h * 0.14} width={w} height={h * 0.1} fill={color} />
      {[-0.25, 0.25].map((t) => <circle key={t} cx={w * t} cy={-h / 2 + 22} r={11} fill={shade(color, -0.35)} />)}
      <Word x={0} y={-h / 2 + h * 0.18} text={year} size={w * 0.13} weight={700} color="#F4F0E6" />
      <Word x={0} y={h * 0.14} text={day} size={w * 0.48} weight={800} color="#2B2B2B" />
      <Word x={0} y={h * 0.36} text={month} size={w * 0.12} weight={700} color="#5A5650" />
    </g>
  );
};

const Gear: React.FC<{ r: number; teeth: number; a: number; color: string }> = ({ r, teeth, a, color }) => (
  <g transform={`rotate(${a})`}>
    {Array.from({ length: teeth }, (_, i) => <rect key={i} x={-r * 0.12} y={-r - r * 0.18} width={r * 0.24} height={r * 0.3} rx={6} fill={color} transform={`rotate(${(i * 360) / teeth})`} />)}
    <circle r={r} fill={color} />
    <circle r={r * 0.72} fill={shade(color, -0.15)} />
    {Array.from({ length: 5 }, (_, i) => <circle key={i} cx={Math.cos((i / 5) * Math.PI * 2) * r * 0.45} cy={Math.sin((i / 5) * Math.PI * 2) * r * 0.45} r={r * 0.13} fill={shade(color, -0.35)} />)}
    <circle r={r * 0.18} fill={shade(color, 0.2)} />
  </g>
);

const Hourglass: React.FC<{ flip: number; sand: number; f: number }> = ({ flip, sand, f }) => (
  <g transform={`rotate(${180 * (1 - flip)})`}>
    <rect x={-170} y={-300} width={340} height={40} rx={12} fill="#6A4A30" />
    <rect x={-170} y={260} width={340} height={40} rx={12} fill="#6A4A30" />
    {[-150, 150].map((x) => <rect key={x} x={x - 10} y={-270} width={20} height={540} rx={8} fill="#8A6A4A" />)}
    <path d="M-120,-260 L120,-260 Q120,-80 16,0 Q120,80 120,260 L-120,260 Q-120,80 -16,0 Q-120,-80 -120,-260 Z" fill="#C9E0F0" opacity={0.45} />
    {/* top sand (drains to sand) */}
    <path d={`M${-100 * (0.3 + 0.7 * sand)},${-60 - 140 * sand} L${100 * (0.3 + 0.7 * sand)},${-60 - 140 * sand} L16,-6 L-16,-6 Z`} fill={C.ember} />
    {/* bottom pile */}
    <path d={`M-110,250 Q0,${250 - 160 * (1 - sand)} 110,250 Z`} fill={C.ember} />
    {flip > 0.95 && sand > 0.6 && <rect x={-3} y={-4} width={6} height={(250 - 160 * (1 - sand)) * (0.6 + 0.4 * Math.abs(Math.sin(f / 3)))} fill={C.ember} opacity={0.8} />}
  </g>
);

/** burnt plain with trench lines and splintered trees (no people). */
const trenches = (f: number, id: string, opt: { sun?: boolean } = {}): Planes => ({
  bg: "#3A3430",
  far: (
    <g>
      <VGrad id={`${id}-s`} y={-700} h={1600} top={opt.sun ? "#7FA6C8" : "#3A3438"} bottom={opt.sun ? "#E8E2C8" : "#A8826A"} />
      {Array.from({ length: 6 }, (_, k) => {
        const t = ((f * 0.4 + k * 50) % 300) / 300;
        return <circle key={k} cx={1400 + t * 220 + 30 * Math.sin(k)} cy={640 - t * 480} r={50 + t * 150} fill="#4A4448" opacity={0.35 * (1 - t)} />;
      })}
    </g>
  ),
  back: (
    <g>
      <path d="M-1200,640 Q0,600 1200,630 Q2400,660 3400,620 L3400,1400 L-1200,1400 Z" fill={opt.sun ? "#8A8A4A" : "#5A4E40"} />
      {Array.from({ length: 14 }, (_, i) => (
        <g key={i} transform={`translate(${-900 + i * 340 + 60 * rand(i, 2)},${640 + 20 * rand(i, 3)})`}>
          <path d={`M-8,0 L-6,-${120 + 60 * rand(i, 4)} L4,-${90 + 40 * rand(i, 5)} L8,0 Z`} fill="#2E2824" />
          <path d={`M0,-70 L${30 + 20 * rand(i, 6)},-110`} stroke="#2E2824" strokeWidth={6} />
        </g>
      ))}
    </g>
  ),
  mid: (
    <g>
      <rect x={-1400} y={800} width={5200} height={800} fill={opt.sun ? "#7A7A40" : "#4A4036"} />
      {[860, 960, 1080].map((y, j) => (
        <g key={j}>
          <path d={`M-1400,${y} ${Array.from({ length: 26 }, (_, i) => `L${-1400 + i * 210},${y + (i % 2 ? 26 : -6) + 10 * rand(i, j)}`).join(" ")}`} stroke="#2A221C" strokeWidth={30 + j * 10} fill="none" strokeLinejoin="round" />
          <path d={`M-1400,${y - 18} ${Array.from({ length: 26 }, (_, i) => `L${-1400 + i * 210},${y - 18 + (i % 2 ? 26 : -6) + 10 * rand(i, j)}`).join(" ")}`} stroke="#6A5A48" strokeWidth={8} fill="none" strokeLinejoin="round" />
        </g>
      ))}
    </g>
  ),
});

const Sunflowers: React.FC<{ f: number; y: number; n: number; s?: number; seed?: number }> = ({ f, y, n, s = 1, seed = 1 }) => (
  <g>
    {Array.from({ length: n }, (_, i) => {
      const x = -1300 + i * (5000 / n) + 30 * rand(i, seed);
      const sw = 3 * Math.sin(f / 40 + i);
      return (
        <g key={i} transform={`translate(${x},${y + 14 * rand(i, seed + 1)}) scale(${s}) rotate(${sw})`}>
          <rect x={-4} y={-120} width={8} height={120} fill="#4E6A2E" />
          <ellipse cx={-18} cy={-60} rx={18} ry={8} fill="#5E7A3A" transform="rotate(-30,-18,-60)" />
          {Array.from({ length: 10 }, (_, k) => <ellipse key={k} cx={0} cy={-150} rx={9} ry={24} fill="#E8B83A" transform={`rotate(${k * 36},0,-128)`} />)}
          <circle cx={0} cy={-128} r={18} fill="#5A3A1E" />
        </g>
      );
    })}
  </g>
);

const AidCrate: React.FC<{ s?: number; ribbon?: boolean }> = ({ s = 1, ribbon = true }) => (
  <g transform={`scale(${s})`}>
    <rect x={-110} y={-150} width={220} height={150} rx={8} fill="#B8935A" />
    <rect x={-110} y={-150} width={220} height={20} fill="#C9A46A" />
    <path d="M-110,-75 L110,-75" stroke="#8A6A3A" strokeWidth={8} />
    {ribbon && <g><rect x={-14} y={-150} width={28} height={150} fill="#2F6FB0" /><rect x={-14} y={-150} width={14} height={150} fill="#F2D16B" /></g>}
  </g>
);

const Shutter: React.FC<{ down: number; color?: string; w?: number; h?: number }> = ({ down, color = "#8A929C", w = 520, h = 520 }) => (
  <g>
    <rect x={-w / 2 - 30} y={-h - 60} width={w + 60} height={60} rx={10} fill="#4A4E58" />
    <clipPath id={`sh-${w}-${h}`}><rect x={-w / 2} y={-h} width={w} height={h} /></clipPath>
    <g clipPath={`url(#sh-${w}-${h})`}>
      <g transform={`translate(0,${-h * (1 - down)})`}>
        <rect x={-w / 2} y={-h} width={w} height={h} fill={color} />
        {Array.from({ length: Math.floor(h / 30) }, (_, i) => <rect key={i} x={-w / 2} y={-h + i * 30} width={w} height={6} fill={shade(color, -0.2)} />)}
        <rect x={-50} y={-30} width={100} height={20} rx={6} fill="#3A3E46" />
      </g>
    </g>
  </g>
);

const Teacup: React.FC<{ f: number; ripple: number }> = ({ f, ripple }) => (
  <g>
    <ellipse cx={0} cy={20} rx={190} ry={40} fill="#E8E2D6" />
    <ellipse cx={0} cy={14} rx={150} ry={28} fill="#D9D2C2" />
    <path d="M-120,-120 L120,-120 Q110,10 0,14 Q-110,10 -120,-120 Z" fill="#F4F0E6" />
    <path d="M120,-90 Q190,-90 180,-40 Q170,0 104,-20" stroke="#F4F0E6" strokeWidth={18} fill="none" />
    <ellipse cx={0} cy={-120} rx={120} ry={26} fill="#E8E2D6" />
    <ellipse cx={0} cy={-116} rx={106} ry={20} fill="#9A5A2A" />
    {[0, 1, 2].map((i) => {
      const t = ((f * 0.05 + i / 3) % 1);
      return <ellipse key={i} cx={0} cy={-116} rx={106 * t} ry={20 * t} fill="none" stroke="#D9A46A" strokeWidth={3} opacity={ripple * (1 - t)} />;
    })}
    <path d="M-100,-100 Q-90,-30 -60,-10" stroke="#C9A441" strokeWidth={6} fill="none" opacity={0.7} />
  </g>
);

const Convoy: React.FC<{ f: number; n: number; dx: number; s: number; color?: string; lights?: boolean }> = ({ f, n, dx, s, color = "#4E5A3A", lights }) => (
  <g>
    {Array.from({ length: n }, (_, i) => (
      <g key={i} transform={`translate(${i * dx},0) scale(${s})`}>
        <ellipse cx={0} cy={8} rx={220} ry={16} fill={P.contact} opacity={0.4} />
        <path d="M-200,-40 L-160,-150 L140,-150 L200,-40 Z" fill={shade(color, (i % 2) * 0.05)} />
        <rect x={-210} y={-60} width={420} height={40} rx={10} fill={shade(color, -0.2)} />
        {[-140, -40, 60, 150].map((x) => <circle key={x} cx={x} cy={-20} r={30} fill="#1E1E24" />)}
        <rect x={-60} y={-190} width={120} height={40} rx={8} fill={shade(color, -0.1)} />
        {lights && <><circle cx={196} cy={-70} r={12} fill="#FFF0C0" /><Bloom id={`cv-${i}`} x={240} y={-70} r={200} color="#FFF0C0" o={0.4 + 0.1 * Math.sin(f / 5 + i)} /></>}
      </g>
    ))}
  </g>
);

// ------------------------------------------------------------------ beats
export const CH11: Beats = {
  // July 2020: an outdoor ballot box, a voter in a mask drops a ballot
  s136: (lf, { dur }) => {
    const drop = tween(lf, 40, 90, 0, 1, E.inCubic);
    const k = drift(dur, [960, 600, 1.15], [960, 590, 1.24]);
    const v = { ...VOTER(160), id: "voterMask" };
    const hd = pillHead(v, 760, 980, 1.1);
    return (
      <Shot f={lf} k={k} id="pb136" bg="#9AB8D0"
        far={<g><VGrad id="pb136-s" y={-700} h={1600} top="#7FA6C8" bottom="#E8EEF0" />{Array.from({ length: 8 }, (_, i) => <rect key={i} x={-800 + i * 420} y={400 + 60 * rand(i, 2)} width={360} height={500} fill="#C9C2B4" />)}</g>}
        back={
          <g>
            <rect x={-1200} y={900} width={4600} height={600} fill="#A8A296" />
            {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M${-600 + i * 600},300 L${-450 + i * 600},300 L${-450 + i * 600},900 L${-600 + i * 600},900 Z`} fill="#6E8A5A" opacity={0.0} />)}
            <g transform="translate(1600,300)"><rect x={-160} y={-130} width={320} height={260} rx={10} fill="#5A6070" /><g transform="translate(-140,-110)"><YearCard year="2020" sub="july" w={280} h={220} color={C.red} /></g></g>
          </g>
        }>
        <g transform="translate(1080,980)">
          <ellipse cx={0} cy={6} rx={170} ry={16} fill={P.contact} opacity={0.4} />
          <rect x={-130} y={-320} width={260} height={320} rx={8} fill="#C9E0F0" opacity={0.6} />
          <rect x={-130} y={-340} width={260} height={30} rx={6} fill="#5A6070" />
          <rect x={-60} y={-334} width={120} height={14} rx={4} fill="#1E1E24" />
          <rect x={-130} y={-320} width={260} height={320} rx={8} fill="none" stroke="#9EB4C8" strokeWidth={6} />
          {Array.from({ length: 6 }, (_, i) => <rect key={i} x={-110 + i * 36} y={-60 - (i % 2) * 20} width={50} height={36} fill="#F6F2E8" transform={`rotate(${(rand(i, 2) - 0.5) * 50},${-85 + i * 36},-40)`} />)}
          <g transform={`translate(${-60 + 60 * drop},${-420 + 120 * drop})`} opacity={drop < 1 ? 1 : 0}><rect x={-30} y={-40} width={60} height={80} rx={4} fill="#F6F2E8" /></g>
        </g>
        <PillCharacter d={v} f={lf} x={760} y={980} scale={1.1} act={{ seed: 1361, expr: [[0, "neutral"]], gest: [[0, "rest"], [20, "present"], [100, "rest"]], look: [[0, 0.8, 0.2]], turn: [[0, 0.4]] }} />
        {/* the face mask, drawn on the head */}
        <g transform={`translate(${hd.wx},${hd.wy + hd.r * 0.35})`}>
          <path d={`M${-hd.r * 0.62},${-hd.r * 0.2} Q0,${-hd.r * 0.32} ${hd.r * 0.62},${-hd.r * 0.2} L${hd.r * 0.55},${hd.r * 0.28} Q0,${hd.r * 0.5} ${-hd.r * 0.55},${hd.r * 0.28} Z`} fill="#A9D6E5" />
          <path d={`M${-hd.r * 0.62},${-hd.r * 0.2} L${-hd.r * 0.92},${-hd.r * 0.3} M${hd.r * 0.62},${-hd.r * 0.2} L${hd.r * 0.92},${-hd.r * 0.3}`} stroke="#E8ECF0" strokeWidth={4} />
        </g>
      </Shot>
    );
  },

  // a thick constitution bristling with amendment tabs
  "s136.constitutional": (lf, { dur }) => {
    const S = deskTop(lf, "dt136", { wood: "#5A3A24", leather: "#2E3A4A" });
    const k = drift(dur, [960, 540, 1.05], [960, 540, 1.12]);
    return (
      <Shot f={lf} k={k} id="dt136" bg={S.bg} far={S.far} back={S.back}>
        <g transform="translate(960,560) rotate(-6)">
          <rect x={-330} y={-400} width={660} height={800} rx={16} fill="#000" opacity={0.25} transform="translate(16,20)" />
          {Array.from({ length: 22 }, (_, i) => {
            const t = clamp((lf - 4 - i * 2.4) / 8);
            const side = i % 2 ? 1 : -1;
            const y = -360 + (i >> 1) * 66;
            return <rect key={i} x={side > 0 ? 300 : -360 - 40 * t} y={y} width={60 + 40 * t} height={40} rx={6} fill={["#C0392B", "#F2D16B", "#2F6FB0", "#5BA05B"][i % 4]} opacity={t > 0 ? 1 : 0} transform={side > 0 ? `translate(${-20 + 40 * t},0)` : undefined} />;
          })}
          <rect x={-320} y={-400} width={640} height={800} rx={16} fill="#7A2420" />
          <rect x={-290} y={-370} width={580} height={740} rx={10} fill="none" stroke="#E9C46A" strokeWidth={6} />
          <circle cx={0} cy={-120} r={90} fill="#E9C46A" opacity={0.9} />
          <Word x={0} y={120} text="constitution" size={58} weight={800} color="#E9C46A" />
          <rect x={-320} y={-400} width={36} height={800} fill="#5A1A18" />
        </g>
      </Shot>
    );
  },

  // the tally meter swings to 78%
  "s136.by": (lf, { dur, T }) => {
    const t78 = Math.max(30, T.find(136, "78") - 6);
    const v = tween(lf, 10, t78 + 10, 0, 78, E.inOutCubic);
    const S = pressRoom(lf, "pr136");
    const k = path([[0, 960, 560, 1.05], [70, 960, 558, 1.07, E.inOutSine], [120, 960, 535, 1.2, E.inOutCubic], [dur, 960, 530, 1.23, E.inOutSine]]);
    return (
      <Shot f={lf} k={k} id="pr136" bg={S.bg} far={S.far} back={S.back}>
        <g transform="translate(960,420)">
          <rect x={-420} y={-300} width={840} height={480} rx={24} fill="#1E2430" />
          <path d="M-300,100 A300,300 0 0 1 300,100" stroke="#3A4250" strokeWidth={54} fill="none" />
          <path d="M-300,100 A300,300 0 0 1 300,100" stroke={C.ember} strokeWidth={54} fill="none" strokeDasharray={`${Math.PI * 300 * (v / 100)} 3000`} />
          <g transform={`translate(0,100) rotate(${-90 + 180 * (v / 100)})`}><path d="M-12,0 L0,-270 L12,0 Z" fill="#F4F0E6" /></g>
          <circle cx={0} cy={100} r={24} fill="#F4F0E6" />
          <Word x={0} y={-10} text={`${Math.round(v)}%`} size={110} weight={800} color="#F4F0E6" />
          <Word x={0} y={160} text="official result" size={38} weight={600} color="#A8B4C4" />
        </g>
        {[[420, OFFICIAL], [1500, OFFICER_GREY]].map(([x, d], i) => (
          <PillCharacter key={i} d={d as typeof OFFICIAL} f={lf} x={x as number} y={1020} scale={1.0} facing={i ? -1 : 1} act={{ seed: 1362 + i, expr: [[0, "neutral"], [t78, "proud"]], gest: [[0, "fold"]], look: [[0, i ? -0.6 : 0.6, -0.4]], turn: [[0, i ? -0.4 : 0.4]] }} />
        ))}
      </Shot>
    );
  },

  // a mechanical term counter rolls back from 4 to 0
  s137: (lf, { dur, T }) => {
    const S = deskTop(lf, "dt137", { wood: "#3A3E46", leather: "#2A2E36", light: "#DDE6F0" });
    const tz = Math.max(20, T.find(137, "zero") - 40);
    const roll = tween(lf, tz, tz + 50, 4, 0, E.inOutCubic);
    const k = drift(dur, [960, 540, 1.2], [960, 540, 1.3]);
    const digit = (v: number) => {
      const base = Math.floor(v), fr = v - base;
      return (
        <g>
          {[base + 1, base, base - 1].map((d, i) => d >= 0 && d <= 9 ? <Word key={d} x={0} y={80 + (i - 1) * 220 + fr * 220} text={`${d}`} size={220} weight={800} color="#F4F0E6" /> : null)}
        </g>
      );
    };
    return (
      <Shot f={lf} k={k} id="dt137" bg={S.bg} far={S.far} back={S.back}>
        <g transform="translate(960,540)">
          <rect x={-380} y={-260} width={760} height={520} rx={40} fill="#5A6070" />
          <rect x={-340} y={-220} width={680} height={440} rx={26} fill="#3A3E46" />
          <clipPath id="dt137-c"><rect x={-130} y={-140} width={260} height={280} rx={18} /></clipPath>
          <rect x={-130} y={-140} width={260} height={280} rx={18} fill="#1E2430" />
          <g clipPath="url(#dt137-c)">{digit(roll)}</g>
          <rect x={-130} y={-140} width={260} height={60} fill="#000" opacity={0.3} />
          <rect x={-130} y={80} width={260} height={60} fill="#000" opacity={0.3} />
          <Word x={0} y={200} text="terms" size={44} weight={700} color="#C9D3DE" />
          <g transform={`translate(420,0) rotate(${(4 - roll) * 180})`}>
            <rect x={-14} y={-14} width={140} height={28} rx={12} fill="#8A98A8" />
            <circle cx={126} cy={0} r={26} fill={C.red} />
            <circle r={30} fill="#5A6070" />
          </g>
        </g>
      </Shot>
    );
  },

  // a corridor of wall calendars to 2036; he walks it
  "s137.letting": (lf, { dur }) => {
    const S = corridor(lf, "cr137", {});
    const w = stroll(lf, 0, dur, 300, 1300, 120);
    const years = [2024, 2026, 2028, 2030, 2032, 2034, 2036];
    const k = path([[0, 700, 600, 1.15], [dur, 1500, 580, 1.2, E.inOutSine]]);
    const cal = (
      <g>
        {years.map((y, i) => (
          <g key={y} transform={`translate(${300 + i * 300},420)`}>
            <rect x={-104} y={-114} width={208} height={190} rx={10} fill="#4A1E1A" />
            <g transform="translate(-90,-100)"><YearCard year={`${y}`} w={180} h={160} color={y === 2036 ? C.red : "#7A6A5A"} /></g>
          </g>
        ))}
      </g>
    );
    return (
      <Shot f={lf} k={k} id="cr137" bg={S.bg} far={S.far} back={<g>{S.back}{cal}</g>} mid={S.mid} near={S.near}>
        <PillCharacter d={P8} f={lf} x={w.x} y={930} scale={1.0} walk={w.walk} act={{ seed: 1371, expr: [[0, "neutral"]], gest: [[0, "rest"]], turn: [[0, 0.5]], look: [[0, 0.9, -0.2]] }} />
      </Shot>
    );
  },

  // alone at the end of a very long white table, a hand on a chess king
  s138: (lf, { dur }) => {
    const S = kremlinOffice(lf, "ko138", { dim: 1 });
    const k = drift(dur, [960, 600, 1.05], [1400, 640, 1.3], E.inOutSine);
    return (
      <Shot f={lf} k={k} id="ko138" bg={S.bg} far={S.far} back={S.back} mid={S.mid}>
        <PillCharacter d={P8} f={lf} x={1560} y={900} scale={0.9} sit={1} act={{ seed: 1381, expr: [[0, "tired"]], gest: [[0, "show"]], look: [[0, -0.5, 0.3]] }} />
        <g>
          <path d="M100,880 L1700,840 L1700,890 L100,960 Z" fill="#F4F2EE" />
          <path d="M100,960 L1700,890 L1700,920 L100,1000 Z" fill="#D8D4CC" />
          {[180, 900, 1600].map((x, i) => <rect key={x} x={x} y={960 - i * 30} width={24} height={140} fill="#C9C2B4" />)}
          <g transform="translate(1420,858) scale(0.4)"><Piece kind="king" color="#E8E2D6" /></g>
        </g>
      </Shot>
    );
  },

  // 24 February 2022, a calendar in cold dawn light
  s139: (lf, { dur }) => {
    const S = deskTop(lf, "dt139", { wood: "#3A3E46", leather: "#2A2E36", light: "#BFD0E0" });
    const k = drift(dur, [960, 540, 1.1], [960, 540, 1.2]);
    return (
      <Shot f={lf} k={k} id="dt139" bg={S.bg} far={S.far} back={S.back} air={<Bloom id="dt139-d" x={1700} y={100} r={900} color="#BFD0E0" o={0.3} />}>
        <g transform="translate(960,560) rotate(-3)"><Calendar day="24" month="february" year="2022" w={460} /></g>
      </Shot>
    );
  },

  // red arrows into Ukraine from the north, east and south (Crimea stays Ukrainian on the map)
  "s139.ordered": (lf, { dur }) => {
    const v = gview(lf, [[0, 32.5, 49.2, 3800], [dur, 33.5, 48.6, 4400]], E.inOutSine);
    const a = (pts: LL[], t0: number) => ({ pts, t0, t1: t0 + 60, color: UA_RED, width: 14 });
    return (
      <Globe f={lf} {...v} id="g-s139" edge={0.3} hl={{ "804": "#E8D2A8" }}
        arrows={[
          a([[28.6, 52.6], [29.6, 51.8], [30.3, 51.15]], 10),
          a([[37.4, 51.3], [36.8, 50.5], [36.3, 50.0]], 24),
          a([[40.2, 48.6], [38.9, 48.2], [37.9, 48.0]], 34),
          a([[34.0, 45.5], [34.6, 46.2], [35.3, 46.8]], 44),
        ]}
        pins={[{ at: PLACE.kyiv, t: 0, label: "kyiv", side: -1 }]} />
    );
  },

  // a spokesman at a podium, his screen behind
  s140: (lf, { dur }) => {
    const S = pressRoom(lf, "pr140");
    const k = path([[0, 960, 600, 1.15], [90, 960, 598, 1.18, E.inOutSine], [145, 960, 560, 1.36, E.inOutCubic], [dur, 960, 555, 1.4, E.inOutSine]]);
    return (
      <Shot f={lf} k={k} id="pr140" bg={S.bg} far={S.far} back={S.back}>
        <PillCharacter d={{ ...OFFICIAL, id: "spokes", moustache: "#5A4A3E", hairColor: "#5A4A3E" }} f={lf} x={960} y={920} scale={1.1} act={{ seed: 1401, expr: [[0, "neutral"], [60, "angry"]], gest: [[0, "rest"], [40, "explain"], [120, "rest"], [170, "explainHi"], [230, "rest"]], look: [[0, 0, 0.1]] }} />
        <g transform="translate(960,930)"><GlassLectern s={0.95} mic={false} /></g>
      </Shot>
    );
  },

  // the Kremlin's framing: a red wall against blue arrows
  "s140.block": (lf, { dur }) => {
    const center: LL = [30, 51];
    const scale = 1700;
    const S = mapTable(lf, "mt140", {
      center, scale, hl: { "643": "#D9A28F", "804": "#E8D2A8" },
      extra: (pr) => {
        const wall: LL[] = [[33.5, 52.3], [35.5, 50.4], [38.0, 49.6], [39.8, 48.0], [38.4, 47.1]];
        const pts = wall.map((p) => pr(p));
        const up = tween(lf, 10, 50, 0, 1, E.outBack);
        const arrows: [LL, LL][] = [[[18, 52], [26, 51.5]], [[20, 47], [27, 48]]];
        return (
          <g>
            {arrows.map(([a, b], i) => {
              const p = pr(a), q = pr(b);
              const t = tween(lf, 20 + i * 10, 70 + i * 10, 0, 1, E.inOutCubic);
              const ex = p[0] + (q[0] - p[0]) * t, ey = p[1] + (q[1] - p[1]) * t;
              const ang = Math.atan2(q[1] - p[1], q[0] - p[0]) * 57.3;
              return <g key={i} opacity={clamp(t * 4)}><path d={`M${p[0]},${p[1]} L${ex},${ey}`} stroke="#2F5DA8" strokeWidth={20} strokeLinecap="round" /><path d="M0,-28 L40,0 L0,28 Z" fill="#2F5DA8" transform={`translate(${ex},${ey}) rotate(${ang})`} /></g>;
            })}
            {pts.slice(0, -1).map((p, i) => {
              const q = pts[i + 1];
              const n = Math.max(2, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 34));
              return Array.from({ length: n }, (_, j) => {
                const x = p[0] + ((q[0] - p[0]) * j) / n, y = p[1] + ((q[1] - p[1]) * j) / n;
                const h = 50 * clamp(up * 1.4 - (i * n + j) * 0.02);
                return <g key={`${i}${j}`}><rect x={x - 16} y={y - h} width={32} height={h} fill="#9E2A2B" /><rect x={x - 16} y={y - h} width={32} height={8} fill="#C0392B" /></g>;
              });
            })}
          </g>
        );
      },
    });
    const k = drift(dur, [960, 540, 1.0], [1000, 540, 1.06]);
    return <Shot f={lf} k={k} id="mt140" bg={S.bg} far={S.far} back={S.back} mid={S.mid} />;
  },

  // delegates stand in condemnation; Ukrainian flags
  s141: (lf, { dur }) => {
    const S = conference(lf, "cf141");
    const k = drift(dur, [960, 640, 1.15], [960, 620, 1.22]);
    const rise = (i: number) => tween(lf, 20 + i * 12, 50 + i * 12, 0, 1, E.outCubic);
    return (
      <Shot f={lf} k={k} id="cf141" bg={S.bg} far={S.far} back={<g><FlagDefs />{S.back}{[300, 1620].map((x, i) => <g key={x} transform={`translate(${x},700)`}><rect x={-3} y={-420} width={6} height={420} fill="#9AA0AA" /><g transform="translate(3,-420)"><FlagCloth id="ua" w={200} h={134} wave={0.3} phase={lf / 20 + i} /></g></g>)}</g>}>
        {[0, 1, 2, 3, 4].map((i) => (
          <PillCharacter key={i} d={[OFFICIAL, VOTER(170), OFFICER_GREY, VOTER(171), VOTER(172)][i]} f={lf} x={360 + i * 300} y={1040 + 40 * (1 - rise(i))} scale={1.0} sit={1 - rise(i)} act={{ seed: 1411 + i, expr: [[0, "angry"]], gest: [[0, "rest"], [60 + i * 12, i % 2 ? "fold" : "point"]], look: [[0, 0, -0.2]] }} />
        ))}
      </Shot>
    );
  },

  // an hourglass flipped; the sand stalls
  s142: (lf, { dur }) => {
    const flip = tween(lf, 6, 40, 0, 1, E.inOutCubic);
    const sand = tween(lf, 40, 70, 1, 0.78, E.outCubic);
    const S = deskTop(lf, "dt142", { wood: "#4A3A30", leather: "#2E2A2A" });
    const k = drift(dur, [960, 540, 1.1], [960, 540, 1.18]);
    return (
      <Shot f={lf} k={k} id="dt142" bg={S.bg} far={S.far} back={S.back}>
        <g transform="translate(960,540) scale(1.15)"><Hourglass flip={flip} sand={sand} f={lf} /></g>
      </Shot>
    );
  },

  // a long armoured column stuck in mud between sunflower fields
  "s142.the": (lf, { dur }) => {
    const k = drift(dur, [960, 560, 1.0], [1080, 560, 1.06]);
    return (
      <Shot f={lf} k={k} id="cv142" bg="#8AA4BC"
        far={<g><VGrad id="cv142-s" y={-700} h={1500} top="#6E8AA8" bottom="#C9D3DE" />{Array.from({ length: 5 }, (_, i) => <ellipse key={i} cx={-200 + i * 600} cy={180 + (i % 2) * 60} rx={300} ry={60} fill="#9AA8B8" opacity={0.6} />)}</g>}
        back={<g><path d="M-1200,620 Q960,580 3400,630 L3400,1000 L-1200,1000 Z" fill="#7A8A4A" /><Sunflowers f={lf} y={700} n={60} s={0.45} seed={2} /></g>}
        mid={<g><path d="M-1400,820 Q960,790 3800,830 L3800,960 Q960,930 -1400,960 Z" fill="#6A5240" />{Array.from({ length: 20 }, (_, i) => <ellipse key={i} cx={-1200 + i * 260} cy={890 + 10 * rand(i, 3)} rx={80} ry={12} fill="#5A4234" />)}</g>}
        fg={<Sunflowers f={lf + 30} y={1140} n={30} s={1.4} seed={5} />}>
        <g transform="translate(-900,900)"><Convoy f={lf} n={14} dx={300} s={0.62} /></g>
      </Shot>
    );
  },

  // volunteers unload plain aid crates; blue-and-yellow ribbons
  "s142.western": (lf, { dur }) => {
    const k = drift(dur, [960, 600, 1.2], [960, 600, 1.25]);
    const lift = tween(lf, 0, dur, 0, 1, E.inOutSine);
    return (
      <Shot f={lf} k={k} id="ad142" bg="#8AA4BC"
        far={<g><VGrad id="ad142-s" y={-700} h={1500} top="#7F93AB" bottom="#D7DCE2" /><rect x={-1200} y={500} width={4600} height={500} fill="#8A929C" /></g>}
        back={
          <g>
            <rect x={200} y={360} width={1100} height={520} rx={12} fill="#E8E4DA" />
            <rect x={1300} y={480} width={360} height={400} rx={12} fill="#D9D2C2" />
            <rect x={1360} y={520} width={200} height={140} rx={8} fill="#9EB4C8" />
            {[400, 1100, 1500].map((x) => <g key={x}><circle cx={x} cy={900} r={70} fill="#1E1E24" /><circle cx={x} cy={900} r={26} fill="#8A929C" /></g>)}
            <rect x={-1200} y={940} width={4600} height={600} fill="#7A7A70" />
            {Array.from({ length: 6 }, (_, i) => <g key={i} transform={`translate(${320 + (i % 3) * 230},${860 - Math.floor(i / 3) * 150})`}><AidCrate s={0.9} /></g>)}
          </g>
        }>
        <PillCharacter d={VOTER(175)} f={lf} x={860} y={1040} scale={1.05} act={{ seed: 1421, expr: [[0, "earnest"]], gest: [[0, "carry"]], look: [[0, 0.6, 0]], turn: [[0, 0.4]] }} />
        <g transform={`translate(${880},${820 - 20 * lift})`}><AidCrate s={0.75} /></g>
        <PillCharacter d={VOTER(176)} f={lf} x={1260} y={1040} scale={1.05} facing={-1} act={{ seed: 1422, expr: [[0, "earnest"]], gest: [[0, "point"]], look: [[0, -0.6, 0]], turn: [[0, -0.4]] }} />
      </Shot>
    );
  },

  // trench lines on a burnt plain, splintered trees (no people)
  s143: (lf, { dur }) => {
    const S = trenches(lf, "tr143");
    const k = drift(dur, [960, 560, 1.0], [1060, 580, 1.08]);
    return <Shot f={lf} k={k} id="tr143" bg={S.bg} far={S.far} back={S.back} mid={S.mid} air={<Embers f={lf} n={30} />} />;
  },

  // two giant gears grind against each other, sparks
  "s143.grinding": (lf, { dur }) => {
    const S = stage(lf, "st143", { top: "#1B1B1F", bottom: "#3A3A40", floor: "#2A2A30", skyline: "none", cards: ["#26262C", "#202026"], spotColor: C.ember });
    const a = lf * 0.6 * (1 - 0.6 * clamp(lf / dur));
    const k = shaken(drift(dur, [960, 560, 1.25], [960, 560, 1.4]), lf, 30, 4, 200);
    return (
      <Shot f={lf} k={k} id="st143" bg={S.bg} far={S.far} back={S.back} mid={S.mid}
        air={<g>{Array.from({ length: 24 }, (_, i) => { const t = ((lf * 2 + i * 9) % 40) / 40; const an = -Math.PI / 2 + (rand(i, 2) - 0.5) * 2.4; return <circle key={i} cx={960 + Math.cos(an) * 260 * t} cy={420 + Math.sin(an) * 200 * t + 200 * t * t} r={5 * (1 - t) + 1} fill={i % 2 ? C.ember : "#FFF0C0"} opacity={1 - t} />; })}<Bloom id="st143-sp" x={960} y={430} r={240} color={C.ember} o={0.5} /></g>}>
        <g transform="translate(620,560)"><Gear r={300} teeth={16} a={a} color="#6A6A72" /></g>
        <g transform="translate(1300,560)"><Gear r={300} teeth={16} a={-a + 11} color={shade(C.burnt, -0.25)} /></g>
      </Shot>
    );
  },

  // shop shutters slam down; padlocks
  s144: (lf, { dur }) => {
    const k = drift(dur, [960, 560, 1.05], [960, 560, 1.1]);
    const down = (i: number) => tween(lf, 10 + i * 18, 26 + i * 18, 0, 1, E.inQuint);
    return (
      <Shot f={lf} k={shaken(k, lf, 26, 6, 12)} id="sh144" bg="#3A3E46"
        far={<g><VGrad id="sh144-s" y={-700} h={1500} top="#4A5060" bottom="#9AA4B0" /></g>}
        back={
          <g>
            <rect x={-1200} y={160} width={4600} height={800} fill="#C9C2B4" />
            {[0, 1, 2].map((i) => (
              <g key={i} transform={`translate(${380 + i * 580},900)`}>
                <rect x={-280} y={-540} width={560} height={540} fill="#E8E2D6" />
                <rect x={-260} y={-520} width={520} height={520} fill="#9EC5E8" opacity={0.6} />
                <rect x={-200} y={-200} width={120} height={200} fill="#8A6A4A" opacity={0.6} />
                <rect x={40} y={-320} width={160} height={120} fill="#C0504D" opacity={0.5} />
                <Shutter down={down(i)} />
              </g>
            ))}
            <rect x={-1200} y={900} width={4600} height={600} fill="#8A847A" />
          </g>
        }
      />
    );
  },

  // NATO adds Finland (2023) and Sweden (2024)
  "s144.nato": (lf, { dur }) => {
    const v = gview(lf, [[0, 24, 56, 1500], [dur, 22, 62, 2200]], E.inOutSine);
    const on = (t: number) => (lf > t ? "#7FA6D8" : undefined);
    const hl: Record<string, string> = {};
    if (on(30)) hl["246"] = "#7FA6D8";
    if (on(60)) hl["752"] = "#7FA6D8";
    return (
      <Globe f={lf} {...v} id="g-s144" edge={0.3} hl={hl}
        pins={[
          { at: PLACE.helsinki, t: 30, label: "finland", label2: "2023", t2: 44, flag: "fi", side: 1 },
          { at: PLACE.stockholm, t: 60, label: "sweden", label2: "2024", t2: 74, flag: "se", side: -1 },
        ]} />
    );
  },

  // a teacup on the Kremlin desk ripples; calendar 23 June 2023
  s145: (lf, { dur }) => {
    const S = deskTop(lf, "dt145", { wood: "#5A3A24", leather: "#2E4A3A" });
    const k = drift(dur, [960, 560, 1.1], [960, 560, 1.18]);
    const rip = clamp((lf - 60) / 20);
    return (
      <Shot f={lf} k={k} id="dt145" bg={S.bg} far={S.far} back={S.back}>
        <g transform="translate(1420,500) rotate(4)"><Calendar day="23" month="june" year="2023" w={380} /></g>
        <g transform={`translate(${720 + rip * 3 * Math.sin(lf * 1.3)},640)`}><Teacup f={lf} ripple={rip} /></g>
      </Shot>
    );
  },

  // Prigozhin shouts into a phone camera
  s146: (lf, { dur, T }) => {
    const x = 960, y = 1080, sc = 1.25;
    const k = drift(dur, [960, 620, 1.2], [960, 610, 1.28]);
    const hd = pillHead(PRIGOZHIN, x, y, sc);
    const tP = Math.max(6, T.find(146, "yevgeny") + 4);
    return (
      <Shot f={lf} k={k} id="rv146" bg="#5A5048"
        far={<g><VGrad id="rv146-s" y={-700} h={1600} top="#4A4048" bottom="#C9A47A" /><rect x={-1200} y={600} width={4600} height={600} fill="#7A6A58" /></g>}
        back={<g>{[200, 1600].map((x) => <g key={x} transform={`translate(${x},880) scale(0.55)`}><Tank f={lf} color="#5A5A48" /></g>)}<rect x={-1200} y={880} width={4600} height={600} fill="#6A5A48" /></g>}>
        <PillCharacter d={PRIGOZHIN} f={lf} x={x} y={y} scale={sc} act={{ seed: 1461, expr: [[0, "angry"]], gest: [[0, "phone"], [80, "point"], [110, "phone"]], look: [[0, 0.2, 0.2]] }}
          rightProp={<g transform="translate(-14,-34)"><rect width={28} height={52} rx={6} fill="#1E1E24" /><circle cx={14} cy={10} r={4} fill="#9EC5E8" /></g>} />
        <Callout f={lf} at={tP} text="yevgeny prigozhin" x={hd.wx} y={hd.wy} r={hd.r} side={-1} z={zAt(k, tP)} tone="light" size={52} />
      </Shot>
    );
  },

  // close: the jabbing finger and furrowed brows
  "s146.accused": (lf, { dur }) => {
    const x = 960, y = 1500, sc = 2.2;
    const hd = pillHead(PRIGOZHIN, x, y, sc);
    const k = drift(dur, [hd.wx + 80, hd.wy + 160, 1.7], [hd.wx + 80, hd.wy + 150, 1.8]);
    return (
      <Shot f={lf} k={k} id="rv146b" bg="#5A5048" dof={16}
        far={<g><VGrad id="rv146b-s" y={-700} h={2600} top="#4A4048" bottom="#C9A47A" /></g>}>
        <PillCharacter d={PRIGOZHIN} f={lf} x={x} y={y} scale={sc} act={{ seed: 1462, expr: [[0, "angry"]], gest: Array.from({ length: 12 }, (_, i) => [i * 13, i % 2 ? "explain" : "point"] as [number, "explain" | "point"]), look: [[0, 0, 0]] }} />
      </Shot>
    );
  },

  // night: an armoured vehicle revs, convoy lights behind
  "s146.launched": (lf, { dur }) => {
    const k = shaken(drift(dur, [960, 620, 1.1], [960, 620, 1.16]), lf, 10, 4, 80);
    const rev = 4 * Math.sin(lf * 1.7);
    return (
      <Shot f={lf} k={k} id="nt146" bg="#10121C"
        far={<g><VGrad id="nt146-s" y={-700} h={1600} top="#0A0C16" bottom="#2A2E44" />{Array.from({ length: 30 }, (_, i) => <circle key={i} cx={rand(i, 3) * 2400 - 200} cy={rand(i, 4) * 400} r={1.4} fill={P.star} opacity={0.5} />)}</g>}
        back={<g><rect x={-1200} y={760} width={4600} height={700} fill="#1A1C24" /><g transform="translate(1500,760)"><Convoy f={lf} n={6} dx={260} s={0.35} lights /></g></g>}>
        <g transform={`translate(${760 + rev},960)`}><Convoy f={lf} n={1} dx={0} s={1.0} color="#4A4A3A" lights /></g>
        {Array.from({ length: 8 }, (_, i) => { const t = ((lf * 1.5 + i * 12) % 60) / 60; return <circle key={i} cx={530 - t * 160} cy={930 - t * 60} r={20 + 40 * t} fill="#5A5A60" opacity={0.4 * (1 - t)} />; })}
      </Shot>
    );
  },

  // Rostov-on-Don: vehicles before a military HQ; the column pulls out toward Moscow
  s147: (lf, { dur }) => {
    const out = tween(lf, 100, dur, 0, 1, E.inCubic);
    const k = drift(dur, [960, 560, 1.0], [1200, 560, 1.06]);
    return (
      <Shot f={lf} k={k} id="rs147" bg="#9AB0C8"
        far={<g><VGrad id="rs147-s" y={-700} h={1500} top="#7F98B8" bottom="#E8E2D6" /></g>}
        back={
          <g>
            <rect x={200} y={260} width={1300} height={640} fill="#D9C9A8" />
            {Array.from({ length: 3 }, (_, r) => Array.from({ length: 9 }, (_, c) => <rect key={`${r}${c}`} x={260 + c * 140} y={320 + r * 170} width={70} height={110} fill="#5A6070" />))}
            <rect x={760} y={720} width={180} height={180} fill="#5A3B2A" />
            <rect x={200} y={230} width={1300} height={40} fill="#BFAE8C" />
            <rect x={-1200} y={900} width={4600} height={600} fill="#8A847A" />
            <g transform="translate(1760,900)">
              <rect x={-6} y={-300} width={12} height={300} fill="#9AA0AA" />
              <rect x={-170} y={-380} width={340} height={70} rx={8} fill="#2F6A4A" />
              <Word x={0} y={-332} text="rostov-on-don" size={36} weight={700} color="#F4F0E6" />
              <rect x={-170} y={-300} width={340} height={60} rx={8} fill="#2F6A4A" />
              <Word x={-30} y={-258} text="moscow" size={34} weight={700} color="#F4F0E6" /><path d="M80,-270 L130,-270 M112,-284 L132,-270 L112,-256" stroke="#F4F0E6" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </g>
          </g>
        }>
        <g transform={`translate(${1100 + out * 1200},1010)`}><Convoy f={lf} n={3} dx={-460} s={0.75} color="#5A5A48" /></g>
        {[0, 1].map((i) => (
          <PillCharacter key={i} d={SOLDIER} f={lf} x={1060 + i * -460 + out * 1200} y={1010 - 160 * 0.75} scale={0.55} sit={1} shadow={false} act={{ seed: 1471 + i, expr: [[0, "tired"]], gest: [[0, "fold"]], look: [[0, 0.4, 0]] }} />
        ))}
      </Shot>
    );
  },

  // he addresses the nation on TV, flag behind
  s148: (lf, { dur }) => {
    const k = drift(dur, [960, 540, 1.0], [960, 540, 1.08]);
    return (
      <Shot f={lf} k={k} id="tv148" bg="#141018" far={<g><rect x={-1200} y={-800} width={4600} height={2400} fill="#1E1A20" /><Bloom id="tv148-g" x={960} y={520} r={1100} color="#9EC5E8" o={0.25} /></g>}>
        <g transform="translate(960,520) scale(2.3)">
          <Monitor f={lf} w={600} h={380} id="tv148m">
            <rect x={-300} y={-190} width={600} height={380} fill="#5A3A30" />
            <FlagDefs />
            <g transform="translate(-250,-170)"><FlagCloth id="ru" w={170} h={113} wave={0.2} phase={lf / 20} /></g>
            <rect x={-300} y={-190} width={18} height={380} fill="#4A2A20" />
            <PillCharacter d={P8} f={lf} x={60} y={270} scale={1.05} shadow={false} act={{ seed: 1481, expr: [[0, "angry"]], gest: [[0, "clasp"]], look: [[0, 0, 0]] }} />
            <rect x={-300} y={140} width={600} height={50} fill={C.red} />
          </Monitor>
        </g>
      </Shot>
    );
  },

  // motif A mirrored: a hand hangs up the black receiver
  s149: (lf, { dur }) => {
    const S = deskTop(lf, "dt149", { wood: "#5A3A24", leather: "#2E4A3A" });
    const lifted = tween(lf, 20, 80, 1, 0, E.inOutCubic);
    const k = drift(dur, [960, 600, 1.15], [960, 600, 1.22]);
    return (
      <Shot f={lf} k={k} id="dt149" bg={S.bg} far={S.far} back={S.back}>
        <g transform="translate(960,800)"><RotaryPhone s={1.9} lifted={lifted} color="#1E1E24" /></g>
        <InsertHand x={1020 + 40 * lifted} y={540 - 260 * lifted} rot={-150} sleeve={P.nearBlack} cuff={P.shirt} shape="fist" s={1.0} len={900} />
      </Shot>
    );
  },

  // 23 August 2023
  s150: (lf, { dur }) => {
    const S = deskTop(lf, "dt150", { wood: "#5A3A24", leather: "#2E3A4A" });
    const k = path([[0, 960, 540, 1.1], [60, 960, 540, 1.12, E.inOutSine], [110, 960, 525, 1.24, E.inOutCubic], [dur, 960, 520, 1.27, E.inOutSine]]);
    return (
      <Shot f={lf} k={k} id="dt150" bg={S.bg} far={S.far} back={S.back}>
        <g transform="translate(960,560) rotate(3)"><Calendar day="23" month="august" year="2023" w={460} /></g>
      </Shot>
    );
  },

  // a summer field; a smoke trail falls into a distant tree line (no people)
  "s150.prigozhin": (lf, { dur }) => {
    const t = tween(lf, 10, dur - 40, 0, 1, E.inCubic);
    const k = path([[0, 960, 540, 1.0], [70, 960, 545, 1.02, E.inOutSine], [130, 1020, 600, 1.16, E.inOutCubic], [dur, 1060, 620, 1.2, E.inOutSine]]);
    const px = 600 + 700 * t, py = 160 + 600 * t * t;
    return (
      <Shot f={lf} k={k} id="fd150" bg="#9AC0DA"
        far={
          <g>
            <VGrad id="fd150-s" y={-700} h={1500} top="#7FB0D8" bottom="#EEF2E8" />
            {Array.from({ length: 4 }, (_, i) => <ellipse key={i} cx={-200 + i * 700} cy={200 + (i % 2) * 60} rx={260} ry={46} fill="#FFFFFF" opacity={0.7} />)}
            <path d={`M400,${120} Q${(400 + px) / 2},${100} ${px},${py}`} stroke="#6A6A70" strokeWidth={22} fill="none" opacity={0.55} strokeLinecap="round" />
            {t < 0.98 && <g transform={`translate(${px},${py}) rotate(${30 + 40 * t})`}><path d="M-30,-6 L30,-6 L40,0 L30,6 L-30,6 Z" fill="#5A5A60" /><path d="M-10,-6 L0,-26 L10,-6 Z" fill="#5A5A60" /></g>}
            {t > 0.95 && Array.from({ length: 6 }, (_, k2) => { const u = ((lf * 0.5 + k2 * 40) % 240) / 240; return <circle key={k2} cx={1300 + u * 100} cy={760 - u * 360} r={40 + u * 120} fill="#5A5A60" opacity={0.4 * (1 - u)} />; })}
          </g>
        }
        back={<g>{Array.from({ length: 40 }, (_, i) => <ellipse key={i} cx={-800 + i * 100} cy={790 + 20 * rand(i, 2)} rx={70} ry={80} fill={i % 2 ? "#4E7A40" : "#5E8A4E"} />)}</g>}
        mid={<g><rect x={-1400} y={840} width={5200} height={800} fill="#C9B860" />{Array.from({ length: 50 }, (_, i) => <path key={i} d={`M${-1200 + i * 100},${900 + 120 * rand(i, 3)} l6,-30`} stroke="#A89A40" strokeWidth={4} />)}</g>}
      />
    );
  },

  // analysts at a desk with satellite photos and a magnifier
  s151: (lf, { dur }) => {
    const S = stage(lf, "st151", { top: "#22283A", bottom: "#4C566A", floor: "#2E3440", skyline: "none", cards: ["#2A3040", "#252A38"], spotColor: "#DDE6F0" });
    const k = path([[0, 960, 600, 1.15], [70, 960, 600, 1.17, E.inOutSine], [120, 960, 580, 1.3, E.inOutCubic], [dur, 960, 575, 1.33, E.inOutSine]]);
    return (
      <Shot f={lf} k={k} id="st151" bg={S.bg} far={S.far} back={S.back} mid={S.mid}>
        <PillCharacter d={VOTER(180)} f={lf} x={620} y={960} scale={1.0} act={{ seed: 1511, expr: [[0, "curious"], [80, "nervous"]], gest: [[0, "point"]], look: [[0, 0.6, 0.6]], turn: [[0, 0.4]] }} />
        <PillCharacter d={OFFICER_GREY} f={lf} x={1320} y={960} scale={1.0} facing={-1} act={{ seed: 1512, expr: [[0, "neutral"], [60, "scheming"]], gest: [[0, "think"]], look: [[0, -0.6, 0.6]], turn: [[0, -0.4]] }} />
        <g transform="translate(960,880)">
          <rect x={-480} y={0} width={960} height={30} rx={8} fill="#5A6070" />
          <rect x={-460} y={30} width={920} height={170} fill="#4A5060" />
          {[0, 1, 2].map((i) => (
            <g key={i} transform={`translate(${-330 + i * 230},-8) rotate(${(i - 1) * 6})`}>
              <rect x={-90} y={-14} width={180} height={20} fill="#2A3A30" />
              <rect x={-86} y={-12} width={172} height={14} fill="#5A7A5A" />
            </g>
          ))}
        </g>
      </Shot>
    );
  },

  // an official's hand raised in denial
  "s151.while": (lf, { dur }) => {
    const S = pressRoom(lf, "pr151");
    const up = tween(lf, 10, 40, 0, 1, E.outBack);
    const k = drift(dur, [960, 560, 1.0], [960, 560, 1.06]);
    return (
      <Shot f={lf} k={k} id="pr151" bg={S.bg} far={S.far} back={S.back} dof={10}>
        <InsertHand x={960} y={1300 - 620 * up} rot={0} sleeve={P.navy} cuff={P.shirt} shape="flat" s={2.0} len={900} />
      </Shot>
    );
  },

  // motif B: a crack runs through the Kremlin wall
  s152: (lf, { dur }) => {
    const S = kremlinExt(lf, "ke152", { dusk: 1 });
    const cracks = crackPaths(2100, 870, Math.PI + 0.06, 2400, 31, 5);
    const prog = clamp((lf - 10) / (dur - 50));
    const k = drift(dur, [1100, 640, 1.2], [1180, 600, 1.32]);
    return (
      <Shot f={lf} k={k} id="ke152" bg={S.bg} far={S.far} back={S.back} mid={<g>{S.mid}<clipPath id="ke152-c"><rect x={-900} y={815} width={3800} height={600} /></clipPath><g clipPath="url(#ke152-c)"><Crack paths={cracks} prog={prog} color="#1E1214" w={10} /></g></g>} fg={S.fg} />
    );
  },

  // his hand screws a clamp tighter on the cracked map
  "s152.yet": (lf, { dur }) => {
    const center: LL = [70, 58];
    const scale = 900;
    const rect: [number, number, number, number] = [160, 60, 1600, 900];
    const pr = mapProjector(center, scale, rect[0] + rect[2] / 2, rect[1] + rect[3] / 2);
    const m = pr(PLACE.moscow);
    const cracks = crackPaths(m[0], m[1], -0.15, 980, 7, 5);
    const turn = tween(lf, 10, dur - 10, 0, 1, E.inOutSine);
    const S = mapWall(lf, "mw152", { center, scale, rect, hl: { "643": "#B85A4A" }, extra: () => <Crack paths={cracks} prog={1} color="#2A1E1A" w={6} /> });
    const k = drift(dur, [m[0] + 200, m[1] + 100, 1.3], [m[0] + 200, m[1] + 100, 1.42]);
    const cy = m[1] + 40;
    return (
      <Shot f={lf} k={k} id="mw152" bg={S.bg} far={S.far} back={S.back} mid={S.mid}>
        <g transform={`translate(${m[0] + 220},${cy})`}>
          <path d="M-140,-200 L120,-200 Q200,-200 200,-120 L200,120 Q200,200 120,200 L-140,200" stroke="#4A5060" strokeWidth={60} fill="none" />
          <rect x={-170} y={-230} width={60} height={60} rx={10} fill="#5A6070" />
          <rect x={-170} y={170} width={60} height={60} rx={10} fill="#5A6070" />
          <rect x={-160} y={200 - 40 * turn} width={40} height={260} fill="#8A98A8" />
          <g transform={`translate(-140,${470 - 40 * turn}) rotate(${turn * 400})`}><rect x={-110} y={-16} width={220} height={32} rx={14} fill="#2E3640" /></g>
        </g>
        <InsertHand x={m[0] + 100 + 30 * Math.sin(turn * 7)} y={cy + 560 - 40 * turn} rot={-10} sleeve={P.nearBlack} cuff={P.shirt} shape="fist" s={1.1} />
      </Shot>
    );
  },
};

