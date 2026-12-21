// Chapter 5, the one who understood (sentences 41-50): June 2017, the $10,000 sponsorship, the
// check on its pedestal, the three ordinary choices, the bench, the viral phone, and "paycheck"
// becoming "budget".
import React from "react";
import { E, clamp, rand, shade } from "../../lib/anim";
import { Beats } from "./beat";
import { PillCharacter, PillDesign, pillHead, stroll } from "../putin/rig";
import { Planes, stage } from "../putin/sets";
import { Bloom, Floor, Motes2, Shot, VGrad, drift } from "../putin/shot";
import { InsertHand } from "../putin/things";
import { greenville } from "./ch02";
import { CREW, J4, MANONBENCH } from "./cast";
import { CH, P } from "./palette";
import { Calendar, Check, FitWord, Phone } from "./props";
import { BED, bedroom, tableTop } from "./sets";

const U = CH.understood;
const AMOUNT = "$10,000";

// ------------------------------------------------------------------ props
/** A plain envelope, origin = centre. */
export const Envelope: React.FC<{ w?: number; h?: number; color?: string; glow?: number }> = ({ w = 220, h = 140, color = "#F7F1E3", glow = 0 }) => (
  <g>
    {glow > 0 && <circle r={w * 0.9} fill={P.gold} opacity={0.18 * glow} />}
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={10} fill={color} />
    <path d={`M${-w / 2},${-h / 2} L0,${h * 0.08} L${w / 2},${-h / 2}`} fill={shade(color, -0.08)} />
    <path d={`M${-w / 2},${h / 2} L${-w * 0.1},${-h * 0.02} M${w / 2},${h / 2} L${w * 0.1},${-h * 0.02}`} stroke={shade(color, -0.14)} strokeWidth={3} />
  </g>
);

/** The pedestal (motif B), origin = floor centre; the top surface is at y = -h. */
export const Pedestal: React.FC<{ h?: number; w?: number; color?: string }> = ({ h = 360, w = 300, color = "#E9E2D0" }) => (
  <g>
    <ellipse cx={0} cy={4} rx={w * 0.75} ry={24} fill="#000" opacity={0.25} />
    <rect x={-w * 0.62} y={-40} width={w * 1.24} height={40} rx={8} fill={shade(color, -0.1)} />
    <rect x={-w / 2} y={-h + 40} width={w} height={h - 80} fill={color} />
    <rect x={-w / 2} y={-h + 40} width={w * 0.18} height={h - 80} fill="#FFFFFF" opacity={0.25} />
    <rect x={w * 0.3} y={-h + 40} width={w * 0.2} height={h - 80} fill="#000" opacity={0.08} />
    <rect x={-w * 0.62} y={-h} width={w * 1.24} height={44} rx={8} fill={shade(color, -0.06)} />
  </g>
);

/** The check standing on a small easel, origin = the easel foot centre. */
const CheckOnEasel: React.FC<{ s?: number; id: string; glint?: number }> = ({ s = 0.6, id, glint = 0 }) => (
  <g transform={`scale(${s})`}>
    <path d="M-120,0 L-40,-330 M120,0 L40,-330 M0,0 L0,-320" stroke={P.woodDark} strokeWidth={14} strokeLinecap="round" />
    <g transform="translate(0,-220) rotate(-2)">
      <Check amount={AMOUNT} memo="quidd" id={id} />
      <Glint w={640} h={290} p={glint} id={`${id}-gl`} />
    </g>
  </g>
);

