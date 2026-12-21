// Chapter 7, the bargain: oil money and the oligarchs (sentences 82-99). Gold, crude black, mahogany.
import React from "react";
import { E, clamp, rand, shade, tween } from "../../lib/anim";
import { Beats } from "./beat";
import { KHODORKOVSKY, KHODORKOVSKY_PRISON, OLIG1, OLIG2, OLIG3, P6, P7, P8, SOLDIER, VOTER } from "./cast";
import { FlagCloth, FlagDefs } from "./flags";
import { LL } from "./globe";
import { CH, P } from "./palette";
import { PillCharacter, pillHead } from "./rig";
import { Planes, deskTop, mapTable, stage } from "./sets";
import { BigDesk, kremlinOffice } from "./ch05";
import { hall } from "./ch04";
import { Callout } from "./callout";
import { Bloom, Chandelier, Floor, Motes2, Sheet, Shot, SnowFall, VGrad, Wall, Word, YearCard, drift, path, shaken, zAt } from "./shot";
import { Citizen, CITIZEN_COLORS, HAIRS, InsertHand } from "./things";

const B = CH.business;

// ------------------------------------------------------------------ kit
const banquet = (f: number, id: string, opt: { cold?: number } = {}): Planes => {
  const c = opt.cold ?? 0;
  return {
    bg: "#1A120C",
    far: <g><rect x={-1200} y={-800} width={4600} height={2400} fill={c ? "#2A2A34" : "#3A2418"} /><Bloom id={`${id}-g`} x={960} y={200} r={1200} color={c ? "#C9D3DE" : "#FFD7A0"} o={0.35} /></g>,
    back: (
      <g>
        <Wall id={`${id}-w`} y0={-500} floor={900} color={c ? "#4A4A58" : "#6A2A22"} kind="paper" />
        {[-300, 400, 1500, 2200].map((x, i) => (
          <g key={x}>
            <rect x={x} y={60} width={260} height={480} fill={c ? "#2E3442" : "#2A1A14"} />
            <rect x={x - 20} y={40} width={300} height={520} fill="none" stroke={B.gold} strokeWidth={20} />
            <path d={`M${x + 20},540 Q${x + 130},${360 + 20 * Math.sin(i)} ${x + 240},540 Z`} fill={c ? "#3A4250" : "#4A2A1E"} />
          </g>
        ))}
        <rect x={-1200} y={-80} width={4600} height={30} fill={B.gold} />
      </g>
    ),
    mid: <Floor id={`${id}-f`} y={900} color={c ? "#3A3436" : "#5A3420"} kind="parquet" />,
    near: (
      <g>
        <Chandelier id={`${id}-c1`} x={560} y={-80} s={0.9} f={f} lit={c ? 0.4 : 1} />
        <Chandelier id={`${id}-c2`} x={1400} y={-80} s={0.9} f={f + 30} lit={c ? 0.4 : 1} />
      </g>
    ),
  };
};

/** the long banquet table, seen side-on. Origin = table top centre. */
const BanquetTable: React.FC<{ f: number; w?: number; cold?: number; candles?: number }> = ({ f, w = 1500, cold = 0, candles = 1 }) => (
  <g>
    <rect x={-w / 2} y={0} width={w} height={26} rx={8} fill={cold ? "#C9CED6" : "#F7F1E3"} />
    <rect x={-w / 2} y={26} width={w} height={240} fill={cold ? "#B8BEC8" : "#EDE3CC"} />
    {Array.from({ length: Math.floor(w / 100) }, (_, i) => <path key={i} d={`M${-w / 2 + 50 + i * 100},26 q-8,120 0,240`} stroke={cold ? "#A8AEB8" : "#DCCFB4"} strokeWidth={6} fill="none" />)}
    {Array.from({ length: 6 }, (_, i) => (
      <g key={`p${i}`} transform={`translate(${-w / 2 + 130 + i * (w - 260) / 5},0)`}>
        <ellipse cx={0} cy={-4} rx={60} ry={12} fill={B.gold} />
        <ellipse cx={0} cy={-6} rx={40} ry={8} fill={B.champagne} />
        <rect x={50} y={-70} width={10} height={60} fill="#E8F0F4" opacity={0.6} />
        <path d="M40,-70 L70,-70 L62,-40 L48,-40 Z" fill="#9E2A2B" opacity={0.8} />
      </g>
    ))}
    {Array.from({ length: 3 }, (_, i) => (
      <g key={`c${i}`} transform={`translate(${-w / 3 + i * (w / 3)},0)`}>
        <rect x={-6} y={-140} width={12} height={140} fill={B.gold} />
        <path d="M-50,-110 Q0,-60 50,-110" stroke={B.gold} strokeWidth={8} fill="none" />
        {[-50, 0, 50].map((x) => (
          <g key={x}>
            <rect x={x - 6} y={-170 + (x === 0 ? -30 : 0)} width={12} height={50} fill="#F2E3C6" />
            <ellipse cx={x} cy={-182 + (x === 0 ? -30 : 0) + Math.sin(f / 4 + x)} rx={6 * candles} ry={14 * candles} fill="#FFB25A" />
            <Bloom id={`bt-${i}-${x}`} x={x} y={-185 + (x === 0 ? -30 : 0)} r={80 * candles} color="#FFB25A" o={0.4 * candles} />
          </g>
        ))}
      </g>
    ))}
  </g>
);

export const oilfield = (f: number, id: string, opt: { tailwind?: number; dusk?: number } = {}): Planes => {
  const { tailwind = 0, dusk = 0 } = opt;
  return {
    bg: "#5A4430",
    far: (
      <g>
        <VGrad id={`${id}-sky`} y={-700} h={1700} top={dusk ? "#3E2E3A" : "#E0B07A"} bottom={dusk ? "#D9A441" : "#F7E2B0"} />
        <circle cx={1500} cy={dusk ? 560 : 180} r={90} fill="#FFF0C0" opacity={0.9} />
        <Bloom id={`${id}-sun`} x={1500} y={dusk ? 560 : 180} r={500} color="#FFD27A" o={0.4} />
        {tailwind > 0 && Array.from({ length: 14 }, (_, i) => {
          const x = ((f * 14 + i * 300) % 3600) - 1200;
          return <path key={i} d={`M${x},${100 + i * 40} q200,-20 400,0`} stroke="#FFE7A0" strokeWidth={6} strokeLinecap="round" fill="none" opacity={0.6 * tailwind} />;
        })}
      </g>
    ),
    back: (
      <g>
        <path d="M-1200,640 Q200,580 1200,620 Q2400,660 3400,600 L3400,1400 L-1200,1400 Z" fill="#B8925A" />
        {Array.from({ length: 6 }, (_, i) => <g key={i} transform={`translate(${-700 + i * 700},640) scale(0.45)`}><PumpJack f={f + i * 20} /></g>)}
      </g>
    ),
    mid: (
      <g>
        <path d="M-1200,860 Q800,820 3400,880 L3400,1500 L-1200,1500 Z" fill="#9A7848" />
        <rect x={-1200} y={940} width={4600} height={40} fill="#6A5A48" />
      </g>
    ),
  };
};

export const PumpJack: React.FC<{ f: number }> = ({ f }) => {
  const a = 18 * Math.sin(f / 18);
  return (
    <g>
      <ellipse cx={0} cy={4} rx={300} ry={24} fill={P.contact} opacity={0.35} />
      <rect x={-260} y={-30} width={520} height={30} fill="#3A3E46" />
      <path d="M-40,0 L0,-300 L40,0 Z" fill="#4A5060" />
      <g transform={`rotate(${a},0,-300)`}>
        <rect x={-320} y={-320} width={560} height={40} rx={10} fill={B.crude} />
        <path d="M240,-340 Q330,-300 240,-240 Z" fill={B.crude} />
        <rect x={262} y={-260} width={6} height={260} fill="#2A2420" />
      </g>
      <circle cx={-200} cy={-90} r={60} fill="#5A6070" />
      <rect x={-210} y={-90} width={20} height={110} fill="#4A5060" transform={`rotate(${f * 3},-200,-90)`} />
    </g>
  );
};

