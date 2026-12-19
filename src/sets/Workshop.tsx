// Clockmaker's workshop at night: a 3800px-wide panorama set (x: -400..3400).
// Otto's corner (wall clock, bench) on the left, Lena's corner (door, clock shelf) on the right.
import React from "react";
import { C } from "../style/tokens";
import { noise1, shade } from "../lib/anim";
import { Books, Gear, Lamp, WallClock, ClockFace } from "../components/props/props";
import { Glow, LightShaft, Motes } from "../components/fx/fx";

const X0 = -400;
const X1 = 3400;
const WALL_BOTTOM = 770;

export const WorkshopWall: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <defs>
      <linearGradient id="ws-wall" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={shade(C.wallCream, -0.18)} />
        <stop offset="0.7" stopColor={C.wallCream} />
        <stop offset="1" stopColor={shade(C.wallCream, -0.05)} />
      </linearGradient>
      <linearGradient id="ws-floor" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={C.floorDark} />
        <stop offset="1" stopColor={C.floor} />
      </linearGradient>
      <linearGradient id="ws-night" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={C.nightTop} />
        <stop offset="1" stopColor={C.nightBottom} />
      </linearGradient>
      <radialGradient id="ws-lampwash" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#FFD9A0" stopOpacity="0.38" />
        <stop offset="1" stopColor="#FFD9A0" stopOpacity="0" />
      </radialGradient>
    </defs>
    {/* wall */}
    <rect x={X0} y={-300} width={X1 - X0} height={WALL_BOTTOM + 300} fill="url(#ws-wall)" />
    {Array.from({ length: 34 }, (_, i) => (
      <g key={i}>
        <rect x={X0 + i * 115} y={-300} width={115} height={WALL_BOTTOM + 300} fill={i % 2 ? "#000" : "#FFF"} opacity={0.025} />
        <rect x={X0 + i * 115} y={-300} width={3} height={WALL_BOTTOM - 180 + 300} fill={C.wallPlankSeam} opacity={0.55} />
      </g>
    ))}
    {/* wainscot */}
    <rect x={X0} y={WALL_BOTTOM - 190} width={X1 - X0} height={190} fill={C.wainscot} />
    <rect x={X0} y={WALL_BOTTOM - 196} width={X1 - X0} height={14} fill={C.wainscotDark} />
    <rect x={X0} y={WALL_BOTTOM - 196} width={X1 - X0} height={4} fill={shade(C.wainscot, 0.18)} />
    {Array.from({ length: 20 }, (_, i) => (
      <rect key={i} x={X0 + 40 + i * 190} y={WALL_BOTTOM - 160} width={150} height={130} rx={6} fill={C.wainscotDark} opacity={0.45} />
    ))}
    {/* floor */}
    <rect x={X0} y={WALL_BOTTOM} width={X1 - X0} height={700} fill="url(#ws-floor)" />
    {Array.from({ length: 9 }, (_, i) => (
      <rect key={i} x={X0} y={WALL_BOTTOM + 18 + i * i * 9} width={X1 - X0} height={2.5} fill={C.floorDark} opacity={0.5} />
    ))}
    {/* floorboard seams converging to a vanishing point above the room centre */}
    {Array.from({ length: 40 }, (_, i) => {
      const x = X0 + i * 100;
      const vx = 1500;
      return <line key={`fb${i}`} x1={x + (vx - x) * 0.0} y1={WALL_BOTTOM} x2={x + (x - vx) * 0.9} y2={WALL_BOTTOM + 700} stroke={C.floorDark} strokeWidth={2} opacity={0.35} />;
    })}
    <rect x={X0} y={WALL_BOTTOM} width={X1 - X0} height={10} fill="#000" opacity={0.18} />

    {/* window (night) between the two corners */}
    <g transform="translate(1720,130)">
      <rect x={-20} y={-20} width={340} height={360} rx={8} fill={C.woodDark} />
      <rect x={0} y={0} width={300} height={320} fill="url(#ws-night)" />
      {Array.from({ length: 18 }, (_, i) => (
        <circle key={i} cx={(i * 97) % 300} cy={(i * 53) % 220 + 10} r={i % 3 === 0 ? 2.6 : 1.6} fill={C.star} opacity={0.5 + 0.5 * Math.sin(f / 20 + i)} />
      ))}
      <circle cx={220} cy={70} r={30} fill={C.moon} />
      <path d="M0,320 L0,250 L60,220 L110,250 L170,205 L230,245 L300,215 L300,320 Z" fill="#2C3360" />
      {[0, 1, 2, 3].map((k) => (
        <rect key={k} x={40 + k * 66} y={268 + (k % 2) * 10} width={14} height={16} fill={C.windowWarm} opacity={0.85} />
      ))}
      <rect x={146} y={0} width={10} height={320} fill={C.woodDark} />
      <rect x={0} y={155} width={300} height={10} fill={C.woodDark} />
      <rect x={-34} y={320} width={368} height={22} rx={4} fill={C.wood} />
      <rect x={-34} y={320} width={368} height={5} fill={C.woodLight} />
    </g>

    {/* ---------- Otto's corner ---------- */}
    {/* tool board */}
    <g transform="translate(980,90)">
      <rect x={0} y={0} width={480} height={250} rx={6} fill={C.wood} />
      <rect x={0} y={0} width={480} height={6} fill={C.woodLight} />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <g key={i} transform={`translate(${40 + i * 62},30) rotate(${2 * noise1(f / 90 + i, 3)},0,0)`}>
          <line x1={0} y1={0} x2={0} y2={120 + (i % 3) * 30} stroke={C.steel} strokeWidth={6} strokeLinecap="round" />
          <circle cx={0} cy={130 + (i % 3) * 30} r={10} fill={i % 2 ? C.woodLight : C.brass} />
        </g>
      ))}
    </g>
    {/* drawer cabinet */}
    <g transform="translate(260,250)">
      <rect x={0} y={0} width={190} height={520} rx={6} fill={C.woodDark} />
      <rect x={-10} y={-14} width={210} height={20} rx={4} fill={C.wood} />
      {Array.from({ length: 24 }, (_, i) => (
        <g key={i} transform={`translate(${14 + (i % 3) * 58},${20 + Math.floor(i / 3) * 61})`}>
          <rect width={50} height={52} rx={4} fill={C.wood} />
          <rect width={50} height={4} fill={C.woodLight} opacity={0.7} />
          <circle cx={25} cy={28} r={4} fill={C.brass} />
        </g>
      ))}
    </g>
    {/* the wall clock — match-cut target, face centre at (640, 240) */}
    <WallClock x={640} y={240} s={1} f={f} id="ws-wallclock" />
    {/* shelf with books */}
    <g transform="translate(-260,300)">
      <rect x={0} y={0} width={420} height={16} fill={C.wood} />
      <rect x={0} y={0} width={420} height={4} fill={C.woodLight} />
      <Books x={20} y={0} n={14} seed={2} />
    </g>

    {/* ---------- Lena's corner ---------- */}
    {/* door */}
    <g transform="translate(2850,120)">
      <rect x={-20} y={-20} width={300} height={670} rx={10} fill={C.woodDeep} />
      <rect x={0} y={0} width={260} height={650} rx={6} fill={C.tealDark} />
      <rect x={24} y={30} width={212} height={260} rx={6} fill={C.teal} />
      <rect x={24} y={330} width={212} height={290} rx={6} fill={C.teal} />
      <circle cx={225} cy={330} r={10} fill={C.brass} />
    </g>
    {/* clock shelf */}
    <g transform="translate(2180,330)">
      <rect x={0} y={0} width={560} height={18} fill={C.wood} />
      <rect x={0} y={0} width={560} height={4} fill={C.woodLight} />
      {[60, 190, 320, 460].map((cx, i) => (
        <g key={i} transform={`translate(${cx},${-48 - (i % 2) * 10})`}>
          <rect x={-40} y={-40} width={80} height={88} rx={i % 2 ? 40 : 10} fill={[C.royalRed, C.teal, C.mustard, C.plum][i]} />
          <ClockFace r={28} f={f} id={`ws-shelf-${i}`} numerals={false} speed={1 + i * 0.5} hour={3 + i * 2} />
        </g>
      ))}
    </g>
    <g transform="translate(2180,560)">
      <rect x={0} y={0} width={560} height={18} fill={C.wood} />
      <rect x={0} y={0} width={560} height={4} fill={C.woodLight} />
      <Books x={30} y={0} n={9} seed={5} />
      <g transform="translate(360,-20)">
        <Gear r={36} rot={f * 0.6} />
      </g>
      <g transform="translate(440,-40)">
        <Gear r={24} teeth={9} rot={-f * 0.9} color={C.steel} />
      </g>
    </g>
    {/* potted plant */}
    <g transform="translate(3200,770)">
      <path d="M-50,0 L-40,-80 L40,-80 L50,0 Z" fill={C.brick} />
      <rect x={-48} y={-90} width={96} height={16} rx={3} fill={shade(C.brick, 0.1)} />
      {[-40, -15, 10, 35, -28, 22].map((a, i) => (
        <ellipse key={i} cx={0} cy={-150} rx={18} ry={70} fill={i % 2 ? C.pine : C.pineLight} transform={`rotate(${a + 3 * noise1(f / 80 + i, 2)},0,-90)`} />
      ))}
    </g>

    {/* rugs */}
    <g transform="translate(700,905)">
      <ellipse cx={0} cy={0} rx={520} ry={70} fill={C.rugRed} />
      <ellipse cx={0} cy={0} rx={470} ry={56} fill="none" stroke={C.rugGold} strokeWidth={6} />
      {[-300, -150, 0, 150, 300].map((x) => (
        <path key={x} d={`M${x},-22 L${x + 24},0 L${x},22 L${x - 24},0 Z`} fill={C.rugGold} />
      ))}
    </g>
    <g transform="translate(2550,920)">
      <ellipse cx={0} cy={0} rx={480} ry={64} fill={C.teal} />
      <ellipse cx={0} cy={0} rx={430} ry={50} fill="none" stroke={C.cream} strokeWidth={5} />
    </g>
    {/* warm lamp wash on wall */}
    <ellipse cx={1240} cy={520} rx={900} ry={520} fill="url(#ws-lampwash)" />
  </g>
);

