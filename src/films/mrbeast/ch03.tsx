// Chapter 3, the product takes shape (sentences 15-30): February 2012, the gamertag, the name
// that ends up on chocolate bars, forgettable uploads, graduation and two weeks of college, the
// closed front door, and the thumbnail lab where virality is treated like math.
import React from "react";
import { E, clamp, noise1, rand, shade } from "../../lib/anim";
import { Beats } from "./beat";
import { FONT } from "../../style/tokens";
import { PillCharacter, PillDesign, pillHead, stroll } from "../putin/rig";
import { Planes, stage } from "../putin/sets";
import { Bloom, Floor, Motes2, Shot, VGrad, drift, path } from "../putin/shot";
import { InsertHand } from "../putin/things";
import { CREW, J2, J3 } from "./cast";
import { CH, P } from "./palette";
import { Avatar, Calendar, FitWord, PlayCard, ProgressBar } from "./props";
import { BED, bedroom, screenInsert, tableTop } from "./sets";

const C3 = CH.product;

// ------------------------------------------------------------------ shared small props
/** A generic chocolate bar in a plain wrapper with one word. Centred, upright. */
export const ChocBar: React.FC<{ w?: number; h?: number; word?: string; color?: string; ink?: string }> = ({ w = 120, h = 200, word, color = "#2F80ED", ink = "#FFFFFF" }) => (
  <g>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={8} fill={color} />
    <rect x={-w / 2} y={-h / 2} width={w} height={h * 0.16} rx={6} fill={shade(color, -0.15)} />
    <rect x={-w / 2} y={h / 2 - h * 0.16} width={w} height={h * 0.16} rx={6} fill={shade(color, -0.15)} />
    <rect x={-w / 2 + 6} y={-h / 2 + 6} width={w * 0.2} height={h - 12} rx={4} fill="#FFFFFF" opacity={0.12} />
    {word && (
      <g transform={`rotate(-90)`}>
        <FitWord x={0} y={w * 0.12} text={word} w={h * 0.66} size={w * 0.3} color={ink} weight={800} />
      </g>
    )}
  </g>
);

/** Safety goggles drawn at a head centre (wx, wy) of radius r; `up` 0 = over the eyes, 1 = on the forehead. */
export const Goggles: React.FC<{ wx: number; wy: number; r: number; up?: number }> = ({ wx, wy, r, up = 0 }) => {
  const y = wy - r * 0.05 - up * r * 0.62;
  return (
    <g>
      <rect x={wx - r * 1.04} y={y - r * 0.08} width={r * 2.08} height={r * 0.16} rx={r * 0.08} fill="#3A3F52" />
      {[-1, 1].map((s) => (
        <g key={s}>
          <rect x={wx + s * r * 0.46 - r * 0.4} y={y - r * 0.32} width={r * 0.8} height={r * 0.64} rx={r * 0.26} fill="#BFEFFF" opacity={0.55} stroke="#E9F2FA" strokeWidth={r * 0.07} />
          <rect x={wx + s * r * 0.46 - r * 0.28} y={y - r * 0.24} width={r * 0.14} height={r * 0.3} rx={r * 0.07} fill="#FFFFFF" opacity={0.7} />
        </g>
      ))}
    </g>
  );
};

/** A duffel bag, origin = bottom centre. */
const Duffel: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <rect x={-110} y={-90} width={220} height={90} rx={44} fill="#3C4256" />
    <rect x={-110} y={-90} width={220} height={20} rx={10} fill="#2A2F45" />
    <path d="M-60,-88 Q0,-150 60,-88" stroke="#22252E" strokeWidth={10} fill="none" />
    <rect x={-20} y={-70} width={40} height={30} rx={6} fill="#E2574C" />
  </g>
);

// ------------------------------------------------------------------ supermarket aisle
export const store = (f: number, id: string, opt: { word?: string } = {}): Planes & { shelf: React.ReactNode; floor: number } => {
  const floor = 930;
  const { word = "mrbeast" } = opt;
  const colors = ["#2F80ED", "#E2574C", "#3FA34D", "#F2B33D", "#C46BD8"];
  return {
    bg: "#E9EEF2",
    floor,
    far: (
      <g>
        <rect x={-1400} y={-700} width={4800} height={2200} fill="#DDE4EA" />
        {Array.from({ length: 12 }, (_, i) => (
          <g key={i}>
            <rect x={-1000 + i * 360} y={-80} width={260} height={18} rx={9} fill="#FFFFFF" />
            <Bloom id={`${id}-cl${i}`} x={-870 + i * 360} y={-60} r={220} color="#FFFFFF" o={0.5} />
          </g>
        ))}
      </g>
    ),
    back: (
      <g>
        {/* aisles in perspective beyond */}
        {Array.from({ length: 8 }, (_, i) => (
          <g key={i} transform={`translate(${-700 + i * 520},${floor - 20})`}>
            <path d="M0,0 L0,-440 L200,-380 L200,-40 Z" fill="#C9D3DE" />
            {[0, 1, 2, 3].map((r) => <path key={r} d={`M0,${-100 - r * 100} L200,${-80 - r * 80}`} stroke={colors[(i + r) % 5]} strokeWidth={22} opacity={0.75} />)}
          </g>
        ))}
        <rect x={-1400} y={floor - 30} width={4800} height={30} fill="#B8C2CC" />
      </g>
    ),
    mid: (
      <g>
        <Floor id={`${id}-fl`} y={floor} color="#E2E6EA" kind="tile" />
      </g>
    ),
    shelf: (
      <g>
        {/* the near shelf: four rows of bars */}
        <rect x={-1400} y={floor - 700} width={4800} height={700} fill="#F4F6F8" />
        {[0, 1, 2, 3].map((r) => {
          const y = floor - 90 - r * 160;
          return (
            <g key={r}>
              <rect x={-1400} y={y} width={4800} height={24} fill="#C9D3DE" />
              <rect x={-1400} y={y + 4} width={4800} height={10} fill={shade(colors[r % 5], 0.1)} opacity={0.4} />
              {Array.from({ length: 40 }, (_, i) => {
                const x = -1360 + i * 120;
                const c = colors[(i + r * 2) % 5];
                const gone = r === 1 && (i === 11 || i === 12) ? 1 : 0;
                return gone ? null : (
                  <g key={i} transform={`translate(${x},${y - 66}) rotate(${(rand(i, r) - 0.5) * 2})`}>
                    <ChocBar w={100} h={130} word={word} color={c} />
                  </g>
                );
              })}
            </g>
          );
        })}
      </g>
    ),
    fg: (
      <g>
        {/* trolley handle */}
        <rect x={-300} y={1000} width={900} height={40} rx={20} fill="#C9D3DE" />
        <rect x={-300} y={1000} width={900} height={12} rx={6} fill="#FFFFFF" opacity={0.6} />
        {[0, 1, 2, 3, 4, 5, 6].map((i) => <rect key={i} x={-260 + i * 120} y={1040} width={10} height={400} fill="#9AA3B5" />)}
        <rect x={-300} y={1120} width={900} height={10} fill="#9AA3B5" />
      </g>
    ),
  };
};