const OilBarrel: React.FC<{ dent?: boolean; color?: string }> = ({ dent = true, color = "#2E3A4A" }) => (
  <g>
    <ellipse cx={0} cy={300} rx={220} ry={40} fill={P.contact} opacity={0.4} />
    <path d={`M-200,-260 L200,-260 L${dent ? 180 : 200},40 L200,280 L-200,280 Z`} fill={color} />
    <ellipse cx={0} cy={-260} rx={200} ry={40} fill={shade(color, 0.15)} />
    {[-120, 60, 220].map((y) => <rect key={y} x={-202} y={y} width={404} height={16} fill={shade(color, -0.2)} />)}
    {dent && <path d="M120,-40 Q60,20 130,90 Q180,30 120,-40 Z" fill={shade(color, -0.3)} />}
    <path d="M-170,-220 L-150,240" stroke="#FFFFFF" strokeWidth={14} opacity={0.12} />
  </g>
);

const povertyChart = (f: number, below: number[], step: number, line: number) => (
  <g>
    <rect x={-80} y={-60} width={1760} height={760} rx={12} fill={P.paper} />
    {Array.from({ length: 30 }, (_, i) => <rect key={i} x={-80} y={-60 + i * 26} width={1760} height={2} fill="#D9D0BE" />)}
    <path d={`M-40,${line} L1640,${line}`} stroke={P.stampRed} strokeWidth={6} strokeDasharray="20 12" />
    {Array.from({ length: 10 }, (_, i) => {
      const isBelow = below.includes(i);
      const up = isBelow ? step : 0;
      const y = isBelow ? line + 220 - up * 260 : line - 30;
      const sad = isBelow && up < 0.5;
      return (
        <g key={i} transform={`translate(${60 + i * 160},${y})`}>
          <Citizen s={2.4} f={f} seed={900 + i} color={sad ? "#8A8F99" : CITIZEN_COLORS[i % CITIZEN_COLORS.length]} hair={HAIRS[i % HAIRS.length]} skin={P.skinFair[i % 3]} shrug={sad ? 0 : 0.2} look={0} o={sad ? 0.7 : 1} />
        </g>
      );
    })}
  </g>
);

const shopFull = (f: number, id: string): Planes => ({
  bg: "#3A3E46",
  far: <g><rect x={-1200} y={-800} width={4600} height={2400} fill="#E8EEE0" /><Bloom id={`${id}-l`} x={960} y={-100} r={1300} color="#FFFFFF" o={0.5} /></g>,
  back: (
    <g>
      {[0, 1, 2, 3].map((r) => (
        <g key={r}>
          <rect x={-1000} y={120 + r * 190} width={4000} height={22} fill="#A8AEA0" />
          {Array.from({ length: 40 }, (_, i) => {
            const col = ["#C0504D", "#E0B07A", "#5B8A6A", "#2F5D8A", "#F2D16B", "#E8E2D6"][(i + r * 3) % 6];
            const h = 60 + 40 * rand(i + r * 40, 2);
            return <rect key={i} x={-980 + i * 100} y={120 + r * 190 - h} width={80} height={h} rx={8} fill={col} />;
          })}
        </g>
      ))}
      <rect x={-1200} y={900} width={4600} height={600} fill="#B8BEB0" />
    </g>
  ),
  mid: <rect x={-1200} y={780} width={4600} height={150} fill="#8A9080" />,
});

const skylineRise = (f: number, id: string, grow: number): Planes => ({
  bg: "#3A4A6A",
  far: (
    <g>
      <VGrad id={`${id}-sky`} y={-700} h={1800} top="#5B78A8" bottom="#F0D58C" />
      {Array.from({ length: 10 }, (_, i) => {
        const h = (300 + 500 * rand(i, 3)) * clamp(grow * 1.3 - i * 0.06);
        return (
          <g key={i}>
            <rect x={-600 + i * 330} y={820 - h} width={220} height={h} fill={["#6E86B0", "#8AA0C8", "#5A6E94"][i % 3]} />
            <rect x={-560 + i * 330} y={820 - h} width={30} height={h} fill="#FFFFFF" opacity={0.15} />
          </g>
        );
      })}
      {[200, 1300, 2100].map((x, i) => (
        <g key={x} transform={`translate(${x},820)`}>
          <rect x={-8} y={-760} width={16} height={760} fill="#D9A441" />
          <g transform={`rotate(${10 * Math.sin(f / 80 + i)},0,-740)`}>
            <rect x={-60} y={-760} width={420} height={16} fill="#D9A441" />
            <path d={`M300,-744 L300,${-600 + 20 * Math.sin(f / 30 + i)}`} stroke="#3A3E46" strokeWidth={3} />
          </g>
        </g>
      ))}
    </g>
  ),
  back: <g><rect x={-1200} y={800} width={4600} height={700} fill="#2E3A54" />{Array.from({ length: 30 }, (_, i) => <rect key={i} x={-1200 + i * 160} y={720 + 40 * rand(i, 4)} width={140} height={200} fill="#3A4868" />)}</g>,
});

const runway = (f: number, id: string, lights: number): Planes => ({
  bg: "#0E1220",
  far: (
    <g>
      <VGrad id={`${id}-sky`} y={-700} h={1600} top="#0B0F1C" bottom="#2B3A5A" />
      <rect x={-1200} y={560} width={4600} height={900} fill="#C9D3DE" />
      {Array.from({ length: 30 }, (_, i) => <path key={i} d={`M${-1200 + i * 160},560 l40,-${60 + 60 * rand(i, 2)} l40,${60 + 60 * rand(i, 2)} Z`} fill="#1A2030" />)}
    </g>
  ),
  back: (
    <g>
      <path d="M-1200,1000 L800,640 L1120,640 L3400,1000 Z" fill="#3A4250" />
      {Array.from({ length: 10 }, (_, i) => <rect key={i} x={950 - 10 + (i % 2 ? 1 : -1) * 0} y={660 + i * i * 4} width={20 + i * 4} height={6 + i} fill="#E8E2D6" opacity={0.8} />)}
      {Array.from({ length: 12 }, (_, i) => [-1, 1].map((s) => <circle key={`${i}${s}`} cx={960 + s * (180 + i * i * 14)} cy={650 + i * i * 3} r={4 + i * 0.6} fill="#F2D16B" opacity={0.6 + 0.4 * Math.sin(f / 6 + i)} />))}
      {lights > 0 && [-1, 1].map((s, i) => (
        <g key={s}>
          <path d={`M${960 + s * 1500},${900} L${960 + s * 300},${720} L${960 + s * 340},${760} Z`} fill="#FFF4DC" opacity={0.25 * lights} />
          <circle cx={960 + s * (1500 - 1100 * lights)} cy={900 - 160 * lights} r={20} fill="#FFF4DC" />
          <Bloom id={`${id}-hl${i}`} x={960 + s * (1500 - 1100 * lights)} y={900 - 160 * lights} r={160} color="#FFF4DC" o={0.6} />
        </g>
      ))}
    </g>
  ),
});

const Jet: React.FC<{ s?: number; door?: number }> = ({ s = 1, door = 0 }) => (
  <g transform={`scale(${s})`}>
    <ellipse cx={0} cy={20} rx={480} ry={26} fill={P.contact} opacity={0.4} />
    <path d="M-460,-60 Q-480,-150 -340,-160 L360,-160 Q500,-150 520,-90 Q500,-40 400,-30 L-420,-30 Z" fill="#E8ECF0" />
    <path d="M-420,-150 L-500,-330 L-420,-330 L-320,-160 Z" fill="#C9D3DE" />
    <path d="M-60,-60 L200,60 L260,60 L120,-60 Z" fill="#C9D3DE" />
    {Array.from({ length: 8 }, (_, i) => <circle key={i} cx={-260 + i * 70} cy={-110} r={14} fill="#2A3040" />)}
    <path d="M420,-140 Q470,-130 490,-100 L430,-100 Z" fill="#2A3040" />
    <rect x={300} y={-150} width={60} height={110} rx={10} fill={door > 0 ? "#FFE2A0" : "#D9DEE4"} />
    {door > 0 && <path d={`M300,-40 L360,-40 L${420},${60} L${360},${60} Z`} fill="#8E97A4" />}
    {[-300, 280].map((x) => <g key={x}><rect x={x - 6} y={-30} width={12} height={40} fill="#3A3E46" /><circle cx={x} cy={14} r={14} fill="#1E1E24" /></g>)}
  </g>
);

