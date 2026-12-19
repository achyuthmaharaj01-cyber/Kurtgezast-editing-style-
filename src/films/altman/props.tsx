// Props for the Sam Altman film. Flat fills, bevel highlights, no outlines, no words, no logos.
import React from "react";
import { C } from "../../style/tokens";
import { E, clamp, mixHex, rand, shade, tween } from "../../lib/anim";
import { Glow } from "../../components/fx/fx";

/** A 2005 flip phone, open. Origin = hinge centre. `screen` draws inside the 92×70 top screen
 *  (origin = screen centre). */
export const FlipPhone: React.FC<{ s?: number; color?: string; glow?: number; children?: React.ReactNode; rot?: number }> = ({ s = 1, color = C.steel, glow = 1, children, rot = 0 }) => (
  <g transform={`rotate(${rot}) scale(${s})`}>
    {/* top half */}
    <rect x={-58} y={-150} width={116} height={150} rx={18} fill={shade(color, -0.12)} />
    <rect x={-58} y={-150} width={116} height={30} rx={14} fill={shade(color, 0.12)} />
    <rect x={-46} y={-122} width={92} height={70} rx={6} fill={mixHex(C.screenBlue, C.nightTop, 0.3)} />
    <g transform="translate(0,-87)" opacity={glow}>{children}</g>
    <rect x={-46} y={-122} width={92} height={10} rx={4} fill="#FFF" opacity={0.08} />
    <rect x={-14} y={-142} width={28} height={5} rx={2.5} fill={C.teeBlack} opacity={0.5} />
    {/* hinge */}
    <rect x={-60} y={-8} width={120} height={16} rx={8} fill={shade(color, -0.3)} />
    {/* bottom half with keys */}
    <path d="M-58,8 L58,8 L54,150 Q54,166 38,166 L-38,166 Q-54,166 -54,150 Z" fill={color} />
    <ellipse cx={0} cy={36} rx={22} ry={14} fill={shade(color, -0.18)} />
    {Array.from({ length: 12 }, (_, i) => (
      <rect key={i} x={-38 + (i % 3) * 28} y={62 + Math.floor(i / 3) * 22} width={20} height={14} rx={5} fill={shade(color, 0.16)} />
    ))}
  </g>
);

/** Rounded app icon: a ring with a location pin (no words). Origin = centre. */
export const LoopIcon: React.FC<{ s?: number; glow?: number }> = ({ s = 1, glow = 0 }) => (
  <g transform={`scale(${s})`}>
    {glow > 0 && <circle r={120} fill={C.chartUp} opacity={0.18 * glow} />}
    <rect x={-70} y={-70} width={140} height={140} rx={34} fill={C.teal} />
    <rect x={-70} y={-70} width={140} height={60} rx={30} fill="#FFF" opacity={0.1} />
    <circle r={40} fill="none" stroke={C.shirtWhite} strokeWidth={14} />
    <g transform="translate(26,-26)">
      <path d="M0,22 C-14,4 -18,-4 -18,-12 A18,18 0 1 1 18,-12 C18,-4 14,4 0,22 Z" fill={C.tickerRed} />
      <circle cy={-12} r={7} fill={C.shirtWhite} />
    </g>
  </g>
);

/** A location pin. Origin = tip. */
export const MapPin: React.FC<{ s?: number; color?: string; face?: string }> = ({ s = 1, color = C.tickerRed, face }) => (
  <g transform={`scale(${s})`}>
    <ellipse cy={2} rx={10} ry={4} fill="#000" opacity={0.2} />
    <path d="M0,0 C-20,-26 -26,-38 -26,-50 A26,26 0 1 1 26,-50 C26,-38 20,-26 0,0 Z" fill={color} />
    <circle cy={-50} r={16} fill={face ?? C.shirtWhite} />
    {face && <path d="M-16,-50 Q-16,-68 0,-68 Q16,-68 16,-50 Q8,-60 -16,-50 Z" fill={C.hairDark} opacity={0.8} />}
  </g>
);

