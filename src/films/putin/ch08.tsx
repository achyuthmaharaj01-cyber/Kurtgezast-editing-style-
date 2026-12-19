// Chapter 8, the moat: crises and centralisation, 2000-2004 (sentences 100-110). Steel sea, static, candlelight.
// Sensitive: the Kursk, the theatre siege and Beslan are shown only through aftermath (empty seats, candles, a fallen bell). No victims are drawn.
import React from "react";
import { E, clamp, rand, shade, tween } from "../../lib/anim";
import { Beats } from "./beat";
import { OFFICIAL, OFFICER_GREY, P6, VOTER } from "./cast";
import { Globe, LL, PLACE, gview } from "./globe";
import { CH, P } from "./palette";
import { PillCharacter } from "./rig";
import { Planes, USSR, deskTop, mapTable } from "./sets";
import { hall, LongTable } from "./ch04";
import { Bust, CITIZEN_COLORS, InsertHand } from "./things";
import { Bloom, Floor, Motes2, Shot, SnowFall, VGrad, Word, YearCard, drift } from "./shot";

const M = CH.moat;

// ------------------------------------------------------------------ kit
const Static: React.FC<{ f: number; w: number; h: number; seed?: number; o?: number }> = ({ f, w, h, seed = 1, o = 0.5 }) => (
  <g opacity={o}>
    {Array.from({ length: 40 }, (_, i) => <rect key={i} x={rand(i + f * 7, seed) * w - w / 2} y={rand(i + f * 3, seed + 1) * h - h / 2} width={20 + rand(i, 4) * 60} height={3} fill={i % 2 ? "#FFFFFF" : "#8A8F99"} />)}
  </g>
);

/** one monitor. Origin = screen centre. */
export const Monitor: React.FC<{ f: number; w?: number; h?: number; id: string; children?: React.ReactNode; on?: number; noise?: number }> = ({ f, w = 300, h = 220, id, children, on = 1, noise = 0 }) => (
  <g>
    <rect x={-w / 2 - 24} y={-h / 2 - 24} width={w + 48} height={h + 60} rx={20} fill="#2A2A30" />
    <clipPath id={`${id}-c`}><rect x={-w / 2} y={-h / 2} width={w} height={h} rx={14} /></clipPath>
    <g clipPath={`url(#${id}-c)`}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} fill={on ? "#3D5A80" : "#141820"} />
      {on > 0 && children}
      {noise > 0 && <Static f={f} w={w} h={h} seed={id.length} o={noise} />}
      {Array.from({ length: Math.floor(h / 9) }, (_, i) => <rect key={i} x={-w / 2} y={-h / 2 + i * 9 + (f % 9)} width={w} height={2} fill="#FFFFFF" opacity={0.05} />)}
    </g>
    <circle cx={w / 2 + 6} cy={h / 2 + 22} r={5} fill={on ? "#5BD06B" : "#5A2A2A"} />
  </g>
);

const tvWall = (f: number, id: string, screen: (i: number) => React.ReactNode, noise: (i: number) => number = () => 0): Planes => ({
  bg: "#0E1018",
  far: <rect x={-1200} y={-800} width={4600} height={2400} fill="#141820" />,
  back: (
    <g>
      {Array.from({ length: 12 }, (_, i) => {
        const c = i % 4, r = Math.floor(i / 4);
        const x = 450 + c * 340, y = 180 + r * 270;
        return <g key={i} transform={`translate(${x},${y})`}><Monitor f={f} id={`${id}-m${i}`} noise={noise(i)}>{screen(i)}</Monitor></g>;
      })}
      <Bloom id={`${id}-glow`} x={960} y={450} r={1100} color="#9EC5E8" o={0.3} />
      <rect x={-1200} y={980} width={4600} height={600} fill="#0A0C12" />
    </g>
  ),
});

/** a simple news anchor / face inside a screen. */
const AnchorFace: React.FC<{ f: number; color?: string; calm?: boolean; seed?: number }> = ({ f, color = "#5A6070", calm = true, seed = 1 }) => (
  <g transform="translate(0,30)">
    <path d="M-90,90 Q-90,10 0,10 Q90,10 90,90 Z" fill={color} />
    <ellipse cx={0} cy={-40} rx={54} ry={60} fill={P.skinFair[0]} />
    <path d="M-54,-60 Q-50,-104 0,-104 Q50,-104 54,-60 Q30,-86 0,-84 Q-30,-86 -54,-60 Z" fill={calm ? "#C7A46E" : "#3A2C25"} />
    {[-20, 20].map((x) => <g key={x}><ellipse cx={x} cy={-44} rx={11} ry={13} fill="#FFFFFF" /><circle cx={x} cy={-42} r={5} fill="#3A3E46" /></g>)}
    <rect x={-14} y={-14 + (calm ? 0 : 2 * Math.sin(f / 3 + seed))} width={28} height={calm ? 4 : 10} rx={3} fill="#7A3A34" />
  </g>
);

