// Props for the MrBeast film (films/mrbeast/BIBLE.md §3 and §6): the mechanical odometer (motif C),
// tear-off calendars, the check (motif B), price tags, screens, play cards (a neutral white
// triangle on grey, never a platform logo), the flywheel machine, the crown, confetti and cash.
// Flat fills with a bevel highlight and soft gradients, no outlines. All words fit their container.
import React from "react";
import { E, clamp, noise1, rand, shade, spr, tween } from "../../lib/anim";
import { FONT, SPR } from "../../style/tokens";
import { textWidth } from "../../style/textMetrics";
import { P } from "./palette";

/** A word that shrinks to fit `w` (font size at most `size`). */
export const FitWord: React.FC<{ x: number; y: number; text: string; w: number; size?: number; color?: string; weight?: number; anchor?: "start" | "middle" | "end"; o?: number; ls?: number }> = ({ x, y, text, w, size = 48, color = P.ink, weight = 700, anchor = "middle", o = 1, ls = 0 }) => {
  const tw = textWidth(text, size, weight, ls);
  const s = Math.min(size, (size * w) / Math.max(1, tw));
  return (
    <text x={x} y={y} textAnchor={anchor} fontFamily={FONT} fontWeight={weight} fontSize={s} fill={color} opacity={o} style={{ letterSpacing: ls }}>
      {text}
    </text>
  );
};

// ------------------------------------------------------------------ the odometer (motif C)
/** Continuous odometer positions for an integer readout of `n` digits. */
const wheelPos = (v: number, n: number) => {
  const out: number[] = [];
  for (let i = 0; i < n; i++) {
    const p10 = Math.pow(10, i);
    const q = v / p10;
    if (i === 0) {
      out.push(((q % 10) + 10) % 10);
      continue;
    }
    const base = Math.floor(q);
    const lower = (v % p10) / p10; // 0..1 progress of the wheels below
    const roll = clamp((lower - 0.9) / 0.1);
    out.push((((base % 10) + roll * roll * (3 - 2 * roll)) + 10) % 10);
  }
  return out; // index 0 = units
};

/**
 * A giant mechanical counter: brushed housing, rivets, rolling number wheels with comma plates.
 * `value` may be fractional (wheels roll); null shows blank wheels. Centred on (0, 0).
 * `digits` is the wheel count; leading zeros are shown dim (mechanical) unless `trim`.
 */
