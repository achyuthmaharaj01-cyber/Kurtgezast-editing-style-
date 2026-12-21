// Chapter 2, origin: Greenville (sentences 6-14). The fly-in, the boy on the step, the birth
// certificate, the moving truck, his mother at the kitchen table, Little League, the diagnosis
// (a simple glowing diagram), the loose jersey, and the energy that flies into the laptop.
import React from "react";
import { E, clamp, rand, shade, spr } from "../../lib/anim";
import { SPR } from "../../style/tokens";
import { Beats } from "./beat";
import { Callout } from "../putin/callout";
import { PillCharacter, PillDesign, pillHead, stroll } from "../putin/rig";
import { Planes, stage } from "../putin/sets";
import { Bloom, Floor, Motes2, Shot, StampMark, VGrad, drift, path, zAt } from "../putin/shot";
import { InsertHand } from "../putin/things";
import { gview } from "../putin/globe";
import { COACH, CREW, DOCTOR, J1, J2, J2sick, SUSAN } from "./cast";
import { MB_PLACE, WGlobe } from "./geo";
import { CH, P } from "./palette";
import { Calendar, FitWord } from "./props";
import { BED, bedroom, tableTop } from "./sets";

const O = CH.origin;
const J2cap: PillDesign = { ...J2, id: "j2cap", headset: undefined, hair: "ballcap", hairShade: P.jerseyBlue };
const MATE = (i: number): PillDesign => ({ ...CREW(i), id: `mate${i}`, outfit: "jersey", cloth: P.jerseyBlue, shirt: "#F4F1EA", pants: "#E8E4DA", hair: "ballcap", hairShade: P.jerseyBlue, number: undefined });

// ------------------------------------------------------------------ Greenville street
const Oak: React.FC<{ x: number; y: number; s?: number; f: number; c?: string }> = ({ x, y, s = 1, f, c = "#5E8A4A" }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M-22,0 L-14,-200 L14,-200 L22,0 Z" fill="#5A4636" />
    {[[-90, -260, 110], [60, -280, 120], [-20, -360, 130], [110, -200, 90], [-130, -180, 80]].map(([cx, cy, r], i) => (
      <circle key={i} cx={cx + 4 * Math.sin(f / 60 + i)} cy={cy} r={r} fill={shade(c, -0.05 * (i % 3))} />
    ))}
    <circle cx={-40} cy={-380} r={60} fill="#FFFFFF" opacity={0.08} />
  </g>
);

export const greenville = (f: number, id: string): Planes & { step: { x: number; y: number }; street: number } => {
  const floor = 860;
  return {
    bg: "#F6E7C8",
    step: { x: 960, y: floor - 6 },
    street: floor + 150,
    far: (
      <g>
        <VGrad id={`${id}-sky`} y={-700} h={1700} top="#F3C98A" bottom="#F9EBD2" />
        <Bloom id={`${id}-sun`} x={1500} y={300} r={700} color="#FFE2A0" o={0.5} />
        {/* water tower, no lettering */}
        <g transform="translate(1620,640)">
          {[-60, -20, 20, 60].map((x) => <rect key={x} x={x - 5} y={-260} width={10} height={260} fill="#8C9AA8" />)}
          <ellipse cx={0} cy={-300} rx={120} ry={70} fill="#AEB9C4" />
          <path d="M-120,-300 Q0,-420 120,-300 Z" fill="#9AA6B2" />
        </g>
        {Array.from({ length: 12 }, (_, i) => <Oak key={i} x={-600 + i * 300} y={700} s={0.7} f={f} c="#86A86A" />)}
      </g>
    ),
    back: (
      <g>
        {Array.from({ length: 9 }, (_, i) => <Oak key={i} x={-500 + i * 420 + (i % 2) * 90} y={floor - 40} s={1.05} f={f + i * 30} />)}
        {/* neighbours' houses */}
        {[-500, 2400].map((x, i) => (
          <g key={i} transform={`translate(${x},${floor})`}>
            <path d="M-40,-300 L240,-470 L520,-300 Z" fill="#6E4E3A" />
            <rect x={0} y={-300} width={480} height={300} fill={["#C9B69A", "#B8C2B0"][i]} />
            <rect x={60} y={-220} width={90} height={100} fill="#6F7F95" />
            <rect x={320} y={-220} width={90} height={100} fill="#6F7F95" />
          </g>
        ))}
      </g>
    ),
    mid: (
      <g>
        {/* lawn, driveway, street */}
        <rect x={-1600} y={floor} width={5200} height={600} fill="#7BA05B" />
        {Array.from({ length: 60 }, (_, i) => <path key={i} d={`M${-1400 + i * 90},${floor + 40 + (i % 3) * 30} l6,-14 l6,14`} stroke="#5E8A4A" strokeWidth={3} fill="none" />)}
        <rect x={-1600} y={floor + 140} width={5200} height={400} fill="#8A8A88" />
        <rect x={-1600} y={floor + 130} width={5200} height={16} fill="#C9C4B8" />
        {Array.from({ length: 20 }, (_, i) => <rect key={i} x={-1400 + i * 300} y={floor + 290} width={140} height={10} fill="#E9E2D0" />)}
        <path d={`M1260,${floor} L1560,${floor} L1660,${floor + 140} L1220,${floor + 140} Z`} fill="#B5AFA3" />
        {/* the small brick house */}
        <g transform={`translate(960,${floor})`}>
          <path d="M-460,-380 L0,-640 L460,-380 Z" fill="#5A3E30" />
          <path d="M-460,-380 L0,-640 L0,-600 L-420,-380 Z" fill="#FFFFFF" opacity={0.06} />
          <rect x={-420} y={-380} width={840} height={380} fill="#A65A44" />
          {Array.from({ length: 16 }, (_, r) => (
            <g key={r}>
              <rect x={-420} y={-380 + r * 24} width={840} height={2} fill="#8C4836" />
              {Array.from({ length: 18 }, (_, c) => <rect key={c} x={-420 + c * 48 + (r % 2) * 24} y={-380 + r * 24} width={2} height={24} fill="#8C4836" />)}
            </g>
          ))}
          {[-280, 280].map((x) => (
            <g key={x}>
              <rect x={x - 80} y={-300} width={160} height={150} fill="#F2E3C6" />
              <rect x={x - 70} y={-290} width={140} height={130} fill="#8FB3C9" />
              <rect x={x - 4} y={-290} width={8} height={130} fill="#F2E3C6" />
              <rect x={x - 96} y={-300} width={20} height={150} fill="#3C6FB4" />
              <rect x={x + 76} y={-300} width={20} height={150} fill="#3C6FB4" />
            </g>
          ))}
          <rect x={-80} y={-280} width={160} height={250} fill="#3C6FB4" />
          <circle cx={50} cy={-150} r={8} fill={P.brass} />
          <rect x={-150} y={-30} width={300} height={30} fill="#C9C4B8" />
          <rect x={-120} y={-58} width={240} height={30} fill="#D9D3C6" />
          <circle cx={120} cy={-300} r={10} fill="#FFE2A0" />
        </g>
        {/* bike in the drive */}
        <g transform={`translate(1420,${floor + 60})`} stroke="#E2574C" strokeWidth={8} fill="none">
          <circle cx={-60} cy={0} r={44} stroke="#2A2E38" />
          <circle cx={70} cy={0} r={44} stroke="#2A2E38" />
          <path d="M-60,0 L0,-60 L70,0 M0,-60 L-10,-90 M0,0 L-60,0 M0,0 L0,-60 M0,0 L70,0" />
        </g>
      </g>
    ),
    fg: (
      <g>
        {/* picket fence and mailbox */}
        {Array.from({ length: 30 }, (_, i) => {
          const x = -700 + i * 70;
          if (x > 700 && x < 2100) return null;
          return <path key={i} d={`M${x},1180 L${x},1000 L${x + 22},975 L${x + 44},1000 L${x + 44},1180 Z`} fill="#F4F1EA" />;
        })}
        <rect x={-700} y={1040} width={1400} height={18} fill="#E2DDD2" />
        <rect x={2100} y={1040} width={1400} height={18} fill="#E2DDD2" />
        <g transform="translate(2080,1100)">
          <rect x={-8} y={-10} width={16} height={200} fill="#5A4636" />
          <rect x={-70} y={-90} width={140} height={84} rx={40} fill="#3B4252" />
          <rect x={56} y={-120} width={10} height={50} fill="#E2574C" />
        </g>
      </g>
    ),
  };
};

