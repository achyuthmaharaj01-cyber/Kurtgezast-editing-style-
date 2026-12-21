// Chapter 2, origin: Leningrad (sentences 8-22). Memory amber and winter slate.
import React from "react";
import { E, clamp, noise1, rand, shade, spr, tween } from "../../lib/anim";
import { SPR } from "../../style/tokens";
import { Flame } from "../../components/fx/fx";
import { Bicycle } from "../../components/props/biz";
import { Beats } from "./beat";
import { Callout } from "./callout";
import { COACH, FATHER, MOTHER, MOTHER_SIEGE, OFFICER_GREY, P1, P2, P3, RECRUITER, TEEN_OPP, VOTER } from "./cast";
import { Globe, PLACE, gview } from "./globe";
import { CH, P } from "./palette";
import { PillCharacter, pillHead, stroll } from "./rig";
import { Planes, deskTop } from "./sets";
import { kommunalka, OfficeDesk } from "./ch01";
import { Bloom, Embers, Floor, Motes2, Plate, Shot, SnowFall, Sheet, StampMark, TallWindow, VGrad, Wall, Word, YearCard, drift, path, shaken, zAt } from "./shot";
import { Citizen, InsertHand } from "./things";

const O = CH.origin;

// ------------------------------------------------------------------ sets
/** 1950s Leningrad embankment in winter. */
const leningrad = (f: number, id: string): Planes => ({
  bg: O.slate,
  far: (
    <g>
      <VGrad id={`${id}-sky`} y={-1400} h={2600} top="#8C9BB0" bottom={O.frost} />
      {/* golden spire, domes, chimneys with smoke */}
      <g transform="translate(1320,620)">
        <rect x={-90} y={-220} width={180} height={220} fill="#E6D3A6" />
        <rect x={-50} y={-320} width={100} height={110} fill="#E6D3A6" />
        <path d="M-30,-320 L0,-760 L30,-320 Z" fill={O.amber} />
        <circle cx={0} cy={-770} r={8} fill={O.amber} />
      </g>
      {[200, 520, 1800, 2200].map((x, i) => (
        <g key={i}>
          <rect x={x} y={420 + (i % 2) * 40} width={36} height={220} fill="#7E8796" />
          {Array.from({ length: 6 }, (_, k) => {
            const t = ((f * 0.6 + k * 40) % 240) / 240;
            return <circle key={k} cx={x + 18 + t * 120 + 14 * Math.sin(t * 6 + i)} cy={420 + (i % 2) * 40 - t * 300} r={20 + t * 50} fill="#DDE3EA" opacity={0.45 * (1 - t)} />;
          })}
        </g>
      ))}
    </g>
  ),
  back: (
    <g>
      {/* neoclassical facades across the river */}
      {Array.from({ length: 9 }, (_, i) => {
        const x = -800 + i * 480;
        const c = ["#E8CF8E", "#B9CBB0", "#E7B7A0", "#D9D3C3", "#E8CF8E", "#A9BFCF"][i % 6];
        return (
          <g key={i}>
            <rect x={x} y={470} width={460} height={260} fill={c} />
            <rect x={x} y={455} width={460} height={20} fill={shade(c, -0.2)} />
            {Array.from({ length: 6 }, (_, k) => (
              <g key={k}>
                <rect x={x + 30 + k * 72} y={510} width={36} height={56} rx={4} fill={shade(c, -0.35)} />
                <rect x={x + 30 + k * 72} y={600} width={36} height={56} rx={4} fill={shade(c, -0.35)} />
                {i % 3 === 0 && <rect x={x + 22 + k * 72} y={490} width={8} height={240} fill="#F4F0E6" opacity={0.7} />}
              </g>
            ))}
            <rect x={x} y={470} width={460} height={10} fill="#F4F6F8" />
          </g>
        );
      })}
      {/* river ice */}
      <rect x={-1200} y={730} width={4600} height={170} fill="#D7E2EC" />
      {Array.from({ length: 16 }, (_, i) => <path key={i} d={`M${-1200 + i * 300},${760 + (i % 3) * 40} l${140 + 60 * rand(i, 2)},${10 - 20 * rand(i, 3)}`} stroke="#B8C8D8" strokeWidth={4} />)}
    </g>
  ),
  mid: (
    <g>
      {/* embankment street and the tram */}
      <rect x={-1200} y={900} width={4600} height={600} fill="#C9CFD6" />
      <rect x={-1200} y={890} width={4600} height={14} fill="#8E97A4" />
      {[0, 1].map((r) => <rect key={r} x={-1200} y={950 + r * 28} width={4600} height={5} fill="#7E8796" />)}
      <g transform={`translate(${2300 - f * 2.2},960)`}>
        <rect x={-260} y={-200} width={520} height={190} rx={26} fill={O.red} />
        <rect x={-260} y={-110} width={520} height={20} fill="#E8CF8E" />
        {Array.from({ length: 6 }, (_, k) => <rect key={k} x={-235 + k * 80} y={-180} width={60} height={60} rx={8} fill="#FFE2A0" opacity={0.9} />)}
        <rect x={-6} y={-320} width={6} height={130} fill="#3A3E46" transform="rotate(20)" />
        {[-170, 170].map((wx) => <circle key={wx} cx={wx} cy={-6} r={22} fill="#2A2E36" />)}
      </g>
      <path d="M-1200,640 L3400,640" stroke="#3A3E46" strokeWidth={2} />
    </g>
  ),
  fg: (
    <g>
      {/* iron railing and a lamp post */}
      <rect x={-1200} y={1120} width={4600} height={14} fill="#2A2E36" />
      {Array.from({ length: 50 }, (_, i) => <rect key={i} x={-1200 + i * 100} y={1120} width={8} height={300} fill="#2A2E36" />)}
      {Array.from({ length: 50 }, (_, i) => <circle key={`c${i}`} cx={-1150 + i * 100} cy={1190} r={26} fill="none" stroke="#2A2E36" strokeWidth={7} />)}
      <g transform="translate(1900,1400)">
        <rect x={-14} y={-1000} width={28} height={1000} fill="#2A2E36" />
        <path d="M0,-980 Q80,-1060 150,-990" stroke="#2A2E36" strokeWidth={14} fill="none" />
        <path d="M120,-990 L180,-990 L170,-940 L130,-940 Z" fill="#2A2E36" />
        <Bloom id={`${id}-lmp`} x={150} y={-930} r={120} color="#FFE2A0" o={0.4} />
      </g>
    </g>
  ),
});

/** Paper flashback stage: sepia-slate layers and a torn-paper vignette. */
const flashback = (f: number, id: string, opt: { night?: number; sun?: number } = {}): Planes => {
  const { night = 0, sun = 1 } = opt;
  const top = night ? "#2E3442" : "#D9CDB4";
  const bot = night ? "#56607A" : "#EFE6D2";
  return {
    bg: top,
    far: (
      <g>
        <VGrad id={`${id}-sky`} y={-800} h={2400} top={top} bottom={bot} />
        {sun > 0 && !night && Array.from({ length: 16 }, (_, i) => {
          const a = (i / 16) * Math.PI * 2 + f / 900;
          return <path key={i} d={`M960,560 L${960 + Math.cos(a) * 2400},${560 + Math.sin(a) * 2400} L${960 + Math.cos(a + 0.12) * 2400},${560 + Math.sin(a + 0.12) * 2400} Z`} fill="#FFFFFF" opacity={0.12 * sun} />;
        })}
      </g>
    ),
    back: (
      <g>
        {[0, 1, 2].map((i) => (
          <path key={i} d={`M-1400,${300 + i * 90} ${Array.from({ length: 22 }, (_, k) => `Q${-1300 + k * 230},${250 + i * 90 - 60 * rand(k, i + 3)} ${-1200 + k * 230},${300 + i * 90}`).join(" ")} L3400,1600 L-1400,1600 Z`} fill={night ? shade("#3E4658", i * 0.05) : shade("#C9BBA0", -i * 0.06)} opacity={0.8} />
        ))}
      </g>
    ),
    fg: (
      <g>
        {/* torn paper vignette */}
        <path
          fillRule="evenodd"
          fill={night ? "#1C1F28" : "#6E5A44"}
          d={`M-1400,-1000 L3400,-1000 L3400,2200 L-1400,2200 Z M-60,40 ${Array.from({ length: 20 }, (_, k) => `L${-60 + k * 104},${30 + 20 * rand(k, 5)}`).join(" ")} L2000,40 ${Array.from({ length: 12 }, (_, k) => `L${1990 - 20 * rand(k, 6)},${40 + k * 88}`).join(" ")} L1980,1060 ${Array.from({ length: 20 }, (_, k) => `L${1980 - k * 104},${1050 + 20 * rand(k, 7)}`).join(" ")} L-60,1060 ${Array.from({ length: 12 }, (_, k) => `L${-50 + 20 * rand(k, 8)},${1060 - k * 88}`).join(" ")} Z`}
          opacity={0.85}
        />
      </g>
    ),
  };
};