export const Odometer: React.FC<{
  value: number | null;
  digits: number;
  prefix?: string;
  suffix?: string;
  cw?: number;
  ch?: number;
  housing?: string;
  wheel?: string;
  ink?: string;
  glow?: number;
  id: string;
  trim?: boolean;
  blur?: number;
}> = ({ value, digits, prefix, suffix, cw = 96, ch = 150, housing = "#2B3150", wheel = "#F4EBD9", ink = "#1D2333", glow = 0, id, trim = true, blur = 0 }) => {
  const commas = Math.floor((digits - 1) / 3);
  const gap = 10;
  const cg = 30; // comma plate width
  const pre = prefix ? cw * 0.8 : 0;
  const suf = suffix ? textWidth(suffix, ch * 0.42, 700) + 40 : 0;
  const inner = pre + digits * cw + (digits - 1) * gap + commas * (cg - gap) + suf;
  const W = inner + 120;
  const H = ch + 120;
  const pos = value === null ? null : wheelPos(Math.max(0, value), digits);
  const lead = value === null ? digits : Math.max(1, String(Math.floor(Math.max(0, value))).length);
  let x = -inner / 2;
  const items: React.ReactNode[] = [];
  if (prefix) {
    items.push(
      <text key="pre" x={x + pre / 2} y={ch * 0.18} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={ch * 0.62} fill={wheel}>
        {prefix}
      </text>,
    );
    x += pre;
  }
  for (let k = digits - 1; k >= 0; k--) {
    const wx = x;
    const p = pos ? pos[k] : 0;
    const dim = trim && pos !== null && k >= lead && !(k === 0);
    const cl = `${id}-w${k}`;
    items.push(
      <g key={k}>
        <defs>
          <clipPath id={cl}>
            <rect x={wx} y={-ch / 2} width={cw} height={ch} rx={12} />
          </clipPath>
        </defs>
        <rect x={wx - 3} y={-ch / 2 - 6} width={cw + 6} height={ch + 12} rx={14} fill={shade(housing, -0.35)} />
        <rect x={wx} y={-ch / 2} width={cw} height={ch} rx={12} fill={wheel} />
        {pos && (
          <g clipPath={`url(#${cl})`} opacity={dim ? 0.22 : 1}>
            {[-1, 0, 1, 2].map((o) => {
              const d = (((Math.floor(p) + o) % 10) + 10) % 10;
              const yy = (o - (p - Math.floor(p))) * ch * 0.9;
              return (
                <text key={o} x={wx + cw / 2} y={-yy + ch * 0.22} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={ch * 0.66} fill={ink} opacity={blur > 0 ? 1 - blur * 0.5 : 1}>
                  {d}
                </text>
              );
            })}
          </g>
        )}
        {/* cylinder shading: dark top and bottom, a bright band */}
        <rect x={wx} y={-ch / 2} width={cw} height={ch * 0.22} rx={12} fill="#000" opacity={0.22} />
        <rect x={wx} y={ch / 2 - ch * 0.22} width={cw} height={ch * 0.22} rx={12} fill="#000" opacity={0.26} />
        <rect x={wx + 8} y={-ch * 0.18} width={cw - 16} height={5} rx={2.5} fill="#FFFFFF" opacity={0.35} />
        <rect x={wx} y={-1.5} width={cw} height={3} fill="#000" opacity={0.08} />
      </g>,
    );
    x += cw;
    if (k > 0 && k % 3 === 0) {
      items.push(
        <g key={`c${k}`}>
          <circle cx={x + cg / 2} cy={ch * 0.36} r={9} fill={wheel} />
          <path d={`M${x + cg / 2 + 4},${ch * 0.36} q-2,20 -12,30`} stroke={wheel} strokeWidth={7} fill="none" strokeLinecap="round" />
        </g>,
      );
      x += cg;
    } else if (k > 0) x += gap;
  }
  if (suffix) {
    items.push(
      <text key="suf" x={x + 30} y={ch * 0.16} textAnchor="start" fontFamily={FONT} fontWeight={700} fontSize={ch * 0.42} fill={wheel}>
        {suffix}
      </text>,
    );
  }
  const gid = `${id}-hous`;
  return (
    <g>
      <defs>
        <linearGradient id={gid} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={shade(housing, 0.22)} />
          <stop offset="0.5" stopColor={housing} />
          <stop offset="1" stopColor={shade(housing, -0.25)} />
        </linearGradient>
      </defs>
      {glow > 0 && (
        <>
          <radialGradient id={`${id}-gl`}>
            <stop offset="0" stopColor={P.gold} stopOpacity={0.5 * glow} />
            <stop offset="1" stopColor={P.gold} stopOpacity={0} />
          </radialGradient>
          <ellipse cx={0} cy={0} rx={W * 0.7} ry={H * 1.3} fill={`url(#${id}-gl)`} />
        </>
      )}
      <rect x={-W / 2 + 10} y={-H / 2 + 18} width={W} height={H} rx={40} fill="#000" opacity={0.28} />
      <rect x={-W / 2} y={-H / 2} width={W} height={H} rx={40} fill={`url(#${gid})`} />
      <rect x={-W / 2 + 14} y={-H / 2 + 14} width={W - 28} height={H - 28} rx={30} fill="none" stroke={shade(housing, 0.3)} strokeWidth={3} opacity={0.6} />
      {[-1, 1].flatMap((sx) => [-1, 1].map((sy) => <circle key={`${sx}${sy}`} cx={sx * (W / 2 - 30)} cy={sy * (H / 2 - 30)} r={8} fill={shade(housing, 0.35)} />))}
      {items}
      <rect x={-W / 2 + 40} y={-H / 2 + 10} width={W - 80} height={8} rx={4} fill="#FFFFFF" opacity={0.18} />
    </g>
  );
};

/** Ease a counter from a to b between frames t0 and t1 (outExpo: fast spin, mechanical settle). */
export const roll = (f: number, t0: number, t1: number, a: number, b: number, ease = E.outQuint) => tween(f, t0, t1, a, b, ease);