/** A moving truck (box van), facing left. Origin = rear wheel contact. */
const Truck: React.FC<{ f: number; door?: number }> = ({ f, door = 0 }) => (
  <g>
    <rect x={-440} y={-330} width={460} height={290} rx={10} fill="#F4F1EA" />
    <rect x={-440} y={-120} width={460} height={20} fill="#E2574C" />
    <rect x={-580} y={-220} width={150} height={180} rx={24} fill="#E2574C" />
    <path d="M-570,-200 L-470,-200 L-470,-130 L-580,-130 Z" fill="#8FB3C9" />
    <rect x={10} y={-330 + 290 * door} width={16} height={290 * (1 - door)} fill="#D9D3C6" />
    {[-500, -60].map((x) => (
      <g key={x} transform={`translate(${x},-40)`}>
        <circle r={48} fill="#22252E" />
        <circle r={20} fill="#9AA3B5" transform={`rotate(${f * 6})`} />
      </g>
    ))}
  </g>
);

// ------------------------------------------------------------------ the kitchen
const kitchen = (f: number, id: string): Planes & { table: React.ReactNode; floor: number } => {
  const floor = 920;
  return {
    bg: "#E8D3B0",
    floor,
    far: (
      <g>
        <VGrad id={`${id}-yard`} y={-200} h={1200} top="#A9D6E5" bottom="#E9F2DA" />
        <rect x={1100} y={560} width={900} height={400} fill="#9CC47A" />
        <g transform="translate(1500,560)" stroke="#E2574C" strokeWidth={10} fill="none">
          <path d="M-160,0 L-100,-240 L100,-240 L160,0 M-100,-240 L-140,0 M100,-240 L140,0" />
          <path d={`M-40,-240 L${-40 + 20 * Math.sin(f / 30)},-90 M40,-240 L${40 + 20 * Math.sin(f / 30)},-90`} stroke="#5A4636" strokeWidth={4} />
          <rect x={-50 + 20 * Math.sin(f / 30)} y={-94} width={100} height={12} fill="#5A4636" stroke="none" />
        </g>
      </g>
    ),
    back: (
      <g>
        <path d={`M-900,-400 L2900,-400 L2900,${floor} L-900,${floor} Z M1240,170 L1760,170 L1760,560 L1240,560 Z`} fill="#F2E3C6" fillRule="evenodd" />
        {Array.from({ length: 50 }, (_, i) => <rect key={i} x={-900 + i * 80} y={-400} width={2} height={floor + 400} fill="#E3CFAA" />)}
        <rect x={1220} y={150} width={560} height={430} fill="none" stroke="#FFFFFF" strokeWidth={20} />
        <rect x={1494} y={170} width={12} height={390} fill="#FFFFFF" />
        <rect x={1180} y={570} width={640} height={24} fill="#F4F1EA" />
        {/* cabinets and counter */}
        <rect x={-300} y={140} width={980} height={240} fill="#E8A85B" />
        {[0, 1, 2, 3].map((i) => <rect key={i} x={-280 + i * 240} y={160} width={220} height={200} rx={8} fill="#F0B870" />)}
        <rect x={-300} y={620} width={980} height={300} fill="#E8A85B" />
        <rect x={-320} y={600} width={1020} height={28} fill="#D9D3C6" />
        {[0, 1, 2, 3].map((i) => <rect key={i} x={-280 + i * 240} y={650} width={220} height={240} rx={8} fill="#F0B870" />)}
        {/* fridge with drawings */}
        <g transform="translate(820,920)">
          <rect x={0} y={-640} width={300} height={640} rx={20} fill="#E9EEF2" />
          <rect x={0} y={-430} width={300} height={8} fill="#C9D3DE" />
          <rect x={250} y={-600} width={14} height={120} rx={7} fill="#B8C2CC" />
          {[[40, -380, "#FFD23F"], [150, -360, "#7BA05B"], [60, -250, "#3C6FB4"], [170, -230, "#E2574C"]].map(([x, y, c], i) => (
            <g key={i} transform={`rotate(${(i % 2 ? 4 : -5)},${x},${y})`}>
              <rect x={x as number} y={y as number} width={90} height={110} fill="#FFFFFF" />
              <circle cx={(x as number) + 45} cy={(y as number) + 40} r={22} fill={c as string} opacity={0.8} />
              <path d={`M${(x as number) + 14},${(y as number) + 90} q30,-20 60,0`} stroke={c as string} strokeWidth={5} fill="none" />
            </g>
          ))}
        </g>
        <Bloom id={`${id}-sun`} x={1500} y={380} r={800} color="#FFE2A0" o={0.4} />
      </g>
    ),
    mid: <Floor id={`${id}-fl`} y={floor} color="#C9A27A" kind="tile" />,
    table: (
      <g>
        <rect x={340} y={810} width={1100} height={30} rx={8} fill="#A87650" />
        <path d="M340,840 L1440,840 L1420,866 L360,866 Z" fill="#8A5E3E" />
        {[400, 1360].map((x) => <rect key={x} x={x} y={866} width={26} height={64} fill="#7A5236" />)}
        <g transform="translate(1250,812)">
          <rect x={-60} y={-14} width={120} height={14} rx={7} fill="#F4F1EA" />
          <circle cx={-16} cy={-30} r={20} fill="#E2574C" />
          <circle cx={16} cy={-28} r={18} fill="#F2B33D" />
        </g>
        <rect x={830} y={770} width={60} height={40} rx={6} fill="#F4F1EA" />
      </g>
    ),
    fg: (
      <g>
        <g transform="translate(-80,1100)">
          <rect x={0} y={-340} width={40} height={340} fill="#7A5236" />
          <rect x={200} y={-340} width={40} height={340} fill="#7A5236" />
          {[0, 1, 2].map((i) => <rect key={i} x={0} y={-330 + i * 70} width={240} height={30} rx={10} fill="#8A5E3E" />)}
        </g>
      </g>
    ),
  };
};