/** A city map with streets, a park and a river; friends' pins wander on it. Origin = centre. */
export const MapScreen: React.FC<{ w: number; h: number; f: number; pins?: number; seed?: number; id: string; dark?: number }> = ({ w, h, f, pins = 5, seed = 3, id, dark = 0 }) => {
  const faces = [C.skinPeach[1], C.skinTan[1], C.skinDeep[1], C.skinGold[1], C.skinPale[1], C.skinWarm[1]];
  const cols = [C.tickerRed, C.teal, C.mustard, C.plum, C.chartUp, C.royalRed];
  return (
    <g>
      <defs>
        <clipPath id={`${id}-c`}><rect x={-w / 2} y={-h / 2} width={w} height={h} rx={12} /></clipPath>
      </defs>
      <g clipPath={`url(#${id}-c)`}>
        <rect x={-w / 2} y={-h / 2} width={w} height={h} fill={mixHex(C.parchment, C.nightTop, dark)} />
        <path d={`M${-w / 2},${h * 0.18} C${-w * 0.2},${h * 0.05} ${w * 0.1},${h * 0.35} ${w / 2},${h * 0.2} L${w / 2},${h * 0.32} C${w * 0.1},${h * 0.48} ${-w * 0.2},${h * 0.18} ${-w / 2},${h * 0.3} Z`} fill={mixHex(C.canal, C.nightTop, dark)} />
        <rect x={-w * 0.36} y={-h * 0.38} width={w * 0.2} height={h * 0.26} rx={10} fill={mixHex(C.grassLight, C.nightTop, dark)} />
        {Array.from({ length: 7 }, (_, i) => <rect key={`v${i}`} x={-w / 2 + (i + 0.5) * (w / 7)} y={-h / 2} width={6} height={h} fill={mixHex(C.shirtWhite, C.nightTop, dark)} opacity={0.85} />)}
        {Array.from({ length: 5 }, (_, i) => <rect key={`h${i}`} x={-w / 2} y={-h / 2 + (i + 0.5) * (h / 5)} width={w} height={6} fill={mixHex(C.shirtWhite, C.nightTop, dark)} opacity={0.85} />)}
        <path d={`M${-w / 2},${-h * 0.1} L${w / 2},${h * 0.12}`} stroke={mixHex(C.mustard, C.nightTop, dark)} strokeWidth={12} opacity={0.8} />
        {Array.from({ length: pins }, (_, i) => {
          const px = (rand(i, seed) - 0.5) * w * 0.8 + Math.sin(f / (70 + i * 9) + i) * w * 0.06;
          const py = (rand(i, seed + 1) - 0.5) * h * 0.7 + Math.cos(f / (80 + i * 7) + i * 2) * h * 0.05 + 30;
          return (
            <g key={i} transform={`translate(${px},${py})`}>
              <circle r={22} fill={cols[i % cols.length]} opacity={0.18 + 0.1 * Math.sin(f / 10 + i)} />
              <MapPin s={0.7} color={cols[i % cols.length]} face={faces[i % faces.length]} />
            </g>
          );
        })}
      </g>
    </g>
  );
};

/** A tear-off desk calendar pad (no words): `torn` pages have flown away (fractional = flying). */
export const TearPad: React.FC<{ s?: number; torn?: number; color?: string; pages?: number }> = ({ s = 1, torn = 0, color = C.tickerRed, pages = 6 }) => {
  const done = Math.floor(torn);
  const fly = torn - done;
  const page = (k: number) => (
    <g>
      <rect x={-110} y={-110} width={220} height={240} rx={10} fill={C.paper} />
      <rect x={-110} y={-110} width={220} height={56} rx={10} fill={color} />
      {[-60, 0, 60].map((x) => <circle key={x} cx={x} cy={-114} r={9} fill={C.steelDark} />)}
      {/* a big dot-numeral stand-in: k dots */}
      {Array.from({ length: Math.min(5, k + 1) }, (_, i) => <circle key={i} cx={-48 + i * 24} cy={34} r={9} fill={C.inkSoft} opacity={0.55} />)}
    </g>
  );
  return (
    <g transform={`scale(${s})`}>
      <rect x={-114} y={-102} width={228} height={240} rx={12} fill={C.paperShade} />
      {done < pages && page(done)}
      {fly > 0 && done < pages && (
        <g transform={`translate(${fly * 340},${-fly * 260}) rotate(${fly * 70})`} opacity={1 - fly * fly}>{page(done)}</g>
      )}
    </g>
  );
};