// ------------------------------------------------------------------ calendars
/** A tear-off wall calendar: ring binding, coloured header, one or two lines. (0, 0) = top centre. */
export const Calendar: React.FC<{ lines: string[]; w?: number; h?: number; head?: string; paper?: string; ink?: string; flip?: number; under?: string[] }> = ({ lines, w = 300, h = 340, head = "#E2574C", paper = "#F7F1E3", ink = "#1D2333", flip = 0, under }) => {
  const page = (ls: string[], k: string) => (
    <g key={k}>
      <rect x={-w / 2} y={0} width={w} height={h} rx={14} fill={paper} />
      <rect x={-w / 2} y={0} width={w} height={h * 0.24} rx={14} fill={head} />
      <rect x={-w / 2} y={h * 0.14} width={w} height={h * 0.1} fill={head} />
      {ls.length === 1 ? (
        <FitWord x={0} y={h * 0.7} text={ls[0]} w={w * 0.8} size={h * 0.3} color={ink} weight={800} />
      ) : (
        <>
          <FitWord x={0} y={h * 0.5} text={ls[0]} w={w * 0.82} size={h * 0.17} color={ink} weight={600} />
          <FitWord x={0} y={h * 0.82} text={ls[1]} w={w * 0.8} size={h * 0.26} color={ink} weight={800} />
        </>
      )}
      {[0, 1, 2, 3].map((i) => <rect key={i} x={-w / 2 + 20 + i * ((w - 40) / 4)} y={h - 22} width={(w - 40) / 4 - 10} height={6} rx={3} fill={shade(paper, -0.1)} />)}
    </g>
  );
  return (
    <g>
      <rect x={-w / 2 + 8} y={10} width={w} height={h} rx={14} fill="#000" opacity={0.22} />
      {under && page(under, "under")}
      <g transform={`translate(0,0) scale(1,${1 - 0.9 * flip}) rotate(${-8 * flip})`} opacity={1 - clamp((flip - 0.7) / 0.3)}>
        {page(lines, "top")}
      </g>
      {[-1, 0, 1].map((i) => (
        <g key={i}>
          <rect x={i * w * 0.28 - 7} y={-16} width={14} height={36} rx={7} fill="#6B6F7A" />
          <rect x={i * w * 0.28 - 3} y={-14} width={4} height={30} rx={2} fill="#C9CCD3" />
        </g>
      ))}
    </g>
  );
};

/** Pages of years flipping: `years` in order, one every `per` frames from t0. */
export const flipStack = (f: number, t0: number, per: number, items: string[][]) => {
  const k = clamp(Math.floor((f - t0) / per), 0, items.length - 1);
  const fl = k < items.length - 1 ? clamp((f - t0 - k * per - per * 0.55) / (per * 0.45)) : 0;
  return { lines: items[k], under: items[Math.min(k + 1, items.length - 1)], flip: E.inCubic(fl) };
};

// ------------------------------------------------------------------ the check (motif B)
/** A bank check, centred. `memo` sits on the payee line; `strike` 0..1 crosses it out and
 * `replace` is handwritten above. No bank name, no logo. */
export const Check: React.FC<{ amount: string; memo?: string; strike?: number; replace?: string; write?: number; w?: number; h?: number; paper?: string; id?: string }> = ({ amount, memo, strike = 0, replace, write = 0, w = 640, h = 290, paper = "#EAF2E3", id = "chk" }) => {
  const x0 = -w / 2, y0 = -h / 2;
  const mw = memo ? Math.min(textWidth(memo, 46, 700), w * 0.42) : 0;
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-g`} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor={shade(paper, 0.04)} />
          <stop offset="1" stopColor={shade(paper, -0.06)} />
        </linearGradient>
      </defs>
      <rect x={x0 + 10} y={y0 + 14} width={w} height={h} rx={12} fill="#000" opacity={0.25} />
      <rect x={x0} y={y0} width={w} height={h} rx={12} fill={`url(#${id}-g)`} />
      {/* guilloche band */}
      {Array.from({ length: 12 }, (_, i) => (
        <path key={i} d={`M${x0},${y0 + 30 + i * 3} ${Array.from({ length: 33 }, (_, k) => `L${x0 + k * (w / 32)},${y0 + 30 + i * 3 + 6 * Math.sin(k * 0.9 + i * 0.5)}`).join(" ")}`} stroke={shade(paper, -0.18)} strokeWidth={1} fill="none" opacity={0.5} />
      ))}
      <rect x={x0 + 16} y={y0 + 16} width={w - 32} height={h - 32} rx={8} fill="none" stroke={shade(paper, -0.22)} strokeWidth={2} />
      {/* payee line and amount box */}
      <rect x={x0 + 40} y={y0 + h * 0.56} width={w * 0.5} height={3} fill={shade(paper, -0.4)} />
      <rect x={x0 + w * 0.6} y={y0 + h * 0.36} width={w * 0.34} height={h * 0.26} rx={6} fill="#FFFFFF" stroke={shade(paper, -0.3)} strokeWidth={2} />
      <FitWord x={x0 + w * 0.77} y={y0 + h * 0.555} text={amount} w={w * 0.3} size={50} color={P.ink} weight={800} />
      {memo && (
        <g>
          <FitWord x={x0 + 50} y={y0 + h * 0.53} text={memo} w={w * 0.42} size={46} color={P.ink} weight={700} anchor="start" />
          {strike > 0 && <path d={`M${x0 + 44},${y0 + h * 0.49} L${x0 + 44 + (mw + 14) * strike},${y0 + h * 0.47}`} stroke={P.stampRed} strokeWidth={8} strokeLinecap="round" />}
        </g>
      )}
      {replace && write > 0 && (
        <g opacity={clamp(write * 4)}>
          <defs>
            <clipPath id={`${id}-wr`}>
              <rect x={x0 + 40} y={y0} width={(w * 0.5) * write} height={h * 0.45} />
            </clipPath>
          </defs>
          <g clipPath={`url(#${id}-wr)`}>
            <FitWord x={x0 + 56} y={y0 + h * 0.36} text={replace} w={w * 0.42} size={52} color={P.stampRed} weight={800} anchor="start" />
          </g>
        </g>
      )}
      {/* signature squiggle and lines */}
      <path d={`M${x0 + w * 0.6},${y0 + h * 0.82} q20,-30 34,-4 t30,-6 t34,4 t30,-10`} stroke={P.ink} strokeWidth={3.5} fill="none" strokeLinecap="round" />
      <rect x={x0 + w * 0.58} y={y0 + h * 0.84} width={w * 0.36} height={2} fill={shade(paper, -0.4)} />
      <rect x={x0 + 40} y={y0 + h * 0.74} width={w * 0.4} height={2} fill={shade(paper, -0.3)} />
      {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={x0 + 40 + i * 28} y={y0 + h - 44} width={18} height={14} rx={3} fill={shade(paper, -0.35)} opacity={0.6} />)}
    </g>
  );
};