const SubSilhouette: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <path d="M-560,0 Q-560,-70 -420,-80 L460,-80 Q600,-60 620,0 Q600,60 460,80 L-420,80 Q-560,70 -560,0 Z" fill="#2E3A44" />
    <path d="M-80,-80 L-60,-220 L160,-220 L200,-80 Z" fill="#2E3A44" />
    <rect x={-40} y={-190} width={200} height={60} rx={8} fill="#E8ECF0" />
    <Word x={60} y={-148} text="kursk" size={40} weight={800} color="#2E3A44" />
    <path d="M-560,0 L-680,-70 L-680,70 Z" fill="#26323C" />
    {Array.from({ length: 10 }, (_, i) => <circle key={i} cx={-380 + i * 90} cy={-20} r={8} fill="#3E4A56" />)}
  </g>
);

const theatre = (f: number, id: string, police: number): Planes => ({
  bg: "#0E1220",
  far: <g><VGrad id={`${id}-sky`} y={-800} h={1900} top="#0B0F1C" bottom="#26304A" />{Array.from({ length: 30 }, (_, i) => <circle key={i} cx={rand(i, 3) * 2400 - 200} cy={rand(i, 4) * 300} r={1.4} fill={P.star} opacity={0.4} />)}</g>,
  back: (
    <g>
      <rect x={360} y={180} width={1200} height={720} fill="#8A8478" />
      <path d="M320,190 L960,0 L1600,190 Z" fill="#7A7468" />
      {Array.from({ length: 6 }, (_, i) => <rect key={i} x={440 + i * 200} y={260} width={60} height={640} fill="#A8A296" />)}
      <rect x={760} y={640} width={400} height={260} fill="#2A2830" />
      {[0, 1, 2].map((i) => <rect key={i} x={480 + i * 400} y={340} width={120} height={180} fill="#1E1E28" />)}
      <rect x={-1200} y={900} width={4600} height={700} fill="#2A2E3A" />
      {police > 0 && [0, 1].map((i) => {
        const on = Math.sin(f / 4 + i * Math.PI) > 0;
        return <Bloom key={i} id={`${id}-pl${i}`} x={i ? 1500 : 400} y={880} r={700} color={on ? "#3A6AE0" : "#E03A3A"} o={0.35 * police} />;
      })}
    </g>
  ),
  mid: (
    <g>
      {Array.from({ length: 30 }, (_, i) => <rect key={i} x={-600 + i * 120} y={960} width={6} height={80} fill="#E8E2D6" />)}
      <path d={`M-600,980 ${Array.from({ length: 30 }, (_, i) => `Q${-540 + i * 120},${1000} ${-480 + i * 120},980`).join(" ")}`} stroke="#E0B84A" strokeWidth={6} fill="none" />
      {police > 0 && [200, 1700].map((x, i) => (
        <g key={x} transform={`translate(${x},1040) scale(0.8)`}>
          <ellipse cx={0} cy={6} rx={300} ry={18} fill={P.contact} opacity={0.4} />
          <path d="M-280,-30 L-270,-110 L-150,-120 L-90,-200 L120,-200 L190,-120 L290,-100 L300,-30 Z" fill="#E8ECF0" />
          <rect x={-300} y={-80} width={600} height={24} fill="#2F5D8A" />
          <rect x={-50} y={-230} width={100} height={30} rx={8} fill={Math.sin(f / 4 + i) > 0 ? "#3A6AE0" : "#E03A3A"} />
          {[-170, 180].map((wx) => <circle key={wx} cx={wx} cy={-20} r={50} fill="#1E1E24" />)}
        </g>
      ))}
    </g>
  ),
});

export const Candle: React.FC<{ x: number; y: number; f: number; h?: number; seed?: number }> = ({ x, y, f, h = 60, seed = 1 }) => (
  <g transform={`translate(${x},${y})`}>
    <rect x={-12} y={-h} width={24} height={h} rx={4} fill="#F2E3C6" />
    <ellipse cx={0} cy={-h - 16 + Math.sin(f / 4 + seed)} rx={7} ry={15} fill="#FFB25A" />
    <ellipse cx={0} cy={-h - 12} rx={3.5} ry={8} fill="#FFF4DC" />
    <Bloom id={`c8-${seed}`} x={0} y={-h - 16} r={90} color="#FFB25A" o={0.45} />
  </g>
);

export const Flowers: React.FC<{ x: number; y: number; seed?: number; s?: number; rot?: number }> = ({ x, y, seed = 1, s = 1, rot }) => (
  <g transform={`translate(${x},${y}) rotate(${rot ?? (rand(seed, 2) - 0.5) * 40}) scale(${s})`}>
    <path d="M0,0 L-30,-110 L30,-110 Z" fill="#E8E2D6" />
    {Array.from({ length: 5 }, (_, i) => <circle key={i} cx={-24 + i * 12} cy={-120 - (i % 2) * 14} r={14} fill={["#C0392B", "#E8E2D6", "#E0A458", "#C0392B", "#F2D98C"][(i + seed) % 5]} />)}
    {[-14, 10].map((dx) => <ellipse key={dx} cx={dx} cy={-96} rx={10} ry={5} fill="#5A7A4A" />)}
  </g>
);

