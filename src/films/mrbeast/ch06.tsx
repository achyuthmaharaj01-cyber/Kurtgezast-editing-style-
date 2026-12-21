// Chapter 6, the business-model turn (sentences 51-60): the flywheel loop (deal, stunt, views,
// a bigger deal), $10,000 then $100,000 then an island, the friends and the manager, outsiders
// shaking their heads, the flywheel today and the price tag that climbed.
import React from "react";
import { E, clamp, rand, shade } from "../../lib/anim";
import { Beats } from "./beat";
import { Callout } from "../putin/callout";
import { PillCharacter, PillDesign, pillHead, pillRightHand, stroll } from "../putin/rig";
import { Act } from "../../components/character/types";
import { Planes } from "../putin/sets";
import { Bloom, Floor, Motes2, Sheet, Shot, VGrad, drift, zAt } from "../putin/shot";
import { InsertHand } from "../putin/things";
import { EyeIcon } from "./ch04";
import { Envelope } from "./ch05";
import { AVA, CHANDLER, CREW, J4, J6, REED } from "./cast";
import { CH, P } from "./palette";
import { Calendar, CashStack, Check, FitWord, Flywheel, PriceTag } from "./props";
import { screenInsert, tableTop, warehouse } from "./sets";

const B = CH.business;

// ------------------------------------------------------------------ the loop machine
const R = 300;
/** Bucket i's hanging point for wheel angle `ang` (degrees), relative to the hub. */
const bucketAt = (ang: number, i: number, r = R) => {
  const a = ((ang + i * 90) * Math.PI) / 180;
  return { x: Math.sin(a) * r, y: -Math.cos(a) * r + 80 };
};

/** The flywheel with four buckets (no words) and their icons: a deal, a stunt, views, a bigger deal. */
const Loop: React.FC<{ ang: number; r?: number; glow?: number; color?: string; full?: number[] }> = ({ ang, r = R, glow = 0, color = "#8C5A3C", full = [1, 1, 1, 1] }) => (
  <g>
    <Flywheel r={r} ang={ang} labels={["", "", "", ""]} crank={false} glow={glow} color={color} bucket={B.yellow} />
    {[0, 1, 2, 3].map((i) => {
      const b = bucketAt(ang, i, r);
      return (
        <g key={i} transform={`translate(${b.x},${b.y - 30}) scale(${0.55 * full[i]})`} opacity={clamp(full[i] * 2)}>
          {i === 0 && <Envelope w={150} h={96} />}
          {i === 1 && <StuntBox />}
          {i === 2 && <EyeIcon s={1.4} />}
          {i === 3 && <Envelope w={190} h={120} color="#FFE9A0" />}
        </g>
      );
    })}
  </g>
);

/** A stunt prop: a wrapped mystery crate with a bow. */
const StuntBox: React.FC = () => (
  <g>
    <rect x={-80} y={-70} width={160} height={120} rx={10} fill={B.red} />
    <rect x={-14} y={-70} width={28} height={120} fill={B.yellow} />
    <rect x={-80} y={-20} width={160} height={24} fill={B.yellow} />
    <path d="M0,-70 C-50,-120 -70,-80 0,-70 C70,-80 50,-120 0,-70 Z" fill={B.yellow} />
  </g>
);