/** A price tag on a string (hole at the left), centred. */
export const PriceTag: React.FC<{ text: string; w?: number; h?: number; color?: string; ink?: string; swing?: number }> = ({ text, w = 420, h = 150, color = "#F7E7B4", ink = P.ink, swing = 0 }) => (
  <g transform={`rotate(${swing})`}>
    <path d={`M${-w / 2 - 50},0 L${-w / 2 + 20},${-h / 2} L${w / 2},${-h / 2} Q${w / 2 + 14},${-h / 2} ${w / 2 + 14},${-h / 2 + 14} L${w / 2 + 14},${h / 2 - 14} Q${w / 2 + 14},${h / 2} ${w / 2},${h / 2} L${-w / 2 + 20},${h / 2} Z`} fill="#000" opacity={0.2} transform="translate(8,10)" />
    <path d={`M${-w / 2 - 50},0 L${-w / 2 + 20},${-h / 2} L${w / 2},${-h / 2} Q${w / 2 + 14},${-h / 2} ${w / 2 + 14},${-h / 2 + 14} L${w / 2 + 14},${h / 2 - 14} Q${w / 2 + 14},${h / 2} ${w / 2},${h / 2} L${-w / 2 + 20},${h / 2} Z`} fill={color} />
    <circle cx={-w / 2 - 14} cy={0} r={12} fill={shade(color, -0.35)} />
    <path d={`M${-w / 2 - 14},0 Q${-w / 2 - 80},-70 ${-w / 2 - 60},-170`} stroke="#E9E2D0" strokeWidth={4} fill="none" />
    <FitWord x={20} y={h * 0.17} text={text} w={w - 50} size={h * 0.46} color={ink} weight={800} />
  </g>
);

// ------------------------------------------------------------------ screens
/** Neutral video thumbnail: a grey card with a white play triangle; optional avatar and title bars. */
export const PlayCard: React.FC<{ w?: number; h?: number; bg?: string; avatar?: boolean; bars?: boolean; play?: number; children?: React.ReactNode; hue?: string }> = ({ w = 320, h = 180, bg = P.playGrey, avatar = false, bars = false, play = 1, children, hue }) => (
  <g>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={14} fill={bg} />
    {hue && <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={14} fill={hue} opacity={0.55} />}
    {children}
    {play > 0 && (
      <g opacity={play}>
        <circle cx={0} cy={0} r={h * 0.2} fill="#000" opacity={0.25} />
        <path d={`M${-h * 0.07},${-h * 0.11} L${h * 0.12},0 L${-h * 0.07},${h * 0.11} Z`} fill="#FFFFFF" />
      </g>
    )}
    {bars && (
      <g>
        {avatar && <circle cx={-w / 2 + 22} cy={h / 2 + 30} r={18} fill="#9AA3B5" />}
        <rect x={-w / 2 + (avatar ? 50 : 0)} y={h / 2 + 18} width={w * 0.7} height={10} rx={5} fill="#C9CED8" />
        <rect x={-w / 2 + (avatar ? 50 : 0)} y={h / 2 + 36} width={w * 0.45} height={8} rx={4} fill="#9AA3B5" />
      </g>
    )}
  </g>
);

