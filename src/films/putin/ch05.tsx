// Chapter 5, understood: 1996-1999, the climb to prime minister (sentences 51-65). Grey Moscow, burnt-orange 90s, Kremlin wood.
import React from "react";
import { E, clamp, rand, shade, tween } from "../../lib/anim";
import { Beats } from "./beat";
import { JOURNALIST, OFFICIAL, P5, P6, SOBCHAK, VOTER, YELTSIN, YELTSIN_FRAIL } from "./cast";
import { FlagCloth, FlagDefs } from "./flags";
import { Globe, PLACE, gview } from "./globe";
import { CH, P } from "./palette";
import { PillCharacter, pillHead, stroll } from "./rig";
import { Planes, corridor, deskTop, kremlinExt, stage } from "./sets";
import { Callout } from "./callout";
import { Bloom, Box, Dossier, Floor, Motes2, Plate, Portrait, Shot, VGrad, Wall, Word, YearCard, drift, path, shaken, zAt } from "./shot";
import { Citizen, CITIZEN_COLORS, GenericBust, HAIRS, InsertHand } from "./things";

const U = CH.understood;
const SB = CH.setback;

// ------------------------------------------------------------------ sets
export const kremlinOffice = (f: number, id: string, opt: { tv?: number; dim?: number } = {}): Planes => {
  const { tv = 0, dim = 0 } = opt;
  return {
    bg: "#2A1A14",
    far: (
      <g>
        <VGrad id={`${id}-sky`} y={-500} h={1500} top="#7F93AB" bottom="#D7DCE2" />
        <Cityline />
      </g>
    ),
    back: (
      <g>
        <FlagDefs />
        <path fillRule="evenodd" fill="#6E4A32" d="M-1200,-800 L3400,-800 L3400,930 L-1200,930 Z M1300,60 L1760,60 L1760,700 L1300,700 Z" />
        {Array.from({ length: 30 }, (_, i) => <rect key={i} x={-1200 + i * 160} y={-800} width={8} height={1730} fill="#5E3E28" opacity={0.6} />)}
        <rect x={-1200} y={560} width={4600} height={18} fill="#8A6040" />
        {Array.from({ length: 28 }, (_, i) => <rect key={`p${i}`} x={-1180 + i * 165} y={600} width={140} height={300} rx={6} fill="#5E3E28" />)}
        <rect x={1290} y={50} width={480} height={660} fill="none" stroke="#D9B45A" strokeWidth={16} />
        <rect x={1522} y={60} width={16} height={640} fill="#D9B45A" />
        <rect x={1300} y={370} width={460} height={14} fill="#D9B45A" />
        <path d="M1230,40 Q1270,380 1220,720 L1300,720 Q1320,380 1300,40 Z" fill="#7A2420" />
        <path d="M1830,40 Q1790,380 1840,720 L1760,720 Q1740,380 1760,40 Z" fill="#7A2420" />
        <Portrait x={420} y={90} w={300} h={380} frame={P.brass} bg="#5C6E5A">
          <path d="M0,280 Q100,200 180,250 Q240,210 300,240 L300,380 L0,380 Z" fill="#4A5A48" />
          <path d="M60,280 L60,200 L80,190 L100,200 L100,280 Z" fill="#E8E1D3" />
          <circle cx={80} cy={182} r={14} fill="#D9B45A" />
        </Portrait>
        <g transform="translate(980,880)">
          <rect x={-4} y={-560} width={8} height={560} fill={P.brass} />
          <circle cx={0} cy={-566} r={12} fill={P.brass} />
          <g transform="translate(4,-550)"><FlagCloth id="ru" w={230} h={150} wave={0.25} phase={f / 30} /></g>
        </g>
        {tv > 0 && <Bloom id={`${id}-tv`} x={960} y={420} r={1200} color="#FFFFFF" o={0.22 * tv} />}
      </g>
    ),
    mid: (
      <g>
        <Floor id={`${id}-f`} y={930} color="#7A5434" kind="parquet" />
        <ellipse cx={960} cy={1060} rx={1100} ry={130} fill="#6A2420" opacity={0.85} />
        {dim > 0 && <rect x={-1200} y={-800} width={4600} height={2400} fill="#141018" opacity={0.3 * dim} />}
      </g>
    ),
  };
};

const Cityline: React.FC = () => (
  <g>
    {Array.from({ length: 14 }, (_, i) => <rect key={i} x={1100 + i * 70} y={380 + 80 * rand(i, 3)} width={60} height={500} fill="#A9B4C2" />)}
    <path d="M1420,380 L1450,250 L1480,380 Z" fill="#9AA6B6" />
  </g>
);

export const BigDesk: React.FC<{ w?: number; pills?: boolean }> = ({ w = 1100, pills = false }) => (
  <g>
    <ellipse cx={0} cy={250} rx={w * 0.55} ry={30} fill={P.contact} opacity={0.35} />
    <rect x={-w / 2} y={0} width={w} height={36} rx={8} fill="#5A3A24" />
    <rect x={-w / 2 + 20} y={36} width={w - 40} height={220} fill="#4A2E1C" />
    {[-1, 1].map((s) => <rect key={s} x={s * w * 0.3 - 120} y={70} width={240} height={150} rx={8} fill="#5A3A24" />)}
    <rect x={-w * 0.35} y={-6} width={w * 0.7} height={8} rx={4} fill="#2E4A3E" />
    <g transform={`translate(${-w * 0.36},-4)`}>
      <rect x={-50} y={-14} width={100} height={14} rx={4} fill="#2E2D34" />
      <rect x={-6} y={-130} width={12} height={120} fill="#2E2D34" />
      <path d="M-70,-120 Q-70,-180 0,-180 Q70,-180 70,-120 Z" fill="#2F5A44" />
    </g>
    {pills && [0, 1, 2].map((i) => (
      <g key={i} transform={`translate(${w * 0.18 + i * 46},-4)`}>
        <rect x={-14} y={-50} width={28} height={50} rx={6} fill={["#E8E2D6", "#C9D3DE", "#E0B07A"][i]} />
        <rect x={-16} y={-62} width={32} height={14} rx={4} fill="#5A6070" />
      </g>
    ))}
    <g transform={`translate(${w * 0.06},-4)`}><rect x={-80} y={-20} width={160} height={20} fill={P.paper} /><rect x={-74} y={-30} width={150} height={10} fill={P.paperShade} /></g>
  </g>
);