/** Workbench in front of the wall (depth ~0.95). */
export const WorkshopBench: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <ellipse cx={1300} cy={905} rx={420} ry={26} fill="#000" opacity={0.22} />
    <g transform="translate(1000,640)">
      <rect x={0} y={0} width={620} height={34} rx={6} fill={C.wood} />
      <rect x={0} y={0} width={620} height={7} rx={3} fill={C.woodLight} />
      <rect x={20} y={34} width={580} height={70} fill={C.woodDark} />
      <rect x={380} y={48} width={190} height={42} rx={4} fill={C.wood} />
      <circle cx={475} cy={69} r={6} fill={C.brass} />
      <rect x={30} y={100} width={30} height={170} fill={C.woodDark} />
      <rect x={560} y={100} width={30} height={170} fill={C.woodDark} />
      <rect x={30} y={210} width={560} height={16} fill={C.woodDeep} />
      {/* tools & gears on bench */}
      <g transform="translate(120,-6)">
        <Gear r={30} rot={f * 0.8} />
      </g>
      <g transform="translate(168,-28)">
        <Gear r={20} teeth={10} rot={-f * 1.2} color={C.steel} />
      </g>
      <rect x={230} y={-14} width={90} height={14} rx={4} fill={C.steelDark} />
      <rect x={300} y={-46} width={12} height={34} fill={C.steel} />
      <g transform="translate(400,-4)">
        <ellipse cx={0} cy={0} rx={30} ry={6} fill={C.steelDark} />
        <rect x={-4} y={-40} width={8} height={40} fill={C.steelDark} />
        <circle cx={0} cy={-48} r={16} fill="none" stroke={C.brass} strokeWidth={5} />
      </g>
      {Array.from({ length: 7 }, (_, i) => (
        <circle key={i} cx={470 + i * 16} cy={-4 - (i % 2) * 3} r={3.5} fill={i % 2 ? C.brass : C.steel} />
      ))}
    </g>
    <Lamp x={1530} y={644} s={0.9} f={f} />
    <Glow id="ws-lampglow" x={1530} y={522} r={360} opacity={0.55} f={f} />
  </g>
);