/** The workshop: pegboard, tool wall, warm hanging lamps, a lever stand that drives the wheel. */
const workshop = (f: number, id: string, opt: { big?: number } = {}): Planes & { floor: number; hub: [number, number] } => {
  const floor = 930;
  const { big = 0 } = opt;
  const hub: [number, number] = [900, 470];
  return {
    bg: "#3A2C25",
    floor,
    hub,
    far: (
      <g>
        <rect x={-900} y={-600} width={3800} height={2400} fill="#3A2C25" />
        <Bloom id={`${id}-w`} x={900} y={300} r={1300} color="#FFD27A" o={0.25 + big * 0.15} />
      </g>
    ),
    back: (
      <g>
        <rect x={-900} y={-300} width={3800} height={floor + 300} fill="#6E4E3A" />
        {Array.from({ length: 40 }, (_, i) => <rect key={i} x={-900 + i * 100} y={-300} width={6} height={floor + 300} fill="#5A3E30" />)}
        {/* pegboard with tools */}
        <rect x={1380} y={160} width={600} height={420} rx={10} fill="#C9A27A" />
        {Array.from({ length: 10 }, (_, r) => Array.from({ length: 14 }, (_, c) => <circle key={`${r}-${c}`} cx={1400 + c * 42} cy={180 + r * 40} r={4} fill="#8A6A4E" />))}
        {[["#E2574C", 1440, 220, 30, 140], ["#2F80ED", 1520, 210, 20, 180], ["#3A3F52", 1600, 240, 60, 40], ["#FFD23F", 1700, 220, 40, 120], ["#3FA34D", 1800, 260, 70, 50], ["#3A3F52", 1880, 220, 16, 200]].map(([c, x, y, w, h], i) => <rect key={i} x={x as number} y={y as number} width={w as number} height={h as number} rx={6} fill={c as string} />)}
        {/* shelf of boxes */}
        <rect x={-200} y={300} width={560} height={20} fill="#4A3226" />
        {[0, 1, 2, 3].map((i) => <rect key={i} x={-180 + i * 130} y={190 + (i % 2) * 20} width={110} height={110 - (i % 2) * 20} rx={6} fill={[B.blue, B.red, B.yellow, B.green][i]} opacity={0.8} />)}
        <rect x={-900} y={floor - 30} width={3800} height={30} fill="#4A3226" />
      </g>
    ),
    mid: (
      <g>
        <Floor id={`${id}-fl`} y={floor} color="#8A6A4E" kind="boards" />
        {/* the wheel's stand */}
        <path d={`M${hub[0] - 220},${floor} L${hub[0]},${hub[1]} L${hub[0] + 220},${floor}`} stroke="#4A3226" strokeWidth={40} fill="none" strokeLinejoin="round" />
        <rect x={hub[0] - 300} y={floor - 30} width={600} height={30} rx={8} fill="#4A3226" />
      </g>
    ),
    fg: (
      <g>
        {[300, 1500].map((x, i) => (
          <g key={x}>
            <path d={`M${x},-300 L${x},${-60 + 8 * Math.sin(f / 40 + i)}`} stroke="#22252E" strokeWidth={4} />
            <path d={`M${x - 70},${-60 + 8 * Math.sin(f / 40 + i)} L${x + 70},${-60 + 8 * Math.sin(f / 40 + i)} L${x + 40},-110 L${x - 40},-110 Z`} fill="#2E5E4E" />
            <Bloom id={`${id}-l${i}`} x={x} y={-40} r={300} color="#FFD27A" o={0.5} />
          </g>
        ))}
        <rect x={1600} y={1000} width={600} height={200} fill="#4A3226" />
        <rect x={1600} y={990} width={600} height={20} fill="#6E4E3A" />
      </g>
    ),
  };
};

/** The lever stand: a pivot at (x, y), the handle reaches the given hand point. */
const Lever: React.FC<{ x: number; y: number; hand: { x: number; y: number }; hub: [number, number] }> = ({ x, y, hand, hub }) => (
  <g>
    <path d={`M${x},${y} L${hub[0]},${hub[1]}`} stroke="#2B2B2B" strokeWidth={10} opacity={0.7} />
    <rect x={x - 30} y={y} width={60} height={930 - y} fill="#4A3226" />
    <path d={`M${x},${y} L${hand.x},${hand.y}`} stroke={P.woodDark} strokeWidth={22} strokeLinecap="round" />
    <circle cx={x} cy={y} r={22} fill={P.brass} />
    <circle cx={hand.x} cy={hand.y} r={18} fill={P.woodLight} />
  </g>
);

const pump = (lf: number, seed: number, per = 34): Act => ({
  seed,
  expr: [[0, "earnest"], [60, "happy"]],
  gest: Array.from({ length: 20 }, (_, i) => [i * per, i % 2 ? "carry" : "hold"] as [number, "carry" | "hold"]),
  look: [[0, -0.6, -0.2]],
  turn: [[0, -0.3]],
});

/** A clipboard held in the right hand. */
const clip = <g transform="rotate(180) translate(0,-40)"><rect x={-40} y={-56} width={80} height={110} rx={8} fill="#8A6A4E" /><rect x={-32} y={-44} width={64} height={90} fill="#F7F9FB" /><rect x={-16} y={-62} width={32} height={14} rx={4} fill="#9AA3B5" /></g>;

// ------------------------------------------------------------------ the friends' studio
const studio = (f: number, id: string): Planes & { floor: number } => {
  const floor = 940;
  return {
    bg: "#F7F1E3",
    floor,
    far: (
      <g>
        <rect x={-900} y={-600} width={3800} height={2400} fill="#E9E2D0" />
        <Bloom id={`${id}-w`} x={960} y={200} r={1400} color="#FFFFFF" o={0.4} />
      </g>
    ),
    back: (
      <g>
        <rect x={-900} y={-300} width={3800} height={floor + 300} fill="#F2E7CF" />
        {/* big colour blocks on the wall */}
        {[B.blue, B.yellow, B.red, B.green, B.blue, B.yellow].map((c, i) => <rect key={i} x={-500 + i * 520} y={120} width={360} height={360} rx={30} fill={c} opacity={0.85} transform={`rotate(${(i % 2 ? 1 : -1) * 3},${-320 + i * 520},300)`} />)}
        {/* softbox lights */}
        {[200, 1720].map((x, i) => (
          <g key={x}>
            <rect x={x - 6} y={500} width={12} height={floor - 500} fill="#3A3F52" />
            <rect x={x - 110} y={380} width={220} height={160} rx={14} fill="#FFFFFF" />
            <Bloom id={`${id}-s${i}`} x={x} y={460} r={360} color="#FFFFFF" o={0.5} />
          </g>
        ))}
        <rect x={-900} y={floor - 24} width={3800} height={24} fill="#D9CDB0" />
      </g>
    ),
    mid: <Floor id={`${id}-fl`} y={floor} color="#C9B69A" kind="concrete" />,
    fg: (
      <g>
        <path d="M-200,1100 C300,1040 600,1120 900,1080" stroke="#22252E" strokeWidth={18} fill="none" />
        <rect x={1640} y={980} width={300} height={200} rx={12} fill="#2B2F3A" />
        <rect x={1660} y={1000} width={260} height={40} rx={8} fill="#3A3F52" />
      </g>
    ),
  };
};