/** A blank silhouette avatar disc (for anonymous accounts). */
export const Avatar: React.FC<{ r?: number; bg?: string; fg?: string }> = ({ r = 40, bg = "#9AA3B5", fg = "#5A606C" }) => (
  <g>
    <circle cx={0} cy={0} r={r} fill={bg} />
    <circle cx={0} cy={-r * 0.18} r={r * 0.34} fill={fg} />
    <path d={`M${-r * 0.62},${r * 0.66} Q0,${r * 0.04} ${r * 0.62},${r * 0.66} Q0,${r * 0.98} ${-r * 0.62},${r * 0.66} Z`} fill={fg} />
  </g>
);

/** A chunky secondhand laptop (motif A), seen from the front-three-quarter. Origin = hinge centre.
 * `children` draw inside the screen (box -w/2..w/2, -h..0). */
export const Laptop: React.FC<{ w?: number; h?: number; glow?: number; screen?: string; body?: string; children?: React.ReactNode; id: string; crack?: number; sticker?: boolean }> = ({ w = 300, h = 200, glow = 1, screen = "#1A2540", body = "#6B7180", children, id, crack = 0, sticker = true }) => (
  <g>
    <defs>
      <clipPath id={`${id}-scr`}>
        <rect x={-w / 2 + 16} y={-h + 14} width={w - 32} height={h - 26} rx={6} />
      </clipPath>
      <radialGradient id={`${id}-glow`}>
        <stop offset="0" stopColor={P.monitor} stopOpacity={0.3 * Math.min(1.4, glow)} />
        <stop offset="1" stopColor={P.monitor} stopOpacity={0} />
      </radialGradient>
    </defs>
    <ellipse cx={0} cy={-h / 2} rx={w * 1.6} ry={h * 1.5} fill={`url(#${id}-glow)`} />
    {/* lid */}
    <rect x={-w / 2} y={-h} width={w} height={h} rx={16} fill={body} />
    <rect x={-w / 2 + 6} y={-h + 4} width={w - 12} height={10} rx={5} fill={shade(body, 0.2)} opacity={0.5} />
    <rect x={-w / 2 + 16} y={-h + 14} width={w - 32} height={h - 26} rx={6} fill={screen} />
    <g clipPath={`url(#${id}-scr)`}>
      {children}
      <rect x={-w / 2} y={-h} width={w * 0.3} height={h} fill="#FFFFFF" opacity={0.05} transform={`skewX(-20)`} />
      {crack > 0 && (
        <g stroke="#E9F2FA" strokeWidth={2.5} fill="none" strokeLinecap="round" opacity={0.9}>
          {Array.from({ length: 7 }, (_, i) => {
            const a = (i / 7) * Math.PI * 2 + 0.3;
            const L = (60 + rand(i, 4) * 90) * clamp(crack * 1.4 - i * 0.05);
            const cx = w * 0.08, cy = -h * 0.55;
            return <path key={i} d={`M${cx},${cy} L${cx + Math.cos(a) * L * 0.5 + 8 * noise1(i, 2)},${cy + Math.sin(a) * L * 0.5} L${cx + Math.cos(a + 0.15) * L},${cy + Math.sin(a + 0.15) * L}`} />;
          })}
        </g>
      )}
    </g>
    {sticker && <rect x={w / 2 - 44} y={-26} width={22} height={14} rx={3} fill="#D9B45A" opacity={0.8} />}
    {/* base (keyboard deck in perspective) */}
    <path d={`M${-w / 2 - 8},0 L${w / 2 + 8},0 L${w / 2 + 40},${h * 0.26} L${-w / 2 - 40},${h * 0.26} Z`} fill={shade(body, 0.1)} />
    <path d={`M${-w / 2 - 40},${h * 0.26} L${w / 2 + 40},${h * 0.26} L${w / 2 + 40},${h * 0.32} L${-w / 2 - 40},${h * 0.32} Z`} fill={shade(body, -0.25)} />
    {Array.from({ length: 4 }, (_, r) => (
      <rect key={r} x={-w / 2 + 10 - r * 7} y={8 + r * 11} width={w - 20 + r * 14} height={7} rx={3} fill={shade(body, -0.15)} opacity={0.8} />
    ))}
    <rect x={-w * 0.14} y={h * 0.18} width={w * 0.28} height={h * 0.05} rx={3} fill={shade(body, -0.1)} />
  </g>
);