/** A tray for share certificates; `n` certificates in it (0 = the famous empty tray). Origin = tray front centre. */
export const ShareTray: React.FC<{ s?: number; n?: number; dash?: boolean }> = ({ s = 1, n = 0, dash = true }) => (
  <g transform={`scale(${s})`}>
    <ellipse cy={8} rx={190} ry={18} fill="#000" opacity={0.2} />
    <path d="M-180,-40 L180,-40 L160,0 L-160,0 Z" fill={C.woodDark} />
    <path d="M-180,-40 L180,-40 L174,-30 L-174,-30 Z" fill={C.wood} />
    {dash && n === 0 && <rect x={-110} y={-120} width={220} height={74} rx={8} fill="none" stroke={C.paperShade} strokeWidth={5} strokeDasharray="16 12" opacity={0.8} />}
    {Array.from({ length: n }, (_, i) => (
      <g key={i} transform={`translate(${(i % 2) * 8 - 4},${-48 - i * 10})`}>
        <rect x={-110} y={-36} width={220} height={72} rx={6} fill={C.parchment} />
        <rect x={-96} y={-24} width={192} height={48} rx={4} fill="none" stroke={C.brass} strokeWidth={4} />
        <circle cx={70} cy={8} r={12} fill={C.royalRed} />
      </g>
    ))}
  </g>
);

/** A plain web chat window: title bar dots, a message column and an input bar (no words).
 *  `msgs` messages appear; `typing` shows dots in the last one. Origin = centre. */
export const ChatWindow: React.FC<{ w?: number; h?: number; f: number; msgs?: number; typing?: boolean; dark?: boolean }> = ({ w = 760, h = 520, f, msgs = 3, typing = true, dark = false }) => {
  const bg = dark ? mixHex(C.nightTop, C.steelBlue, 0.25) : C.shirtWhite;
  const line = dark ? C.chalk : C.steelDark;
  return (
    <g>
      <rect x={-w / 2 + 10} y={-h / 2 + 14} width={w} height={h} rx={22} fill="#000" opacity={0.25} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={22} fill={bg} />
      <rect x={-w / 2} y={-h / 2} width={w} height={54} rx={22} fill={shade(bg, -0.08)} />
      <rect x={-w / 2} y={-h / 2 + 32} width={w} height={22} fill={shade(bg, -0.08)} />
      {[C.tickerRed, C.mustard, C.chartUp].map((c, i) => <circle key={i} cx={-w / 2 + 34 + i * 30} cy={-h / 2 + 27} r={9} fill={c} />)}
      {Array.from({ length: Math.max(0, Math.min(msgs, 6)) }, (_, i) => {
        const me = i % 2 === 0;
        const bw = me ? w * 0.42 : w * 0.6;
        const y = -h / 2 + 90 + i * 74;
        const last = i === Math.min(msgs, 6) - 1;
        return (
          <g key={i} transform={`translate(${me ? w / 2 - 30 - bw : -w / 2 + 30},${y})`}>
            <rect width={bw} height={56} rx={22} fill={me ? C.teal : shade(bg, -0.1)} />
            {last && typing && !me
              ? [0, 1, 2].map((d) => <circle key={d} cx={34 + d * 26} cy={28} r={8} fill={line} opacity={0.3 + 0.6 * clamp(Math.sin(f / 7 - d))} />)
              : <rect x={22} y={22} width={bw - 44 - (i % 3) * 30} height={12} rx={6} fill={me ? C.shirtWhite : line} opacity={me ? 0.75 : 0.35} />}
          </g>
        );
      })}
      <rect x={-w / 2 + 24} y={h / 2 - 78} width={w - 48} height={54} rx={27} fill={shade(bg, -0.07)} />
      <circle cx={w / 2 - 54} cy={h / 2 - 51} r={20} fill={C.teal} />
      <path d={`M${w / 2 - 62},${h / 2 - 51} L${w / 2 - 44},${h / 2 - 51} M${w / 2 - 52},${h / 2 - 60} L${w / 2 - 44},${h / 2 - 51} L${w / 2 - 52},${h / 2 - 42}`} stroke={C.shirtWhite} strokeWidth={4} fill="none" strokeLinecap="round" />
      <rect x={-w / 2 + 50} y={h / 2 - 60} width={4} height={18} fill={line} opacity={Math.sin(f / 8) > 0 ? 0.6 : 0.15} />
    </g>
  );
};

