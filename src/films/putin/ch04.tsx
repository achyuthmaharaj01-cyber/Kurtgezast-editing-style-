// Chapter 4, the setback: back to Leningrad, the Sobchak years (sentences 39-50). Rain, sodium light, grey offices.
import React from "react";
import { E, clamp, noise1, rand, shade, tween } from "../../lib/anim";
import { Beats } from "./beat";
import { COLLEAGUE, OFFICER_GREY, OFFICIAL, P4coat, P5, SOBCHAK, STASI, VOTER } from "./cast";
import { FlagCloth, FlagDefs, FlagId } from "./flags";
import { Globe, PLACE, countryPath, gview } from "./globe";
import { CH, P } from "./palette";
import { PillCharacter, pillHead } from "./rig";
import { Planes, USSR, corridor, deskTop, mapTable, stage } from "./sets";
import { Callout } from "./callout";
import { Bloom, Chandelier, Dossier, Floor, Motes2, Plate, Portrait, Sheet, Shot, SnowFall, VGrad, Wall, Word, YearCard, drift, path, zAt } from "./shot";
import { Citizen, CITIZEN_COLORS, HAIRS, InsertHand } from "./things";

const S4 = CH.setback;

// ------------------------------------------------------------------ kit
export const RainAir: React.FC<{ f: number; n?: number; o?: number; seed?: number }> = ({ f, n = 120, o = 0.35, seed = 4 }) => (
  <g opacity={o}>
    {Array.from({ length: n }, (_, i) => {
      const sp = 26 + rand(i, seed) * 14;
      const x = (rand(i, seed + 1) * 2200 - 100 + f * 4) % 2100 - 100;
      const y = ((rand(i, seed + 2) * 1300 + f * sp) % 1300) - 120;
      return <path key={i} d={`M${x},${y} l-8,${40 + rand(i, 7) * 30}`} stroke="#C9D3DE" strokeWidth={2.2} strokeLinecap="round" />;
    })}
  </g>
);

export const Tank: React.FC<{ f: number; s?: number; color?: string; seed?: number; crowd?: number }> = ({ f, s = 1, color = "#5A6447", seed = 1, crowd = 0 }) => (
  <g transform={`scale(${s})`}>
    <ellipse cx={0} cy={6} rx={330} ry={26} fill={P.contact} opacity={0.4} />
    <rect x={-320} y={-90} width={640} height={90} rx={44} fill={shade(color, -0.25)} />
    {Array.from({ length: 7 }, (_, i) => <circle key={i} cx={-260 + i * 87} cy={-44} r={30} fill={shade(color, -0.4)} />)}
    {Array.from({ length: 7 }, (_, i) => <circle key={`h${i}`} cx={-260 + i * 87} cy={-44} r={10} fill={shade(color, -0.1)} />)}
    <path d="M-300,-90 L-260,-170 L270,-170 L320,-90 Z" fill={color} />
    <path d="M-150,-170 Q-130,-270 0,-270 Q130,-270 150,-170 Z" fill={shade(color, 0.06)} />
    <rect x={120} y={-236} width={360} height={26} rx={12} fill={shade(color, -0.08)} />
    <rect x={-40} y={-296} width={80} height={30} rx={10} fill={shade(color, -0.15)} />
    <rect x={-300} y={-170} width={600} height={12} fill={shade(color, 0.15)} opacity={0.6} />
    {Array.from({ length: 3 }, (_, k) => {
      const t = ((f + k * 20 + seed * 7) % 60) / 60;
      return <circle key={k} cx={-340 - t * 80} cy={-60 - t * 50} r={10 + t * 20} fill="#9A9FA8" opacity={0.35 * (1 - t)} />;
    })}
    {Array.from({ length: crowd }, (_, i) => (
      <g key={`c${i}`} transform={`translate(${-200 + i * 110},${i % 2 ? -260 : -170})`}>
        <Citizen s={0.85} f={f} seed={seed * 13 + i} color={CITIZEN_COLORS[(i + seed) % CITIZEN_COLORS.length]} hair={HAIRS[(i * 2 + seed) % HAIRS.length]} skin={P.skinFair[0]} look={0.2} />
      </g>
    ))}
  </g>
);

/** a flag on a pole drawn from the pole base (x, y), cloth at fraction `up` of the pole. */
const MastFlag: React.FC<{ id: FlagId; x: number; y: number; h: number; up?: number; w?: number; f: number; phase?: number }> = ({ id, x, y, h, up = 1, w = 180, f, phase = 0 }) => (
  <g transform={`translate(${x},${y})`}>
    <rect x={-5} y={-h} width={10} height={h} rx={4} fill="#8E8A80" />
    <circle cx={0} cy={-h - 8} r={10} fill={P.brass} />
    <path d={`M6,${-h} L6,0`} stroke="#E8E2D6" strokeWidth={2} opacity={0.6} />
    <g transform={`translate(6,${-h + (h - w * 0.66 - 20) * (1 - up)})`}>
      <FlagCloth id={id} w={w} h={w * 0.66} wave={0.7} phase={f / 10 + phase} />
    </g>
  </g>
);

const station = (f: number, id: string, opt: { sign?: React.ReactNode; train?: number } = {}): Planes => ({
  bg: S4.night,
  far: (
    <g>
      <VGrad id={`${id}-sky`} y={-900} h={2000} top="#1E2634" bottom="#4A5668" />
      <rect x={-1200} y={500} width={4600} height={800} fill="#2A3240" />
      {Array.from({ length: 16 }, (_, i) => <rect key={i} x={-1000 + i * 280} y={420 + 50 * rand(i, 2)} width={200} height={400} fill={shade("#2E3644", 0.05 * (i % 3))} />)}
    </g>
  ),
  back: (
    <g>
      {/* train carriage */}
      <g transform={`translate(${-80 - (opt.train ?? 0)},0)`}>
        <rect x={-1400} y={330} width={1500} height={500} rx={40} fill="#3E5A4A" />
        <rect x={-1400} y={330} width={1500} height={60} rx={30} fill="#4E6A58" />
        {Array.from({ length: 6 }, (_, i) => (
          <g key={i}>
            <rect x={-1340 + i * 240} y={430} width={170} height={140} rx={16} fill="#E2B04A" opacity={0.75} />
            <Bloom id={`${id}-tw${i}`} x={-1255 + i * 240} y={500} r={140} color="#FFD27A" o={0.3} />
          </g>
        ))}
        <rect x={-1400} y={640} width={1500} height={20} fill="#C2392F" opacity={0.8} />
      </g>
      {/* canopy columns and roof */}
      <rect x={-1200} y={-200} width={4600} height={120} fill="#232A36" />
      {[-400, 300, 1000, 1700, 2400].map((x) => (
        <g key={x}>
          <rect x={x} y={-80} width={40} height={1000} fill="#3A4250" />
          <path d={`M${x - 160},-80 Q${x + 20},40 ${x + 200},-80`} stroke="#3A4250" strokeWidth={18} fill="none" />
          <rect x={x - 40} y={-60} width={120} height={14} fill="#2A303A" />
          <Bloom id={`${id}-lamp${x}`} x={x + 20} y={60} r={260} color={S4.sodium} o={0.45} />
          <ellipse cx={x + 20} cy={40} rx={46} ry={18} fill="#FFE2A0" />
        </g>
      ))}
      {opt.sign && <g transform="translate(1250,170)">{opt.sign}</g>}
    </g>
  ),
  mid: (
    <g>
      <rect x={-1200} y={900} width={4600} height={40} fill="#C9B15A" />
      <Floor id={`${id}-f`} y={940} color="#4A4E56" kind="tile" />
      {Array.from({ length: 10 }, (_, i) => <ellipse key={i} cx={-600 + i * 420} cy={1010 + (i % 3) * 30} rx={120} ry={10} fill="#8AA0B8" opacity={0.25} />)}
    </g>
  ),
});