// ------------------------------------------------------------------ the thumbnail lab
export const lab = (f: number, id: string, opt: { night?: number } = {}): Planes & { floor: number; board: [number, number, number, number] } => {
  const floor = 920;
  const board: [number, number, number, number] = [420, 160, 1500, 720];
  return {
    bg: "#1C2340",
    floor,
    board,
    far: (
      <g>
        <rect x={-1200} y={-600} width={4400} height={2200} fill="#1C2340" />
        <Bloom id={`${id}-haze`} x={960} y={120} r={1200} color="#E9F2FA" o={0.18} />
      </g>
    ),
    back: (
      <g>
        {/* pegboard of sticky notes and graphs */}
        <rect x={-1200} y={-300} width={4400} height={floor + 300} fill="#2C3E66" />
        {Array.from({ length: 30 }, (_, r) => Array.from({ length: 60 }, (_, c) => <circle key={`${r}-${c}`} cx={-1180 + c * 74} cy={-280 + r * 44} r={3} fill="#22304E" />))}
        {Array.from({ length: 22 }, (_, i) => {
          const x = -1000 + (i % 11) * 380 + rand(i, 2) * 80;
          const y = 60 + Math.floor(i / 11) * 420 + rand(i, 3) * 60;
          if (x > 300 && x < 1600 && y < 760) return null;
          return (
            <g key={i} transform={`translate(${x},${y}) rotate(${(rand(i, 4) - 0.5) * 10})`}>
              <rect width={120} height={110} fill={["#FFD23F", "#F7B267", "#9EE0B2", "#F6C6C7"][i % 4]} />
              <path d={`M14,80 L40,${50 - rand(i, 5) * 30} L70,${70 - rand(i, 6) * 40} L104,20`} stroke="#2B2B2B" strokeWidth={4} fill="none" opacity={0.6} />
            </g>
          );
        })}
        {/* fluorescent tubes */}
        {[-200, 700, 1600].map((x, i) => (
          <g key={x}>
            <rect x={x} y={-40} width={500} height={20} rx={10} fill="#F4F6F8" opacity={0.9 + 0.1 * Math.sin(f / 3 + i)} />
            <Bloom id={`${id}-tube${i}`} x={x + 250} y={-20} r={500} color="#E9F2FA" o={0.25} />
          </g>
        ))}
        <rect x={-1200} y={floor - 20} width={4400} height={20} fill="#1C2340" />
      </g>
    ),
    mid: (
      <g>
        <Floor id={`${id}-fl`} y={floor} color="#3C4256" kind="tile" />
        {/* whiteboard on a stand */}
        <rect x={board[0] - 20} y={board[1] - 20} width={board[2] - board[0] + 40} height={board[3] - board[1] + 40} rx={14} fill="#B8C2CC" />
        <rect x={board[0]} y={board[1]} width={board[2] - board[0]} height={board[3] - board[1]} rx={6} fill="#F7F9FB" />
        {[board[0] + 80, board[2] - 80].map((x) => <rect key={x} x={x - 8} y={board[3] + 20} width={16} height={floor - board[3] - 20} fill="#8A93A8" />)}
        <rect x={board[0]} y={board[3] - 4} width={board[2] - board[0]} height={16} fill="#9AA3B5" />
      </g>
    ),
    fg: (
      <g>
        {/* beakers and pinned printouts */}
        <g transform="translate(1700,1120)">
          <rect x={-200} y={-40} width={500} height={60} fill="#5A4636" />
          {[0, 1, 2].map((i) => (
            <g key={i} transform={`translate(${-120 + i * 150},-40)`}>
              <path d="M-36,0 L-36,-120 L-20,-150 L20,-150 L36,-120 L36,0 Z" fill="#E9F2FA" opacity={0.5} />
              <rect x={-34} y={-70 + i * 10} width={68} height={70 - i * 10} fill={["#36C2F0", "#FFD23F", "#E2574C"][i]} opacity={0.7} />
              {[0, 1, 2].map((k) => <circle key={k} cx={(rand(k, i) - 0.5) * 40} cy={-60 - ((f * (1 + k * 0.4) + k * 20) % 60)} r={4} fill="#FFFFFF" opacity={0.6} />)}
            </g>
          ))}
        </g>
      </g>
    ),
  };
};

/** A printed thumbnail: a coloured scene with a face and a shape; optional red marker circles. */
export const Thumb: React.FC<{ w?: number; h?: number; seed?: number; circles?: number; face?: boolean }> = ({ w = 320, h = 180, seed = 1, circles = 0, face = true }) => {
  const bg = ["#2F80ED", "#E2574C", "#3FA34D", "#F2B33D", "#C46BD8", "#1FA2A6"][seed % 6];
  const L = 2 * Math.PI * 60;
  return (
    <g>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={10} fill={bg} />
      <path d={`M${-w / 2},${h / 2} L${-w * 0.1},${-h * 0.05} L${w * 0.15},${h * 0.2} L${w * 0.32},${0} L${w / 2},${h / 2} Z`} fill={shade(bg, -0.2)} />
      {face && (
        <g transform={`translate(${-w * 0.22},${h * 0.04})`}>
          <rect x={-40} y={-50} width={80} height={90} rx={34} fill="#F2C7A6" />
          <ellipse cx={-13} cy={-10} rx={10} ry={13} fill="#FFFFFF" />
          <ellipse cx={13} cy={-10} rx={10} ry={13} fill="#FFFFFF" />
          <circle cx={-13} cy={-8} r={5} fill={P.pupil} />
          <circle cx={13} cy={-8} r={5} fill={P.pupil} />
          <ellipse cx={0} cy={22} rx={12} ry={10} fill={P.mouth} />
        </g>
      )}
      <g transform={`translate(${w * 0.24},${-h * 0.12})`}>
        <circle r={h * 0.2} fill="#FFD23F" />
        <path d={`M${-h * 0.08},${-h * 0.1} L${h * 0.1},0 L${-h * 0.08},${h * 0.1} Z`} fill="#FFFFFF" />
      </g>
      {circles > 0 && (
        <g>
          <path d={`M${-w * 0.22 - 60},${h * 0.04} a60,58 0 1 1 0,1`} transform="" stroke="#E2574C" strokeWidth={6} fill="none" strokeDasharray={`${L * clamp(circles * 2)} ${L}`} />
          {circles > 0.5 && <path d={`M${w * 0.42},${h * 0.42} L${w * 0.3},${h * 0.04}`} stroke="#E2574C" strokeWidth={6} strokeLinecap="round" opacity={clamp((circles - 0.5) * 4)} />}
        </g>
      )}
    </g>
  );
};

// ------------------------------------------------------------------ graduation lawn
const gradLawn = (f: number, id: string): Planes & { floor: number } => {
  const floor = 880;
  return {
    bg: "#A9D6E5",
    floor,
    far: (
      <g>
        <VGrad id={`${id}-sky`} y={-700} h={1700} top="#7FC1E0" bottom="#DDF0F7" />
        {Array.from({ length: 10 }, (_, i) => {
          const x = -300 + i * 300 + 20 * Math.sin(f / 40 + i);
          const y = 300 - ((f * (0.6 + rand(i, 2) * 0.5) + i * 70) % 500);
          return (
            <g key={i} transform={`translate(${x},${y})`}>
              <ellipse rx={34} ry={42} fill={["#E2574C", "#FFD23F", "#2F80ED", "#3FA34D", "#F4F1EA"][i % 5]} />
              <path d={`M0,42 q10,40 -4,90`} stroke="#F4F1EA" strokeWidth={2} fill="none" />
            </g>
          );
        })}
      </g>
    ),
    back: (
      <g>
        <rect x={-300} y={240} width={2520} height={floor - 240} fill="#A65A44" />
        {Array.from({ length: 26 }, (_, r) => <rect key={r} x={-300} y={240 + r * 24} width={2520} height={2} fill="#8C4836" />)}
        {Array.from({ length: 10 }, (_, i) => (
          <g key={i}>
            <rect x={-200 + i * 260} y={320} width={140} height={180} fill="#F2E3C6" />
            <rect x={-190 + i * 260} y={330} width={120} height={160} fill="#8FB3C9" />
          </g>
        ))}
        <path d="M-360,240 L960,120 L2280,240 Z" fill="#5A3E30" />
        <rect x={760} y={floor - 300} width={400} height={300} fill="#5A3E30" />
        <rect x={790} y={floor - 280} width={340} height={280} fill="#3A2C25" />
        {/* banner */}
        <g transform="translate(960,410)">
          <path d={`M-420,-70 L420,-70 L${420 + 6 * Math.sin(f / 20)},70 L${-420 + 6 * Math.sin(f / 22)},70 Z`} fill="#3C6FB4" />
          <rect x={-420} y={-70} width={840} height={14} fill="#FFD23F" />
          <FitWord x={0} y={26} text="class of 2016" w={700} size={78} color="#FFFFFF" weight={800} />
        </g>
      </g>
    ),
    mid: (
      <g>
        <rect x={-1600} y={floor} width={5200} height={700} fill="#7BA05B" />
        {Array.from({ length: 10 }, (_, i) => <rect key={i} x={-1600 + i * 520} y={floor} width={260} height={700} fill="#86AC66" opacity={0.6} />)}
      </g>
    ),
    fg: (
      <g>
        {Array.from({ length: 2 }, (_, r) =>
          Array.from({ length: 16 }, (_, i) => (
            <g key={`${r}-${i}`} transform={`translate(${-400 + i * 180 + r * 90},${1080 + r * 110})`}>
              <rect x={-60} y={-160} width={120} height={18} rx={6} fill="#C9CCD3" />
              <rect x={-60} y={-160} width={14} height={160} fill="#8A93A8" />
              <rect x={46} y={-160} width={14} height={160} fill="#8A93A8" />
              <rect x={-66} y={-90} width={132} height={16} rx={6} fill="#B8C2CC" />
            </g>
          )),
        )}
      </g>
    ),
  };
};

/** A graduation cap (mortarboard). */
const GradCap: React.FC<{ s?: number; rot?: number }> = ({ s = 1, rot = 0 }) => (
  <g transform={`rotate(${rot}) scale(${s})`}>
    <path d="M-70,0 L0,-30 L70,0 L0,30 Z" fill="#22252E" />
    <path d="M-40,10 L-40,40 Q0,56 40,40 L40,10 L0,26 Z" fill="#30343F" />
    <path d="M0,0 L50,20 L50,60" stroke="#FFD23F" strokeWidth={4} fill="none" />
    <circle cx={50} cy={64} r={6} fill="#FFD23F" />
  </g>
);