/** A desktop monitor on a stand. Origin = bottom of the stand. Screen box = -w/2..w/2, top..top+h. */
export const Monitor: React.FC<{ w?: number; h?: number; glow?: number; screen?: string; children?: React.ReactNode; id: string; color?: string }> = ({ w = 420, h = 250, glow = 1, screen = "#141A2C", children, id, color = "#2A2E38" }) => {
  const top = -h - 110;
  return (
    <g>
      <defs>
        <clipPath id={`${id}-scr`}>
          <rect x={-w / 2 + 12} y={top + 12} width={w - 24} height={h - 24} rx={6} />
        </clipPath>
        <radialGradient id={`${id}-glow`}>
          <stop offset="0" stopColor={P.monitor} stopOpacity={0.45 * glow} />
          <stop offset="1" stopColor={P.monitor} stopOpacity={0} />
        </radialGradient>
      </defs>
      <ellipse cx={0} cy={top + h / 2} rx={w * 1.4} ry={h * 1.6} fill={`url(#${id}-glow)`} />
      <rect x={-16} y={top + h - 10} width={32} height={100} fill={shade(color, 0.1)} />
      <path d={`M-90,0 Q-80,-22 0,-24 Q80,-22 90,0 Z`} fill={shade(color, 0.15)} />
      <rect x={-w / 2} y={top} width={w} height={h} rx={14} fill={color} />
      <rect x={-w / 2 + 12} y={top + 12} width={w - 24} height={h - 24} rx={6} fill={screen} />
      <g clipPath={`url(#${id}-scr)`}>
        <g transform={`translate(0,${top + h / 2})`}>{children}</g>
        <rect x={-w / 2} y={top} width={w * 0.3} height={h} fill="#FFFFFF" opacity={0.04} transform="skewX(-20)" />
      </g>
    </g>
  );
};

/** A phone held upright, centred; children draw inside the screen (centred). */
export const Phone: React.FC<{ w?: number; h?: number; children?: React.ReactNode; id: string; color?: string; screen?: string }> = ({ w = 300, h = 600, children, id, color = "#1E1F26", screen = "#F4F5F8" }) => (
  <g>
    <defs>
      <clipPath id={`${id}-ph`}>
        <rect x={-w / 2 + 14} y={-h / 2 + 14} width={w - 28} height={h - 28} rx={30} />
      </clipPath>
    </defs>
    <rect x={-w / 2 + 10} y={-h / 2 + 16} width={w} height={h} rx={44} fill="#000" opacity={0.25} />
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={44} fill={color} />
    <rect x={-w / 2 + 14} y={-h / 2 + 14} width={w - 28} height={h - 28} rx={30} fill={screen} />
    <g clipPath={`url(#${id}-ph)`}>{children}</g>
    <rect x={-34} y={-h / 2 + 24} width={68} height={16} rx={8} fill={color} />
  </g>
);

/** A small upload / progress bar (no text). */
export const ProgressBar: React.FC<{ w?: number; h?: number; p: number; color?: string; track?: string }> = ({ w = 300, h = 18, p, color = P.monitor, track = "#2C3E66" }) => (
  <g>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} fill={track} />
    <rect x={-w / 2} y={-h / 2} width={Math.max(h, w * clamp(p))} height={h} rx={h / 2} fill={color} opacity={p > 0 ? 1 : 0} />
  </g>
);

/** A notification bell button (the mid-roll; no platform branding). */
export const BellButton: React.FC<{ s?: number; ring?: number; f?: number; color?: string }> = ({ s = 1, ring = 0, f = 0, color = P.beastBlue }) => {
  const sw = ring * 14 * Math.sin(f / 2.2) * Math.exp(-((f % 90) / 40));
  return (
    <g transform={`scale(${s})`}>
      <circle r={70} fill={color} />
      <circle r={70} fill="#FFFFFF" opacity={0.08} />
      <g transform={`rotate(${sw},0,-36)`}>
        <path d="M-30,18 Q-30,-34 0,-38 Q30,-34 30,18 L40,28 L-40,28 Z" fill="#FFFFFF" />
        <circle cx={0} cy={36} r={9} fill="#FFFFFF" />
        <circle cx={0} cy={-42} r={6} fill="#FFFFFF" />
      </g>
      {ring > 0 && [1, -1].map((d) => <path key={d} d={`M${d * 52},-30 q${d * 14},24 0,50`} stroke="#FFFFFF" strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.5 + 0.5 * Math.sin(f / 4)} />)}
    </g>
  );
};