const street90s = (f: number, id: string, opt: { dusk?: number } = {}): Planes => {
  const dk = opt.dusk ?? 0;
  return {
    bg: "#5A4A3E",
    far: (
      <g>
        <VGrad id={`${id}-sky`} y={-700} h={1800} top={dk ? "#3E3A4A" : "#8E8A86"} bottom={dk ? "#C8763B" : "#D9B897"} />
        {Array.from({ length: 8 }, (_, i) => (
          <g key={i} transform={`translate(${-1000 + i * 600},700)`}>
            <rect x={0} y={-640 - (i % 3) * 80} width={520} height={760} fill={shade("#8A7E70", -0.06 * (i % 3))} />
            {Array.from({ length: 9 }, (_, r) => Array.from({ length: 6 }, (_, c) => <rect key={`${r}${c}`} x={26 + c * 82} y={-610 - (i % 3) * 80 + r * 74} width={40} height={44} fill={(r + c + i) % 5 === 0 ? "#E2B04A" : "#5A5048"} opacity={(r + c + i) % 5 === 0 ? 0.8 : 1} />))}
          </g>
        ))}
        <path d={`M-1200,200 ${Array.from({ length: 30 }, (_, i) => `L${-1200 + i * 160},${200 + 20 * Math.sin(i)}`).join(" ")}`} stroke="#2A2420" strokeWidth={3} fill="none" opacity={0.5} />
      </g>
    ),
    back: (
      <g>
        <rect x={-1200} y={740} width={4600} height={700} fill="#6A625A" />
        {/* kiosks */}
        {[-500, 300, 1500, 2300].map((x, i) => (
          <g key={x} transform={`translate(${x},760)`}>
            <rect x={-140} y={-280} width={280} height={280} fill={["#C8763B", "#5B6BB0", "#7A8A4A", "#B85A4A"][i]} />
            <rect x={-160} y={-310} width={320} height={40} fill={shade(["#C8763B", "#5B6BB0", "#7A8A4A", "#B85A4A"][i], -0.25)} />
            <rect x={-110} y={-240} width={220} height={140} fill="#2A2830" />
            {Array.from({ length: 8 }, (_, j) => <rect key={j} x={-100 + (j % 4) * 52} y={-230 + Math.floor(j / 4) * 64} width={40} height={54} fill={["#E8E2D6", "#E0B07A", "#C0504D", "#9EC5B8"][(j + i) % 4]} />)}
            <Bloom id={`${id}-k${i}`} x={0} y={-170} r={180} color="#FFD27A" o={0.25} />
          </g>
        ))}
        {/* flapping posters */}
        {[-150, 980, 1900].map((x, i) => (
          <g key={`p${x}`} transform={`translate(${x},420) rotate(${3 * Math.sin(f / 12 + i)})`}>
            <rect x={-80} y={0} width={160} height={210} fill={["#E8E2D6", "#E0B07A", "#C9D3DE"][i]} />
            <rect x={-60} y={30} width={120} height={20} fill={SB.red} />
            {[0, 1, 2, 3].map((j) => <rect key={j} x={-60} y={80 + j * 26} width={110 - j * 14} height={10} fill="#8A8478" />)}
            <path d={`M80,${180 + 10 * Math.sin(f / 6 + i)} L60,210 L80,210 Z`} fill="#5A5048" />
          </g>
        ))}
      </g>
    ),
    mid: (
      <g>
        <rect x={-1200} y={900} width={4600} height={700} fill="#5A5550" />
        {[0, 1, 2, 3, 4].map((i) => <ellipse key={i} cx={-600 + i * 800} cy={1000 + (i % 2) * 60} rx={120} ry={22} fill="#3E3A36" />)}
        {Array.from({ length: 16 }, (_, i) => <rect key={`l${i}`} x={-1100 + i * 320} y={1060} width={160} height={10} fill="#E8E2D6" opacity={0.25} />)}
      </g>
    ),
  };
};

export const Car: React.FC<{ color?: string; dent?: boolean; s?: number }> = ({ color = "#7A8A9A", dent = true, s = 1 }) => (
  <g transform={`scale(${s})`}>
    <ellipse cx={0} cy={8} rx={320} ry={20} fill={P.contact} opacity={0.4} />
    <path d="M-300,-30 L-290,-110 L-170,-120 L-100,-210 L130,-210 L200,-120 L300,-100 L310,-30 Z" fill={color} />
    <path d="M-80,-196 L120,-196 L170,-124 L-150,-124 Z" fill="#2A3040" />
    <rect x={0} y={-196} width={14} height={72} fill={color} />
    {dent && <path d="M60,-90 Q100,-60 140,-92 Q110,-70 60,-90 Z" fill={shade(color, -0.25)} />}
    {[-180, 190].map((x) => <g key={x}><circle cx={x} cy={-20} r={54} fill="#1E1E24" /><circle cx={x} cy={-20} r={24} fill="#8A8F99" /></g>)}
    <rect x={280} y={-90} width={30} height={20} rx={6} fill="#F2D98C" />
  </g>
);

/** a ministry stairwell: zigzag flights up the frame; tall windows show chaos outside. */
const stairwell = (f: number, id: string): Planes => ({
  bg: "#3A3E46",
  far: (
    <g>
      <VGrad id={`${id}-sky`} y={-1400} h={2600} top="#4A4048" bottom="#C8763B" />
      {Array.from({ length: 8 }, (_, i) => {
        const t = ((f + i * 40) % 320) / 320;
        return <circle key={i} cx={1500 + 200 * Math.sin(i)} cy={600 - t * 1600} r={80 + t * 200} fill="#5A5050" opacity={0.4 * (1 - t)} />;
      })}
      {[0, 1, 2].map((i) => <Bloom key={i} id={`${id}-fire${i}`} x={1400 + i * 260} y={700 - i * 500} r={200} color="#FF8A3A" o={0.25 + 0.15 * Math.sin(f / 7 + i)} />)}
    </g>
  ),
  back: (
    <g>
      <path fillRule="evenodd" fill="#B8B0A0" d={`M-1200,-1800 L3400,-1800 L3400,1400 L-1200,1400 Z ${[0, 1, 2, 3].map((i) => `M1300,${560 - i * 620} L1760,${560 - i * 620} L1760,${180 - i * 620} L1300,${180 - i * 620} Z`).join(" ")}`} />
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <rect x={1300} y={180 - i * 620} width={460} height={380} fill="none" stroke="#E8E2D6" strokeWidth={18} />
          <rect x={1522} y={180 - i * 620} width={16} height={380} fill="#E8E2D6" />
          <rect x={-1200} y={700 - i * 620} width={4600} height={14} fill="#9A9080" />
        </g>
      ))}
    </g>
  ),
  mid: (
    <g>
      {/* flights: each flight rises 620 over 1000 px, alternating direction */}
      {[0, 1, 2, 3].map((i) => {
        const y0 = 940 - i * 620;
        const dir = i % 2 ? -1 : 1;
        const x0 = dir > 0 ? 100 : 1100;
        return (
          <g key={i}>
            {Array.from({ length: 12 }, (_, s) => (
              <rect key={s} x={x0 + dir * s * 84 - (dir < 0 ? 84 : 0)} y={y0 - (s + 1) * 52} width={86} height={(s + 1) * 52} fill={shade("#8A8478", -0.02 * (s % 2))} />
            ))}
            <path d={`M${x0},${y0 - 140} L${x0 + dir * 1008},${y0 - 764}`} stroke="#5A3B2A" strokeWidth={16} strokeLinecap="round" />
            {Array.from({ length: 12 }, (_, s) => <rect key={`b${s}`} x={x0 + dir * s * 84 - 3} y={y0 - (s + 1) * 52 - 100} width={6} height={100} fill="#3A3A40" />)}
            <rect x={dir > 0 ? x0 + 1008 : x0 - 1008 - 300} y={y0 - 624} width={300} height={624} fill="#8A8478" />
          </g>
        );
      })}
    </g>
  ),
});

