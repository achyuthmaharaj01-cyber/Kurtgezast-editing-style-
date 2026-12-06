// Film-specific sets and helpers for the Buffett film, assembled from the kit.
import React from "react";
import { AbsoluteFill } from "remotion";
import { C, FONT, W, H } from "../../style/tokens";
import { noise1, rand, shade } from "../../lib/anim";
import { CamKeys } from "../../components/camera/Camera";
import { NameLabel } from "../../components/NameLabel";
import { ContactShadow } from "../../components/props/biz";
import { scr } from "./tl";

/** Screen-space overlay (labels, big numbers). */
export const Overlay: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>{children}</svg>
  </AbsoluteFill>
);

/** Name label in screen space pointing at a world point that moves with the camera. */
export const Tag: React.FC<{ f: number; at: number; hold?: number; text: string; k: CamKeys; wx: number; wy: number; dx: number; dy: number; size?: number; depth?: number }> = ({
  f, at, hold = 150, text, k, wx, wy, dx, dy, size = 60, depth = 1,
}) => {
  const p = scr(k, f, wx, wy, depth);
  return <NameLabel f={f} at={at} hold={hold} text={text} x={p.x + dx} y={p.y + dy} ax={-dx * 0.8} ay={-dy * 0.8 - size * 0.25} size={size} side={dx > 0 ? -1 : 1} />;
};

/** Side-on car you can see the driver in: back body, driver (children), then the door panel
 *  with the window cut out. Origin = ground under the car centre; faces left. */
export const CarSide: React.FC<{ x: number; y: number; s?: number; color?: string; roll?: number; children?: React.ReactNode }> = ({ x, y, s = 1, color = C.suitNavy, roll = 0, children }) => {
  const body = "M-240,-40 Q-244,-96 -180,-104 L-120,-110 Q-80,-186 0,-188 L80,-186 Q130,-180 160,-112 L220,-102 Q256,-92 250,-40 Z";
  const win = "M-104,-114 Q-70,-172 -6,-172 L-6,-114 Z M8,-172 L70,-170 Q110,-162 132,-114 L8,-114 Z";
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <ContactShadow rx={260} y={6} o={0.3} />
      {/* interior seen through the windows */}
      <defs>
        <clipPath id={`car-win-${Math.round(x)}`}>
          <path d={win} />
        </clipPath>
      </defs>
      <path d={win} fill={shade(C.suitNavyDark, -0.2)} />
      <g clipPath={`url(#car-win-${Math.round(x)})`}>{children}</g>
      <path d={`${body} ${win}`} fill={color} fillRule="evenodd" />
      <path d="M-104,-114 Q-70,-172 -6,-172 L-6,-114 Z" fill="#FFFFFF" opacity={0.06} />
      <path d="M-230,-92 L230,-92" stroke="#FFFFFF" strokeWidth={4} opacity={0.12} />
      <rect x={-246} y={-54} width={496} height={14} rx={7} fill={C.steel} />
      <ellipse cx={-236} cy={-72} rx={12} ry={9} fill={C.windowGlow} />
      <path d="M0,-112 L0,-44" stroke={shade(color, -0.3)} strokeWidth={3} />
      <rect x={30} y={-92} width={30} height={7} rx={3.5} fill={C.steel} />
      {[-150, 150].map((wx, i) => (
        <g key={i} transform={`translate(${wx},-30)`}>
          <circle r={46} fill={C.ink} />
          <circle r={23} fill={C.steel} />
          <g transform={`rotate(${roll})`}>
            {[0, 60, 120].map((a) => (
              <rect key={a} x={-2} y={-21} width={4} height={42} fill={C.steelDark} transform={`rotate(${a})`} />
            ))}
          </g>
        </g>
      ))}
    </g>
  );
};