// ------------------------------------------------------------------ the flywheel machine
/** A flywheel with buckets round the rim, each labelled; `ang` in degrees. Centred. */
export const Flywheel: React.FC<{ r?: number; ang: number; labels: string[]; color?: string; bucket?: string; crank?: boolean; glow?: number; ink?: string }> = ({ r = 300, ang, labels, color = "#8C5A3C", bucket = P.gold, crank = true, glow = 0, ink = P.ink }) => (
  <g>
    {glow > 0 && <circle r={r * 1.5} fill={P.gold} opacity={0.12 * glow} />}
    <circle r={r + 8} cx={10} cy={16} fill="#000" opacity={0.2} />
    <g transform={`rotate(${ang})`}>
      <circle r={r} fill={shade(color, -0.2)} />
      <circle r={r - 26} fill={shade(color, -0.45)} />
      {Array.from({ length: 8 }, (_, i) => <rect key={i} x={-12} y={-r + 20} width={24} height={r - 20} rx={10} fill={color} transform={`rotate(${i * 45})`} />)}
      <circle r={r * 0.22} fill={color} />
      <circle r={r * 0.09} fill={P.brass} />
      {Array.from({ length: 32 }, (_, i) => <rect key={`t${i}`} x={-10} y={-r - 16} width={20} height={20} rx={4} fill={shade(color, -0.1)} transform={`rotate(${i * (360 / 32)})`} />)}
    </g>
    {labels.map((l, i) => {
      const a = ((ang + (i * 360) / labels.length) * Math.PI) / 180;
      const bx = Math.sin(a) * r, by = -Math.cos(a) * r;
      const bw = Math.max(160, Math.min(260, textWidth(l, 34, 700) + 40));
      return (
        <g key={i} transform={`translate(${bx},${by})`}>
          <rect x={-6} y={-6} width={12} height={46} fill={shade(color, -0.3)} />
          <path d={`M${-bw / 2},40 L${bw / 2},40 L${bw / 2 - 16},120 L${-bw / 2 + 16},120 Z`} fill={bucket} />
          <rect x={-bw / 2} y={40} width={bw} height={10} fill={shade(bucket, 0.2)} />
          <FitWord x={0} y={98} text={l} w={bw - 44} size={34} color={ink} weight={700} />
        </g>
      );
    })}
    {crank && (
      <g transform={`rotate(${ang})`}>
        <rect x={-14} y={-14} width={r * 0.5} height={28} rx={14} fill={P.woodDark} transform="rotate(30)" />
        <circle cx={r * 0.5 * Math.cos(Math.PI / 6)} cy={r * 0.5 * Math.sin(Math.PI / 6)} r={22} fill={P.woodLight} />
      </g>
    )}
  </g>
);

// ------------------------------------------------------------------ crown, glass case, plinth
export const Crown: React.FC<{ s?: number; color?: string; glint?: number }> = ({ s = 1, color = "#F2C14E", glint = 0 }) => (
  <g transform={`scale(${s})`}>
    <path d="M-90,40 L-100,-40 L-50,0 L0,-60 L50,0 L100,-40 L90,40 Z" fill={color} />
    <path d="M-90,40 L-100,-40 L-50,0 L0,-60 L0,40 Z" fill="#FFFFFF" opacity={0.15} />
    <rect x={-92} y={30} width={184} height={26} rx={8} fill={shade(color, -0.2)} />
    {[-100, 0, 100].map((x, i) => <circle key={i} cx={x} cy={i === 1 ? -62 : -42} r={10} fill={shade(color, 0.2)} />)}
    {[-50, 0, 50].map((x, i) => <circle key={i} cx={x} cy={43} r={8} fill={["#C7353A", "#2F80ED", "#3FA34D"][i]} />)}
    {glint > 0 && <path d="M-40,-20 l10,-24 l10,24 l24,10 l-24,10 l-10,24 l-10,-24 l-24,-10 Z" fill="#FFFFFF" opacity={glint} transform="translate(30,-10) scale(0.6)" />}
  </g>
);

export const GlassCase: React.FC<{ w?: number; h?: number; o?: number; children?: React.ReactNode }> = ({ w = 280, h = 260, o = 1, children }) => (
  <g>
    <rect x={-w / 2 - 20} y={0} width={w + 40} height={60} rx={8} fill="#3A3F52" />
    <rect x={-w / 2 - 20} y={0} width={w + 40} height={10} rx={5} fill="#5A6078" />
    {children}
    <g opacity={o}>
      <rect x={-w / 2} y={-h} width={w} height={h} fill="#CFE6F2" opacity={0.18} />
      <rect x={-w / 2} y={-h} width={w} height={h} fill="none" stroke="#E6F4FA" strokeWidth={4} opacity={0.6} />
      <path d={`M${-w / 2 + 30},${-h + 20} L${-w / 2 + 70},${-h + 20} L${-w / 2 + 10},${-20} L${-w / 2 + 10},${-h * 0.5} Z`} fill="#FFFFFF" opacity={0.2} />
    </g>
  </g>
);

