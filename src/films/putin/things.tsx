// Film-specific figures and props: glyph citizens for crowds and poll grids, insert hands,
// portrait busts.
import React from "react";
import { clamp, noise1, rand, shade, spr } from "../../lib/anim";
import { SPR } from "../../style/tokens";
import { P } from "./palette";
import { PillCharacter, PillDesign } from "./rig";

/** A small glyph citizen (pill body, round head, dot eyes). Origin = feet. */
export const Citizen: React.FC<{ s?: number; color?: string; skin?: string; f?: number; seed?: number; shrug?: number; eyes?: boolean; hair?: string; o?: number; look?: number }> = ({
  s = 1, color = "#8A8F99", skin = P.skinFair[1], f = 0, seed = 1, shrug = 0, eyes = true, hair, o = 1, look = 0,
}) => {
  const bob = 1.5 * noise1(f / 50, seed);
  const blink = (f + seed * 37) % 190 < 6 ? 0.15 : 1;
  const lx = look * 3 + 1.5 * noise1(f / 90, seed + 4);
  const arm = shrug * 46;
  return (
    <g transform={`translate(0,${bob}) scale(${s})`} opacity={o}>
      <ellipse cx={0} cy={0} rx={26} ry={5} fill={P.contact} opacity={0.25} />
      <rect x={-8} y={-22} width={7} height={22} rx={3} fill={shade(color, -0.35)} />
      <rect x={1} y={-22} width={7} height={22} rx={3} fill={shade(color, -0.35)} />
      {/* arms (shrug lifts forearms out) */}
      {[-1, 1].map((sd) => (
        <path key={sd} d={`M${sd * 18},-62 L${sd * (24 + arm * 0.25)},${-40 - arm * 0.35} L${sd * (26 + arm * 0.45)},${-34 - arm * 0.7}`} stroke={shade(color, -0.1)} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      ))}
      <rect x={-21} y={-74} width={42} height={58} rx={18} fill={color} />
      <rect x={-21} y={-74} width={16} height={50} rx={8} fill={shade(color, 0.12)} opacity={0.6} />
      <g transform={`translate(0,${-96 - shrug * 4})`}>
        <ellipse cx={0} cy={0} rx={19} ry={21} fill={skin} />
        {hair && <path d="M-19,-2 Q-20,-24 0,-24 Q20,-24 19,-2 Q8,-14 -19,-2 Z" fill={hair} />}
        {eyes && (
          <g>
            <ellipse cx={-6 + lx} cy={0} rx={5.5} ry={7 * blink} fill={P.sclera} />
            <ellipse cx={6 + lx} cy={0} rx={5.5} ry={7 * blink} fill={P.sclera} />
            <circle cx={-6 + lx * 1.3} cy={1} r={2.6 * blink} fill={P.pupil} />
            <circle cx={6 + lx * 1.3} cy={1} r={2.6 * blink} fill={P.pupil} />
          </g>
        )}
      </g>
    </g>
  );
};

export const CITIZEN_COLORS = ["#7E8794", "#8C7A6B", "#6F7F95", "#9A8C7A", "#5F6B7A", "#857C8E", "#7A8A80"];
export const HAIRS = ["#3A2C25", "#6B4A33", "#B8B4AC", "#C7A46E", "#2B2A30", "#8A5E3E"];

/** A row/grid of citizens. */
export const CitizenGrid: React.FC<{ f: number; cols: number; rows: number; dx: number; dy: number; s?: number; seed?: number; color?: (i: number) => string | undefined; o?: (i: number) => number }> = ({ f, cols, rows, dx, dy, s = 1, seed = 3, color, o }) => (
  <g>
    {Array.from({ length: rows }, (_, j) =>
      Array.from({ length: cols }, (_, i) => {
        const n = j * cols + i;
        return (
          <g key={n} transform={`translate(${i * dx + (j % 2) * dx * 0.08},${j * dy})`}>
            <Citizen s={s} f={f} seed={seed + n} color={color?.(n) ?? CITIZEN_COLORS[(n * 7 + seed) % CITIZEN_COLORS.length]} hair={HAIRS[(n * 5 + seed) % HAIRS.length]} skin={[P.skinFair[1], P.skinPale[1], P.skinRuddy[1]][n % 3]} o={o?.(n) ?? 1} />
          </g>
        );
      }),
    )}
  </g>
);

/** A forearm and mitten reaching into an insert from below. (x, y) = the hand; angle in degrees
 *  (0 = the forearm comes straight up from the bottom). */
