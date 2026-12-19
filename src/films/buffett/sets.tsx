// Film-specific sets and helpers for the Buffett film, assembled from the kit.
import React from "react";
import { AbsoluteFill } from "remotion";
import { C, FONT, W, H } from "../../style/tokens";
import { noise1, rand, shade } from "../../lib/anim";
import { CamKeys } from "../../components/camera/Camera";
import { NameLabel, hookDims } from "../../components/NameLabel";
import { textWidth } from "../../style/textMetrics";
import { caseText } from "../../style/caseText";
import { ContactShadow } from "../../components/props/biz";
import { FitText } from "../../components/info";
import { scr } from "./tl";

/** Screen-space overlay (labels, big numbers). */
export const Overlay: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <svg data-overlay="1" width={W} height={H} viewBox={`0 0 ${W} ${H}`}>{children}</svg>
  </AbsoluteFill>
);

/** Name label in screen space, laid out like the reference: the word sits beside the head and a
 *  short hook arrow drops from under it and turns level into the side of the face.
 *  (wx, wy) = the subject's head centre in world space (the label tracks it through the camera).
 *  The sign of `dx` picks the side the word sits on (it flips if the word would leave the frame);
 *  `dy` asks how high the word sits (clamped so the hook stays compact). `r` = world px from the
 *  head centre to the arrow tip (head radius plus a small gap).
 *  arrive="v": the word sits above and to the side, and the hook turns down onto the head top. */
export const Tag: React.FC<{ f: number; at: number; hold?: number; text: string; k: CamKeys; wx: number; wy: number; dx: number; dy: number; size?: number; depth?: number; r?: number; arrow?: boolean; arrive?: "h" | "v";
  /** vertical run of the hook in screen px (default: from dy, kept compact); raise a word above a prop */
  drop?: number;
  /** keep the word on the side `dx` asks for, even when it must be pushed in from the frame edge */
  lock?: boolean;
  /** "world" (default, client rule): the word and hook are laid out once, on the frame they appear,
   *  then ride rigidly with the subject through every camera move (translate + zoom), never
   *  re-shaping or flipping. "screen": re-laid out every frame (old behaviour). */
  follow?: "world" | "screen" }> = (props) => {
  const { f, at, k, wx, wy, depth = 1, follow = "world" } = props;
  if (follow === "screen") return <TagLayout {...props} p={scr(k, f, wx, wy, depth)} />;
  const p0 = scr(k, at, wx, wy, depth);
  const p = scr(k, f, wx, wy, depth);
  const m = p.s / p0.s;
  return (
    <g transform={`translate(${p.x},${p.y}) scale(${m}) translate(${-p0.x},${-p0.y})`}>
      <TagLayout {...props} p={p0} />
    </g>
  );
};