/** feet position climbing flight i (0 = bottom) at fraction u. */
const stairPos = (i: number, u: number) => {
  const dir = i % 2 ? -1 : 1;
  const x0 = dir > 0 ? 100 : 1100;
  const s = u * 12;
  return { x: x0 + dir * (s * 84 + 20), y: 940 - i * 620 - Math.ceil(s) * 52, facing: dir as 1 | -1 };
};

export const pressRoom = (f: number, id: string): Planes => ({
  bg: "#2E3440",
  far: <g><rect x={-1200} y={-800} width={4600} height={2400} fill="#4A5260" /><Bloom id={`${id}-l`} x={960} y={200} r={1000} color="#E8F0FF" o={0.3} /></g>,
  back: (
    <g>
      <rect x={-1200} y={-800} width={4600} height={1700} fill="#5A6476" />
      <rect x={360} y={120} width={1200} height={500} rx={10} fill="#3D5A80" />
      <rect x={380} y={140} width={1160} height={460} rx={6} fill="#4A6A94" />
      <path d="M960,250 L1010,360 L960,470 L910,360 Z" fill="#D9B45A" opacity={0.5} />
      <rect x={760} y={640} width={400} height={260} fill="#3A4250" />
      <rect x={-1200} y={900} width={4600} height={600} fill="#3A4250" />
    </g>
  ),
});