// ------------------------------------------------------------------ Little League field
const ballfield = (f: number, id: string, opt: { dusk?: number } = {}): Planes & { floor: number } => {
  const floor = 860;
  const { dusk = 0 } = opt;
  return {
    bg: "#F3C98A",
    floor,
    far: (
      <g>
        <VGrad id={`${id}-sky`} y={-700} h={1700} top={dusk ? "#C98A5A" : "#F2B36B"} bottom="#FBE3B8" />
        <Bloom id={`${id}-sun`} x={1400} y={520} r={800} color="#FFE2A0" o={0.6} />
        {[-300, 500, 1500, 2300].map((x, i) => (
          <g key={i} transform={`translate(${x},620)`}>
            <rect x={-8} y={-420} width={16} height={420} fill="#6F7F95" />
            <rect x={-70} y={-470} width={140} height={70} rx={8} fill="#4A5568" />
            {[0, 1, 2].map((k) => [0, 1].map((j) => <circle key={`${k}${j}`} cx={-46 + k * 46} cy={-450 + j * 32} r={12} fill="#FFF4DC" opacity={0.9} />))}
          </g>
        ))}
        <path d="M-1200,700 Q0,600 1200,680 T3400,660 L3400,900 L-1200,900 Z" fill="#9CB87A" />
      </g>
    ),
    back: (
      <g>
        {/* outfield wall, bleachers with a crowd, scoreboard (lamps only), dugout */}
        <rect x={-1400} y={floor - 160} width={4800} height={160} fill="#2E5E4E" />
        <rect x={-1400} y={floor - 170} width={4800} height={12} fill="#FFD23F" />
        <g transform={`translate(-300,${floor - 170})`}>
          {[0, 1, 2, 3].map((r) => <rect key={r} x={r * 30} y={-60 - r * 50} width={900 - r * 60} height={14} fill="#B8C2CC" />)}
          {Array.from({ length: 36 }, (_, i) => {
            const r = i % 4, c = Math.floor(i / 4);
            const bob = Math.max(0, Math.sin(f / 9 + i)) * 4;
            return <g key={i} transform={`translate(${60 + r * 30 + c * 90},${-80 - r * 50 - bob})`}><rect x={-14} y={0} width={28} height={30} rx={10} fill={["#E2574C", "#3C6FB4", "#F2B33D", "#7BA05B", "#C9B69A"][i % 5]} /><circle cx={0} cy={-10} r={13} fill={[O.cream, "#D9A07E", "#A06A47", "#F2C7A6"][i % 4]} /></g>;
          })}
        </g>
        <g transform={`translate(1500,${floor - 170})`}>
          <rect x={-10} y={-200} width={20} height={200} fill="#4A5568" />
          <rect x={-200} y={-380} width={400} height={200} rx={10} fill="#1E2A3A" />
          {Array.from({ length: 12 }, (_, i) => <circle key={i} cx={-150 + (i % 6) * 60} cy={-320 + Math.floor(i / 6) * 70} r={18} fill="#FFD23F" opacity={0.25 + 0.75 * ((i * 7 + Math.floor(f / 30)) % 5 === 0 ? 1 : 0.2)} />)}
        </g>
        <g transform={`translate(2300,${floor})`}>
          <rect x={-300} y={-120} width={600} height={120} fill="#4A4F5C" />
          <rect x={-320} y={-140} width={640} height={24} fill="#3C6FB4" />
        </g>
      </g>
    ),
    mid: (
      <g>
        <rect x={-1600} y={floor} width={5200} height={700} fill="#6E9A4E" />
        {Array.from({ length: 12 }, (_, i) => <rect key={i} x={-1600 + i * 440} y={floor} width={220} height={700} fill="#7BA85A" opacity={0.5} />)}
        <path d={`M200,${floor + 40} Q960,${floor - 30} 1720,${floor + 40} L1900,${floor + 400} L20,${floor + 400} Z`} fill="#C8915E" />
        <ellipse cx={1500} cy={floor + 60} rx={110} ry={26} fill="#B07A4A" />
        <rect x={1480} y={floor + 52} width={40} height={8} fill="#F4F1EA" />
        <path d={`M920,${floor + 170} L1000,${floor + 170} L1010,${floor + 186} L960,${floor + 200} L910,${floor + 186} Z`} fill="#F4F1EA" />
        <path d={`M960,${floor + 190} L300,${floor - 10} M960,${floor + 190} L1620,${floor - 10}`} stroke="#F4F1EA" strokeWidth={6} />
      </g>
    ),
    fg: (
      <g opacity={0.9}>
        {/* chain-link fence */}
        <rect x={-1400} y={-200} width={4800} height={14} fill="#9AA3B5" />
        {Array.from({ length: 70 }, (_, i) => (
          <g key={i} stroke="#B8C2CC" strokeWidth={3} opacity={0.55}>
            <line x1={-1400 + i * 70} y1={-190} x2={-1400 + i * 70 + 700} y2={1500} />
            <line x1={-1400 + i * 70 + 700} y1={-190} x2={-1400 + i * 70} y2={1500} />
          </g>
        ))}
        {[-400, 1500, 2700].map((x) => <rect key={x} x={x} y={-200} width={18} height={1700} fill="#8A93A8" />)}
      </g>
    ),
  };
};

