// Chapter 9, global: the turn to the world, 2005-2008 (sentences 111-122), then the midroll (123).
// Navy and marble halls, a green Caucasus valley, a warm library. The Georgia beats show
// internationally recognised borders: the two regions stay inside Georgia, only outlined.
import React from "react";
import { E, clamp, rand, shade, tween } from "../../lib/anim";
import { Beats } from "./beat";
import { MEDVEDEV, OFFICIAL, OFFICER_GREY, P7, SOLDIER, VOTER } from "./cast";
import { Globe, LL, PLACE, countryPath, gview, mapProjector } from "./globe";
import { CH, P } from "./palette";
import { PillCharacter, pillHead, stroll } from "./rig";
import { Planes, USSR, corridor, deskTop, mapTable, mapWall, stage } from "./sets";
import { Callout } from "./callout";
import { BigDesk, kremlinOffice } from "./ch05";
import { Tank } from "./ch04";
import { CITIZEN_COLORS, HAIRS, InsertHand } from "./things";
import { Bloom, Floor, Motes2, Plate, Sheet, Shot, StampMark, VGrad, Word, YearCard, drift, path, shaken, zAt } from "./shot";

const G = CH.global;
const MR = CH.midroll;
const SKINS = [P.skinFair[1], P.skinPale[1], P.skinRuddy[1]];

// ------------------------------------------------------------------ kit
/** A seated deputy / delegate from the waist up. Origin = desk line (the body sinks behind it). */
export const Deputy: React.FC<{ f: number; seed: number; s?: number; raise?: number; back?: boolean; look?: number; color?: string; tired?: number; card?: string }> = ({ f, seed, s = 1, raise = 0, back = false, look = 0, color, tired = 0, card }) => {
  const c = color ?? [G.navy, "#3A3E46", "#5A6070", "#2E3A4A", "#4A4E58", "#6A6E78"][seed % 6];
  const hair = HAIRS[(seed * 5) % HAIRS.length];
  const skin = SKINS[seed % 3];
  const bob = 1.5 * Math.sin(f / 40 + seed);
  const blink = (f + seed * 37) % 200 < 6 ? 0.15 : 1;
  const r = clamp(raise);
  const lx = look * 4;
  return (
    <g transform={`translate(0,${bob}) scale(${s})`}>
      {r > 0 && (
        <g>
          <path d={`M18,-56 Q${34 + 6 * r},${-80 - 30 * r} ${26},${-96 - 74 * r}`} stroke={shade(c, -0.12)} strokeWidth={13} fill="none" strokeLinecap="round" />
          {card && <rect x={6} y={-150 - 74 * r} width={44} height={34} rx={4} fill={card} transform={`rotate(${8 * Math.sin(f / 9 + seed)},26,${-130 - 74 * r})`} />}
          <ellipse cx={26} cy={-106 - 74 * r} rx={11} ry={13} fill={skin} />
        </g>
      )}
      <rect x={-26} y={-72} width={52} height={86} rx={20} fill={c} />
      {!back && <path d="M-8,-72 L0,-52 L8,-72 Z" fill="#E8ECF0" />}
      <g transform={`translate(0,${-94 + tired * 4})`}>
        {back ? (
          <g>
            <ellipse cx={-20} cy={2} rx={5} ry={8} fill={skin} />
            <ellipse cx={20} cy={2} rx={5} ry={8} fill={skin} />
            <ellipse cx={0} cy={0} rx={20} ry={22} fill={shade(hair, -0.05)} />
            <path d="M-20,6 Q0,20 20,6 L20,14 Q0,26 -20,14 Z" fill={skin} opacity={0.9} />
          </g>
        ) : (
          <g>
            <ellipse cx={0} cy={0} rx={20} ry={22} fill={skin} />
            <path d="M-20,-4 Q-21,-26 0,-26 Q21,-26 20,-4 Q8,-16 -20,-4 Z" fill={hair} />
            {[-6, 6].map((x) => <ellipse key={x} cx={x + lx} cy={0} rx={5.5} ry={7 * blink * (1 - 0.6 * tired)} fill={P.sclera} />)}
            {[-6, 6].map((x) => <circle key={`p${x}`} cx={x + lx * 1.3} cy={1 + tired} r={2.6 * blink} fill={P.pupil} />)}
            {tired > 0.5 && <ellipse cx={0} cy={13} rx={5} ry={7 * tired} fill="#5A2A2A" />}
          </g>
        )}
      </g>
    </g>
  );
};

/** A curved row of deputies behind a desk. Rows curve up at the ends (bend < 0 seen from behind,
 *  > 0 seen from the tribune). */
export const DeputyRow: React.FC<{ f: number; y: number; s: number; bend: number; x0?: number; x1?: number; back?: boolean; seed: number; raise?: (x: number) => number; desk?: string; gap?: number; card?: string }> = ({ f, y, s, bend, x0 = -500, x1 = 2420, back = false, seed, raise, desk = "#6A4A32", gap = 0, card }) => {
  const yy = (x: number) => y + bend * (x - 960) * (x - 960);
  const step = 118 * s;
  const n = Math.floor((x1 - x0) / step);
  const pts = Array.from({ length: 41 }, (_, i) => x0 + ((x1 - x0) * i) / 40);
  const line = pts.map((x, i) => `${i ? "L" : "M"}${x},${yy(x)}`).join(" ");
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const x = x0 + step * (i + 0.5);
        if (gap > 0 && Math.abs(x - 960) < gap) return null;
        if (rand(i, seed) < 0.08) return null;
        return (
          <g key={i} transform={`translate(${x},${yy(x)})`}>
            <Deputy f={f} seed={seed * 31 + i} s={s} back={back} raise={raise?.(x)} card={card} look={back ? 0 : clamp((960 - x) / 900, -1, 1) * 0.6} />
          </g>
        );
      })}
      <path d={line} stroke={desk} strokeWidth={46 * s} fill="none" strokeLinejoin="round" transform={`translate(0,${22 * s})`} />
      <path d={line} stroke={shade(desk, 0.18)} strokeWidth={8 * s} fill="none" transform={`translate(0,${2 * s})`} />
    </g>
  );
};

const Banner: React.FC<{ x: number; y: number; w: number; h: number; f: number }> = ({ x, y, w, h, f }) => (
  <g transform={`translate(${x},${y})`}>
    {["#F4F0E6", "#2F5DA8", "#C0392B"].map((c, i) => <rect key={c} x={-w / 2} y={(i * h) / 3} width={w} height={h / 3 + 1} fill={c} />)}
    {Array.from({ length: 6 }, (_, i) => <rect key={i} x={-w / 2 + (i + 0.5) * (w / 6) - 6 + 3 * Math.sin(f / 50 + i)} y={0} width={12} height={h} fill="#000" opacity={0.08} />)}
    <rect x={-w / 2 - 10} y={-14} width={w + 20} height={18} rx={6} fill={G.brass} />
  </g>
);

/** A gold seal: rings and laurels (generic, not a state emblem). */
const Seal: React.FC<{ r?: number }> = ({ r = 80 }) => (
  <g>
    <circle r={r} fill={G.brass} />
    <circle r={r * 0.82} fill="none" stroke={shade(G.brass, 0.25)} strokeWidth={r * 0.06} />
    {[-1, 1].map((sd) => Array.from({ length: 6 }, (_, i) => {
      const a = (Math.PI / 2) + sd * (0.5 + i * 0.36);
      return <ellipse key={`${sd}${i}`} cx={Math.cos(a) * r * 0.6} cy={Math.sin(a) * r * 0.6} rx={r * 0.08} ry={r * 0.16} fill={shade(G.brass, -0.25)} transform={`rotate(${(a * 180) / Math.PI},${Math.cos(a) * r * 0.6},${Math.sin(a) * r * 0.6})`} />;
    }))}
    <circle r={r * 0.28} fill={shade(G.brass, 0.2)} />
  </g>
);

export const Podium: React.FC<{ s?: number; color?: string; top?: string; mic?: boolean }> = ({ s = 1, color = "#5A3A24", top = "#7A5434", mic = true }) => (
  <g transform={`scale(${s})`}>
    <ellipse cx={0} cy={6} rx={150} ry={16} fill={P.contact} opacity={0.4} />
    <path d="M-110,0 L-90,-210 L90,-210 L110,0 Z" fill={color} />
    <path d="M-90,-210 L-60,-210 L-80,0 L-110,0 Z" fill={shade(color, 0.12)} opacity={0.7} />
    <rect x={-130} y={-236} width={260} height={30} rx={8} fill={top} />
    <circle cx={0} cy={-120} r={40} fill={G.brass} opacity={0.85} />
    <circle cx={0} cy={-120} r={28} fill="none" stroke={shade(G.brass, 0.3)} strokeWidth={4} />
    {mic && <rect x={-6} y={-300} width={6} height={70} fill="#2A2A30" transform="rotate(-14,0,-236)" />}
    {mic && <ellipse cx={-18} cy={-300} rx={9} ry={12} fill="#2A2A30" />}
  </g>
);

/** The Duma-style hemicycle. mode "back": from behind the deputies toward the tribune;
 *  "front": from the tribune toward the rows (for the vote). */