const TagLayout: React.FC<{ f: number; at: number; hold?: number; text: string; dx: number; dy: number; size?: number; r?: number; arrow?: boolean; arrive?: "h" | "v"; drop?: number; lock?: boolean; p: { x: number; y: number; s: number } }> = ({
  f, at, hold = 150, text, dx, dy, size = 64, r = 110, arrow = true, arrive = "h", drop, lock = false, p,
}) => {
  const gap = r * p.s + 24;
  const tw = textWidth(caseText(text), size);
  const D = hookDims(size);
  const fits = (lx: number) => lx - tw / 2 >= 36 && lx + tw / 2 <= 1884;
  if (!arrow) {
    const lx = Math.min(1920 - tw / 2 - 40, Math.max(tw / 2 + 40, p.x + dx));
    return <NameLabel f={f} at={at} hold={hold} text={text} x={lx} y={p.y + dy} ax={0} ay={0} size={size} arrow={false} />;
  }
  if (arrive === "v") {
    // tip just above the head; word above and to the side, the hook runs level then turns down
    const place = (side: number) => {
      const hd = -side;
      const tx = p.x, ty = p.y - gap;
      const lx = tx - hd * (D.R + size * 0.45 + tw / 2 + size * 0.28);
      const ly = ty - (D.R + D.L + size * 0.55) + size * 0.34;
      return { lx, ly, tx, ty };
    };
    let side = Math.sign(dx) || -1;
    let g = place(side);
    if (!fits(g.lx)) { side = -side; g = place(side); }
    const ly = Math.max(size + 30, g.ly);
    return <NameLabel f={f} at={at} hold={hold} text={text} x={g.lx} y={ly} ax={g.tx - g.lx} ay={g.ty - ly} size={size} arrive="v" />;
  }
  // tip beside the face at cheek height, on the word's side
  const headR = gap * 0.8;
  const place = (side: number) => {
    const tx = p.x + side * gap;
    const ty = p.y + gap * 0.1;
    // horizontal run: compact, but long enough that the word clears the head
    const H = Math.min(D.Hmax, Math.max(D.Hmin, headR - gap + size * 0.3 + tw * D.inset));
    const sx = tx + side * H;
    const lx = sx + side * (tw / 2 - tw * D.inset);
    return { tx, ty, lx };
  };
  let side = Math.sign(dx) || 1;
  let g = place(side);
  if (!fits(g.lx) && !lock) {
    const o = place(-side);
    if (fits(o.lx)) { side = -side; g = o; }
  }
  const lx = Math.min(1920 - tw / 2 - 36, Math.max(tw / 2 + 36, g.lx));
  // vertical run from under the word to the tip
  const V = drop !== undefined ? Math.max(D.Vmin, drop) : Math.min(D.Vmax, Math.max(D.Vmin, g.ty - (p.y + dy) - D.under));
  const ly = Math.max(size + 30, g.ty - V - D.under);
  return <NameLabel f={f} at={at} hold={hold} text={text} x={lx} y={ly} ax={g.tx - lx} ay={g.ty - ly} size={size} />;
};

/** Head centre (world) of a character placed at (x, y) with `scale`. */
export const headAt = (x: number, y: number, scale: number, kind: "adult" | "child" = "adult") => ({ wx: x, wy: y - (kind === "adult" ? 252 : 196) * scale });

/** Driver placement that keeps the whole face inside the front window. */
export const DRIVER = { x: -40, y: -34, scale: 0.42 };

/** Side-on car you can see the driver in: back body, driver (children), then the door panel
 *  with the window cut out. Origin = ground under the car centre; faces left. */