/** Smolny: tall windows, cream walls, a chandelier. */
const smolny = (f: number, id: string, opt: { night?: number; window?: React.ReactNode } = {}): Planes => {
  const n = opt.night ?? 0;
  return {
    bg: "#3A3530",
    far: (
      <g>
        <VGrad id={`${id}-sky`} y={-600} h={1800} top={n ? "#1E2634" : "#8FA3B8"} bottom={n ? "#3E4A5C" : "#C9D3DE"} />
        {opt.window}
      </g>
    ),
    back: (
      <g>
        <path fillRule="evenodd" fill="#E8DFCC" d="M-1200,-800 L3400,-800 L3400,930 L-1200,930 Z M200,40 L560,40 L560,760 L200,760 Z M1360,40 L1720,40 L1720,760 L1360,760 Z" />
        <Wall id={`${id}-dado`} y0={620} floor={930} color="#D6CBB4" kind="panel" />
        {[200, 1360].map((x) => (
          <g key={x}>
            <rect x={x - 20} y={20} width={400} height={760} fill="none" stroke="#F4EEE2" strokeWidth={26} />
            <rect x={x + 170} y={40} width={20} height={720} fill="#F4EEE2" />
            <rect x={x} y={390} width={360} height={14} fill="#F4EEE2" />
            <path d={`M${x - 70},10 Q${x - 40},400 ${x - 80},790 L${x - 10},790 Q${x + 20},400 ${x - 10},10 Z`} fill="#8F2D2D" />
            <path d={`M${x + 430},10 Q${x + 400},400 ${x + 440},790 L${x + 370},790 Q${x + 340},400 ${x + 370},10 Z`} fill="#8F2D2D" />
          </g>
        ))}
        <rect x={-1200} y={-60} width={4600} height={34} fill="#D6CBB4" />
        <Portrait x={820} y={140} w={280} h={340} frame={P.brass} bg="#7A8A6A">
          <path d="M0,240 Q80,160 160,210 Q220,150 280,200 L280,340 L0,340 Z" fill="#5A6A4A" />
          <circle cx={200} cy={90} r={30} fill="#F2D98C" opacity={0.8} />
        </Portrait>
      </g>
    ),
    mid: (
      <g>
        <Floor id={`${id}-f`} y={930} color="#8A6A4A" kind="parquet" />
        <ellipse cx={960} cy={1060} rx={900} ry={120} fill="#7A2E2E" opacity={0.85} />
      </g>
    ),
    near: <Chandelier id={`${id}-ch`} x={960} y={-60} s={1.1} f={f} lit={1} />,
  };
};

export const hall = (f: number, id: string, opt: { port?: boolean } = {}): Planes => ({
  bg: "#2E3440",
  far: (
    <g>
      <VGrad id={`${id}-sky`} y={-500} h={1500} top="#7F93AB" bottom="#C3CDD8" />
      {opt.port !== false && (
        <g>
          <rect x={-1200} y={560} width={4600} height={600} fill="#4E6278" />
          {[0, 1, 2, 3, 4].map((i) => {
            const x = -200 + i * 600;
            const sw = 20 * Math.sin(f / 90 + i);
            return (
              <g key={i} transform={`translate(${x},560)`}>
                <path d="M-40,0 L-10,-360 L10,-360 L40,0 Z" fill="#C2392F" />
                <g transform={`rotate(${-20 + sw / 4},0,-340)`}>
                  <rect x={-40} y={-350} width={420} height={18} fill="#C2392F" />
                  <path d={`M300,-332 L300,${-200 + sw}`} stroke="#3A3E46" strokeWidth={3} />
                  <rect x={280} y={-200 + sw} width={40} height={30} fill="#2F5D8A" />
                </g>
              </g>
            );
          })}
          {[0, 1].map((i) => <rect key={`s${i}`} x={100 + i * 1300} y={520} width={700} height={70} rx={20} fill="#3A4250" />)}
        </g>
      )}
    </g>
  ),
  back: (
    <g>
      <path fillRule="evenodd" fill="#B8AFA0" d="M-1200,-800 L3400,-800 L3400,930 L-1200,930 Z M-300,120 L700,120 L700,720 L-300,720 Z M1220,120 L2220,120 L2220,720 L1220,720 Z" />
      {[-300, 1220].map((x) => (
        <g key={x}>
          <rect x={x} y={120} width={1000} height={600} fill="none" stroke="#E8E2D6" strokeWidth={24} />
          {[1, 2, 3].map((c) => <rect key={c} x={x + c * 250 - 6} y={120} width={12} height={600} fill="#E8E2D6" />)}
          <rect x={x} y={414} width={1000} height={12} fill="#E8E2D6" />
        </g>
      ))}
      <rect x={-1200} y={800} width={4600} height={130} fill="#9A9080" />
      <rect x={-1200} y={-40} width={4600} height={30} fill="#CFC6B6" />
    </g>
  ),
  mid: <Floor id={`${id}-f`} y={930} color="#6A5A4A" kind="parquet" />,
});