// ------------------------------------------------------------------ beats
export const CH05: Beats = {
  // another setback: the hand closes on the cardboard box again
  s51: (lf, { dur }) => {
    const S = deskTop(lf, "dt51", { wood: "#5E6773", leather: "#3E4A5C", light: "#DDE4EC" });
    const k = drift(dur, [960, 560, 1.25], [960, 560, 1.4]);
    const g = tween(lf, 16, 50, 0, 1, E.inOutCubic);
    const lift = tween(lf, 64, 96, 0, 1, E.inOutCubic);
    return (
      <Shot f={lf} k={k} id="dt51" bg={S.bg} far={S.far} back={S.back}>
        <g transform={`translate(960,${700 - lift * 60}) scale(2.8)`}><Box w={220} h={140} open={1} stuff /></g>
        <InsertHand x={960 + 380 + (1 - g) * 160} y={560 - lift * 60} rot={-90} sleeve={P5.cloth} cuff={P.shirt} shape={g > 0.9 ? "fist" : "flat"} s={1.3} />
        <InsertHand x={960 - 380 - (1 - g) * 160} y={560 - lift * 60} rot={90} sleeve={P5.cloth} cuff={P.shirt} shape={g > 0.9 ? "fist" : "flat"} s={1.3} flip />
      </Shot>
    );
  },

  // 1996: the torn poster, the mayor slumps
  s52: (lf, { dur }) => {
    const k = drift(dur, [960, 560, 1.1], [960, 580, 1.22]);
    const tear = tween(lf, 30, 90, 0, 1, E.inOutCubic);
    return (
      <Shot f={lf} k={k} id="ps52" bg="#1E2634"
        far={<g><VGrad id="ps52-s" y={-600} h={1600} top="#141824" bottom="#3E4A5C" /><Bloom id="ps52-l" x={1500} y={200} r={600} color={SB.sodium} o={0.4} /></g>}
        back={
          <g>
            <rect x={-1200} y={-800} width={4600} height={1730} fill="#6A625A" />
            {Array.from({ length: 30 }, (_, i) => <rect key={i} x={-1200} y={-800 + i * 60} width={4600} height={3} fill="#5A524A" />)}
            <g transform="translate(560,120)">
              <rect width={800} height={660} fill="#E8E2D6" />
              <rect width={800} height={120} fill="#2F5D8A" />
              <g transform="translate(250,150)"><GenericBust w={300} h={340} seed={7} bg="#C9D3DE" /></g>
              <Word x={400} y={90} text="sobchak" size={84} color="#F4F6F8" />
              <Word x={400} y={600} text="1996" size={72} color={SB.red} />
              <path d={`M640,0 L670,${180 * tear} L710,${300 * tear} L800,${420 * tear} L800,0 Z`} fill="#6A625A" />
              <g transform={`translate(800,0) rotate(${-40 * tear + 6 * Math.sin(lf / 5)})`}>
                <path d={`M-160,0 L-130,${180 * tear} L-90,${300 * tear} L0,${420 * tear} L0,0 Z`} fill="#D9D2C4" />
              </g>
            </g>
            <rect x={-1200} y={930} width={4600} height={600} fill="#4A4540" />
          </g>
        }
        air={<Motes2 f={lf} n={20} o={0.25} />}>
        <PillCharacter d={SOBCHAK} f={lf} x={1300} y={1010} scale={1.25} act={{ seed: 521, expr: [[0, "sad"], [80, "tired"]], gest: [[0, "rest"]], look: [[0, -0.2, 0.8]], turn: [[0, -0.2]] }} />
      </Shot>
    );
  },

  // he will not work for the winner
  s53: (lf, { dur }) => {
    const k = drift(dur, [960, 600, 1.2], [960, 590, 1.3]);
    return (
      <Shot f={lf} k={k} id="sm53" bg="#3A3530"
        far={<VGrad id="sm53-s" y={-600} h={1800} top="#8FA3B8" bottom="#C9D3DE" />}
        back={
          <g>
            <path fillRule="evenodd" fill="#E8DFCC" d="M-1200,-800 L3400,-800 L3400,930 L-1200,930 Z M1360,40 L1720,40 L1720,760 L1360,760 Z" />
            <Wall id="sm53-dado" y0={620} floor={930} color="#D6CBB4" kind="panel" />
            <rect x={1340} y={20} width={400} height={760} fill="none" stroke="#F4EEE2" strokeWidth={26} />
            <rect x={1530} y={40} width={20} height={720} fill="#F4EEE2" />
          </g>
        }
        mid={<Floor id="sm53-f" y={930} color="#8A6A4A" kind="parquet" />}>
        <PillCharacter d={OFFICIAL} f={lf} x={560} y={1060} scale={1.6} back act={{ seed: 531, expr: [[0, "happy"]], gest: [[0, "handshake"]] }} />
        <PillCharacter d={P5} f={lf} x={1180} y={1000} scale={1.3} facing={lf < 60 ? -1 : 1} act={{ seed: 532, expr: [[0, "neutral"], [40, "proud"]], gest: [[0, "rest"], [50, "behind"]], look: [[0, -0.7, 0], [52, 0.8, 0]], turn: [[0, 0.2], [56, 0.5]] }} />
      </Shot>
    );
  },

  // unemployed again: out with the box, the plate falls
  "s53.found": (lf, { dur }) => {
    const S = corridor(lf, "cr53", {
      cols: [2200],
      children: (
        <g transform="translate(700,930)">
          <rect x={-150} y={-520} width={300} height={520} fill="#3A1C18" />
          <rect x={-140} y={-510} width={280} height={510} fill="#6E3A2A" />
          <rect x={-116} y={-480} width={232} height={200} rx={6} fill="#7E4632" />
          <circle cx={108} cy={-260} r={10} fill={P.brass} />
          <rect x={-170} y={-560} width={340} height={40} fill="#D9B45A" />
        </g>
      ),
    });
    const k = drift(dur, [900, 560, 1.1], [1150, 560, 1.12]);
    const w = stroll(lf, 6, dur + 40, 800, 1500, 110);
    const fall = clamp((lf - 50) / 26);
    return (
      <Shot f={lf} k={k} id="cr53" bg={S.bg} far={S.far} back={S.back} mid={S.mid} near={S.near} fg={S.fg}>
        <g transform={`translate(${700 + fall * 30},${330 + fall * fall * 560}) rotate(${fall * 70})`}>
          <Plate text="first deputy mayor" w={330} h={64} size={26} />
        </g>
        <PillCharacter d={P5} f={lf} x={w.x} y={1010} scale={1.2} walk={w.walk} act={{ seed: 533, expr: [[0, "neutral"]], gest: [[0, "carry"]], look: [[0, 0.5, 0]] }} />
        <g transform={`translate(${w.x},1010) scale(1.2)`}><g transform="translate(36,-46)"><Box w={150} h={100} /></g></g>
      </Shot>
    );
  },

  // to Moscow
  s54: (lf, { dur }) => {
    const v = gview(lf, [[0, 30, 58, 1500], [Math.round(dur * 0.8), 34, 57, 2800]]);
    return (
      <Globe f={lf} {...v} id="g-s54" edge={0.5}
        arcs={[{ from: PLACE.leningrad, to: PLACE.moscow, t0: 20, t1: 120 }]}
        pins={[{ at: PLACE.leningrad, t: -20, label: "saint petersburg", side: -1, flag: "ru" }, { at: PLACE.moscow, t: 116, label: "moscow", label2: "1996", t2: 140, flag: "ru", side: 1 }]} />
    );
  },

  // a tiny figure at the Kremlin gate
  s55: (lf, { dur }) => {
    const S = kremlinExt(lf, "ke55", { dusk: 1, crows: 1, lit: 0.3 });
    const k = drift(dur, [S.tower.x, 760, 1.0], [S.tower.x, 820, 1.12]);
    const w = stroll(lf, 0, dur, S.tower.x - 300, S.tower.x - 20, 60);
    return (
      <Shot f={lf} k={k} id="ke55" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg}>
        <PillCharacter d={P5} f={lf} x={w.x} y={1040} scale={0.38} walk={w.walk} act={{ seed: 551, expr: [[0, "neutral"]], gest: [[0, "carry"]] }} rightProp={<g transform="translate(-30,-30)"><Dossier w={60} h={44} /></g>} />
      </Shot>
    );
  },

  // Boris Yeltsin
  "s55.president": (lf, { dur, T }) => {
    const S = kremlinOffice(lf, "ko55");
    const k = drift(dur, [960, 600, 1.15], [960, 590, 1.25]);
    const tB = T.find(55, "Boris");
    const yx = 900, yy = 900, ys = 1.4;
    const hd = pillHead(YELTSIN, yx, yy, ys);
    return (
      <Shot f={lf} k={k} id="ko55" bg={S.bg} far={S.far} back={S.back} mid={S.mid}>
        <PillCharacter d={YELTSIN} f={lf} x={yx} y={yy} scale={ys} act={{ seed: 552, expr: [[0, "happy"], [60, "joy"]], gest: [[0, "explainHi"], [70, "present"], [120, "explainHi"]], look: [[0, 0.1, 0]], talk: [[10, 130]] }} />
        <g transform="translate(960,860)"><BigDesk /></g>
        <Callout f={lf} at={tB} text="boris yeltsin" x={hd.wx} y={hd.wy} r={hd.r} side={-1} z={zAt(k, tB)} tone="light" size={54} />
      </Shot>
    );
  },

  // late-90s Moscow
  s56: (lf, { dur }) => {
    const S = street90s(lf, "st56", { dusk: 1 });
    const k = drift(dur, [600, 620, 1.1], [1400, 620, 1.1]);
    return (
      <Shot f={lf} k={k} id="st56" bg={S.bg} far={S.far} back={S.back} mid={S.mid} air={<Motes2 f={lf} n={20} color="#E0B07A" o={0.3} />}
        fg={<g>{Array.from({ length: 10 }, (_, i) => <g key={i} transform={`translate(${-400 + i * 380},1240)`}><Citizen s={2.6} f={lf} seed={700 + i} color={shade(CITIZEN_COLORS[i % CITIZEN_COLORS.length], -0.3)} hair={HAIRS[i % HAIRS.length]} skin={P.skinFair[1]} look={-0.5} /></g>)}</g>}>
        {Array.from({ length: 7 }, (_, i) => <g key={i} transform={`translate(${200 + i * 70},960)`}><Citizen s={1.4} f={lf} seed={720 + i} color={CITIZEN_COLORS[(i + 2) % CITIZEN_COLORS.length]} hair={HAIRS[(i + 3) % HAIRS.length]} skin={P.skinFair[0]} look={-0.7} shrug={0.2} /></g>)}
        <g transform="translate(1300,1040)"><Car /></g>
      </Shot>
    );
  },

  // the economy shrinks: a wallet in two hands
  s57: (lf, { dur }) => {
    const S = deskTop(lf, "dt57", { wood: "#6A4A34", leather: "#5A3A24" });
    const k = drift(dur, [960, 540, 1.3], [960, 540, 1.4]);
    const sh = tween(lf, 10, dur - 10, 1, 0.5, E.inOutSine);
    return (
      <Shot f={lf} k={k} id="dt57" bg={S.bg} far={S.far} back={S.back}>
        <g transform={`translate(960,540) scale(${sh},1)`}>
          <rect x={-300} y={-170} width={600} height={340} rx={30} fill="#5A3A24" />
          <rect x={-300} y={-170} width={600} height={60} rx={30} fill="#6E4A30" />
          <rect x={-280} y={-150} width={560} height={300} rx={22} fill="none" stroke="#C9A06A" strokeWidth={4} strokeDasharray="12 10" />
          {[0, 1].map((i) => <rect key={i} x={-200 + i * 30} y={-230 + i * 10} width={300} height={90} rx={6} fill="#9EB88A" opacity={0.9 - i * 0.2} />)}
        </g>
        <InsertHand x={960 - 300 * sh - 120} y={560} rot={90} sleeve="#6E5A4A" cuff="#E8E2D6" shape="pinch" s={1.2} flip />
        <InsertHand x={960 + 300 * sh + 120} y={560} rot={-90} sleeve="#6E5A4A" cuff="#E8E2D6" shape="pinch" s={1.2} />
        {Array.from({ length: 3 }, (_, i) => {
          const t = clamp((lf - 30 - i * 14) / 30);
          return t > 0 && t < 1 ? <circle key={i} cx={960 + (i - 1) * 60} cy={720 + t * 400} r={22} fill="#C9A227" /> : null;
        })}
      </Shot>
    );
  },

  // crime surges: a cracked car window, a shadow slips away
  "s57.crime": (lf, { dur }) => {
    const k = shaken(drift(dur, [960, 540, 1.0], [960, 540, 1.04]), lf, 10, 10, 16);
    const c = clamp((lf - 10) / 5);
    return (
      <Shot f={lf} k={k} id="cr57" bg="#1E1A20"
        far={<g><rect x={-1200} y={-800} width={4600} height={2400} fill="#2A2630" /><Bloom id="cr57-l" x={1500} y={300} r={600} color={SB.sodium} o={0.5} /></g>}
        back={
          <g>
            <rect x={200} y={140} width={1520} height={800} rx={60} fill="#4A5A6A" />
            <rect x={260} y={200} width={1400} height={600} rx={40} fill="#2A3442" />
            <path d="M260,200 L700,200 L400,800 L260,800 Z" fill="#FFFFFF" opacity={0.06} />
            {c > 0 && Array.from({ length: 9 }, (_, i) => {
              const a = (i / 9) * Math.PI * 2 + 0.3;
              return <path key={i} d={`M960,460 L${960 + Math.cos(a) * 140 * c},${460 + Math.sin(a) * 100 * c} L${960 + Math.cos(a + 0.1) * 380 * c},${460 + Math.sin(a + 0.1) * 300 * c}`} stroke="#DDE4EC" strokeWidth={4} fill="none" opacity={0.85} />;
            })}
            {c > 0 && [80, 160, 260].map((r) => <ellipse key={r} cx={960} cy={460} rx={r * c} ry={r * 0.75 * c} fill="none" stroke="#DDE4EC" strokeWidth={3} opacity={0.6} />)}
          </g>
        }
        fg={
          <g transform={`translate(${1500 + tween(lf, 20, dur, 0, 900, E.inCubic)},0)`}>
            <ellipse cx={0} cy={500} rx={140} ry={160} fill="#0E0C10" />
            <path d="M-220,1400 Q-220,700 0,700 Q220,700 220,1400 Z" fill="#0E0C10" />
            <rect x={-260} y={600} width={30} height={420} fill="#0E0C10" transform="rotate(-30,-245,800)" />
          </g>
        }
      />
    );
  },

  // Yeltsin's health
  "s57.and": (lf, { dur }) => {
    const S = kremlinOffice(lf, "ko57", { dim: 1 });
    const k = drift(dur, [960, 580, 1.35], [960, 570, 1.5]);
    const thud = Math.max(0, Math.sin((lf / 60) * Math.PI * 2)) ** 8;
    return (
      <Shot f={lf} k={k} id="ko57" bg={S.bg} far={S.far} back={S.back} mid={S.mid}
        air={<rect width={1920} height={1080} fill="#3A0E10" opacity={0.08 * thud} />}>
        <g transform={`rotate(${3 * Math.sin(lf / 40)},960,900)`}>
          <PillCharacter d={YELTSIN_FRAIL} f={lf} x={960} y={900} scale={1.4} act={{ seed: 571, expr: [[0, "tired"], [70, "sad"]], gest: [[0, "chest"]], look: [[0, -0.3, 0.4]] }} />
        </g>
        <g transform="translate(960,860)"><BigDesk pills /></g>
      </Shot>
    );
  },

  // August 1998: the bank doors shut
  s58: (lf, { dur }) => {
    const sh = tween(lf, 40, 110, 0, 1, E.inOutCubic);
    const k = drift(dur, [960, 560, 1.05], [960, 560, 1.15]);
    return (
      <Shot f={lf} k={k} id="bk58" bg="#3A3E46"
        far={<VGrad id="bk58-s" y={-600} h={1600} top="#8E8A86" bottom="#D9B897" />}
        back={
          <g>
            <rect x={-1200} y={-200} width={4600} height={1200} fill="#B8AFA0" />
            {Array.from({ length: 8 }, (_, i) => <rect key={i} x={360 + i * 160} y={120} width={60} height={700} fill="#CFC6B6" />)}
            <rect x={300} y={60} width={1320} height={60} fill="#9A9080" />
            <rect x={520} y={360} width={880} height={480} fill="#2A2830" />
            <rect x={520} y={360} width={880} height={480 * sh} fill="#8A8F99" />
            {Array.from({ length: Math.floor(sh * 16) }, (_, i) => <rect key={i} x={520} y={360 + i * 30} width={880} height={4} fill="#6E737C" />)}
            <g transform="translate(1640,300)">
              <rect x={-170} y={-130} width={340} height={260} rx={10} fill="#5A5048" />
              <g transform="translate(-150,-110)"><YearCard year="1998" sub="august" w={300} h={220} color={SB.red} /></g>
            </g>
            <rect x={-1200} y={840} width={4600} height={600} fill="#7A7468" />
          </g>
        }>
        {Array.from({ length: 12 }, (_, i) => (
          <g key={i} transform={`translate(${200 + i * 140 + 20 * Math.sin(lf / 9 + i) * (1 - sh * 0.5)},${1040 + (i % 3) * 30})`}>
            <Citizen s={2.0} f={lf} seed={800 + i} color={CITIZEN_COLORS[i % CITIZEN_COLORS.length]} hair={HAIRS[i % HAIRS.length]} skin={P.skinFair[0]} shrug={sh > 0.9 ? 0.8 : 0.1} look={0} />
          </g>
        ))}
      </Shot>
    );
  },

  // savings wiped out
  "s58.wiped": (lf, { dur }) => {
    const S = deskTop(lf, "dt58", { wood: "#5A4A3E", leather: "#3E4A5C" });
    const k = drift(dur, [960, 540, 1.05], [960, 540, 1.12]);
    const crash = tween(lf, 50, 110, 0, 1, E.inCubic);
    const pts = Array.from({ length: 12 }, (_, i) => [1060 + i * 60, 360 - i * 8 + (i > 7 ? crash * (i - 7) * 90 : 0) + 10 * Math.sin(i * 2)]);
    return (
      <Shot f={lf} k={k} id="dt58" bg={S.bg} far={S.far} back={S.back}>
        <g transform="translate(980,180) rotate(3)">
          <rect width={820} height={640} fill="#E8E2D6" />
          <rect width={820} height={60} fill="#C9C2B4" />
          {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={40} y={420 + i * 40} width={740} height={10} fill="#B8B0A0" />)}
          <path d={`M${pts.map((p) => `${p[0] - 980},${p[1] - 80}`).join(" L")}`} stroke={SB.red} strokeWidth={10} fill="none" strokeLinejoin="round" />
        </g>
        <g transform="translate(260,380) rotate(-5)">
          <rect width={520} height={380} rx={8} fill="#2E5E4E" />
          <rect x={20} y={20} width={480} height={340} rx={4} fill="#F2EAD6" />
          {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={50} y={60 + i * 48} width={400} height={6} fill="#B8B0A0" />)}
        </g>
        {Array.from({ length: 10 }, (_, i) => {
          const t = clamp((lf - 10 - i * 10) / 80);
          if (t <= 0) return null;
          return (
            <g key={i} transform={`translate(${520 + t * (900 + rand(i, 2) * 500)},${560 - t * (500 + rand(i, 3) * 300) + 80 * Math.sin(t * 6 + i)}) rotate(${t * 300 * (rand(i, 4) - 0.5)})`} opacity={1 - t}>
              <rect x={-90} y={-60} width={180} height={120} fill="#F2EAD6" />
              <rect x={-70} y={-30} width={140} height={6} fill="#B8B0A0" />
            </g>
          );
        })}
      </Shot>
    );
  },

  // Putin kept climbing
  s59: (lf, { dur }) => {
    const S = stairwell(lf, "sw59");
    const u = clamp(lf / dur) * 1.6;
    const fl = Math.floor(u), fu = u - fl;
    const p = stairPos(fl, fu);
    const k2 = path([[0, stairPos(0, 0).x + 200, 640, 1.0], [dur, stairPos(1, 0.6).x + 100, stairPos(1, 0.6).y - 300, 1.08, E.inOutSine]]);
    return (
      <Shot f={lf} k={k2} id="sw59" bg={S.bg} far={S.far} back={S.back} mid={S.mid}>
        <PillCharacter d={P6} f={lf} x={p.x} y={p.y} scale={1.0} facing={p.facing} walk={{ phase: lf / 9, amt: 1 }} gunslinger act={{ seed: 591, expr: [[0, "neutral"]], gest: [[0, "rest"]], look: [[0, p.facing * 0.6, -0.3]] }} />
      </Shot>
    );
  },

  // director of the FSB, July 1998
  s60: (lf, { dur }) => {
    const k = drift(dur, [960, 540, 1.0], [960, 540, 1.08]);
    const pop = tween(lf, 40, 56, 0, 1, E.outBack);
    const turn = lf * 9;
    return (
      <Shot f={lf} k={k} id="dp60" bg="#2A2E36"
        far={<g><rect x={-1200} y={-800} width={4600} height={2400} fill="#4A5060" />{Array.from({ length: 30 }, (_, i) => <rect key={i} x={-1200 + i * 160} y={-800} width={6} height={2400} fill="#40465A" />)}</g>}
        back={
          <g>
            <rect x={460} y={-200} width={1000} height={1500} rx={8} fill="#5A3A28" />
            <rect x={520} y={-140} width={880} height={600} rx={6} fill="#4A2E1C" />
            <rect x={520} y={540} width={880} height={600} rx={6} fill="#4A2E1C" />
            <circle cx={1360} cy={520} r={26} fill={P.brass} />
          </g>
        }>
        <g transform="translate(960,330)">
          <rect x={-300} y={-64} width={600} height={128} rx={10} fill={P.contact} opacity={0.3} transform="translate(8,10)" />
          <Plate text="director · fsb" w={600} h={128} size={56} />
          {[-270, 270].map((x, i) => <g key={x} transform={`translate(${x},0) rotate(${i ? turn : 30})`}><circle r={14} fill={shade(P.brass, -0.2)} /><rect x={-12} y={-2} width={24} height={4} fill="#5A4A2A" /></g>)}
        </g>
        <g transform="translate(1236,330)">
          <rect x={0} y={-5} width={230} height={10} fill="#8E97A4" />
          <rect x={220} y={-30} width={200} height={60} rx={26} fill="#2F5D8A" />
        </g>
        <InsertHand x={1560} y={336} rot={-90} sleeve={P6.cloth} cuff={P6.shirt} shape="fist" s={1.0} />
        <g transform={`translate(620,640) scale(${0.6 + 0.4 * pop})`} opacity={pop}>
          <rect x={-170} y={-130} width={340} height={260} rx={10} fill="#2A2E36" />
          <g transform="translate(-150,-110)"><YearCard year="1998" sub="july" w={300} h={220} color={SB.red} /></g>
        </g>
      </Shot>
    );
  },

  // the KGB's successor: the sign behind him is repainted
  "s60.the2": (lf, { dur }) => {
    const S = kremlinOffice(lf, "ko60");
    const k = drift(dur, [960, 600, 1.2], [960, 590, 1.3]);
    const p = tween(lf, 20, dur - 30, 0, 1, E.inOutSine);
    return (
      <Shot f={lf} k={k} id="ko60" bg={S.bg} far={S.far} back={S.back} mid={S.mid}>
        <g transform="translate(960,330)">
          <path d="M-150,-170 L150,-170 L150,30 Q150,150 0,200 Q-150,150 -150,30 Z" fill="#2F5D8A" />
          <path d="M-130,-150 L130,-150 L130,30 Q130,130 0,175 Q-130,130 -130,30 Z" fill="#3D6E9E" />
          <g clipPath="url(#ko60-c1)"><Word x={0} y={30} text="kgb" size={110} color="#D9B45A" /></g>
          <rect x={-130} y={-60} width={260 * p} height={150} fill="#3D6E9E" />
          <g clipPath="url(#ko60-c2)"><Word x={0} y={30} text="fsb" size={110} color="#D9B45A" /></g>
          <defs>
            <clipPath id="ko60-c1"><rect x={-130 + 260 * p} y={-80} width={300} height={170} /></clipPath>
            <clipPath id="ko60-c2"><rect x={-130} y={-80} width={260 * Math.max(0, p - 0.05)} height={170} /></clipPath>
          </defs>
        </g>
        <PillCharacter d={P6} f={lf} x={960} y={1020} scale={1.35} act={{ seed: 601, expr: [[0, "neutral"]], gest: [[0, "type"], [60, "hold"], [100, "type"]], look: [[0, 0, 0.7]] }} />
        <g transform="translate(960,900)"><BigDesk w={900} /></g>
      </Shot>
    );
  },

  // March 1999: Security Council
  s61: (lf, { dur }) => {
    const S = stairwell(lf, "sw61");
    const u = clamp(lf / (dur * 0.7));
    const p = stairPos(2, 0.4 + u * 0.6);
    const pl = stairPos(3, 0);
    const k = drift(dur, [p.x + 200, p.y - 300, 1.15], [pl.x - 300, pl.y - 260, 1.2]);
    const door = clamp((lf - dur * 0.72) / 30);
    const dx = pl.x + 180;
    return (
      <Shot f={lf} k={k} id="sw61" bg={S.bg} far={S.far} back={S.back} mid={S.mid}>
        <g transform={`translate(${dx},${pl.y})`}>
          <rect x={-160} y={-520} width={320} height={520} fill="#3A1C18" />
          <rect x={-150} y={-510} width={300} height={510} fill="#1E1210" />
          <g transform={`translate(-150,0) scale(${1 - door * 0.7},1)`}><rect y={-510} width={300} height={510} fill="#5A3A28" /><circle cx={270} cy={-260} r={10} fill={P.brass} /></g>
          <g transform="translate(0,-580)"><Plate text="security council" w={420} h={80} size={38} /></g>
          <g transform="translate(-420,-420)"><YearCard year="1999" sub="march" w={220} h={180} color={SB.red} /></g>
        </g>
        <PillCharacter d={P6} f={lf} x={u < 1 ? p.x : p.x + (lf - dur * 0.7) * 2.2} y={u < 1 ? p.y : pl.y} scale={1.0} facing={p.facing} walk={{ phase: lf / 9, amt: 1 }} gunslinger opacity={1 - clamp((lf - dur * 0.85) / 20)}
          act={{ seed: 611, expr: [[0, "neutral"]], gest: [[0, "rest"]], look: [[0, p.facing * 0.6, -0.3]] }} />
      </Shot>
    );
  },

  // 9 August 1999: the calendar page tears
  s62: (lf, { dur }) => {
    const k = drift(dur, [960, 540, 1.1], [960, 540, 1.2]);
    const tear = clamp((lf - 70) / 40);
    const page = (n: string, extra?: React.ReactNode) => (
      <g>
        <rect x={-300} y={-360} width={600} height={720} rx={10} fill={P.paper} />
        <rect x={-300} y={-360} width={600} height={170} rx={10} fill={SB.red} />
        <Word x={0} y={-250} text="august 1999" size={64} color="#F4F0E6" />
        <Word x={0} y={180} text={n} size={360} weight={800} color={P.ink} />
        {extra}
      </g>
    );
    return (
      <Shot f={lf} k={k} id="cl62" bg="#3A2E24"
        far={<g><rect x={-1200} y={-800} width={4600} height={2400} fill="#6E5440" /><Bloom id="cl62-l" x={900} y={300} r={900} color="#FFE2B0" o={0.3} /></g>}>
        <g transform="translate(960,560)">
          <rect x={-310} y={-380} width={620} height={760} rx={12} fill={P.contact} opacity={0.3} transform="translate(10,12)" />
          {page("10")}
          {tear < 1 && (
            <g transform={`translate(${tear * 700},${-360 + tear * tear * 600}) rotate(${tear * 50}) translate(0,360)`} opacity={1 - clamp((tear - 0.7) / 0.3)}>
              {page("9")}
            </g>
          )}
          <rect x={-300} y={-380} width={600} height={40} rx={8} fill="#3A3E46" />
          {[-200, -100, 0, 100, 200].map((x) => <circle key={x} cx={x} cy={-360} r={10} fill="#8E97A4" />)}
        </g>
        <InsertHand x={960 + 300 + tear * 700} y={260 + tear * tear * 600} rot={-120} sleeve="#2A2E36" cuff={P.shirt} shape="pinch" s={1.0} />
      </Shot>
    );
  },

  // he fired his prime minister
  "s62.fired": (lf, { dur }) => {
    const S = kremlinOffice(lf, "ko62");
    const k = drift(dur, [960, 600, 1.1], [960, 600, 1.16]);
    const w = stroll(lf, 10, dur + 40, 1300, 2200, 110);
    const chair = tween(lf, 6, 40, 0, 1, E.inOutCubic);
    return (
      <Shot f={lf} k={k} id="ko62" bg={S.bg} far={S.far} back={S.back} mid={S.mid}>
        <PillCharacter d={YELTSIN} f={lf} x={700} y={960} scale={1.35} act={{ seed: 621, expr: [[0, "angry"], [50, "proud"]], gest: [[0, "wave"]], look: [[0, 0.8, 0]] }} />
        <g transform={`translate(${1250 - chair * 220},960)`}>
          <ellipse cx={0} cy={4} rx={110} ry={14} fill={P.contact} opacity={0.4} />
          <rect x={-90} y={-360} width={180} height={240} rx={30} fill="#5A2A22" />
          <rect x={-100} y={-140} width={200} height={50} rx={14} fill="#6A3428" />
          {[-80, 80].map((x) => <rect key={x} x={x - 6} y={-100} width={12} height={100} fill="#3A2018" />)}
        </g>
        <g opacity={0.85}>
          <PillCharacter d={{ ...OFFICIAL, id: "pmFaceless" }} f={lf} x={w.x} y={1000} scale={1.25} back walk={w.walk} act={{ seed: 622, expr: [[0, "neutral"]], gest: [[0, "rest"]] }} tint={["#2A2026", 0.6]} />
        </g>
      </Shot>
    );
  },

  // named Putin to the job, under TV lights
  "s62.named": (lf, { dur }) => {
    const S = kremlinOffice(lf, "ko62n", { tv: 1 });
    const k = drift(dur, [960, 560, 1.3], [960, 560, 1.38]);
    const fl = Math.sin(lf / 4 + 1) > 0.9 ? 1 : 0;
    return (
      <Shot f={lf} k={k} id="ko62n" bg={S.bg} far={S.far} back={S.back} mid={S.mid} air={fl ? <rect width={1920} height={1080} fill="#FFFFFF" opacity={0.2} /> : undefined}>
        <PillCharacter d={P6} f={lf} x={1060} y={1020} scale={1.4} act={{ seed: 623, expr: [[0, "neutral"]], gest: [[0, "rest"]], look: [[0, 0, 0]], hop: [] }} />
        <PillCharacter d={YELTSIN} f={lf} x={760} y={1020} scale={1.5} act={{ seed: 624, expr: [[0, "joy"]], gest: [[0, "presentL"], [20, "handshake"]], look: [[0, 0.6, 0]], talk: [[0, 70]] }} />
      </Shot>
    );
  },

  // his preferred successor
  "s62.calling": (lf, { dur }) => {
    const S = kremlinOffice(lf, "ko62c", { tv: 1 });
    const k = drift(dur, [1000, 520, 1.7], [1020, 520, 1.85]);
    return (
      <Shot f={lf} k={k} id="ko62c" bg={S.bg} far={S.far} back={S.back} mid={S.mid}>
        <PillCharacter d={YELTSIN} f={lf} x={640} y={1040} scale={1.55} act={{ seed: 625, expr: [[0, "joy"]], gest: [[0, "point"]], look: [[0, 0.8, 0]], talk: [[10, 120]] }} />
        <PillCharacter d={P6} f={lf} x={1130} y={1040} scale={1.45} act={{ seed: 626, expr: [[0, "neutral"]], gest: [[0, "rest"]], look: [[0, 0, 0], [80, -0.5, 0], [110, 0, 0]] }} />
      </Shot>
    );
  },

  // nobody took him seriously
  s63: (lf, { dur }) => {
    const S = pressRoom(lf, "pr63");
    const k = drift(dur, [960, 600, 1.12], [960, 600, 1.2]);
    return (
      <Shot f={lf} k={k} id="pr63" bg={S.bg} far={S.far} back={S.back}>
        {[0, 1, 2, 3, 4].map((i) => (
          <PillCharacter key={i} d={i % 2 ? JOURNALIST : VOTER(10 + i)} f={lf} x={300 + i * 330} y={1060 + (i % 2) * 30} scale={1.15} facing={i < 2 ? 1 : -1}
            act={{ seed: 630 + i, expr: [[0, "happy"], [20 + i * 6, "joy"]], gest: [[0, "hold"], [30 + i * 8, i % 2 ? "shrug" : "chest"]], look: [[0, i < 2 ? 0.5 : -0.5, 0]], talk: [[20 + i * 6, 90 + i * 6]], hop: [40 + i * 9] }}
            rightProp={<g transform="translate(-30,-40)"><rect width={60} height={80} rx={4} fill="#E8E2D6" /><rect x={0} y={0} width={60} height={14} fill="#3A3E46" /></g>} />
        ))}
      </Shot>
    );
  },

  // the newspaper poll: tall rivals, a tiny 2%
  s64: (lf, { dur }) => {
    const S = deskTop(lf, "dt64", { wood: "#4A3E34", leather: "#3E4A3E" });
    const k = drift(dur, [960, 560, 1.05], [1080, 600, 1.35]);
    const grow = (i: number) => tween(lf, 20 + i * 12, 70 + i * 12, 0, 1, E.outCubic);
    const bars = [0.85, 0.6, 0.45, 0.3];
    return (
      <Shot f={lf} k={k} id="dt64" bg={S.bg} far={S.far} back={S.back}>
        <g transform="translate(360,120) rotate(-2)">
          <rect width={1200} height={860} fill="#EDE6DA" />
          <rect x={40} y={40} width={1120} height={110} fill="#DCD3C2" />
          {[0, 1, 2].map((i) => <rect key={i} x={60} y={60 + i * 30} width={600 - i * 120} height={14} fill="#8A8478" />)}
          <rect x={40} y={170} width={1120} height={4} fill="#3A3E46" />
          {Array.from({ length: 14 }, (_, i) => <rect key={i} x={60} y={210 + i * 40} width={320} height={10} fill="#B8B0A0" />)}
          <g transform="translate(440,780)">
            <rect x={0} y={0} width={680} height={4} fill="#3A3E46" />
            {bars.map((b, i) => <rect key={i} x={20 + i * 130} y={-560 * b * grow(i)} width={100} height={560 * b * grow(i)} fill={["#8A8478", "#9A9080", "#7A7468", "#A8A090"][i]} />)}
            <rect x={560} y={-560 * 0.02 * grow(4) - 6} width={100} height={560 * 0.02 * grow(4) + 6} fill={SB.red} />
            <Word x={610} y={-40} text="2%" size={54} weight={800} color={SB.red} />
          </g>
        </g>
      </Shot>
    );
  },

  // a placeholder who would vanish
  s65: (lf, { dur }) => {
    const S = stage(lf, "st65", { top: "#1E2634", bottom: "#3E4A5C", floor: "#2A3240", cards: ["#33405A", "#28344A"], spot: [960, 380], skyline: "kremlin" });
    const k = drift(dur, [960, 600, 1.3], [960, 600, 1.45]);
    const fade = tween(lf, 60, dur - 30, 1, 0.35, E.inOutSine);
    const er = tween(lf, 60, dur - 30, 0, 1, E.inOutSine);
    return (
      <Shot f={lf} k={k} id="st65" bg={S.bg} far={S.far} back={S.back} mid={S.mid}>
        <g transform="translate(960,860)">
          <ellipse cx={0} cy={10} rx={150} ry={18} fill={P.contact} opacity={0.4} />
          <rect x={-110} y={-130} width={220} height={36} rx={10} fill="#6A4A34" />
          <rect x={-100} y={-380} width={30} height={260} rx={10} fill="#5A3A24" />
          {[-90, 90].map((x) => <rect key={x} x={x - 8} y={-100} width={16} height={110} fill="#4A2E1C" />)}
        </g>
        <PillCharacter d={P6} f={lf} x={960} y={860} scale={1.25} sit={1} opacity={fade} act={{ seed: 651, expr: [[0, "neutral"]], gest: [[0, "clasp"]], look: [[0, 0, 0], [100, 0.4, 0], [130, 0, 0]] }} />
        <g transform="translate(960,960)">
          <path d="M-150,0 L150,0 L120,-80 L-120,-80 Z" fill="#E8E2D6" />
          <Word x={0} y={-24} text="putin" size={50} color="#5A5650" weight={600} />
        </g>
        {er > 0 && er < 1 && (
          <g transform={`translate(${860 + 200 * Math.sin(er * 12)},${560 + er * 260}) rotate(-30)`}>
            <rect x={-40} y={-90} width={80} height={180} rx={14} fill="#E07A8A" />
            <rect x={-40} y={40} width={80} height={50} rx={10} fill="#F2E3C6" />
          </g>
        )}
      </Shot>
    );
  },
};