export const parliament = (f: number, id: string, opt: { mode?: "back" | "front"; speaker?: React.ReactNode; raise?: (j: number, x: number) => number; card?: string; wall?: string } = {}): Planes => {
  const { mode = "back", speaker, raise, card } = opt;
  const wall = opt.wall ?? "#2E3E5E";
  if (mode === "front") {
    return {
      bg: G.navy,
      far: (
        <g>
          <VGrad id={`${id}-w`} y={-800} h={1600} top="#1A2440" bottom={wall} />
          {Array.from({ length: 9 }, (_, i) => <rect key={i} x={-400 + i * 360} y={-300} width={70} height={900} fill={G.marble} opacity={0.22} />)}
          {/* gallery balcony */}
          <rect x={-1200} y={240} width={4600} height={60} fill="#5A4030" />
          <rect x={-1200} y={300} width={4600} height={14} fill={G.brass} opacity={0.7} />
          {Array.from({ length: 30 }, (_, i) => <rect key={`b${i}`} x={-1200 + i * 160} y={180} width={12} height={60} fill="#5A4030" />)}
          <Bloom id={`${id}-l`} x={960} y={100} r={1400} color="#FFE7B8" o={0.25} />
        </g>
      ),
      back: (
        <g>
          {[0, 1].map((j) => <DeputyRow key={j} f={f} y={420 + j * 110} s={0.5 + j * 0.08} bend={0.00005} seed={j + 1} raise={raise ? (x) => raise(j, x) : undefined} card={card} />)}
        </g>
      ),
      mid: (
        <g>
          {[2, 3, 4].map((j) => <DeputyRow key={j} f={f} y={420 + j * 125} s={0.5 + j * 0.13} bend={0.00006} seed={j + 1} raise={raise ? (x) => raise(j, x) : undefined} card={card} />)}
        </g>
      ),
    };
  }
  return {
    bg: G.navy,
    far: (
      <g>
        <VGrad id={`${id}-w`} y={-800} h={1700} top="#141C34" bottom={wall} />
        {Array.from({ length: 13 }, (_, i) => (
          <g key={i}>
            <rect x={-600 + i * 300} y={-400} width={90} height={1100} fill={G.marble} opacity={0.35} />
            <rect x={-600 + i * 300} y={-400} width={26} height={1100} fill="#FFFFFF" opacity={0.12} />
          </g>
        ))}
        <rect x={-1200} y={-60} width={4600} height={40} fill={G.brass} opacity={0.5} />
        <Bloom id={`${id}-l`} x={960} y={300} r={1300} color="#FFE7B8" o={0.25} />
      </g>
    ),
    back: (
      <g>
        <Banner x={960} y={110} w={380} h={420} f={f} />
        <g transform="translate(960,110)"><Seal r={70} /></g>
        {/* presidium */}
        <rect x={440} y={540} width={1040} height={200} fill="#4A3020" />
        {[600, 760, 1160, 1320].map((x, i) => <g key={x} transform={`translate(${x},560)`}><Deputy f={f} seed={90 + i} s={0.62} look={x < 960 ? 0.6 : -0.6} /></g>)}
        <rect x={420} y={540} width={1080} height={40} rx={8} fill="#7A5434" />
        <rect x={420} y={576} width={1080} height={10} fill={G.brass} opacity={0.7} />
        {speaker}
        <rect x={-1200} y={740} width={4600} height={700} fill="#3A2A20" />
      </g>
    ),
    mid: (
      <g>
        {[4, 3, 2, 1, 0].map((j) => <DeputyRow key={j} f={f} y={790 + (4 - j) * 72} s={0.6 + (4 - j) * 0.1} bend={-0.00011} back seed={j + 11} gap={j === 4 ? 150 : 0} />)}
      </g>
    ),
  };
};

/** Munich-style conference hall: blue backdrop, a stage riser and a glass lectern. */
export const conference = (f: number, id: string, opt: { speaker?: React.ReactNode } = {}): Planes => ({
  bg: "#101A30",
  far: (
    <g>
      <VGrad id={`${id}-w`} y={-800} h={1700} top="#0C1428" bottom="#1E3A6A" />
      {Array.from({ length: 7 }, (_, i) => <rect key={i} x={-1200} y={-200 + i * 110} width={4600} height={6} fill="#6A9AD8" opacity={0.18} />)}
      <Bloom id={`${id}-g`} x={960} y={320} r={1200} color="#7FB0F0" o={0.3} />
    </g>
  ),
  back: (
    <g>
      {/* side screens */}
      {[180, 1740].map((x) => (
        <g key={x} transform={`translate(${x},300)`}>
          <rect x={-230} y={-140} width={460} height={280} rx={10} fill="#0A1020" />
          <rect x={-215} y={-125} width={430} height={250} rx={6} fill="#2F5DA8" />
          <circle cx={0} cy={0} r={70} fill="none" stroke="#9EC5F0" strokeWidth={10} opacity={0.6} />
          <path d="M-70,0 L70,0 M0,-70 L0,70" stroke="#9EC5F0" strokeWidth={6} opacity={0.5} />
        </g>
      ))}
      {/* centre panel behind the lectern */}
      <rect x={560} y={60} width={800} height={500} rx={12} fill="#16284A" />
      <rect x={580} y={80} width={760} height={460} rx={8} fill="#1E3A6A" />
      {Array.from({ length: 5 }, (_, i) => <rect key={i} x={620 + i * 150} y={120} width={90} height={380} rx={6} fill="#2A4E88" opacity={0.6} />)}
      {/* stage riser */}
      <rect x={-1200} y={700} width={4600} height={60} fill="#22324E" />
      <rect x={-1200} y={700} width={4600} height={8} fill="#6A9AD8" opacity={0.6} />
      {opt.speaker}
      <rect x={-1200} y={760} width={4600} height={700} fill="#141E34" />
    </g>
  ),
  mid: (
    <g>
      {[0, 1, 2].map((j) => (
        <g key={j}>
          {Array.from({ length: 13 }, (_, i) => {
            const x = -120 + i * 180 + (j % 2) * 90, y = 860 + j * 90;
            if (Math.abs(x - 960) < 60 && j === 0) return null;
            return <g key={i} transform={`translate(${x},${y})`}><Deputy f={f} seed={200 + j * 20 + i} s={0.72 + j * 0.14} back /></g>;
          })}
          <rect x={-1200} y={860 + j * 90 + 6} width={4600} height={30 + j * 6} fill="#0E1626" opacity={0.0} />
        </g>
      ))}
    </g>
  ),
});

export const GlassLectern: React.FC<{ s?: number; mic?: boolean }> = ({ s = 1, mic = true }) => (
  <g transform={`scale(${s})`}>
    <ellipse cx={0} cy={6} rx={140} ry={14} fill={P.contact} opacity={0.4} />
    <path d="M-80,0 L-60,-220 L60,-220 L80,0 Z" fill="#9EC5F0" opacity={0.35} />
    <path d="M-60,-220 L60,-220 L80,0 L40,0 Z" fill="#FFFFFF" opacity={0.12} />
    <rect x={-120} y={-244} width={240} height={28} rx={6} fill="#C9D6E8" />
    <rect x={-40} y={-150} width={80} height={50} rx={6} fill="#2F5DA8" opacity={0.9} />
    {mic && <rect x={-6} y={-320} width={6} height={80} fill="#2A2A30" transform="rotate(-12,0,-244)" />}
    {mic && <ellipse cx={-14} cy={-320} rx={9} ry={12} fill="#2A2A30" />}
  </g>
);

/** A wooden globe on a stand, spinning. Origin = the floor under the stand. */
export const StandGlobe: React.FC<{ f: number; r?: number; spin?: number; id: string; sea?: string; land?: string }> = ({ f, r = 120, spin = 0.01, id, sea = "#5A86A8", land = "#D9C08A" }) => {
  const cy = -r - 150;
  const rot = f * spin;
  const blobs: [number, number, number, number][] = [[0, -0.35, 0.55, 0.3], [0.9, -0.1, 0.4, 0.5], [1.7, 0.3, 0.3, 0.35], [2.6, -0.4, 0.7, 0.28], [3.7, 0.2, 0.35, 0.45], [4.6, -0.2, 0.45, 0.3], [5.4, 0.45, 0.25, 0.2]];
  return (
    <g>
      <ellipse cx={0} cy={4} rx={r * 0.9} ry={14} fill={P.contact} opacity={0.4} />
      <path d={`M${-r * 0.6},0 L0,-60 L${r * 0.6},0`} stroke="#5A3A24" strokeWidth={14} fill="none" strokeLinecap="round" />
      <rect x={-10} y={-150} width={20} height={100} rx={8} fill="#6A4A30" />
      <clipPath id={`${id}-c`}><circle cx={0} cy={cy} r={r} /></clipPath>
      <circle cx={0} cy={cy} r={r} fill={sea} />
      <g clipPath={`url(#${id}-c)`}>
        {blobs.map(([lon, lat, w, h], i) => {
          const a = lon + rot;
          const c = Math.cos(a);
          if (c < -0.1) return null;
          const x = Math.sin(a) * r;
          return <ellipse key={i} cx={x} cy={cy + lat * r} rx={Math.max(2, w * r * 0.5 * c)} ry={h * r * 0.5} fill={land} />;
        })}
        <circle cx={-r * 0.35} cy={cy - r * 0.35} r={r * 0.55} fill="#FFFFFF" opacity={0.12} />
        <path d={`M${-r},${cy} Q0,${cy + r * 0.25} ${r},${cy}`} stroke="#FFFFFF" strokeWidth={2} fill="none" opacity={0.3} />
      </g>
      <circle cx={0} cy={cy} r={r} fill="none" stroke="#000" strokeWidth={0} />
      <path d={`M${-r * 0.2},${cy + r + 14} A${r + 14},${r + 14} 0 1 1 ${r * 0.2},${cy + r + 14}`} stroke={G.brass} strokeWidth={10} fill="none" transform={`rotate(-20,0,${cy})`} />
    </g>
  );
};