/** A handheld camera for a rightProp. */
const handCam = <g transform="rotate(180) translate(0,-24)"><rect x={-50} y={-36} width={100} height={64} rx={12} fill="#30343F" /><circle cx={52} cy={-4} r={22} fill="#22252E" /><circle cx={52} cy={-4} r={10} fill="#36C2F0" opacity={0.5} /><circle cx={-30} cy={-24} r={6} fill="#E2574C" /></g>;
/** A boom mic on a pole for a rightProp. */
const boom = <g transform="rotate(180) translate(0,-10)"><rect x={-6} y={-380} width={12} height={400} rx={6} fill="#3A3F52" /><g transform="translate(0,-400)"><rect x={-30} y={-60} width={60} height={90} rx={28} fill="#8A8F99" /><rect x={-24} y={-54} width={48} height={78} rx={24} fill="#A9AFB9" /></g></g>;

// ------------------------------------------------------------------ the island
const Island: React.FC<{ f: number; bow?: number }> = ({ f, bow = 1 }) => (
  <g>
    <ellipse cx={0} cy={30} rx={560} ry={90} fill="#3FA0A0" opacity={0.6} />
    <ellipse cx={0} cy={0} rx={500} ry={110} fill="#F2DCA0" />
    <ellipse cx={-30} cy={-30} rx={380} ry={110} fill="#5E9A4A" />
    {/* palms */}
    {[-260, 220, 330].map((x, i) => (
      <g key={x} transform={`translate(${x},-60)`}>
        <path d={`M0,0 Q${10 + i * 6},-120 ${20 + 6 * Math.sin(f / 30 + i)},-220`} stroke="#8A6A4E" strokeWidth={14} fill="none" />
        {[0, 1, 2, 3, 4].map((k) => <path key={k} d={`M${20},-220 q${-80 + k * 40},${-30 + Math.abs(k - 2) * 20} ${-130 + k * 65},${40}`} stroke="#3E7A3A" strokeWidth={22} fill="none" strokeLinecap="round" />)}
      </g>
    ))}
    {/* the house */}
    <g transform="translate(-20,-80)">
      <rect x={-110} y={-120} width={220} height={120} fill="#F7F1E3" />
      <path d="M-140,-120 L0,-210 L140,-120 Z" fill="#C96A3B" />
      <rect x={-30} y={-70} width={60} height={70} fill="#8A5E3E" />
      <rect x={50} y={-90} width={40} height={40} fill="#A9D6E5" />
    </g>
    {/* dock */}
    <g transform="translate(360,40)">
      <rect x={0} y={-10} width={300} height={24} fill="#8A6A4E" />
      {[20, 100, 180, 260].map((x) => <rect key={x} x={x} y={10} width={12} height={50} fill="#5A4636" />)}
    </g>
    {/* the bow on top */}
    <path d="M-20,-300 L-20,-80" stroke={B.red} strokeWidth={22} opacity={bow} />
    <g transform={`translate(-20,-330) scale(${1.3 * bow})`}>
      <path d="M0,0 C-60,-120 -200,-90 -170,-10 C-150,40 -60,30 0,0 Z" fill={B.red} />
      <path d="M0,0 C60,-120 200,-90 170,-10 C150,40 60,30 0,0 Z" fill={B.red} />
      <path d="M-20,-10 C-60,-70 -140,-70 -140,-20 M20,-10 C60,-70 140,-70 140,-20" stroke={shade(B.red, -0.2)} strokeWidth={8} fill="none" />
      <path d="M-10,10 L-90,150 L-60,140 L-50,170 M10,10 L90,150 L60,140 L50,170" stroke={B.red} strokeWidth={24} strokeLinejoin="round" strokeLinecap="round" fill="none" />
      <ellipse rx={34} ry={30} fill={shade(B.red, -0.15)} />
    </g>
  </g>
);