/** The silver iris-scanning orb on a short stand; `scan` 0..1 sweeps a ring. Origin = base centre. */
export const IrisOrb: React.FC<{ s?: number; f: number; scan?: number; id: string }> = ({ s = 1, f, scan = 0, id }) => (
  <g transform={`scale(${s})`}>
    <defs>
      <radialGradient id={`${id}-o`} cx="0.36" cy="0.32" r="0.75">
        <stop offset="0" stopColor={C.shirtWhite} />
        <stop offset="0.45" stopColor={C.chrome} />
        <stop offset="1" stopColor={C.chromeDark} />
      </radialGradient>
    </defs>
    <ellipse cy={0} rx={90} ry={16} fill="#000" opacity={0.22} />
    <path d="M-40,0 L-26,-60 L26,-60 L40,0 Z" fill={C.chromeDark} />
    <circle cy={-180} r={130} fill={`url(#${id}-o)`} />
    <circle cy={-180} r={54} fill={C.teeBlack} />
    <circle cy={-180} r={40} fill={mixHex(C.teeBlack, C.screenGlow, 0.25 + 0.15 * Math.sin(f / 12))} />
    <circle cx={-14} cy={-194} r={10} fill="#FFF" opacity={0.6} />
    {scan > 0 && <circle cy={-180} r={54 + 300 * scan} fill="none" stroke={C.screenGlow} strokeWidth={6} opacity={0.7 * (1 - scan)} />}
    <Glow id={`${id}-g`} x={0} y={-180} r={200} color={C.screenGlow} opacity={0.18 + 0.2 * scan} />
  </g>
);

/** A big eye seen close: iris with a scanning grid. Origin = centre. */
export const EyeScan: React.FC<{ r?: number; f: number; scan?: number; iris?: string }> = ({ r = 160, f, scan = 0, iris = C.irisGreen }) => (
  <g>
    <path d={`M${-r * 1.9},0 Q0,${-r * 1.4} ${r * 1.9},0 Q0,${r * 1.4} ${-r * 1.9},0 Z`} fill={C.sclera} />
    <circle r={r * 0.72} fill={iris} />
    {Array.from({ length: 18 }, (_, i) => {
      const a = (i / 18) * Math.PI * 2;
      return <path key={i} d={`M${Math.cos(a) * r * 0.34},${Math.sin(a) * r * 0.34} L${Math.cos(a) * r * 0.68},${Math.sin(a) * r * 0.68}`} stroke={shade(iris, -0.25)} strokeWidth={4} />;
    })}
    <circle r={r * 0.32} fill={C.ink} />
    <circle cx={-r * 0.18} cy={-r * 0.2} r={r * 0.12} fill="#FFF" opacity={0.8} />
    <g opacity={scan}>
      <rect x={-r * 1.3} y={-r * 0.9 + (Math.sin(f / 14) * 0.5 + 0.5) * r * 1.8} width={r * 2.6} height={6} fill={C.screenGlow} opacity={0.9} />
      <circle r={r * 0.9} fill="none" stroke={C.screenGlow} strokeWidth={4} strokeDasharray="18 14" transform={`rotate(${f * 1.5})`} />
    </g>
  </g>
);

/** A fusion reactor: a glowing torus in a steel ring; `on` 0..1. Origin = centre. */
export const Reactor: React.FC<{ s?: number; f: number; on?: number; id: string }> = ({ s = 1, f, on = 1, id }) => (
  <g transform={`scale(${s})`}>
    <ellipse cy={250} rx={420} ry={50} fill="#000" opacity={0.25} />
    <rect x={-380} y={120} width={760} height={130} rx={20} fill={C.steelDark} />
    <ellipse rx={380} ry={200} fill={C.steel} />
    <ellipse rx={300} ry={150} fill={C.steelDark} />
    <ellipse rx={240} ry={110} fill="none" stroke={mixHex(C.steelDark, C.plum, on)} strokeWidth={46} />
    <ellipse rx={240} ry={110} fill="none" stroke={C.screenGlow} strokeWidth={14 + 6 * Math.sin(f / 6)} opacity={on} />
    <ellipse rx={240} ry={110} fill="none" stroke="#FFF" strokeWidth={4} opacity={0.8 * on} strokeDasharray="40 60" strokeDashoffset={-f * 9} />
    <ellipse rx={150} ry={60} fill={C.nightTop} />
    {Array.from({ length: 10 }, (_, i) => {
      const a = (i / 10) * Math.PI * 2;
      return <rect key={i} x={Math.cos(a) * 330 - 18} y={Math.sin(a) * 175 - 18} width={36} height={36} rx={8} fill={C.chrome} />;
    })}
    <Glow id={`${id}-g`} x={0} y={0} r={520} color={C.screenGlow} opacity={0.35 * on} />
  </g>
);