// ------------------------------------------------------------------ exam room
const examRoom = (f: number, id: string): Planes & { floor: number } => {
  const floor = 900;
  return {
    bg: "#C9D3DE",
    floor,
    far: (
      <g>
        <VGrad id={`${id}-sky`} y={-200} h={1200} top="#9AA6B2" bottom="#C9D3DE" />
        {Array.from({ length: 8 }, (_, i) => <rect key={i} x={1180 + i * 70} y={480} width={50} height={26} rx={8} fill={["#6F7F95", "#8A93A8", "#B8C2CC"][i % 3]} />)}
        <rect x={1100} y={506} width={800} height={200} fill="#8A93A8" />
        {Array.from({ length: 5 }, (_, i) => <rect key={i} x={1160 + i * 140} y={560} width={4} height={60} fill="#E9E2D0" />)}
      </g>
    ),
    back: (
      <g>
        <path d={`M-900,-400 L2900,-400 L2900,${floor} L-900,${floor} Z M1160,150 L1820,150 L1820,560 L1160,560 Z`} fill="#DCE3EA" fillRule="evenodd" />
        <rect x={-900} y={560} width={3800} height={floor - 560} fill="#C9D3DE" />
        <rect x={1140} y={130} width={700} height={450} fill="none" stroke="#F4F6F8" strokeWidth={20} />
        {Array.from({ length: 7 }, (_, i) => <rect key={i} x={1160} y={170 + i * 56} width={660} height={10} fill="#F4F6F8" opacity={0.7} />)}
        {/* cabinet, chart (no text), scale, sink */}
        <g transform="translate(-100,180)">
          <rect x={0} y={0} width={560} height={240} rx={8} fill="#B8C2CC" />
          {[0, 1, 2].map((i) => <rect key={i} x={20 + i * 180} y={20} width={160} height={200} rx={6} fill="#C9D3DE" />)}
        </g>
        <g transform="translate(560,220)">
          <rect x={0} y={0} width={200} height={260} fill="#F4F6F8" />
          <rect x={20} y={30} width={160} height={14} rx={7} fill="#6F7F95" />
          {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={20} y={70 + i * 34} width={160 - i * 24} height={10} rx={5} fill="#9AA6B2" />)}
        </g>
        <g transform={`translate(900,${floor})`}>
          <rect x={-10} y={-520} width={20} height={520} fill="#8A93A8" />
          <rect x={-60} y={-560} width={120} height={60} rx={8} fill="#B8C2CC" />
          <rect x={-90} y={-30} width={180} height={30} rx={6} fill="#8A93A8" />
        </g>
        <rect x={-900} y={floor - 18} width={3800} height={18} fill="#9AA6B2" />
      </g>
    ),
    mid: <Floor id={`${id}-fl`} y={floor} color="#B8C2CC" kind="tile" />,
    fg: (
      <g>
        {/* curtain edge and IV pole */}
        <rect x={-500} y={-300} width={3000} height={16} fill="#8A93A8" />
        <path d={`M-500,-290 L220,-290 Q240,300 ${200 + 10 * Math.sin(f / 60)},1400 L-500,1400 Z`} fill="#7FB3B0" />
        {[0, 1, 2, 3].map((i) => <path key={i} d={`M${-400 + i * 150},-290 Q${-390 + i * 150},500 ${-400 + i * 150},1400`} stroke="#6A9C99" strokeWidth={8} fill="none" />)}
        <g transform="translate(2050,1300)">
          <rect x={-6} y={-1200} width={12} height={1200} fill="#B8C2CC" />
          <rect x={-60} y={-1210} width={120} height={10} fill="#B8C2CC" />
          <rect x={20} y={-1180} width={70} height={110} rx={20} fill="#E9F2FA" opacity={0.8} />
        </g>
      </g>
    ),
  };
};

