// Chapter 13, the reflection (sentences 139-147). The film's motifs replay in pastel on a paper
// sunburst stage, then the grown creator sits at the same small desk, and the camera pulls out to
// the night Earth full of screens. The check is blank here: the script names no figure.
import React from "react";
import { E, clamp, rand, shade } from "../../lib/anim";
import { Beats } from "./beat";
import { PillCharacter, PillDesign } from "../putin/rig";
import { gview } from "../putin/globe";
import { Planes } from "../putin/sets";
import { Bloom, Motes2, Shot, VGrad, drift, shake } from "../putin/shot";
import { InsertHand } from "../putin/things";
import { CounterOnPlinth } from "./ch01";
import { ChocBar, Thumb } from "./ch03";
import { Star } from "./ch11";
import { J1, J2, J2sick, J3, J4, J5, J6 } from "./cast";
import { MB_PLACE, WGlobe } from "./geo";
import { CH, P } from "./palette";
import { Check } from "./props";
import { BED, bedroom } from "./sets";

const R = CH.reflect;

// ------------------------------------------------------------------ the memory stage
/** Pastel sunburst stage: paper rays, stacked era cut-outs, a soft floor. */
const memory = (f: number, id: string, opt: { cards?: boolean } = {}): Planes & { floor: number } => {
  const { cards = true } = opt;
  const floor = 880;
  return {
    bg: R.peach,
    floor,
    far: (
      <g>
        <VGrad id={`${id}-sky`} y={-800} h={2000} top={R.sky} bottom={R.peach} />
        <g transform={`translate(960,520) rotate(${f * 0.03})`}>
          {Array.from({ length: 24 }, (_, i) => (
            <path key={i} d="M0,0 L-120,-1600 L120,-1600 Z" fill={i % 2 ? R.rose : "#FFFFFF"} opacity={i % 2 ? 0.35 : 0.25} transform={`rotate(${i * 15})`} />
          ))}
        </g>
        <Bloom id={`${id}-sun`} x={960} y={520} r={600} color={R.sun} o={0.45} />
        <circle cx={960} cy={520} r={120} fill="#FFF4C4" opacity={0.85} />
      </g>
    ),
    back: (
      <g>
        {cards && [0, 1, 2].map((r) => (
          <path key={r} d={`M-900,${760 + r * 50} ${Array.from({ length: 26 }, (_, k) => `L${-900 + k * 160},${760 + r * 50 - 90 - 70 * rand(k, r + 11)} Q${-820 + k * 160},${700 + r * 50 - 130 * rand(k, r + 5)} ${-740 + k * 160},${760 + r * 50 - 90 - 70 * rand(k + 1, r + 11)}`).join(" ")} L3000,${760 + r * 50} L3000,1400 L-900,1400 Z`} fill={[R.lavender, R.rose, R.sky][r]} opacity={0.9} />
        ))}
      </g>
    ),
    mid: (
      <g>
        <rect x={-900} y={floor} width={3800} height={800} fill="#F3D6C8" />
        <rect x={-900} y={floor} width={3800} height={10} fill="#FFFFFF" opacity={0.5} />
        <ellipse cx={960} cy={floor + 30} rx={800} ry={50} fill="#000" opacity={0.06} />
      </g>
    ),
    fg: (
      <g>
        {Array.from({ length: 6 }, (_, i) => (
          <path key={i} d={`M${-300 + i * 520},1300 L${-200 + i * 520},1020 L${-100 + i * 520},1300 Z`} fill={i % 2 ? R.lavender : R.sun} opacity={0.75} />
        ))}
      </g>
    ),
  };
};

/** A character as a flat paper cut-out on a little stand. */
const CutOut: React.FC<{ d: PillDesign; f: number; x: number; y: number; s: number; seed: number; color: string; pop: number }> = ({ d, f, x, y, s, seed, color, pop }) => (
  <g transform={`translate(${x},${y}) scale(1,${pop}) translate(${-x},${-y})`}>
    <rect x={x - 150 * s} y={y - 560 * s} width={300 * s} height={560 * s} rx={60 * s} fill={color} />
    <rect x={x - 150 * s} y={y - 560 * s} width={300 * s} height={30 * s} rx={15 * s} fill="#FFFFFF" opacity={0.4} />
    <PillCharacter d={d} f={f} x={x} y={y - 20 * s} scale={s * 0.95} facing={1} shadow={false}
      act={{ seed, expr: [[0, "happy"]], gest: [[0, "rest"]], look: [[0, 0, 0.1]] }} />
    <path d={`M${x - 70 * s},${y} L${x + 70 * s},${y} L${x + 40 * s},${y - 24 * s} L${x - 40 * s},${y - 24 * s} Z`} fill={shade(color, -0.2)} />
  </g>
);