/** A light sweep across a w x h card centred on the origin; p 0..1. */
const Glint: React.FC<{ w: number; h: number; p: number; id: string }> = ({ w, h, p, id }) =>
  p <= 0 || p >= 1 ? null : (
    <g>
      <defs>
        <clipPath id={id}>
          <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={12} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id})`}>
        <path d={`M${-w / 2 - 200 + p * (w + 400)},${-h / 2 - 20} l80,0 l-160,${h + 40} l-80,0 Z`} fill="#FFFFFF" opacity={0.55} />
        <path d={`M${-w / 2 - 90 + p * (w + 400)},${-h / 2 - 20} l24,0 l-160,${h + 40} l-24,0 Z`} fill="#FFFFFF" opacity={0.4} />
      </g>
    </g>
  );

/** A thought bubble with an icon inside, origin = bubble centre. */
const Thought: React.FC<{ s?: number; kind: "rent" | "car" | "jar"; tail?: [number, number] }> = ({ s = 1, kind, tail = [-160, 220] }) => (
  <g transform={`scale(${s})`}>
    <circle cx={tail[0] * 0.45} cy={tail[1] * 0.45} r={24} fill="#FFFFFF" />
    <circle cx={tail[0] * 0.75} cy={tail[1] * 0.75} r={14} fill="#FFFFFF" />
    {[[-90, -20, 110], [40, -60, 120], [110, 30, 100], [-20, 60, 110], [-120, 50, 80]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#FFFFFF" />)}
    {kind === "rent" && (
      <g transform="translate(0,10)">
        <path d="M-90,-10 L0,-90 L90,-10 Z" fill="#C96A3B" />
        <rect x={-70} y={-12} width={140} height={100} fill="#F2B33D" />
        <rect x={-18} y={30} width={36} height={58} fill="#8A5E3E" />
        <rect x={30} y={8} width={28} height={28} fill="#A9D6E5" />
      </g>
    )}
    {kind === "car" && (
      <g transform="translate(0,20)">
        <path d="M-120,20 L-110,-20 L-60,-30 L-30,-70 L50,-70 L80,-30 L120,-20 L124,20 Z" fill="#E2574C" />
        <path d="M-24,-60 L44,-60 L66,-30 L-52,-30 Z" fill="#A9D6E5" />
        {[-70, 70].map((x) => <circle key={x} cx={x} cy={22} r={26} fill="#2B2B2B" />)}
        {[-70, 70].map((x) => <circle key={`h${x}`} cx={x} cy={22} r={10} fill="#C9CED8" />)}
      </g>
    )}
    {kind === "jar" && (
      <g transform="translate(0,20)">
        <rect x={-60} y={-80} width={120} height={140} rx={26} fill="#BFE3F2" opacity={0.7} />
        <rect x={-52} y={-100} width={104} height={28} rx={8} fill="#8A93A8" />
        {Array.from({ length: 9 }, (_, i) => <ellipse key={i} cx={-30 + (i % 3) * 30} cy={44 - Math.floor(i / 3) * 16} rx={20} ry={7} fill={i % 2 ? P.gold : P.goldDeep} />)}
      </g>
    )}
  </g>
);

// ------------------------------------------------------------------ street corner, golden hour
const streetCorner = (f: number, id: string): Planes & { floor: number; bench: number } => {
  const floor = 900;
  const bench = 960;
  return {
    bg: "#F7E9C7",
    floor,
    bench,
    far: (
      <g>
        <VGrad id={`${id}-sky`} y={-700} h={1700} top="#F2B880" bottom="#F9EBD2" />
        <Bloom id={`${id}-sun`} x={300} y={260} r={800} color="#FFE2A0" o={0.5} />
      </g>
    ),
    back: (
      <g>
        {/* brick shop fronts with awnings, no lettering */}
        {Array.from({ length: 7 }, (_, i) => {
          const x = -700 + i * 560;
          const c = ["#A65A44", "#C98A5A", "#8C6A54", "#B5704E"][i % 4];
          const aw = ["#2E5E4E", "#C96A3B", "#3C6FB4", "#7A3E3E"][i % 4];
          return (
            <g key={i}>
              <rect x={x} y={80} width={540} height={floor - 80} fill={c} />
              {Array.from({ length: 30 }, (_, r) => <rect key={r} x={x} y={80 + r * 26} width={540} height={2} fill={shade(c, -0.12)} />)}
              <rect x={x + 60} y={160} width={160} height={180} fill="#F3D9A4" opacity={0.85} />
              <rect x={x + 300} y={160} width={160} height={180} fill="#F3D9A4" opacity={0.85} />
              <rect x={x + 40} y={floor - 300} width={460} height={240} fill="#2A2F45" opacity={0.8} />
              <rect x={x + 40} y={floor - 300} width={460} height={240} fill="#FFE2A0" opacity={0.25} />
              {Array.from({ length: 7 }, (_, k) => <path key={k} d={`M${x + 30 + k * 70},${floor - 360} l70,0 l-10,50 l-50,0 Z`} fill={k % 2 ? aw : "#F4F1EA"} />)}
            </g>
          );
        })}
      </g>
    ),
    mid: (
      <g>
        <rect x={-1600} y={floor} width={5200} height={40} fill="#C9BFAE" />
        <Floor id={`${id}-sw`} y={floor + 40} color="#B8AE9E" kind="concrete" />
      </g>
    ),
    fg: (
      <g>
        <g transform="translate(1820,1160)">
          <rect x={-14} y={-900} width={28} height={900} fill="#2B3242" />
          <rect x={-50} y={-960} width={100} height={70} rx={20} fill="#2B3242" />
          <ellipse cx={0} cy={-900} rx={40} ry={16} fill="#FFE9B8" opacity={0.7} />
        </g>
        <path d="M-200,1120 L2200,1120 L2200,1200 L-200,1200 Z" fill="#8A8072" />
        {[0, 1, 2].map((i) => <ellipse key={i} cx={100 + i * 80} cy={1100} rx={60} ry={40} fill="#5E8A4A" />)}
      </g>
    ),
  };
};

/** A park bench, origin = floor centre; seat top at about y = -150. */
const Bench: React.FC<{ w?: number }> = ({ w = 640 }) => (
  <g>
    <ellipse cx={0} cy={4} rx={w * 0.55} ry={20} fill="#000" opacity={0.2} />
    {[-w / 2 + 40, w / 2 - 60].map((x) => <rect key={x} x={x} y={-150} width={20} height={150} fill="#2B3242" />)}
    <rect x={-w / 2} y={-170} width={w} height={28} rx={8} fill="#8A5E3E" />
    <rect x={-w / 2} y={-176} width={w} height={10} rx={5} fill="#A87650" />
    {[0, 1].map((i) => <rect key={i} x={-w / 2} y={-300 + i * 56} width={w} height={36} rx={8} fill="#8A5E3E" />)}
    {[-w / 2 + 40, w / 2 - 60].map((x) => <rect key={`b${x}`} x={x} y={-300} width={20} height={130} fill="#2B3242" />)}
  </g>
);

export const CH05: Beats = {
  // golden-hour Greenville; a calendar "june 2017" in a shop window
  s41: (lf, { dur }) => {
    const S = greenville(lf, "gv41");
    const k = drift(dur, [960, 380, 1.0], [1360, 560, 1.12]);
    return (
      <Shot f={lf} k={k} id="gv41" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg} air={<Motes2 f={lf} n={26} o={0.4} color="#FFE2A0" />}>
        {/* the corner shop window */}
        <g transform="translate(1560,880)">
          <rect x={-300} y={-520} width={600} height={520} fill="#C98A5A" />
          <path d="M-330,-540 L330,-540 L300,-470 L-300,-470 Z" fill="#2E5E4E" />
          {Array.from({ length: 8 }, (_, i) => <path key={i} d={`M${-330 + i * 82},-470 l82,0 l-10,40 l-62,0 Z`} fill={i % 2 ? "#2E5E4E" : "#F4F1EA"} />)}
          <rect x={-250} y={-420} width={500} height={340} fill="#2A2F45" />
          <rect x={-250} y={-420} width={500} height={340} fill="#FFE2A0" opacity={0.2} />
          <g transform="translate(-60,-400) scale(0.75)">
            <Calendar lines={["june", "2017"]} />
          </g>
          <path d="M60,-410 L240,-410 L120,-100 L60,-100 Z" fill="#FFFFFF" opacity={0.12} />
          <rect x={-250} y={-420} width={500} height={340} fill="none" stroke="#F4F1EA" strokeWidth={12} />
          <rect x={-270} y={-80} width={540} height={30} fill="#8A5E3E" />
        </g>
      </Shot>
    );
  },

  // the creator opens an email on the laptop; his face lit gold; jaw drops
  "s41.came": (lf, { dur }) => {
    const open = clamp((lf - 20) / 30);
    const mail = (
      <g>
        <rect x={-150} y={-200} width={300} height={190} fill="#F4F5F8" />
        <rect x={-150} y={-200} width={300} height={30} fill="#D5DBE3" />
        <g transform={`translate(0,${-100}) scale(${0.6 + 0.4 * E.outBack(open)})`} opacity={open}>
          <Envelope w={160} h={100} color="#FFE9A0" glow={open} />
        </g>
      </g>
    );
    const S = bedroom(lf, "bd41", { mode: "lamp", screen: mail, lapGlow: 1.3 });
    const k = drift(dur, [1040, 560, 1.12], [1080, 540, 1.3]);
    return (
      <Shot f={lf} k={k} id="bd41" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg} air={<Motes2 f={lf} n={18} o={0.35} color={U.amber} />}>
        {S.laptop}
        <PillCharacter d={J4} f={lf} x={BED.chairX} y={BED.floor} scale={1.25} sit={1} facing={-1} tint={[U.amber, 0.08 + 0.1 * open]}
          act={{ seed: 411, expr: [[0, "curious"], [55, "shocked"], [110, "joy"]], gest: [[0, "type"], [60, "headHands"]], look: [[0, 0.8, 0.3]], turn: [[0, 0.3]] }} />
        {S.deskFront}
      </Shot>
    );
  },

  // a sponsorship check slides into frame: "quidd" and "$10,000"
  s42: (lf, { dur, T }) => {
    const S = tableTop(lf, "tt42", { wood: "#B8875A", light: "#FFE9C2" });
    const k = drift(dur, [960, 540, 1.0], [960, 540, 1.08]);
    const tQ = T.find(42, "Quidd") - 30;
    const sl = E.outCubic(clamp((lf - Math.max(0, tQ)) / 40));
    const x = 960 - (1 - sl) * 1400;
    return (
      <Shot f={lf} k={k} id="tt42" bg={S.bg} far={S.far} back={S.back}>
        <g transform={`translate(${x},540) rotate(${-4 + (1 - sl) * -6}) scale(1.6)`}>
          <Check amount={AMOUNT} memo="quidd" id="ck42" />
        </g>
        <InsertHand x={x - 540} y={560} rot={90} sleeve={U.green} cuff="#E9E6E0" skin={P.skinTan} s={1} shape="flat" />
      </Shot>
    );
  },

  // the check's edge glints; the numbers shine
  "s42.offered": (lf, { dur, T }) => {
    const S = tableTop(lf, "tt42o", { wood: "#B8875A", light: "#FFE9C2" });
    const k = drift(dur, [1230, 560, 1.25], [1250, 560, 1.38]);
    const t0 = T.find(42, "10,000") - 20;
    return (
      <Shot f={lf} k={k} id="tt42o" bg={S.bg} far={S.far} back={S.back} air={<Motes2 f={lf} n={20} o={0.5} color={U.amber} />}>
        <Bloom id="tt42o-b" x={1240} y={560} r={600} color={U.amber} o={0.3 * clamp((lf - t0) / 30)} />
        <g transform="translate(960,540) rotate(-4) scale(1.6)">
          <Check amount={AMOUNT} memo="quidd" id="ck42o" />
          <Glint w={640} h={290} p={clamp((lf - t0) / 50)} id="ck42o-g" />
        </g>
      </Shot>
    );
  },

  // motif B planted: the $10,000 check on a pedestal under a spotlight
  s43: (lf, { dur }) => {
    const S = stage(lf, "st43", { top: "#2A2440", bottom: "#5A4A3A", floor: "#3A3028", cards: ["#4A3C34", "#3A3028"], spot: [960, 200], spotColor: U.cream, skyline: "none", floorY: 860 });
    const k = drift(dur, [760, 540, 1.0], [1160, 540, 1.04]);
    const w = stroll(lf, 0, dur * 0.55, 420, 1420, 100);
    const back = lf > dur * 0.55 ? stroll(lf, dur * 0.6, dur - 10, 1420, 1320, 80) : null;
    const m = back ?? w;
    return (
      <Shot f={lf} k={k} id="st43" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg} air={<Motes2 f={lf} n={30} o={0.4} color={U.amber} />}>
        <path d="M760,-200 L1160,-200 L1300,1000 L620,1000 Z" fill={U.cream} opacity={0.12} />
        <ellipse cx={960} cy={960} rx={360} ry={50} fill={U.cream} opacity={0.2} />
        <g transform="translate(960,960)">
          <Pedestal h={380} />
          <g transform="translate(0,-380)">
            <CheckOnEasel id="ck43" glint={((lf % 120) / 120) * 1.4 - 0.2} />
          </g>
        </g>
        <PillCharacter d={J4} f={lf} x={m.x} y={1000} scale={1.2} facing={back ? -1 : (m.facing as 1 | -1)} walk={m.walk}
          act={{ seed: 431, expr: [[0, "shocked"], [90, "joy"], [190, "shocked"]], gest: [[0, "headHands"], [120, "explainHi"], [180, "headHands"]], look: [[0, w.facing > 0 ? 0.6 : -0.6, -0.5], [180, -0.8, -0.6]] }} />
      </Shot>
    );
  },

  // three thought bubbles: rent, a car, a jar of savings
  s44: (lf, { dur, T }) => {
    const S = stage(lf, "st44", { top: "#F7E9C7", bottom: "#E8C890", floor: "#D9B477", cards: ["#EFD7A6", "#E6C487"], spot: [960, 300], spotColor: "#FFFFFF", skyline: "none", floorY: 900 });
    const k = drift(dur, [960, 520, 1.02], [960, 520, 1.08]);
    const ts = [T.find(44, "rent"), T.find(44, "car"), T.find(44, "pocketed")].map((t) => t - 16);
    const kinds = ["rent", "car", "jar"] as const;
    return (
      <Shot f={lf} k={k} id="st44" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg}>
        {kinds.map((kd, i) => {
          const p = E.outBack(clamp((lf - ts[i]) / 22));
          const bob = 8 * Math.sin(lf / 24 + i);
          return (
            <g key={kd} transform={`translate(${460 + i * 500},${420 + bob}) scale(${p})`} opacity={clamp(p * 2)}>
              <Thought kind={kd} s={1.05} tail={[i === 0 ? 180 : i === 2 ? -180 : 0, 240]} />
            </g>
          );
        })}
        {[0, 1, 2].map((i) => (
          <g key={i} transform={`translate(${520 + i * 440},960)`}>
            <PillCharacter d={CREW(i + 3)} f={lf} x={0} y={0} scale={0.8} facing={i === 2 ? -1 : 1} act={{ seed: 441 + i, expr: [[0, "happy"]], gest: [[0, "think"]], look: [[0, 0, -0.8]] }} />
          </g>
        ))}
      </Shot>
    );
  },

  // the creator turns away from the bubbles, a spark in his eyes
  s45: (lf, { dur }) => {
    const S = stage(lf, "st45", { top: "#F7E9C7", bottom: "#E8C890", floor: "#D9B477", cards: ["#EFD7A6", "#E6C487"], spot: [960, 300], spotColor: "#FFFFFF", skyline: "none", floorY: 900 });
    const x = 960, y = 1180, sc = 1.7;
    const hd = pillHead(J4, x, y, sc);
    const k = drift(dur, [960, hd.wy + 140, 1.4], [960, hd.wy + 120, 1.52]);
    const sp = E.outBack(clamp((lf - 50) / 18));
    return (
      <Shot f={lf} k={k} id="st45" bg={S.bg} far={S.far} back={S.back} mid={S.mid}>
        {[0, 1, 2].map((i) => (
          <g key={i} transform={`translate(${560 + i * 400},${300 - lf * 0.4})`} opacity={0.5 * (1 - clamp(lf / 80))}>
            <Thought kind={(["rent", "car", "jar"] as const)[i]} s={0.7} />
          </g>
        ))}
        <PillCharacter d={J4} f={lf} x={x} y={y} scale={sc} facing={1}
          act={{ seed: 451, expr: [[0, "curious"], [40, "scheming"]], gest: [[0, "rest"], [60, "fist"]], look: [[0, -0.6, -0.4], [40, 0.7, -0.1]], turn: [[0, -0.5], [36, 0.35]] }} />
        <g transform={`translate(${hd.wx + hd.r * 1.25},${hd.wy - hd.r * 0.75}) scale(${sp}) rotate(${lf * 3})`}>
          <path d="M0,-34 L8,-8 L34,0 L8,8 L0,34 L-8,8 L-34,0 L-8,-8 Z" fill="#FFFFFF" />
          <circle r={10} fill={U.amber} />
        </g>
      </Shot>
    );
  },

  // the bench: he sits beside the man at eye level and hands him the envelope; a friend films
  s46: (lf, { dur, T }) => {
    const S = streetCorner(lf, "sc46");
    const k = drift(dur, [940, 600, 1.02], [960, 620, 1.16]);
    const tH = T.find(46, "handed") - 10;
    const given = lf >= tH + 30;
    const by = S.floor + 60;
    const env = <g transform="rotate(180) translate(0,-46) rotate(-80)"><Envelope w={120} h={76} /></g>;
    return (
      <Shot f={lf} k={k} id="sc46" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg} air={<Motes2 f={lf} n={24} o={0.35} color="#FFE2A0" />}>
        <g transform={`translate(${S.bench},${by})`}>
          <Bench w={700} />
        </g>
        <PillCharacter d={MANONBENCH} f={lf} x={S.bench - 170} y={by} scale={1.2} sit={1} facing={1} rightProp={given ? env : undefined}
          act={{ seed: 461, expr: [[0, "neutral"], [tH + 10, "curious"], [tH + 40, "shocked"], [tH + 110, "joy"]], gest: [[0, "rest"], [tH + 10, "handshake"], [tH + 50, "mouth"], [tH + 170, "chest"]], look: [[0, 0.7, 0]] }} />
        <PillCharacter d={J4} f={lf} x={S.bench + 170} y={by} scale={1.2} sit={1} facing={-1} rightProp={given ? undefined : env}
          act={{ seed: 462, expr: [[0, "earnest"], [tH + 40, "happy"], [tH + 120, "joy"]], gest: [[0, "rest"], [tH - 10, "handshake"], [tH + 40, "rest"], [tH + 120, "chest"]], look: [[0, 0.7, 0]], turn: [[0, 0.2]] }} />
        {/* the friend filming */}
        <PillCharacter d={CREW(2)} f={lf} x={250} y={S.floor + 110} scale={1.25} facing={1}
          rightProp={<g transform="rotate(180) translate(0,-20)"><rect x={-50} y={-36} width={100} height={64} rx={12} fill="#30343F" /><circle cx={50} cy={-4} r={20} fill="#22252E" /><circle cx={-30} cy={-24} r={6} fill="#E2574C" /></g>}
          act={{ seed: 463, expr: [[0, "happy"]], gest: [[0, "fist"]], look: [[0, 0.8, 0]], turn: [[0, 0.4]] }} />
      </Shot>
    );
  },

  // a phone screen: the video card, hearts float up, the thumb scrolls
  s47: (lf, { dur }) => {
    const S = tableTop(lf, "tt47", { wood: "#8A6A4E", light: "#FFE9C2" });
    const k = drift(dur, [960, 540, 1.0], [960, 520, 1.1]);
    const scroll = (lf * 4) % 400;
    return (
      <Shot f={lf} k={k} id="tt47" bg={S.bg} far={S.far} back={S.back} air={<Motes2 f={lf} n={16} o={0.4} color={U.amber} />}>
        <g transform="translate(960,540) rotate(-6)">
          <Phone id="ph47" w={420} h={820}>
            {[0, 1, 2, 3].map((i) => (
              <g key={i} transform={`translate(0,${-260 + i * 400 - scroll})`}>
                <rect x={-180} y={-120} width={360} height={220} rx={16} fill={["#3FA34D", "#2F80ED", "#C96A3B", "#7A6AA8"][i]} />
                <path d="M-20,-30 L30,0 L-20,30 Z" fill="#FFFFFF" />
                <rect x={-180} y={120} width={240} height={18} rx={9} fill="#C9CED8" />
                <rect x={-180} y={150} width={160} height={14} rx={7} fill="#E1E5EA" />
              </g>
            ))}
            {Array.from({ length: 10 }, (_, i) => {
              const t = ((lf * 1.4 + i * 37) % 160) / 160;
              return (
                <g key={`h${i}`} transform={`translate(${120 + 30 * Math.sin(i + lf / 20)},${360 - t * 700}) scale(${0.6 + 0.4 * rand(i, 1)})`} opacity={1 - t}>
                  <path d="M0,10 C-30,-14 -20,-40 0,-24 C20,-40 30,-14 0,10 Z" fill="#E2574C" />
                </g>
              );
            })}
          </Phone>
        </g>
        <InsertHand x={1040} y={760 + 60 * Math.sin(lf / 14)} rot={-45} sleeve={P.navyHoodie} cuff="#E9E6E0" skin={P.skinBrown} s={1} shape="point" />
      </Shot>
    );
  },

  // other creators look at the pedestal, puzzled, scratching heads
  s48: (lf, { dur }) => {
    const S = stage(lf, "st48", { top: "#2A2440", bottom: "#5A4A3A", floor: "#3A3028", cards: ["#4A3C34", "#3A3028"], spot: [960, 200], spotColor: U.cream, skyline: "none", floorY: 860 });
    const k = drift(dur, [960, 560, 1.04], [960, 560, 1.14]);
    const xs = [420, 650, 1270, 1500];
    return (
      <Shot f={lf} k={k} id="st48" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg} air={<Motes2 f={lf} n={20} o={0.3} color={U.amber} />}>
        <path d="M760,-200 L1160,-200 L1300,1000 L620,1000 Z" fill={U.cream} opacity={0.1} />
        <g transform="translate(960,960)">
          <Pedestal h={380} />
          <g transform="translate(0,-380)">
            <CheckOnEasel id="ck48" />
          </g>
        </g>
        {xs.map((x, i) => (
          <PillCharacter key={i} d={CREW(i + 5)} f={lf} x={x} y={1000 + (i % 2) * 20} scale={1.12} facing={x < 960 ? 1 : -1}
            act={{ seed: 481 + i, expr: [[0, "curious"], [50 + i * 15, "nervous"]], gest: [[0, "rest"], [30 + i * 12, i % 2 ? "think" : "shrug"]], look: [[0, x < 960 ? 0.7 : -0.7, -0.4]], turn: [[0, x < 960 ? 0.3 : -0.3]] }} />
        ))}
      </Shot>
    );
  },

  // the check: the word "paycheck" crossed out with a red pen
  s49: (lf, { dur, T }) => {
    const S = tableTop(lf, "tt49", { wood: "#B8875A", light: "#FFE9C2" });
    const k = drift(dur, [860, 520, 1.3], [860, 520, 1.36]);
    const tP = T.find(49, "paycheck") + 4;
    const st = E.inOutCubic(clamp((lf - tP) / 26));
    return (
      <Shot f={lf} k={k} id="tt49" bg={S.bg} far={S.far} back={S.back}>
        <g transform="translate(960,560) rotate(-2) scale(1.7)">
          <Check amount={AMOUNT} memo="paycheck" strike={st} id="ck49" />
        </g>
        <RedPen x={960 - 270 * 1.7 + 280 * st * 1.7} y={560 + 4} />
      </Shot>
    );
  },

  // replaced by "budget"
  s50: (lf, { dur }) => {
    const S = tableTop(lf, "tt50", { wood: "#B8875A", light: "#FFE9C2" });
    const k = drift(dur, [820, 460, 1.55], [820, 460, 1.62]);
    const wr = E.inOutSine(clamp((lf - 6) / 50));
    return (
      <Shot f={lf} k={k} id="tt50" bg={S.bg} far={S.far} back={S.back}>
        <g transform="translate(960,560) rotate(-2) scale(1.7)">
          <Check amount={AMOUNT} memo="paycheck" strike={1} replace="budget" write={wr} id="ck50" />
        </g>
        <RedPen x={960 - 270 * 1.7 + 330 * wr * 1.7} y={560 - 70 * 1.7 + 6 * Math.sin(lf / 2)} />
      </Shot>
    );
  },
};

/** A red marker pen whose tip sits at (x, y), with the hand that holds it. */
const RedPen: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g>
    <g transform={`translate(${x},${y}) rotate(35)`}>
      <path d="M-14,-10 L14,-10 L4,14 L-4,14 Z" fill="#E2574C" transform="rotate(180) translate(0,-4)" />
      <rect x={-18} y={-260} width={36} height={250} rx={10} fill="#E2574C" />
      <rect x={-18} y={-260} width={36} height={60} rx={10} fill="#B83E35" />
    </g>
    <InsertHand x={x + 120} y={y - 170} rot={-145} sleeve={P.beastBlue} cuff="#E9E6E0" skin={P.skinWarm} s={0.85} shape="pinch" />
  </g>
);