/** Small breakfast drive-thru kiosk (generic, no brand dress). Origin = ground centre. */
export const Kiosk: React.FC<{ x: number; y: number; f: number }> = ({ x, y, f }) => (
  <g transform={`translate(${x},${y})`}>
    <ContactShadow rx={330} y={6} o={0.22} />
    <rect x={-280} y={-380} width={560} height={380} fill={C.timberWhite} />
    <rect x={-280} y={-380} width={280} height={380} fill="#FFFFFF" opacity={0.05} />
    <rect x={-300} y={-420} width={600} height={50} rx={6} fill={C.woodDark} />
    {/* awning */}
    {Array.from({ length: 10 }, (_, i) => (
      <path key={i} d={`M${-290 + i * 58},-370 L${-232 + i * 58},-370 L${-232 + i * 58},-320 Q${-261 + i * 58},-300 ${-290 + i * 58},-320 Z`} fill={i % 2 ? C.cream : C.teal} />
    ))}
    <rect x={-210} y={-280} width={260} height={170} rx={8} fill={C.windowWarm} />
    <rect x={-210} y={-280} width={260} height={170} rx={8} fill={C.windowGlow} opacity={0.25 + 0.08 * noise1(f / 40, 2)} />
    <rect x={-84} y={-280} width={8} height={170} fill={C.woodDark} />
    <rect x={-230} y={-110} width={300} height={16} rx={4} fill={C.woodDark} />
    {/* menu board */}
    <rect x={100} y={-300} width={150} height={190} rx={10} fill={C.chalk} />
    {[0, 1, 2, 3].map((i) => (
      <rect key={i} x={118} y={-270 + i * 40} width={i % 2 ? 80 : 110} height={10} rx={5} fill={C.chalkLine} opacity={0.6} />
    ))}
    <text x={0} y={-386} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={44} fill={C.cream}>breakfast</text>
    {/* sign pole */}
    <rect x={-380} y={-520} width={18} height={520} fill={C.steelDark} />
    <circle cx={-371} cy={-560} r={70} fill={C.brick} />
    <circle cx={-371} cy={-560} r={56} fill={C.cream} />
    <path d="M-401,-560 Q-371,-520 -341,-560" stroke={C.brick} strokeWidth={10} fill="none" strokeLinecap="round" />
    <circle cx={-391} cy={-580} r={7} fill={C.brick} />
    <circle cx={-351} cy={-580} r={7} fill={C.brick} />
  </g>
);

/** Buffett's modest Omaha house: stucco, dormer, porch, hedges. */
export const BuffettHouse: React.FC<{ x: number; y: number; f: number; lit?: number; s?: number }> = ({ x, y, f, lit = 0, s = 1 }) => {
  const win = shade(C.slateBlue, 0);
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <ContactShadow rx={420} y={8} o={0.22} />
      <rect x={180} y={-560} width={44} height={200} fill={C.brickWall} />
      <rect x={-340} y={-330} width={680} height={330} fill={C.stone} />
      <rect x={-340} y={-330} width={340} height={330} fill="#FFFFFF" opacity={0.06} />
      <path d="M-380,-322 L0,-560 L380,-322 Z" fill={C.roofSlate} />
      <path d="M-380,-322 L0,-560 L0,-540 L-350,-322 Z" fill="#FFFFFF" opacity={0.08} />
      <g transform="translate(0,-420)">
        <rect x={-60} y={-50} width={120} height={80} fill={C.stone} />
        <path d="M-80,-44 L0,-104 L80,-44 Z" fill={shade(C.roofSlate, -0.08)} />
        <rect x={-36} y={-34} width={72} height={52} fill={win} />
        <rect x={-36} y={-34} width={72} height={52} fill={C.windowWarm} opacity={lit} />
      </g>
      {[-1, 1].map((k) => (
        <g key={k} transform={`translate(${k * 200},-200)`}>
          <rect x={-70} y={-60} width={140} height={120} fill={win} />
          <rect x={-70} y={-60} width={140} height={120} fill={C.windowWarm} opacity={lit} />
          <rect x={-70} y={-60} width={140} height={120} fill={C.windowGlow} opacity={lit * (0.25 + 0.08 * noise1(f / 40 + k, 3))} />
          <rect x={-4} y={-60} width={8} height={120} fill={C.shirtWhite} />
          <rect x={-70} y={-4} width={140} height={8} fill={C.shirtWhite} />
          <rect x={-80} y={60} width={160} height={14} fill={C.shirtWhite} />
        </g>
      ))}
      {/* porch */}
      <rect x={-110} y={-250} width={220} height={16} fill={shade(C.roofSlate, 0.1)} />
      {[-100, 100].map((px) => <rect key={px} x={px - 8} y={-250} width={16} height={250} fill={C.shirtWhite} />)}
      <rect x={-48} y={-200} width={96} height={200} fill={C.woodDark} />
      <circle cx={30} cy={-100} r={6} fill={C.brass} />
      <rect x={-130} y={-18} width={260} height={18} fill={shade(C.stone, -0.25)} />
      {/* hedges */}
      {[-280, -200, 200, 280].map((hx, i) => (
        <g key={i} transform={`translate(${hx + 2 * noise1(f / 80 + i, 4)},0)`}>
          <ellipse cx={0} cy={-34} rx={56} ry={40} fill={C.pine} />
          <ellipse cx={-12} cy={-44} rx={36} ry={24} fill={C.pineLight} />
        </g>
      ))}
    </g>
  );
};