export const CarSide: React.FC<{ x: number; y: number; s?: number; color?: string; roll?: number; children?: React.ReactNode }> = ({ x, y, s = 1, color = C.suitNavy, roll = 0, children }) => {
  const body = "M-240,-40 Q-244,-96 -180,-104 L-120,-110 Q-80,-186 0,-188 L80,-186 Q130,-180 160,-112 L220,-102 Q256,-92 250,-40 Z";
  const win = "M-110,-104 Q-74,-174 -6,-174 L-6,-104 Z M8,-174 L70,-172 Q112,-164 136,-104 L8,-104 Z";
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
      <path d="M-110,-104 Q-74,-174 -6,-174 L-6,-104 Z" fill="#FFFFFF" opacity={0.06} />
      <path d="M-230,-92 L230,-92" stroke="#FFFFFF" strokeWidth={4} opacity={0.12} />
      <rect x={-246} y={-54} width={496} height={14} rx={7} fill={C.steel} />
      <ellipse cx={-236} cy={-72} rx={12} ry={9} fill={C.windowGlow} />
      <path d="M0,-102 L0,-44" stroke={shade(color, -0.3)} strokeWidth={3} />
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
    <FitText text="breakfast" x={0} y={-395} w={540} size={40} fill={C.cream} />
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

/** Framed painting of a domed capitol (for "congressman"): sky, clouds, a stepped domed building
 *  with columns, a flag, lawn and trees, all clipped inside the mat, plus a brass plaque under
 *  the frame whose caption always fits. Origin = frame centre. */
export const CapitolPicture: React.FC<{ x: number; y: number; w?: number; h?: number; f: number; caption?: string; show?: number }> = ({ x, y, w = 320, h = 230, f, caption, show = 1 }) => {
  const iw = w - 28;
  const ih = h - 28;
  const id = `cap-${Math.round(x)}-${Math.round(y)}`;
  const gy = ih / 2 - 34; // lawn line inside the mat
  const bw = iw * 0.62; // building width
  const flag = Math.sin(f / 9) * 4;
  return (
    <g transform={`translate(${x},${y})`}>
      <rect x={-w / 2 + 8} y={-h / 2 + 12} width={w} height={h} rx={4} fill="#000" opacity={0.2} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={4} fill={C.brassDark} />
      <rect x={-w / 2 + 5} y={-h / 2 + 5} width={w - 10} height={h - 10} rx={3} fill={C.brass} />
      <rect x={-w / 2 + 10} y={-h / 2 + 10} width={w - 20} height={h - 20} fill={C.brassDark} />
      <defs>
        <clipPath id={id}><rect x={-iw / 2} y={-ih / 2} width={iw} height={ih} /></clipPath>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={C.skyDayTop} />
          <stop offset="1" stopColor={C.skyDayBottom} />
        </linearGradient>
      </defs>
      <g clipPath={`url(#${id})`}>
        <rect x={-iw / 2} y={-ih / 2} width={iw} height={ih} fill={`url(#${id}-sky)`} />
        {[[-0.3, -0.32, 1], [0.32, -0.38, 0.8]].map(([cx, cy, s], i) => (
          <g key={i} transform={`translate(${cx * iw + 6 * Math.sin(f / 200 + i)},${cy * ih}) scale(${s})`} opacity={0.9}>
            <ellipse rx={30} ry={11} fill={C.cloud} />
            <ellipse cx={-14} cy={-7} rx={15} ry={10} fill={C.cloud} />
            <ellipse cx={10} cy={-9} rx={17} ry={12} fill={C.cloud} />
          </g>
        ))}
        {/* far trees */}
        {[-0.46, -0.36, 0.36, 0.47].map((tx, i) => (
          <g key={i} transform={`translate(${tx * iw},${gy})`}>
            <rect x={-2} y={-18} width={4} height={18} fill={C.woodDark} />
            <ellipse cy={-26} rx={15} ry={19} fill={i % 2 ? C.pine : C.pineDark} />
            <ellipse cx={-4} cy={-31} rx={8} ry={9} fill={C.pineLight} opacity={0.6} />
          </g>
        ))}
        {/* dome */}
        <g transform={`translate(0,${gy - 70})`}>
          <rect x={-bw * 0.16} y={-34} width={bw * 0.32} height={34} fill={C.marbleShade} />
          {Array.from({ length: 7 }, (_, i) => (
            <rect key={i} x={-bw * 0.15 + i * (bw * 0.3) / 6 - 1.5} y={-30} width={3} height={28} fill={C.marble} />
          ))}
          <rect x={-bw * 0.19} y={-40} width={bw * 0.38} height={7} fill={C.marble} />
          <path d={`M${-bw * 0.17},-40 Q${-bw * 0.17},-92 0,-96 Q${bw * 0.17},-92 ${bw * 0.17},-40 Z`} fill={C.marble} />
          <path d={`M${-bw * 0.17},-40 Q${-bw * 0.17},-90 0,-96 L0,-40 Z`} fill="#FFFFFF" opacity={0.25} />
          {[-0.09, 0, 0.09].map((rx, i) => (
            <path key={i} d={`M${rx * bw},-42 Q${rx * bw * 0.9},-80 0,-95`} stroke={C.marbleShade} strokeWidth={1.5} fill="none" />
          ))}
          <rect x={-5} y={-112} width={10} height={16} fill={C.marble} />
          <circle cx={0} cy={-114} r={5} fill={C.marble} />
          <rect x={-1} y={-150} width={2} height={38} fill={C.steelDark} />
          <path d={`M1,-150 Q12,${-152 + flag} 22,-148 L22,-136 Q12,${-140 + flag} 1,-138 Z`} fill={C.royalRed} />
          <path d={`M1,-146 L22,-144 M1,-142 L22,-140`} stroke={C.shirtWhite} strokeWidth={1.5} />
          <rect x={1} y={-150} width={8} height={7} fill={C.slateBlue} />
        </g>
        {/* main block with portico */}
        <g transform={`translate(0,${gy})`}>
          <rect x={-bw / 2} y={-62} width={bw} height={62} fill={C.marbleShade} />
          <rect x={-bw / 2 - 6} y={-70} width={bw + 12} height={9} fill={C.marble} />
          {Array.from({ length: 10 }, (_, i) => {
            const cx = -bw / 2 + 10 + (i * (bw - 20)) / 9;
            const wing = i < 3 || i > 6;
            return wing ? (
              <rect key={i} x={cx - 4} y={-50} width={8} height={14} rx={1} fill={C.slateBlue} opacity={0.8} />
            ) : (
              <g key={i}>
                <rect x={cx - 3.5} y={-58} width={7} height={52} fill={C.marble} />
                <rect x={cx - 3.5} y={-58} width={2.5} height={52} fill="#FFFFFF" opacity={0.3} />
              </g>
            );
          })}
          {Array.from({ length: 10 }, (_, i) => {
            const cx = -bw / 2 + 10 + (i * (bw - 20)) / 9;
            return i < 3 || i > 6 ? <rect key={`l${i}`} x={cx - 4} y={-28} width={8} height={14} rx={1} fill={C.slateBlue} opacity={0.8} /> : null;
          })}
          <path d={`M${-bw * 0.17},-70 L0,-90 L${bw * 0.17},-70 Z`} fill={C.marble} />
          <path d={`M${-bw * 0.13},-71 L0,-85 L${bw * 0.13},-71 Z`} fill={C.marbleShade} />
          {[0, 1, 2].map((i) => (
            <rect key={i} x={-bw * 0.2 - i * 6} y={-6 + i * 4} width={bw * 0.4 + i * 12} height={4} fill={i % 2 ? C.marbleShade : C.marble} />
          ))}
        </g>
        {/* lawn + path */}
        <rect x={-iw / 2} y={gy + 6} width={iw} height={ih} fill={C.grass} />
        <rect x={-iw / 2} y={gy + 6} width={iw} height={5} fill={C.grassLight} />
        <path d={`M-14,${gy + 6} L14,${gy + 6} L44,${ih / 2} L-44,${ih / 2} Z`} fill={C.stone} />
        {[-0.3, 0.3].map((bx, i) => (
          <ellipse key={i} cx={bx * iw} cy={gy + 14} rx={20} ry={8} fill={C.pine} />
        ))}
        {/* varnish sheen */}
        <path d={`M${-iw / 2},${-ih / 2} L${-iw / 2 + 60},${-ih / 2} L${-iw / 2},${-ih / 2 + 60} Z`} fill="#FFFFFF" opacity={0.08} />
      </g>
      <rect x={-iw / 2} y={-ih / 2} width={iw} height={ih} fill="none" stroke="#000" strokeOpacity={0.25} strokeWidth={3} />
      {caption && (
        <g transform={`translate(0,${h / 2 + 40})`} opacity={show}>
          <rect x={-w * 0.36 + 4} y={-22 + 5} width={w * 0.72} height={44} rx={6} fill="#000" opacity={0.2} />
          <rect x={-w * 0.36} y={-22} width={w * 0.72} height={44} rx={6} fill={C.brass} />
          <rect x={-w * 0.36 + 4} y={-18} width={w * 0.72 - 8} height={36} rx={4} fill="none" stroke={C.brassDark} strokeWidth={2} />
          <circle cx={-w * 0.36 + 12} cy={0} r={3} fill={C.brassDark} />
          <circle cx={w * 0.36 - 12} cy={0} r={3} fill={C.brassDark} />
          <FitText text={caption} x={0} y={0} w={w * 0.72 - 44} size={28} fill={C.ink} />
        </g>
      )}
    </g>
  );
};