export const CH06: Beats = {
  // the flywheel starts turning in a warm workshop; he pumps the lever
  s51: (lf, { dur }) => {
    const S = workshop(lf, "ws51");
    const k = drift(dur, [760, 540, 1.0], [1060, 540, 1.04]);
    const ang = 30 + lf * lf * 0.004;
    const x = 1520, y = S.floor + 40, sc = 1.2;
    const act = pump(lf, 511);
    const hand = pillRightHand(J4, act, lf, x, y, sc, -1);
    return (
      <Shot f={lf} k={k} id="ws51" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg} air={<Motes2 f={lf} n={26} o={0.35} color="#FFD27A" />}>
        <g transform={`translate(${S.hub[0]},${S.hub[1]})`}>
          <Loop ang={ang} full={[0, 0, 0, 0]} />
        </g>
        <Lever x={1340} y={640} hand={hand} hub={S.hub} />
        <PillCharacter d={J4} f={lf} x={x} y={y} scale={sc} facing={-1} act={act} />
      </Shot>
    );
  },

  // bucket 1: a deal envelope drops in; bucket 2: money pours into a stunt
  s52: (lf, { dur, T }) => {
    const S = workshop(lf, "ws52");
    const k = drift(dur, [900, 470, 1.1], [900, 480, 1.15]);
    const ang = -20 + lf * 0.35;
    const tD = Math.max(0, T.find(52, "brand") - 20);
    const tS = T.find(52, "stunt") - 40;
    const b0 = bucketAt(ang, 0), b1 = bucketAt(ang, 1);
    const fall = E.inCubic(clamp((lf - tD) / 30));
    const hub = S.hub;
    const f0 = [clamp((lf - tD - 30) / 6), 0, 0, 0];
    f0[1] = clamp((lf - tS - 50) / 10);
    return (
      <Shot f={lf} k={k} id="ws52" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg}>
        <g transform={`translate(${hub[0]},${hub[1]})`}>
          <Loop ang={ang} full={f0} />
          {fall < 1 && (
            <g transform={`translate(${b0.x},${-700 + (b0.y - 30 + 700) * fall}) rotate(${(1 - fall) * 40}) scale(0.55)`}>
              <Envelope w={150} h={96} />
            </g>
          )}
          {/* coins pour from bucket 1 into the stunt crate on the floor */}
          {lf > tS && lf < tS + 70 && Array.from({ length: 14 }, (_, i) => {
            const u = ((lf - tS) * 0.04 + i / 14) % 1;
            return <ellipse key={i} cx={b1.x + 30 + u * 40 + rand(i, 1) * 10} cy={b1.y + 40 + u * (440 - b1.y)} rx={16} ry={6} fill={i % 2 ? P.gold : P.goldDeep} />;
          })}
        </g>
        <g transform={`translate(${hub[0] + b1.x + 70},${hub[1] + 520}) scale(${1 + 0.06 * Math.sin(clamp((lf - tS) / 70) * Math.PI * 4)})`}>
          <StuntBox />
        </g>
      </Shot>
    );
  },

  // bucket 3 fills with glowing view icons
  "s52.pull": (lf, { dur }) => {
    const S = workshop(lf, "ws52p");
    const ang = 0;
    const hub = S.hub;
    const b2 = bucketAt(ang, 2);
    const k = drift(dur, [hub[0] + b2.x, hub[1] + b2.y - 60, 1.7], [hub[0] + b2.x, hub[1] + b2.y - 60, 1.85]);
    const fill = clamp(lf / 90);
    return (
      <Shot f={lf} k={k} id="ws52p" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg} air={<Motes2 f={lf} n={20} o={0.4} color={P.gold} />}>
        <g transform={`translate(${hub[0]},${hub[1]})`}>
          <Loop ang={ang} full={[1, 1, 0, 0]} />
          <Bloom id="ws52p-b" x={b2.x} y={b2.y + 20} r={200} color={P.gold} o={0.5 * fill} />
          {Array.from({ length: 12 }, (_, i) => {
            const t0 = i * 7;
            const u = E.inOutCubic(clamp((lf - t0) / 40));
            if (lf < t0) return null;
            const sx = b2.x + (rand(i, 1) - 0.5) * 900, sy = b2.y - 400 - rand(i, 2) * 200;
            const ex = b2.x + (rand(i, 3) - 0.5) * 120, ey = b2.y + 50 - Math.floor(i / 4) * 24;
            return (
              <g key={i} transform={`translate(${sx + (ex - sx) * u},${sy + (ey - sy) * u})`}>
                <EyeIcon s={0.55} />
              </g>
            );
          })}
        </g>
      </Shot>
    );
  },

  // bucket 4 hands back a bigger envelope stamped "2x"; he catches it, nods
  "s52.charge": (lf, { dur, T }) => {
    const S = workshop(lf, "ws52c");
    const k = drift(dur, [1100, 560, 1.12], [1160, 560, 1.22]);
    const ang = 0;
    const hub = S.hub;
    const b3 = bucketAt(ang, 3);
    const tT = T.find(52, "twice") - 20;
    const fly = E.inOutCubic(clamp((lf - tT) / 34));
    const x = 1460, y = S.floor + 40, sc = 1.25;
    const act: Act = { seed: 521, expr: [[0, "curious"], [tT + 30, "proud"]], gest: [[0, "rest"], [tT + 10, "carry"]], look: [[0, -0.7, -0.2], [tT + 40, -0.3, 0.3]], turn: [[0, -0.3]], hop: [tT + 40] };
    const hand = pillRightHand(J4, act, lf, x, y, sc, -1);
    const sx = hub[0] + b3.x, sy = hub[1] + b3.y - 30;
    const ex = hand.x - 20, ey = hand.y + 40;
    const ix = sx + (ex - sx) * fly, iy = sy + (ey - sy) * fly - Math.sin(fly * Math.PI) * 220;
    const stamp = E.outBack(clamp((lf - tT - 44) / 14));
    return (
      <Shot f={lf} k={k} id="ws52c" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg}>
        <g transform={`translate(${hub[0]},${hub[1]})`}>
          <Loop ang={ang} full={[1, 1, 1, 0]} />
        </g>
        <PillCharacter d={J4} f={lf} x={x} y={y} scale={sc} facing={-1} act={act} />
        <g transform={`translate(${ix},${iy}) rotate(${(1 - fly) * -30})`}>
          <Envelope w={320} h={200} color="#FFE9A0" glow={fly} />
          <g transform={`rotate(-12) scale(${2.3 * stamp})`} opacity={clamp(stamp * 3)}>
            <rect x={-56} y={-38} width={112} height={76} rx={12} fill="none" stroke={B.red} strokeWidth={8} />
            <FitWord x={0} y={20} text="2x" w={84} size={56} color={B.red} weight={800} />
          </g>
        </g>
      </Shot>
    );
  },

  // a check "$10,000"
  s53: (lf, { dur }) => {
    const S = tableTop(lf, "tt53", { wood: "#B8875A" });
    const k = drift(dur, [960, 540, 1.0], [960, 540, 1.06]);
    const land = E.outBack(clamp((lf - 4) / 16));
    return (
      <Shot f={lf} k={k} id="tt53" bg={S.bg} far={S.far} back={S.back}>
        <g transform={`translate(960,540) rotate(-5) scale(${1.4 * (1.3 - 0.3 * land)})`} opacity={clamp(land * 3)}>
          <Check amount="$10,000" id="ck53" />
        </g>
      </Shot>
    );
  },

  // SNAP: a bigger check "$100,000" slams down on top
  s54: (lf, { dur }) => {
    const S = tableTop(lf, "tt54", { wood: "#B8875A" });
    const z = lf < 12 ? 1.0 + 0.2 * E.outQuint(lf / 12) : 1.2 + (lf - 12) * 0.0006;
    const k = drift(dur, [960, 540, z], [960, 540, z]);
    const slam = E.inCubic(clamp((lf - 2) / 12));
    const shake = lf > 14 ? Math.exp(-(lf - 14) / 5) * Math.sin((lf - 14) * 1.7) * 12 : 0;
    return (
      <Shot f={lf} k={k} id="tt54" bg={S.bg} far={S.far} back={S.back}>
        <g transform={`translate(${960 + shake},540)`}>
          <g transform="rotate(-5) scale(1.4)">
            <Check amount="$10,000" id="ck54a" />
          </g>
          <g transform={`rotate(3) scale(${1.7 * (1 + (1 - slam) * 0.6)})`} opacity={clamp(slam * 4)}>
            <Check amount="$100,000" id="ck54b" paper="#E3ECF5" w={700} h={310} />
          </g>
        </g>
      </Shot>
    );
  },

  // a private island with one house and a dock, a bow on top
  s55: (lf, { dur }) => {
    const k = drift(dur, [960, 380, 1.0], [960, 560, 1.1]);
    const bow = E.outBack(clamp((lf - 30) / 24));
    return (
      <Shot f={lf} k={k} id="is55" bg="#7FC1E0"
        far={<g><VGrad id="is55-sky" y={-700} h={1400} top="#7FC1E0" bottom="#DDF0F7" /><Bloom id="is55-sun" x={1500} y={160} r={600} color="#FFF4DC" o={0.6} />{[0, 1, 2].map((i) => <ellipse key={i} cx={((i * 700 + lf * 0.6) % 2600) - 300} cy={160 + i * 60} rx={160} ry={40} fill="#FFFFFF" opacity={0.8} />)}</g>}
        back={<g><rect x={-900} y={560} width={3800} height={1400} fill="#1FA2A6" />{Array.from({ length: 30 }, (_, i) => <path key={i} d={`M${-800 + (i % 10) * 360 + 30 * Math.sin(lf / 30 + i)},${620 + Math.floor(i / 10) * 140} q30,-12 60,0`} stroke="#FFFFFF" strokeWidth={4} fill="none" opacity={0.5} />)}</g>}
        fg={<g>{[0, 1].map((i) => <path key={i} d={`M-200,${1050 + i * 40} Q${400 + 40 * Math.sin(lf / 20 + i)},${1010 + i * 40} 960,${1050 + i * 40} T2200,${1050 + i * 40}`} stroke="#FFFFFF" strokeWidth={10} fill="none" opacity={0.4} />)}</g>}>
        <g transform={`translate(960,${720 + 4 * Math.sin(lf / 40)})`}>
          <Island f={lf} bow={bow} />
        </g>
      </Shot>
    );
  },

  // two childhood friends arrive with cameras; Chandler towers, grinning; a hug
  s56: (lf, { dur, T }) => {
    const S = studio(lf, "sd56");
    const k = drift(dur, [960, 560, 1.02], [960, 560, 1.12]);
    const tC = T.find(56, "Chandler") - 6;
    const ch = stroll(lf, 0, 90, 1900, 1180, 110);
    const fr = stroll(lf, 10, 100, 2100, 1560, 110);
    const sc = 1.15;
    const hd = pillHead(CHANDLER, ch.x, S.floor + 40, sc);
    return (
      <Shot f={lf} k={k} id="sd56" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg} air={<Motes2 f={lf} n={18} o={0.3} />}>
        <PillCharacter d={CREW(7)} f={lf} x={fr.x} y={S.floor + 30} scale={1.05} facing={-1} walk={fr.walk} rightProp={handCam}
          act={{ seed: 563, expr: [[0, "happy"]], gest: [[0, "point"]], look: [[0, -0.7, 0]] }} />
        <PillCharacter d={CHANDLER} f={lf} x={ch.x} y={S.floor + 40} scale={sc} facing={-1} walk={ch.walk} rightProp={handCam}
          act={{ seed: 561, expr: [[0, "happy"], [100, "joy"]], gest: [[0, "point"], [100, "explainHi"]], look: [[0, -0.7, 0.2]], hop: [110] }} />
        <PillCharacter d={J4} f={lf} x={860} y={S.floor + 40} scale={sc} facing={1}
          act={{ seed: 562, expr: [[0, "curious"], [70, "joy"]], gest: [[0, "rest"], [80, "explainHi"]], look: [[0, 0.8, -0.2]], hop: [96] }} />
        <Callout f={lf} at={tC} text="chandler hallow" x={hd.wx} y={hd.wy} r={hd.r} side={1} tone="dark" z={zAt(k, tC)} />
      </Shot>
    );
  },

  // a third friend joins, holding a boom mic; she waves and laughs
  "s56.and": (lf, { dur, T }) => {
    const S = studio(lf, "sd56a");
    const k = drift(dur, [1060, 520, 1.18], [1080, 520, 1.26]);
    const tA = T.find(56, "Ava") - 6;
    const a = stroll(lf, 0, 80, 1700, 1240, 100);
    const sc = 1.15;
    const hd = pillHead(AVA, a.x, S.floor + 40, sc);
    return (
      <Shot f={lf} k={k} id="sd56a" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg} air={<Motes2 f={lf} n={18} o={0.3} />}>
        <PillCharacter d={J4} f={lf} x={760} y={S.floor + 40} scale={sc} facing={1}
          act={{ seed: 565, expr: [[0, "happy"]], gest: [[0, "rest"], [60, "wave"], [120, "rest"]], look: [[0, 0.8, -0.1]] }} />
        <PillCharacter d={AVA} f={lf} x={a.x} y={S.floor + 40} scale={sc} facing={-1} walk={a.walk} rightProp={boom}
          act={{ seed: 566, expr: [[0, "happy"], [70, "joy"]], gest: [[0, "raise"]], look: [[0, -0.7, -0.1]] }} />
        <Callout f={lf} at={tA} text="ava kris tyson" x={hd.wx} y={hd.wy} r={hd.r} side={1} tone="dark" z={zAt(k, tA)} />
      </Shot>
    );
  },

  // a calendar "2018" and a contract with two signature lines; a pen signs
  s57: (lf, { dur }) => {
    const S = tableTop(lf, "tt57", { wood: "#5A4636", light: "#E9F2FA" });
    const k = drift(dur, [960, 540, 1.02], [960, 560, 1.1]);
    const sig = clamp((lf - 30) / 70);
    const n = 24;
    const pts = Array.from({ length: n + 1 }, (_, i) => [i / n, Math.sin(i * 1.1) * 18 - (i % 5) * 3] as [number, number]).filter(([u]) => u <= sig);
    const d = pts.map(([u, v], i) => `${i ? "L" : "M"}${860 + u * 240},${790 + v}`).join(" ");
    const tip = pts[pts.length - 1] ?? [0, 0];
    return (
      <Shot f={lf} k={k} id="tt57" bg={S.bg} far={S.far} back={S.back}>
        <g transform="translate(470,160) rotate(-6) scale(1.2)">
          <Calendar lines={["2018"]} />
        </g>
        <g transform="translate(1020,520) rotate(3)">
          <Sheet w={600} h={760} lines={14} seed={3} />
        </g>
        {[0, 1].map((i) => <rect key={i} x={840 + i * 0} y={810 + i * 90} width={300} height={4} fill="#5A606C" transform="rotate(3,1020,520)" />)}
        <path d={d} stroke={B.ink} strokeWidth={6} fill="none" strokeLinecap="round" transform="rotate(3,1020,520)" />
        <g transform={`rotate(3,1020,520) translate(${860 + tip[0] * 240},${790 + tip[1]})`}>
          <g transform="rotate(30)">
            <rect x={-10} y={-200} width={20} height={190} rx={6} fill={B.ink} />
            <path d="M-10,-10 L10,-10 L0,14 Z" fill="#C9CED8" />
          </g>
          <InsertHand x={90} y={-140} rot={-145} sleeve={P.beastBlue} cuff="#E9E6E0" skin={P.skinWarm} s={0.85} shape="pinch" />
        </g>
      </Shot>
    );
  },

  // the manager spreads charts while the creator scribbles on a whiteboard
  "s57.reed": (lf, { dur, T }) => {
    const S = studio(lf, "sd57");
    const k = drift(dur, [860, 540, 1.04], [1060, 540, 1.08]);
    const tR = T.find(57, "Reed") - 6;
    const sc = 1.15;
    const hd = pillHead(REED, 640, S.floor + 40, sc);
    const draw = clamp(lf / 160);
    return (
      <Shot f={lf} k={k} id="sd57" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg}>
        {/* chart easel */}
        <g transform={`translate(360,${S.floor})`}>
          <path d="M-120,0 L0,-560 L120,0" stroke="#5A4636" strokeWidth={14} fill="none" />
          <rect x={-170} y={-600} width={340} height={300} fill="#F7F9FB" />
          {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={-140 + i * 60} y={-330 - (40 + i * 40)} width={40} height={40 + i * 40} fill={[B.blue, B.blue, B.green, B.green, B.yellow][i]} />)}
        </g>
        <PillCharacter d={REED} f={lf} x={640} y={S.floor + 40} scale={sc} facing={-1}
          act={{ seed: 571, expr: [[0, "earnest"], [90, "proud"]], gest: [[0, "point"], [100, "explain"], [150, "point"]], talk: [[10, 170]], look: [[0, -0.7, -0.2], [100, 0.8, 0]], turn: [[0, -0.3], [100, 0.3]] }} />
        {/* the whiteboard he scribbles on */}
        <g transform={`translate(1620,${S.floor})`}>
          <rect x={-8} y={-300} width={16} height={300} fill="#8A93A8" />
          <rect x={-300} y={-720} width={600} height={420} rx={10} fill="#F7F9FB" stroke="#B8C2CC" strokeWidth={10} />
          <path d="M-250,-600 C-150,-700 -50,-460 50,-600 S200,-520 250,-660" stroke={B.red} strokeWidth={8} fill="none" pathLength={1} strokeDasharray={`${draw} 1`} strokeLinecap="round" />
          <path d="M-240,-380 L240,-380" stroke={B.blue} strokeWidth={8} pathLength={1} strokeDasharray={`${clamp(draw * 2 - 1)} 1`} strokeLinecap="round" />
        </g>
        <PillCharacter d={J4} f={lf} x={1340} y={S.floor + 40} scale={sc} facing={1}
          act={{ seed: 572, expr: [[0, "curious"], [80, "scheming"]], gest: [[0, "point"], [60, "raise"], [110, "point"]], look: [[0, 0.8, -0.4]], turn: [[0, 0.35]] }} />
        <Callout f={lf} at={tR} text="reed duchscher" x={hd.wx} y={hd.wy} r={hd.r} side={1} dy={-10} tone="dark" z={zAt(k, tR)} />
      </Shot>
    );
  },

  // a retention line held perfectly flat; his finger traces it
  "s57.while": (lf, { dur }) => {
    const S = screenInsert(lf, "si57", { screen: "#121826" });
    const k = drift(dur, [960, 480, 1.04], [1000, 480, 1.1]);
    const x0 = 260, x1 = 1660, y = 300;
    const p = clamp(lf / (dur - 20));
    return (
      <Shot f={lf} k={k} id="si57" bg={S.bg} far={S.far} back={S.back} fg={S.fg}>
        {[0, 1, 2, 3].map((i) => <rect key={i} x={x0} y={220 + i * 140} width={x1 - x0} height={2} fill="#2C3E66" />)}
        <rect x={x0} y={780} width={x1 - x0} height={6} fill="#4A5A80" />
        <path d={`M${x0},${y} L${x1},${y + 30} L${x1},780 L${x0},780 Z`} fill={B.green} opacity={0.15} />
        <path d={`M${x0},${y} L${x1},${y + 30}`} stroke={B.green} strokeWidth={10} strokeLinecap="round" />
        <InsertHand x={x0 + (x1 - x0) * p} y={y + 30 * p + 4} rot={-160} sleeve={P.beastBlue} cuff="#E9E6E0" skin={P.skinWarm} s={1} shape="point" />
      </Shot>
    );
  },

  // onlookers with clipboards shake their heads at the spinning flywheel
  s58: (lf, { dur }) => {
    const S = workshop(lf, "ws58");
    const k = drift(dur, [960, 540, 1.16], [960, 520, 0.98]);
    const ang = lf * 2.2;
    const xs = [220, 420, 1420, 1640];
    return (
      <Shot f={lf} k={k} id="ws58" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg} air={<Motes2 f={lf} n={20} o={0.3} color="#FFD27A" />}>
        <g transform={`translate(${S.hub[0]},${S.hub[1]})`}>
          <Loop ang={ang} />
        </g>
        {xs.map((x, i) => (
          <PillCharacter key={i} d={{ ...CREW(i + 8), id: `on${i}`, outfit: "suit", cloth: ["#5A606C", "#4A4440", "#3C4256", "#6E5A48"][i], tie: "#7A3E3E" } as PillDesign} f={lf} x={x} y={S.floor + 50 + (i % 2) * 20} scale={1.1} facing={x < 900 ? 1 : -1} rightProp={clip}
            act={{ seed: 581 + i, expr: [[0, "nervous"], [60 + i * 10, "angry"]], gest: [[0, "hold"]], look: [[0, x < 900 ? 0.8 : -0.8, -0.3]], turn: Array.from({ length: 8 }, (_, j) => [j * 26 + i * 7, j % 2 ? 0.4 : -0.4] as [number, number]) }} />
        ))}
      </Shot>
    );
  },

  // MATCH: the flywheel today, much bigger, spinning fast; the older creator at the lever
  s59: (lf, { dur }) => {
    const S = workshop(lf, "ws59", { big: 1 });
    const k = drift(dur, [900, 520, 1.0], [960, 520, 1.1]);
    const ang = 400 + lf * 5;
    const x = 1560, y = S.floor + 40, sc = 1.2;
    const act = pump(lf, 591, 20);
    const hand = pillRightHand(J6, act, lf, x, y, sc, -1);
    return (
      <Shot f={lf} k={k} id="ws59" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg} air={<Motes2 f={lf} n={40} o={0.5} color={P.gold} />}>
        <g transform={`translate(${S.hub[0]},${S.hub[1] - 40})`}>
          <Loop ang={ang} r={380} glow={1} color="#B07A3C" />
        </g>
        <Lever x={1380} y={640} hand={hand} hub={[S.hub[0], S.hub[1] - 40]} />
        <PillCharacter d={J6} f={lf} x={x} y={y} scale={sc} facing={-1} act={{ ...act, expr: [[0, "proud"]] }} />
      </Shot>
    );
  },

  // a price tag on a string
  s60: (lf, { dur }) => {
    const S = tableTop(lf, "tt60", { wood: "#B8875A", light: "#FFE9C2" });
    const k = drift(dur, [960, 540, 1.04], [960, 540, 1.1]);
    return (
      <Shot f={lf} k={k} id="tt60" bg={S.bg} far={S.far} back={S.back}>
        <g transform="translate(1000,560) scale(1.6)">
          <PriceTag text="$10,000" swing={4 * Math.sin(lf / 18)} />
        </g>
      </Shot>
    );
  },

  // the tag's number climbs from "$10,000" to "$3,000,000 - $4,000,000"
  "s60.which": (lf, { dur, T }) => {
    const S = tableTop(lf, "tt60w", { wood: "#B8875A", light: "#FFE9C2" });
    const k = drift(dur, [960, 540, 1.1], [960, 540, 1.2]);
    const t0 = T.find(60, "10,000") + 10;
    const t1 = T.find(60, "million") - 10;
    const u = clamp((lf - t0) / Math.max(30, t1 - t0));
    const v = Math.round((10000 + (3000000 - 10000) * E.inOutCubic(u)) / 1000) * 1000;
    const done = lf >= T.find(60, "4") - 10;
    const text = done ? "$3,000,000 - $4,000,000" : `$${v.toLocaleString("en-US")}`;
    const grow = done ? E.outBack(clamp((lf - T.find(60, "4") + 10) / 20)) : 0;
    return (
      <Shot f={lf} k={k} id="tt60w" bg={S.bg} far={S.far} back={S.back} air={<Motes2 f={lf} n={20} o={0.4} color={P.gold} />}>
        <g transform={`translate(1000,560) scale(${1.4 + 0.1 * grow})`}>
          <PriceTag text={text} w={520 + 260 * grow} swing={3 * Math.sin(lf / 18)} />
        </g>
      </Shot>
    );
  },

  // a single huge set under lights; the crew tiny
  "s60.for": (lf, { dur }) => {
    const S = warehouse(lf, "wh60", { door: 1, warm: 1, sets: true });
    const k = drift(dur, [960, 640, 1.06], [960, 480, 0.96]);
    return (
      <Shot f={lf} k={k} id="wh60" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg} air={<Motes2 f={lf} n={30} o={0.35} />}>
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const w = stroll(lf, i * 6, dur, 200 + i * 300, 400 + i * 260 + (i % 2 ? -200 : 120), 60);
          return <PillCharacter key={i} d={CREW(i + 12)} f={lf} x={w.x} y={S.floor + 20 + (i % 3) * 14} scale={0.5} facing={w.facing as 1 | -1} walk={w.walk} act={{ seed: 600 + i, gest: [[0, i % 2 ? "carry" : "rest"]] }} />;
        })}
        <CashStack n={0} />
      </Shot>
    );
  },
};