/** A warm library of history (midroll and the historians beat). */
export const library = (f: number, id: string): Planes => ({
  bg: MR.brown,
  far: (
    <g>
      <rect x={-1200} y={-800} width={4600} height={2400} fill={shade(MR.brown, -0.2)} />
      <Bloom id={`${id}-w`} x={1500} y={300} r={900} color="#FFD08A" o={0.35} />
    </g>
  ),
  back: (
    <g>
      {Array.from({ length: 7 }, (_, s) => {
        const x = -500 + s * 420;
        return (
          <g key={s}>
            <rect x={x} y={-200} width={400} height={1130} fill={shade(MR.leather, -0.45)} />
            {Array.from({ length: 6 }, (_, r) => (
              <g key={r}>
                {Array.from({ length: 11 }, (_, b) => {
                  const h = 110 + 40 * rand(b + r * 11, s + 3);
                  const w = 26 + 10 * rand(b, r + s);
                  const bx = x + 16 + b * 34;
                  const lean = rand(b * 3 + r, s) < 0.06 ? 8 : 0;
                  return <rect key={b} x={bx} y={-60 + r * 170 + (160 - h)} width={w} height={h} rx={3} fill={[MR.red, "#3E5A4A", MR.blue, MR.sand, "#7A4A3A", "#5A4A6A", "#A8743A"][(b * 3 + r * 5 + s) % 7]} transform={lean ? `rotate(${lean},${bx},${-60 + r * 170 + 160})` : undefined} />;
                })}
                <rect x={x} y={100 + r * 170} width={400} height={14} fill={shade(MR.leather, -0.2)} />
              </g>
            ))}
          </g>
        );
      })}
      <rect x={1240} y={-200} width={420} height={1130} fill={shade(MR.leather, -0.5)} />
      <rect x={1270} y={40} width={360} height={560} rx={180} fill="#FFD9A0" opacity={0.55} />
      <path d="M1450,40 L1450,600 M1270,320 L1630,320" stroke={shade(MR.leather, -0.5)} strokeWidth={14} />
    </g>
  ),
  mid: (
    <g>
      <Floor id={`${id}-f`} y={930} color="#6A4630" kind="boards" />
      <ellipse cx={960} cy={1080} rx={1000} ry={120} fill={MR.red} opacity={0.6} />
      <ellipse cx={960} cy={1080} rx={880} ry={92} fill="none" stroke={MR.sand} strokeWidth={8} opacity={0.5} />
    </g>
  ),
});

/** A soft round bell button (no text, no logo). Origin = centre. press 0..1, ring 0..1. */
const BellButton: React.FC<{ press: number; ring: number; f: number }> = ({ press, ring, f }) => {
  const sw = ring * 18 * Math.sin(f / 2.2);
  return (
    <g>
      <ellipse cx={0} cy={40} rx={260} ry={70} fill={P.contact} opacity={0.35} />
      <ellipse cx={0} cy={30} rx={240} ry={60} fill={shade(MR.red, -0.35)} />
      <g transform={`translate(0,${press * 22})`}>
        <circle cx={0} cy={-20} r={230} fill={shade(MR.red, -0.15)} />
        <circle cx={0} cy={-34} r={220} fill={MR.red} />
        <ellipse cx={-70} cy={-120} rx={110} ry={60} fill="#FFFFFF" opacity={0.16} />
        <g transform={`translate(0,-40) rotate(${sw},0,-80)`}>
          <path d="M-80,50 Q-80,-60 0,-80 Q80,-60 80,50 L100,70 L-100,70 Z" fill={MR.cream} />
          <circle cx={0} cy={-92} r={14} fill={MR.cream} />
          <circle cx={0} cy={88} r={22} fill={MR.cream} />
        </g>
      </g>
      {ring > 0 && [0, 1, 2].map((i) => {
        const t = ((f * 0.035 + i / 3) % 1);
        return [-1, 1].map((sd) => (
          <path key={`${i}${sd}`} d={`M${sd * (260 + t * 160)},${-160 - t * 40} Q${sd * (300 + t * 180)},-40 ${sd * (260 + t * 160)},${80 + t * 40}`} stroke={MR.cream} strokeWidth={12} fill="none" strokeLinecap="round" opacity={ring * (1 - t)} />
        ));
      })}
    </g>
  );
};

// approximate outlines of the two Georgian regions (lon, lat), drawn inside Georgia's recognised border
const ABKHAZIA: LL[] = [[40.0, 43.38], [40.5, 43.15], [41.0, 42.95], [41.4, 42.75], [41.6, 42.45], [41.78, 42.55], [42.1, 42.8], [42.15, 43.12], [41.6, 43.33], [41.0, 43.45], [40.4, 43.56]];
const S_OSSETIA: LL[] = [[43.45, 42.5], [43.7, 42.62], [44.1, 42.68], [44.45, 42.6], [44.6, 42.4], [44.45, 42.2], [44.2, 42.05], [43.9, 42.05], [43.6, 42.18], [43.45, 42.35]];

// NATO members by 2007 (ISO numeric): founders and earlier entrants, then the 1999 and 2004 waves
const NATO_OLD = ["250", "276", "826", "380", "724", "620", "528", "056", "442", "208", "578", "352", "300", "792"];
const NATO_1999 = ["616", "203", "348"];
const NATO_2004 = ["100", "233", "428", "440", "642", "703", "705"];

/** a country road with hills scrolling past (for the tandem). scroll = world px travelled. */
export const road = (f: number, id: string, scroll: number): Planes => ({
  bg: "#9CC8E0",
  far: (
    <g>
      <VGrad id={`${id}-s`} y={-700} h={1500} top="#7FB4D8" bottom="#E8F2F0" />
      {Array.from({ length: 6 }, (_, i) => <ellipse key={i} cx={((i * 700 - scroll * 0.05) % 4200) + 4200 * (((i * 700 - scroll * 0.05) % 4200) < -1000 ? 1 : 0) - 800} cy={160 + (i % 3) * 60} rx={200} ry={40} fill="#FFFFFF" opacity={0.7} />)}
      <path d="M-1200,640 Q-600,480 0,600 Q700,440 1400,580 Q2100,470 3400,600 L3400,900 L-1200,900 Z" fill="#9DBF8A" />
    </g>
  ),
  back: (
    <g>
      <path d="M-1200,760 Q-400,640 400,740 Q1200,650 2000,730 Q2800,650 3400,740 L3400,1000 L-1200,1000 Z" fill="#7FA86A" />
      {Array.from({ length: 22 }, (_, i) => {
        const x = ((((i * 260 - scroll * 0.6) % 5200) + 5200) % 5200) - 1400;
        return (
          <g key={i} transform={`translate(${x},${740 + (i % 3) * 14})`}>
            <rect x={-6} y={-40} width={12} height={40} fill="#6A4A30" />
            <ellipse cx={0} cy={-80} rx={44} ry={56} fill={i % 2 ? "#5E8A4E" : "#6E9A58"} />
          </g>
        );
      })}
    </g>
  ),
  mid: (
    <g>
      <rect x={-1400} y={900} width={5200} height={700} fill="#8FB46E" />
      <rect x={-1400} y={940} width={5200} height={160} fill="#6E6A64" />
      {Array.from({ length: 30 }, (_, i) => {
        const x = ((((i * 220 - scroll) % 6600) + 6600) % 6600) - 1800;
        return <rect key={i} x={x} y={1014} width={110} height={12} rx={6} fill="#E8E2D6" />;
      })}
    </g>
  ),
});