/** Sleeping "zzz" rising from a point. */
export const Zzz: React.FC<{ x: number; y: number; f: number; start?: number; seed?: number }> = ({ x, y, f, start = 0, seed = 1 }) => {
  if (f < start) return null;
  return (
    <g transform={`translate(${x},${y})`}>
      {[0, 1, 2].map((i) => {
        const t = (((f - start) / 90 + i / 3 + rand(seed, 2)) % 1 + 1) % 1;
        return (
          <text key={i} x={t * 50 + 6 * noise1(f / 30 + i, seed)} y={-t * 110} fontFamily={FONT} fontWeight={900} fontSize={26 + t * 22} fill={C.label} opacity={Math.sin(t * Math.PI)}>z</text>
        );
      })}
    </g>
  );
};

/** Thought bubble with content. */
export const Thought: React.FC<{ x: number; y: number; r?: number; children?: React.ReactNode; tail?: [number, number] }> = ({ x, y, r = 120, children, tail = [-1, 1] }) => (
  <g transform={`translate(${x},${y})`}>
    <circle cx={tail[0] * r * 0.9} cy={tail[1] * r * 1.05} r={r * 0.12} fill={C.label} opacity={0.95} />
    <circle cx={tail[0] * r * 1.15} cy={tail[1] * r * 1.35} r={r * 0.07} fill={C.label} opacity={0.95} />
    {[[0, 0, 1], [-0.6, 0.1, 0.62], [0.6, 0.08, 0.66], [-0.3, -0.45, 0.6], [0.32, -0.42, 0.62]].map(([cx, cy, rr], i) => (
      <circle key={i} cx={cx * r} cy={cy * r} r={rr * r} fill={C.label} />
    ))}
    <g>{children}</g>
  </g>
);

/** Red X drawn on with two strokes. */
export const CrossOut: React.FC<{ f: number; at: number; s?: number }> = ({ f, at, s = 1 }) => {
  if (f < at) return null;
  const a = Math.min(1, (f - at) / 10);
  const b = Math.min(1, Math.max(0, (f - at - 8) / 10));
  const L = 160 * s;
  return (
    <g strokeLinecap="round" stroke={C.chartDown} strokeWidth={18 * s} fill="none">
      <path d={`M${-L / 2},${-L / 2} L${L / 2},${L / 2}`} strokeDasharray={L * 1.42} strokeDashoffset={L * 1.42 * (1 - a)} />
      <path d={`M${L / 2},${-L / 2} L${-L / 2},${L / 2}`} strokeDasharray={L * 1.42} strokeDashoffset={L * 1.42 * (1 - b)} />
    </g>
  );
};

/** Check mark drawn on. */
export const Check: React.FC<{ f: number; at: number; s?: number; color?: string }> = ({ f, at, s = 1, color = C.chartUp }) => {
  if (f < at) return null;
  const a = Math.min(1, (f - at) / 14);
  const L = 220 * s;
  return <path d={`M${-60 * s},${0} L${-15 * s},${45 * s} L${70 * s},${-55 * s}`} stroke={color} strokeWidth={18 * s} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={L} strokeDashoffset={L * (1 - a)} />;
};