/** The steel arch on the horizon (a landmark, no lettering). Origin = base centre. */
export const Arch: React.FC<{ h?: number; color?: string; hi?: string }> = ({ h = 400, color = C.chrome, hi = C.shirtWhite }) => {
  const w = h * 0.5;
  return (
    <g>
      <path d={`M${-w},0 C${-w * 0.85},${-h * 0.9} ${-w * 0.25},${-h} 0,${-h} C${w * 0.25},${-h} ${w * 0.85},${-h * 0.9} ${w},0 L${w - h * 0.06},0 C${w * 0.78},${-h * 0.84} ${w * 0.22},${-h * 0.92} 0,${-h * 0.92} C${-w * 0.22},${-h * 0.92} ${-w * 0.78},${-h * 0.84} ${-w + h * 0.06},0 Z`} fill={color} />
      <path d={`M${-w + h * 0.02},0 C${-w * 0.86},${-h * 0.86} ${-w * 0.25},${-h * 0.97} 0,${-h * 0.97}`} stroke={hi} strokeWidth={h * 0.008} fill="none" opacity={0.5} />
    </g>
  );
};

/** A video-call tile frame (rounded, with a mic dot). The face is drawn by the caller inside a
 *  clip. Origin = tile centre. `off` greys it out. */
export const CallTile: React.FC<{ w: number; h: number; id: string; off?: number; color?: string; children?: React.ReactNode; ring?: number }> = ({ w, h, id, off = 0, color = C.slateBlue, children, ring = 0 }) => (
  <g>
    <defs>
      <clipPath id={`${id}-tc`}><rect x={-w / 2} y={-h / 2} width={w} height={h} rx={18} /></clipPath>
    </defs>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={18} fill={mixHex(color, C.teeBlack, off * 0.6)} />
    <g clipPath={`url(#${id}-tc)`} opacity={1 - off * 0.85}>{children}</g>
    {off > 0 && <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={18} fill={C.teeBlackShade} opacity={off * 0.55} />}
    <circle cx={-w / 2 + 30} cy={h / 2 - 28} r={12} fill={off > 0.5 ? C.tickerRed : C.chartUp} />
    {ring > 0 && <rect x={-w / 2 - 6} y={-h / 2 - 6} width={w + 12} height={h + 12} rx={22} fill="none" stroke={C.chartUp} strokeWidth={8} opacity={ring} />}
  </g>
);

/** A wooden balance scale; `tip` -1..1 (positive = right pan down). Origin = base centre. */
export const Balance: React.FC<{ s?: number; tip?: number; left?: React.ReactNode; right?: React.ReactNode }> = ({ s = 1, tip = 0, left, right }) => {
  const a = tip * 14;
  const ar = (a * Math.PI) / 180;
  const L = 300;
  const end = (d: number) => ({ x: d * L * Math.cos(ar), y: -420 + d * L * Math.sin(ar) });
  return (
    <g transform={`scale(${s})`}>
      <ellipse rx={150} ry={20} fill="#000" opacity={0.2} />
      <path d="M-120,0 L120,0 L90,-40 L-90,-40 Z" fill={C.woodDark} />
      <rect x={-14} y={-430} width={28} height={400} fill={C.brassDark} />
      <g transform={`translate(0,-420) rotate(${a})`}>
        <rect x={-L - 10} y={-10} width={2 * L + 20} height={20} rx={10} fill={C.brass} />
      </g>
      <circle cy={-420} r={22} fill={C.brassLight} />
      {[-1, 1].map((d) => {
        const p = end(d);
        return (
          <g key={d} transform={`translate(${p.x},${p.y})`}>
            <path d="M0,0 L-90,150 M0,0 L90,150" stroke={C.brassDark} strokeWidth={5} />
            <path d="M-120,150 L120,150 Q100,190 0,190 Q-100,190 -120,150 Z" fill={C.brass} />
            <g transform="translate(0,150)">{d < 0 ? left : right}</g>
          </g>
        );
      })}
    </g>
  );
};