export const Wheel: React.FC<{ r: number; a: number }> = ({ r, a }) => (
  <g>
    <circle r={r} fill="none" stroke="#2A2A30" strokeWidth={14} />
    {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M0,0 L${Math.cos(a + (i * Math.PI) / 3) * r},${Math.sin(a + (i * Math.PI) / 3) * r}`} stroke="#9AA0AA" strokeWidth={3} />)}
    <circle r={10} fill="#9AA0AA" />
  </g>
);

/** caucasus valley: snow peaks, green slopes, a road. */
const caucasus = (f: number, id: string, opt: { smoke?: number } = {}): Planes => {
  const { smoke = 1 } = opt;
  return {
    bg: "#A9C4D8",
    far: (
      <g>
        <VGrad id={`${id}-s`} y={-700} h={1500} top="#8FB0CC" bottom="#E8EEF0" />
        <path d="M-1200,560 L-700,180 L-420,360 L-80,80 L300,380 L640,120 L1000,400 L1380,60 L1760,360 L2100,140 L2500,420 L3400,300 L3400,800 L-1200,800 Z" fill="#8A9AAE" />
        <path d="M-700,180 L-600,260 L-660,250 L-760,230 Z M-80,80 L40,200 L-40,180 L-150,150 Z M640,120 L760,230 L680,220 L560,190 Z M1380,60 L1500,180 L1420,170 L1290,140 Z M2100,140 L2220,250 L2140,240 L2020,210 Z" fill="#F4F6F8" />
        {smoke > 0 && [400, 1500, 2100].map((x, i) => Array.from({ length: 6 }, (_, k) => {
          const t = ((f * 0.4 + k * 50 + i * 30) % 300) / 300;
          const ox = (rand(k, i + 7) - 0.5) * 140 * t;
          return <circle key={`${i}${k}`} cx={x + t * 180 + ox} cy={640 - t * 380} r={50 + t * 120} fill="#7A7A80" opacity={0.28 * (1 - t) * smoke} />;
        }))}
      </g>
    ),
    back: (
      <g>
        <path d="M-1200,700 Q-300,560 600,660 Q1400,560 2200,650 Q2900,580 3400,640 L3400,1000 L-1200,1000 Z" fill="#6E9A58" />
        {Array.from({ length: 30 }, (_, i) => <ellipse key={i} cx={-1000 + i * 150 + 40 * rand(i, 2)} cy={680 + 50 * rand(i, 3)} rx={40} ry={50} fill={i % 2 ? "#4E7A40" : "#5E8A4E"} />)}
      </g>
    ),
    mid: (
      <g>
        <rect x={-1400} y={860} width={5200} height={800} fill="#7FA86A" />
        <path d="M-1400,940 Q960,900 3800,960 L3800,1080 Q960,1020 -1400,1080 Z" fill="#8A8270" />
      </g>
    ),
  };
};

const Barrier: React.FC<{ len?: number; up?: number }> = ({ len = 520, up = 0 }) => (
  <g>
    <ellipse cx={0} cy={6} rx={50} ry={10} fill={P.contact} opacity={0.4} />
    <rect x={-20} y={-160} width={40} height={160} rx={6} fill="#5A6070" />
    <g transform={`rotate(${-up * 70},0,-130)`}>
      <rect x={0} y={-144} width={len} height={28} rx={8} fill="#F4F0E6" />
      {Array.from({ length: Math.floor(len / 80) }, (_, i) => <rect key={i} x={20 + i * 80} y={-144} width={40} height={28} fill={P.stampRed} />)}
    </g>
  </g>
);

// ------------------------------------------------------------------ beats
export const CH09: Beats = {
  // at the tall office window beside a globe, hands behind his back
  s111: (lf, { dur }) => {
    const S = kremlinOffice(lf, "ko111");
    const k = drift(dur, [1300, 560, 1.15], [1360, 540, 1.28]);
    return (
      <Shot f={lf} k={k} id="ko111" bg={S.bg} far={S.far} back={S.back} mid={S.mid} air={<Motes2 f={lf} n={20} o={0.3} />}>
        <g transform="translate(1180,960)"><StandGlobe f={lf} r={110} spin={0.012} id="sg111" /></g>
        <PillCharacter d={P7} f={lf} x={1480} y={960} scale={1.1} armsBack act={{ seed: 1111, expr: [[0, "neutral"], [90, "scheming"]], gest: [[0, "behind"]], turn: [[0, 0.55]], look: [[0, 0.8, -0.1], [120, 0.5, -0.2]] }} />
      </Shot>
    );
  },

  // 25 April 2005: the hemicycle, he speaks at the tribune
  s112: (lf, { dur }) => {
    const speaker = (
      <g>
        <PillCharacter d={P7} f={lf} x={960} y={740} scale={0.55} shadow={false} act={{ seed: 1121, expr: [[0, "earnest"]], gest: [[0, "rest"], [50, "explain"], [130, "rest"], [170, "present"], [240, "rest"]], look: [[0, 0, 0.1]] }} />
        <g transform="translate(960,750)"><Podium s={0.55} /></g>
      </g>
    );
    const S = parliament(lf, "pl112", { speaker });
    const k = drift(dur, [960, 600, 1.0], [960, 620, 1.3]);
    return (
      <Shot f={lf} k={k} id="pl112" bg={S.bg} far={S.far} back={S.back} mid={S.mid}
        fg={<g transform="translate(640,1200)"><YearCard year="2005" sub="25 april" w={260} h={200} color={G.red} /></g>} />
    );
  },

  // close: a grave look at the podium
  "s112.the2": (lf, { dur }) => {
    const S = parliament(lf, "pl112b");
    const x = 960, y = 1180, sc = 1.7;
    const k = drift(dur, [960, 640, 1.0], [960, 630, 1.06]);
    return (
      <Shot f={lf} k={k} id="pl112b" bg={S.bg} far={S.far} back={S.back} dof={14}>
        <rect x={-1200} y={-800} width={4600} height={2400} fill="#0E1426" opacity={0.35} />
        <PillCharacter d={P7} f={lf} x={x} y={y} scale={sc} act={{ seed: 1122, expr: [[0, "sad"]], gest: [[0, "rest"]], look: [[0, 0, 0.6]], turn: [[0, -0.1]] }} />
        <g transform={`translate(${x},${y + 130})`}><Podium s={1.6} mic={false} /></g>
      </Shot>
    );
  },

  // motif B: the Soviet outline breaks into fifteen pieces
  "s112.catastrophe": (lf, { dur }) => {
    const center: LL = [60, 52];
    const scale = 760;
    const rect: [number, number, number, number] = [160, 60, 1600, 900];
    const cx = rect[0] + rect[2] / 2, cy = rect[1] + rect[3] / 2;
    const t = tween(lf, 16, dur - 6, 0, 1, E.outCubic);
    const S = mapWall(lf, "mw112", {
      center, scale, rect,
      extra: () => (
        <g>
          {USSR.map((c) => <path key={`h${c}`} d={countryPath(c, center, scale, cx, cy)} fill="#2A1E1A" opacity={0.7} />)}
          {USSR.map((c, i) => {
            const d = countryPath(c, center, scale, cx, cy);
            const a = (i / USSR.length) * Math.PI * 2 + 0.4;
            const r = c === "643" ? 0 : 90 + 70 * rand(i, 3);
            return (
              <g key={c} transform={`translate(${Math.cos(a) * r * t},${Math.sin(a) * r * t + (c === "643" ? 0 : 10 * t)})`}>
                <path d={d} fill="#000" opacity={0.3 * t} transform="translate(8,12)" />
                <path d={d} fill={c === "643" ? "#B85A4A" : ["#C9705A", "#D99A6A", "#E0B07A"][i % 3]} stroke="#F4EBD9" strokeWidth={2 + 2 * t} />
              </g>
            );
          })}
        </g>
      ),
    });
    const k = shaken(drift(dur, [880, 520, 1.15], [880, 520, 1.25]), lf, 16, 8, 20);
    return <Shot f={lf} k={k} id="mw112" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg} />;
  },

  // groups on drifting map pieces look back toward Russia
  "s112.leaving": (lf, { dur }) => {
    const S = stage(lf, "st112", { top: "#1C2A48", bottom: "#4A6FA5", floor: "#26344E", skyline: "none", cards: ["#2A3A60", "#22305A"] });
    const k = drift(dur, [960, 620, 1.0], [960, 640, 1.1]);
    const drift2 = tween(lf, 0, dur, 0, 1, E.inOutSine);
    const pieces: { x: number; y: number; w: number; seed: number; n: number; dir: 1 | -1 }[] = [
      { x: 280, y: 960, w: 340, seed: 1, n: 3, dir: 1 },
      { x: 560, y: 1080, w: 280, seed: 2, n: 2, dir: 1 },
      { x: 1400, y: 1060, w: 300, seed: 3, n: 2, dir: -1 },
      { x: 1680, y: 950, w: 340, seed: 4, n: 3, dir: -1 },
    ];
    return (
      <Shot f={lf} k={k} id="st112" bg={S.bg} far={S.far} back={S.back} mid={S.mid} air={<Motes2 f={lf} n={18} o={0.25} />}>
        {/* the large Russia piece in the middle, with a dashed new border */}
        <g transform="translate(960,860)">
          <path d="M-300,0 L-260,-60 L-120,-80 L40,-70 L200,-90 L320,-40 L300,30 L120,60 L-140,50 Z" fill="#B85A4A" />
          <path d="M-300,0 L-140,50 L120,60 L300,30 L300,46 L120,76 L-140,66 L-300,16 Z" fill={shade("#B85A4A", -0.3)} />
          <path d="M-330,-10 L-160,70 L130,80 L330,40" stroke="#F4EBD9" strokeWidth={6} strokeDasharray="18 14" fill="none" />
        </g>
        {pieces.map((p, i) => {
          const dx = -p.dir * 120 * drift2;
          return (
            <g key={i} transform={`translate(${p.x + dx},${p.y})`}>
              <path d={`M${-p.w / 2},0 L${-p.w / 2 + 30},-34 L${p.w / 2 - 20},-40 L${p.w / 2},-6 L${p.w / 2 - 30},26 L${-p.w / 2 + 40},30 Z`} fill={["#D99A6A", "#E0B07A", "#C9705A", "#D99A6A"][i]} />
              <path d={`M${-p.w / 2},0 L${-p.w / 2 + 40},30 L${p.w / 2 - 30},26 L${p.w / 2},-6 L${p.w / 2},8 L${p.w / 2 - 30},42 L${-p.w / 2 + 40},46 L${-p.w / 2},16 Z`} fill="#8A5A3A" />
              {Array.from({ length: p.n }, (_, j) => (
                <PillCharacter key={j} d={VOTER(120 + i * 4 + j)} f={lf} x={(j - (p.n - 1) / 2) * 92} y={-6} scale={0.5} act={{ seed: 1124 + i * 5 + j, expr: [[0, "sad"]], gest: [[0, j % 2 ? "clasp" : "rest"]], turn: [[0, p.dir * 0.6]], look: [[0, p.dir * 0.9, -0.1]] }} />
              ))}
            </g>
          );
        })}
      </Shot>
    );
  },

  // 10 February 2007: Munich
  s113: (lf, { dur }) => {
    const v = gview(lf, [[0, 37, 54, 900], [Math.round(dur * 0.75), 14, 49, 2300]]);
    return (
      <Globe f={lf} {...v} id="g-s113" edge={0.5}
        arcs={[{ from: PLACE.moscow, to: PLACE.munich, t0: 20, t1: 130 }]}
        pins={[{ at: PLACE.munich, t: 120, label: "munich", label2: "10 february 2007", t2: 146, flag: "de", side: 1 }]} />
    );
  },

  // at the lectern before Western leaders
  "s113.he": (lf, { dur }) => {
    const speaker = (
      <g>
        <PillCharacter d={P7} f={lf} x={960} y={706} scale={0.74} shadow={false} act={{ seed: 1131, expr: [[0, "angry"]], gest: [[0, "hold"]], look: [[0, 0, 0.15]] }} />
        <g transform="translate(960,712)"><GlassLectern s={0.5} /></g>
      </g>
    );
    const S = conference(lf, "cf113", { speaker });
    const k = drift(dur, [960, 600, 1.1], [960, 560, 1.45]);
    return <Shot f={lf} k={k} id="cf113" bg={S.bg} far={S.far} back={S.back} mid={S.mid} />;
  },

  // close: his finger taps the lectern
  s114: (lf, { dur }) => {
    const tap = Math.max(0, Math.sin((lf / 22) * Math.PI)) * (lf > 20 ? 1 : 0);
    // a push onto the tapping finger as he rejects the "U.S.-dominated world"
    const k = path([[0, 960, 560, 1.0], [50, 965, 562, 1.03, E.inOutSine], [96, 1060, 640, 1.2, E.inOutCubic], [dur, 1066, 644, 1.22, E.inOutSine]]);
    return (
      <Shot f={lf} k={k} id="cf114" bg="#101A30"
        far={<g><VGrad id="cf114-w" y={-700} h={1600} top="#0C1428" bottom="#1E3A6A" /><Bloom id="cf114-g" x={960} y={300} r={1100} color="#7FB0F0" o={0.35} /></g>}
        back={
          <g>
            <path d="M-1200,640 L3400,640 L3400,1600 L-1200,1600 Z" fill="#C9D6E8" />
            <rect x={-1200} y={640} width={4600} height={18} fill="#FFFFFF" opacity={0.6} />
            <path d="M-1200,700 L3400,700 L3400,1600 L-1200,1600 Z" fill="#9EC5F0" opacity={0.35} />
            <g transform="translate(500,620) rotate(-4)"><Sheet w={560} h={360} lines={7} seed={4} /></g>
          </g>
        }
        air={tap > 0.85 ? <circle cx={1140} cy={700} r={60 + 40 * tap} fill="none" stroke="#FFFFFF" strokeWidth={4} opacity={0.3} /> : null}>
        <InsertHand x={1150} y={760 - 60 * tap} rot={-25} sleeve={P.navy} cuff={P.shirt} shape="point" s={1.3} />
      </Shot>
    );
  },

  // Europe map: NATO tints spread east toward Russia's border; red glow
  "s114.called": (lf, { dur }) => {
    const center: LL = [24, 52];
    const scale = 1400;
    const t1 = 30, t2 = 70;
    const a1 = tween(lf, t1, t1 + 30, 0, 1), a2 = tween(lf, t2, t2 + 30, 0, 1);
    const blue = "#7FA6D8";
    const hl: Record<string, string> = Object.fromEntries([...NATO_OLD.map((c) => [c, blue] as [string, string])]);
    const S = mapTable(lf, "mt114", {
      center, scale, hl: { ...hl, "643": "#D9A28F" },
      extra: (pr) => {
        const arrows: [LL, LL][] = [[[8, 50], [19, 52]], [[10, 54], [23, 56.5]], [[14, 46], [25, 45]], [[5, 47], [17, 48.5]]];
        const glow = tween(lf, 90, 140, 0, 1);
        return (
          <g>
            {NATO_1999.map((c) => <path key={c} d={countryPath(c, center, scale, 960, 540)} fill={blue} opacity={a1} />)}
            {NATO_2004.map((c) => <path key={c} d={countryPath(c, center, scale, 960, 540)} fill={blue} opacity={a2} />)}
            {arrows.map(([a, b], i) => {
              const p = pr(a), q = pr(b);
              const tt = tween(lf, 20 + i * 14, 80 + i * 14, 0, 1, E.inOutCubic);
              const ex = p[0] + (q[0] - p[0]) * tt, ey = p[1] + (q[1] - p[1]) * tt;
              const ang = Math.atan2(q[1] - p[1], q[0] - p[0]) * 57.3;
              return (
                <g key={i} opacity={clamp(tt * 4)}>
                  <path d={`M${p[0]},${p[1]} L${ex},${ey}`} stroke="#2F5DA8" strokeWidth={22} strokeLinecap="round" />
                  <path d="M0,-30 L44,0 L0,30 Z" fill="#2F5DA8" transform={`translate(${ex},${ey}) rotate(${ang})`} />
                </g>
              );
            })}
            {(() => { const p = pr([9, 51.5]); return <Word x={p[0] - 40} y={p[1] - 120} text="nato" size={64} weight={800} color="#1E3A6A" o={clamp((lf - 30) / 14)} />; })()}
            {(() => { const p = pr([33, 55]); return <Bloom id="mt114-r" x={p[0]} y={p[1]} r={420} color="#E03A3A" o={0.45 * glow * (0.8 + 0.2 * Math.sin(lf / 6))} ry={600} />; })()}
          </g>
        );
      },
    });
    const k = drift(dur, [960, 540, 1.0], [1040, 540, 1.08]);
    return <Shot f={lf} k={k} id="mt114" bg={S.bg} far={S.far} back={S.back} mid={S.mid} />;
  },

  // the audience brushes it off: a shrug, a yawn, lint off a sleeve
  s115: (lf, { dur }) => {
    const k = drift(dur, [960, 600, 1.12], [960, 600, 1.2]);
    const chairs = [560, 960, 1360];
    return (
      <Shot f={lf} k={k} id="cf115" bg="#101A30"
        far={<g><VGrad id="cf115-w" y={-700} h={1700} top="#0C1428" bottom="#22324E" />{Array.from({ length: 6 }, (_, i) => <rect key={i} x={-1200} y={-100 + i * 120} width={4600} height={5} fill="#6A9AD8" opacity={0.15} />)}</g>}
        back={
          <g>
            {[0, 1].map((j) => Array.from({ length: 14 }, (_, i) => (
              <g key={`${j}${i}`} transform={`translate(${-200 + i * 170 + (j % 2) * 85},${560 + j * 110})`}>
                <Deputy f={lf} seed={300 + j * 20 + i} s={0.6 + j * 0.12} tired={rand(i, j + 3) < 0.25 ? 0.7 : 0} look={rand(i, j) - 0.5} />
              </g>
            )))}
            <rect x={-1200} y={800} width={4600} height={800} fill="#141E34" />
          </g>
        }
        air={<Bloom id="cf115-s" x={960} y={-100} r={900} color="#9EC5F0" o={0.2} />}>
        {chairs.map((x) => (
          <g key={x} transform={`translate(${x},1000)`}>
            <rect x={-130} y={-420} width={260} height={300} rx={40} fill="#2A3A5A" />
            <rect x={-150} y={-140} width={300} height={60} rx={20} fill="#33476A" />
          </g>
        ))}
        <PillCharacter d={OFFICIAL} f={lf} x={560} y={1000} scale={1.05} sit={1} act={{ seed: 1151, expr: [[0, "neutral"], [30, "tired"]], gest: [[0, "rest"], [24, "shrug"], [90, "rest"]], look: [[0, 0.3, 0]] }} />
        <PillCharacter d={VOTER(140)} f={lf} x={960} y={1000} scale={1.05} sit={1} act={{ seed: 1152, expr: [[0, "tired"]], gest: [[0, "rest"], [40, "think"], [120, "rest"]], look: [[0, 0, -0.4]], talk: [[44, 100]] }} />
        <PillCharacter d={OFFICER_GREY} f={lf} x={1360} y={1000} scale={1.05} sit={1} act={{ seed: 1153, expr: [[0, "neutral"]], gest: [[0, "rest"], [20, "chest"], [44, "fold"], [70, "chest"], [94, "fold"]], look: [[0, -0.6, 0.6]] }} />
      </Shot>
    );
  },

  // a history book's pages flip and stop at a fork in the road, 2007
  s116: (lf, { dur }) => {
    const S = deskTop(lf, "dt116", { wood: "#6A4630", leather: "#3E2E24" });
    const k = drift(dur, [960, 540, 1.0], [960, 540, 1.1]);
    const flips = 5;
    const fl = (i: number) => tween(lf, 10 + i * 20, 34 + i * 20, 0, 1, E.inOutSine);
    const done = lf > 10 + (flips - 1) * 20 + 24;
    const bx = 960, by = 560, pw = 620, ph = 760;
    const PageLines: React.FC<{ x: number; seed: number }> = ({ x, seed }) => (
      <g>{Array.from({ length: 14 }, (_, i) => <rect key={i} x={x + 60} y={by - ph / 2 + 80 + i * 44} width={(pw - 140) * (0.6 + 0.4 * rand(i, seed))} height={12} rx={6} fill="#B8A888" />)}</g>
    );
    return (
      <Shot f={lf} k={k} id="dt116" bg={S.bg} far={S.far} back={S.back} air={<Motes2 f={lf} n={20} o={0.3} />}>
        <rect x={bx - pw - 30} y={by - ph / 2 - 20} width={pw * 2 + 60} height={ph + 50} rx={20} fill="#6A2A24" />
        <rect x={bx - pw - 10} y={by - ph / 2 + 10} width={pw * 2 + 30} height={ph} rx={8} fill="#000" opacity={0.2} />
        <rect x={bx - pw} y={by - ph / 2} width={pw} height={ph} fill="#F2E8D2" />
        <rect x={bx} y={by - ph / 2} width={pw} height={ph} fill="#F6EEDC" />
        <PageLines x={bx - pw} seed={2} />
        {done ? (
          <g opacity={clamp((lf - 10 - (flips - 1) * 20 - 24) / 10)}>
            <Word x={bx + pw / 2} y={by - ph / 2 + 110} text="2007" size={84} weight={800} color="#3B2F2A" />
            <g transform={`translate(${bx + pw / 2},${by + 120})`}>
              <path d="M-260,-200 Q-120,-160 0,-140 Q120,-160 260,-200 L260,240 L-260,240 Z" fill="#B9D0A0" />
              <path d="M-40,240 Q-20,60 0,20 Q20,60 40,240 Z" fill="#C9B48A" />
              <path d="M0,20 Q-60,-60 -200,-150 L-170,-160 Q-40,-80 -6,10 Z" fill="#C9B48A" />
              <path d="M0,20 Q60,-60 200,-150 L170,-160 Q40,-80 6,10 Z" fill="#C9B48A" />
              <g transform="translate(-210,-150)"><rect x={-6} y={-30} width={12} height={30} fill="#6A4A30" /><ellipse cx={0} cy={-50} rx={26} ry={30} fill="#4A7A40" /></g>
              <g transform="translate(210,-150)"><path d="M0,-80 L30,0 L-30,0 Z" fill="#7A8A9A" /><path d="M0,-80 L10,-56 L-10,-56 Z" fill="#F4F6F8" /></g>
              <g transform="translate(0,120)"><rect x={-6} y={-90} width={12} height={90} fill="#6A4A30" /><rect x={-70} y={-90} width={60} height={24} rx={4} fill="#8A6A4A" transform="rotate(-12,-10,-78)" /><rect x={10} y={-80} width={60} height={24} rx={4} fill="#8A6A4A" transform="rotate(12,10,-68)" /></g>
            </g>
          </g>
        ) : (
          <PageLines x={bx} seed={9} />
        )}
        {Array.from({ length: flips }, (_, i) => {
          const t = fl(i);
          if (t <= 0 || t >= 1) return null;
          const sx = Math.cos(t * Math.PI);
          return (
            <g key={i} transform={`translate(${bx},0) scale(${sx},1)`}>
              <rect x={0} y={by - ph / 2} width={pw} height={ph} fill={sx > 0 ? "#F6EEDC" : "#EADFC6"} />
              <rect x={0} y={by - ph / 2} width={pw} height={ph} fill="#000" opacity={0.12 * (1 - Math.abs(sx))} />
            </g>
          );
        })}
        <rect x={bx - 6} y={by - ph / 2} width={12} height={ph} fill="#C9B89A" />
      </Shot>
    );
  },

  // 2008: a door marked "president" with a red barrier across it
  s117: (lf, { dur, T }) => {
    const S = corridor(lf, "cr117", {});
    const stop = Math.max(60, T.find(117, "barred") - 10);
    const w = stroll(lf, 0, stop, 300, 820, 120);
    const k = drift(dur, [760, 620, 1.2], [960, 600, 1.3]);
    const door = (
      <g>
        <rect x={1050} y={300} width={380} height={630} rx={10} fill="#3A1C18" />
        {[0, 1].map((i) => <rect key={i} x={1066 + i * 182} y={316} width={166} height={600} rx={6} fill="#6A3A24" />)}
        {[0, 1].map((i) => <rect key={`p${i}`} x={1090 + i * 182} y={360} width={118} height={220} rx={6} fill="none" stroke="#D9B45A" strokeWidth={5} opacity={0.7} />)}
        <circle cx={1226} cy={640} r={10} fill="#D9B45A" />
        <circle cx={1254} cy={640} r={10} fill="#D9B45A" />
        <g transform="translate(1240,250)"><Plate text="president" w={300} h={70} size={36} /></g>
      </g>
    );
    const bar = tween(lf, 6, 40, 0, 1, E.outBack);
    return (
      <Shot f={lf} k={k} id="cr117" bg={S.bg} far={S.far} back={<g>{S.back}{door}</g>} mid={S.mid} near={S.near}>
        <g transform={`translate(1040,${640 - (1 - bar) * 30})`} opacity={clamp(bar * 2)}>
          <g transform="rotate(-8)"><rect x={0} y={-24} width={420} height={48} rx={14} fill="#F4F0E6" />{Array.from({ length: 5 }, (_, i) => <rect key={i} x={20 + i * 84} y={-24} width={42} height={48} fill={P.stampRed} />)}</g>
        </g>
        {[1020, 1460].map((x) => <g key={x} transform={`translate(${x},930)`}><ellipse cx={0} cy={4} rx={40} ry={8} fill={P.contact} opacity={0.4} /><rect x={-14} y={-300} width={28} height={300} rx={8} fill="#5A6070" /></g>)}
        <PillCharacter d={P7} f={lf} x={w.x} y={930} scale={1.0} walk={w.walk} act={{ seed: 1171, expr: [[0, "neutral"], [stop, "curious"], [stop + 40, "scheming"]], gest: [[0, "rest"]], turn: [[0, 0.5]], look: [[0, 0.8, 0], [stop, 0.6, 0.6], [stop + 30, 0.5, -0.4]] }} />
      </Shot>
    );
  },

  // two desks: his nameplate flips to "prime minister" as he sits
  s118: (lf, { dur }) => {
    const S = kremlinOffice(lf, "ko118");
    const k = drift(dur, [1060, 640, 1.2], [1100, 640, 1.26]);
    const fl = tween(lf, 20, 60, 0, 1, E.inOutSine);
    const sx = Math.abs(Math.cos(fl * Math.PI));
    return (
      <Shot f={lf} k={k} id="ko118" bg={S.bg} far={S.far} back={S.back} mid={S.mid}>
        <g transform="translate(660,920)">
          <rect x={-150} y={-440} width={300} height={360} rx={60} fill="#6A2420" />
          <rect x={-120} y={-410} width={240} height={300} rx={40} fill="#8A3A30" />
        </g>
        <g transform="translate(660,860) scale(0.8)"><BigDesk w={700} /></g>
        <g transform="translate(660,850)"><NameCard text="president" /></g>
        <g transform="translate(1400,920)">
          <rect x={-110} y={-360} width={220} height={280} rx={40} fill="#5A3A24" />
        </g>
        <PillCharacter d={P7} f={lf} x={1400} y={940} scale={1.05} sit={tween(lf, 0, 40, 0.3, 1, E.inOutSine)} act={{ seed: 1181, expr: [[0, "neutral"], [60, "scheming"]], gest: [[0, "clasp"]], look: [[0, -0.6, 0.2], [70, -0.2, 0.3]] }} />
        <g transform="translate(1400,880)">
          <rect x={-260} y={0} width={520} height={30} rx={8} fill="#5A3A24" />
          <rect x={-240} y={30} width={480} height={170} fill="#4A2E1C" />
        </g>
        <g transform={`translate(1400,870) scale(${sx},1)`}><NameCard text={fl < 0.5 ? "president" : "prime minister"} /></g>
      </Shot>
    );
  },

  // Dmitry Medvedev in the president's chair, a polite smile
  "s118.dmitry": (lf, { dur, T }) => {
    const S = kremlinOffice(lf, "ko118b");
    const x = 960, y = 940, sc = 1.15;
    const k = drift(dur, [960, 600, 1.3], [960, 590, 1.38]);
    const hd = pillHead(MEDVEDEV, x, y, sc, 1);
    const tM = Math.max(8, T.find(118, "dmitry") + 4);
    return (
      <Shot f={lf} k={k} id="ko118b" bg={S.bg} far={S.far} back={S.back} mid={S.mid}>
        <g transform={`translate(${x},${y - 20})`}>
          <rect x={-170} y={-520} width={340} height={440} rx={70} fill="#6A2420" />
          <rect x={-140} y={-490} width={280} height={380} rx={50} fill="#8A3A30" />
        </g>
        <PillCharacter d={MEDVEDEV} f={lf} x={x} y={y} scale={sc} sit={1} act={{ seed: 1182, expr: [[0, "happy"]], gest: [[0, "clasp"], [80, "present"], [130, "clasp"]], look: [[0, 0, 0], [60, -0.3, 0], [100, 0, 0]] }} />
        <g transform={`translate(${x},880)`}><BigDesk w={1000} /></g>
        <g transform={`translate(${x},870)`}><NameCard text="president" /></g>
        <Callout f={lf} at={tM} text="dmitry medvedev" x={hd.wx} y={hd.wy} r={hd.r} side={1} z={zAt(k, tM)} tone="light" size={54} />
      </Shot>
    );
  },

  // a tandem: he steers in front, the president rides behind with a pennant
  s119: (lf, { dur }) => {
    const scroll = lf * 7;
    const S = road(lf, "rd119", scroll);
    const k = drift(dur, [960, 720, 1.15], [960, 700, 1.22]);
    const bx = 960, by = 1030;
    const a = scroll / 90;
    const bob = 3 * Math.sin(lf / 5);
    return (
      <Shot f={lf} k={k} id="rd119" bg={S.bg} far={S.far} back={S.back} mid={S.mid} air={<Motes2 f={lf} n={12} o={0.2} />}>
        <g transform={`translate(${bx},${by})`}>
          <ellipse cx={0} cy={8} rx={420} ry={18} fill={P.contact} opacity={0.35} />
          <g transform="translate(-300,-90)"><Wheel r={90} a={a} /></g>
          <g transform="translate(320,-90)"><Wheel r={90} a={a} /></g>
          <path d="M-300,-90 L-180,-250 L120,-250 L320,-90 M-180,-250 L-60,-90 L200,-250 M-60,-90 L120,-250" stroke={G.red} strokeWidth={14} fill="none" strokeLinejoin="round" />
          <path d="M200,-250 L230,-340 L290,-340" stroke="#3A3A40" strokeWidth={12} fill="none" strokeLinecap="round" />
          {[-200, 110].map((sx) => <rect key={sx} x={sx - 40} y={-290} width={80} height={20} rx={10} fill="#2A2A30" />)}
          {/* pennant on the back */}
          <rect x={-360} y={-520} width={6} height={430} fill="#9AA0AA" />
          <g transform={`translate(-354,-520) rotate(${2 * Math.sin(lf / 8)})`}>
            <path d={`M0,0 L230,${8 + 6 * Math.sin(lf / 6)} L230,${66 + 6 * Math.sin(lf / 6)} L0,74 Z`} fill={G.blue} />
            <Word x={115} y={50} text="president" size={30} weight={700} color="#F4F0E6" />
          </g>
        </g>
        <PillCharacter d={MEDVEDEV} f={lf} x={bx - 200} y={by - 150 + bob} scale={0.95} sit={1} fidget={1} shadow={false} act={{ seed: 1191, expr: [[0, "happy"], [100, "nervous"]], gest: [[0, "clasp"]], turn: [[0, 0.4]], look: [[0, 0.8, 0], [80, 0.4, -0.3], [120, 0.9, 0]] }} />
        <PillCharacter d={P7} f={lf} x={bx + 130} y={by - 150 - bob} scale={1.0} sit={1} fidget={1} shadow={false} act={{ seed: 1192, expr: [[0, "proud"]], gest: [[0, "type"]], turn: [[0, 0.6]], look: [[0, 0.9, 0]] }} />
      </Shot>
    );
  },

  // August 2008: the Caucasus
  s120: (lf, { dur }) => {
    const v = gview(lf, [[0, 38, 50, 1200], [Math.round(dur * 0.8), 43, 42.6, 3400]]);
    return (
      <Globe f={lf} {...v} id="g-s120" edge={0.5}
        pins={[
          { at: PLACE.tskhinvali, t: 40, label: "south ossetia", label2: "august 2008", t2: 70, flag: "ge", side: 1 },
          { at: PLACE.sukhumi, t: 56, label: "abkhazia", side: -1 },
        ]} />
    );
  },

  // the green valley: tanks on the road, smoke below the peaks
  "s120.between": (lf, { dur }) => {
    const S = caucasus(lf, "cc120");
    const k = drift(dur, [900, 560, 1.0], [1020, 560, 1.08]);
    return (
      <Shot f={lf} k={k} id="cc120" bg={S.bg} far={S.far} back={S.back} mid={S.mid}>
        {[0, 1, 2, 3].map((i) => (
          <g key={i} transform={`translate(${-100 + i * 380 + lf * 2.2},${980 - i * 8})`}><Tank f={lf + i * 9} s={0.42} seed={i + 2} /></g>
        ))}
      </Shot>
    );
  },

  // the column halts at a striped barrier; a soldier raises his hand
  s121: (lf, { dur }) => {
    const S = caucasus(lf, "cc121", { smoke: 0.5 });
    const halt = tween(lf, 0, 90, 0, 1, E.outCubic);
    const k = drift(dur, [1100, 700, 1.35], [1060, 700, 1.4]);
    return (
      <Shot f={lf} k={k} id="cc121" bg={S.bg} far={S.far} back={S.back} mid={S.mid}>
        {[0, 1, 2].map((i) => (
          <g key={i} transform={`translate(${-500 + i * 520 + halt * 520},${1010})`}><Tank f={lf * (1 - halt) + i * 9} s={0.62} seed={i + 5} /></g>
        ))}
        <g transform="translate(1320,1010)"><Barrier len={500} /></g>
        <PillCharacter d={SOLDIER} f={lf} x={1560} y={1010} scale={0.9} facing={-1} act={{ seed: 1211, expr: [[0, "neutral"]], gest: [[0, "rest"], [50, "raise"]], look: [[0, -0.8, 0]], turn: [[0, -0.4]] }} />
      </Shot>
    );
  },

  // Georgia's map: two regions outlined (dashed) and stamped "recognized"
  "s121.and": (lf, { dur }) => {
    const center: LL = [43.2, 42.3];
    const scale = 12500;
    const st = [30, 76];
    const S = mapTable(lf, "mt121", {
      center, scale, fine: true, hl: { "268": "#E8D2A8", "643": "#D9A28F" },
      extra: (pr) => {
        const poly = (pts: LL[]) => pts.map((p, i) => `${i ? "L" : "M"}${pr(p)[0]},${pr(p)[1]}`).join(" ") + " Z";
        const regs = [{ pts: ABKHAZIA, at: [41.0, 43.05] as LL, name: "abkhazia", lx: -170, ly: -40, an: "end" as const, sy: 150 }, { pts: S_OSSETIA, at: [44.0, 42.36] as LL, name: "south ossetia", lx: 170, ly: -40, an: "start" as const, sy: 150 }];
        return (
          <g>
            <clipPath id="mt121-ge"><path d={countryPath("268", center, scale, 960, 540, true)} /></clipPath>
            {regs.map((r, i) => {
              const p = pr(r.at);
              const o = tween(lf, 6 + i * 10, 26 + i * 10, 0, 1);
              const sp = lf < st[i] ? 0 : clamp((lf - st[i]) / 8);
              return (
                <g key={i}>
                  <g clipPath="url(#mt121-ge)">
                    <path d={poly(r.pts)} fill="#C9705A" opacity={0.3 * o} />
                    <path d={poly(r.pts)} fill="none" stroke="#9E2A2B" strokeWidth={8} strokeDasharray="18 12" opacity={o} />
                  </g>
                  <Word x={p[0] + r.lx} y={p[1] + r.ly} text={r.name} size={48} weight={700} color="#3A2A1E" o={o} anchor={r.an} />
                  {sp > 0 && <g transform={`translate(${p[0]},${p[1] + r.sy}) scale(${1.4 - 0.4 * sp})`} opacity={sp}><StampMark text="recognized" w={380} size={38} rot={-8} /></g>}
                </g>
              );
            })}
          </g>
        );
      },
    });
    const hx = lf < (st[0] + st[1]) / 2 ? 0 : 1;
    const dn = (i: number) => Math.max(0, 1 - Math.abs(lf - st[i]) / 14);
    const near = clamp(1 - (Math.abs(lf - st[hx]) - 14) / 16);
    const k = drift(dur, [960, 540, 1.0], [960, 540, 1.06]);
    return (
      <Shot f={lf} k={k} id="mt121" bg={S.bg} far={S.far} back={S.back} mid={S.mid}>
        <StampHand f={lf} i={hx} down={dn(hx)} near={E.inOutCubic(near)} center={center} scale={scale} />
      </Shot>
    );
  },

  // later that year: deputies raise hands in a wave
  s122: (lf, { dur }) => {
    const S = parliament(lf, "pl122", { mode: "front", raise: (j, x) => clamp((lf - 30 - Math.abs(x - 960) * 0.05 - (4 - j) * 10) / 22) });
    const k = drift(dur, [960, 600, 1.05], [960, 640, 1.18]);
    return <Shot f={lf} k={k} id="pl122" bg={S.bg} far={S.far} back={S.back} mid={S.mid} air={<Motes2 f={lf} n={14} o={0.2} />} />;
  },

  // the constitution page: 4 struck through in red, 6 written beside it
  "s122.from": (lf, { dur, T }) => {
    const S = deskTop(lf, "dt122", { wood: "#5A3A24", leather: "#2E3A4A" });
    const k = drift(dur, [960, 540, 1.1], [960, 540, 1.16]);
    const tStrike = Math.max(4, T.find(122, "four") - 6);
    const tSix = Math.max(tStrike + 30, T.find(122, "six") - 6);
    const strike = tween(lf, tStrike, tStrike + 18, 0, 1, E.inOutCubic);
    const six = tween(lf, tSix, tSix + 24, 0, 1, E.inOutCubic);
    const pen = lf < tSix ? [700 + 260 * strike, 600 - 40 * strike] : [1040 + 140 * six, 560 + 30 * Math.sin(six * 9)];
    return (
      <Shot f={lf} k={k} id="dt122" bg={S.bg} far={S.far} back={S.back}>
        <g transform="translate(960,560) rotate(-3)">
          <rect x={-480} y={-380} width={960} height={760} rx={6} fill="#000" opacity={0.2} transform="translate(12,16)" />
          <rect x={-480} y={-380} width={960} height={760} rx={6} fill={P.paper} />
          <Word x={0} y={-290} text="constitution" size={56} weight={800} color="#3A2A1E" />
          <rect x={-200} y={-262} width={400} height={6} fill="#9E2A2B" opacity={0.7} />
          {Array.from({ length: 4 }, (_, i) => <rect key={i} x={-380} y={-210 + i * 40} width={760 * (0.6 + 0.4 * rand(i, 3))} height={12} rx={6} fill="#C9B89A" />)}
          <Word x={-360} y={60} text="term:" size={60} weight={700} color="#3A2A1E" anchor="start" />
          <Word x={-60} y={70} text="4" size={160} weight={800} color="#3A2A1E" />
          <Word x={320} y={60} text="years" size={60} weight={700} color="#3A2A1E" />
          <path d={`M-130,30 L${-130 + 150 * strike},${30 - 60 * strike}`} stroke="#C0392B" strokeWidth={16} strokeLinecap="round" opacity={strike > 0 ? 1 : 0} />
          <clipPath id="dt122-c"><rect x={40} y={-120} width={200 * six} height={240} /></clipPath>
          <g clipPath="url(#dt122-c)"><Word x={140} y={70} text="6" size={170} weight={800} color="#1E3A6A" /></g>
          {Array.from({ length: 3 }, (_, i) => <rect key={i} x={-380} y={180 + i * 40} width={760 * (0.5 + 0.5 * rand(i, 8))} height={12} rx={6} fill="#C9B89A" />)}
        </g>
        <g transform={`translate(${pen[0]},${pen[1]})`}>
          <rect x={-8} y={-10} width={16} height={190} rx={6} fill="#1E2A3A" transform="rotate(30)" />
          <InsertHand x={70} y={140} rot={-40} sleeve={P.nearBlack} cuff={P.shirt} shape="pinch" s={0.9} />
        </g>
      </Shot>
    );
  },

  // midroll: the warm library, a globe spinning
  s123: (lf, { dur }) => {
    const S = library(lf, "lb123");
    const k = drift(dur, [960, 560, 1.0], [960, 600, 1.12]);
    return (
      <Shot f={lf} k={k} id="lb123" bg={S.bg} far={S.far} back={S.back} mid={S.mid} air={<Motes2 f={lf} n={30} color="#FFD08A" o={0.35} />}>
        <g transform="translate(560,1000)">
          <ellipse cx={0} cy={6} rx={240} ry={20} fill={P.contact} opacity={0.4} />
          <rect x={-220} y={-260} width={440} height={200} rx={50} fill={MR.leather} />
          <rect x={-250} y={-120} width={500} height={120} rx={40} fill={shade(MR.leather, 0.1)} />
          {[-250, 200].map((x) => <rect key={x} x={x} y={-200} width={50} height={200} rx={20} fill={shade(MR.leather, -0.1)} />)}
        </g>
        <g transform="translate(1200,1010)"><StandGlobe f={lf} r={150} spin={0.03} id="sg123" sea={MR.blue} land={MR.sand} /></g>
        <g transform="translate(1560,1000)">
          <rect x={-90} y={-200} width={180} height={200} rx={8} fill="#5A3A24" />
          <rect x={-110} y={-220} width={220} height={24} rx={6} fill="#7A5434" />
          <rect x={-8} y={-360} width={16} height={140} fill="#2E2A2A" />
          <path d="M-70,-360 L70,-360 L40,-430 L-40,-430 Z" fill="#3E5A4A" />
          <Bloom id="lb123-lamp" x={0} y={-340} r={260} color="#FFD08A" o={0.5} />
          {[0, 1, 2].map((i) => <rect key={i} x={-60 + i * 4} y={-260 - i * 22} width={120 - i * 10} height={20} rx={4} fill={[MR.red, MR.blue, "#3E5A4A"][i]} />)}
        </g>
      </Shot>
    );
  },

  // close: a hand presses a soft round bell button; the bell rings (no text)
  "s123.subscribe": (lf, { dur, T }) => {
    const tP = Math.max(20, T.find(123, "subscribe") + 6);
    const press = Math.max(0, 1 - Math.abs(lf - tP - 8) / 10);
    const ring = clamp((lf - tP - 10) / 10) * (1 - clamp((lf - dur + 30) / 30));
    const hy = 980 - 280 * tween(lf, tP - 30, tP, 0, 1, E.inOutCubic) + 280 * tween(lf, tP + 30, tP + 60, 0, 1, E.inOutCubic) + press * 20;
    const k = drift(dur, [960, 560, 1.0], [960, 560, 1.06]);
    return (
      <Shot f={lf} k={k} id="lb123b" bg={MR.brown}
        far={<g><rect x={-1200} y={-800} width={4600} height={2400} fill={MR.brown} /><Bloom id="lb123b-l" x={960} y={400} r={1000} color="#FFD08A" o={0.35} /></g>}
        back={<g><rect x={-1200} y={620} width={4600} height={1000} fill={shade(MR.leather, -0.3)} />{Array.from({ length: 20 }, (_, i) => <path key={i} d={`M-1200,${660 + i * 40} Q960,${650 + i * 40 + 10 * Math.sin(i)} 3400,${660 + i * 40}`} stroke={shade(MR.leather, -0.4)} strokeWidth={4} fill="none" opacity={0.5} />)}</g>}
        air={<Motes2 f={lf} n={20} color="#FFD08A" o={0.3} />}>
        <g transform="translate(960,640)"><BellButton press={press} ring={ring} f={lf} /></g>
        <InsertHand x={1010} y={hy} rot={-10} sleeve={MR.blue} cuff={MR.cream} shape="point" s={1.4} />
      </Shot>
    );
  },
};

/** a lying name card on a desk (two-sided wedge). */
const NameCard: React.FC<{ text: string }> = ({ text }) => (
  <g>
    <path d="M-170,0 L170,0 L150,-70 L-150,-70 Z" fill="#E8E2D6" />
    <path d="M-170,0 L170,0 L170,8 L-170,8 Z" fill="#B8AFA0" />
    <Word x={0} y={-24} text={text} size={text.length > 10 ? 32 : 40} weight={700} color="#3A2A1E" />
  </g>
);

/** the stamping hand for s121.and: hovers over region i and presses when down = 1. */
const StampHand: React.FC<{ f: number; i: number; down: number; near: number; center: LL; scale: number }> = ({ i, down, near, center, scale }) => {
  const regs: LL[] = [[41.0, 43.05], [44.0, 42.36]];
  const p = mapProjector(center, scale)(regs[i]);
  return (
    <g transform={`translate(${p[0]},${p[1] + 150 - 140 * (1 - down) - 1100 * (1 - near)})`}>
      <ellipse cx={0} cy={6} rx={70} ry={14} fill={P.contact} opacity={0.3 * down} />
      <rect x={-70} y={-40} width={140} height={40} rx={8} fill={P.woodDark} />
      <rect x={-18} y={-140} width={36} height={100} rx={10} fill={P.woodDark} />
      <circle cx={0} cy={-150} r={34} fill={P.woodDark} />
      <InsertHand x={0} y={-170} rot={175} sleeve={P.navy} cuff={P.shirt} shape="fist" s={0.9} />
    </g>
  );
};