export const factory = (f: number, id: string): Planes => ({
  bg: "#3A2E26",
  far: (
    <g>
      <rect x={-1200} y={-800} width={4600} height={2400} fill="#5A4A3E" />
      {/* sawtooth roof windows */}
      {Array.from({ length: 10 }, (_, i) => (
        <g key={i}>
          <path d={`M${-800 + i * 420},40 L${-800 + i * 420},-160 L${-480 + i * 420},40 Z`} fill="#E8DCC0" opacity={0.85} />
          <path d={`M${-800 + i * 420},40 L${-640 + i * 420},40 L${-640 + i * 420 + 400},1100 L${-800 + i * 420 + 200},1100 Z`} fill="#FFE9C2" opacity={0.08} />
        </g>
      ))}
    </g>
  ),
  back: (
    <g>
      <Wall id={`${id}-w`} y0={60} floor={880} color="#8C5A44" kind="brick" />
      {/* gantry crane */}
      <rect x={-1200} y={120} width={4600} height={40} fill="#4A4038" />
      <g transform={`translate(${900 + 200 * Math.sin(f / 200)},160)`}>
        <rect x={-50} y={0} width={100} height={60} fill="#C9A227" />
        <rect x={-3} y={60} width={6} height={220} fill="#2A2420" />
        <path d="M-20,280 Q0,320 20,280" stroke="#2A2420" strokeWidth={8} fill="none" />
      </g>
    </g>
  ),
  mid: (
    <g>
      <Floor id={`${id}-f`} y={880} color="#6E6258" kind="concrete" />
      {/* second lathe line in the back */}
      {[200, 1500, 2600].map((x, i) => (
        <g key={i} transform={`translate(${x},880)`}>
          <rect x={-200} y={-160} width={400} height={160} fill="#5E6B5A" />
          <rect x={-220} y={-200} width={440} height={50} fill="#6E7B6A" />
          <circle cx={-140} cy={-175} r={30} fill="#3A4038" />
        </g>
      ))}
    </g>
  ),
  fg: (
    <g>
      <g transform={`rotate(${2 * Math.sin(f / 60)},1700,-400)`}>
        {Array.from({ length: 16 }, (_, i) => <ellipse key={i} cx={1700} cy={-400 + i * 50} rx={16} ry={26} fill="none" stroke="#2A2420" strokeWidth={10} />)}
        <path d="M1680,400 Q1700,460 1720,400" stroke="#2A2420" strokeWidth={14} fill="none" />
      </g>
      <rect x={-400} y={1000} width={600} height={300} rx={10} fill="#6B4A33" />
      <rect x={-400} y={1000} width={600} height={30} fill="#8A5E3E" />
    </g>
  ),
});

const Lathe: React.FC<{ f: number; s?: number }> = ({ f, s = 1 }) => (
  <g transform={`scale(${s})`}>
    <rect x={-300} y={-260} width={600} height={60} rx={8} fill="#6E7B6A" />
    <rect x={-280} y={-200} width={70} height={200} fill="#5E6B5A" />
    <rect x={210} y={-200} width={70} height={200} fill="#5E6B5A" />
    <rect x={-300} y={-380} width={160} height={130} rx={10} fill="#7E8B7A" />
    <rect x={-140} y={-330} width={340} height={30} rx={14} fill="#B9BFC4" />
    {Array.from({ length: 6 }, (_, i) => <rect key={i} x={-130 + ((i * 56 + f * 6) % 330)} y={-330} width={6} height={30} fill="#8E949A" />)}
    <rect x={180} y={-360} width={100} height={110} rx={8} fill="#7E8B7A" />
  </g>
);