/** A plain glass-and-steel corporate tower with lit windows (no signs). Origin = base centre. */
export const Tower: React.FC<{ w?: number; h?: number; color?: string; lit?: number; seed?: number; crown?: string; night?: number }> = ({ w = 360, h = 900, color = C.steelBlue, lit = 0.6, seed = 1, crown, night = 0 }) => {
  const cols = Math.max(2, Math.floor(w / 70));
  const rows = Math.floor(h / 80);
  const body = mixHex(color, C.nightTop, night * 0.5);
  return (
    <g>
      <rect x={-w / 2} y={-h} width={w} height={h} fill={body} />
      <rect x={-w / 2} y={-h} width={w * 0.22} height={h} fill="#FFF" opacity={0.07} />
      <rect x={w / 2 - w * 0.16} y={-h} width={w * 0.16} height={h} fill="#000" opacity={0.12} />
      {Array.from({ length: rows }, (_, r) =>
        Array.from({ length: cols }, (_, c) => (
          <rect key={`${r}-${c}`} x={-w / 2 + 18 + c * ((w - 36) / cols)} y={-h + 30 + r * 80} width={(w - 36) / cols - 14} height={46} fill={rand(r * 31 + c, seed) < lit ? C.windowGlow : shade(body, -0.2)} opacity={0.8} />
        )),
      )}
      {crown && <rect x={-w / 2 - 10} y={-h - 26} width={w + 20} height={30} fill={crown} />}
    </g>
  );
};

/** A cardboard moving box (optionally with a plant and a frame sticking out). Origin = bottom centre. */
export const Box: React.FC<{ s?: number; f?: number; stuff?: boolean }> = ({ s = 1, f = 0, stuff = true }) => (
  <g transform={`scale(${s})`}>
    {stuff && (
      <g>
        <rect x={-60} y={-200} width={70} height={90} rx={4} fill={C.frameDark} transform="rotate(-8)" />
        <rect x={-52} y={-190} width={54} height={70} fill={C.skyDayTop} transform="rotate(-8)" />
        <path d={`M40,-120 Q${30 + 4 * Math.sin(f / 30)},-200 ${60 + 4 * Math.sin(f / 30)},-230 M40,-120 Q60,-190 90,-200`} stroke={C.pine} strokeWidth={9} fill="none" strokeLinecap="round" />
      </g>
    )}
    <path d="M-110,0 L110,0 L110,-130 L-110,-130 Z" fill={C.sandstone} />
    <path d="M-110,-130 L110,-130 L110,-112 L-110,-112 Z" fill={C.sandstoneDark} />
    <rect x={-20} y={-130} width={40} height={130} fill={C.parchment} opacity={0.5} />
    <path d="M-110,-130 L-150,-170 L-60,-170 L-30,-130 Z" fill={shade(C.sandstone, 0.08)} />
    <path d="M110,-130 L150,-170 L60,-170 L30,-130 Z" fill={shade(C.sandstone, -0.05)} />
  </g>
);