const ERAS: [PillDesign, string][] = [[J1, R.sky], [J2, R.lavender], [J3, R.rose], [J4, "#BFE3C6"], [J5, R.sun], [J6, R.lavender]];

// ------------------------------------------------------------------ beats
export const CH13: Beats = {
  // the pastel sunburst; the era cut-outs pop up in a row
  s139: (lf, { dur }) => {
    const S = memory(lf, "mm139");
    const k = drift(dur, [960, 560, 1.0], [960, 560, 1.08]);
    return (
      <Shot f={lf} k={k} id="mm139" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg} air={<Motes2 f={lf} n={30} o={0.4} color="#FFFFFF" />}>
        {ERAS.map(([d, c], i) => (
          <CutOut key={i} d={d} f={lf} x={330 + i * 252} y={S.floor + 20} s={0.62 + (i === 0 ? -0.06 : 0)} seed={1391 + i} color={c} pop={E.outBack(clamp((lf - 8 - i * 12) / 20))} />
        ))}
      </Shot>
    );
  },

  // motif A in pastel: the sick teenager at the second-hand laptop studying thumbnails
  s140: (lf, { dur }) => {
    const thumbs = (
      <g>
        {[0, 1, 2, 3].map((i) => <g key={i} transform={`translate(${-75 + (i % 2) * 150},${-160 + Math.floor(i / 2) * 90}) scale(0.4)`}><Thumb w={320} h={180} seed={i + 2} /></g>)}
      </g>
    );
    const S = bedroom(lf, "bd140", { mode: "pastel", screen: thumbs, lapGlow: 1.2 });
    const k = drift(dur, [960, 600, 1.18], [940, 610, 1.3]);
    return (
      <Shot f={lf} k={k} id="bd140" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg} air={<Motes2 f={lf} n={24} o={0.4} color="#FFFFFF" />}>
        {S.laptop}
        <PillCharacter d={J2sick} f={lf} x={BED.chairX} y={BED.floor} scale={1.25} sit={1} facing={-1}
          act={{ seed: 1401, expr: [[0, "curious"], [140, "earnest"]], gest: [[0, "type"], [120, "think"], [200, "type"]], look: [[0, -0.7, 0.4], [90, -0.5, 0.2], [150, -0.8, 0.4]], turn: [[0, -0.25]] }} />
        {S.deskFront}
      </Shot>
    );
  },

  // motif C in pastel: the counter rolls to 100,000
  s141: (lf, { dur, T }) => {
    const S = memory(lf, "mm141");
    const k = drift(dur, [960, 500, 1.04], [960, 500, 1.1]);
    const t1 = Math.max(60, T.find(141, "100000"));
    const v = Math.round(100000 * E.inOutCubic(clamp((lf - 6) / Math.max(30, t1 - 6))));
    return (
      <Shot f={lf} k={k} id="mm141" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg}>
        <CounterOnPlinth x={960} y={360} s={0.7} value={v} digits={6} id="od141" housing="#9C8AC0" glow={clamp((lf - t1) / 20)} />
      </Shot>
    );
  },

  // motif B in pastel: a check is handed over, hand to hand
  s142: (lf, { dur }) => {
    const S = memory(lf, "mm142", { cards: false });
    const k = drift(dur, [960, 540, 1.12], [960, 540, 1.2]);
    const pass = E.inOutCubic(clamp((lf - 20) / 70));
    const x = 1240 - 400 * pass;
    return (
      <Shot f={lf} k={k} id="mm142" bg={S.bg} far={S.far} back={S.back} mid={S.mid}>
        <InsertHand x={520} y={600 + 40 * (1 - E.outCubic(clamp((lf - 40) / 40)))} rot={90} shape="pinch" sleeve="#7E93B0" cuff="#E9E6E0" skin={P.skinWarm} />
        <g transform={`translate(${x},${560 - 30 * Math.sin(Math.PI * pass)}) rotate(${-4 + 6 * pass})`}>
          <Check amount="" w={620} h={280} paper="#EAF2E3" id="chk142" />
        </g>
        <InsertHand x={x + 330} y={600} rot={-90} shape="pinch" sleeve={P.beastBlue} cuff="#F4F1EA" skin={P.skinFair} />
      </Shot>
    );
  },

  // the fast race car hits the rulebook wall, in pastel
  s143: (lf, { dur }) => {
    const S = memory(lf, "mm143", { cards: false });
    const k = drift(dur, [860, 560, 1.0], [1060, 560, 1.04]);
    const tHit = Math.round(dur * 0.55);
    const cx = Math.min(1180, 200 + 980 * E.inCubic(clamp(lf / tHit)));
    const sh = shake(lf, tHit, 10, 20);
    const bounce = lf > tHit ? -40 * Math.exp(-(lf - tHit) / 10) * Math.abs(Math.sin((lf - tHit) / 4)) : 0;
    return (
      <Shot f={lf} k={k} id="mm143" bg={S.bg} far={S.far} back={S.back} mid={S.mid}>
        <g transform={`translate(${sh.x ?? 0},${sh.y ?? 0})`}>
          {Array.from({ length: 9 }, (_, r) => Array.from({ length: 3 }, (_, c) => (
            <g key={`${r}-${c}`} transform={`translate(${1240 + c * 150 + (r % 2) * 70},${S.floor - 40 - r * 70})`}>
              <rect x={-70} y={-30} width={140} height={60} rx={6} fill={[R.rose, R.lavender, R.sky][(r + c) % 3]} />
              <rect x={-60} y={-22} width={120} height={44} rx={4} fill="#FFFFFF" opacity={0.7} />
            </g>
          )))}
          <g transform={`translate(${cx},${S.floor + bounce}) rotate(${lf > tHit ? -6 * Math.exp(-(lf - tHit) / 14) : 0})`}>
            <path d="M-200,-30 L-150,-90 L40,-100 L120,-60 L200,-50 L210,-10 L-210,-10 Z" fill={R.sky} />
            <path d="M-120,-88 L20,-96 L70,-60 L-140,-60 Z" fill="#FFFFFF" opacity={0.7} />
            {[-130, 130].map((x) => <g key={x}><circle cx={x} cy={-6} r={36} fill="#5A606C" /><circle cx={x} cy={-6} r={14} fill="#F4EBD9" /></g>)}
            {lf < tHit && Array.from({ length: 3 }, (_, i) => <rect key={i} x={-320 - i * 60} y={-80 + i * 24} width={80} height={6} rx={3} fill="#FFFFFF" opacity={0.7} />)}
          </g>
          {lf > tHit && Array.from({ length: 6 }, (_, i) => {
            const a = -Math.PI / 2 + (i - 2.5) * 0.4, d = (lf - tHit) * 6;
            return <circle key={i} cx={1190 + Math.cos(a) * d} cy={S.floor - 60 + Math.sin(a) * d} r={10} fill="#FFFFFF" opacity={clamp(1 - (lf - tHit) / 30)} />;
          })}
        </g>
      </Shot>
    );
  },

  // the cracked statue, in pastel, now taped
  "s143.collided": (lf, { dur }) => {
    const S = memory(lf, "mm143b", { cards: false });
    const k = drift(dur, [960, 500, 1.1], [960, 490, 1.18]);
    const tape = (t0: number) => E.outCubic(clamp((lf - t0) / 18));
    return (
      <Shot f={lf} k={k} id="mm143b" bg={S.bg} far={S.far} back={S.back} mid={S.mid}>
        <rect x={760} y={820} width={400} height={300} fill="#E9D8EF" />
        <rect x={730} y={800} width={460} height={40} rx={8} fill="#F6E8F4" />
        <PillCharacter d={J5} f={0} x={960} y={810} scale={1.3} facing={1} tint={["#E2AE3E", 0.85]} shadow={false}
          act={{ seed: 1431, expr: [[0, "neutral"]], gest: [[0, "rest"]], look: [[0, 0, 0]] }} />
        <path d="M930,270 L970,380 L920,470 L990,560 L940,680 L980,800" stroke="#7A6A8A" strokeWidth={5} fill="none" opacity={0.7} />
        {[[950, 360, 30], [955, 520, -25], [960, 690, 20]].map(([x, y, a], i) => (
          <g key={i} transform={`translate(${x},${y}) rotate(${a}) scale(${tape(30 + i * 30)},1)`}>
            <rect x={-70} y={-16} width={140} height={32} rx={4} fill="#FFFFFF" opacity={0.85} />
            {Array.from({ length: 6 }, (_, j) => <rect key={j} x={-60 + j * 22} y={-16} width={2} height={32} fill="#E1E4EA" />)}
          </g>
        ))}
      </Shot>
    );
  },

  // the bedroom window light becomes one point on the glowing globe
  s144: (lf, { dur }) => {
    const g = MB_PLACE.greenville;
    const v = gview(lf, [[0, g[0], g[1], 3200], [dur, g[0] + 30, g[1] + 8, 520]], E.inOutCubic);
    const sp = clamp((lf - 20) / (dur - 30));
    return (
      <WGlobe f={lf} {...v} sparks={0.05 + 0.95 * sp} id="g-s144"
        extra={(pr) => {
          const p = pr(g);
          return p.vis ? <g><Bloom id="g144-p" x={p.x} y={p.y} r={120} color="#FFD98A" o={0.8} /><circle cx={p.x} cy={p.y} r={10} fill="#FFF4C4" /></g> : null;
        }} />
    );
  },

  // motif A mirrored: the grown creator at the same small desk; the warehouse glows beyond the window
  s145: (lf, { dur }) => {
    const S = bedroom(lf, "bd145", { mode: "mogul", screen: <rect x={-150} y={-200} width={300} height={190} fill="#2C3E66" />, lapGlow: 1.0 });
    const k = drift(dur, [1000, 580, 1.12], [1000, 590, 1.24]);
    return (
      <Shot f={lf} k={k} id="bd145" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg} air={<Motes2 f={lf} n={20} o={0.3} color="#FFE2B0" />}>
        {S.laptop}
        <PillCharacter d={J6} f={lf} x={BED.chairX} y={BED.floor} scale={1.25} sit={1} facing={-1}
          act={{ seed: 1451, expr: [[0, "neutral"], [120, "happy"]], gest: [[0, "rest"], [90, "clasp"]], look: [[0, -0.6, 0.3], [100, 0.3, -0.2], [170, -0.4, 0.2]], turn: [[0, -0.2]] }} />
        {S.deskFront}
      </Shot>
    );
  },

  // close on the laptop: its screen reflects a crowd; a chocolate bar sits beside it
  s146: (lf, { dur }) => {
    const crowd = (
      <g>
        <rect x={-150} y={-200} width={300} height={190} fill="#1C2340" />
        {Array.from({ length: 4 }, (_, r) => Array.from({ length: 14 }, (_, i) => (
          <circle key={`${r}-${i}`} cx={-140 + i * 21 + (r % 2) * 10} cy={-30 - r * 20 + 2 * Math.sin(lf / 10 + i + r)} r={8} fill={["#C98F6A", "#8A5A3C", "#E8B793", "#5A3A28"][(i + r) % 4]} opacity={0.75} />
        )))}
        <Bloom id="bd146-s" x={0} y={-160} r={140} color="#FFE9B0" o={0.4} />
        <rect x={-150} y={-200} width={300} height={190} fill="#FFFFFF" opacity={0.08} />
      </g>
    );
    const S = bedroom(lf, "bd146", { mode: "mogul", screen: crowd, lapGlow: 1.4 });
    const k = drift(dur, [860, 640, 2.1], [870, 640, 2.25]);
    return (
      <Shot f={lf} k={k} id="bd146" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg}>
        {S.laptop}
        <PillCharacter d={J6} f={lf} x={BED.chairX} y={BED.floor} scale={1.25} sit={1} facing={-1}
          act={{ seed: 1461, expr: [[0, "neutral"], [150, "happy"]], gest: [[0, "rest"]], look: [[0, -0.7, 0.3], [130, -0.3, 0.6], [200, -0.7, 0.3]], turn: [[0, -0.2]] }} />
        {S.deskFront}
        <g transform={`translate(${BED.lapX - 230},${BED.deskTop - 20}) rotate(93)`}><ChocBar w={44} h={150} word="feastables" color={P.beastBlue} /></g>
      </Shot>
    );
  },

  // pull out from the bedroom window to the night Earth glowing with screens; hold
  s147: (lf, { dur }) => {
    const g = MB_PLACE.greenville;
    const v = gview(lf, [[0, g[0], g[1], 2600], [Math.round(dur * 0.75), -40, 28, 400], [dur + 60, -38, 28, 380]], E.inOutCubic);
    return (
      <WGlobe f={lf} {...v} sparks={1} id="g-s147"
        extra={(pr) => {
          const p = pr(g);
          return p.vis ? <g><Bloom id="g147-p" x={p.x} y={p.y} r={90} color="#FFD98A" o={0.7} /><circle cx={p.x} cy={p.y} r={7} fill="#FFF4C4" /></g> : null;
        }} />
    );
  },
};