const dojo = (f: number, id: string): Planes => ({
  bg: "#5A4A3E",
  far: (
    <g>
      <rect x={-1200} y={-800} width={4600} height={2400} fill="#EFE6D2" />
      {Array.from({ length: 6 }, (_, i) => (
        <g key={i}>
          <rect x={-600 + i * 560} y={-100} width={300} height={300} fill="#DCE8F2" />
          <rect x={-600 + i * 560 + 146} y={-100} width={8} height={300} fill="#C9BBA0" />
          <path d={`M${-600 + i * 560},200 L${-300 + i * 560},200 L${-100 + i * 560},1100 L${-500 + i * 560},1100 Z`} fill="#FFF4DC" opacity={0.18} />
        </g>
      ))}
    </g>
  ),
  back: (
    <g>
      <rect x={-1200} y={260} width={4600} height={640} fill="#C9B48E" />
      {/* wall bars */}
      {Array.from({ length: 3 }, (_, b) => (
        <g key={b} transform={`translate(${-500 + b * 1500},280)`}>
          <rect x={0} y={0} width={10} height={620} fill="#8A5E3E" />
          <rect x={240} y={0} width={10} height={620} fill="#8A5E3E" />
          {Array.from({ length: 12 }, (_, k) => <rect key={k} x={0} y={30 + k * 50} width={250} height={8} rx={4} fill="#A87650" />)}
        </g>
      ))}
      {/* climbing rope */}
      <path d={`M1300,-200 Q${1300 + 20 * Math.sin(f / 50)},300 ${1300 + 30 * Math.sin(f / 50)},820`} stroke="#B89B6A" strokeWidth={16} fill="none" />
      {/* pennant bunting (plain colours, no text) */}
      <path d="M-1200,300 Q960,380 3400,300" stroke="#6E4E3A" strokeWidth={3} fill="none" />
      {Array.from({ length: 30 }, (_, k) => {
        const x = -1150 + k * 150;
        const y = 300 + 80 * Math.sin(((x + 1200) / 4600) * Math.PI) * 0.95;
        return <path key={k} d={`M${x - 26},${y} L${x + 26},${y} L${x},${y + 56 + 4 * Math.sin(f / 20 + k)} Z`} fill={[O.red, "#2F5D8A", O.amber, "#F4F0E6"][k % 4]} />;
      })}
    </g>
  ),
  mid: (
    <g>
      <Floor id={`${id}-f`} y={900} color="#A87650" kind="boards" />
      {/* tatami */}
      <path d="M-200,930 L2120,930 L2400,1240 L-480,1240 Z" fill="#8FA86E" />
      <path d="M-200,930 L2120,930 L2140,950 L-220,950 Z" fill="#7A9460" />
      {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M${-200 + i * 464},930 L${-480 + i * 576},1240`} stroke="#7A9460" strokeWidth={3} />)}
    </g>
  ),
  fg: (
    <g>
      {/* rolled mats and a bench */}
      <g transform="translate(-60,1160)">
        {[0, 1, 2].map((i) => <ellipse key={i} cx={i * 160} cy={-90} rx={80} ry={90} fill={["#6E8E5A", "#2F5D8A", "#6E8E5A"][i]} />)}
        {[0, 1, 2].map((i) => <ellipse key={`h${i}`} cx={i * 160} cy={-90} rx={30} ry={36} fill={shade(["#6E8E5A", "#2F5D8A", "#6E8E5A"][i], -0.25)} />)}
      </g>
      <rect x={1700} y={1100} width={700} height={40} rx={10} fill="#8A5E3E" />
      <rect x={1760} y={1140} width={30} height={200} fill="#6E4E3A" />
      <rect x={2300} y={1140} width={30} height={200} fill="#6E4E3A" />
    </g>
  ),
});

const cinema = (f: number, id: string, opt: { screen?: number } = {}): Planes => {
  const { screen = 1 } = opt;
  const flick = 0.93 + 0.07 * noise1(f / 10, 4);
  return {
    bg: "#121018",
    far: (
      <g>
        <rect x={-1200} y={-800} width={4600} height={2400} fill="#1A1622" />
        {/* the screen with the spy silhouette */}
        <rect x={310} y={40} width={1300} height={640} fill="#3A3448" />
        <rect x={330} y={60} width={1260} height={600} fill="#D8D2C2" opacity={0.85 * flick * screen} />
        <g transform="translate(980,640)" opacity={0.9}>
          <path d="M-120,0 L-100,-260 Q-60,-300 0,-300 Q60,-300 100,-260 L120,0 Z" fill="#26222C" />
          <ellipse cx={0} cy={-340} rx={58} ry={62} fill="#26222C" />
          <ellipse cx={0} cy={-388} rx={110} ry={18} fill="#26222C" />
          <path d="M-60,-392 Q-58,-460 0,-462 Q58,-460 60,-392 Z" fill="#26222C" />
          <path d="M-100,-250 L-160,-80 M100,-250 L170,-120" stroke="#26222C" strokeWidth={46} strokeLinecap="round" />
        </g>
        <path d="M300,500 Q960,420 1620,520 L1620,680 L300,680 Z" fill="#9AA0A8" opacity={0.2} />
        {/* curtains */}
        <path d="M180,-200 L340,-200 Q300,300 350,760 L180,760 Z" fill="#6A1E24" />
        <path d="M1740,-200 L1580,-200 Q1620,300 1570,760 L1740,760 Z" fill="#6A1E24" />
      </g>
    ),
    back: (
      <g>
        {/* projector beam (from behind and above the audience) */}
        <path d={`M2200,-200 L330,60 L1590,660 Z`} fill="#F4EBD9" opacity={0.08 * flick * screen} />
        <Motes2 f={f} n={50} seed={8} x0={600} x1={2200} y0={-100} y1={600} o={0.5 * screen} />
      </g>
    ),
  };
};

/** a row of seated cinema-goers seen from behind (heads and shoulders) */
const SeatRow: React.FC<{ y: number; x0: number; n: number; dx: number; s?: number; f: number; seed?: number; skip?: number[] }> = ({ y, x0, n, dx, s = 1, f, seed = 1, skip = [] }) => (
  <g>
    {Array.from({ length: n }, (_, i) => {
      if (skip.includes(i)) return null;
      const x = x0 + i * dx;
      const hc = ["#3A2C25", "#6B4A33", "#2B2A30", "#8E8880", "#5A4A3E"][(i + seed) % 5];
      return (
        <g key={i} transform={`translate(${x},${y + 2 * noise1(f / 60 + i, seed)}) scale(${s})`}>
          <path d="M-70,0 Q-70,-80 0,-84 Q70,-80 70,0 Z" fill={["#4A3A4A", "#3A3E47", "#4A4038"][(i + seed) % 3]} />
          <ellipse cx={0} cy={-120} rx={46} ry={50} fill={hc} />
        </g>
      );
    })}
  </g>
);
const SeatBacks: React.FC<{ y: number; x0: number; n: number; dx: number; s?: number; color?: string }> = ({ y, x0, n, dx, s = 1, color = "#2A1A22" }) => (
  <g>
    {Array.from({ length: n }, (_, i) => (
      <g key={i} transform={`translate(${x0 + i * dx},${y}) scale(${s})`}>
        <path d="M-80,200 L-80,-60 Q-80,-110 0,-112 Q80,-110 80,-60 L80,200 Z" fill={color} />
        <path d="M-70,-60 Q-70,-100 0,-102 Q70,-100 70,-60 Z" fill={shade(color, 0.12)} />
      </g>
    ))}
  </g>
);

const lgdOffice = (f: number, id: string): Planes => ({
  bg: "#3A3E46",
  far: (
    <g>
      <VGrad id={`${id}-sky`} y={-300} h={1300} top="#9AA4B0" bottom="#C3CAD3" />
      {Array.from({ length: 6 }, (_, i) => <rect key={i} x={-400 + i * 500} y={260 + (i % 2) * 40} width={420} height={900} fill="#8A93A0" />)}
    </g>
  ),
  back: (
    <g>
      <path fillRule="evenodd" fill="#8A939E" d={`M-1200,-700 L3400,-700 L3400,900 L-1200,900 Z ${[300, 1300, 2300].map((x) => `M${x},120 L${x + 420},120 L${x + 420},560 L${x},560 Z`).join(" ")}`} />
      {[300, 1300, 2300].map((x) => (
        <g key={x}>
          <rect x={x - 12} y={108} width={444} height={464} fill="none" stroke="#6E7680" strokeWidth={24} />
          <rect x={x + 206} y={120} width={8} height={440} fill="#6E7680" />
          <rect x={x - 30} y={572} width={480} height={20} fill="#6E7680" />
        </g>
      ))}
      <rect x={-1200} y={600} width={4600} height={300} fill="#7A838E" />
      {/* wall clock and map */}
      <g transform="translate(900,240)">
        <circle r={60} fill="#E7E3DA" />
        <circle r={60} fill="none" stroke="#3A3E46" strokeWidth={9} />
        <rect x={-3} y={-44} width={6} height={44} fill="#1E2330" transform={`rotate(${f * 0.6})`} />
        <rect x={-3} y={-30} width={6} height={30} fill="#1E2330" transform="rotate(60)" />
      </g>
      <rect x={1800} y={200} width={360} height={260} fill="#D9D0BE" />
      <path d="M1830,300 Q1900,240 1980,300 T2130,280 L2130,430 L1830,430 Z" fill="#C9B48E" />
    </g>
  ),
  mid: <Floor id={`${id}-f`} y={900} color="#6B6660" kind="tile" />,
});

/** a small desk in perspective-free front view with a typewriter */
const SmallDesk: React.FC<{ f: number; seed?: number; glint?: number }> = ({ f, seed = 1, glint = 0 }) => (
  <g>
    <rect x={-170} y={-150} width={340} height={22} rx={4} fill="#6E5A4A" />
    <rect x={-160} y={-128} width={320} height={128} fill="#5A4A3E" />
    <rect x={-70} y={-210} width={140} height={60} rx={8} fill="#3A3E46" />
    <rect x={-60} y={-232} width={120} height={30} rx={6} fill={P.paper} />
    {Array.from({ length: 3 }, (_, k) => <rect key={k} x={-150 + k * 4} y={-160 - k * 6} width={70} height={8} fill={P.paperShade} />)}
    {glint > 0 && <Bloom id={`gl-${seed}`} x={0} y={-60} r={90} color="#F4D35E" o={0.5 * glint * (0.6 + 0.4 * Math.sin(f / 9))} />}
  </g>
);

/** The long red-and-white university facade on the Neva. */
const university = (f: number, id: string, opt: { dusk?: number } = {}): Planes => {
  const dusk = opt.dusk ?? 0;
  return {
    bg: "#9AB0C4",
    far: (
      <g>
        <VGrad id={`${id}-sky`} y={-900} h={1900} top={dusk ? "#6F7F95" : "#9DB6CC"} bottom={dusk ? "#E0A458" : "#E4ECF2"} />
        {Array.from({ length: 4 }, (_, i) => {
          const x = ((i * 600 + f * (1 + i * 0.3)) % 2800) - 400;
          const fl = Math.sin(f / 6 + i);
          return <path key={i} d={`M${x - 20},${120 + i * 40 - fl * 8} Q${x - 8},${110 + i * 40} ${x},${120 + i * 40} Q${x + 8},${110 + i * 40} ${x + 20},${120 + i * 40 - fl * 8}`} stroke="#F4F6F8" strokeWidth={4} fill="none" />;
        })}
      </g>
    ),
    back: (
      <g>
        <rect x={-1200} y={160} width={4600} height={700} fill="#B4473E" />
        <rect x={-1200} y={140} width={4600} height={30} fill="#EDE6DA" />
        <rect x={-1200} y={460} width={4600} height={18} fill="#EDE6DA" />
        {Array.from({ length: 40 }, (_, i) => (
          <g key={i}>
            <rect x={-1180 + i * 120} y={170} width={22} height={690} fill="#EDE6DA" />
            <rect x={-1130 + i * 120} y={240} width={46} height={150} rx={4} fill="#3A3E46" />
            <rect x={-1130 + i * 120} y={240} width={46} height={18} fill="#EDE6DA" />
            <rect x={-1130 + i * 120} y={560} width={46} height={150} rx={4} fill="#3A3E46" />
          </g>
        ))}
      </g>
    ),
    mid: (
      <g>
        {/* steps */}
        {[0, 1, 2, 3].map((i) => <rect key={i} x={-1200} y={860 + i * 40} width={4600} height={40} fill={shade("#C9BBA0", -i * 0.05)} />)}
        <rect x={-1200} y={1020} width={4600} height={500} fill="#A8A29A" />
      </g>
    ),
    fg: (
      <g>
        <path d="M-300,-200 C-100,0 0,200 -60,500 M-200,-100 C0,-20 120,-60 240,-140" stroke="#3A2E26" strokeWidth={22} fill="none" strokeLinecap="round" />
        {Array.from({ length: 14 }, (_, i) => <ellipse key={i} cx={-200 + rand(i, 3) * 440} cy={-180 + rand(i, 4) * 400} rx={50} ry={34} fill={dusk ? "#8C6A3E" : "#6E8E5A"} opacity={0.9} />)}
      </g>
    ),
  };
};

// ------------------------------------------------------------------ beats
export const CH02: Beats = {
  // fly-in to Leningrad
  s8: (lf, { dur, T }) => {
    const v = gview(lf, [[0, 70, 50, 420], [Math.round(dur * 0.85), PLACE.leningrad[0], PLACE.leningrad[1] - 1.2, 3600]]);
    const tS = T.find(8, "Saint");
    return (
      <Globe f={lf} {...v} id="g-s8" edge={0.6} pins={[{ at: PLACE.leningrad, t: Math.round(dur * 0.45), label: "leningrad", label2: "saint petersburg", t2: tS, flag: "su", side: 1 }]} />
    );
  },

  // the embankment, a boy with a sled
  "s8.with": (lf, { dur, T }) => {
    const S = leningrad(lf, "ln8");
    const k = path([[0, 960, 240, 1.0], [Math.round(dur * 0.7), 900, 560, 1.12, E.inOutSine], [dur, 880, 580, 1.15, E.inOutSine]]);
    const boy = stroll(lf, 0, dur + 80, 1200, 700, 60);
    const tV = T.find(8, "Vladimir");
    const sc = 0.55;
    const hd = pillHead(P1, boy.x, 1060, sc);
    return (
      <Shot f={lf} k={k} id="ln8" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg} air={<SnowFall f={lf} n={90} seed={3} />}>
        {[[200, 3, -1], [1600, 6, 1], [1780, 8, 1]].map(([x, v, fc], i) => {
          const w = stroll(lf, 0, 2000, x, x + fc * 600, 80);
          return <PillCharacter key={i} d={VOTER(v)} f={lf} x={w.x} y={1000} scale={0.5} facing={fc as 1 | -1} walk={w.walk} act={{ seed: 80 + i, expr: [[0, "neutral"]] }} />;
        })}
        {/* the sled on a rope */}
        <g transform={`translate(${boy.x + 120},1062)`}>
          <path d={`M-110,-40 Q-60,-10 -10,-20`} stroke="#5A3B2A" strokeWidth={3} fill="none" />
          <rect x={-10} y={-26} width={110} height={16} rx={6} fill="#A33B33" />
          <path d="M-14,-6 L104,-6 Q118,-6 116,-18" stroke="#3A3E46" strokeWidth={5} fill="none" />
        </g>
        <PillCharacter d={P1} f={lf} x={boy.x} y={1060} scale={sc} facing={-1} walk={boy.walk} act={{ seed: 81, expr: [[0, "earnest"]], gest: [[0, "point"]], look: [[0, -0.4, 0.2]] }} />
        <Callout f={lf} at={tV} text="vladimir putin" x={hd.wx} y={hd.wy} r={hd.r} side={1} z={zAt(k, tV)} tone="dark" size={54} />
      </Shot>
    );
  },

  // the birth certificate
  s9: (lf, { dur, T }) => {
    const S = deskTop(lf, "dt9", { wood: "#9C6B3E", leather: "#9C6B3E" });
    const k = drift(dur, [960, 560, 1.05], [960, 540, 1.2]);
    const tO = T.find(9, "October");
    const stamp = spr(lf, tO - 4, SPR.snap);
    const smooth = Math.sin(lf / 18) * 60;
    return (
      <Shot f={lf} k={k} id="dt9" bg={S.bg} far={S.far} back={S.back}>
        <g transform="translate(600,170) rotate(-3)">
          <rect x={8} y={12} width={700} height={760} fill={P.contact} opacity={0.25} />
          <rect width={700} height={760} fill={O.cream} />
          <rect x={24} y={24} width={652} height={712} fill="none" stroke={O.amber} strokeWidth={6} />
          <rect x={40} y={40} width={620} height={680} fill="none" stroke={O.amber} strokeWidth={2} />
          {Array.from({ length: 9 }, (_, i) => <rect key={i} x={90} y={200 + i * 52} width={i % 3 === 2 ? 300 : 520} height={8} rx={4} fill={shade(O.cream, -0.3)} />)}
          <circle cx={350} cy={110} r={46} fill="none" stroke={O.red} strokeWidth={5} />
          <path d="M350,80 L358,104 L382,104 L362,118 L370,142 L350,128 L330,142 L338,118 L318,104 L342,104 Z" fill={O.red} />
          <g transform={`translate(370,640) scale(${0.6 + 0.4 * stamp})`} opacity={clamp(stamp * 1.4)}>
            <StampMark text="7 october 1952" w={520} size={50} rot={-6} />
          </g>
        </g>
        {/* knitted baby cap */}
        <g transform="translate(1500,700)">
          <path d="M-150,40 Q-150,-150 0,-160 Q150,-150 150,40 Z" fill="#E7B7C4" />
          {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M${-130 + i * 52},30 L${-120 + i * 52},-110`} stroke="#D39AA9" strokeWidth={8} />)}
          <rect x={-160} y={20} width={320} height={50} rx={20} fill="#D39AA9" />
          <circle cx={0} cy={-170} r={32} fill="#F2D0D8" />
        </g>
        <InsertHand x={1100 + smooth} y={760} rot={-28} sleeve={O.wood} cuff={O.cream} skin={P.skinFair} shape="flat" s={0.85} />
      </Shot>
    );
  },

  // calendar 1945 -> 1952 over a rebuilt window
  "s9.seven": (lf, { dur }) => {
    const S = flashback(lf, "fb9");
    const k = drift(dur, [960, 540, 1.05], [990, 520, 1.12]);
    const years = [1945, 1946, 1947, 1948, 1949, 1950, 1951, 1952];
    const step = (dur - 50) / (years.length - 1);
    const idx = Math.min(years.length - 1, Math.max(0, Math.floor((lf - 10) / step)));
    const peel = clamp(((lf - 10) % step) / 12);
    return (
      <Shot f={lf} k={k} id="fb9" bg={S.bg} far={S.far} back={S.back} fg={S.fg}>
        {/* faded fireworks */}
        {[0, 1, 2].map((i) => {
          const t = ((lf + i * 50) % 120) / 120;
          return (
            <g key={i} transform={`translate(${520 + i * 440},${220 + (i % 2) * 80})`} opacity={0.35 * (1 - t)}>
              {Array.from({ length: 12 }, (_, j) => {
                const a = (j / 12) * Math.PI * 2;
                return <circle key={j} cx={Math.cos(a) * 140 * t} cy={Math.sin(a) * 140 * t + 40 * t * t} r={6} fill={["#E0A458", "#A33B33", "#F2E3C6"][i]} />;
              })}
            </g>
          );
        })}
        <TallWindow id="fb9w" x={1060} y={330} w={420} h={520} frame="#E9E2D3" view={<rect width={420} height={520} fill="#C9D3DE" />} cols={2} rows={3} />
        <rect x={1000} y={300} width={540} height={620} fill="none" stroke="#C9BBA0" strokeWidth={16} opacity={0.5} />
        <g transform="translate(560,320)">
          <YearCard year={String(years[Math.min(years.length - 1, idx + 1)])} w={320} h={360} color={O.red} />
          {idx < years.length - 1 && (
            <g transform={`translate(0,${-peel * 40}) rotate(${-peel * 70},0,0)`} opacity={1 - clamp((peel - 0.55) / 0.45)}>
              <YearCard year={String(years[idx])} w={320} h={360} color={O.red} />
            </g>
          )}
        </g>
      </Shot>
    );
  },

  // the family at the kitchen table: a tank's shadow
  s10: (lf, { dur }) => {
    const S = kommunalka(lf, "km10", { warm: 0.7 });
    const r = S.rooms[3];
    const k = drift(dur, [r.x + 330, r.y + 230, 2.4], [r.x + 330, r.y + 240, 2.6]);
    const fy = r.y + 384;
    const tank = tween(lf, 0, dur, -500, 400, (t: number) => t);
    return (
      <Shot f={lf} k={k} id="km10" bg={S.bg} far={S.far} back={S.back} mid={S.mid}>
        <g opacity={0.7} transform={`translate(${r.x + 200 + tank},${r.y + 190})`}>
          <rect x={-200} y={0} width={400} height={110} rx={30} fill="#1E1A22" />
          <rect x={-90} y={-70} width={200} height={80} rx={20} fill="#1E1A22" />
          <rect x={100} y={-50} width={260} height={24} fill="#1E1A22" />
        </g>
        <rect x={r.x} y={r.y} width={620} height={400} fill="#6F7F95" opacity={0.25 * clamp(lf / 60)} />
        <PillCharacter d={FATHER} f={lf} x={r.x + 200} y={fy} scale={0.6} sit={1} act={{ seed: 101, expr: [[0, "sad"]], gest: [[0, "clasp"]], look: [[0, 0.1, 0.6]] }} />
        <PillCharacter d={MOTHER} f={lf} x={r.x + 440} y={fy} scale={0.6} sit={1} act={{ seed: 102, expr: [[0, "sad"]], gest: [[0, "clasp"]], look: [[0, -0.1, 0.6]] }} />
        <g transform={`translate(${r.x + 320},${fy - 46})`}>
          <rect x={-200} y={-8} width={400} height={16} rx={6} fill="#8A5E3E" />
          <rect x={-180} y={8} width={14} height={40} fill="#6E4E3A" />
          <rect x={166} y={8} width={14} height={40} fill="#6E4E3A" />
          <rect x={-40} y={-30} width={40} height={24} rx={6} fill="#E8E2D6" />
          <rect x={30} y={-24} width={60} height={18} rx={6} fill="#C9B48E" />
        </g>
      </Shot>
    );
  },

  // father at the lathe
  s11: (lf, { dur }) => {
    const S = factory(lf, "fc11");
    const k = drift(dur, [760, 560, 1.05], [1100, 560, 1.1]);
    return (
      <Shot f={lf} k={k} id="fc11" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg}
        air={<Embers f={lf} n={30} x0={900} x1={1300} y0={500} y1={800} color="#FFC870" />}>
        <g transform="translate(1100,1000)">
          <Lathe f={lf} s={1.1} />
        </g>
        <Bloom id="fc11-sp" x={1190} y={640} r={110} color="#FFC870" o={0.5 + 0.3 * Math.sin(lf / 3)} />
        <PillCharacter d={FATHER} f={lf} x={820} y={1010} scale={1.25} act={{ seed: 111, expr: [[0, "tired"], [120, "earnest"]], gest: [[0, "type"]], look: [[0, 0.8, 0.4]] }} />
      </Shot>
    );
  },

  // the siege: water sled across the frozen river
  s12: (lf, { dur }) => {
    const S = flashback(lf, "fb12", { night: 1 });
    const k = drift(dur, [900, 560, 1.1], [1150, 560, 1.12]);
    const w = stroll(lf, 0, dur + 120, 700, 1300, 70);
    return (
      <Shot f={lf} k={k} id="fb12" bg={S.bg} far={S.far} back={S.back} fg={S.fg} air={<SnowFall f={lf} n={70} seed={9} o={0.6} />}>
        {/* searchlights */}
        {[300, 1500].map((x, i) => {
          const a = 0.5 * Math.sin(lf / 70 + i * 2);
          return <path key={i} d={`M${x},900 L${x + Math.sin(a - 0.08) * 1600},${900 - Math.cos(a - 0.08) * 1600} L${x + Math.sin(a + 0.08) * 1600},${900 - Math.cos(a + 0.08) * 1600} Z`} fill="#DDE4EC" opacity={0.12} />;
        })}
        <rect x={-1200} y={900} width={4600} height={600} fill="#8E9AB0" />
        {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M${-1200 + i * 400},${940 + (i % 3) * 50} l200,8`} stroke="#AAB6C8" strokeWidth={4} />)}
        <g transform={`translate(${w.x - 180},1000)`}>
          <path d="M120,-40 L180,-60" stroke="#3A3E46" strokeWidth={3} />
          <rect x={0} y={-26} width={120} height={14} rx={5} fill="#5A4A3E" />
          <path d="M20,-26 L30,-90 L90,-90 L100,-26 Z" fill="#7E8796" />
          <ellipse cx={60} cy={-90} rx={30} ry={8} fill="#AFC4DC" />
        </g>
        <PillCharacter d={MOTHER_SIEGE} f={lf} x={w.x} y={1000} scale={0.9} walk={w.walk} act={{ seed: 121, expr: [[0, "tired"]], gest: [[0, "rest"]], look: [[0, 0.3, 0.7]] }} tint={["#5A6680", 0.25]} />
      </Shot>
    );
  },

  // two small frames, a candle
  "s12.two": (lf, { dur }) => {
    const S = deskTop(lf, "dt12", { wood: "#6E4E3A", leather: "#6E4E3A", lamp: 0.4, light: "#FFC870" });
    const k = drift(dur, [960, 560, 1.15], [960, 560, 1.25]);
    return (
      <Shot f={lf} k={k} id="dt12" bg={S.bg} far={S.far} back={S.back}>
        <rect x={-1200} y={-800} width={4600} height={2400} fill="#000" opacity={0.35} />
        <Bloom id="dt12-c" x={960} y={560} r={600} color="#FFC870" o={0.45 * (0.9 + 0.1 * Math.sin(lf / 5))} />
        {[640, 1280].map((x, i) => (
          <g key={i} transform={`translate(${x},${470 + i * 20}) rotate(${i ? 4 : -5})`}>
            <rect x={-150} y={-190} width={300} height={380} rx={8} fill="#8A6A3E" />
            <rect x={-120} y={-160} width={240} height={320} fill="#E8DCC0" />
            <ellipse cx={0} cy={-30} rx={56} ry={64} fill="#C9BBA0" />
            <path d="M-100,160 Q-100,50 0,44 Q100,50 100,160 Z" fill="#C9BBA0" />
          </g>
        ))}
        <g transform="translate(960,720)">
          <rect x={-30} y={-160} width={60} height={160} rx={8} fill="#F2E3C6" />
          <Flame x={0} y={-160} s={1.4} f={lf} />
        </g>
        <g transform="translate(1100,820) rotate(-20)">
          <path d="M0,0 Q80,-40 160,-30" stroke="#6B6A45" strokeWidth={8} fill="none" />
          <ellipse cx={175} cy={-20} rx={34} ry={24} fill="#A33B33" opacity={0.85} />
        </g>
      </Shot>
    );
  },

  // the boy weaves through the corridor queue
  s13: (lf, { dur }) => {
    const S = kommunalka(lf, "km13");
    const R = S.rooms;
    const boy = stroll(lf, 0, dur, R[3].x + 120, R[5].x + 300, 70);
    const k = path([[0, boy.x + 200, R[4].y + 220, 1.5], [dur, R[5].x + 300, R[4].y + 220, 1.55, E.inOutSine]]);
    const fy = R[4].y + 384;
    return (
      <Shot f={lf} k={k} id="km13" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg}>
        <g transform={`translate(${R[4].x + 200},${R[4].y + 260}) scale(0.5)`}>
          <Bicycle s={1} color={O.red} />
        </g>
        {[[R[3].x + 400, 2], [R[4].x + 330, 4], [R[4].x + 400, 5], [R[4].x + 480, 7], [R[5].x + 120, 3]].map(([x, v], i) => (
          <PillCharacter key={i} d={VOTER(v)} f={lf} x={x} y={fy} scale={0.6} facing={i % 2 ? 1 : -1} act={{ seed: 131 + i, expr: [[0, i % 2 ? "tired" : "neutral"]], gest: [[0, ["fold", "hold", "clasp", "rest", "hips"][i] as "fold"]], look: [[0, (i % 2 ? 1 : -1) * 0.6, 0.2]] }} />
        ))}
        <PillCharacter d={P1} f={lf} x={boy.x} y={fy + 4} scale={0.64} facing={boy.facing} walk={boy.walk} act={{ seed: 139, expr: [[0, "curious"], [60, "happy"]], look: [[0, 0.8, -0.2], [30, -0.5, -0.4], [55, 0.9, 0], [90, 0.3, -0.5]] }} />
      </Shot>
    );
  },

  // the boy on a stool, knee bouncing
  "s13.small": (lf, { dur }) => {
    const S = kommunalka(lf, "km13b");
    const r = S.rooms[0];
    const fy = r.y + 384;
    const k = drift(dur, [r.x + 420, r.y + 240, 2.4], [r.x + 420, r.y + 250, 2.6]);
    return (
      <Shot f={lf} k={k} id="km13b" bg={S.bg} far={S.far} back={S.back} mid={S.mid}>
        <g transform={`translate(${r.x + 420},${fy})`}>
          <rect x={-46} y={-60} width={92} height={14} rx={6} fill="#8A5E3E" />
          {[-38, 30].map((x) => <rect key={x} x={x} y={-48} width={8} height={48} fill="#6E4E3A" />)}
        </g>
        <PillCharacter d={P1} f={lf} x={r.x + 420} y={fy} scale={0.66} sit={1} fidget={1} act={{ seed: 141, expr: [[0, "curious"], [40, "nervous"]], gest: [[0, "clasp"], [30, "hold"], [60, "clasp"]], look: [[0, -0.8, 0], [14, 0.8, 0], [28, -0.6, -0.3], [44, 0.9, 0.1], [60, -0.4, 0]] }} />
      </Shot>
    );
  },

  // the sports hall: the boy bows on the tatami
  s14: (lf, { dur, T }) => {
    const S = dojo(lf, "dj14");
    const k = path([[0, 960, 380, 1.0], [dur, 960, 600, 1.15, E.inOutSine]]);
    const tb = T.find(14, "sambo");
    const bow = clamp(spr(lf, tb, SPR.settle)) * (1 - clamp((lf - tb - 70) / 30));
    return (
      <Shot f={lf} k={k} id="dj14" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg} air={<Motes2 f={lf} n={40} seed={4} o={0.5} />}>
        <PillCharacter d={COACH} f={lf} x={1450} y={1010} scale={1.05} facing={-1} act={{ seed: 142, expr: [[0, "neutral"], [tb + 40, "proud"]], gest: [[0, "fold"]], look: [[0, -0.7, 0.2]] }} />
        <g transform={`rotate(${bow * 16},880,${1040 - 40})`}>
          <PillCharacter d={P2} f={lf} x={880} y={1040} scale={1.05} act={{ seed: 143, expr: [[0, "earnest"]], gest: [[0, "sides"]], look: [[0, 0.2, 0.4]] }} />
        </g>
      </Shot>
    );
  },

  // hands tying the belt
  s15: (lf, { dur }) => {
    const k = drift(dur, [960, 540, 1.1], [960, 540, 1.2]);
    const pull = clamp(spr(lf, 30, SPR.snap));
    return (
      <Shot f={lf} k={k} id="bt15" bg="#E8E2D6"
        far={<g><rect x={-1200} y={-800} width={4600} height={2400} fill="#EDE8DE" /><Bloom id="bt15b" x={960} y={400} r={900} color="#FFF4DC" o={0.4} /></g>}
        back={
          <g>
            {/* the white jacket front */}
            <rect x={-400} y={-400} width={2700} height={2000} fill={P.giWhite} />
            <path d="M960,-400 L820,1400 M960,-400 L1100,1400" stroke="#D8D3C8" strokeWidth={10} />
            <path d="M700,-400 L960,500 L1220,-400" fill="#E4DFD4" />
          </g>
        }>
        <rect x={-400} y={560} width={2700} height={90} fill={P.beltBlue} />
        <g transform={`translate(960,605)`}>
          <rect x={-70} y={-60} width={140} height={120} rx={30} fill={shade(P.beltBlue, -0.15)} />
          <path d={`M-30,40 L${-120 - pull * 60},${260 + pull * 30}`} stroke={P.beltBlue} strokeWidth={70} strokeLinecap="round" />
          <path d={`M30,40 L${120 + pull * 60},${260 + pull * 30}`} stroke={P.beltBlue} strokeWidth={70} strokeLinecap="round" />
        </g>
        <InsertHand x={840 - pull * 60} y={905 + pull * 30} rot={-10} sleeve={P.giWhite} cuff={P.giWhite} skin={P.skinPale} shape="fist" s={1.1} />
        <InsertHand x={1080 + pull * 60} y={905 + pull * 30} rot={10} sleeve={P.giWhite} cuff={P.giWhite} skin={P.skinPale} shape="fist" s={1.1} flip />
      </Shot>
    );
  },

  // the throw
  "s15.and": (lf, { dur }) => {
    const S = dojo(lf, "dj15");
    const tT = 50;
    const land = tT + 26;
    const k0 = drift(dur, [960, 640, 1.35], [960, 650, 1.4]);
    const k = shaken(k0, lf, land, 16, 26);
    const p = clamp((lf - tT) / 26);
    const e = E.inOutCubic(p);
    const piv = { x: 960, y: 780 };
    const ang = e * 200;
    const lying = lf >= land;
    return (
      <Shot f={lf} k={k} id="dj15" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg} air={<Motes2 f={lf} n={30} seed={6} o={0.5} />}>
        {lf >= land && <ellipse cx={1180} cy={1040} rx={220 * clamp((lf - land) / 10)} ry={24} fill="#FFFFFF" opacity={0.4 * (1 - clamp((lf - land) / 30))} />}
        {!lying ? (
          <g transform={`rotate(${ang},${piv.x},${piv.y})`}>
            <PillCharacter d={TEEN_OPP} f={lf} x={1180 - e * 60} y={1040} scale={1.2} facing={-1} act={{ seed: 151, expr: [[0, "angry"], [tT, "shocked"]], gest: [[0, "fist"], [tT, "cheer"]], look: [[0, -0.6, 0]] }} />
          </g>
        ) : (
          <g transform={`translate(1130,1010) rotate(90)`}>
            <PillCharacter d={TEEN_OPP} f={lf} x={0} y={0} scale={1.2} shadow={false} act={{ seed: 152, expr: [[0, "shocked"]], gest: [[0, "cheer"]], look: [[0, 0, -0.5]] }} />
          </g>
        )}
        <PillCharacter d={P2} f={lf} x={860} y={1040} scale={1.05} act={{ seed: 153, expr: [[0, "earnest"], [land + 10, "proud"]], gest: [[0, "fist"], [tT - 8, "carry"], [land + 20, "rest"]], look: [[0, 0.7, 0], [land, 0.6, 0.4]], turn: [[0, 0.4], [tT, -0.3], [land + 20, 0]] }} />
      </Shot>
    );
  },

  // the cinema: a spy on screen
  s16: (lf, { dur }) => {
    const S = cinema(lf, "cn16");
    const k = drift(dur, [960, 600, 1.0], [960, 560, 1.18]);
    return (
      <Shot f={lf} k={k} id="cn16" bg={S.bg} far={S.far} back={S.back}
        fg={<SeatBacks y={1080} x0={-300} n={14} dx={190} s={1.1} />}>
        <SeatRow y={880} x0={140} n={10} dx={180} f={lf} seed={2} skip={[4]} />
        <PillCharacter d={P1} f={lf} x={860} y={1040} scale={0.95} sit={1} back act={{ seed: 161, expr: [[0, "curious"]] }} />
        <SeatBacks y={1000} x0={-200} n={14} dx={190} s={0.9} color="#3A2430" />
      </Shot>
    );
  },

  // his face lit by the screen; a shield glints in his eyes
  s17: (lf, { dur }) => {
    const k = drift(dur, [960, 520, 1.0], [960, 520, 1.1]);
    const x = 960, y = 1500, sc = 3.6;
    const hd = pillHead(P2, x, y, sc);
    const glint = clamp((lf - 30) / 20) * (1 - clamp((lf - dur + 20) / 20));
    return (
      <Shot f={lf} k={k} id="cn17" bg="#121018" far={<g><rect x={-1200} y={-800} width={4600} height={2400} fill="#1A1622" /><Bloom id="cn17b" x={960} y={300} r={1200} color="#D8D2C2" o={0.25} /></g>}>
        <PillCharacter d={P2} f={lf} x={x} y={y} scale={sc} shadow={false} tint={["#BFD0E8", 0.22]} act={{ seed: 171, expr: [[0, "curious"], [50, "proud"]], look: [[0, 0, -0.2]] }} />
        {[-1, 1].map((s) => (
          <g key={s} transform={`translate(${hd.wx + s * 18.5 * sc},${hd.wy + 2 * sc - 4}) scale(${0.9 * glint})`} opacity={glint}>
            <path d="M0,-14 L12,-9 L11,4 Q8,12 0,16 Q-8,12 -11,4 L-12,-9 Z" fill="#F4D35E" />
            <path d="M-20,-20 L20,20 M20,-20 L-20,20" stroke="#FFFFFF" strokeWidth={2} opacity={0.6} />
          </g>
        ))}
      </Shot>
    );
  },

  // der die das
  s18: (lf, { dur }) => {
    const k = path([[0, 900, 520, 1.05], [dur, 1050, 540, 1.12, E.inOutSine]]);
    const w = (t: number) => clamp((lf - t) / 16);
    const handX = lf < 70 ? 620 + lf * 6 : 1040 + (lf - 70) * 3;
    return (
      <Shot f={lf} k={k} id="cb18" bg="#3A2C25"
        far={<rect x={-1200} y={-800} width={4600} height={2400} fill="#6E4E3A" />}
        back={
          <g>
            <rect x={-200} y={60} width={2320} height={980} rx={20} fill="#8A5E3E" />
            <rect x={-160} y={100} width={2240} height={900} fill={P.chalkboard} />
            {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M${-100 + i * 400},${200 + 80 * rand(i, 3)} q120,40 260,-10`} stroke="#FFFFFF" strokeWidth={30} opacity={0.04} fill="none" />)}
            <rect x={-160} y={1000} width={2240} height={30} fill="#6E4E3A" />
          </g>
        }>
        <Word x={420} y={420} text="der" size={150} color={P.chalk} weight={600} o={w(4)} />
        <Word x={900} y={420} text="die" size={150} color={P.chalk} weight={600} o={w(20)} />
        <Word x={1380} y={420} text="das" size={150} color={P.chalk} weight={600} o={w(36)} />
        <Word x={420} y={700} text="der tisch" size={84} color={P.chalk} weight={500} o={w(10)} />
        <Word x={1000} y={700} text="das buch" size={84} color={P.chalk} weight={500} o={w(26)} />
        <Word x={1540} y={700} text="die tür" size={84} color={P.chalk} weight={500} o={w(40)} />
        {/* red-chalk corrections */}
        <path d="M770,820 L1230,820" stroke="#E0574F" strokeWidth={10} strokeLinecap="round" strokeDasharray="460" strokeDashoffset={460 * (1 - clamp((lf - 70) / 20))} />
        <ellipse cx={900} cy={380} rx={170} ry={110} fill="none" stroke="#E0574F" strokeWidth={9} strokeDasharray="900" strokeDashoffset={900 * (1 - clamp((lf - 96) / 24))} />
        <path d="M1720,560 l30,40 l70,-90" stroke="#E0574F" strokeWidth={12} fill="none" strokeLinecap="round" strokeDasharray="200" strokeDashoffset={200 * (1 - clamp((lf - 130) / 14))} />
        <InsertHand x={handX} y={880} rot={-20} sleeve="#5A4A3E" cuff={O.cream} skin={P.skinFair} shape="pinch" s={1} />
      </Shot>
    );
  },

  // the university facade: the graduate climbs the steps
  "s18.and": (lf, { dur }) => {
    const S = university(lf, "un18");
    const k = drift(dur, [700, 560, 1.0], [1150, 560, 1.06]);
    const w = stroll(lf, 0, dur + 60, 600, 1200, 110);
    return (
      <Shot f={lf} k={k} id="un18" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg}>
        {[[300, 2, 1], [450, 5, -1], [1500, 6, 1], [1700, 9, -1], [1950, 1, 1]].map(([x, v, fc], i) => (
          <PillCharacter key={i} d={VOTER(v)} f={lf} x={x} y={980 - (i % 2) * 30} scale={0.75} facing={fc as 1 | -1} act={{ seed: 181 + i, expr: [[0, i % 2 ? "happy" : "earnest"]], gest: [[0, ["hold", "explain", "rest", "present", "fold"][i] as "hold"]], look: [[0, fc * 0.6, 0]] }} />
        ))}
        <PillCharacter d={P3} f={lf} x={w.x} y={1010} scale={0.9} walk={w.walk} act={{ seed: 186, expr: [[0, "earnest"]], gest: [[0, "rest"]], look: [[0, 0.6, -0.1]] }} />
      </Shot>
    );
  },

  // the diploma, 1975
  "s18.in2": (lf, { dur }) => {
    const S = university(lf, "un18b");
    const k = drift(dur, [980, 560, 1.55], [980, 550, 1.65]);
    const up = spr(lf, 6, SPR.bouncy);
    return (
      <Shot f={lf} k={k} id="un18b" bg={S.bg} far={S.far} back={S.back} mid={S.mid}>
        <PillCharacter d={P3} f={lf} x={900} y={1010} scale={1.25} act={{ seed: 187, expr: [[0, "proud"]], gest: [[0, "rest"], [4, "show"]], look: [[0, 0.5, -0.4]] }} />
        <g transform={`translate(1040,${520 - 40 * up}) rotate(${-6 + 4 * Math.sin(lf / 30)}) scale(${0.6 + 0.4 * up})`}>
          <rect x={-150} y={-100} width={300} height={200} rx={8} fill="#7A2E34" />
          <rect x={-136} y={-86} width={272} height={172} rx={4} fill={O.cream} />
          <rect x={-100} y={-50} width={200} height={10} rx={5} fill={shade(O.cream, -0.3)} />
          <Word x={0} y={44} text="1975" size={64} weight={800} color={P.ink} />
        </g>
      </Shot>
    );
  },

  // the tap on the shoulder
  s19: (lf, { dur }) => {
    const S = university(lf, "un19", { dusk: 1 });
    const k = drift(dur, [960, 600, 1.35], [980, 580, 1.5]);
    const tap = 60;
    return (
      <Shot f={lf} k={k} id="un19" bg={S.bg} far={S.far} back={S.back} mid={S.mid}>
        <PillCharacter d={P3} f={lf} x={860} y={1010} scale={1.15} act={{ seed: 191, expr: [[0, "neutral"], [tap + 10, "shocked"], [tap + 60, "curious"]], look: [[0, -0.5, 0], [tap + 6, 0.9, -0.1]], turn: [[0, -0.2], [tap + 6, 0.5]] }} />
        <PillCharacter d={RECRUITER} f={lf} x={1180} y={1010} scale={1.2} facing={-1} tint={["#1E2330", 0.35]} act={{ seed: 192, expr: [[0, "neutral"], [tap + 40, "scheming"]], gest: [[0, "rest"], [tap - 16, "handshake"], [tap + 30, "rest"]], look: [[0, -0.6, 0.2]] }} />
      </Shot>
    );
  },

  // the Leningrad office: binoculars at the window, pages flip
  s20: (lf, { dur }) => {
    const S = lgdOffice(lf, "lo20");
    const k = drift(dur, [800, 560, 1.05], [1300, 560, 1.08]);
    const pages = Math.floor(lf / 22);
    return (
      <Shot f={lf} k={k} id="lo20" bg={S.bg} far={S.far} back={S.back} mid={S.mid}>
        {[300, 800, 1900, 2400].map((x, i) => (
          <g key={i} transform={`translate(${x},1000)`}><SmallDesk f={lf} seed={i} /></g>
        ))}
        <PillCharacter d={P3} f={lf} x={1500} y={1000} scale={1.05} facing={1} act={{ seed: 201, expr: [[0, "neutral"]], gest: [[0, "hold"]], look: [[0, 0.3, -0.3]], turn: [[0, 0.5]] }}
          rightProp={<g transform="rotate(180) translate(-20,30)"><rect x={-24} y={-20} width={20} height={40} rx={8} fill="#2A2E36" /><rect x={4} y={-20} width={20} height={40} rx={8} fill="#2A2E36" /></g>} />
        <g transform="translate(1120,330)">
          <YearCard year={String(1976 + (pages % 9))} w={170} h={190} color="#6F7F95" />
        </g>
      </Shot>
    );
  },

  // monitoring foreigners: photos, a magnifier, a tape reel
  "s20.monitoring": (lf, { dur }) => {
    const S = deskTop(lf, "dt20", { wood: "#6E6258", leather: "#4E5663" });
    const k = path([[0, 820, 540, 1.1], [dur, 1100, 540, 1.15, E.inOutSine]]);
    const mx = tween(lf, 0, dur, 600, 1000, E.inOutSine);
    return (
      <Shot f={lf} k={k} id="dt20" bg={S.bg} far={S.far} back={S.back}>
        {Array.from({ length: 6 }, (_, i) => (
          <g key={i} transform={`translate(${380 + (i % 3) * 300},${240 + Math.floor(i / 3) * 330}) rotate(${(rand(i, 2) - 0.5) * 12})`}>
            <rect x={-110} y={-130} width={220} height={260} fill="#F4F0E6" />
            <rect x={-96} y={-116} width={192} height={180} fill={["#9AB0C4", "#C4B49A", "#A9BFA0"][i % 3]} />
            <circle cx={0} cy={-40} r={30} fill="#3A3E46" />
            <path d="M-50,64 Q-50,-4 0,-6 Q50,-4 50,64 Z" fill="#3A3E46" />
            <circle cx={0} cy={-130} r={10} fill={P.stampRed} />
          </g>
        ))}
        <g transform={`translate(${mx},420)`}>
          <circle r={110} fill="#DCE8F2" opacity={0.35} />
          <circle r={110} fill="none" stroke="#2A2E36" strokeWidth={18} />
          <rect x={70} y={70} width={40} height={180} rx={18} fill="#5A3B2A" transform="rotate(-45,70,70)" />
        </g>
        <g transform="translate(1520,560)">
          <rect x={-240} y={-200} width={480} height={400} rx={20} fill="#4A4E55" />
          {[-110, 110].map((x) => (
            <g key={x} transform={`translate(${x},-40) rotate(${lf * 6 * (x > 0 ? 1.2 : 1)})`}>
              <circle r={90} fill="#2A2E36" />
              <circle r={30} fill="#8A919C" />
              {[0, 120, 240].map((a) => <circle key={a} cx={Math.cos((a * Math.PI) / 180) * 58} cy={Math.sin((a * Math.PI) / 180) * 58} r={18} fill="#4A4E55" />)}
            </g>
          ))}
          <rect x={-110} y={60} width={220} height={20} fill="#2A2420" />
        </g>
      </Shot>
    );
  },

  // stamp, stack, stifled yawn
  s21: (lf, { dur }) => {
    const S = lgdOffice(lf, "lo21");
    const k = drift(dur, [960, 560, 1.4], [960, 540, 1.55]);
    const gest: [number, "stampUp" | "stampDn" | "think"][] = [[0, "stampUp"], [20, "stampDn"], [44, "stampUp"], [64, "stampDn"], [90, "think"]];
    return (
      <Shot f={lf} k={k} id="lo21" bg={S.bg} far={S.far} back={S.back} mid={S.mid}>
        <PillCharacter d={P3} f={lf} x={960} y={1000} scale={1.1} act={{ seed: 211, expr: [[0, "tired"], [86, "shocked"], [120, "tired"]], gest, look: [[0, 0, 0.5], [86, 0, -0.3]] }} />
        <g transform="translate(960,880)"><OfficeDesk w={760} /></g>
        <g transform="translate(700,830)">
          {Array.from({ length: 4 + Math.floor(lf / 44) }, (_, i) => <rect key={i} x={0} y={-i * 12} width={190} height={14} rx={3} fill={["#D9B877", "#C9A867"][i % 2]} />)}
        </g>
      </Shot>
    );
  },

  // nobody saw a future president
  s22: (lf, { dur }) => {
    const S = lgdOffice(lf, "lo22");
    const k = drift(dur, [960, 640, 1.5], [960, 560, 1.0]);
    const rows = [760, 880, 1010];
    return (
      <Shot f={lf} k={k} id="lo22" bg={S.bg} far={S.far} back={S.back} mid={S.mid} air={<Motes2 f={lf} n={20} o={0.25} />}>
        {rows.map((y, j) =>
          Array.from({ length: 7 }, (_, i) => {
            const x = 140 + i * 280 + (j % 2) * 140;
            const hero = j === 2 && i === 3;
            const sc = 0.55 + j * 0.12;
            return (
              <g key={`${j}-${i}`}>
                <PillCharacter d={hero ? P3 : OFFICER_GREY} f={hero ? lf : lf} x={x} y={y} scale={sc} act={{ seed: hero ? 222 : 220, expr: [[0, "neutral"]], gest: [[0, "type"]], look: [[0, 0, 0.5]] }} />
                <g transform={`translate(${x},${y}) scale(${sc})`}><SmallDesk f={lf} seed={j * 7 + i} glint={hero ? clamp((lf - 60) / 40) : 0} /></g>
              </g>
            );
          }),
        )}
      </Shot>
    );
  },
};