const DeskFlag: React.FC<{ id: FlagId; x: number; y: number; f: number; s?: number }> = ({ id, x, y, f, s = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <ellipse cx={0} cy={0} rx={22} ry={7} fill="#3A3E46" />
    <rect x={-2} y={-90} width={4} height={90} fill="#B8A880" />
    <g transform="translate(2,-90)"><FlagCloth id={id} w={60} h={40} wave={0.3} phase={f / 14 + x} /></g>
  </g>
);

export const LongTable: React.FC<{ x0: number; x1: number; y: number; cloth?: string }> = ({ x0, x1, y, cloth = "#3E5A4A" }) => (
  <g>
    <rect x={x0} y={y} width={x1 - x0} height={30} rx={8} fill={shade(cloth, 0.15)} />
    <rect x={x0} y={y + 30} width={x1 - x0} height={240} fill={cloth} />
    {Array.from({ length: Math.floor((x1 - x0) / 120) }, (_, i) => <path key={i} d={`M${x0 + 60 + i * 120},${y + 30} q-10,120 0,240`} stroke={shade(cloth, -0.15)} strokeWidth={6} fill="none" />)}
  </g>
);

// ------------------------------------------------------------------ beats
export const CH04: Beats = {
  // flight home
  s39: (lf, { dur }) => {
    const v = gview(lf, [[0, 15, 54, 2200], [Math.round(dur * 0.85), 26, 58, 1600]]);
    return (
      <Globe f={lf} {...v} id="g-s39" edge={0.5}
        arcs={[{ from: PLACE.dresden, to: PLACE.leningrad, t0: 8, t1: 100 }]}
        pins={[{ at: PLACE.dresden, t: -20, label: "dresden", side: -1, flag: "gdr" }, { at: PLACE.leningrad, t: 96, label: "leningrad", label2: "1990", t2: 120, flag: "su", side: 1 }]} />
    );
  },

  // motif B: the republics drift apart
  s40: (lf, { dur }) => {
    const center: [number, number] = [55, 52];
    const scale = 760;
    const t = tween(lf, 10, dur, 0, 1, E.inOutSine);
    const m = [960, 540];
    const S = mapTable(lf, "mt40", {
      center, scale,
      extra: (pr) => {
        const mo = pr(PLACE.moscow);
        return (
          <g>
            {USSR.map((c) => <path key={`u${c}`} d={countryPath(c, center, scale, 960, 540)} fill="#3A2A1E" opacity={0.85} />)}
            {USSR.map((c, i) => {
              const d = countryPath(c, center, scale, 960, 540);
              const a = c === "643" ? 0 : Math.atan2(0.3 + Math.sin(i * 1.7), Math.cos(i * 2.3) - 0.4);
              const r = c === "643" ? 6 : 50 + 40 * rand(i, 3);
              return (
                <g key={c} transform={`translate(${Math.cos(a) * r * t},${Math.sin(a) * r * t}) rotate(${(rand(i, 4) - 0.5) * 8 * t},${mo[0]},${mo[1]})`}>
                  <path d={d} fill="#000" opacity={0.25} transform="translate(8,10)" />
                  <path d={d} fill={["#C9705A", "#D99A6A", "#B85A4A", "#E0B07A"][i % 4]} stroke="#F4EBD9" strokeWidth={2} />
                </g>
              );
            })}
            <circle cx={mo[0]} cy={mo[1]} r={10} fill={P.stampRed} />
          </g>
        );
      },
    });
    const k = drift(dur, [m[0], m[1], 1.05], [m[0] + 60, m[1], 1.15]);
    return <Shot f={lf} k={k} id="mt40" bg={S.bg} far={S.far} back={S.back} mid={S.mid} />;
  },

  // rainy platform; a thread unravels from his sleeve
  "s40.and": (lf, { dur }) => {
    const S = station(lf, "st40");
    const k = drift(dur, [980, 640, 1.45], [980, 660, 1.6]);
    const x = 1000, y = 1000, sc = 1.25;
    const th = tween(lf, 10, dur, 0, 1, E.outCubic);
    return (
      <Shot f={lf} k={k} id="st40" bg={S.bg} far={S.far} back={S.back} mid={S.mid} air={<RainAir f={lf} />}>
        <PillCharacter d={P4coat} f={lf} x={x} y={y} scale={sc} act={{ seed: 401, expr: [[0, "sad"]], gest: [[0, "rest"], [30, "carry"]], look: [[0, -0.5, 0.6], [60, -0.6, 0.8]], turn: [[0, -0.3]] }} />
        <g transform={`translate(${x + 130},${y - 20})`}>
          <ellipse cx={0} cy={22} rx={110} ry={12} fill={P.contact} opacity={0.4} />
          <rect x={-100} y={-140} width={200} height={160} rx={16} fill="#7A4E2D" />
          <rect x={-100} y={-140} width={200} height={24} rx={10} fill="#8A5E3D" />
          <path d="M-40,-140 Q0,-190 40,-140" stroke="#3A2A1E" strokeWidth={10} fill="none" />
          {[-60, 60].map((cx) => <rect key={cx} x={cx - 8} y={-140} width={16} height={160} fill="#5A3B22" />)}
        </g>
        <path d={`M${x - 92},${y - 150} C${x - 120},${y - 100 + 60 * th} ${x - 60 - 120 * th},${y - 40} ${x - 140 - 260 * th},${y + 20}`} stroke="#3B4A6B" strokeWidth={4} fill="none" strokeLinecap="round" />
      </Shot>
    );
  },

  // August 1991: tanks on a boulevard, people on top, tricolours
  s41: (lf, { dur }) => {
    const k = drift(dur, [700, 560, 1.05], [1300, 560, 1.05], (t: number) => t);
    return (
      <Shot f={lf} k={k} id="mb41" bg="#8FA0B4"
        far={
          <g>
            <VGrad id="mb41-s" y={-600} h={1600} top="#7F93AB" bottom="#D7DCE2" />
            {Array.from({ length: 7 }, (_, i) => (
              <g key={i} transform={`translate(${-900 + i * 700},640)`}>
                <rect x={0} y={-520 - (i % 2) * 80} width={600} height={620} fill={shade("#C8B89A", -0.05 * (i % 3))} />
                <rect x={220} y={-640 - (i % 2) * 80} width={160} height={130} fill={shade("#C8B89A", -0.1)} />
                <path d={`M260,${-640 - (i % 2) * 80} L300,${-760 - (i % 2) * 80} L340,${-640 - (i % 2) * 80} Z`} fill="#A89878" />
                {Array.from({ length: 6 }, (_, r) => Array.from({ length: 7 }, (_, c) => <rect key={`${r}${c}`} x={30 + c * 80} y={-480 - (i % 2) * 80 + r * 90} width={36} height={56} fill="#6F7F95" />))}
              </g>
            ))}
          </g>
        }
        back={
          <g>
            <FlagDefs />
            <rect x={-1200} y={700} width={4600} height={600} fill="#7A7468" />
            {Array.from({ length: 12 }, (_, i) => <rect key={i} x={-1100 + i * 400} y={760} width={200} height={10} fill="#E8E2D6" opacity={0.6} />)}
            {Array.from({ length: 30 }, (_, i) => (
              <g key={i} transform={`translate(${-1000 + i * 150 + 30 * rand(i, 3)},${720})`}>
                <Citizen s={0.6} f={lf} seed={300 + i} color={CITIZEN_COLORS[i % CITIZEN_COLORS.length]} hair={HAIRS[i % HAIRS.length]} skin={P.skinFair[0]} />
              </g>
            ))}
          </g>
        }
        mid={
          <g>
            <FlagDefs />
            <g transform="translate(300,900)"><Tank f={lf} s={0.85} seed={1} crowd={4} /></g>
            <g transform="translate(1500,930)"><Tank f={lf} s={0.95} seed={2} crowd={5} /></g>
            <MastFlag id="ru" x={180} y={640} h={300} f={lf} w={170} />
            <MastFlag id="ru" x={1640} y={620} h={360} f={lf} w={190} phase={2} />
            <MastFlag id="ru" x={2500} y={700} h={300} f={lf} w={160} phase={4} />
          </g>
        }
        fg={
          <g>
            {Array.from({ length: 16 }, (_, i) => (
              <g key={i} transform={`translate(${-400 + i * 230},${1220 + 30 * rand(i, 6)})`}>
                <Citizen s={1.7} f={lf} seed={500 + i} color={shade(CITIZEN_COLORS[i % CITIZEN_COLORS.length], -0.25)} hair={HAIRS[(i + 2) % HAIRS.length]} skin={P.skinFair[1]} look={i % 2 ? 0.4 : -0.4} />
              </g>
            ))}
          </g>
        }
      />
    );
  },

  // the resignation letter is signed
  "s41.putin": (lf, { dur }) => {
    const S = deskTop(lf, "dt41", { wood: "#5A4A3E", leather: "#2E4A3E" });
    const k = drift(dur, [960, 560, 1.15], [960, 560, 1.25]);
    const sig = clamp((lf - 20) / 70);
    const lift = tween(lf, 96, 120, 0, 1, E.outCubic);
    const sp = (u: number) => [1080 + u * 360, 800 + 24 * Math.sin(u * 18) - 30 * Math.sin(u * 5)];
    const pts = Array.from({ length: 60 }, (_, i) => sp((i / 59) * sig));
    const tip = sp(sig);
    return (
      <Shot f={lf} k={k} id="dt41" bg={S.bg} far={S.far} back={S.back}>
        <g transform="translate(560,140) rotate(-2)">
          <Sheet w={900} h={820} lines={12} seed={4} />
        </g>
        <path d={`M${pts.map((p) => p.join(",")).join(" L")}`} stroke="#1E2A4A" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <g transform={`translate(${tip[0] + lift * 40},${tip[1] - lift * 80}) rotate(-35)`}>
          <rect x={-10} y={-260} width={20} height={250} rx={8} fill="#1E1E24" />
          <path d="M-10,-12 L0,10 L10,-12 Z" fill="#C9A227" />
          <rect x={-10} y={-200} width={20} height={14} fill="#C9A227" />
        </g>
        <InsertHand x={tip[0] + 70 + lift * 40} y={tip[1] - 120 - lift * 80} rot={-40} sleeve={P.navy} cuff={P.shirt} shape="pinch" s={1.1} />
      </Shot>
    );
  },

  // alone on a snowy square as the red flag comes down
  s42: (lf, { dur }) => {
    const k = drift(dur, [960, 600, 1.35], [960, 560, 1.0]);
    const up = 1 - tween(lf, 20, dur - 20, 0, 1, E.inOutSine);
    return (
      <Shot f={lf} k={k} id="sq42" bg="#6A7A90"
        far={
          <g>
            <VGrad id="sq42-s" y={-700} h={1700} top="#5A6A80" bottom="#C3CDD8" />
            <rect x={-1200} y={380} width={4600} height={400} fill="#9AA6B6" />
            {Array.from({ length: 24 }, (_, i) => <rect key={i} x={-1000 + i * 190} y={420} width={50} height={300} fill="#B8C2CE" />)}
            <rect x={-1200} y={360} width={4600} height={40} fill="#B8C2CE" />
            <path d="M560,360 L960,180 L1360,360 Z" fill="#8A96A8" />
          </g>
        }
        back={
          <g>
            <FlagDefs />
            <rect x={-1200} y={780} width={4600} height={800} fill="#E4E8EE" />
            {Array.from({ length: 8 }, (_, i) => <ellipse key={i} cx={-800 + i * 600} cy={880 + (i % 3) * 60} rx={260} ry={14} fill="#C9D3DE" />)}
            <MastFlag id="su" x={1300} y={800} h={640} up={up} f={lf} w={220} />
          </g>
        }
        air={<SnowFall f={lf} n={90} seed={8} o={0.8} />}>
        <PillCharacter d={P5} f={lf} x={900} y={1000} scale={0.9} act={{ seed: 421, expr: [[0, "tired"]], gest: [[0, "behind"]], look: [[0, 0.6, -0.5], [100, 0.2, 0.3]], turn: [[0, 0.3]] }} />
      </Shot>
    );
  },

  // the reformist mayor
  s43: (lf, { dur, T }) => {
    const S = smolny(lf, "sm43", { window: <rect x={200} y={500} width={1500} height={300} fill="#9AA6B6" /> });
    const k = drift(dur, [960, 600, 1.15], [960, 590, 1.3]);
    const tA = T.find(43, "Anatoly");
    const sx = 1130, sy = 1000, ss = 1.3;
    const hd = pillHead(SOBCHAK, sx, sy, ss);
    return (
      <Shot f={lf} k={k} id="sm43" bg={S.bg} far={S.far} back={S.back} mid={S.mid} near={S.near}>
        <PillCharacter d={P5} f={lf} x={850} y={1000} scale={1.2} act={{ seed: 431, expr: [[0, "neutral"], [60, "earnest"]], gest: [[0, "rest"], [30, "handshake"], [150, "rest"]], look: [[0, 0.6, -0.3]], turn: [[0, 0.3]] }} />
        <PillCharacter d={SOBCHAK} f={lf} x={sx} y={sy} scale={ss} facing={-1} act={{ seed: 432, expr: [[0, "happy"], [80, "joy"]], gest: [[0, "presentL"], [26, "handshake"], [150, "present"]], look: [[0, -0.6, 0]], turn: [[0, 0.3]] }} />
        <Callout f={lf} at={tA} text="anatoly sobchak" x={hd.wx} y={hd.wy} r={hd.r} side={1} z={zAt(k, tA)} tone="dark" size={52} />
      </Shot>
    );
  },

  // the station sign is repainted
  "s43.newly": (lf, { dur }) => {
    const p = tween(lf, 6, dur - 16, 0, 1, E.inOutSine);
    const sw = 1300;
    const sign = (
      <g>
        <rect x={-sw / 2 - 20} y={-120} width={sw + 40} height={240} rx={18} fill="#1E3A5F" />
        <rect x={-sw / 2} y={-100} width={sw} height={200} rx={10} fill="#2F5D8A" />
        <g clipPath="url(#sg43-old)"><Word x={0} y={40} text="leningrad" size={110} color="#F4F6F8" /></g>
        <rect x={-sw / 2} y={-100} width={sw * p} height={200} fill="#2F5D8A" />
        <g clipPath="url(#sg43-new)"><Word x={0} y={36} text="saint petersburg" size={100} color="#F4F6F8" /></g>
        <defs>
          <clipPath id="sg43-old"><rect x={-sw / 2 + sw * p} y={-100} width={sw} height={200} /></clipPath>
          <clipPath id="sg43-new"><rect x={-sw / 2} y={-100} width={sw * Math.max(0, p - 0.04)} height={200} /></clipPath>
        </defs>
      </g>
    );
    const rx = -sw / 2 + sw * p;
    const k = drift(dur, [960, 520, 1.0], [960, 520, 1.05]);
    return (
      <Shot f={lf} k={k} id="sg43" bg="#1E2634"
        far={<g><VGrad id="sg43-s" y={-400} h={1500} top="#2A3240" bottom="#4A5668" /><Bloom id="sg43-l" x={960} y={300} r={900} color={S4.sodium} o={0.3} /></g>}
        back={<g><rect x={-1200} y={-800} width={4600} height={2400} fill="#3A4250" />{Array.from({ length: 30 }, (_, i) => <rect key={i} x={-1200} y={-800 + i * 90} width={4600} height={4} fill="#323A46" />)}</g>}
        air={<RainAir f={lf} n={60} o={0.2} />}>
        <g transform="translate(960,520)">
          {sign}
          <g transform={`translate(${rx + 40},${30 * Math.sin(lf / 5)})`}>
            <rect x={-30} y={-110} width={60} height={220} rx={24} fill="#E8E2D6" />
            <rect x={-30} y={-110} width={60} height={220} rx={24} fill="#2F5D8A" opacity={0.5} />
            <rect x={30} y={-10} width={60} height={20} fill="#8E8A80" />
            <rect x={86} y={-8} width={600} height={16} rx={8} fill="#B58C57" />
          </g>
        </g>
        <InsertHand x={960 + rx + 420} y={540 + 30 * Math.sin(lf / 5)} rot={-90} sleeve="#5A6470" cuff="#5A6470" shape="fist" s={1.1} />
      </Shot>
    );
  },

  // external relations: the delegation line
  s44: (lf, { dur }) => {
    const S = hall(lf, "hl44");
    const k = drift(dur, [600, 600, 1.2], [1400, 600, 1.2]);
    const step = (lf / dur) * 4;
    const px = 400 + step * 260;
    const flags: FlagId[] = ["fi", "de", "se", "cn"];
    return (
      <Shot f={lf} k={k} id="hl44" bg={S.bg} far={S.far} back={S.back} mid={S.mid}>
        <FlagDefs />
        {[0, 1, 2, 3].map((i) => {
          const near = Math.abs(px + 170 - (560 + i * 260)) < 120;
          return <PillCharacter key={i} d={[OFFICIAL, COLLEAGUE, OFFICER_GREY, VOTER(i + 5)][i]} f={lf} x={560 + i * 260} y={1000} scale={1.05} facing={-1} act={{ seed: 440 + i, expr: [[0, near ? "happy" : "neutral"]], gest: [[0, near ? "handshake" : "rest"]], look: [[0, -0.6, 0]] }} />;
        })}
        <PillCharacter d={P5} f={lf} x={px} y={1010} scale={1.05} act={{ seed: 445, expr: [[0, "earnest"]], gest: [[0, "handshake"]], look: [[0, 0.7, 0]], turn: [[0, 0.3]] }} />
        <g transform="translate(0,0)">
          <rect x={300} y={1040} width={1500} height={24} rx={8} fill="#5A4A3E" />
          {flags.map((fl, i) => <DeskFlag key={fl} id={fl} x={600 + i * 260} y={1040} f={lf} />)}
        </g>
      </Shot>
    );
  },

  // first deputy mayor, 1994
  "s44.became": (lf, { dur }) => {
    const k = drift(dur, [960, 540, 1.0], [960, 540, 1.08]);
    const turn = lf * 9;
    const pop = tween(lf, 50, 66, 0, 1, E.outBack);
    return (
      <Shot f={lf} k={k} id="dp44" bg="#3A2E24"
        far={<g><rect x={-1200} y={-800} width={4600} height={2400} fill="#6E5440" />{Array.from({ length: 30 }, (_, i) => <rect key={i} x={-1200 + i * 160} y={-800} width={6} height={2400} fill="#5E4634" />)}</g>}
        back={
          <g>
            <rect x={460} y={-200} width={1000} height={1500} rx={8} fill="#7A5A3E" />
            <rect x={520} y={-140} width={880} height={600} rx={6} fill="#6A4C34" />
            <rect x={520} y={540} width={880} height={600} rx={6} fill="#6A4C34" />
            <circle cx={1360} cy={520} r={26} fill={P.brass} />
          </g>
        }>
        <g transform="translate(960,330)">
          <rect x={-300} y={-64} width={600} height={128} rx={10} fill={P.contact} opacity={0.3} transform="translate(8,10)" />
          <Plate text="first deputy mayor" w={600} h={128} size={52} />
          {[-270, 270].map((x, i) => (
            <g key={x} transform={`translate(${x},0) rotate(${i ? turn : 30})`}>
              <circle r={14} fill={shade(P.brass, -0.2)} />
              <rect x={-12} y={-2} width={24} height={4} fill="#5A4A2A" />
            </g>
          ))}
        </g>
        <g transform="translate(1236,330)">
          <rect x={0} y={-5} width={230} height={10} fill="#8E97A4" />
          <rect x={220} y={-30} width={200} height={60} rx={26} fill="#C0392B" />
          {[0, 1, 2, 3].map((i) => <rect key={i} x={240 + ((i * 45 + turn * 0.6) % 180)} y={-30} width={8} height={60} fill="#8F2D2D" opacity={0.6} />)}
        </g>
        <InsertHand x={1560} y={336} rot={-90} sleeve={P.navy} cuff={P.shirt} shape="fist" s={1.0} />
        <g transform={`translate(620,620) scale(${0.6 + 0.4 * pop})`} opacity={pop}>
          <rect x={-170} y={-130} width={340} height={260} rx={10} fill="#3A2E24" />
          <g transform="translate(-150,-110)"><YearCard year="1994" w={300} h={220} color={S4.red} /></g>
        </g>
      </Shot>
    );
  },

  // the quiet fixer at the edge of the spotlight
  s45: (lf, { dur }) => {
    const S = smolny(lf, "sm45", { night: 1 });
    const k = drift(dur, [1000, 600, 1.2], [880, 600, 1.3]);
    const flash = (s: number) => (Math.sin(lf / 6 + s * 2.3) > 0.97 ? 1 : 0);
    return (
      <Shot f={lf} k={k} id="sm45" bg={S.bg} far={S.far} back={S.back} mid={S.mid}
        air={<g>{[0, 1, 2].map((i) => flash(i) > 0 && <rect key={i} width={1920} height={1080} fill="#FFFFFF" opacity={0.18} />)}</g>}
        fg={
          <g>
            {Array.from({ length: 7 }, (_, i) => (
              <g key={i} transform={`translate(${-200 + i * 380},1230)`}>
                <ellipse cx={0} cy={-120} rx={80} ry={90} fill="#1A1C22" />
                <path d="M-130,140 Q-130,-20 0,-20 Q130,-20 130,140 Z" fill="#1A1C22" />
                <rect x={-60} y={-210} width={120} height={80} rx={10} fill="#2A2C34" />
                <circle cx={0} cy={-170} r={28} fill="#3A3E46" />
                {flash(i % 3) > 0 && <Bloom id={`sm45-fl${i}`} x={0} y={-200} r={220} color="#FFFFFF" o={0.9} />}
              </g>
            ))}
          </g>
        }>
        <rect x={-1000} y={-800} width={4000} height={2400} fill="#0E1018" opacity={0.55} />
        <path d="M1000,-200 L700,1040 L1340,1040 Z" fill="#FFF3D6" opacity={0.28} />
        <ellipse cx={1020} cy={1030} rx={330} ry={46} fill="#FFF3D6" opacity={0.35} />
        <g transform="translate(1020,860)">
          <rect x={-90} y={0} width={180} height={170} fill="#5A4A3E" />
          <rect x={-110} y={-14} width={220} height={20} rx={6} fill="#6E5A4A" />
          {[-50, 0, 50].map((x, i) => <g key={x} transform={`rotate(${(i - 1) * 14})`}><rect x={x - 4} y={-110} width={8} height={100} fill="#2A2C34" /><ellipse cx={x} cy={-116} rx={16} ry={22} fill="#2A2C34" /></g>)}
        </g>
        <PillCharacter d={SOBCHAK} f={lf} x={1020} y={1030} scale={1.15} act={{ seed: 451, expr: [[0, "proud"], [90, "happy"]], gest: [[0, "explainHi"], [60, "present"], [140, "explain"], [200, "explainHi"]], talk: [[0, dur]], look: [[0, -0.2, 0]] }} />
        <PillCharacter d={P5} f={lf} x={560} y={1030} scale={1.05} tint={["#0E1018", 0.35]} act={{ seed: 452, expr: [[0, "neutral"]], gest: [[0, "carry"]], look: [[0, 0.2, 0.7]], turn: [[0, 0.15]] }}
          rightProp={<g transform="translate(-50,-70)"><Dossier w={100} h={130} /></g>} />
      </Shot>
    );
  },

  // the ink stain spreads on the cuff
  s46: (lf, { dur }) => {
    const k = drift(dur, [960, 540, 1.0], [960, 540, 1.08]);
    const g = tween(lf, 16, dur - 10, 0, 1, E.outCubic);
    const blob = Array.from({ length: 24 }, (_, i) => {
      const a = (i / 24) * Math.PI * 2;
      const r = (20 + 150 * g) * (0.75 + 0.35 * noise1(i * 0.7, 3));
      return `${980 + Math.cos(a) * r * 1.2},${560 + Math.sin(a) * r * 0.8}`;
    });
    return (
      <Shot f={lf} k={k} id="ink46" bg="#2A2E36"
        far={<g><rect x={-1200} y={-800} width={4600} height={2400} fill="#3A3E46" /><Bloom id="ink46-b" x={900} y={400} r={900} color="#DDE4EC" o={0.3} /></g>}>
        <g transform="rotate(-8,960,540)">
          <rect x={-300} y={300} width={940} height={520} rx={40} fill={P5.cloth} />
          <rect x={-300} y={300} width={940} height={40} rx={20} fill={shade(P5.cloth, 0.12)} />
          <rect x={620} y={320} width={560} height={480} rx={30} fill="#F4F6F8" />
          <rect x={620} y={320} width={30} height={480} fill="#DDE2E8" />
          <circle cx={1080} cy={560} r={22} fill={P.brass} />
          <ellipse cx={1340} cy={560} rx={200} ry={210} fill={P5.skin[0]} />
          <ellipse cx={1300} cy={560} rx={150} ry={170} fill={P5.skin[1]} opacity={0.4} />
          <path d={`M${blob.join(" L")} Z`} fill="#1E2A4A" opacity={0.9} />
          <circle cx={980 + 40 * g} cy={560 - 120 - 300 * (1 - clamp(lf / 16))} r={14} fill="#1E2A4A" opacity={lf < 18 ? 1 : 0} />
        </g>
      </Shot>
    );
  },

  // the city commission
  s47: (lf, { dur }) => {
    const S = hall(lf, "hl47", { port: false });
    const k = drift(dur, [960, 600, 1.15], [960, 590, 1.28]);
    const cm = [OFFICIAL, OFFICER_GREY, VOTER(7), COLLEAGUE, VOTER(9)];
    return (
      <Shot f={lf} k={k} id="hl47" bg={S.bg} far={S.far} back={S.back} mid={S.mid}>
        {cm.map((d, i) => (
          <PillCharacter key={i} d={d} f={lf} x={480 + i * 240} y={930} scale={1.05} act={{ seed: 470 + i, expr: [[0, i % 2 ? "angry" : "curious"], [80 + i * 10, "angry"]], gest: [[0, "fold"], [40 + i * 25, i % 2 ? "point" : "explain"], [140 + i * 10, "fold"]], look: [[0, 0, 0.4]] }} />
        ))}
        <LongTable x0={240} x1={1680} y={870} />
        {[0, 1, 2, 3, 4].map((i) => (
          <g key={i} transform={`translate(${400 + i * 240},840) rotate(${-4 + i * 2})`}>
            <rect x={0} y={0} width={150} height={40} fill="#D9B877" />
            <rect x={110} y={-14} width={18} height={20} fill={P.stampRed} />
            <rect x={130} y={-14} width={18} height={20} fill={P.stampRed} opacity={0.8} />
          </g>
        ))}
      </Shot>
    );
  },

  // the ledger: $122 million in metals out, food never back
  "s47.over": (lf, { dur }) => {
    const S = deskTop(lf, "dt47", { wood: "#4A3E34", leather: "#3E4A3E" });
    const k = drift(dur, [960, 540, 1.05], [1000, 540, 1.12]);
    const out = (i: number) => clamp((lf - 30 - i * 24) / 60);
    const back = (i: number) => clamp((lf - 110 - i * 20) / 60);
    return (
      <Shot f={lf} k={k} id="dt47" bg={S.bg} far={S.far} back={S.back}>
        <g transform="translate(220,160)">
          <Sheet w={620} h={760} lines={0} color="#F2EAD6" />
          {Array.from({ length: 14 }, (_, i) => <rect key={i} x={40} y={170 + i * 40} width={540} height={2} fill="#9EB8C8" />)}
          <rect x={430} y={140} width={2} height={600} fill="#C0504D" opacity={0.6} />
          <Word x={310} y={110} text="$122 million" size={64} color={S4.red} />
        </g>
        <path d="M900,360 L1700,360" stroke="#F4EBD9" strokeWidth={6} strokeDasharray="20 14" opacity={0.6} />
        <path d="M1700,700 L900,700" stroke="#F4EBD9" strokeWidth={6} strokeDasharray="20 14" opacity={0.35} />
        {[0, 1, 2].map((i) => {
          const t = out(i);
          return (
            <g key={i} transform={`translate(${900 + t * 900},${330 - i * 4})`} opacity={1 - clamp((t - 0.85) / 0.15)}>
              <rect x={-60} y={-60} width={120} height={90} rx={6} fill={i === 1 ? "#8A6A4A" : "#9AA3AE"} />
              <rect x={-60} y={-60} width={120} height={14} fill={shade(i === 1 ? "#8A6A4A" : "#9AA3AE", -0.2)} />
              {i !== 1 && [0, 1, 2].map((r) => <rect key={r} x={-44} y={-36 + r * 20} width={88} height={12} rx={4} fill="#C3CAD3" />)}
              {i === 1 && [0, 1, 2].map((r) => <circle key={r} cx={-30 + r * 30} cy={-6} r={14} fill="#B58C57" />)}
            </g>
          );
        })}
        {[0, 1, 2].map((i) => {
          const t = back(i);
          return (
            <g key={`b${i}`} transform={`translate(${1700 - t * 500},${700})`} opacity={(1 - t) * (t > 0 ? 0.8 : 0)}>
              <rect x={-60} y={-60} width={120} height={90} rx={6} fill="none" stroke="#F4EBD9" strokeWidth={5} strokeDasharray="12 8" />
            </g>
          );
        })}
        <path d="M1660,340 l30,20 l-30,20" stroke="#F4EBD9" strokeWidth={6} fill="none" />
      </Shot>
    );
  },

  // the empty shop
  "s47.where": (lf, { dur }) => {
    const k = drift(dur, [760, 560, 1.1], [1160, 560, 1.1]);
    return (
      <Shot f={lf} k={k} id="sh47" bg="#3A3E46"
        far={<g><rect x={-1200} y={-800} width={4600} height={2400} fill="#B8C0B0" /><Bloom id="sh47-l" x={960} y={-100} r={1200} color="#E8F0E0" o={0.4} /></g>}
        back={
          <g>
            {[0, 1, 2, 3].map((r) => (
              <g key={r}>
                <rect x={-1000} y={120 + r * 190} width={4000} height={22} fill="#8A8F84" />
                <rect x={-1000} y={142 + r * 190} width={4000} height={10} fill="#6E7268" />
              </g>
            ))}
            <g transform="translate(1180,290)">
              <rect x={-36} y={-110} width={72} height={110} rx={10} fill="#C0504D" />
              <rect x={-36} y={-80} width={72} height={40} fill="#E8E2D6" />
              <ellipse cx={0} cy={-110} rx={36} ry={10} fill="#D9D0C0" />
            </g>
            <rect x={-1200} y={900} width={4600} height={600} fill="#7A7E74" />
          </g>
        }
        mid={<rect x={-1200} y={780} width={4600} height={150} fill="#5A5E56" />}>
        {Array.from({ length: 10 }, (_, i) => (
          <g key={i} transform={`translate(${-60 + i * 260},${1090})`}>
            <Citizen s={2.6} f={lf} seed={600 + i} color={CITIZEN_COLORS[(i + 3) % CITIZEN_COLORS.length]} hair={HAIRS[(i * 5) % HAIRS.length]} skin={P.skinFair[0]} shrug={0.6 + 0.3 * Math.sin(lf / 40 + i)} look={-0.5} />
          </g>
        ))}
      </Shot>
    );
  },

  // he denies it, palms flat on the table
  s48: (lf, { dur }) => {
    const S = hall(lf, "hl48", { port: false });
    const k = drift(dur, [960, 580, 1.15], [960, 570, 1.25]);
    const cm = [OFFICIAL, OFFICER_GREY, VOTER(7), COLLEAGUE, VOTER(9)];
    return (
      <Shot f={lf} k={k} id="hl48" bg={S.bg} far={S.far} back={S.back} mid={S.mid}>
        {cm.map((d, i) => (
          <PillCharacter key={i} d={d} f={lf} x={460 + i * 250} y={860} scale={0.8} act={{ seed: 480 + i, expr: [[0, "curious"]], gest: [[0, "fold"]], look: [[0, (960 - (460 + i * 250)) / 600, 0.4]] }} />
        ))}
        <LongTable x0={260} x1={1660} y={720} />
        <PillCharacter d={P5} f={lf} x={960} y={1360} scale={2.0} back act={{ seed: 481, expr: [[0, "neutral"]], gest: [[0, "sides"]] }} />
      </Shot>
    );
  },

  // no charges: the drawer slides shut
  "s48.and": (lf, { dur }) => {
    const sh = tween(lf, 14, 46, 0, 1, E.inCubic);
    const k = drift(dur, [960, 560, 1.05], [960, 560, 1.1]);
    const bump = lf > 46 ? Math.exp(-(lf - 46) / 6) * Math.sin((lf - 46) * 1.5) * 4 : 0;
    return (
      <Shot f={lf} k={k} id="dr48" bg="#2A2E36"
        far={<g><rect x={-1200} y={-800} width={4600} height={2400} fill="#4A4E56" /><Bloom id="dr48-b" x={960} y={300} r={1000} color="#DDE4EC" o={0.25} /></g>}
        back={
          <g transform={`translate(0,${bump})`}>
            <rect x={460} y={-100} width={1000} height={1300} rx={14} fill="#6E7480" />
            {[0, 2].map((r) => (
              <g key={r}>
                <rect x={500} y={-60 + r * 420} width={920} height={380} rx={10} fill="#7C828E" />
                <rect x={880} y={80 + r * 420} width={160} height={36} rx={14} fill="#B8BEC8" />
              </g>
            ))}
          </g>
        }>
        <g transform={`translate(0,${bump})`}>
          <g transform={`translate(${960},${560}) scale(${1 + 0.35 * (1 - sh)}) translate(-960,-560)`}>
            <rect x={500} y={360} width={920} height={380} rx={10} fill="#868C98" />
            {(1 - sh) > 0.05 && <rect x={540} y={300 - 80 * (1 - sh)} width={840} height={80 * (1 - sh)} fill="#D9B877" />}
            <rect x={880} y={500} width={160} height={36} rx={14} fill="#C8CED8" />
            <rect x={900} y={440} width={120} height={40} rx={4} fill={P.paper} />
          </g>
        </g>
        <InsertHand x={960 + 180} y={600 + 80 * (1 - sh)} rot={-150} sleeve={P.navy} cuff={P.shirt} shape="flat" s={1.0 + 0.3 * (1 - sh)} />
      </Shot>
    );
  },

  // the circle tightens
  s49: (lf, { dur }) => {
    const S = stage(lf, "st49", { top: "#1E2634", bottom: "#3E4A5C", floor: "#2A3240", cards: ["#33405A", "#28344A"], spot: [960, 420], skyline: "city" });
    const k = path([[0, 960, 380, 0.95], [dur, 960, 660, 1.15, E.inOutSine]]);
    const R = 600 - 200 * tween(lf, 30, dur - 40, 0, 1, E.inOutSine);
    const ring = Array.from({ length: 8 }, (_, i) => {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 2 + lf / 900;
      return { i, x: 960 + Math.cos(a) * R, y: 900 + Math.sin(a) * R * 0.45, back: Math.sin(a) < 0 };
    });
    const des = [COLLEAGUE, OFFICIAL, OFFICER_GREY, STASI, COLLEAGUE, OFFICIAL, OFFICER_GREY, STASI];
    const one = (r: (typeof ring)[number]) => (
      <PillCharacter key={r.i} d={des[r.i]} f={lf} x={r.x} y={r.y} scale={0.8 + (r.y - 900) / 1100} facing={r.x < 960 ? 1 : -1} back={r.back}
        act={{ seed: 490 + r.i, expr: [[0, "neutral"], [120 + r.i * 8, "proud"]], gest: [[0, "rest"], [60 + r.i * 6, "sides"]], look: [[0, (960 - r.x) / 600, 0]] }} />
    );
    return (
      <Shot f={lf} k={k} id="st49" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg}>
        {ring.filter((r) => r.back).sort((a, b) => a.y - b.y).map(one)}
        <PillCharacter d={P5} f={lf} x={960} y={900} scale={0.95} act={{ seed: 499, expr: [[0, "neutral"], [150, "scheming"]], gest: [[0, "rest"]], look: [[0, 0, 0.1]] }} />
        {ring.filter((r) => !r.back).sort((a, b) => a.y - b.y).map(one)}
      </Shot>
    );
  },

  // eight tokens ride the rail to Moscow
  s50: (lf, { dur }) => {
    const center: [number, number] = [34, 57.5];
    const scale = 3800;
    const S = mapTable(lf, "mt50", {
      center, scale,
      extra: (pr) => {
        const a = pr(PLACE.leningrad), b = pr(PLACE.moscow);
        const mid = [(a[0] + b[0]) / 2 + 60, (a[1] + b[1]) / 2];
        const at = (u: number) => [(1 - u) * (1 - u) * a[0] + 2 * (1 - u) * u * mid[0] + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * (1 - u) * u * mid[1] + u * u * b[1]];
        return (
          <g>
            <path d={`M${a[0]},${a[1]} Q${mid[0]},${mid[1]} ${b[0]},${b[1]}`} stroke="#3A2A1E" strokeWidth={14} fill="none" />
            <path d={`M${a[0]},${a[1]} Q${mid[0]},${mid[1]} ${b[0]},${b[1]}`} stroke="#F4EBD9" strokeWidth={6} strokeDasharray="18 18" fill="none" />
            <circle cx={a[0]} cy={a[1]} r={18} fill={P.stampRed} />
            <g transform={`translate(${b[0]},${b[1]})`}>
              <circle r={22} fill={P.stampRed} />
              <path d="M0,-50 L9,-26 L34,-26 L14,-11 L21,13 L0,-1 L-21,13 L-14,-11 L-34,-26 L-9,-26 Z" fill="#D9B45A" transform="translate(0,-30) scale(0.8)" />
            </g>
            <Word x={a[0] - 30} y={a[1] - 40} text="saint petersburg" size={40} color="#3A2A1E" anchor="end" />
            <Word x={b[0] + 40} y={b[1] + 14} text="moscow" size={40} color="#3A2A1E" anchor="start" />
            {Array.from({ length: 8 }, (_, i) => {
              const u = clamp((lf - 10 - i * 7) / (dur - 40));
              const p = at(E.inOutSine(u));
              return (
                <g key={i} transform={`translate(${p[0]},${p[1]})`}>
                  <ellipse cx={4} cy={30} rx={22} ry={7} fill="#000" opacity={0.3} />
                  <path d="M-16,28 Q-16,-4 0,-4 Q16,-4 16,28 Z" fill={i % 2 ? P.grey : P.navy} />
                  <circle cx={0} cy={-18} r={14} fill={i % 2 ? P.grey : P.navy} />
                </g>
              );
            })}
          </g>
        );
      },
    });
    const k = drift(dur, [900, 460, 1.0], [1060, 640, 1.08]);
    return <Shot f={lf} k={k} id="mt50" bg={S.bg} far={S.far} back={S.back} mid={S.mid} />;
  },

  // the same eight, older, at senior doors
  "s50.still": (lf, { dur }) => {
    const doors = [200, 800, 1400, 2000, 2600, 3200];
    const S = corridor(lf, "cr50", { arches: doors });
    const k = drift(dur, [1100, 600, 1.3], [1500, 600, 1.3], E.inOutSine);
    const older = (d: typeof COLLEAGUE, i: number) => ({ ...d, id: `${d.id}-old${i}`, hairColor: P.hairGrey, brow: "#8E8880" });
    const des = [COLLEAGUE, OFFICIAL, OFFICER_GREY, STASI, COLLEAGUE, OFFICIAL, OFFICER_GREY, STASI];
    return (
      <Shot f={lf} k={k} id="cr50" bg={S.bg} far={S.far} back={S.back} mid={S.mid} near={S.near} fg={S.fg} air={<Motes2 f={lf} n={24} o={0.3} />}>
        {des.slice(0, 6).map((d, i) => (
          <PillCharacter key={i} d={older(d, i)} f={lf} x={doors[i] + 220} y={940} scale={1.0} facing={-1} act={{ seed: 500 + i, expr: [[0, "neutral"], [40 + i * 30, "proud"]], gest: [[0, "behind"]], look: [[0, -0.5, 0]], turn: [[0, 0.2]] }} />
        ))}
      </Shot>
    );
  },
};