export const InsertHand: React.FC<{ x: number; y: number; rot?: number; sleeve?: string; cuff?: string; skin?: [string, string, string]; len?: number; s?: number; shape?: "flat" | "fist" | "point" | "pinch"; flip?: boolean }> = ({
  x, y, rot = 0, sleeve = P.charcoal, cuff = P.shirt, skin = P.skinPale, len = 700, s = 1, shape = "flat", flip = false,
}) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${flip ? -s : s},${s})`}>
    <rect x={-58} y={40} width={116} height={len} rx={40} fill={sleeve} />
    <rect x={-58} y={40} width={36} height={len} rx={18} fill={shade(sleeve, 0.1)} opacity={0.6} />
    <rect x={-50} y={24} width={100} height={34} rx={14} fill={cuff} />
    {shape === "fist" ? (
      <g>
        <ellipse cx={0} cy={-6} rx={58} ry={52} fill={skin[2]} />
        <ellipse cx={-3} cy={-10} rx={54} ry={48} fill={skin[0]} />
        <path d="M-34,-30 Q0,-44 34,-30" stroke={skin[2]} strokeWidth={5} fill="none" strokeLinecap="round" />
      </g>
    ) : shape === "point" ? (
      <g>
        <ellipse cx={0} cy={0} rx={52} ry={46} fill={skin[0]} />
        <rect x={-14} y={-128} width={28} height={110} rx={14} fill={skin[0]} />
        <ellipse cx={44} cy={-14} rx={16} ry={26} fill={skin[0]} transform="rotate(30,44,-14)" />
      </g>
    ) : shape === "pinch" ? (
      <g>
        <ellipse cx={0} cy={0} rx={52} ry={48} fill={skin[0]} />
        <ellipse cx={-14} cy={-52} rx={18} ry={34} fill={skin[0]} />
        <ellipse cx={22} cy={-44} rx={16} ry={28} fill={skin[1]} transform="rotate(20,22,-44)" />
      </g>
    ) : (
      <g>
        <path d="M-56,10 Q-64,-80 -20,-104 Q20,-118 50,-90 Q66,-40 54,14 Z" fill={skin[2]} />
        <path d="M-52,8 Q-60,-78 -18,-100 Q18,-112 46,-86 Q60,-40 50,12 Z" fill={skin[0]} />
        <ellipse cx={-58} cy={-24} rx={18} ry={32} fill={skin[0]} transform="rotate(-24,-58,-24)" />
      </g>
    )}
  </g>
);

/** A portrait bust of a cast member (for frames): the figure from the chest up. */
export const Bust: React.FC<{ d: PillDesign; f: number; w: number; h: number; seed?: number; expr?: "neutral" | "proud" | "earnest" | "happy"; look?: number; tint?: [string, number] }> = ({ d, f, w, h, seed = 1, expr = "neutral", look = 0, tint }) => (
  <PillCharacter d={d} f={f} x={w / 2} y={h * 1.85} scale={h / 230} shadow={false} tint={tint} act={{ seed, expr: [[0, expr]], gest: [[0, "rest"]], look: [[0, look, 0]] }} />
);

/** A small sepia leader bust for portrait corridors (generic, no likeness). */
export const GenericBust: React.FC<{ w: number; h: number; seed: number; bg?: string }> = ({ w, h, seed, bg = "#6A5844" }) => {
  const c = ["#3B3E47", "#2E3A4E", "#4A4038", "#3A3A30"][seed % 4];
  const hairC = ["#4A4038", "#8E8880", "#2B2A30", "#B8B4AC"][seed % 4];
  return (
    <g>
      <rect width={w} height={h} fill={bg} />
      <rect width={w} height={h} fill="#000" opacity={0.08 + 0.05 * rand(seed, 2)} />
      <path d={`M${w * 0.12},${h} Q${w * 0.14},${h * 0.66} ${w * 0.5},${h * 0.62} Q${w * 0.86},${h * 0.66} ${w * 0.88},${h} Z`} fill={c} />
      <path d={`M${w * 0.44},${h * 0.64} L${w * 0.5},${h * 0.8} L${w * 0.56},${h * 0.64} Z`} fill="#E8E1D3" />
      <ellipse cx={w * 0.5} cy={h * 0.42} rx={w * 0.22} ry={h * 0.2} fill="#D9B79A" />
      <path d={`M${w * 0.28},${h * 0.4} Q${w * 0.28},${h * 0.2} ${w * 0.5},${h * 0.2} Q${w * 0.72},${h * 0.2} ${w * 0.72},${h * 0.4} Q${w * 0.6},${h * 0.3} ${w * 0.28},${h * 0.4} Z`} fill={hairC} opacity={seed % 3 === 0 ? 0.4 : 1} />
      <rect x={w * 0.38} y={h * 0.4} width={w * 0.08} height={4} rx={2} fill="#3A2C25" opacity={0.7} />
      <rect x={w * 0.54} y={h * 0.4} width={w * 0.08} height={4} rx={2} fill="#3A2C25" opacity={0.7} />
      <rect width={w} height={h} fill="#C9A26A" opacity={0.16} />
    </g>
  );
};

/** Spring pop (0..1+) for props landing. */
export const popAt = (f: number, t: number) => (f < t ? 0 : spr(f, t, SPR.bouncy));
export const slideIn = (f: number, t: number, len = 20) => clamp((f - t) / len);