// ------------------------------------------------------------------ beats
export const CH07: Beats = {
  // the report at his desk, 2000
  s82: (lf, { dur }) => {
    const S = kremlinOffice(lf, "ko82");
    const k = drift(dur, [960, 600, 1.25], [960, 590, 1.38]);
    return (
      <Shot f={lf} k={k} id="ko82" bg={S.bg} far={S.far} back={S.back} mid={S.mid}>
        <PillCharacter d={P6} f={lf} x={960} y={1010} scale={1.35} act={{ seed: 821, expr: [[0, "neutral"], [60, "curious"], [110, "angry"]], gest: [[0, "hold"]], look: [[0, 0, 0.7]] }}
          rightProp={<g transform="translate(-40,-90)"><Sheet w={90} h={120} lines={6} seed={3} /></g>} />
        <g transform="translate(960,900)"><BigDesk w={1000} /></g>
      </Shot>
    );
  },

  // 30% below the poverty line
  "s82.about": (lf, { dur, T }) => {
    const t30 = T.find(82, "30");
    const k = drift(dur, [960, 560, 1.05], [960, 560, 1.12]);
    const sink = tween(lf, t30 - 10, t30 + 30, 0, 1, E.inOutCubic);
    return (
      <Shot f={lf} k={k} id="pv82" bg="#4A3E34" far={<g><rect x={-1200} y={-800} width={4600} height={2400} fill="#5A4A3E" /><Bloom id="pv82-l" x={960} y={300} r={1000} color="#FFE2B0" o={0.3} /></g>}>
        <g transform="translate(120,220)">{povertyChart(lf, [2, 5, 8], 1 - sink, 380)}</g>
        <g transform="translate(1600,180)" opacity={clamp((lf - t30) / 16)}>
          <rect x={-120} y={-70} width={240} height={140} rx={14} fill={P.stampRed} />
          <Word x={0} y={30} text="30%" size={84} weight={800} color="#F4F0E6" />
        </g>
      </Shot>
    );
  },

  // a tiny Kremlin dwarfed by towers and palaces
  s83: (lf, { dur }) => {
    // power drifts out of the Kremlin: the camera drifts out to the governors' halls
    const k = path([[0, 960, 600, 1.0], [70, 960, 600, 1.03, E.inOutSine], [125, 600, 620, 1.12, E.inOutCubic], [dur, 1480, 620, 1.12, E.inOutSine]]);
    return (
      <Shot f={lf} k={k} id="kr83" bg="#3A4A6A"
        far={
          <g>
            <VGrad id="kr83-s" y={-700} h={1800} top="#3E4A6C" bottom="#D9B897" />
            {[[200, 900, "#6E86B0"], [520, 700, "#8AA0C8"], [1500, 950, "#5A6E94"], [1760, 760, "#7A90B8"]].map(([x, h, c], i) => (
              <g key={i}>
                <rect x={Number(x)} y={860 - Number(h)} width={220} height={Number(h)} fill={String(c)} />
                <rect x={Number(x) + 30} y={860 - Number(h)} width={30} height={Number(h)} fill="#FFFFFF" opacity={0.18} />
              </g>
            ))}
            {[-300, 2200].map((x, i) => (
              <g key={x} transform={`translate(${x},860)`}>
                <rect x={-260} y={-420} width={520} height={420} fill="#D9C9A0" />
                <path d="M-300,-420 L0,-560 L300,-420 Z" fill="#B8A880" />
                {Array.from({ length: 6 }, (_, j) => <rect key={j} x={-230 + j * 80} y={-380} width={40} height={360} fill="#E8E0C8" />)}
                <circle cx={0} cy={-470} r={30} fill={B.gold} />
              </g>
            ))}
          </g>
        }
        back={
          <g>
            <path d="M-1200,1000 Q960,700 3400,1000 L3400,1500 L-1200,1500 Z" fill="#4A6A4A" />
            <path d="M-1200,860 L3400,860 L3400,1500 L-1200,1500 Z" fill="#000" opacity={0.25} />
            <g transform="translate(960,830) scale(0.5)">
              <rect x={-300} y={-120} width={600} height={120} fill="#A23D30" />
              {Array.from({ length: 12 }, (_, i) => <rect key={i} x={-300 + i * 50} y={-150} width={30} height={30} fill="#A23D30" />)}
              <rect x={-60} y={-420} width={120} height={300} fill="#A23D30" />
              <path d="M-70,-420 L0,-560 L70,-420 Z" fill="#3F6B54" />
              <path d="M0,-600 l9,22 l24,0 l-19,14 l7,23 l-21,-14 l-21,14 l7,-23 l-19,-14 l24,0 Z" fill="#C0392B" />
            </g>
          </g>
        }
      />
    );
  },

  // the oligarchs lounge at a gold table
  "s83.billionaire": (lf, { dur }) => {
    const S = banquet(lf, "bq83");
    const k = drift(dur, [960, 600, 1.2], [960, 590, 1.3]);
    const ol = [OLIG1, OLIG2, OLIG3];
    return (
      <Shot f={lf} k={k} id="bq83" bg={S.bg} far={S.far} back={S.back} mid={S.mid} near={S.near}>
        {ol.map((d, i) => (
          <PillCharacter key={i} d={d} f={lf} x={560 + i * 400} y={900} scale={1.2} act={{ seed: 831 + i, expr: [[0, "proud"], [60 + i * 20, "scheming"]], gest: [[0, i === 1 ? "hips" : "fold"]], look: [[0, (i - 1) * -0.5, 0]], turn: [[0, (i - 1) * -0.3]] }} />
        ))}
        <g transform="translate(960,820)">
          <BanquetTable f={lf} w={1400} />
          {[-420, 380].map((x, i) => (
            <g key={x} transform={`translate(${x},-40) scale(${0.9 + i * 0.2})`}>
              <path d="M-120,0 L120,0 L90,30 L-90,30 Z" fill="#F4F6F8" />
              <rect x={-60} y={-40} width={100} height={40} rx={8} fill="#E8ECF0" />
              <rect x={-4} y={-120} width={8} height={80} fill="#C9A227" />
              <path d="M4,-110 L60,-50 L4,-50 Z" fill="#F4F0E6" />
            </g>
          ))}
        </g>
      </Shot>
    );
  },

  // he sets out to reverse the balance: narrow eyes, a fist on the desk
  s84: (lf, { dur }) => {
    const S = kremlinOffice(lf, "ko84");
    const k = drift(dur, [960, 470, 1.9], [960, 470, 2.05]);
    return (
      <Shot f={lf} k={k} id="ko84" bg={S.bg} far={S.far} back={S.back} mid={S.mid}>
        <PillCharacter d={P6} f={lf} x={960} y={1010} scale={1.35} act={{ seed: 841, expr: [[0, "neutral"], [40, "angry"]], gest: [[0, "clasp"], [60, "fist"]], look: [[0, 0, 0], [40, 0.3, 0]] }} />
        <g transform="translate(960,900)"><BigDesk w={1000} /></g>
      </Shot>
    );
  },

  // global markets: pump jacks and a tailwind
  "s84.and": (lf, { dur }) => {
    const S = oilfield(lf, "of84", { tailwind: 1 });
    const k = drift(dur, [700, 560, 1.0], [1200, 560, 1.05]);
    return (
      <Shot f={lf} k={k} id="of84" bg={S.bg} far={S.far} back={S.back} mid={S.mid} air={<Motes2 f={lf} n={20} color="#FFE7A0" o={0.3} />}>
        {[0, 1, 2].map((i) => {
          const x = ((lf * 5 + i * 900) % 3000) - 600;
          return (
            <g key={i} transform={`translate(${x},960) scale(0.8)`}>
              <ellipse cx={0} cy={6} rx={300} ry={18} fill={P.contact} opacity={0.4} />
              <rect x={-280} y={-200} width={420} height={160} rx={70} fill="#C9CED6" />
              <rect x={150} y={-220} width={150} height={180} rx={20} fill="#9E2A2B" />
              <rect x={190} y={-200} width={80} height={60} rx={8} fill="#2A3040" />
              {[-200, -40, 220].map((wx) => <circle key={wx} cx={wx} cy={-30} r={36} fill="#1E1E24" />)}
            </g>
          );
        })}
      </Shot>
    );
  },

  // $12 a barrel in 1998
  s85: (lf, { dur }) => {
    const S = deskTop(lf, "dt85", { wood: "#4A3E34", leather: "#3A2E24" });
    const k = path([[0, 960, 540, 1.0], [80, 960, 545, 1.03, E.inOutSine], [135, 900, 560, 1.22, E.inOutCubic], [dur, 900, 565, 1.26, E.inOutSine]]);
    const sw = 6 * Math.sin(lf / 30);
    return (
      <Shot f={lf} k={k} id="dt85" bg={S.bg} far={S.far} back={S.back}>
        <g transform="translate(860,520)"><OilBarrel /></g>
        <g transform={`translate(1140,360) rotate(${sw})`}>
          <path d="M0,0 L-20,-40" stroke="#8A7A62" strokeWidth={4} />
          <path d="M0,0 L80,0 L130,60 L130,260 L-50,260 L-50,60 Z" fill="#F2E3C6" />
          <circle cx={40} cy={30} r={12} fill="#5A4A3E" />
          <Word x={40} y={150} text="$12" size={72} weight={800} color={P.stampRed} />
          <Word x={40} y={220} text="1998" size={40} color="#3A2A14" />
        </g>
      </Shot>
    );
  },

  // the gauge swings past $100
  s86: (lf, { dur }) => {
    const S = oilfield(lf, "of86", { dusk: 1 });
    const k = drift(dur, [960, 560, 1.05], [960, 560, 1.15]);
    const a = -120 + 230 * tween(lf, 20, dur - 60, 0, 1, E.inOutCubic) + 3 * Math.sin(lf / 3);
    return (
      <Shot f={lf} k={k} id="of86" bg={S.bg} far={S.far} back={S.back} mid={S.mid}>
        <g transform="translate(1260,520)">
          <circle r={300} fill="#3A3E46" />
          <circle r={270} fill="#F4F0E6" />
          {Array.from({ length: 11 }, (_, i) => {
            const an = ((-120 + i * 24) * Math.PI) / 180;
            return <rect key={i} x={-4} y={-260} width={8} height={i % 5 === 0 ? 50 : 26} fill="#3A3E46" transform={`rotate(${-120 + i * 24})`} />;
          })}
          <path d="M0,0 A230,230 0 0 1 199,-115" stroke={P.stampRed} strokeWidth={26} fill="none" opacity={0.5} transform="rotate(30)" />
          <Word x={-170} y={120} text="$12" size={40} color="#3A3E46" />
          <Word x={170} y={120} text="$100+" size={48} weight={800} color={P.stampRed} />
          <g transform={`rotate(${a})`}><path d="M-10,0 L0,-230 L10,0 Z" fill="#1E1E24" /></g>
          <circle r={22} fill="#1E1E24" />
        </g>
        <PillCharacter d={P7} f={lf} x={560} y={1000} scale={1.25} act={{ seed: 861, expr: [[0, "neutral"], [dur - 70, "proud"]], gest: [[0, "fold"]], look: [[0, 0.9, -0.3]], turn: [[0, 0.3]] }} />
      </Shot>
    );
  },

  // coins pour into the state chest
  s87: (lf, { dur }) => {
    const k = drift(dur, [960, 560, 1.05], [960, 560, 1.12]);
    const fill = tween(lf, 20, dur, 0, 1, E.outCubic);
    return (
      <Shot f={lf} k={k} id="ch87" bg="#2A1E16" far={<g><rect x={-1200} y={-800} width={4600} height={2400} fill="#3A2A1E" /><Bloom id="ch87-l" x={900} y={500} r={900} color="#FFD27A" o={0.35} /></g>}>
        <rect x={-200} y={180} width={1100} height={90} rx={40} fill="#3A3E46" />
        <rect x={860} y={160} width={90} height={130} rx={20} fill="#2A2E36" />
        {Array.from({ length: 18 }, (_, i) => {
          const t = ((lf * 2 + i * 13) % 60) / 60;
          return <ellipse key={i} cx={910 + 20 * Math.sin(i * 3)} cy={290 + t * 420} rx={26} ry={10 + 8 * Math.abs(Math.sin(lf / 4 + i))} fill={B.gold} />;
        })}
        <g transform="translate(910,900)">
          <rect x={-320} y={-200} width={640} height={300} rx={20} fill="#5A3A24" />
          <ellipse cx={0} cy={-200} rx={300} ry={40} fill="#2A1A10" />
          <ellipse cx={0} cy={-200 - fill * 30} rx={280 * (0.5 + fill * 0.5)} ry={30} fill={B.gold} />
          {[-260, 260].map((x) => <rect key={x} x={x - 20} y={-200} width={40} height={300} fill={B.gold} />)}
          <rect x={-60} y={-80} width={120} height={80} rx={10} fill={B.gold} />
          <Bloom id="ch87-g" x={0} y={-220} r={300} color="#FFD27A" o={0.4 * fill} />
        </g>
        <g transform="translate(1400,300) rotate(3)">
          <Sheet w={380} h={520} lines={0} />
          {Array.from({ length: 12 }, (_, i) => <rect key={i} x={40} y={40 + i * 38} width={300 * clamp(fill * 12 - i)} height={10} fill="#5A6070" />)}
        </g>
      </Shot>
    );
  },

  // the debt paper torn in two
  "s87.paid": (lf, { dur }) => {
    const S = deskTop(lf, "dt87", { wood: "#5A3A24", leather: "#2E4A3E" });
    const k = drift(dur, [960, 540, 1.15], [960, 540, 1.2]);
    const t = tween(lf, 16, 50, 0, 1, E.outCubic);
    const half = (side: 1 | -1) => (
      <g transform={`translate(${side * t * 160},${t * 30}) rotate(${side * t * 14},960,900)`}>
        <clipPath id={`db87-${side}`}><path d={side < 0 ? "M600,200 L950,200 L930,350 L970,500 L940,650 L960,880 L600,880 Z" : "M950,200 L1320,200 L1320,880 L960,880 L940,650 L970,500 L930,350 Z"} /></clipPath>
        <g clipPath={`url(#db87-${side})`}>
          <rect x={600} y={200} width={720} height={680} fill="#F2EAD6" />
          <rect x={640} y={240} width={640} height={90} fill={P.stampRed} opacity={0.85} />
          <Word x={960} y={305} text="debt" size={64} weight={800} color="#F4F0E6" />
          {Array.from({ length: 9 }, (_, i) => <rect key={i} x={660} y={380 + i * 50} width={600} height={10} fill="#B8B0A0" />)}
        </g>
      </g>
    );
    return (
      <Shot f={lf} k={k} id="dt87" bg={S.bg} far={S.far} back={S.back}>
        {half(-1)}{half(1)}
        <InsertHand x={560 - t * 160} y={560} rot={90} sleeve={P7.cloth} cuff={P7.shirt} shape="pinch" s={1.2} flip />
        <InsertHand x={1360 + t * 160} y={560} rot={-90} sleeve={P7.cloth} cuff={P7.shirt} shape="pinch" s={1.2} />
      </Shot>
    );
  },

  // Moscow rising, a contrail chart: 7%
  s88: (lf, { dur }) => {
    const g = tween(lf, 0, dur, 0.2, 1, E.inOutSine);
    const S = skylineRise(lf, "sk88", g);
    const k = drift(dur, [960, 600, 1.08], [960, 560, 1.0]);
    const prog = tween(lf, 10, dur - 20, 0, 1, E.inOutSine);
    const pts = Array.from({ length: 30 }, (_, i) => [200 + i * 54, 760 - Math.pow(i / 29, 1.3) * 520 + 10 * Math.sin(i)]);
    const n = Math.max(2, Math.round(prog * 30));
    return (
      <Shot f={lf} k={k} id="sk88" bg={S.bg} far={S.far} back={S.back}
        air={
          <g>
            <path d={`M${pts.slice(0, n).map((p) => p.join(",")).join(" L")}`} stroke="#FFFFFF" strokeWidth={14} strokeLinecap="round" fill="none" opacity={0.85} />
            <circle cx={pts[n - 1][0]} cy={pts[n - 1][1]} r={14} fill="#FFFFFF" />
            <g opacity={clamp((prog - 0.8) / 0.2)} transform={`translate(${pts[29][0] - 40},${pts[29][1] - 70})`}>
              <rect x={-90} y={-60} width={180} height={100} rx={16} fill="#F7F1E3" />
              <Word x={0} y={10} text="7%" size={64} weight={800} color={B.green} />
            </g>
          </g>
        }
      />
    );
  },

  // mirror of the empty shop: full shelves, a family
  "s88.grew": (lf, { dur }) => {
    const S = shopFull(lf, "sh88");
    const k = drift(dur, [760, 560, 1.1], [1160, 560, 1.1]);
    return (
      <Shot f={lf} k={k} id="sh88" bg={S.bg} far={S.far} back={S.back} mid={S.mid}>
        {[0, 1, 2].map((i) => (
          <PillCharacter key={i} d={VOTER(50 + i)} f={lf} x={760 + i * 230} y={1020 - (i === 2 ? 10 : 0)} scale={i === 2 ? 0.8 : 1.2} act={{ seed: 881 + i, expr: [[0, "happy"], [60 + i * 10, "joy"]], gest: [[0, i === 0 ? "carry" : "rest"]], look: [[0, i === 0 ? 0.6 : -0.6, 0]] }} />
        ))}
        <g transform="translate(560,1010)">
          <rect x={-80} y={-140} width={160} height={120} rx={10} fill="#8E97A4" opacity={0.8} />
          {[0, 1, 2].map((j) => <rect key={j} x={-60 + j * 40} y={-180 - j * 10} width={34} height={60} rx={6} fill={["#C0504D", "#F2D16B", "#5B8A6A"][j]} />)}
          {[-50, 50].map((x) => <circle key={x} cx={x} cy={-10} r={14} fill="#3A3E46" />)}
        </g>
      </Shot>
    );
  },

  // mirror of the poverty chart: 30% to 14%
  s89: (lf, { dur, T }) => {
    const t14 = T.find(89, "14");
    const k = drift(dur, [960, 560, 1.05], [960, 560, 1.12]);
    const up = tween(lf, 40, t14, 0, 1, E.inOutCubic);
    const v = Math.round(30 - 16 * up);
    return (
      <Shot f={lf} k={k} id="pv89" bg="#4A3E34" far={<g><rect x={-1200} y={-800} width={4600} height={2400} fill="#5A4A3E" /><Bloom id="pv89-l" x={960} y={300} r={1000} color="#FFE2B0" o={0.35} /></g>}>
        <g transform="translate(120,220)">{povertyChart(lf, up > 0.6 ? [5] : [2, 5, 8], 0, 380)}</g>
        <g transform="translate(1600,180)">
          <rect x={-120} y={-70} width={240} height={140} rx={14} fill={up > 0.95 ? B.green : P.stampRed} />
          <Word x={0} y={30} text={`${v}%`} size={84} weight={800} color="#F4F0E6" />
        </g>
        <g transform="translate(1600,330)" opacity={clamp((lf - t14) / 16)}><Word x={0} y={0} text="2008" size={48} color="#F4F0E6" /></g>
      </Shot>
    );
  },

  // the informal bargain: he takes the head of the table
  s90: (lf, { dur }) => {
    const S = banquet(lf, "bq90");
    const k = drift(dur, [960, 600, 1.08], [1060, 590, 1.18]);
    const ol = [OLIG1, OLIG2, KHODORKOVSKY, OLIG3];
    return (
      <Shot f={lf} k={k} id="bq90" bg={S.bg} far={S.far} back={S.back} mid={S.mid} near={S.near}>
        {ol.map((d, i) => (
          <PillCharacter key={i} d={d} f={lf} x={380 + i * 300} y={900} scale={1.05} facing={1} act={{ seed: 901 + i, expr: [[0, i === 2 ? "neutral" : "happy"], [80 + i * 10, i === 2 ? "curious" : "nervous"]], gest: [[0, i === 2 ? "fold" : "clasp"]], look: [[0, 0.9, 0]], turn: [[0, 0.4]] }} />
        ))}
        <PillCharacter d={P6} f={lf} x={1660} y={900} scale={1.15} facing={-1} act={{ seed: 905, expr: [[0, "neutral"]], gest: [[0, "rest"], [60, "explain"]], look: [[0, -0.8, 0]], turn: [[0, 0.3]], talk: [[70, 180]] }} />
        <g transform="translate(1000,820)"><BanquetTable f={lf} w={1600} /></g>
      </Shot>
    );
  },

  // keep your fortunes: coin stacks pushed back
  s91: (lf, { dur }) => {
    const k = drift(dur, [960, 540, 1.0], [960, 540, 1.04]);
    const push = tween(lf, 4, 40, 0, 1, E.outCubic);
    return (
      <Shot f={lf} k={k} id="cn91" bg="#1A120C" far={<g><rect x={-1200} y={-800} width={4600} height={2400} fill="#EDE3CC" />{Array.from({ length: 20 }, (_, i) => <rect key={i} x={-1200} y={-800 + i * 140} width={4600} height={4} fill="#DCCFB4" />)}</g>}>
        {[0, 1, 2, 3].map((i) => {
          const x = 380 + i * 400;
          const y = 520 - push * 220;
          return (
            <g key={i} transform={`translate(${x},${y})`}>
              {Array.from({ length: 5 }, (_, j) => <g key={j}><ellipse cx={0} cy={-j * 22} rx={80} ry={26} fill={shade(B.gold, -0.15)} /><ellipse cx={0} cy={-j * 22 - 6} rx={80} ry={26} fill={B.gold} /></g>)}
              <InsertHand x={0} y={120 + (1 - push) * 40} rot={0} sleeve={P6.cloth} cuff={P6.shirt} shape="flat" s={0.9} />
            </g>
          );
        })}
      </Shot>
    );
  },

  // stay out of politics: one finger up, mouths zip
  "s91.but": (lf, { dur }) => {
    const S = banquet(lf, "bq91");
    const k = drift(dur, [960, 580, 1.2], [960, 580, 1.28]);
    const tz = 40;
    const ol = [OLIG1, OLIG2, OLIG3];
    return (
      <Shot f={lf} k={k} id="bq91" bg={S.bg} far={S.far} back={S.back} mid={S.mid} near={S.near}>
        {ol.map((d, i) => {
          const x = 420 + i * 330, y = 900, sc = 1.1;
          const hd = pillHead(d, x, y, sc);
          const z = clamp((lf - tz - i * 8) / 12);
          return (
            <g key={i}>
              <PillCharacter d={d} f={lf} x={x} y={y} scale={sc} act={{ seed: 911 + i, expr: [[0, "happy"], [tz + i * 8, "nervous"]], gest: [[0, "clasp"]], look: [[0, 0.8, 0]], turn: [[0, 0.3]], talk: [[0, tz - 6 + i * 8]] }} />
              {z > 0 && (
                <g transform={`translate(${hd.wx + hd.r * 0.12},${hd.wy + hd.r * 0.42})`}>
                  <rect x={-hd.r * 0.32 * z} y={-6} width={hd.r * 0.64 * z} height={12} rx={6} fill="#8E97A4" />
                  {Array.from({ length: 6 }, (_, j) => <rect key={j} x={-hd.r * 0.28 * z + j * hd.r * 0.1 * z} y={-9} width={4} height={18} fill="#5A6070" />)}
                  <rect x={hd.r * 0.3 * z} y={-10} width={12} height={22} rx={3} fill="#B8BEC8" />
                </g>
              )}
            </g>
          );
        })}
        <PillCharacter d={P6} f={lf} x={1560} y={900} scale={1.2} facing={-1} act={{ seed: 914, expr: [[0, "neutral"], [tz - 10, "angry"]], gest: [[0, "rest"], [tz - 12, "raise"]], look: [[0, -0.8, 0]], turn: [[0, 0.3]] }} />
        <g transform="translate(960,820)"><BanquetTable f={lf} w={1600} /></g>
      </Shot>
    );
  },

  // one man tested that boundary
  s92: (lf, { dur }) => {
    const S = banquet(lf, "bq92");
    const k = shaken(drift(dur, [900, 580, 1.15], [900, 560, 1.25]), lf, 14, 5, 10);
    const up = tween(lf, 10, 40, 0, 1, E.outBack);
    return (
      <Shot f={lf} k={k} id="bq92" bg={S.bg} far={S.far} back={S.back} mid={S.mid} near={S.near}>
        <PillCharacter d={OLIG1} f={lf} x={420} y={900} scale={1.05} act={{ seed: 921, expr: [[0, "shocked"]], gest: [[0, "clasp"]], look: [[0, 0.8, -0.2]], turn: [[0, 0.4]] }} />
        <PillCharacter d={KHODORKOVSKY} f={lf} x={900} y={900 - up * 70} scale={1.15} act={{ seed: 922, expr: [[0, "neutral"], [20, "proud"]], gest: [[0, "rest"], [24, "fold"]], look: [[0, 0.8, 0]], turn: [[0, 0.3]] }} />
        <PillCharacter d={OLIG3} f={lf} x={1380} y={900} scale={1.05} facing={-1} act={{ seed: 923, expr: [[0, "shocked"]], gest: [[0, "clasp"]], look: [[0, -0.8, -0.2]] }} />
        <g transform="translate(960,820)"><BanquetTable f={lf} w={1600} /></g>
      </Shot>
    );
  },

  // Mikhail Khodorkovsky, head of Yukos
  s93: (lf, { dur, T }) => {
    const S = oilfield(lf, "of93", { dusk: 1 });
    const k = drift(dur, [900, 540, 1.14], [900, 530, 1.24]);
    const tM = T.find(93, "Mikhail");
    const hd = pillHead(KHODORKOVSKY, 760, 1000, 1.4);
    return (
      <Shot f={lf} k={k} id="of93" bg={S.bg} far={S.far} back={S.back} mid={S.mid}>
        <g transform="translate(1260,960)">
          <path d="M-120,0 L-40,-760 L40,-760 L120,0 Z" fill="none" stroke="#3A3E46" strokeWidth={16} />
          {Array.from({ length: 7 }, (_, i) => <path key={i} d={`M${-110 + i * 11},${-i * 105} L${110 - i * 11},${-(i + 1) * 105} M${110 - i * 11},${-i * 105} L${-110 + i * 11},${-(i + 1) * 105}`} stroke="#3A3E46" strokeWidth={8} />)}
          <rect x={-150} y={-860} width={300} height={90} rx={10} fill="#F7F1E3" />
          <Word x={0} y={-798} text="yukos" size={56} weight={800} color="#9E2A2B" />
        </g>
        <PillCharacter d={KHODORKOVSKY} f={lf} x={760} y={1000} scale={1.4} act={{ seed: 931, expr: [[0, "proud"]], gest: [[0, "fold"]], look: [[0, 0.2, 0]], turn: [[0, 0.2]] }} />
        <Callout f={lf} at={tM} text="mikhail khodorkovsky" x={hd.wx} y={hd.wy} r={hd.r} side={1} z={zAt(k, tM)} tone="dark" size={50} />
      </Shot>
    );
  },

  // Russia's richest man: the tallest tower
  "s93.richest": (lf, { dur }) => {
    const S = oilfield(lf, "of93b", { dusk: 1 });
    const k = drift(dur, [960, 500, 1.0], [960, 460, 1.06]);
    const towers = [[300, 380], [600, 460], [960, 700], [1300, 420], [1620, 500]];
    return (
      <Shot f={lf} k={k} id="of93b" bg={S.bg} far={S.far} back={S.back} mid={S.mid}>
        {towers.map(([x, h], i) => (
          <g key={i} transform={`translate(${x},940)`}>
            <path d={`M-${h / 8},0 L-14,-${h} L14,-${h} L${h / 8},0 Z`} fill="none" stroke="#2A2420" strokeWidth={10} />
            {Array.from({ length: 5 }, (_, j) => <path key={j} d={`M${-h / 8 + j * h / 50},${-j * h / 5} L${h / 8 - j * h / 50},${-(j + 1) * h / 5}`} stroke="#2A2420" strokeWidth={6} />)}
            {i === 2 && <><rect x={-110} y={-h - 90} width={220} height={70} rx={10} fill="#F7F1E3" /><Word x={0} y={-h - 40} text="yukos" size={44} weight={800} color="#9E2A2B" /><Bloom id="of93b-c" x={0} y={-h - 60} r={300} color="#FFE7A0" o={0.6} /></>}
          </g>
        ))}
      </Shot>
    );
  },

  // funding opposition, pointing at a corruption chart
  "s93.began": (lf, { dur }) => {
    const S = stage(lf, "st93", { top: "#2A2430", bottom: "#5A4A3E", floor: "#2A2026", cards: ["#3A3040", "#2E2834"], spot: [900, 400], skyline: "city" });
    const k = drift(dur, [960, 600, 1.12], [960, 590, 1.2]);
    const give = (i: number) => clamp((lf - 30 - i * 40) / 20);
    return (
      <Shot f={lf} k={k} id="st93" bg={S.bg} far={S.far} back={S.back} mid={S.mid}>
        <g transform="translate(1500,260)">
          <rect x={-200} y={-140} width={400} height={300} rx={10} fill="#F7F1E3" />
          {[0, 1, 2, 3].map((i) => <rect key={i} x={-150 + i * 80} y={120 - (60 + i * 50)} width={50} height={60 + i * 50} fill={i === 3 ? "#9E2A2B" : "#8A8478"} />)}
          <path d="M-160,80 L-80,40 L0,0 L80,-60 L160,-110" stroke="#9E2A2B" strokeWidth={6} fill="none" />
        </g>
        <PillCharacter d={KHODORKOVSKY} f={lf} x={760} y={1000} scale={1.2} act={{ seed: 941, expr: [[0, "earnest"]], gest: [[0, "present"], [100, "point"], [160, "present"]], look: [[0, 0.8, 0], [100, 0.9, -0.5]], talk: [[10, dur - 20]] }}
          rightProp={<g transform="translate(-40,-30)"><rect width={80} height={50} rx={4} fill="#E8E2D6" /><path d="M0,0 L40,26 L80,0" stroke="#B8B0A0" strokeWidth={3} fill="none" /></g>} />
        {[0, 1].map((i) => (
          <g key={i}>
            <PillCharacter d={VOTER(60 + i)} f={lf} x={1080 + i * 240} y={1010} scale={1.05} facing={-1} act={{ seed: 945 + i, expr: [[0, "curious"], [40 + i * 40, "happy"]], gest: [[0, "hold"]], look: [[0, -0.8, 0]] }}
              rightProp={<g transform="translate(-20,-20) rotate(-30)"><path d="M0,0 L70,-30 L70,40 Z" fill="#E0463A" /><rect x={-10} y={-6} width={20} height={20} fill="#3A3E46" /></g>} />
            {give(i) > 0 && <rect x={1000 + i * 240} y={780} width={60} height={40} rx={4} fill="#E8E2D6" opacity={give(i)} />}
          </g>
        ))}
      </Shot>
    );
  },

  // October 2003: a night runway, headlights converge
  s94: (lf, { dur }) => {
    const S = runway(lf, "rw94", tween(lf, 10, dur, 0, 1, E.inOutSine));
    const k = drift(dur, [960, 600, 1.0], [960, 640, 1.1]);
    return (
      <Shot f={lf} k={k} id="rw94" bg={S.bg} far={S.far} back={S.back} air={<SnowFall f={lf} n={80} seed={11} o={0.7} />}>
        <g transform="translate(960,780) scale(0.55)"><Jet /></g>
        <g transform="translate(1660,200)">
          <rect x={-170} y={-130} width={340} height={260} rx={10} fill="#1A2030" />
          <g transform="translate(-150,-110)"><YearCard year="2003" sub="october" w={300} h={220} color={CH.setback.red} /></g>
        </g>
      </Shot>
    );
  },

  // masked agents at the jet steps; he raises his hands (no force shown)
  "s94.arrested": (lf, { dur }) => {
    const S = runway(lf, "rw94b", 1);
    const k = drift(dur, [960, 620, 1.3], [960, 620, 1.4]);
    return (
      <Shot f={lf} k={k} id="rw94b" bg={S.bg} far={S.far} back={S.back} air={<SnowFall f={lf} n={80} seed={12} o={0.7} />}>
        <g transform="translate(700,760) scale(1.1)"><Jet door={1} /></g>
        <PillCharacter d={KHODORKOVSKY} f={lf} x={1150} y={1010} scale={1.15} act={{ seed: 951, expr: [[0, "neutral"], [60, "tired"]], gest: [[0, "rest"], [30, "sides"], [40, "raise"]], look: [[0, 0.3, 0]] }} />
        {[0, 1, 2].map((i) => (
          <PillCharacter key={i} d={SOLDIER} f={lf} x={1400 + i * 170} y={1020 + (i % 2) * 20} scale={1.15} facing={-1} act={{ seed: 955 + i, expr: [[0, "neutral"]], gest: [[0, "behind"]], look: [[0, -0.8, 0]] }} />
        ))}
      </Shot>
    );
  },

  // the courtroom glass cage
  s95: (lf, { dur }) => {
    const S = hall(lf, "hl95", { port: false });
    const k = drift(dur, [960, 560, 1.4], [960, 560, 1.48]);
    return (
      <Shot f={lf} k={k} id="hl95" bg={S.bg} far={S.far} back={S.back} mid={S.mid}>
        <PillCharacter d={KHODORKOVSKY} f={lf} x={960} y={1000} scale={1.4} act={{ seed: 961, expr: [[0, "neutral"]], gest: [[0, "fold"]], look: [[0, 0, 0], [60, -0.4, 0], [80, 0, 0]] }} />
        <rect x={560} y={360} width={800} height={700} fill="#C9E0FF" opacity={0.2} />
        <rect x={560} y={360} width={800} height={700} fill="none" stroke="#E8F4FF" strokeWidth={10} opacity={0.8} />
        {[760, 960, 1160].map((x) => <rect key={x} x={x - 4} y={360} width={8} height={700} fill="#E8F4FF" opacity={0.6} />)}
        <path d="M600,400 L720,400 L600,640 Z" fill="#FFFFFF" opacity={0.2} />
      </Shot>
    );
  },

  // a decade in a cell; the door opens in 2013
  "s95.spent": (lf, { dur }) => {
    const k = drift(dur, [960, 560, 1.1], [960, 560, 1.2]);
    const ticks = Math.floor(tween(lf, 0, dur - 50, 0, 40, (t) => t));
    const day = Math.floor(lf / 18) % 2;
    const open = clamp((lf - (dur - 50)) / 30);
    return (
      <Shot f={lf} k={k} id="cl95" bg="#1E1E24"
        far={<rect x={-1200} y={-800} width={4600} height={2400} fill="#3A3E46" />}
        back={
          <g>
            <Wall id="cl95-w" y0={-400} floor={920} color="#6E7268" kind="brick" />
            <rect x={300} y={160} width={260} height={160} fill={day ? "#C9D3DE" : "#141820"} />
            {[360, 430, 500].map((x) => <rect key={x} x={x} y={160} width={10} height={160} fill="#3A3E46" />)}
            {Array.from({ length: ticks }, (_, i) => <rect key={i} x={1240 + (i % 5) * 18 + Math.floor(i / 5) % 4 * 110} y={260 + Math.floor(i / 20) * 120} width={6} height={70} fill="#2A2A30" transform={i % 5 === 4 ? `rotate(-60,${1240 + Math.floor(i / 5) % 4 * 110 + 40},${300 + Math.floor(i / 20) * 120})` : undefined} />)}
            <g transform="translate(860,920)">
              <rect x={-170} y={-560} width={340} height={560} fill="#1E1E24" />
              <rect x={-170} y={-560} width={340} height={560} fill="#FFF4DC" opacity={0.6 * open} />
              <g transform={`translate(-170,0) scale(${1 - open * 0.85},1)`}><rect y={-560} width={340} height={560} fill="#5A5E66" /><rect x={120} y={-460} width={100} height={60} fill="#3A3E46" /></g>
            </g>
            {open > 0 && <g transform="translate(1500,600)" opacity={open}><rect x={-120} y={-60} width={240} height={120} rx={12} fill={P.paper} /><Word x={0} y={26} text="2013" size={72} weight={800} color={P.ink} /></g>}
          </g>
        }
        mid={<Floor id="cl95-f" y={920} color="#4A4E56" kind="concrete" />}>
        <PillCharacter d={KHODORKOVSKY_PRISON} f={lf} x={560} y={1010} scale={1.2} act={{ seed: 965, expr: [[0, "tired"], [dur - 40, "earnest"]], gest: [[0, "fold"], [dur - 40, "rest"]], look: [[0, 0.5, 0], [dur - 40, 0.9, 0]], turn: [[0, 0.3]] }} />
      </Shot>
    );
  },

  // the Yukos tower dismantled
  s96: (lf, { dur }) => {
    const S = oilfield(lf, "of96", { dusk: 1 });
    const k = drift(dur, [960, 520, 1.0], [960, 520, 1.06]);
    const d = tween(lf, 10, dur, 0, 1, E.inOutSine);
    return (
      <Shot f={lf} k={k} id="of96" bg={S.bg} far={S.far} back={S.back} mid={S.mid}>
        <g transform="translate(960,940)">
          <clipPath id="of96-c"><rect x={-200} y={-900 + d * 700} width={400} height={2000} /></clipPath>
          <g clipPath="url(#of96-c)">
            <path d="M-110,0 L-14,-900 L14,-900 L110,0 Z" fill="none" stroke="#2A2420" strokeWidth={10} />
            {Array.from({ length: 6 }, (_, j) => <path key={j} d={`M${-110 + j * 16},${-j * 150} L${110 - j * 16},${-(j + 1) * 150}`} stroke="#2A2420" strokeWidth={6} />)}
          </g>
          <g transform={`translate(${d * 500},${-900 + d * 1400}) rotate(${d * 60})`} opacity={1 - clamp((d - 0.6) / 0.4)}>
            <rect x={-110} y={-80} width={220} height={70} rx={10} fill="#F7F1E3" />
            <Word x={0} y={-30} text="yukos" size={44} weight={800} color="#9E2A2B" />
          </g>
        </g>
        {[-1, 1].map((s) => (
          <g key={s} transform={`translate(${960 + s * 460},940)`}>
            <rect x={-10} y={-900} width={20} height={900} fill="#D9A441" />
            <g transform={`rotate(${s * (20 + 10 * Math.sin(lf / 40))},0,-880)`}><rect x={s < 0 ? 0 : -400} y={-890} width={400} height={16} fill="#D9A441" /><path d={`M${s * 360},-874 L${s * 360},-600`} stroke="#3A3E46" strokeWidth={3} /></g>
          </g>
        ))}
      </Shot>
    );
  },

  // the assets move into Rosneft
  "s96.moved": (lf, { dur }) => {
    const center: LL = [70, 60];
    const S = mapTable(lf, "mt96", { center, scale: 900 });
    const k = drift(dur, [960, 540, 1.0], [960, 540, 1.06]);
    const tok = (i: number) => tween(lf, 10 + i * 10, 80 + i * 10, 0, 1, E.inOutCubic);
    const starts = [[400, 300], [560, 640], [760, 360], [380, 760], [700, 820]];
    return (
      <Shot f={lf} k={k} id="mt96" bg={S.bg} far={S.far} back={S.back} mid={S.mid}>
        <FlagDefs />
        <g transform="translate(1400,760)">
          <rect x={-170} y={-420} width={340} height={420} rx={10} fill="#3A3E46" />
          <rect x={-150} y={-400} width={300} height={90} rx={8} fill="#F7F1E3" />
          <Word x={0} y={-338} text="rosneft" size={52} weight={800} color="#2A2E36" />
          <rect x={-4} y={-560} width={8} height={140} fill={P.brass} />
          <g transform="translate(4,-560)"><FlagCloth id="ru" w={120} h={80} wave={0.4} phase={lf / 12} /></g>
        </g>
        {starts.map(([x, y], i) => {
          const t = tok(i);
          const px = x + (1400 - x) * t, py = y + (620 - y) * t;
          return (
            <g key={i} transform={`translate(${px},${py}) scale(${1 - t * 0.5})`} opacity={1 - clamp((t - 0.9) / 0.1)}>
              <path d="M-30,40 L-6,-60 L6,-60 L30,40 Z" fill="none" stroke="#2A2420" strokeWidth={8} />
              <rect x={-36} y={36} width={72} height={14} fill="#2A2420" />
            </g>
          );
        })}
        <InsertHand x={760 + 300 * tok(2)} y={460 + 120 * tok(2)} rot={-150} sleeve={P7.cloth} cuff={P7.shirt} shape="flat" s={0.9} />
      </Shot>
    );
  },

  // the message: the rest freeze, staring at the empty chair
  s97: (lf, { dur }) => {
    const S = banquet(lf, "bq97");
    const k = drift(dur, [960, 580, 1.15], [960, 580, 1.25]);
    return (
      <Shot f={lf} k={k} id="bq97" bg={S.bg} far={S.far} back={S.back} mid={S.mid} near={S.near}>
        <PillCharacter d={OLIG1} f={lf} x={480} y={900} scale={1.05} act={{ seed: 971, expr: [[0, "shocked"]], gest: [[0, "clasp"]], look: [[0, 0.8, 0]], turn: [[0, 0.4]] }} />
        <g transform="translate(900,900)">
          <rect x={-80} y={-340} width={160} height={240} rx={26} fill="#5A2A22" />
          <rect x={-90} y={-120} width={180} height={40} rx={12} fill="#6A3428" />
        </g>
        <PillCharacter d={OLIG2} f={lf} x={1300} y={900} scale={1.05} facing={-1} act={{ seed: 972, expr: [[0, "nervous"]], gest: [[0, "clasp"]], look: [[0, -0.8, 0]] }} />
        <PillCharacter d={OLIG3} f={lf} x={1600} y={900} scale={1.05} facing={-1} act={{ seed: 973, expr: [[0, "shocked"]], gest: [[0, "fold"]], look: [[0, -0.9, 0]] }} />
        <g transform="translate(1000,820)"><BanquetTable f={lf} w={1600} /></g>
      </Shot>
    );
  },

  // the gilded birdcage of coins, held by a hand with a red cuff
  s98: (lf, { dur }) => {
    const k = drift(dur, [960, 560, 1.0], [960, 560, 1.08]);
    const sw = 4 * Math.sin(lf / 30);
    return (
      <Shot f={lf} k={k} id="bc98" bg="#1A120C" far={<g><rect x={-1200} y={-800} width={4600} height={2400} fill="#2A1A10" /><Bloom id="bc98-l" x={960} y={500} r={800} color="#FFD27A" o={0.4} /></g>} air={<Motes2 f={lf} n={20} color="#F0D58C" o={0.35} />}>
        <g transform={`translate(960,230) rotate(${sw})`}>
          <path d="M0,0 L0,60" stroke={B.gold} strokeWidth={8} />
          <circle cx={0} cy={-6} r={20} fill="none" stroke={B.gold} strokeWidth={8} />
          <path d="M-260,700 L-260,300 Q-260,60 0,60 Q260,60 260,300 L260,700 Z" fill="none" stroke={B.gold} strokeWidth={10} />
          {Array.from({ length: 11 }, (_, i) => <path key={i} d={`M${-260 + i * 52},700 L${-260 + i * 52},${300 - 220 * Math.sin((i / 10) * Math.PI)}`} stroke={B.gold} strokeWidth={6} />)}
          <rect x={-290} y={690} width={580} height={40} rx={10} fill={B.gold} />
          {Array.from({ length: 24 }, (_, i) => <ellipse key={i} cx={-200 + (i % 8) * 56} cy={660 - Math.floor(i / 8) * 26} rx={30} ry={12} fill={i % 3 ? B.gold : B.champagne} />)}
        </g>
        <InsertHand x={960} y={180} rot={180} sleeve="#2A2E36" cuff="#9E2A2B" shape="fist" s={1.0} />
      </Shot>
    );
  },

  // mirror: the same table today, older, colder
  s99: (lf, { dur }) => {
    const S = banquet(lf, "bq99", { cold: 1 });
    const k = drift(dur, [960, 600, 1.08], [1060, 590, 1.18]);
    const older = (d: typeof OLIG1, i: number) => ({ ...d, id: `${d.id}-o${i}`, hairColor: P.hairGrey });
    const ol = [OLIG1, OLIG2, OLIG3, OLIG1];
    return (
      <Shot f={lf} k={k} id="bq99" bg={S.bg} far={S.far} back={S.back} mid={S.mid} near={S.near}>
        {ol.map((d, i) => (
          <PillCharacter key={i} d={older(d, i)} f={lf} x={380 + i * 300} y={900} scale={1.05} act={{ seed: 991 + i, expr: [[0, "nervous"]], gest: [[0, "clasp"]], look: [[0, 0.9, 0]], turn: [[0, 0.4]] }} tint={["#2A3442", 0.15]} />
        ))}
        <PillCharacter d={P8} f={lf} x={1660} y={900} scale={1.15} facing={-1} act={{ seed: 995, expr: [[0, "neutral"]], gest: [[0, "rest"]], look: [[0, -0.8, 0]], turn: [[0, 0.3]] }} />
        <g transform="translate(1000,820)"><BanquetTable f={lf} w={1600} cold={1} candles={0.6} /></g>
      </Shot>
    );
  },

  // the host's hand flat at the head of the table; candles gutter
  "s99.still": (lf, { dur }) => {
    const k = drift(dur, [960, 540, 1.0], [960, 540, 1.06]);
    const gut = 1 - tween(lf, 20, dur, 0, 0.8, E.inOutSine);
    return (
      <Shot f={lf} k={k} id="hd99" bg="#141418" far={<g><rect x={-1200} y={-800} width={4600} height={2400} fill="#2A2A34" /><Bloom id="hd99-l" x={1300} y={300} r={700} color="#FFB25A" o={0.35 * gut} /></g>}>
        <rect x={-1200} y={560} width={4600} height={1000} fill="#C9CED6" />
        <rect x={-1200} y={560} width={4600} height={20} fill="#B8BEC8" />
        {[1200, 1400, 1600].map((x, i) => (
          <g key={x} transform={`translate(${x},560)`}>
            <rect x={-14} y={-180} width={28} height={180} fill="#F2E3C6" />
            <ellipse cx={0} cy={-200 + Math.sin(lf / 3 + i)} rx={12 * gut} ry={26 * gut} fill="#FFB25A" />
            <Bloom id={`hd99-c${i}`} x={0} y={-200} r={140 * gut} color="#FFB25A" o={0.5 * gut} />
          </g>
        ))}
        <g transform="rotate(-6,700,760)">
          <rect x={-400} y={620} width={760} height={260} rx={50} fill={P8.cloth} />
          <rect x={330} y={630} width={80} height={240} rx={20} fill={P8.shirt} />
          <ellipse cx={560} cy={760} rx={200} ry={110} fill={P8.skin[0]} />
          {[0, 1, 2, 3].map((i) => <ellipse key={i} cx={690 + i * 10} cy={680 + i * 46} rx={70} ry={20} fill={P8.skin[0]} />)}
          <ellipse cx={520} cy={720} rx={120} ry={50} fill={P8.skin[1]} opacity={0.4} />
        </g>
      </Shot>
    );
  },
};