/** Foreground framing elements (depth ~1.4). */
export const WorkshopFG: React.FC<{ f: number }> = ({ f }) => (
  <g>
    {/* hanging pendant lamp, swaying */}
    <g transform={`translate(1150,-40) rotate(${1.5 * Math.sin(f / 95)})`}>
      <line x1={0} y1={-200} x2={0} y2={60} stroke={C.woodDeep} strokeWidth={5} />
      <path d="M-70,60 L70,60 L40,10 L-40,10 Z" fill={C.woodDeep} />
      <ellipse cx={0} cy={62} rx={30} ry={8} fill={C.glowWarm} />
    </g>
    <Glow id="ws-pendglow" x={1150} y={40} r={260} opacity={0.4} f={f} />
    {/* foreground shelf edge bottom-left & crates bottom-right */}
    <g transform="translate(-420,980)">
      <rect x={0} y={0} width={560} height={160} rx={10} fill={C.woodDeep} />
      <rect x={0} y={0} width={560} height={12} rx={6} fill={C.woodDark} />
    </g>
    <g transform="translate(3250,960)">
      <rect x={0} y={0} width={260} height={200} rx={8} fill={C.woodDark} />
      <rect x={0} y={0} width={260} height={10} fill={C.wood} />
      <line x1={0} y1={0} x2={260} y2={200} stroke={C.woodDeep} strokeWidth={14} />
    </g>
  </g>
);

export const WorkshopAir: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <LightShaft id="ws-shaft" f={f} x1={1870} y1={140} w1={280} x2={1500} y2={1000} w2={640} color="#B9C8FF" opacity={0.16} />
    <Motes f={f} n={90} seed={4} area={[-400, -100, 3800, 1200]} color="#FFEBC8" opacity={0.55} />
  </g>
);