/** A data-centre hall block for maps (low, wide, with a cooling-tower row). Origin = base centre. */
export const DataHall: React.FC<{ s?: number; f: number; on?: number }> = ({ s = 1, f, on = 1 }) => (
  <g transform={`scale(${s})`}>
    <ellipse rx={260} ry={26} fill="#000" opacity={0.2} />
    <rect x={-230} y={-120} width={460} height={120} fill={C.steel} />
    <rect x={-230} y={-132} width={460} height={18} fill={C.chrome} />
    {Array.from({ length: 8 }, (_, i) => <rect key={i} x={-210 + i * 54} y={-96} width={34} height={70} rx={4} fill={C.nightTop} />)}
    {Array.from({ length: 8 }, (_, i) => <rect key={`l${i}`} x={-204 + i * 54} y={-90 + ((f * 2 + i * 17) % 50)} width={22} height={6} fill={C.screenGlow} opacity={on * 0.9} />)}
    {[-150, -50, 50, 150].map((x, i) => (
      <g key={i} transform={`translate(${x},-132)`}>
        <rect x={-24} y={-30} width={48} height={30} fill={C.steelDark} />
        <circle cy={-30} r={20} fill={C.chromeDark} />
        <path d={`M-16,-30 L16,-30 M0,-46 L0,-14`} stroke={C.chrome} strokeWidth={5} transform={`rotate(${f * 12 + i * 20} 0 -30)`} />
      </g>
    ))}
  </g>
);

/** Furnace with an open mouth; `burn` 0..1 brightness. Origin = base centre. */
export const Furnace: React.FC<{ s?: number; f: number; burn?: number; id: string }> = ({ s = 1, f, burn = 1, id }) => (
  <g transform={`scale(${s})`}>
    <ellipse rx={320} ry={30} fill="#000" opacity={0.25} />
    <path d="M-280,0 L-280,-420 Q-280,-470 -230,-470 L230,-470 Q280,-470 280,-420 L280,0 Z" fill={C.slateDark} />
    <rect x={-60} y={-760} width={120} height={300} fill={C.slateDark} />
    <rect x={-70} y={-780} width={140} height={30} fill={C.steelDark} />
    <path d="M-170,-60 L-170,-250 Q-170,-330 0,-330 Q170,-330 170,-250 L170,-60 Z" fill={mixHex(C.fireCore, C.fire, 0.4 + 0.2 * Math.sin(f / 5))} opacity={0.4 + 0.6 * burn} />
    {Array.from({ length: 7 }, (_, i) => {
      const x = -130 + i * 44;
      const hh = 90 + 70 * Math.abs(Math.sin(f / (5 + i) + i));
      return <path key={i} d={`M${x - 26},-60 Q${x},${-60 - hh * 2} ${x + 26},-60 Z`} fill={i % 2 ? C.fire : C.fireCore} opacity={burn} />;
    })}
    <Glow id={`${id}-g`} x={0} y={-200} r={420} color={C.fire} opacity={0.45 * burn} />
    {[-1, 1].map((d) => <rect key={d} x={d * 200 - 20} y={-440} width={40} height={440} fill={C.steelDark} opacity={0.6} />)}
  </g>
);

/** A crowd of glowing phone screens seen from far away (dots in perspective). `n` up to ~600.
 *  `on` 0..1 lights them from the front back. */
export const PhoneSea: React.FC<{ f: number; x0: number; x1: number; y0: number; y1: number; n?: number; on?: number; seed?: number; color?: string }> = ({ f, x0, x1, y0, y1, n = 400, on = 1, seed = 5, color = C.screenGlow }) => (
  <g>
    {Array.from({ length: n }, (_, i) => {
      const u = rand(i, seed);
      const v = Math.pow(rand(i, seed + 1), 0.7);
      const y = y0 + (y1 - y0) * v;
      const sp = 0.35 + 0.65 * v;
      const x = x0 + (x1 - x0) * u;
      const lit = clamp((on * 1.3 - (1 - v)) * 4);
      return lit > 0 ? (
        <g key={i} opacity={lit}>
          <circle cx={x} cy={y} r={9 * sp} fill={color} opacity={0.18 + 0.08 * Math.sin(f / 9 + i)} />
          <rect x={x - 3 * sp} y={y - 5 * sp} width={6 * sp} height={10 * sp} rx={1.5 * sp} fill={mixHex(color, "#FFFFFF", 0.4)} />
        </g>
      ) : null;
    })}
  </g>
);

/** Ease helper for pops: 0 → 1 with overshoot, keyed at t0 over d frames. */
export const popIn = (f: number, t0: number, d = 24) => E.outBack(clamp((f - t0) / d));
export const fadeIn = (f: number, t0: number, d = 24) => clamp((f - t0) / d);
export const slide = (f: number, t0: number, t1: number, a: number, b: number) => tween(f, t0, t1, a, b, E.inOutCubic);