// ------------------------------------------------------------------ confetti and cash
const CONF = ["#FFD23F", "#2F80ED", "#E2574C", "#3FA34D", "#F7F1E3", "#C46BD8"];
/** Confetti falling from the top (screen or world box), launched at t0. */
export const Confetti: React.FC<{ f: number; t0?: number; n?: number; x0?: number; x1?: number; y0?: number; y1?: number; seed?: number; burst?: [number, number] }> = ({ f, t0 = 0, n = 120, x0 = 0, x1 = 1920, y0 = -60, y1 = 1140, seed = 3, burst }) => {
  const d = f - t0;
  if (d < 0) return null;
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const vx = (rand(i, seed) - 0.5) * 22;
        const vy = -18 - rand(i, seed + 1) * 20;
        let x: number, y: number;
        if (burst) {
          const t = d;
          x = burst[0] + vx * t * 0.9 + 30 * Math.sin(t / 9 + i);
          y = burst[1] + vy * t + 0.35 * t * t * 0.5;
          y = Math.min(y, y1);
        } else {
          const sp = 2.6 + rand(i, seed + 2) * 3;
          x = x0 + rand(i, seed + 3) * (x1 - x0) + 40 * Math.sin(d / 25 + i);
          y = y0 + ((-rand(i, seed + 4) * (y1 - y0) * 0.9 + d * sp) % (y1 - y0 + 80));
          if (y < y0) return null;
        }
        const rot = d * (4 + rand(i, seed + 5) * 8) * (i % 2 ? 1 : -1);
        const flip = Math.abs(Math.cos(d / (6 + rand(i, 7) * 6) + i));
        return <rect key={i} x={-7} y={-4} width={14} height={8} rx={2} fill={CONF[i % CONF.length]} transform={`translate(${x},${y}) rotate(${rot}) scale(1,${0.25 + flip * 0.75})`} />;
      })}
    </g>
  );
};

/** One banknote (generic: no portrait, no country marks). Centred. */
export const Bill: React.FC<{ w?: number; h?: number; color?: string }> = ({ w = 160, h = 72, color = "#7FB77E" }) => (
  <g>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={6} fill={color} />
    <rect x={-w / 2 + 6} y={-h / 2 + 6} width={w - 12} height={h - 12} rx={4} fill="none" stroke={shade(color, -0.25)} strokeWidth={2} />
    <ellipse cx={0} cy={0} rx={h * 0.32} ry={h * 0.32} fill={shade(color, -0.12)} />
    <circle cx={-w / 2 + 18} cy={-h / 2 + 16} r={7} fill={shade(color, -0.2)} />
    <circle cx={w / 2 - 18} cy={h / 2 - 16} r={7} fill={shade(color, -0.2)} />
  </g>
);

/** A strapped stack of bills (side view). Origin = bottom centre. */
export const CashStack: React.FC<{ n?: number; w?: number; color?: string }> = ({ n = 8, w = 200, color = "#7FB77E" }) => (
  <g>
    {Array.from({ length: n }, (_, i) => (
      <g key={i} transform={`translate(${(rand(i, 3) - 0.5) * 8},${-i * 12})`}>
        <rect x={-w / 2} y={-12} width={w} height={12} rx={3} fill={i % 2 ? color : shade(color, -0.08)} />
      </g>
    ))}
    <rect x={-22} y={-n * 12} width={44} height={n * 12} fill="#E9DFC5" opacity={0.9} />
  </g>
);

/** Bills fluttering out from (x, y) toward the upper right, from t0. */
export const FlyingBills: React.FC<{ f: number; t0: number; x: number; y: number; n?: number; seed?: number; spread?: number; dir?: number; fade?: number }> = ({ f, t0, x, y, n = 18, seed = 2, spread = 1, dir = 1, fade = 120 }) => {
  const d = f - t0;
  if (d < 0) return null;
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const st = i * 3;
        const t = d - st;
        if (t < 0) return null;
        const vx = dir * (6 + rand(i, seed) * 10) * spread;
        const vy = -(4 + rand(i, seed + 1) * 8) * spread;
        const bx = x + vx * t + 20 * Math.sin(t / 8 + i);
        const by = y + vy * t + 0.06 * t * t;
        const rot = t * (3 + rand(i, seed + 2) * 5);
        const o = 1 - clamp((t - fade * 0.6) / (fade * 0.4));
        return (
          <g key={i} transform={`translate(${bx},${by}) rotate(${rot}) scale(${0.6 + rand(i, 9) * 0.5},${0.3 + 0.7 * Math.abs(Math.cos(t / 7 + i))})`} opacity={o}>
            <Bill />
          </g>
        );
      })}
    </g>
  );
};

/** Pop-in scale (0 before t). */
export const pop = (f: number, t: number) => (f < t ? 0 : spr(f, t, SPR.bouncy));
export { E, clamp, rand, shade, tween, noise1 };