// ------------------------------------------------------------------ university quad
const quad = (f: number, id: string): Planes & { floor: number } => {
  const floor = 880;
  return {
    bg: "#DCE8F0",
    floor,
    far: (
      <g>
        <VGrad id={`${id}-sky`} y={-700} h={1700} top="#B9D3E6" bottom="#EEF3F6" />
        {Array.from({ length: 6 }, (_, i) => {
          const x = ((i * 380 + f * 1.4) % 2600) - 300;
          const y = 140 + i * 30 + 10 * Math.sin(f / 8 + i);
          return <path key={i} d={`M${x - 14},${y} q7,-8 14,0 q7,-8 14,0`} stroke="#4A5568" strokeWidth={3} fill="none" />;
        })}
        {/* clock tower */}
        <g transform="translate(1500,700)">
          <rect x={-80} y={-560} width={160} height={560} fill="#C9B69A" />
          <path d="M-100,-560 L0,-700 L100,-560 Z" fill="#6E4E3A" />
          <circle cx={0} cy={-470} r={54} fill="#F4F1EA" />
          <path d={`M0,-470 L0,-505 M0,-470 L${24 * Math.cos(f / 200)},${-470 + 24 * Math.sin(f / 200)}`} stroke="#2B2B2B" strokeWidth={5} />
        </g>
      </g>
    ),
    back: (
      <g>
        {/* lecture hall facade with columns */}
        <rect x={-500} y={300} width={1700} height={floor - 300} fill="#E2D6C0" />
        <path d="M-540,300 L350,150 L1240,300 Z" fill="#CDBFA6" />
        {Array.from({ length: 9 }, (_, i) => (
          <g key={i}>
            <rect x={-420 + i * 190} y={340} width={60} height={floor - 380} fill="#F4F1EA" />
            <rect x={-430 + i * 190} y={330} width={80} height={20} fill="#D9CFB6" />
          </g>
        ))}
        <rect x={-500} y={floor - 40} width={1700} height={40} fill="#CDBFA6" />
        {Array.from({ length: 6 }, (_, i) => <circle key={i} cx={1300 + i * 220} cy={floor - 120} r={110} fill={shade("#5E8A4A", -0.05 * (i % 2))} />)}
      </g>
    ),
    mid: (
      <g>
        <rect x={-1600} y={floor} width={5200} height={700} fill="#7BA05B" />
        <path d={`M600,${floor} L1300,${floor} L1900,${floor + 400} L0,${floor + 400} Z`} fill="#D9CFB6" />
      </g>
    ),
    fg: (
      <g>
        <g transform="translate(140,1200)">
          <rect x={-10} y={-760} width={20} height={760} fill="#2B3242" />
          <rect x={-40} y={-820} width={80} height={70} rx={20} fill="#2B3242" />
          <ellipse cx={0} cy={-770} rx={28} ry={14} fill="#FFE9B8" opacity={0.6} />
        </g>
        <g transform="translate(1900,1180)">
          <rect x={-200} y={-150} width={400} height={26} rx={8} fill="#8A5E3E" />
          <rect x={-200} y={-90} width={400} height={26} rx={8} fill="#8A5E3E" />
          <rect x={-180} y={-150} width={16} height={150} fill="#2B3242" />
          <rect x={164} y={-150} width={16} height={150} fill="#2B3242" />
        </g>
      </g>
    ),
  };
};

// ------------------------------------------------------------------ porch at dusk
const porch = (f: number, id: string, opt: { door?: number; lamp?: number } = {}): Planes & { floor: number; doorX: number } => {
  const floor = 900;
  const doorX = 1100;
  const { door = 0, lamp = 1 } = opt;
  return {
    bg: "#2F3A5C",
    floor,
    doorX,
    far: (
      <g>
        <VGrad id={`${id}-sky`} y={-700} h={1700} top="#2F3A5C" bottom="#C98A7A" />
        {Array.from({ length: 30 }, (_, i) => <circle key={i} cx={rand(i, 2) * 2000} cy={rand(i, 3) * 300} r={1.4} fill="#F4EBD9" opacity={0.5} />)}
      </g>
    ),
    back: (
      <g>
        <rect x={-600} y={120} width={3200} height={floor - 120} fill="#7A4A3C" />
        {Array.from({ length: 34 }, (_, r) => <rect key={r} x={-600} y={120 + r * 24} width={3200} height={2} fill="#6A3E32" />)}
        {/* the door: open fraction shows warm light, then closes */}
        <rect x={doorX - 120} y={floor - 420} width={240} height={420} fill="#FFE2A0" />
        <Bloom id={`${id}-in`} x={doorX} y={floor - 200} r={400} color="#FFE2A0" o={0.5 * door} />
        <rect x={doorX - 120} y={floor - 420} width={240 * (1 - door)} height={420} fill="#3C6FB4" />
        {door < 0.5 && <circle cx={doorX - 120 + 240 * (1 - door) - 30} cy={floor - 200} r={9} fill={P.brass} />}
        <rect x={doorX - 140} y={floor - 440} width={280} height={20} fill="#F4F1EA" />
        <rect x={doorX - 140} y={floor - 440} width={20} height={440} fill="#F4F1EA" />
        <rect x={doorX + 120} y={floor - 440} width={20} height={440} fill="#F4F1EA" />
        {/* window with a curtain, light on inside */}
        <rect x={300} y={floor - 400} width={320} height={240} fill="#FFE2A0" opacity={0.9} />
        <rect x={300} y={floor - 400} width={110} height={240} fill="#C9A27A" />
        <rect x={300} y={floor - 400} width={320} height={240} fill="none" stroke="#F4F1EA" strokeWidth={14} />
        {/* porch lamp */}
        <g transform={`translate(${doorX + 220},${floor - 360})`}>
          <rect x={-20} y={-30} width={40} height={60} rx={8} fill="#22252E" />
          <rect x={-14} y={-20} width={28} height={40} rx={6} fill="#FFE2A0" opacity={lamp} />
          <Bloom id={`${id}-lamp`} x={0} y={0} r={360} color="#FFD27A" o={0.5 * lamp} />
        </g>
      </g>
    ),
    mid: (
      <g>
        <rect x={-1600} y={floor} width={5200} height={60} fill="#8A7A6A" />
        <rect x={-1600} y={floor + 60} width={5200} height={600} fill="#4A5A44" />
        {[0, 1, 2].map((i) => <rect key={i} x={doorX - 260 + i * 0} y={floor + 60 + i * 40} width={520} height={40} fill={shade("#9A8C7A", -0.06 * i)} />)}
      </g>
    ),
    fg: (
      <g>
        <rect x={-600} y={floor - 160} width={3600} height={20} fill="#F4F1EA" />
        {Array.from({ length: 30 }, (_, i) => {
          const x = -560 + i * 120;
          if (x > 700 && x < 1500) return null;
          return <rect key={i} x={x} y={floor - 140} width={22} height={300} fill="#F4F1EA" />;
        })}
        <g transform={`translate(1700,${floor + 160})`}>
          <path d="M-70,0 L-50,-120 L50,-120 L70,0 Z" fill="#B0703E" />
          {[0, 1, 2, 3, 4].map((i) => <ellipse key={i} cx={-40 + i * 20} cy={-150 - (i % 2) * 30} rx={26} ry={44} fill="#5E8A4A" transform={`rotate(${-30 + i * 15},${-40 + i * 20},-120)`} />)}
        </g>
      </g>
    ),
  };
};