/** The digestive tract as a simple glowing diagram: stomach and coiled gut, inflamed spots pulse. */
const GutDiagram: React.FC<{ f: number; draw: number; hot: number }> = ({ f, draw, hot }) => {
  const d = "M-40,-300 Q-30,-200 30,-170 Q160,-120 120,-40 Q80,20 -60,0 Q-200,-20 -200,70 Q-200,150 -60,150 Q80,150 120,110 Q180,80 200,170 Q210,260 60,260 Q-120,260 -180,230 Q-230,280 -150,320 L0,340";
  const L = 2200;
  const spots: [number, number][] = [[110, -40], [-190, 80], [190, 190], [-160, 240]];
  return (
    <g>
      <path d={d} stroke="#36C2F0" strokeWidth={46} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={0.18} strokeDasharray={`${L * draw} ${L}`} />
      <path d={d} stroke="#BFEFFF" strokeWidth={22} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${L * draw} ${L}`} />
      {spots.map(([x, y], i) => {
        const p = hot * (0.6 + 0.4 * Math.sin(f / 7 + i * 1.3));
        return (
          <g key={i} opacity={clamp(hot * 2)}>
            <Bloom id={`gut-h${i}`} x={x} y={y} r={90} color="#E2574C" o={0.7 * p} />
            <circle cx={x} cy={y} r={20 + 6 * p} fill="#E2574C" opacity={0.85} />
          </g>
        );
      })}
    </g>
  );
};

/** A glowing orb of energy (the competitive drive). */
const Orb: React.FC<{ x: number; y: number; r?: number; f: number; o?: number }> = ({ x, y, r = 40, f, o = 1 }) => (
  <g opacity={o}>
    <Bloom id={`orb-${Math.round(r)}`} x={x} y={y} r={r * 5} color="#FFD23F" o={0.6} />
    <circle cx={x} cy={y} r={r * (1 + 0.06 * Math.sin(f / 5))} fill="#FFE98A" />
    <circle cx={x - r * 0.3} cy={y - r * 0.3} r={r * 0.35} fill="#FFFFFF" opacity={0.8} />
    {[0, 1, 2, 3, 4, 5].map((i) => {
      const a = f / 14 + i;
      return <circle key={i} cx={x + Math.cos(a) * r * 1.7} cy={y + Math.sin(a * 1.3) * r * 1.7} r={4} fill="#FFF4C2" opacity={0.7} />;
    })}
  </g>
);

/** A baseball glove (front), origin = centre. */
const Glove: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <path d="M-90,60 Q-120,-40 -70,-110 Q-50,-140 -30,-100 L-20,-130 Q0,-160 20,-120 L30,-130 Q55,-150 70,-100 Q120,-60 100,40 Q60,110 -10,110 Q-70,110 -90,60 Z" fill="#B0703E" />
    <path d="M-60,20 Q0,-30 60,20" stroke="#7A4A26" strokeWidth={8} fill="none" />
    <path d="M-30,-90 L-20,0 M20,-100 L10,0" stroke="#7A4A26" strokeWidth={5} />
    <ellipse cx={0} cy={60} rx={50} ry={22} fill="#8C5530" />
  </g>
);

const Baseball: React.FC<{ r?: number; rot?: number }> = ({ r = 30, rot = 0 }) => (
  <g transform={`rotate(${rot})`}>
    <circle r={r} fill="#F4F1EA" />
    <path d={`M${-r * 0.6},${-r * 0.8} Q${-r * 0.1},0 ${-r * 0.6},${r * 0.8} M${r * 0.6},${-r * 0.8} Q${r * 0.1},0 ${r * 0.6},${r * 0.8}`} stroke="#E2574C" strokeWidth={r * 0.1} fill="none" strokeDasharray={`${r * 0.12} ${r * 0.1}`} />
  </g>
);

export const CH02: Beats = {
  // fly-in to Greenville, North Carolina
  s6: (lf, { dur }) => {
    const g = MB_PLACE.greenville;
    const v = gview(lf, [[0, -30, 25, 430], [Math.round(dur * 0.8), g[0] + 6, g[1] - 2, 2400], [dur + 30, g[0] + 7, g[1] - 2, 2700]], E.inOutCubic);
    return <WGlobe f={lf} {...v} night={false} id="g-s6" pins={[{ at: g, t: Math.round(dur * 0.55), label: "greenville", flag: "us", side: 1 }]} />;
  },

  // a quiet teenager on the front step tying his shoes, a glove beside him
  "s6.named": (lf, { dur, T }) => {
    const S = greenville(lf, "gv6");
    const k = drift(dur, [960, 640, 1.55], [960, 660, 1.68]);
    const x = 900, y = S.step.y - 44, sc = 0.9;
    const tJ = Math.max(4, T.find(6, "Jimmy"));
    const hd = pillHead(J2cap, x, y, sc, 1);
    return (
      <Shot f={lf} k={k} id="gv6" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg} air={<Motes2 f={lf} n={30} o={0.4} color="#FFF4DC" />}>
        <PillCharacter d={J2cap} f={lf} x={x} y={y} scale={sc} sit={1}
          act={{ seed: 61, expr: [[0, "neutral"], [40, "curious"]], gest: [[0, "wash"], [36, "rest"]], look: [[0, 0, 0.8], [34, 0.1, -0.2]], turn: [[0, 0.1]] }} />
        <g transform={`translate(${x + 130},${y - 22})`}><Glove s={0.45} /></g>
        <Callout f={lf} at={tJ} text="jimmy donaldson" x={hd.wx} y={hd.wy} r={hd.r} side={1} tone="dark" z={zAt(k, tJ)} />
      </Shot>
    );
  },

  // the birth certificate, stamped with the date and place, tiny baseball socks beside it
  s7: (lf, { dur, T }) => {
    const S = tableTop(lf, "tt7", { wood: "#C99A6A" });
    const k = drift(dur, [960, 540, 1.04], [960, 540, 1.13]);
    const tD = T.find(7, "May") - 10;
    const tP = T.find(7, "Wichita") - 6;
    const stamp = (t: number) => clamp((lf - t) / 8);
    const hand = E.inOutSine(clamp((lf - 10) / 70));
    return (
      <Shot f={lf} k={k} id="tt7" bg={S.bg} far={S.far} back={S.back}>
        <g transform="translate(460,170) rotate(-2)">
          <rect x={12} y={16} width={900} height={680} fill="#000" opacity={0.2} />
          <rect width={900} height={680} fill="#F7F1E3" />
          <rect x={24} y={24} width={852} height={632} fill="none" stroke="#C9A27A" strokeWidth={10} />
          <rect x={44} y={44} width={812} height={592} fill="none" stroke="#C9A27A" strokeWidth={3} />
          <rect x={250} y={90} width={400} height={24} rx={12} fill="#B9AE92" />
          {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={110} y={190 + i * 50} width={680} height={3} fill="#D9CFB6" />)}
          <g transform={`translate(260,470) rotate(-6) scale(${1 + 0.4 * (1 - stamp(tP))})`} opacity={stamp(tP)}>
            <rect x={-200} y={-55} width={400} height={95} rx={12} fill="none" stroke="#3C6FB4" strokeWidth={7} />
            <FitWord x={0} y={12} text="wichita, kansas" w={360} size={50} color="#3C6FB4" weight={800} />
          </g>
          <g transform={`translate(640,560) rotate(5) scale(${1 + 0.4 * (1 - stamp(tD))})`} opacity={stamp(tD)}>
            <rect x={-180} y={-55} width={360} height={95} rx={12} fill="none" stroke={P.stampRed} strokeWidth={7} />
            <FitWord x={0} y={12} text="may 7, 1998" w={320} size={52} color={P.stampRed} weight={800} />
          </g>
        </g>
        {/* tiny baseball socks */}
        <g transform="translate(1560,640) rotate(18)">
          {[0, 1].map((i) => (
            <g key={i} transform={`translate(${i * 110},${i * 20})`}>
              <path d="M-30,-150 L30,-150 L30,10 Q30,60 -20,60 L-70,60 Q-90,40 -70,20 L-30,20 Z" fill="#F4F1EA" />
              <rect x={-30} y={-130} width={60} height={14} fill={P.jerseyBlue} />
              <rect x={-30} y={-104} width={60} height={8} fill="#E2574C" />
            </g>
          ))}
        </g>
        <InsertHand x={400 + 260 * hand} y={1260 - 90 * hand} rot={-38} sleeve="#B5715A" cuff="#F1E6D3" skin={P.skinWarm} s={1} shape="flat" />
      </Shot>
    );
  },

  // a moving truck arrives at the small brick house
  "s7.and": (lf, { dur }) => {
    const S = greenville(lf, "gv7");
    const k = drift(dur, [960, 330, 0.95], [960, 600, 1.02], E.inOutSine);
    const tx = 2600 - 1100 * E.outCubic(clamp(lf / 80));
    const ty = S.street - 20;
    const u1 = stroll(lf, 90, dur, 1600, 1800, 60);
    return (
      <Shot f={lf} k={k} id="gv7" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg} air={<Motes2 f={lf} n={30} o={0.4} color="#FFF4DC" />}>
        <g transform={`translate(${tx},${ty}) scale(0.8)`}><Truck f={lf < 80 ? lf : 80} door={clamp((lf - 80) / 20)} /></g>
        <PillCharacter d={SUSAN} f={lf} x={u1.x} y={S.step.y + 70} scale={0.5} facing={u1.facing} walk={u1.walk} act={{ seed: 71, gest: [[0, "carry"]] }} />
        <PillCharacter d={J1} f={lf} x={1980} y={S.step.y + 80} scale={0.52} act={{ seed: 72, expr: [[0, "happy"]], gest: [[0, "wave"], [70, "rest"]], hop: [100] }} />
      </Shot>
    );
  },

  // his mother at the kitchen table with her young son; a second chair stands empty
  "s7.susan": (lf, { dur, T }) => {
    const S = kitchen(lf, "kt7");
    const k = drift(dur, [930, 600, 1.18], [950, 610, 1.28]);
    const tS = T.find(7, "Susan");
    const mx = 690, my = S.floor, ms = 1.28;
    const hd = pillHead(SUSAN, mx, my, ms, 1);
    const cal = clamp((lf - T.find(7, "2007") + 20) / 14);
    return (
      <Shot f={lf} k={k} id="kt7" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg} air={<Motes2 f={lf} n={24} o={0.35} color="#FFF4DC" />}>
        {/* the empty chair */}
        <g transform={`translate(1240,${S.floor})`}>
          <rect x={-70} y={-330} width={140} height={20} rx={8} fill="#8A5E3E" />
          <rect x={-70} y={-330} width={16} height={330} fill="#7A5236" />
          <rect x={54} y={-330} width={16} height={330} fill="#7A5236" />
          <rect x={-80} y={-160} width={160} height={18} rx={6} fill="#8A5E3E" />
        </g>
        <PillCharacter d={SUSAN} f={lf} x={mx} y={my} scale={ms} sit={1} act={{ seed: 73, expr: [[0, "tired"], [60, "happy"]], gest: [[0, "clasp"]], look: [[0, 0.7, 0.1]], turn: [[0, 0.3]] }} />
        <PillCharacter d={J1} f={lf} x={1010} y={my} scale={1.12} sit={1} fidget={1} act={{ seed: 74, expr: [[0, "happy"]], gest: [[0, "rest"]], look: [[0, -0.6, -0.2]] }} />
        {S.table}
        <g transform="translate(330,330) scale(0.5)" opacity={cal}>
          <Calendar lines={["2007"]} head="#3C6FB4" />
        </g>
        <Callout f={lf} at={tS} text="susan parisher" x={hd.wx} y={hd.wy} r={hd.r} side={-1} dy={-30} tone="dark" z={zAt(k, tS)} />
      </Shot>
    );
  },

  // Little League in golden light: the kid at the plate wiggles the bat
  s8: (lf, { dur }) => {
    const S = ballfield(lf, "bf8");
    const k = drift(dur, [820, 640, 1.1], [1060, 650, 1.14]);
    const wig = 10 * Math.sin(lf / 6);
    const bat = (
      <g transform={`rotate(${-150 + wig})`}>
        <path d="M-6,0 L6,0 L12,150 Q0,162 -12,150 Z" fill="#C99A6A" />
        <rect x={-8} y={-20} width={16} height={28} rx={6} fill="#22252E" />
      </g>
    );
    return (
      <Shot f={lf} k={k} id="bf8" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg} air={<Motes2 f={lf} n={30} o={0.45} color="#FFF4DC" />}>
        <PillCharacter d={MATE(3)} f={lf} x={1500} y={S.floor + 60} scale={0.55} facing={-1} act={{ seed: 81, gest: [[0, "hold"], [60, "fist"]], expr: [[0, "earnest"]] }} />
        <PillCharacter d={COACH} f={lf} x={2250} y={S.floor} scale={0.6} facing={-1} act={{ seed: 82, gest: [[0, "fold"]], expr: [[0, "earnest"]] }} />
        <PillCharacter d={J1} f={lf} x={760} y={S.floor + 190} scale={0.95} act={{ seed: 83, expr: [[0, "earnest"]], gest: [[0, "fist"]], look: [[0, 0.9, 0]], turn: [[0, 0.5]] }} rightProp={bat} />
        <PillCharacter d={MATE(1)} f={lf} x={1080} y={S.floor + 200} scale={0.85} sit={0.6} facing={-1} act={{ seed: 84, gest: [[0, "hold"]], expr: [[0, "neutral"]] }} />
      </Shot>
    );
  },

  // his eyes under the cap brim; a college pennant floats in his thoughts
  s9: (lf, { dur }) => {
    const S = ballfield(lf, "bf9");
    const x = 900, y = 1880, sc = 2.6;
    const hd = pillHead(J1, x, y, sc);
    const k = drift(dur, [hd.wx + 80, hd.wy + 40, 1.0], [hd.wx + 60, hd.wy + 20, 1.08]);
    const pen = clamp((lf - 20) / 30);
    return (
      <Shot f={lf} k={k} id="bf9" bg={S.bg} far={S.far} back={S.back} mid={S.mid} air={<Motes2 f={lf} n={20} o={0.5} color="#FFF4DC" />}>
        <PillCharacter d={J1} f={lf} x={x} y={y} scale={sc} act={{ seed: 91, expr: [[0, "earnest"], [50, "proud"]], gest: [[0, "rest"]], look: [[0, 0.8, -0.4]], turn: [[0, 0.2]] }} />
        <g transform={`translate(${hd.wx + 520},${hd.wy - 220 + 10 * Math.sin(lf / 20)}) rotate(${-8 + 3 * Math.sin(lf / 25)}) scale(${0.8 + 0.2 * pen})`} opacity={pen}>
          <Bloom id="bf9-pg" x={80} y={0} r={260} color="#FFE2A0" o={0.5} />
          <rect x={-14} y={-90} width={14} height={260} fill="#8A5E3E" />
          <path d="M0,-90 L300,-30 L0,40 Z" fill="#3C6FB4" />
          <path d="M0,-90 L300,-30 L0,-60 Z" fill="#FFFFFF" opacity={0.15} />
          <circle cx={80} cy={-30} r={22} fill="#FFD23F" />
        </g>
      </Shot>
    );
  },

  // a baseball rolls slowly off a table edge into shadow
  s10: (lf, { dur }) => {
    const S = tableTop(lf, "tt10", { wood: "#9C7650", dark: clamp((lf - 40) / 120) * 0.45 });
    const k = drift(dur, [960, 520, 1.1], [1100, 560, 1.18]);
    const t = clamp(lf / 140);
    const x = 700 + 640 * E.inOutSine(t);
    const fall = clamp((lf - 120) / 40);
    return (
      <Shot f={lf} k={k} id="tt10" bg={S.bg} far={S.far} back={S.back}>
        <rect x={1380} y={-600} width={2000} height={2400} fill="#0A0D16" opacity={0.85} />
        <path d="M1380,-600 L1380,1800" stroke="#5A4636" strokeWidth={16} />
        <g transform={`translate(${x + fall * 60},${560 + fall * 30}) scale(${1 - 0.35 * fall})`} opacity={1 - fall * 0.9}>
          <ellipse cx={10} cy={18} rx={60} ry={50} fill="#000" opacity={0.25} />
          <Baseball r={56} rot={(x - 700) * 0.9} />
        </g>
        <g transform="translate(420,700) rotate(-20)"><Glove s={0.9} /></g>
      </Shot>
    );
  },

  // exam room: the teen on the bed, the doctor with a tablet
  s11: (lf, { dur }) => {
    const S = examRoom(lf, "ex11");
    const k = drift(dur, [980, 560, 1.08], [960, 560, 1.18]);
    const bed = (
      <g transform={`translate(760,${S.floor})`}>
        <rect x={-300} y={-300} width={600} height={60} rx={14} fill="#E9F2FA" />
        <rect x={-300} y={-250} width={600} height={30} fill="#B8C2CC" />
        <rect x={-280} y={-220} width={20} height={220} fill="#8A93A8" />
        <rect x={260} y={-220} width={20} height={220} fill="#8A93A8" />
        <path d="M-300,-300 L-300,-380 Q-300,-400 -270,-400 L-150,-400 L-150,-300 Z" fill="#E9F2FA" />
      </g>
    );
    return (
      <Shot f={lf} k={k} id="ex11" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg} air={<Motes2 f={lf} n={14} o={0.25} />}>
        {bed}
        <PillCharacter d={J2sick} f={lf} x={760} y={S.floor - 260} scale={0.95} sit={1} act={{ seed: 111, expr: [[0, "nervous"], [80, "sad"]], gest: [[0, "clasp"]], look: [[0, 0.7, 0.1], [90, 0.2, 0.5]] }} />
        <PillCharacter d={DOCTOR} f={lf} x={1300} y={S.floor} scale={1.02} facing={-1}
          act={{ seed: 112, expr: [[0, "earnest"]], gest: [[0, "hold"], [70, "explain"]], look: [[0, -0.2, 0.6], [60, -0.7, 0]] }}
          rightProp={<rect x={-50} y={-70} width={100} height={130} rx={10} fill="#2B3242" />} />
      </Shot>
    );
  },

  // a simple glowing diagram of the digestive tract; inflamed sections pulse red
  "s11.chronic": (lf, { dur, T }) => {
    const S = examRoom(lf, "ex11c");
    const k = drift(dur, [960, 500, 1.0], [960, 490, 1.06]);
    const tI = T.find(11, "inflames");
    return (
      <Shot f={lf} k={k} id="ex11c" bg="#1A2238" far={<rect x={-900} y={-600} width={3800} height={2400} fill="#1A2238" />}>
        {/* a lightbox on the wall */}
        <rect x={500} y={90} width={920} height={860} rx={24} fill="#22304E" />
        <rect x={530} y={120} width={860} height={800} rx={14} fill="#16203A" />
        {Array.from({ length: 9 }, (_, i) => <rect key={i} x={530} y={120 + i * 100} width={860} height={2} fill="#2C3E66" />)}
        <Bloom id="ex11c-gl" x={960} y={520} r={700} color="#36C2F0" o={0.25} />
        <g transform="translate(960,500) scale(1.1)">
          <GutDiagram f={lf} draw={E.inOutSine(clamp(lf / 70))} hot={clamp((lf - tI + 10) / 30)} />
        </g>
      </Shot>
    );
  },

  // the teen jogs behind teammates in a loose jersey, then stops, hands on knees
  s12: (lf, { dur }) => {
    const S = ballfield(lf, "bf12", { dusk: 1 });
    const stop = 150;
    const me = stroll(lf, 0, stop, 200, 900, 90);
    const k = path([[0, 600, 720, 1.05], [stop, 1100, 720, 1.1, E.inOutSine], [dur, 1180, 730, 1.14, E.inOutSine]]);
    const mates = [0, 1, 2].map((i) => stroll(lf, 0, dur, 700 + i * 160, 1800 + i * 160, 110));
    return (
      <Shot f={lf} k={k} id="bf12" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg} air={<Motes2 f={lf} n={20} o={0.4} color="#FFF4DC" />}>
        {mates.map((m, i) => (
          <PillCharacter key={i} d={MATE(i + 4)} f={lf} x={m.x} y={S.floor + 120 + i * 10} scale={0.72} facing={m.facing} walk={{ phase: m.walk.phase, amt: 1 }} act={{ seed: 120 + i, expr: [[0, "earnest"]] }} />
        ))}
        <PillCharacter d={J2sick} f={lf} x={me.x} y={S.floor + 160} scale={0.78} facing={1} walk={me.walk}
          act={{ seed: 125, expr: [[0, "tired"], [stop, "sad"]], gest: [[0, "rest"], [stop, "wash"]], look: [[0, 0.6, 0], [stop, 0.2, 0.8]] }} />
      </Shot>
    );
  },

  // a glowing orb of energy leaves the glove and floats away
  s13: (lf, { dur }) => {
    const S = stage(lf, "st13", { top: "#2A2E45", bottom: "#6F7F95", floor: "#3A3F55", cards: ["#4A5068", "#3C4256"], spot: [900, 400], spotColor: "#FFD23F", skyline: "none" });
    const k = drift(dur, [900, 540, 1.08], [1080, 460, 1.14]);
    const t = E.inOutSine(clamp((lf - 30) / (dur - 30)));
    const ox = 820 + t * 520, oy = 700 - t * 420 + 30 * Math.sin(lf / 20);
    return (
      <Shot f={lf} k={k} id="st13" bg={S.bg} far={S.far} back={S.back} mid={S.mid} air={<Motes2 f={lf} n={20} o={0.35} color="#FFF4C2" />}>
        <g transform="translate(820,780)"><Glove s={1.4} /></g>
        <Orb x={ox} y={oy} r={44} f={lf} o={clamp(lf / 20)} />
      </Shot>
    );
  },

  // SNAP: the orb flies into the laptop screen; the boy's face lights up
  s14: (lf, { dur }) => {
    const flare = clamp((lf - 34) / 16) * (1 - clamp((lf - 70) / 40) * 0.5);
    const S = bedroom(lf, "bd14", { mode: "night", lapGlow: 1 + flare * 1.5, screen: <rect x={-150} y={-200} width={300} height={190} fill={flare > 0 ? "#BFEFFF" : "#2C3E66"} opacity={0.4 + 0.6 * flare} /> });
    const k = drift(dur, [940, 600, 1.9], [960, 610, 2.0]);
    const t = clamp(lf / 34);
    const ox = 300 + (BED.lapX - 300) * E.inCubic(t), oy = 420 + (BED.deskTop - 120 - 420) * t;
    return (
      <Shot f={lf} k={k} id="bd14" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg}>
        {S.laptop}
        <PillCharacter d={J2} f={lf} x={BED.chairX} y={BED.floor} scale={1.25} sit={1} facing={-1} tint={[P.monitor, 0.1 + 0.08 * flare]}
          act={{ seed: 141, expr: [[0, "neutral"], [36, "shocked"], [60, "joy"]], gest: [[0, "type"], [50, "rest"]], look: [[0, 0.6, 0.3], [36, 0.2, 0]], turn: [[0, 0.25]] }} />
        {S.deskFront}
        {lf < 40 && <Orb x={ox} y={oy} r={30} f={lf} o={1 - clamp((lf - 30) / 8)} />}
      </Shot>
    );
  },
};