const SchoolBell: React.FC<{ s?: number; rot?: number }> = ({ s = 1, rot = 0 }) => (
  <g transform={`rotate(${rot}) scale(${s})`}>
    <path d="M-80,40 Q-80,-60 0,-70 Q80,-60 80,40 L100,60 L-100,60 Z" fill="#D9A441" />
    <path d="M-60,30 Q-60,-40 -10,-56" stroke="#F2D98C" strokeWidth={10} fill="none" opacity={0.6} />
    <rect x={-10} y={-110} width={20} height={44} rx={6} fill="#5A3B2A" />
    <circle cx={0} cy={72} r={16} fill="#8A6A2A" />
    <path d="M-10,-110 Q-40,-140 -20,-170 L-10,-150 Q-20,-130 0,-112 Z" fill="#C0392B" />
  </g>
);

// ------------------------------------------------------------------ beats
export const CH08: Beats = {
  // he watches a wall of TV monitors
  s100: (lf, { dur }) => {
    const S = tvWall(lf, "tw100", (i) => <AnchorFace f={lf} color={CITIZEN_COLORS[i % CITIZEN_COLORS.length]} calm={i % 3 !== 0} seed={i} />);
    const k = drift(dur, [960, 600, 1.0], [960, 560, 1.15]);
    return (
      <Shot f={lf} k={k} id="tw100" bg={S.bg} far={S.far} back={S.back}>
        <PillCharacter d={P6} f={lf} x={960} y={1320} scale={1.6} back act={{ seed: 1001, expr: [[0, "neutral"]], gest: [[0, "fold"]] }} tint={["#0E1018", 0.4]} />
      </Shot>
    );
  },

  // 12 August 2000: north to the Barents Sea
  s101: (lf, { dur }) => {
    const v = gview(lf, [[0, 38, 56, 900], [Math.round(dur * 0.8), 37, 69, 1900]]);
    return (
      <Globe f={lf} {...v} id="g-s101" edge={0.4}
        arcs={[{ from: PLACE.moscow, to: PLACE.barents, t0: 20, t1: 130 }]}
        pins={[{ at: PLACE.barents, t: 120, label: "barents sea", label2: "12 august 2000", t2: 150, side: 1 }]} />
    );
  },

  // the submarine sinks; a burst of bubbles (no people)
  "s101.the2": (lf, { dur }) => {
    const sink = tween(lf, 20, dur, 0, 1, E.inOutSine);
    const k = drift(dur, [960, 500, 1.0], [960, 600, 1.08]);
    return (
      <Shot f={lf} k={k} id="br101" bg={M.sea}
        far={
          <g>
            <VGrad id="br101-s" y={-800} h={500} top="#5A6878" bottom="#A7B8C4" />
            <VGrad id="br101-w" y={-300} h={1800} top={M.steel} bottom="#0E1820" />
            <path d={`M-1200,-300 ${Array.from({ length: 40 }, (_, i) => `Q${-1140 + i * 120},${-320 + 10 * Math.sin(lf / 10 + i)} ${-1080 + i * 120},-300`).join(" ")} L3400,-300`} stroke="#C9D3DE" strokeWidth={6} fill="none" />
            {Array.from({ length: 8 }, (_, i) => <path key={i} d={`M${-800 + i * 500},${0 + i * 30} l${200},0`} stroke="#A7B8C4" strokeWidth={3} opacity={0.2} />)}
          </g>
        }
        back={<path d="M-1200,1100 Q0,1040 960,1080 Q2000,1120 3400,1060 L3400,1600 L-1200,1600 Z" fill="#1A2228" />}
        air={
          <g>
            {Array.from({ length: 30 }, (_, i) => {
              const t = ((lf - 30 + i * 6) % 90) / 90;
              if (lf < 30) return null;
              return <circle key={i} cx={960 + 200 * Math.sin(i * 2.1) + t * 40 * Math.sin(lf / 9 + i)} cy={500 + sink * 300 - t * 700} r={4 + rand(i, 3) * 14} fill="none" stroke="#C9E0F0" strokeWidth={3} opacity={0.7 * (1 - t)} />;
            })}
          </g>
        }>
        <g transform={`translate(${960 + sink * 120},${420 + sink * 420}) rotate(${sink * 14})`}><SubSilhouette s={0.9} /></g>
      </Shot>
    );
  },

  // 118 sailors: caps afloat among candle lights
  "s101.killing": (lf, { dur }) => {
    const k = drift(dur, [960, 560, 1.1], [960, 580, 1.2]);
    return (
      <Shot f={lf} k={k} id="br101k" bg="#0E1418"
        far={<g><VGrad id="br101k-s" y={-600} h={1300} top="#0B0F1C" bottom="#22313F" /><rect x={-1200} y={560} width={4600} height={1000} fill="#141E26" /></g>}
        air={<Motes2 f={lf} n={20} color="#FFD7A0" o={0.3} />}>
        {Array.from({ length: 8 }, (_, i) => {
          const x = 260 + i * 200 + 30 * Math.sin(lf / 50 + i), y = 760 + (i % 3) * 70 + 8 * Math.sin(lf / 20 + i);
          return (
            <g key={i} transform={`translate(${x},${y})`}>
              <ellipse cx={0} cy={10} rx={90} ry={14} fill="#22313F" opacity={0.8} />
              <ellipse cx={0} cy={0} rx={70} ry={22} fill="#F4F6F8" />
              <ellipse cx={0} cy={-6} rx={56} ry={14} fill="#E8ECF0" />
              <rect x={-60} y={4} width={120} height={10} fill="#1E2A3A" />
              <path d={`M50,8 q30,20 50,10`} stroke="#1E2A3A" strokeWidth={5} fill="none" />
            </g>
          );
        })}
        {Array.from({ length: 10 }, (_, i) => <Candle key={i} x={200 + i * 170} y={980 + (i % 2) * 30} f={lf} h={40} seed={i + 20} />)}
      </Shot>
    );
  },

  // he stayed on vacation: seaside terrace, days flip
  s102: (lf, { dur }) => {
    const day = 12 + Math.min(4, Math.floor(lf / (dur / 5)));
    const k = drift(dur, [960, 600, 1.1], [960, 590, 1.18]);
    return (
      <Shot f={lf} k={k} id="dc102" bg="#7FB8D8"
        far={<g><VGrad id="dc102-s" y={-600} h={1300} top="#7FB8D8" bottom="#E8F4F8" /><rect x={-1200} y={520} width={4600} height={400} fill="#4A8AB8" />{Array.from({ length: 12 }, (_, i) => <path key={i} d={`M${-1000 + i * 380 + ((lf * 0.5) % 380)},${560 + (i % 3) * 40} q40,-10 80,0`} stroke="#E8F4F8" strokeWidth={4} fill="none" opacity={0.6} />)}</g>}
        back={
          <g>
            <rect x={-1200} y={780} width={4600} height={40} fill="#F4F0E6" />
            {Array.from({ length: 30 }, (_, i) => <rect key={i} x={-1200 + i * 160} y={680} width={20} height={110} fill="#F4F0E6" />)}
            <rect x={-1200} y={660} width={4600} height={24} fill="#F4F0E6" />
            <g transform="translate(1600,260)">
              <rect x={-170} y={-130} width={340} height={260} rx={10} fill="#E8E2D6" />
              <g transform="translate(-150,-110)"><YearCard year={`${day}`} sub="august 2000" w={300} h={220} color={M.alarm} /></g>
            </g>
          </g>
        }
        mid={<Floor id="dc102-f" y={900} color="#C8A07A" kind="boards" />}>
        <g transform="translate(560,1000)">
          <path d="M-140,0 L-80,-160 L120,-260 L150,-230 L-40,-130 L140,0 Z" fill="#2F5D8A" />
          <path d="M-140,0 L-80,-160 M140,0 L60,-120" stroke="#8A6A4A" strokeWidth={10} />
        </g>
        <PillCharacter d={{ ...P6, id: "p6polo", outfit: "polo", cloth: "#E8E2D6", pants: "#C9B89A" }} f={lf} x={900} y={1000} scale={1.2} act={{ seed: 1021, expr: [[0, "happy"]], gest: [[0, "phone"]], look: [[0, 0.2, 0.4]], talk: [[10, dur - 10]] }}
          rightProp={<g transform="translate(-12,-30)"><rect width={24} height={44} rx={5} fill="#2A2E36" /></g>} />
        <g transform="translate(1260,960)">
          <rect x={-120} y={-10} width={240} height={14} rx={6} fill="#E8E2D6" />
          <rect x={-8} y={0} width={16} height={90} fill="#C9C2B4" />
          <rect x={-40} y={-40} width={50} height={30} rx={6} fill="#C0392B" />
        </g>
      </Shot>
    );
  },

  // he faces the families (backs to camera)
  "s102.meeting": (lf, { dur }) => {
    const S = hall(lf, "hl102", { port: false });
    const k = drift(dur, [960, 600, 1.15], [960, 600, 1.2]);
    return (
      <Shot f={lf} k={k} id="hl102" bg={S.bg} far={S.far} back={S.back} mid={S.mid}>
        <rect x={-1000} y={-800} width={4000} height={2400} fill="#2A2E36" opacity={0.35} />
        <PillCharacter d={P6} f={lf} x={960} y={900} scale={1.05} act={{ seed: 1022, expr: [[0, "nervous"]], gest: [[0, "clasp"]], look: [[0, 0, 0.3]] }} />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <PillCharacter key={i} d={VOTER(70 + i)} f={lf} x={300 + i * 260} y={1180 + (i % 2) * 40} scale={1.45} back act={{ seed: 1023 + i, expr: [[0, "sad"]], gest: [[0, i % 2 ? "fold" : "rest"]] }} tint={["#2A2E36", 0.35]} />
        ))}
      </Shot>
    );
  },

  // independent TV airs harsh coverage; static bursts
  s103: (lf, { dur }) => {
    const k = drift(dur, [960, 540, 1.0], [960, 540, 1.06]);
    const burst = Math.sin(lf / 13) > 0.8 ? 0.8 : 0.1;
    return (
      <Shot f={lf} k={k} id="tv103" bg="#0E0A10" far={<Bloom id="tv103-b" x={960} y={540} r={1100} color="#9EC5E8" o={0.25} />}>
        <g transform="translate(960,520) scale(2.4)">
          <Monitor f={lf} w={560} h={360} id="tv103m" noise={burst}>
            <rect x={-280} y={-180} width={560} height={360} fill="#4A5260" />
            <g transform="translate(-250,-110)"><Bust d={P6} f={lf} w={220} h={230} expr="neutral" /></g>
            {[0, 1, 2].map((i) => <g key={i} transform={`translate(${60 + i * 70},40)`}><ellipse cx={0} cy={-40} rx={26} ry={30} fill="#2A2E36" /><path d="M-40,60 Q-40,0 0,0 Q40,0 40,60 Z" fill="#2A2E36" /></g>)}
            <rect x={-280} y={130} width={560} height={50} fill={M.alarm} />
            <rect x={-260} y={146} width={300} height={16} fill="#F4F0E6" opacity={0.85} />
          </Monitor>
        </g>
      </Shot>
    );
  },

  // the TV tower's cables pulled across the city to the Kremlin
  s104: (lf, { dur }) => {
    const pull = tween(lf, 10, dur - 10, 0, 1, E.inOutCubic);
    const k = drift(dur, [960, 560, 1.0], [960, 560, 1.06]);
    return (
      <Shot f={lf} k={k} id="sk104" bg="#2A3240"
        far={
          <g>
            <VGrad id="sk104-s" y={-700} h={1700} top="#3E4A6C" bottom="#A7B8C4" />
            <g transform="translate(400,900)">
              <path d="M-70,0 L-14,-760 L14,-760 L70,0 Z" fill="#8E97A4" />
              <circle cx={0} cy={-560} r={56} fill="#A8B0BC" />
              <rect x={-4} y={-900} width={8} height={160} fill="#A8B0BC" />
              <circle cx={0} cy={-900} r={8} fill="#E03A3A" opacity={0.5 + 0.5 * Math.sin(lf / 6)} />
            </g>
            {Array.from({ length: 16 }, (_, i) => <rect key={i} x={-600 + i * 230} y={760 + 60 * rand(i, 2)} width={200} height={400} fill={shade("#4A5670", -0.05 * (i % 3))} />)}
          </g>
        }
        back={
          <g>
            <g transform="translate(1600,820) scale(0.6)">
              <rect x={-300} y={-120} width={600} height={120} fill="#A23D30" />
              <rect x={-60} y={-420} width={120} height={300} fill="#A23D30" />
              <path d="M-70,-420 L0,-560 L70,-420 Z" fill="#3F6B54" />
            </g>
            {[0, 1, 2, 3].map((i) => {
              const mx = 400 + (1600 - 400) * pull, my = 340 + i * 30;
              return <path key={i} d={`M400,${340 + i * 30} Q${(400 + mx) / 2},${520 + i * 40 - pull * 200} ${mx},${my + pull * 360}`} stroke={["#C0392B", "#2F5D8A", "#D9A441", "#5BD06B"][i]} strokeWidth={8} fill="none" />;
            })}
          </g>
        }
      />
    );
  },

  // hands with red cuffs plug every channel into one socket
  "s104.took": (lf, { dur }) => {
    const S = deskTop(lf, "dt104", { wood: "#3A3E46", leather: "#2A2E36" });
    const k = drift(dur, [960, 540, 1.05], [960, 540, 1.12]);
    const cols = ["#C0392B", "#2F5D8A", "#D9A441", "#5BD06B", "#9A6AB8"];
    return (
      <Shot f={lf} k={k} id="dt104" bg={S.bg} far={S.far} back={S.back}>
        <g transform="translate(1400,540)">
          <rect x={-140} y={-200} width={280} height={400} rx={30} fill="#E8E2D6" />
          <rect x={-100} y={-160} width={200} height={320} rx={20} fill="#C9C2B4" />
        </g>
        {cols.map((c, i) => {
          const t = tween(lf, 20 + i * 26, 60 + i * 26, 0, 1, E.inOutCubic);
          const sx = 260, sy = 200 + i * 170;
          const ex = 400 + (1340 - 400) * t, ey = sy + (480 - sy + i * 10) * t;
          return (
            <g key={i}>
              <path d={`M${sx - 300},${sy} Q${(sx + ex) / 2},${sy + 120} ${ex},${ey}`} stroke={c} strokeWidth={22} fill="none" strokeLinecap="round" />
              <rect x={ex - 30} y={ey - 24} width={60} height={48} rx={8} fill="#3A3E46" transform={`rotate(${t * 0},${ex},${ey})`} />
            </g>
          );
        })}
        {(() => {
          const i = Math.min(4, Math.floor((lf - 20) / 26));
          const t = tween(lf, 20 + i * 26, 60 + i * 26, 0, 1, E.inOutCubic);
          const ex = 400 + (1340 - 400) * t, ey = 200 + i * 170 + (480 - 200 - i * 170 + i * 10) * t;
          return <InsertHand x={ex - 20} y={ey + 70} rot={-20} sleeve="#2A2E36" cuff="#9E2A2B" shape="pinch" s={1.0} />;
        })()}
      </Shot>
    );
  },

  // twelve TV sets show the same calm face
  s105: (lf, { dur }) => {
    const sync = tween(lf, 10, 60, 0, 1, E.inOutCubic);
    const S = tvWall(lf, "tw105", (i) => <g transform={`translate(0,${(1 - sync) * 20 * Math.sin(i)})`}><AnchorFace f={lf} color="#2A2E36" calm seed={0} /></g>, (i) => (sync < 1 && i % 3 === 0 ? 0.6 * (1 - sync) : 0));
    const k = drift(dur, [960, 450, 1.05], [960, 450, 1.0]);
    return <Shot f={lf} k={k} id="tw105" bg={S.bg} far={S.far} back={S.back} />;
  },

  // a magnet over Moscow pulls filings from every region
  s106: (lf, { dur }) => {
    const center: LL = [80, 60];
    const pull = tween(lf, 10, dur - 10, 0, 1, E.inOutSine);
    const S = mapTable(lf, "mt106", {
      center, scale: 900, hl: Object.fromEntries(USSR.filter((c) => c === "643").map((c) => [c, "#C9B89A"])),
      extra: (pr) => {
        const m = pr(PLACE.moscow);
        return (
          <g>
            {Array.from({ length: 140 }, (_, i) => {
              const x0 = -200 + rand(i, 2) * 2300, y0 = 100 + rand(i, 3) * 900;
              const tt = clamp(pull * 1.4 - rand(i, 4) * 0.4);
              const x = x0 + (m[0] - x0) * tt * 0.9, y = y0 + (m[1] - y0) * tt * 0.9;
              const a = Math.atan2(m[1] - y, m[0] - x) * 57.3;
              return <rect key={i} x={x - 10} y={y - 2} width={20} height={4} fill="#3A3E46" transform={`rotate(${a},${x},${y})`} />;
            })}
            <g transform={`translate(${m[0]},${m[1] - 160})`}>
              <path d="M-90,0 L-90,-120 Q-90,-200 0,-200 Q90,-200 90,-120 L90,0 L40,0 L40,-120 Q40,-150 0,-150 Q-40,-150 -40,-120 L-40,0 Z" fill="#C0392B" />
              <rect x={-90} y={-30} width={50} height={40} fill="#C9CED6" />
              <rect x={40} y={-30} width={50} height={40} fill="#C9CED6" />
            </g>
          </g>
        );
      },
    });
    const k = drift(dur, [960, 540, 1.0], [960, 540, 1.08]);
    return <Shot f={lf} k={k} id="mt106" bg={S.bg} far={S.far} back={S.back} mid={S.mid} />;
  },

  // October 2002: the theatre at night, police lights, a cordon
  s107: (lf, { dur }) => {
    const S = theatre(lf, "th107", 1);
    const k = drift(dur, [960, 560, 1.0], [960, 560, 1.1]);
    return (
      <Shot f={lf} k={k} id="th107" bg={S.bg} far={S.far} back={S.back} mid={S.mid} air={<SnowFall f={lf} n={40} seed={14} o={0.5} />}>
        <g transform="translate(1660,180)">
          <rect x={-170} y={-130} width={340} height={260} rx={10} fill="#1A2030" />
          <g transform="translate(-150,-110)"><YearCard year="2002" sub="october" w={300} h={220} color={M.alarm} /></g>
        </g>
      </Shot>
    );
  },

  // a row of empty seats in grey-green mist
  "s107.and": (lf, { dur }) => {
    const k = drift(dur, [960, 560, 1.1], [1000, 560, 1.16]);
    return (
      <Shot f={lf} k={k} id="th107b" bg="#1E2420"
        far={<rect x={-1200} y={-800} width={4600} height={2400} fill="#2A322C" />}
        back={
          <g>
            {[0, 1, 2].map((r) => Array.from({ length: 14 }, (_, i) => (
              <g key={`${r}-${i}`} transform={`translate(${-200 + i * 170 + r * 40},${620 + r * 160}) scale(${0.8 + r * 0.15})`}>
                <rect x={-70} y={-160} width={140} height={160} rx={30} fill="#6A2A2A" />
                <rect x={-76} y={-20} width={152} height={40} rx={12} fill="#5A2222" />
              </g>
            )))}
          </g>
        }
        air={<g>{Array.from({ length: 8 }, (_, i) => <ellipse key={i} cx={((lf * (0.6 + i * 0.1) + i * 300) % 2400) - 200} cy={300 + i * 90} rx={500} ry={90} fill="#9AB8A0" opacity={0.18} />)}</g>}
      />
    );
  },

  // at least 130 dead: candles and flowers along the theatre fence
  "s107.left": (lf, { dur }) => {
    const S = theatre(lf, "th107c", 0);
    const k = drift(dur, [960, 860, 1.5], [1060, 860, 1.6]);
    return (
      <Shot f={lf} k={k} id="th107c" bg={S.bg} far={S.far} back={S.back} mid={S.mid} air={<Motes2 f={lf} n={18} color="#FFD7A0" o={0.3} />}>
        {Array.from({ length: 14 }, (_, i) => <Candle key={i} x={500 + i * 80} y={1040 + (i % 2) * 14} f={lf} h={30 + 20 * rand(i, 3)} seed={i + 40} />)}
        {Array.from({ length: 8 }, (_, i) => <Flowers key={i} x={540 + i * 140} y={1000} seed={i + 3} s={0.8} rot={-10 + (i % 3) * 10} />)}
      </Shot>
    );
  },

  // September 2004, Beslan: the school with a bell, first-day flowers; smoke rises (no people)
  s108: (lf, { dur }) => {
    const k = drift(dur, [960, 560, 1.0], [960, 560, 1.08]);
    const sm = clamp((lf - 60) / 80);
    return (
      <Shot f={lf} k={k} id="sc108" bg="#8FA0B4"
        far={
          <g>
            <VGrad id="sc108-s" y={-600} h={1500} top="#7F93AB" bottom="#E8E2D6" />
            <path d="M-1200,640 L-500,320 L100,560 L800,300 L1500,520 L2200,340 L3400,600 L3400,900 L-1200,900 Z" fill="#9AA8B0" />
            {Array.from({ length: 8 }, (_, i) => {
              const t = ((lf * 0.5 + i * 60) % 480) / 480;
              return <ellipse key={i} cx={1300 + t * 220} cy={420 - t * 600} rx={(80 + t * 240) * sm} ry={(50 + t * 120) * sm} fill="#5A5A60" opacity={0.4 * (1 - t) * sm} />;
            })}
          </g>
        }
        back={
          <g>
            <rect x={460} y={420} width={1000} height={440} fill="#E0C9A0" />
            <path d="M420,430 L960,300 L1500,430 Z" fill="#9E5A4A" />
            {Array.from({ length: 2 }, (_, r) => Array.from({ length: 6 }, (_, c) => <rect key={`${r}${c}`} x={520 + c * 150} y={480 + r * 180} width={90} height={120} fill="#5A6070" />))}
            <rect x={900} y={700} width={120} height={160} fill="#5A3B2A" />
            <g transform="translate(960,380)"><SchoolBell s={0.4} /></g>
            <rect x={-1200} y={860} width={4600} height={700} fill="#8A8478" />
            {Array.from({ length: 6 }, (_, i) => <g key={i} transform={`translate(${300 + i * 260},${180 + 20 * Math.sin(lf / 30 + i)})`}><ellipse cx={0} cy={0} rx={34} ry={42} fill={["#C0392B", "#F2D16B", "#2F5D8A", "#E8E2D6"][i % 4]} /><path d={`M0,42 Q10,${120} 0,${220}`} stroke="#8A8478" strokeWidth={2} fill="none" /></g>)}
          </g>
        }
        mid={<g>{Array.from({ length: 6 }, (_, i) => <Flowers key={i} x={600 + i * 140} y={980} seed={i + 7} s={1.0} />)}</g>}>
        <g transform="translate(1660,200)">
          <rect x={-170} y={-130} width={340} height={260} rx={10} fill="#8A8478" />
          <g transform="translate(-150,-110)"><YearCard year="2004" sub="september" w={300} h={220} color={M.alarm} /></g>
        </g>
      </Shot>
    );
  },

  // the school bell on a gym floor among flowers
  "s108.where": (lf, { dur }) => {
    const k = drift(dur, [960, 600, 1.0], [960, 600, 1.06]);
    return (
      <Shot f={lf} k={k} id="sc108b" bg="#3A3430"
        far={<g><rect x={-1200} y={-800} width={4600} height={2400} fill="#4A443E" /><Bloom id="sc108b-l" x={960} y={200} r={900} color="#E8E2D6" o={0.25} /></g>}
        back={<g><Floor id="sc108b-f" y={500} color="#8A6A4A" kind="boards" /><rect x={-1200} y={700} width={4600} height={8} fill="#E8E2D6" opacity={0.5} /></g>}
        air={<Motes2 f={lf} n={24} o={0.35} />}>
        <g transform="translate(960,760)"><SchoolBell s={1.8} rot={-70} /></g>
        {Array.from({ length: 7 }, (_, i) => <Flowers key={i} x={420 + i * 170} y={940 + (i % 2) * 40} seed={i + 11} s={1.3} rot={-80 + i * 25} />)}
      </Shot>
    );
  },

  // he chops a flat hand at the meeting table
  s109: (lf, { dur }) => {
    const S = hall(lf, "hl109", { port: false });
    const k = drift(dur, [960, 580, 1.2], [960, 570, 1.3]);
    return (
      <Shot f={lf} k={k} id="hl109" bg={S.bg} far={S.far} back={S.back} mid={S.mid}>
        {[OFFICIAL, OFFICER_GREY].map((d, i) => <PillCharacter key={i} d={d} f={lf} x={i ? 1460 : 460} y={930} scale={1.05} facing={i ? -1 : 1} act={{ seed: 1091 + i, expr: [[0, "nervous"]], gest: [[0, "clasp"]], look: [[0, i ? -0.6 : 0.6, 0]] }} />)}
        <PillCharacter d={P6} f={lf} x={960} y={930} scale={1.2} act={{ seed: 1093, expr: [[0, "angry"]], gest: [[0, "rest"], [30, "explain"], [50, "rest"], [80, "explain"], [100, "rest"], [130, "explain"]], look: [[0, 0, 0.2]], talk: [[10, dur - 10]] }} />
        <LongTable x0={240} x1={1680} y={860} cloth="#2E3A44" />
      </Shot>
    );
  },

  // ballot boxes lifted off the map, replaced by sealed letters
  "s109.ended": (lf, { dur }) => {
    const center: LL = [80, 60];
    const S = mapTable(lf, "mt109", { center, scale: 900, hl: { "643": "#C9B89A" } });
    const k = drift(dur, [960, 540, 1.0], [960, 540, 1.06]);
    const spots = [[480, 520], [700, 380], [900, 620], [1160, 420], [1380, 560], [620, 760], [1100, 780]];
    return (
      <Shot f={lf} k={k} id="mt109" bg={S.bg} far={S.far} back={S.back} mid={S.mid}>
        {spots.map(([x, y], i) => {
          const t = tween(lf, 10 + i * 12, 50 + i * 12, 0, 1, E.inOutCubic);
          return (
            <g key={i}>
              <g transform={`translate(${x},${y - t * 600})`} opacity={1 - t}>
                <rect x={-40} y={-50} width={80} height={60} rx={6} fill="#E8E2D6" />
                <rect x={-24} y={-54} width={48} height={8} fill="#3A3E46" />
                <rect x={-40} y={-30} width={80} height={14} fill="#2F5D8A" />
              </g>
              <g transform={`translate(${x},${y}) scale(${t})`}>
                <rect x={-50} y={-34} width={100} height={68} rx={4} fill="#F2EAD6" />
                <path d="M-50,-34 L0,6 L50,-34" stroke="#C9B89A" strokeWidth={3} fill="none" />
                <circle cx={0} cy={6} r={14} fill="#9E2A2B" />
              </g>
            </g>
          );
        })}
      </Shot>
    );
  },

  // governors in a line bow to receive letters
  "s109.making": (lf, { dur }) => {
    const S = hall(lf, "hl109b", { port: false });
    const k = drift(dur, [960, 600, 1.12], [960, 600, 1.2]);
    return (
      <Shot f={lf} k={k} id="hl109b" bg={S.bg} far={S.far} back={S.back} mid={S.mid}>
        {[0, 1, 2, 3, 4].map((i) => {
          const b = Math.max(0, Math.sin(((lf - i * 14) / 40) * Math.PI)) * (lf > i * 14 ? 1 : 0);
          return (
            <g key={i} transform={`rotate(${b * 12},${360 + i * 230},1000)`}>
              <PillCharacter d={[OFFICIAL, OFFICER_GREY, VOTER(80), OFFICIAL, VOTER(81)][i]} f={lf} x={360 + i * 230} y={1000} scale={1.05} act={{ seed: 1095 + i, expr: [[0, "nervous"]], gest: [[0, "rest"], [i * 14 + 10, "present"]], look: [[0, 0.7, 0.3]] }}
                rightProp={lf > i * 14 + 20 ? <g transform="translate(-30,-20)"><rect width={60} height={40} rx={3} fill="#F2EAD6" /><circle cx={30} cy={22} r={9} fill="#9E2A2B" /></g> : undefined} />
            </g>
          );
        })}
        <PillCharacter d={P6} f={lf} x={1600} y={1000} scale={1.15} facing={-1} act={{ seed: 1099, expr: [[0, "neutral"]], gest: [[0, "present"]], look: [[0, -0.7, 0]] }} />
      </Shot>
    );
  },

  // threads from every region pulled tight into Moscow
  s110: (lf, { dur }) => {
    const v = gview(lf, [[0, 75, 55, 520], [dur, 60, 56, 620]], E.inOutSine);
    const regions: LL[] = [[30.3, 59.9], [49.1, 55.8], [60.6, 56.8], [73.4, 55.0], [82.9, 55.0], [92.9, 56.0], [104.3, 52.3], [113.5, 52.0], [129.7, 62.0], [131.9, 43.1], [142.7, 47.0], [158.6, 53.0], [39.7, 47.2], [44.0, 43.0], [65.5, 57.2], [86.1, 55.4], [135.1, 48.5], [150.8, 59.6], [33.1, 68.9], [40.5, 64.5]];
    const t = (i: number) => 10 + (i % 7) * 12;
    return (
      <Globe f={lf} {...v} night edge={1} id="g-s110"
        lines={regions.map((r, i) => ({ pts: [r, PLACE.moscow], t0: t(i), t1: t(i) + 60, color: "#F2D16B", width: 3, glow: 1 }))} />
    );
  },
};