// ------------------------------------------------------------------ video-call grid
const CallTile: React.FC<{ x: number; y: number; w: number; h: number; d: PillDesign; f: number; seed: number; bg: string; talk?: boolean }> = ({ x, y, w, h, d, f, seed, bg, talk }) => {
  const id = `tile-${seed}`;
  const speaking = talk ? 0.5 + 0.5 * Math.sin(f / 5 + seed) : 0;
  return (
    <g>
      <defs>
        <clipPath id={id}>
          <rect x={x} y={y} width={w} height={h} rx={16} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id})`}>
        <rect x={x} y={y} width={w} height={h} fill={bg} />
        <rect x={x + w * 0.62} y={y + 30} width={w * 0.24} height={h * 0.3} fill={shade(bg, 0.12)} />
        <PillCharacter d={{ ...d, headset: "on" }} f={f} x={x + w / 2} y={y + h + 150} scale={1.15} shadow={false}
          act={{ seed, expr: [[0, "earnest"], [40 + seed * 7, "happy"], [100 + seed * 5, "curious"]], gest: [[0, "explain"], [50 + seed * 9, "point"], [110, "explainHi"]], look: [[0, 0, 0.1], [60 + seed * 4, -0.4, 0]] }} />
      </g>
      <rect x={x} y={y} width={w} height={h} rx={16} fill="none" stroke={talk ? "#3FA34D" : "#2C3E66"} strokeWidth={talk ? 6 + 3 * speaking : 4} />
    </g>
  );
};

export const CH03: Beats = {
  // motif A: the bedroom at night, a calendar "february 2012" on the wall
  s15: (lf, { dur }) => {
    const up = clamp((lf - 60) / 200);
    const S = bedroom(lf, "bd15", { mode: "night", calendar: ["february", "2012"], screen: <g transform="translate(0,-100)"><ProgressBar w={240} p={up} /></g> });
    const k = drift(dur, [1180, 480, 1.0], [1150, 560, 1.12]);
    return (
      <Shot f={lf} k={k} id="bd15" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg} air={<Motes2 f={lf} n={18} o={0.25} color="#BFEFFF" />}>
        {S.laptop}
        <PillCharacter d={J2} f={lf} x={BED.chairX} y={BED.floor} scale={1.25} sit={1} facing={-1} tint={[P.monitor, 0.08]}
          act={{ seed: 151, expr: [[0, "curious"], [200, "happy"]], gest: [[0, "type"], [180, "rest"]], look: [[0, 0.7, 0.35]], turn: [[0, 0.25]] }} />
        {S.deskFront}
      </Shot>
    );
  },

  // a generic console screen generating a gamertag: letters spin; a thumb on the controller
  s16: (lf, { dur }) => {
    const S = screenInsert(lf, "si16", { screen: "#1E2A4A" });
    const k = drift(dur, [960, 500, 1.0], [960, 520, 1.05]);
    const AB = "abcdefghijklmnopqrstuvwxyz0123456789";
    const n = 11;
    const press = Math.max(0, Math.sin(lf / 6)) * 8;
    return (
      <Shot f={lf} k={k} id="si16" bg={S.bg} far={S.far} back={S.back}>
        <rect x={260} y={180} width={1400} height={120} rx={20} fill="#2C3E66" />
        <rect x={300} y={225} width={500} height={30} rx={15} fill="#4A5A80" />
        {Array.from({ length: n }, (_, i) => {
          const x = 380 + i * 106;
          const sp = lf * (0.9 + i * 0.07);
          const ch = AB[Math.floor(sp + i * 5) % AB.length];
          const frac = sp % 1;
          return (
            <g key={i}>
              <rect x={x - 46} y={400} width={92} height={150} rx={14} fill="#121826" />
              <defs>
                <clipPath id={`si16-c${i}`}>
                  <rect x={x - 46} y={400} width={92} height={150} rx={14} />
                </clipPath>
              </defs>
              <g clipPath={`url(#si16-c${i})`}>
                <text x={x} y={500 - frac * 120} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={84} fill={C3.cyan}>{ch}</text>
                <text x={x} y={620 - frac * 120} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={84} fill={C3.cyan} opacity={0.6}>{AB[(Math.floor(sp + i * 5) + 1) % AB.length]}</text>
              </g>
              <rect x={x - 46} y={400} width={92} height={36} rx={14} fill="#000" opacity={0.3} />
              <rect x={x - 46} y={514} width={92} height={36} rx={14} fill="#000" opacity={0.3} />
            </g>
          );
        })}
        <rect x={760} y={640} width={400} height={80} rx={40} fill={C3.cyan} opacity={0.3 + 0.3 * Math.sin(lf / 8)} />
        {/* the controller and the thumb */}
        <g transform="translate(1320,900) rotate(-6)">
          <path d="M-260,-40 Q-300,120 -200,150 Q-120,170 -80,90 L80,90 Q120,170 200,150 Q300,120 260,-40 Q220,-110 0,-104 Q-220,-110 -260,-40 Z" fill="#22252E" />
          <circle cx={-140} cy={-10} r={40} fill="#3A3F52" />
          {[0, 1, 2, 3].map((q) => <circle key={q} cx={150 + [0, 36, 0, -36][q]} cy={-10 + [-36, 0, 36, 0][q]} r={20} fill={["#3FA34D", "#E2574C", "#2F80ED", "#FFD23F"][q]} />)}
        </g>
        <InsertHand x={1470} y={980 + press} rot={-60} sleeve={P.greyHoodie} cuff="#E9E6E0" skin={P.skinWarm} s={0.9} shape="point" />
      </Shot>
    );
  },

  // the name card lands: mrbeast6000
  "s16.xbox": (lf, { dur, T }) => {
    const S = screenInsert(lf, "si16x", { screen: "#1E2A4A" });
    const k = drift(dur, [960, 500, 1.12], [960, 490, 1.2]);
    const t = T.find(16, "MrBeast6000") - 8;
    const land = E.outBack(clamp((lf - t) / 22));
    return (
      <Shot f={lf} k={k} id="si16x" bg={S.bg} far={S.far} back={S.back} air={<Motes2 f={lf} n={20} o={0.35} color="#BFEFFF" />}>
        <Bloom id="si16x-gl" x={960} y={480} r={700} color={C3.cyan} o={0.4 * clamp((lf - t) / 20)} />
        <g transform={`translate(960,${480 - (1 - land) * 300}) scale(${0.6 + 0.4 * land})`} opacity={clamp((lf - t) / 8)}>
          <rect x={-560} y={-130} width={1120} height={260} rx={40} fill="#F4EBD9" />
          <rect x={-560} y={-130} width={1120} height={40} rx={20} fill="#E2574C" />
          <circle cx={-440} cy={30} r={70} fill="#2C3E66" />
          <circle cx={-440} cy={10} r={26} fill="#9AA3B5" />
          <path d="M-480,70 Q-440,30 -400,70" fill="#9AA3B5" />
          <FitWord x={60} y={62} text="mrbeast6000" w={760} size={120} color={C3.night} weight={800} />
        </g>
      </Shot>
    );
  },

  // MATCH: years later, the name tag on the door; the "6000" peels off, leaving "mrbeast"
  s17: (lf, { dur, T }) => {
    const k = drift(dur, [960, 520, 1.05], [940, 520, 1.12]);
    const peel = E.inOutSine(clamp((lf - 30) / 70));
    const x = 1420, y = 1000, sc = 1.25;
    const tag = { x: 760, y: 470 };
    return (
      <Shot f={lf} k={k} id="dr17" bg="#2E2A44"
        far={<rect x={-900} y={-600} width={3800} height={2400} fill="#2E2A44" />}
        back={
          <g>
            <rect x={-900} y={-600} width={3800} height={2400} fill="#3A3550" />
            {Array.from({ length: 40 }, (_, i) => <rect key={i} x={-900 + i * 100} y={-600} width={34} height={2400} fill="#2E2A44" opacity={0.35} />)}
            <Bloom id="dr17-l" x={1400} y={300} r={900} color="#F2B33D" o={0.3} />
          </g>
        }
        mid={
          <g>
            {/* the bedroom door */}
            <rect x={400} y={60} width={720} height={1100} fill="#8A5E3E" />
            <rect x={460} y={120} width={600} height={360} rx={10} fill="#9C6B46" />
            <rect x={460} y={560} width={600} height={500} rx={10} fill="#9C6B46" />
            <circle cx={1060} cy={600} r={22} fill={P.brass} />
            <rect x={380} y={40} width={760} height={30} fill="#F4F1EA" />
          </g>
        }>
        <g transform={`translate(${tag.x},${tag.y})`}>
          <rect x={-300} y={-80} width={600} height={160} rx={20} fill="#F4F1EA" />
          <rect x={-300} y={-80} width={600} height={160} rx={20} fill="none" stroke={P.beastBlue} strokeWidth={8} />
          <FitWord x={-40} y={30} text="mrbeast" w={360} size={90} color={C3.night} weight={800} />
          {/* the sticker: curls up and off */}
          <g transform={`translate(${200 + peel * 160},${-peel * 120}) rotate(${peel * 40}) scale(${1 - peel * 0.2},${1 - peel * 0.5})`} opacity={1 - clamp((peel - 0.8) * 5)}>
            <rect x={-92} y={-58} width={184} height={116} rx={14} fill="#FFD23F" />
            <FitWord x={0} y={26} text="6000" w={150} size={70} color={C3.night} weight={800} />
          </g>
        </g>
        <PillCharacter d={J3} f={lf} x={x} y={y} scale={sc} facing={-1}
          act={{ seed: 171, expr: [[0, "curious"], [70, "happy"]], gest: [[0, "point"], [90, "rest"]], look: [[0, 0.8, -0.4]], turn: [[0, 0.3]] }} />
      </Shot>
    );
  },

  // a supermarket aisle where every chocolate wrapper reads "mrbeast"
  s18: (lf, { dur }) => {
    const S = store(lf, "st18");
    const k = drift(dur, [700, 560, 1.0], [1300, 560, 1.04]);
    const a = stroll(lf, 0, dur, 1700, 900, 80);
    const b = stroll(lf, 40, dur, 200, 900, 80);
    return (
      <Shot f={lf} k={k} id="st18" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg}>
        {S.shelf}
        <PillCharacter d={CREW(6)} f={lf} x={a.x} y={S.floor + 40} scale={0.95} facing={a.facing} walk={a.walk} act={{ seed: 181, gest: [[0, "rest"], [150, "point"]], look: [[0, -0.5, -0.4]] }} />
        <PillCharacter d={CREW(9)} f={lf} x={b.x} y={S.floor + 60} scale={0.9} facing={b.facing} walk={b.walk} act={{ seed: 182, gest: [[0, "hold"]] }} />
        <PillCharacter d={CREW(4)} f={lf} x={1500} y={S.floor + 50} scale={0.92} act={{ seed: 183, expr: [[0, "happy"]], gest: [[0, "rest"], [60, "show"]], look: [[0, 0.3, -0.6]] }} />
      </Shot>
    );
  },

  // a thumbnail grid of plain early videos
  s19: (lf, { dur }) => {
    const S = screenInsert(lf, "si19", { screen: "#EEF1F5" });
    const k = drift(dur, [960, 480, 1.02], [960, 470, 1.08]);
    return (
      <Shot f={lf} k={k} id="si19" bg={S.bg} far={S.far} back={S.back} fg={S.fg}>
        {Array.from({ length: 8 }, (_, i) => (
          <g key={i} transform={`translate(${380 + (i % 4) * 390},${260 + Math.floor(i / 4) * 320})`}>
            <PlayCard w={330} h={186} bars bg={["#7A7F87", "#8A8F99", "#6F7F95", "#9AA3B5"][i % 4]} />
          </g>
        ))}
        <g transform={`translate(${780 + 40 * Math.sin(lf / 30)},${600 + 20 * Math.cos(lf / 30)})`}>
          <path d="M0,0 L0,60 L16,46 L28,72 L38,66 L26,42 L46,40 Z" fill="#FFFFFF" stroke="#22252E" strokeWidth={4} />
        </g>
      </Shot>
    );
  },

  // playing a block-building game and a shooter on the laptop
  s20: (lf, { dur }) => {
    const game = (
      <g>
        <rect x={-150} y={-200} width={300} height={190} fill="#7FC1E0" />
        {Array.from({ length: 30 }, (_, i) => <rect key={i} x={-150 + (i % 10) * 30} y={-70 + Math.floor(i / 10) * 30 - (i % 10 === 4 && lf > 60 ? -0 : 0)} width={30} height={30} fill={["#5E8A4A", "#8A5E3E", "#6F7F95"][Math.floor(i / 10)]} stroke="#000" strokeOpacity={0.15} />)}
        <rect x={-60 + 30 * Math.sin(lf / 12)} y={-130} width={30} height={30} fill="#E8A85B" />
      </g>
    );
    const S = bedroom(lf, "bd20", { mode: "night", screen: game });
    const k = drift(dur, [960, 600, 1.3], [940, 610, 1.4]);
    return (
      <Shot f={lf} k={k} id="bd20" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg}>
        {S.laptop}
        <PillCharacter d={J2} f={lf} x={BED.chairX - 20} y={BED.floor} scale={1.25} sit={1} facing={-1} tint={[P.monitor, 0.08]}
          act={{ seed: 201, expr: [[0, "earnest"], [60, "joy"], [110, "earnest"]], gest: [[0, "type"]], look: [[0, 0.8, 0.3]], turn: [[0, 0.35]] }} />
        {S.deskFront}
      </Shot>
    );
  },

  // a notebook of guessed earnings beside cartoon heads of bigger creators
  s21: (lf, { dur }) => {
    const S = tableTop(lf, "tt21", { wood: "#8A6A4E", light: "#F2B33D" });
    const k = drift(dur, [960, 540, 1.04], [980, 540, 1.1]);
    const write = clamp((lf - 10) / 110);
    return (
      <Shot f={lf} k={k} id="tt21" bg={S.bg} far={S.far} back={S.back}>
        <g transform="translate(420,140) rotate(-3)">
          <rect x={10} y={14} width={1080} height={780} fill="#000" opacity={0.2} />
          <rect width={1080} height={780} rx={10} fill="#F7F1E3" />
          <rect x={530} y={0} width={20} height={780} fill="#E0D6BE" />
          {Array.from({ length: 13 }, (_, i) => <rect key={i} x={20} y={80 + i * 52} width={1040} height={2} fill="#B9D3E6" />)}
          {[0, 1, 2].map((i) => (
            <g key={i} transform={`translate(110,${150 + i * 200})`}>
              <Avatar r={60} bg={["#E2574C", "#3FA34D", "#F2B33D"][i]} fg="#F7F1E3" />
            </g>
          ))}
          {[0, 1, 2].map((i) => {
            const p = clamp(write * 3 - i);
            return (
              <g key={i} opacity={p > 0 ? 1 : 0}>
                <defs>
                  <clipPath id={`tt21-w${i}`}><rect x={200} y={90 + i * 200} width={300 * p} height={120} /></clipPath>
                </defs>
                <g clipPath={`url(#tt21-w${i})`}>
                  <g>
                    {/* a stack of coins, then a drawn question mark: no words */}
                    {[0, 1, 2].map((c) => <ellipse key={c} cx={270} cy={190 + i * 200 - c * 22} rx={56} ry={18} fill={c === 2 ? P.gold : P.goldDeep} />)}
                    <path d={`M370,${120 + i * 200} q30,-40 60,0 q-30,30 -30,60`} stroke="#2C3E66" strokeWidth={9} fill="none" strokeLinecap="round" />
                    <circle cx={400} cy={205 + i * 200} r={7} fill="#2C3E66" />
                  </g>
                </g>
              </g>
            );
          })}
          {[0, 1, 2, 3].map((i) => <path key={i} d={`M${620 + i * 100},${300 + (i % 2) * 120} q30,-60 60,0 q-30,40 -30,70`} stroke="#2C3E66" strokeWidth={8} fill="none" strokeLinecap="round" opacity={clamp(write * 4 - 2 - i * 0.3)} />)}
        </g>
        <g transform={`translate(${720 + 240 * write},${430 + Math.floor(write * 3) * 200 + 10 * Math.sin(lf / 3)}) rotate(30)`}>
          <rect x={-12} y={-220} width={24} height={220} fill="#F2B33D" />
          <path d="M-12,0 L12,0 L0,30 Z" fill="#E9CFA0" />
        </g>
      </Shot>
    );
  },

  // a tumbleweed rolls across an empty comment section
  s22: (lf, { dur }) => {
    const S = screenInsert(lf, "si22", { screen: "#EEF1F5" });
    const k = drift(dur, [960, 500, 1.06], [960, 500, 1.09]);
    const x = -100 + lf * 15;
    return (
      <Shot f={lf} k={k} id="si22" bg={S.bg} far={S.far} back={S.back}>
        <g transform="translate(300,200)">
          <Avatar r={40} />
          <rect x={70} y={-20} width={900} height={40} rx={20} fill="#D5DBE3" />
        </g>
        {[0, 1, 2].map((i) => <rect key={i} x={300} y={340 + i * 140} width={1300} height={2} fill="#D5DBE3" />)}
        <g transform={`translate(${x},${700 - Math.abs(Math.sin(lf / 9)) * 70}) rotate(${lf * 9})`}>
          {Array.from({ length: 12 }, (_, i) => <ellipse key={i} rx={70} ry={40} fill="none" stroke="#B0915E" strokeWidth={5} transform={`rotate(${i * 30})`} />)}
        </g>
        <rect x={110} y={780} width={1700} height={4} fill="#C9CED8" />
      </Shot>
    );
  },

  // graduation lawn: caps fly; banner "class of 2016"
  s23: (lf, { dur }) => {
    const S = gradLawn(lf, "gl23");
    const k = drift(dur, [960, 640, 1.1], [960, 520, 1.0]);
    const toss = 70;
    const gowns = [0, 1, 2, 3, 4].map((i) => ({ ...GOWN(CREW(i + 1)), id: `grad${i}` }));
    const xs = [380, 640, 960, 1280, 1540];
    const all = [gowns[0], gowns[1], GOWN(J3), gowns[2], gowns[3]];
    return (
      <Shot f={lf} k={k} id="gl23" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg}>
        {all.map((d, i) => {
          const sc = i === 2 ? 1.2 : 1.05;
          const y = S.floor + (i === 2 ? 70 : 30);
          const hd = pillHead(d, xs[i], y, sc);
          const tt = toss + i * 5 - (i === 2 ? 5 : 0);
          const u = clamp((lf - tt) / 90);
          const cx = hd.wx + (i - 2) * 60 * u;
          const cy = hd.wy - hd.r * 0.95 - Math.sin(u * Math.PI) * 520 - (u > 0.98 ? 0 : 0);
          return (
            <g key={i}>
              <PillCharacter d={d} f={lf} x={xs[i]} y={y} scale={sc} facing={i < 2 ? 1 : -1}
                act={{ seed: 231 + i, expr: [[0, "happy"], [tt, "joy"]], gest: [[0, "rest"], [tt - 14, "cheer"]], look: [[0, 0, -0.2], [tt + 10, 0, -0.9]], hop: i === 2 ? [tt + 4] : [] }} />
              <g transform={`translate(${cx},${cy})`}>
                <GradCap s={hd.r / 70} rot={u * 360 * (i % 2 ? 1 : -1)} />
              </g>
            </g>
          );
        })}
        <Motes2 f={lf} n={20} o={0.4} color="#FFF4DC" />
      </Shot>
    );
  },

  // the freshman on the quad with a backpack, looking at a campus map board
  "s23.enrolled": (lf, { dur }) => {
    const S = quad(lf, "qd23");
    const k = drift(dur, [900, 560, 1.0], [960, 580, 1.12]);
    const a = stroll(lf, 0, dur, 1900, 1300, 90);
    const b = stroll(lf, 20, dur, -100, 500, 90);
    const x = 900, y = S.floor + 60;
    return (
      <Shot f={lf} k={k} id="qd23" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg}>
        {/* campus map board: paths and blocks, a red "you are here" dot */}
        <g transform={`translate(560,${S.floor + 40})`}>
          <rect x={-10} y={-360} width={20} height={360} fill="#2B3242" />
          <rect x={-200} y={-540} width={400} height={300} rx={14} fill="#2B3242" />
          <rect x={-184} y={-524} width={368} height={268} rx={8} fill="#EEF1E6" />
          {[[-150, -500, 110, 70], [-10, -500, 160, 50], [-150, -400, 70, 110], [-50, -420, 90, 60], [70, -420, 90, 130]].map(([bx, by, bw, bh], i) => <rect key={i} x={bx} y={by} width={bw} height={bh} rx={6} fill={["#C9B69A", "#9CC08A", "#C9B69A", "#B9D3E6", "#C9B69A"][i]} />)}
          <path d="M-170,-320 L-40,-320 L-40,-440 L60,-440 L60,-290 L170,-290" stroke="#F4F1EA" strokeWidth={12} fill="none" />
          <circle cx={-40} cy={-320} r={10 + 3 * Math.sin(lf / 6)} fill="#E2574C" />
        </g>
        <PillCharacter d={CREW(7)} f={lf} x={a.x} y={S.floor + 20} scale={0.92} facing={a.facing} walk={a.walk} act={{ seed: 238, gest: [[0, "hold"]] }} />
        <PillCharacter d={CREW(11)} f={lf} x={b.x} y={S.floor + 30} scale={0.95} facing={b.facing} walk={b.walk} act={{ seed: 239, expr: [[0, "happy"]], gest: [[0, "phone"]] }} />
        <Backpack x={x} y={y} d={J3} sc={1.2} />
        <PillCharacter d={J3} f={lf} x={x} y={y} scale={1.2} facing={-1}
          act={{ seed: 232, expr: [[0, "curious"], [70, "nervous"], [130, "curious"]], gest: [[0, "think"], [90, "shrug"]], look: [[0, -0.8, -0.3], [30, 0.6, -0.1], [55, -0.7, -0.4], [85, 0.8, 0], [115, -0.6, -0.3]], turn: [[0, -0.2], [60, 0.3], [110, -0.2]] }} />
      </Shot>
    );
  },

  // a class schedule; the tear-off calendar loses 14 days; the backpack drops
  s24: (lf, { dur, T }) => {
    const S = tableTop(lf, "tt24", { wood: "#A07A55" });
    const k = drift(dur, [960, 540, 1.0], [960, 560, 1.06]);
    const tDrop = T.find(24, "dropped") - 6;
    const drop = clamp((lf - tDrop) / 16);
    const thud = lf > tDrop + 16 ? Math.exp(-(lf - tDrop - 16) / 6) * Math.sin((lf - tDrop - 16) * 1.4) * 10 : 0;
    return (
      <Shot f={lf} k={k} id="tt24" bg={S.bg} far={S.far} back={S.back}>
        <g transform={`translate(0,${thud})`}>
          {/* class schedule: a week grid of coloured blocks */}
          <g transform="translate(260,190) rotate(-4)">
            <rect x={10} y={14} width={700} height={560} fill="#000" opacity={0.2} />
            <rect width={700} height={560} rx={8} fill="#F7F9FB" />
            <rect width={700} height={70} rx={8} fill="#5A3E8A" />
            {Array.from({ length: 5 }, (_, c) => <rect key={c} x={30 + c * 130} y={90} width={120} height={440} fill="#EEF1F5" />)}
            {[[0, 0, 2], [1, 1, 1], [2, 0, 2], [3, 2, 2], [4, 1, 1], [0, 4, 1], [2, 4, 2], [1, 3, 2], [3, 5, 1], [4, 4, 2]].map(([c, r, h], i) => <rect key={i} x={36 + c * 130} y={100 + r * 70} width={108} height={h * 64} rx={8} fill={["#F2B33D", "#36C2F0", "#3FA34D", "#E2574C", "#C46BD8"][i % 5]} opacity={0.85} />)}
          </g>
          {/* tear-off pad: 14 sheets fly */}
          <g transform="translate(1340,520)">
            <rect x={-170} y={-200} width={340} height={400} rx={10} fill="#000" opacity={0.18} transform="translate(8,12)" />
            <rect x={-170} y={-200} width={340} height={400} rx={10} fill="#F7F1E3" />
            <rect x={-170} y={-200} width={340} height={70} rx={10} fill="#E2574C" />
            {Array.from({ length: 14 }, (_, i) => {
              const t0 = 10 + i * 6;
              const u = clamp((lf - t0) / 26);
              if (u <= 0) return null;
              return (
                <g key={i} transform={`translate(${u * (200 + rand(i, 1) * 300)},${-120 - u * (300 + rand(i, 2) * 200) + u * u * 400}) rotate(${u * (120 + rand(i, 3) * 160)})`} opacity={1 - clamp((u - 0.7) * 3.3)}>
                  <rect x={-150} y={-60} width={300} height={260} rx={6} fill="#F7F1E3" />
                  {Array.from({ length: 7 }, (_, d) => <rect key={d} x={-130 + d * 38} y={-30} width={28} height={28} rx={4} fill={d === i % 7 ? "#E2574C" : "#E0D6BE"} />)}
                </g>
              );
            })}
            {Array.from({ length: 4 }, (_, r) => Array.from({ length: 7 }, (_, d) => <rect key={`${r}-${d}`} x={-140 + d * 40} y={-100 + r * 70} width={30} height={30} rx={5} fill="#E0D6BE" />))}
          </g>
          <g transform="translate(900,760) rotate(28)">
            <rect x={-12} y={-180} width={24} height={180} rx={6} fill="#2C3E66" />
            <path d="M-12,0 L12,0 L0,26 Z" fill="#9AA3B5" />
          </g>
        </g>
        {/* the backpack drops into frame */}
        <g transform={`translate(1000,${-500 + E.inCubic(drop) * 1020 + thud * 0.5}) rotate(${-8 + 8 * drop})`}>
          <BagTop />
        </g>
      </Shot>
    );
  },

  // SNAP: a sticky note "2 weeks" on the dorm door
  s25: (lf, { dur }) => {
    const z = lf < 14 ? 1 + E.outQuint(lf / 14) * 0.45 : 1.45 + (lf - 14) * 0.0008;
    const kk = drift(dur, [960, 520, z], [960, 520, z]);
    return (
      <Shot f={lf} k={kk} id="dn25" bg="#7A5A44"
        far={<rect x={-900} y={-600} width={3800} height={2400} fill="#6A4E3C" />}
        back={
          <g>
            <rect x={-900} y={-600} width={3800} height={2400} fill="#8A6A52" />
            {Array.from({ length: 30 }, (_, i) => <path key={i} d={`M${-900 + i * 130},-600 q30,900 -10,2400`} stroke="#7A5A44" strokeWidth={6} fill="none" opacity={0.5} />)}
            <rect x={1460} y={380} width={60} height={200} rx={20} fill={P.brass} />
            <circle cx={1490} cy={520} r={14} fill="#2B2216" />
            <Bloom id="dn25-l" x={700} y={300} r={900} color="#FFE9C2" o={0.25} />
          </g>
        }>
        <g transform={`translate(960,520) rotate(${-4 + Math.sin(lf / 30) * 0.6})`}>
          <rect x={-250} y={-230} width={500} height={460} fill="#000" opacity={0.18} transform="translate(10,14)" />
          <rect x={-250} y={-230} width={500} height={460} fill="#FFD23F" />
          <rect x={-250} y={-230} width={500} height={60} fill="#F2C12E" />
          <path d={`M${-250},230 L${-180 - Math.sin(lf / 20) * 4},${230} L-250,${160} Z`} fill="#E0A92E" />
          <FitWord x={0} y={50} text="2 weeks" w={400} size={130} color="#2B2216" weight={800} />
        </g>
      </Shot>
    );
  },

  // dusk: the front door closes; the teen stands on the porch with a duffel bag
  s26: (lf, { dur, T }) => {
    const tK = T.find(26, "kicked") - 10;
    const door = 1 - E.inOutCubic(clamp((lf - tK) / 30));
    const S = porch(lf, "pc26", { door, lamp: 1 });
    const k = drift(dur, [1000, 560, 1.0], [880, 600, 1.1]);
    const x = 780, y = S.floor + 50;
    return (
      <Shot f={lf} k={k} id="pc26" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg} air={<Motes2 f={lf} n={16} o={0.25} color="#FFD27A" />}>
        <Shadowed x={x} y={y} />
        <g transform={`translate(${x + 170},${y + 6})`}>
          <Duffel s={1.1} />
        </g>
        <PillCharacter d={J3} f={lf} x={x} y={y} scale={1.25} facing={1} tint={["#FFD27A", 0.1 * door + 0.04]}
          act={{ seed: 261, expr: [[0, "sad"], [tK + 20, "shocked"], [tK + 60, "sad"], [200, "tired"]], gest: [[0, "rest"], [tK + 30, "shrug"], [tK + 90, "rest"]], look: [[0, 0.8, -0.1], [tK + 70, -0.4, 0.4], [200, 0.7, -0.2]], turn: [[0, 0.45], [tK + 70, -0.1], [200, 0.35]] }} />
      </Shot>
    );
  },

  // the thumbnail lab: goggles, a whiteboard of printed thumbnails, red-marker circles
  s27: (lf, { dur, T }) => {
    const S = lab(lf, "lb27");
    const k = drift(dur, [1000, 520, 1.0], [1060, 540, 1.08]);
    const tL = T.find(27, "lab") - 20;
    const x = 1640, y = S.floor + 60, sc = 1.25;
    const hd = pillHead(J3, x, y, sc);
    return (
      <Shot f={lf} k={k} id="lb27" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg}>
        {[0, 1, 2, 3].map((i) => (
          <g key={i} transform={`translate(${620 + (i % 2) * 520},${290 + Math.floor(i / 2) * 270}) rotate(${(rand(i, 7) - 0.5) * 4})`}>
            <Thumb w={420} h={236} seed={i + 1} circles={clamp((lf - 40 - i * 30) / 40)} />
            <circle cx={0} cy={-124} r={10} fill="#E2574C" />
          </g>
        ))}
        <PillCharacter d={J3} f={lf} x={x} y={y} scale={sc} facing={-1}
          act={{ seed: 271, expr: [[0, "earnest"], [tL, "curious"], [tL + 60, "proud"]], gest: [[0, "think"], [60, "point"], [170, "explain"]], look: [[0, -0.8, -0.2]], turn: [[0, -0.35]] }} />
        <Goggles wx={hd.wx - hd.r * 0.1} wy={hd.wy} r={hd.r} up={1 - E.outBack(clamp((lf - 20) / 24))} />
      </Shot>
    );
  },

  // a grid of video-call tiles: friends with headsets, all talking at once
  s28: (lf, { dur }) => {
    const k = drift(dur, [960, 540, 1.14], [960, 540, 1.0]);
    const W = 520, H = 400;
    const ds: PillDesign[] = [J3, CREW(2), CREW(5), CREW(8), CREW(3), CREW(10)];
    const bgs = ["#2C3E66", "#4A3A5C", "#3A5A4A", "#5A4A3A", "#3A4A5C", "#5C3A44"];
    return (
      <Shot f={lf} k={k} id="cg28" bg="#141A33"
        far={<g><rect x={-900} y={-600} width={3800} height={2400} fill="#141A33" /><Bloom id="cg28-g" x={960} y={540} r={1200} color={P.monitor} o={0.2} /></g>}
        back={
          <g>
            {Array.from({ length: 16 }, (_, i) => <circle key={i} cx={-200 + i * 160} cy={540 + 300 * Math.sin(i * 1.3)} r={180} fill="#1E2A4A" opacity={0.5} />)}
            <rect x={-900} y={1010} width={3800} height={80} fill="#0E1226" />
          </g>
        }
        fg={<path d={`M-200,1200 C300,1000 700,1180 1100,1120 S1800,1000 2300,1150`} stroke="#22252E" strokeWidth={22} fill="none" />}>
        {ds.map((d, i) => (
          <CallTile key={i} x={140 + (i % 3) * (W + 40)} y={80 + Math.floor(i / 3) * (H + 40)} w={W} h={H} d={d} f={lf + i * 13} seed={i + 1} bg={bgs[i]} talk={Math.floor(lf / 40 + i * 0.7) % 3 === 0} />
        ))}
      </Shot>
    );
  },

  // red marker circles faces, arrows and bright colours on printed thumbnails
  "s28.studying": (lf, { dur }) => {
    const S = tableTop(lf, "tt28", { wood: "#8A6A4E", light: "#E9F2FA" });
    const k = drift(dur, [960, 540, 1.04], [960, 540, 1.1]);
    const p = clamp(lf / (dur - 20));
    const ang = p * 3 * Math.PI * 2;
    const tgt = [[560, 360], [1320, 360], [940, 760]][Math.min(2, Math.floor(p * 3))];
    const hx = tgt[0] - 250 * 0.6 + 60 * Math.cos(ang), hy = tgt[1] + 20 + 55 * Math.sin(ang);
    return (
      <Shot f={lf} k={k} id="tt28" bg={S.bg} far={S.far} back={S.back}>
        {[[560, 360], [1320, 360], [940, 760]].map(([x, y], i) => (
          <g key={i} transform={`translate(${x},${y}) rotate(${(rand(i, 5) - 0.5) * 6})`}>
            <rect x={-260} y={-150} width={540} height={320} fill="#000" opacity={0.2} />
            <rect x={-270} y={-160} width={540} height={320} fill="#F7F9FB" />
            <g transform="scale(1.55)"><Thumb w={320} h={180} seed={i + 2} circles={clamp(p * 3 - i)} /></g>
          </g>
        ))}
        <g transform={`translate(${hx},${hy}) rotate(35)`}>
          <rect x={-16} y={-230} width={32} height={230} rx={8} fill="#E2574C" />
          <path d="M-16,0 L16,0 L4,26 L-4,26 Z" fill="#F4F1EA" />
        </g>
        <InsertHand x={hx + 70} y={hy + 120} rot={-150} sleeve={P.navyHoodie} cuff="#E9E6E0" skin={P.skinWarm} s={0.9} shape="pinch" />
      </Shot>
    );
  },

  // a retention graph drops off a cliff at 0:10
  "s28.why": (lf, { dur, T }) => {
    const S = screenInsert(lf, "si28", { screen: "#121826" });
    const k = drift(dur, [960, 480, 1.0], [960, 470, 1.06]);
    const x0 = 300, x1 = 1640, y0 = 220, y1 = 780;
    const t10 = T.find(28, "ten") - 30;
    const draw = clamp((lf - 10) / (t10 + 40 - 10));
    const cliff = x0 + (x1 - x0) * 0.18;
    const yAt = (x: number) => {
      const u = (x - x0) / (x1 - x0);
      if (x < cliff) return y0 + 30 + u * 120;
      const d = clamp((x - cliff) / 60);
      return y0 + 30 + 0.18 * 120 + E.inOutCubic(d) * 420 + (u - 0.2) * 40;
    };
    const n = 80;
    const pts = Array.from({ length: n + 1 }, (_, i) => x0 + ((x1 - x0) * i) / n).filter((x) => x <= x0 + (x1 - x0) * draw);
    const d = pts.map((x, i) => `${i ? "L" : "M"}${x.toFixed(1)},${yAt(x).toFixed(1)}`).join(" ");
    const last = pts[pts.length - 1] ?? x0;
    return (
      <Shot f={lf} k={k} id="si28" bg={S.bg} far={S.far} back={S.back} fg={S.fg}>
        {[0, 1, 2, 3].map((i) => <rect key={i} x={x0} y={y0 + i * 140} width={x1 - x0} height={2} fill="#2C3E66" />)}
        <rect x={x0 - 4} y={y0} width={6} height={y1 - y0} fill="#4A5A80" />
        <rect x={x0} y={y1} width={x1 - x0} height={6} fill="#4A5A80" />
        <path d={`${d} L${last},${y1} L${x0},${y1} Z`} fill={P.monitor} opacity={0.15} />
        <path d={d} stroke={last > cliff ? "#E2574C" : P.monitor} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={last} cy={yAt(last)} r={14} fill="#FFFFFF" />
        <g opacity={clamp((lf - t10) / 14)}>
          <path d={`M${cliff},${y0} L${cliff},${y1}`} stroke="#E2574C" strokeWidth={4} strokeDasharray="14 12" />
          <rect x={cliff - 70} y={y1 + 24} width={140} height={70} rx={14} fill="#E2574C" />
          <FitWord x={cliff} y={y1 + 74} text="0:10" w={110} size={46} color="#FFFFFF" weight={800} />
        </g>
      </Shot>
    );
  },

  // most creators roll dice at a table
  s29: (lf, { dur }) => {
    const S = stage(lf, "dc29", { top: "#1C2340", bottom: "#4A3A6B", floor: "#2A2445", cards: ["#3A2F5C", "#2C2550"], spot: [960, 300], spotColor: "#F2B33D", skyline: "none", floorY: 760 });
    const k = drift(dur, [820, 540, 1.04], [1100, 540, 1.06]);
    const tY = 760;
    const people = [CREW(1), CREW(4), CREW(6), CREW(9)];
    return (
      <Shot f={lf} k={k} id="dc29" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg}>
        {people.map((d, i) => (
          <PillCharacter key={i} d={d} f={lf} x={480 + i * 320} y={tY + 80} scale={1.05} facing={i < 2 ? 1 : -1}
            act={{ seed: 291 + i, expr: [[0, "curious"], [70 + i * 12, i % 2 ? "shocked" : "nervous"], [130, "happy"]], gest: [[0, "fist"], [50 + i * 10, "cheer"], [100 + i * 8, "shrug"]], look: [[0, 0, 0.8]] }} />
        ))}
        {/* the table */}
        <g transform={`translate(960,${tY + 60})`}>
          <ellipse cx={0} cy={0} rx={760} ry={110} fill="#2E6B4E" />
          <ellipse cx={0} cy={-8} rx={720} ry={94} fill="#3C8A63" />
          <rect x={-760} y={0} width={1520} height={160} fill="#5A3E30" />
          <ellipse cx={0} cy={160} rx={760} ry={40} fill="#4A3226" />
        </g>
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const t0 = 40 + i * 14 + (i % 2) * 30;
          const u = clamp((lf - t0) / 50);
          const x = 480 + (i % 4) * 320 + u * (rand(i, 1) - 0.5) * 300;
          const y = tY + 40 - Math.abs(Math.sin(u * Math.PI * 2.5)) * 140 * (1 - u) - (lf < t0 ? 120 : 0);
          return (
            <g key={i} transform={`translate(${x},${y}) rotate(${u * 720 * (rand(i, 2) > 0.5 ? 1 : -1)})`} opacity={lf < t0 ? 0 : 1}>
              <Die s={1} pips={1 + (i * 3 + Math.floor(u * 7)) % 6} />
            </g>
          );
        })}
      </Shot>
    );
  },

  // the chalkboard fills with formulas around a thumbnail
  s30: (lf, { dur }) => {
    const k = drift(dur, [960, 540, 1.08], [960, 540, 1.0]);
    const strokes = FORMULA;
    const per = (dur - 50) / strokes.length;
    const cur = Math.min(strokes.length - 1, Math.floor(lf / per));
    const cs = strokes[cur];
    const chalk = cs ? cs.at : [960, 540];
    return (
      <Shot f={lf} k={k} id="cb30" bg="#1E2A24"
        far={<rect x={-900} y={-600} width={3800} height={2400} fill="#3A2C25" />}
        back={
          <g>
            <rect x={-900} y={-600} width={3800} height={2400} fill="#6A4E3C" />
            <rect x={-40} y={-30} width={2000} height={1140} rx={20} fill="#8A5E3E" />
            <rect x={0} y={0} width={1920} height={1080} fill="#2E4A3C" />
            <Bloom id="cb30-h" x={960} y={420} r={1100} color="#E9F2FA" o={0.12} />
            {Array.from({ length: 10 }, (_, i) => <path key={i} d={`M${rand(i, 1) * 1900},${rand(i, 2) * 1000} q120,-20 240,10`} stroke="#F4F1EA" strokeWidth={30} opacity={0.04} fill="none" />)}
          </g>
        }>
        <g transform="translate(960,520)">
          <rect x={-300} y={-178} width={600} height={356} fill="#F7F9FB" />
          <g transform="scale(1.75)"><Thumb w={320} h={180} seed={2} /></g>
        </g>
        {strokes.map((s, i) => {
          const p = clamp((lf - i * per) / (per * 0.9));
          return <path key={i} d={s.d} stroke="#F4F1EA" strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${p} 1`} opacity={0.92} />;
        })}
        <g transform={`translate(${chalk[0] + 8 * Math.sin(lf / 2)},${chalk[1] + 6 * Math.cos(lf / 2.3)}) rotate(-30)`}>
          <rect x={-10} y={-60} width={20} height={60} rx={5} fill="#F4F1EA" />
        </g>
        <InsertHand x={chalk[0] + 60} y={chalk[1] + 110} rot={-150} sleeve={P.navyHoodie} cuff="#E9E6E0" skin={P.skinWarm} s={0.8} shape="pinch" />
      </Shot>
    );
  },
};

// ------------------------------------------------------------------ helpers used above
/** A graduation gown: a dark robe over the design. */
const GOWN = (d: PillDesign): PillDesign => ({ ...d, id: `${d.id}-gown`, outfit: "cardigan", cloth: "#22305A", clothShade: "#1A2548", shirt: "#22305A", pants: "#22305A", headset: undefined, hair: d.hair === "ballcap" ? "short" : d.hair });

/** A backpack worn on the far shoulder, drawn behind the figure. */
const Backpack: React.FC<{ x: number; y: number; d: PillDesign; sc: number }> = ({ x, y, d, sc }) => {
  const hd = pillHead(d, x, y, sc);
  const top = hd.wy + hd.r * 1.1;
  return (
    <g transform={`translate(${x + hd.r * 0.55},${top})`}>
      <rect x={-hd.r * 0.7} y={0} width={hd.r * 1.4} height={hd.r * 1.8} rx={hd.r * 0.4} fill="#E2574C" />
      <rect x={-hd.r * 0.5} y={hd.r * 0.9} width={hd.r} height={hd.r * 0.6} rx={hd.r * 0.15} fill="#C8463C" />
    </g>
  );
};

/** The backpack seen from above. */
const BagTop: React.FC = () => (
  <g>
    <ellipse cx={14} cy={30} rx={250} ry={190} fill="#000" opacity={0.2} />
    <rect x={-230} y={-200} width={460} height={400} rx={120} fill="#E2574C" />
    <rect x={-160} y={10} width={320} height={160} rx={50} fill="#C8463C" />
    <path d="M-140,10 L140,10" stroke="#8A2E26" strokeWidth={8} />
    <path d="M-80,-200 Q0,-290 80,-200" stroke="#2B2B2B" strokeWidth={22} fill="none" />
    <rect x={-200} y={-170} width={70} height={300} rx={30} fill="#B83E35" />
  </g>
);

/** A soft lamp shadow on the porch boards behind the teen. */
const Shadowed: React.FC<{ x: number; y: number }> = ({ x, y }) => <ellipse cx={x - 200} cy={y + 4} rx={260} ry={26} fill="#1A1420" opacity={0.35} />;

/** A die with pips, origin = centre. */
const Die: React.FC<{ s?: number; pips: number }> = ({ s = 1, pips }) => {
  const P6: Record<number, [number, number][]> = {
    1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]],
    5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]],
  };
  return (
    <g transform={`scale(${s})`}>
      <rect x={-40} y={-40} width={80} height={80} rx={18} fill="#F7F9FB" />
      <rect x={-40} y={20} width={80} height={20} rx={10} fill="#D5DBE3" />
      {P6[pips].map(([a, b], i) => <circle key={i} cx={a * 22} cy={b * 22} r={8} fill="#22252E" />)}
    </g>
  );
};

/** Chalk strokes around the centre thumbnail: arrows, fraction bars, brackets, a curve and a sigma. No words. */
const FORMULA: { d: string; at: [number, number] }[] = [
  { d: "M260,180 L420,180 M300,150 L300,210 M380,150 L380,210", at: [420, 180] },
  { d: "M220,300 Q330,220 440,300 T660,300", at: [660, 300] },
  { d: "M560,330 L640,380 M640,380 L610,330 M640,380 L585,388", at: [640, 380] },
  { d: "M1460,160 L1560,160 L1500,220 L1560,280 L1460,280", at: [1560, 280] },
  { d: "M1600,200 L1720,200 M1660,140 L1660,260", at: [1720, 200] },
  { d: "M1300,330 L1260,370 M1260,370 L1310,370 M1260,370 L1270,320", at: [1260, 370] },
  { d: "M230,760 L230,960 L520,960 M250,930 Q330,780 400,880 T510,800", at: [510, 800] },
  { d: "M1420,780 L1700,780 M1480,740 a24,24 0 1 1 0.1,0 M1620,830 a24,24 0 1 1 0.1,0", at: [1700, 780] },
  { d: "M620,700 L680,660 M680,660 L640,660 M680,660 L676,700", at: [680, 660] },
  { d: "M1320,700 L1260,660 M1260,660 L1300,660 M1260,660 L1266,700", at: [1260, 660] },
  { d: "M760,960 Q960,1020 1160,960", at: [1160, 960] },
  { d: "M800,100 L1120,100 M860,60 L860,140 M960,60 L1060,140 M1060,60 L960,140", at: [1120, 100] },
];
