// Story props for the Buffett film. Same rules as props.tsx: flat fill + bevel highlight + soft
// shade, contact shadows, no outlines, no real-world logos (generic cola, generic breakfast bag,
// fruit-shaped phone), every moving part a continuous function of f.
import React from "react";
import { C, FONT } from "../../style/tokens";
import { noise1, shade, clamp } from "../../lib/anim";
import { FitText } from "../info";

export const ContactShadow: React.FC<{ rx: number; ry?: number; y?: number; o?: number }> = ({ rx, ry = rx * 0.16, y = 0, o = 0.24 }) => (
  <ellipse cx={0} cy={y} rx={rx} ry={ry} fill="#000" opacity={o} />
);

/** Films with a names-only text rule wrap themselves in <MoneyGlyphs.Provider value={false}>:
 *  coins and bills then carry a drawn seal in place of the "¢" / "$" letter. */
export const MoneyGlyphs = React.createContext(true);

export const Coin: React.FC<{ r?: number; spin?: number; color?: string }> = ({ r = 30, spin = 0, color = C.brass }) => {
  const glyphs = React.useContext(MoneyGlyphs);
  const sx = Math.max(0.12, Math.abs(Math.cos(spin)));
  return (
    <g transform={`scale(${sx},1)`}>
      <circle r={r} fill={shade(color, -0.25)} />
      <circle r={r * 0.9} cy={-r * 0.04} fill={color} />
      <circle r={r * 0.68} cy={-r * 0.04} fill="none" stroke={shade(color, -0.18)} strokeWidth={r * 0.06} />
      {glyphs ? (
        <text y={r * 0.3} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={r * 0.95} fill={shade(color, -0.3)}>¢</text>
      ) : (
        <path d={`M0,${-r * 0.42} L${r * 0.12},${-r * 0.12} L${r * 0.42},${-r * 0.1} L${r * 0.18},${r * 0.1} L${r * 0.26},${r * 0.4} L0,${r * 0.22} L${-r * 0.26},${r * 0.4} L${-r * 0.18},${r * 0.1} L${-r * 0.42},${-r * 0.1} L${-r * 0.12},${-r * 0.12} Z`} fill={shade(color, -0.3)} />
      )}
      <path d={`M${-r * 0.6},${-r * 0.42} Q${-r * 0.2},${-r * 0.8} ${r * 0.3},${-r * 0.7}`} stroke="#FFFFFF" strokeWidth={r * 0.08} opacity={0.4} fill="none" strokeLinecap="round" />
    </g>
  );
};

export const CoinStack: React.FC<{ n: number; r?: number; color?: string }> = ({ n, r = 30, color = C.brass }) => (
  <g>
    <ContactShadow rx={r * 1.3} />
    {Array.from({ length: n }, (_, i) => (
      <g key={i} transform={`translate(${(i % 3) - 1},${-i * r * 0.22})`}>
        <ellipse rx={r} ry={r * 0.32} cy={r * 0.1} fill={shade(color, -0.3)} />
        <ellipse rx={r} ry={r * 0.32} fill={i === n - 1 ? shade(color, 0.08) : color} />
      </g>
    ))}
  </g>
);

export const Cash: React.FC<{ w?: number; h?: number; n?: number }> = ({ w = 130, h = 62, n = 6 }) => {
  const glyphs = React.useContext(MoneyGlyphs);
  return (
  <g>
    <ContactShadow rx={w * 0.62} />
    {Array.from({ length: n }, (_, i) => (
      <g key={i} transform={`translate(${(i % 2) * 3},${-i * 7})`}>
        <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={5} fill={i === n - 1 ? C.moneyLight : C.money} />
        <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={5} fill="none" stroke={C.moneyDark} strokeWidth={3} opacity={0.5} />
      </g>
    ))}
    <g transform={`translate(0,${-(n - 1) * 7})`}>
      <circle r={h * 0.28} fill={C.money} />
      {glyphs ? (
        <text y={h * 0.14} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={h * 0.42} fill={C.moneyDark}>$</text>
      ) : (
        <circle r={h * 0.16} fill="none" stroke={C.moneyDark} strokeWidth={h * 0.06} />
      )}
      <rect x={-12} y={-h / 2} width={24} height={h} fill={C.cream} opacity={0.8} />
    </g>
  </g>
  );
};

export const MoneyBag: React.FC<{ s?: number; f?: number; label?: string }> = ({ s = 1, f = 0, label = "$" }) => (
  <g transform={`scale(${s})`}>
    <ContactShadow rx={110} y={4} />
    <path d="M-40,-150 Q-60,-182 -30,-190 Q0,-170 30,-190 Q60,-182 40,-150 Z" fill={shade(C.cream, -0.12)} />
    <path d="M-40,-150 Q-120,-110 -110,-40 Q-100,0 0,0 Q100,0 110,-40 Q120,-110 40,-150 Z" fill={C.cream} />
    <path d="M-40,-150 Q-120,-110 -110,-40 Q-104,-16 -70,-6 Q-96,-60 -60,-130 Z" fill="#FFFFFF" opacity={0.18} />
    <path d="M60,-120 Q100,-90 100,-40 Q96,-10 50,-4 Q80,-50 60,-120 Z" fill="#000" opacity={0.08} />
    <rect x={-46} y={-158} width={92} height={16} rx={8} fill={C.brick} />
    <FitText text={label} x={0} y={-70} w={170} size={96} fill={C.moneyDark} rot={2 * noise1(f / 80, 2)} />
  </g>
);

/** Generic soda bottle: straight shoulders, red label with a white wave, no brand. */
export const ColaBottle: React.FC<{ s?: number; full?: number }> = ({ s = 1, full = 1 }) => (
  <g transform={`scale(${s})`}>
    <ContactShadow rx={30} y={2} />
    <path d="M-22,0 L-24,-80 Q-24,-100 -12,-112 L-9,-150 L9,-150 L12,-112 Q24,-100 24,-80 L22,0 Z" fill={C.bottleGlass} />
    <rect x={-24} y={-80 - (1 - full) * 0} width={48} height={80} fill={C.colaDark} opacity={0.5 * full} />
    <rect x={-24.5} y={-74} width={49} height={30} rx={2} fill={C.cola} />
    <path d="M-24,-58 Q-8,-66 6,-58 Q16,-52 24,-58" stroke={C.shirtWhite} strokeWidth={4} fill="none" />
    <rect x={-11} y={-158} width={22} height={10} rx={3} fill={C.steel} />
    <path d="M-16,-100 L-14,-20" stroke="#FFFFFF" strokeWidth={5} opacity={0.22} strokeLinecap="round" />
  </g>
);

export const ColaCrate: React.FC<{ s?: number; n?: number }> = ({ s = 1, n = 6 }) => (
  <g transform={`scale(${s})`}>
    <ContactShadow rx={120} y={4} />
    {Array.from({ length: n }, (_, i) => (
      <g key={i} transform={`translate(${-75 + (i % 3) * 75},${i < 3 ? -40 : -20})`}>
        <ColaBottle s={0.62} />
      </g>
    ))}
    <rect x={-115} y={-60} width={230} height={60} rx={6} fill={C.cola} />
    <rect x={-115} y={-60} width={230} height={8} fill={shade(C.cola, 0.15)} />
    <FitText text="cola" x={0} y={-28} w={200} size={28} fill={C.shirtWhite} opacity={0.9} />
  </g>
);

export const Newspaper: React.FC<{ w?: number; h?: number; title?: string; rolled?: boolean; rot?: number }> = ({ w = 220, h = 290, title = "the daily post", rolled = false, rot = 0 }) =>
  rolled ? (
    <g transform={`rotate(${rot})`}>
      <rect x={-70} y={-18} width={140} height={36} rx={18} fill={C.paper} />
      <rect x={-70} y={-18} width={140} height={10} rx={5} fill="#FFFFFF" opacity={0.3} />
      <rect x={-10} y={-19} width={14} height={38} fill={C.royalRed} />
      <path d="M-60,4 L50,4 M-60,10 L40,10" stroke={C.paperShade} strokeWidth={2} />
    </g>
  ) : (
    <g transform={`rotate(${rot})`}>
      <rect x={-w / 2 + 6} y={-h / 2 + 8} width={w} height={h} fill="#000" opacity={0.15} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} fill={C.paper} />
      <FitText text={title} x={0} y={-h / 2 + 24} w={w - 28} size={w * 0.11} fill={C.inkSoft} />
      <rect x={-w / 2 + 12} y={-h / 2 + 44} width={w - 24} height={3} fill={C.inkSoft} />
      <rect x={-w / 2 + 14} y={-h / 2 + 56} width={w * 0.48} height={h * 0.34} fill={C.paperShade} />
      {(() => {
        // copy lines: beside the photo, then full width below it, always inside the page
        const top = -h / 2 + 56;
        const ph = h * 0.34;
        const gap = Math.max(11, h * 0.06);
        const side = Math.max(1, Math.floor(ph / gap));
        const below: number[] = [];
        for (let y = top + ph + gap; y < h / 2 - 12; y += gap) below.push(y);
        return [
          ...Array.from({ length: side }, (_, i) => <rect key={`s${i}`} x={w * 0.04} y={top + 4 + i * gap} width={w * 0.4 * (i === side - 1 ? 0.7 : 1)} height={Math.max(3, h * 0.02)} rx={2} fill={C.paperShade} />),
          ...below.map((y, i) => <rect key={`b${i}`} x={-w / 2 + 14} y={y} width={(w - 28) * (i % 3 === 2 ? 0.75 : 1)} height={Math.max(3, h * 0.02)} rx={2} fill={C.paperShade} />),
        ];
      })()}
    </g>
  );

export const Bicycle: React.FC<{ s?: number; roll?: number; color?: string; halo?: boolean }> = ({ s = 1, roll = 0, color = C.royalRed, halo = false }) => (
  <g transform={`scale(${s})`}>
    {halo && (
      <g>
        <ellipse cx={0} cy={-92} rx={210} ry={138} fill={C.glowWarm} opacity={0.2} />
        <ellipse cx={0} cy={-92} rx={182} ry={116} fill={C.cream} opacity={0.5} />
      </g>
    )}
    <ContactShadow rx={150} y={4} />
    {[-90, 90].map((wx, i) => (
      <g key={i} transform={`translate(${wx},-62)`}>
        <circle r={60} fill="none" stroke={C.ink} strokeWidth={10} />
        <circle r={53} fill="none" stroke={C.steel} strokeWidth={3} />
        <circle r={6} fill={C.steel} />
        <g transform={`rotate(${roll})`}>
          {[0, 30, 60, 90, 120, 150].map((a) => (
            <line key={a} x1={0} y1={-54} x2={0} y2={54} stroke={C.steel} strokeWidth={1.6} transform={`rotate(${a})`} />
          ))}
        </g>
      </g>
    ))}
    <path d="M-90,-62 L-20,-62 L40,-140 L-40,-140 Z M40,-140 L90,-62 M-20,-62 L-50,-150" stroke={color} strokeWidth={10} fill="none" strokeLinejoin="round" strokeLinecap="round" />
    <path d="M40,-140 L30,-176 L64,-182" stroke={C.ink} strokeWidth={8} fill="none" strokeLinecap="round" />
    <rect x={-78} y={-162} width={56} height={14} rx={7} fill={C.ink} />
    <rect x={56} y={-150} width={70} height={46} rx={6} fill={C.wood} />
  </g>
);

export const Pinball: React.FC<{ s?: number; f: number }> = ({ s = 1, f }) => (
  <g transform={`scale(${s})`}>
    <ContactShadow rx={150} y={4} />
    {[-90, 90].map((lx, i) => <rect key={i} x={lx - 8} y={-150} width={16} height={150} fill={C.steelDark} />)}
    <path d="M-120,-150 L120,-150 L130,-200 L-130,-200 Z" fill={C.royalRed} />
    <path d="M-130,-200 L130,-200 L110,-380 L-110,-380 Z" fill={C.navyCloth} />
    <path d="M-118,-208 L118,-208 L102,-372 L-102,-372 Z" fill={C.suitNavyDark} />
    {[[-50, -320, 18], [40, -300, 22], [-10, -250, 16]].map(([bx, by, br], i) => (
      <g key={i}>
        <circle cx={bx} cy={by} r={br} fill={[C.mustard, C.teal, C.brick][i]} />
        <circle cx={bx} cy={by} r={br * 0.5} fill={C.glowWarm} opacity={0.5 + 0.5 * Math.sin(f / 6 + i * 2)} />
      </g>
    ))}
    <circle cx={30 * Math.sin(f / 17)} cy={-270 + 40 * Math.cos(f / 13)} r={9} fill={C.steel} />
    <path d="M-60,-222 L-20,-232 M60,-222 L20,-232" stroke={C.mustard} strokeWidth={8} strokeLinecap="round" />
    <rect x={-110} y={-520} width={220} height={140} rx={10} fill={C.royalRed} />
    <rect x={-96} y={-506} width={192} height={112} rx={6} fill={C.suitNavyDark} />
    <g opacity={0.8 + 0.2 * Math.sin(f / 9)}>
      <FitText text="pinball" x={0} y={-472} w={170} size={40} fill={C.glowWarm} />
      <FitText text="machine" x={0} y={-424} w={170} size={40} fill={C.glowWarm} />
    </g>
    {Array.from({ length: 8 }, (_, i) => (
      <circle key={i} cx={-90 + i * 25.7} cy={-516} r={5} fill={i % 2 === Math.floor(f / 10) % 2 ? C.glowWarm : C.mustard} />
    ))}
  </g>
);

export const Certificate: React.FC<{ w?: number; h?: number; title?: string; sub?: string; color?: string }> = ({ w = 300, h = 210, title = "certificate", sub = "", color = C.moneyDark }) => (
  <g>
    <rect x={-w / 2 + 6} y={-h / 2 + 8} width={w} height={h} fill="#000" opacity={0.15} />
    <rect x={-w / 2} y={-h / 2} width={w} height={h} fill={C.paper} />
    <rect x={-w / 2 + 10} y={-h / 2 + 10} width={w - 20} height={h - 20} fill="none" stroke={color} strokeWidth={5} />
    <rect x={-w / 2 + 18} y={-h / 2 + 18} width={w - 36} height={h - 36} fill="none" stroke={color} strokeWidth={1.5} strokeDasharray="5 4" />
    <FitText text={title} x={0} y={-h * 0.15} w={w - 60} size={w * 0.09} fill={color} />
    {sub && <FitText text={sub} x={0} y={h * 0.06} w={w - 70} size={w * 0.055} weight={800} fill={C.inkSoft} />}
    <circle cx={w * 0.3} cy={h * 0.26} r={h * 0.12} fill={C.royalRed} />
    <path d={`M${w * 0.27},${h * 0.34} L${w * 0.25},${h * 0.46} M${w * 0.33},${h * 0.34} L${w * 0.35},${h * 0.46}`} stroke={C.royalRed} strokeWidth={6} />
    <path d={`M${-w * 0.36},${h * 0.3} Q${-w * 0.25},${h * 0.2} ${-w * 0.12},${h * 0.3}`} stroke={C.inkSoft} strokeWidth={3} fill="none" />
  </g>
);

export const Book: React.FC<{ w?: number; h?: number; color?: string; title?: string; open?: number }> = ({ w = 170, h = 230, color = C.teal, title = "" }) => (
  <g>
    <rect x={-w / 2 + 8} y={-h / 2 + 10} width={w} height={h} rx={6} fill="#000" opacity={0.18} />
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={6} fill={color} />
    <rect x={-w / 2} y={-h / 2} width={16} height={h} rx={4} fill={shade(color, -0.25)} />
    <rect x={w / 2 - 8} y={-h / 2 + 6} width={8} height={h - 12} fill={C.paper} />
    <rect x={-w / 2 + 30} y={-h / 2 + 30} width={w - 56} height={h * 0.42} rx={4} fill={shade(color, 0.12)} />
    {title.split("\n").map((ln, i) => (
      <FitText key={i} text={ln} x={8} y={-h / 2 + 30 + h * 0.21 + (i - (title.split("\n").length - 1) / 2) * w * 0.14} w={w - 70} size={w * 0.12} fill={C.cream} />
    ))}
    <rect x={-w / 2} y={-h / 2} width={w} height={6} fill="#FFFFFF" opacity={0.12} />
  </g>
);

export const CandyBox: React.FC<{ s?: number; open?: number; lid?: string }> = ({ s = 1, open = 0, lid = C.cream }) => (
  <g transform={`scale(${s})`}>
    <ContactShadow rx={150} y={4} />
    <rect x={-130} y={-70} width={260} height={70} rx={8} fill={shade(lid, -0.12)} />
    {open > 0 &&
      Array.from({ length: 8 }, (_, i) => (
        <g key={i} transform={`translate(${-96 + (i % 4) * 64},${-50 + Math.floor(i / 4) * 34 - 40 * open})`} opacity={clamp(open * 2)}>
          <ellipse rx={24} ry={16} fill={i % 3 ? C.woodDeep : C.wood} />
          <ellipse cx={-6} cy={-6} rx={9} ry={5} fill="#FFFFFF" opacity={0.15} />
          {i % 2 === 0 && <path d="M-12,0 Q0,-8 12,0" stroke={C.woodLight} strokeWidth={2} fill="none" />}
        </g>
      ))}
    <g transform={`translate(0,${-70 - 120 * open}) rotate(${-14 * open})`}>
      <rect x={-140} y={-34} width={280} height={40} rx={8} fill={lid} />
      <rect x={-140} y={-34} width={280} height={8} rx={4} fill="#FFFFFF" opacity={0.3} />
      <rect x={-20} y={-34} width={40} height={40} fill={C.royalRed} />
      <circle cx={0} cy={-14} r={14} fill={C.mustard} />
    </g>
  </g>
);

export const Train: React.FC<{ s?: number; f: number; cars?: number; color?: string; roll?: number }> = ({ s = 1, f, cars = 4, color = C.royalRed, roll = 0 }) => (
  <g transform={`scale(${s})`}>
    {Array.from({ length: cars }, (_, i) => (
      <g key={i} transform={`translate(${-330 - i * 300},0)`}>
        <ContactShadow rx={150} y={2} />
        <rect x={-140} y={-170} width={280} height={130} rx={8} fill={[C.mustard, C.teal, C.brownCloth, C.navyCloth][i % 4]} />
        <rect x={-140} y={-170} width={280} height={14} rx={6} fill="#FFFFFF" opacity={0.14} />
        {[-80, 0, 80].map((rx, k) => <rect key={k} x={rx - 24} y={-150} width={48} height={70} rx={4} fill="#000" opacity={0.12} />)}
        {[-90, 90].map((wx, k) => (
          <g key={k} transform={`translate(${wx},-30)`}>
            <circle r={28} fill={C.ink} />
            <g transform={`rotate(${roll})`}><rect x={-3} y={-22} width={6} height={44} fill={C.steelDark} /></g>
          </g>
        ))}
        <rect x={140} y={-70} width={30} height={10} fill={C.ink} />
      </g>
    ))}
    <ContactShadow rx={190} y={2} />
    <rect x={-170} y={-210} width={300} height={170} rx={14} fill={color} />
    <rect x={-170} y={-210} width={300} height={18} rx={9} fill="#FFFFFF" opacity={0.16} />
    <rect x={-150} y={-290} width={130} height={90} rx={10} fill={shade(color, -0.12)} />
    <rect x={-128} y={-272} width={86} height={52} rx={6} fill={C.windowWarm} />
    <path d="M130,-200 L210,-110 L210,-40 L130,-40 Z" fill={shade(color, -0.15)} />
    <rect x={40} y={-260} width={36} height={56} fill={C.ink} />
    <circle cx={190} cy={-130} r={16} fill={C.windowGlow} />
    <rect x={-170} y={-110} width={380} height={20} fill={C.mustard} />
    {[-110, 0, 110].map((wx, k) => (
      <g key={k} transform={`translate(${wx},-34)`}>
        <circle r={36} fill={C.ink} />
        <circle r={14} fill={C.steel} />
        <g transform={`rotate(${roll})`}><rect x={-3} y={-30} width={6} height={60} fill={C.steelDark} /></g>
      </g>
    ))}
    {Array.from({ length: 6 }, (_, i) => {
      const t = ((f / 70 + i / 6) % 1 + 1) % 1;
      return <circle key={i} cx={58 - t * 260} cy={-270 - t * 160} r={20 + t * 50} fill={C.cloud} opacity={0.6 * (1 - t)} />;
    })}
  </g>
);

/** Phone shaped like a fruit (no brand marks): a rounded slab with an apple-shaped camera bump. */
export const FruitPhone: React.FC<{ s?: number; glow?: number }> = ({ s = 1, glow = 0 }) => (
  <g transform={`scale(${s})`}>
    <rect x={-70} y={-140} width={140} height={280} rx={26} fill={C.ink} />
    <rect x={-62} y={-128} width={124} height={256} rx={20} fill={shade(C.slateBlue, glow * 0.3)} />
    <rect x={-62} y={-128} width={124} height={256} rx={20} fill={C.glowWarm} opacity={0.15 * glow} />
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <rect key={i} x={-44 + (i % 3) * 32} y={-96 + Math.floor(i / 3) * 34} width={24} height={24} rx={7} fill={[C.chartUp, C.mustard, C.brick, C.teal, C.cola, C.plum][i]} />
    ))}
    <rect x={-20} y={-136} width={40} height={8} rx={4} fill={C.ink} />
    <path d="M-50,-110 L-20,-130" stroke="#FFFFFF" strokeWidth={6} opacity={0.15} strokeLinecap="round" />
  </g>
);

export const Apple: React.FC<{ s?: number; bite?: boolean }> = ({ s = 1, bite = false }) => (
  <g transform={`scale(${s})`}>
    <path d="M0,-70 C-50,-92 -90,-50 -80,0 C-72,50 -40,80 -14,74 C-4,70 4,70 14,74 C40,80 72,50 80,0 C90,-50 50,-92 0,-70 Z" fill={C.cola} />
    <path d="M-60,-40 C-70,-10 -60,30 -40,50" stroke="#FFFFFF" strokeWidth={8} opacity={0.2} fill="none" strokeLinecap="round" />
    {bite && <circle cx={84} cy={-6} r={26} fill={C.wallCream} />}
    <path d="M0,-70 Q4,-96 14,-108" stroke={C.woodDark} strokeWidth={8} strokeLinecap="round" fill="none" />
    <path d="M10,-92 Q40,-118 60,-96 Q36,-80 10,-92 Z" fill={C.pineLight} />
  </g>
);

export const Cheque: React.FC<{ w?: number; h?: number; amount: string; to?: string }> = ({ w = 520, h = 220, amount, to = "" }) => (
  <g>
    <rect x={-w / 2 + 8} y={-h / 2 + 10} width={w} height={h} rx={8} fill="#000" opacity={0.16} />
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={8} fill={C.moneyLight} />
    <rect x={-w / 2} y={-h / 2} width={w} height={h * 0.2} rx={8} fill={C.money} />
    {to && <FitText text={`pay to: ${to}`} x={-w / 2 + 30} y={-h * 0.08} w={w - 60} size={h * 0.13} weight={800} anchor="start" fill={C.inkSoft} />}
    <rect x={w * 0.03} y={h * 0.06} width={w * 0.44} height={h * 0.24} rx={6} fill={C.paper} />
    <rect x={w * 0.03} y={h * 0.06} width={w * 0.44} height={h * 0.24} rx={6} fill="none" stroke={C.moneyDark} strokeWidth={2} opacity={0.4} />
    <FitText text={amount} x={w * 0.25} y={h * 0.18} w={w * 0.44 - 26} size={h * 0.17} fill={C.moneyDark} />
    <path d={`M${-w / 2 + 30},${h * 0.34} Q${-w * 0.25},${h * 0.2} ${-w * 0.05},${h * 0.34}`} stroke={C.inkSoft} strokeWidth={3} fill="none" />
  </g>
);

export const CoffeeCup: React.FC<{ s?: number; f?: number }> = ({ s = 1, f = 0 }) => (
  <g transform={`scale(${s})`}>
    <ContactShadow rx={40} y={2} />
    <path d="M-32,-90 L32,-90 L24,0 L-24,0 Z" fill={C.shirtWhite} />
    <rect x={-36} y={-100} width={72} height={14} rx={6} fill={C.woodDark} />
    <rect x={-30} y={-62} width={60} height={26} fill={C.brick} />
    {[0, 1].map((i) => (
      <path key={i} d={`M${-8 + i * 14},-112 Q${-2 + i * 14 + 6 * noise1(f / 30 + i, 2)},-140 ${-8 + i * 14},-168`} stroke={C.cloud} strokeWidth={5} opacity={0.5} fill="none" strokeLinecap="round" />
    ))}
  </g>
);

export const BreakfastBag: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <ContactShadow rx={70} y={2} />
    <path d="M-60,0 L-54,-150 L54,-150 L60,0 Z" fill={C.paper} />
    <path d="M-54,-150 L-44,-170 L44,-170 L54,-150 Z" fill={C.paperShade} />
    <path d="M-60,0 L-54,-150 L-30,-150 L-36,0 Z" fill="#FFFFFF" opacity={0.25} />
    <circle cx={0} cy={-80} r={30} fill={C.mustard} />
    <path d="M-16,-80 Q0,-62 16,-80" stroke={C.brick} strokeWidth={6} fill="none" strokeLinecap="round" />
  </g>
);

export const Lectern: React.FC<{ s?: number; color?: string }> = ({ s = 1, color = C.wood }) => (
  <g transform={`scale(${s})`}>
    <ContactShadow rx={130} y={4} />
    <path d="M-80,0 L-60,-260 L60,-260 L80,0 Z" fill={color} />
    <path d="M-80,0 L-60,-260 L-30,-260 L-46,0 Z" fill="#FFFFFF" opacity={0.08} />
    <path d="M-100,-250 L100,-250 L90,-300 L-90,-300 Z" fill={shade(color, 0.15)} />
    <rect x={-30} y={-180} width={60} height={60} rx={30} fill={C.brass} opacity={0.8} />
    <path d="M30,-300 Q50,-360 30,-400" stroke={C.ink} strokeWidth={6} fill="none" />
    <ellipse cx={30} cy={-410} rx={14} ry={20} fill={C.steelDark} />
  </g>
);

export const Gavel: React.FC<{ s?: number; rot?: number }> = ({ s = 1, rot = 0 }) => (
  <g transform={`scale(${s}) rotate(${rot})`}>
    <rect x={-6} y={-10} width={12} height={110} rx={6} fill={C.woodLight} />
    <rect x={-40} y={-40} width={80} height={36} rx={10} fill={C.wood} />
    <rect x={-40} y={-40} width={80} height={8} rx={4} fill="#FFFFFF" opacity={0.15} />
  </g>
);

export const Bubble: React.FC<{ r: number; label?: string; pop?: number; f: number; seed?: number }> = ({ r, label, pop = 0, f, seed = 1 }) => {
  if (pop >= 1) return null;
  const wob = 1 + 0.03 * Math.sin(f / 12 + seed);
  if (pop > 0) {
    return (
      <g>
        {Array.from({ length: 10 }, (_, i) => {
          const a = (i / 10) * Math.PI * 2;
          const d = r * (0.8 + pop * 0.9);
          return <circle key={i} cx={Math.cos(a) * d} cy={Math.sin(a) * d} r={8 * (1 - pop)} fill={C.label} opacity={1 - pop} />;
        })}
      </g>
    );
  }
  return (
    <g transform={`scale(${wob},${2 - wob})`}>
      <circle r={r} fill={C.magicTeal} opacity={0.18} />
      <circle r={r} fill="none" stroke={C.label} strokeWidth={4} opacity={0.6} />
      <path d={`M${-r * 0.55},${-r * 0.35} Q${-r * 0.4},${-r * 0.65} ${-r * 0.05},${-r * 0.72}`} stroke="#FFFFFF" strokeWidth={r * 0.1} opacity={0.6} fill="none" strokeLinecap="round" />
      {label && <FitText text={label} x={0} y={0} w={r * 1.55} size={r * 0.38} />}
    </g>
  );
};

/** A hand-filled tax return: header band, ruled rows with ticked boxes, a total box and a
 *  signature. Every word fits inside the page. */
export const TaxForm: React.FC<{ w?: number; h?: number; owed?: string; rows?: string[] }> = ({ w = 300, h = 400, owed = "$7", rows = ["bicycle", "watch", "income"] }) => {
  const x0 = -w / 2;
  const y0 = -h / 2;
  const tick = (cx: number, cy: number, r: number) => (
    <path d={`M${cx - r * 0.55},${cy} L${cx - r * 0.12},${cy + r * 0.45} L${cx + r * 0.6},${cy - r * 0.5}`} stroke={C.chartUp} strokeWidth={r * 0.32} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  );
  return (
    <g>
      <rect x={x0 + 8} y={y0 + 10} width={w} height={h} rx={4} fill="#000" opacity={0.18} />
      <rect x={x0} y={y0} width={w} height={h} rx={4} fill={C.paper} />
      {/* folded corner */}
      <path d={`M${w / 2 - 34},${y0} L${w / 2},${y0 + 34} L${w / 2 - 34},${y0 + 34} Z`} fill={C.paperShade} />
      {/* header band */}
      <rect x={x0 + 14} y={y0 + 16} width={w - 62} height={52} rx={4} fill={C.slateBlue} opacity={0.9} />
      <FitText text="tax return" x={x0 + 14 + (w - 62) / 2} y={y0 + 42} w={w - 90} size={w * 0.1} fill={C.paper} />
      {/* name / year line */}
      <rect x={x0 + 18} y={y0 + 82} width={w * 0.38} height={6} rx={3} fill={C.paperShade} />
      <rect x={x0 + 26 + w * 0.38} y={y0 + 82} width={w * 0.22} height={6} rx={3} fill={C.paperShade} />
      <rect x={x0 + 18} y={y0 + 96} width={w * 0.6} height={5} rx={2.5} fill={C.paperShade} opacity={0.7} />
      {rows.map((t, i) => {
        const ry = y0 + 132 + i * 54;
        return (
          <g key={i}>
            <rect x={x0 + 14} y={ry - 22} width={w - 28} height={44} rx={3} fill={i % 2 ? C.paper : C.chalk} opacity={i % 2 ? 1 : 0.06} />
            <FitText text={t} x={x0 + 24} y={ry} w={w - 110} size={w * 0.085} weight={800} anchor="start" fill={C.inkSoft} />
            <rect x={w / 2 - 56} y={ry - 17} width={34} height={34} rx={4} fill="none" stroke={C.inkSoft} strokeWidth={2.5} opacity={0.6} />
            {i < rows.length - 1 && tick(w / 2 - 39, ry, 18)}
            <rect x={x0 + 18} y={ry + 22} width={w - 36} height={2} fill={C.paperShade} />
          </g>
        );
      })}
      {/* total */}
      <FitText text="owed" x={x0 + 24} y={h / 2 - 84} w={w * 0.4} size={w * 0.09} anchor="start" fill={C.inkSoft} />
      <rect x={w / 2 - 22 - w * 0.4} y={h / 2 - 112} width={w * 0.4} height={56} rx={6} fill="none" stroke={C.royalRed} strokeWidth={3} />
      <FitText text={owed} x={w / 2 - 22 - w * 0.2} y={h / 2 - 84} w={w * 0.4 - 20} size={w * 0.13} fill={C.royalRed} />
      {/* signature */}
      <path d={`M${x0 + 26},${h / 2 - 22} q14,-22 26,-4 t24,-6 q10,-16 20,2 t28,-4`} stroke={C.inkSoft} strokeWidth={3} fill="none" strokeLinecap="round" />
      <rect x={x0 + 20} y={h / 2 - 16} width={w * 0.5} height={2} fill={C.paperShade} />
    </g>
  );
};

export const ShoppingCart: React.FC<{ s?: number; roll?: number; children?: React.ReactNode }> = ({ s = 1, roll = 0, children }) => (
  <g transform={`scale(${s})`}>
    <ContactShadow rx={160} y={4} />
    <g>{children}</g>
    <path d="M-150,-260 L-120,-260 L-90,-80 L130,-80 L160,-220 L-110,-220" stroke={C.steelDark} strokeWidth={12} fill="none" strokeLinejoin="round" strokeLinecap="round" />
    {Array.from({ length: 6 }, (_, i) => (
      <line key={i} x1={-104 + i * 44} y1={-216} x2={-84 + i * 40} y2={-84} stroke={C.steel} strokeWidth={4} />
    ))}
    <line x1={-100} y1={-150} x2={146} y2={-150} stroke={C.steel} strokeWidth={4} />
    {[-70, 110].map((wx, i) => (
      <g key={i} transform={`translate(${wx},-24)`}>
        <circle r={22} fill={C.ink} />
        <g transform={`rotate(${roll})`}><rect x={-2} y={-16} width={4} height={32} fill={C.steel} /></g>
      </g>
    ))}
    <path d="M-90,-80 L-70,-46 L110,-46" stroke={C.steelDark} strokeWidth={10} fill="none" />
  </g>
);

export const Cigar: React.FC<{ s?: number; f: number; butt?: boolean }> = ({ s = 1, f, butt = false }) => {
  const len = butt ? 60 : 200;
  return (
    <g transform={`scale(${s})`}>
      <rect x={-len / 2} y={-12} width={len} height={24} rx={12} fill={C.wood} />
      <rect x={-len / 2} y={-12} width={len} height={7} rx={4} fill="#FFFFFF" opacity={0.15} />
      {!butt && <rect x={-len * 0.2} y={-13} width={36} height={26} fill={C.royalRed} />}
      <rect x={len / 2 - 8} y={-11} width={10} height={22} rx={4} fill={C.fire} />
      {Array.from({ length: 4 }, (_, i) => {
        const t = ((f / 90 + i / 4) % 1 + 1) % 1;
        return <circle key={i} cx={len / 2 + 10 + 20 * noise1(f / 40 + i, 4)} cy={-t * 120} r={8 + t * 18} fill={C.cloud} opacity={0.5 * (1 - t)} />;
      })}
    </g>
  );
};

export const Telephone: React.FC<{ s?: number; ring?: number }> = ({ s = 1, ring = 0 }) => (
  <g transform={`scale(${s}) rotate(${ring * 8 * Math.sin(ring * 60)})`}>
    <ContactShadow rx={70} y={2} />
    <path d="M-60,0 L-44,-60 L44,-60 L60,0 Z" fill={C.ink} />
    <circle cy={-36} r={20} fill={C.cream} />
    <path d="M-70,-70 Q-70,-96 -40,-96 L40,-96 Q70,-96 70,-70 L50,-64 L30,-80 L-30,-80 L-50,-64 Z" fill={C.inkSoft} />
  </g>
);

/** Rubber stamp: ink frame + word on a light card so it reads on any background. The word always
 *  fits inside the frame. */
export const Stamp: React.FC<{ text: string; s?: number; color?: string; rot?: number; w?: number }> = ({ text, s = 1, color = C.royalRed, rot = -12, w = 400 }) => (
  <g transform={`scale(${s}) rotate(${rot})`}>
    <rect x={-w / 2 + 6} y={-58 + 8} width={w} height={116} rx={14} fill="#000" opacity={0.22} />
    <rect x={-w / 2} y={-58} width={w} height={116} rx={14} fill={C.paper} opacity={0.94} />
    <rect x={-w / 2 + 8} y={-50} width={w - 16} height={100} rx={10} fill="none" stroke={color} strokeWidth={9} />
    <rect x={-w / 2 + 20} y={-38} width={w - 40} height={76} rx={6} fill="none" stroke={color} strokeWidth={2.5} opacity={0.7} />
    <FitText text={text} x={0} y={0} w={w - 70} size={64} fill={color} ls={3} />
  </g>
);

export const SubscribeButton: React.FC<{ s?: number; pressed?: number; bell?: number }> = ({ s = 1, pressed = 0, bell = 0 }) => (
  <g transform={`scale(${s})`}>
    <rect x={-210} y={-60 + 4} width={420} height={120} rx={60} fill="#000" opacity={0.2} />
    <rect x={-210} y={-60 + pressed * 4} width={420} height={120} rx={60} fill={pressed > 0.5 ? C.greyCloth : C.cola} />
    <FitText text={pressed > 0.5 ? "subscribed" : "subscribe"} x={0} y={pressed * 4} w={360} size={58} />
    <g transform={`translate(290,0) rotate(${18 * Math.sin(bell * 20) * (1 - clamp(bell))})`}>
      <path d="M-34,24 Q-34,-40 0,-44 Q34,-40 34,24 L44,34 L-44,34 Z" fill={C.mustard} />
      <circle cy={42} r={10} fill={C.mustard} />
      <path d="M-20,-20 Q-16,-34 -4,-36" stroke="#FFFFFF" strokeWidth={5} opacity={0.35} fill="none" strokeLinecap="round" />
    </g>
  </g>
);

/** Tear-off calendar page; the date always fits inside the white area. */
export const CalendarCard: React.FC<{ text: string; s?: number }> = ({ text, s = 1 }) => (
  <g transform={`scale(${s})`}>
    <rect x={-96} y={-70} width={192} height={150} rx={10} fill="#000" opacity={0.18} transform="translate(6,8)" />
    <rect x={-96} y={-70} width={192} height={150} rx={10} fill={C.paper} />
    <rect x={-96} y={-70} width={192} height={42} rx={10} fill={C.royalRed} />
    <rect x={-96} y={-40} width={192} height={12} fill={C.royalRed} />
    <rect x={-96} y={60} width={192} height={20} rx={10} fill={C.paperShade} opacity={0.6} />
    {[-50, 50].map((rx) => <rect key={rx} x={rx - 6} y={-84} width={12} height={30} rx={6} fill={C.steelDark} />)}
    <FitText text={text} x={0} y={20} w={160} size={60} fill={C.inkSoft} />
  </g>
);

/** A detailed newspaper front page that stays inside its w x h box: masthead between double
 *  rules, date strip, a bold two-line headline, a photo (little skyline + sun), three columns of
 *  copy and a small boxed story. Text never leaves the page. */
export const FrontPage: React.FC<{ w: number; h: number; title?: string; headline?: string }> = ({ w, h, title = "the post", headline }) => {
  const m = Math.max(6, w * 0.05);
  const x0 = -w / 2 + m;
  const iw = w - 2 * m;
  const y0 = -h / 2 + m;
  const mh = h * 0.16; // masthead height
  const bar = Math.max(2, h * 0.018);
  const colTop = y0 + mh + h * 0.2;
  const colW = (iw - 2 * m * 0.6) / 3;
  const lineGap = Math.max(5, h * 0.045);
  const photoW = colW * 2 + m * 0.6;
  const photoH = h * 0.3;
  return (
    <g>
      <rect x={-w / 2 + 4} y={-h / 2 + 5} width={w} height={h} fill="#000" opacity={0.14} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} fill={C.paper} />
      {/* masthead */}
      <rect x={x0} y={y0} width={iw} height={bar * 0.7} fill={C.inkSoft} />
      <FitText text={title} x={0} y={y0 + mh / 2 + bar * 0.2} w={iw * 0.8} size={mh * 0.78} fill={C.ink} />
      <rect x={x0} y={y0 + mh} width={iw} height={bar * 0.7} fill={C.inkSoft} />
      <rect x={x0} y={y0 + mh + bar * 1.2} width={iw} height={bar * 0.35} fill={C.inkSoft} />
      {/* date strip */}
      <rect x={x0} y={y0 + mh + bar * 2.4} width={iw * 0.22} height={bar * 0.8} rx={1} fill={C.paperShade} />
      <rect x={x0 + iw * 0.78} y={y0 + mh + bar * 2.4} width={iw * 0.22} height={bar * 0.8} rx={1} fill={C.paperShade} />
      {/* headline */}
      {headline ? (
        <FitText text={headline} x={0} y={y0 + mh + h * 0.11} w={iw} size={h * 0.075} fill={C.ink} />
      ) : (
        <>
          <rect x={x0} y={y0 + mh + h * 0.065} width={iw} height={h * 0.04} rx={2} fill={C.inkSoft} opacity={0.85} />
          <rect x={x0 + iw * 0.12} y={y0 + mh + h * 0.125} width={iw * 0.76} height={h * 0.04} rx={2} fill={C.inkSoft} opacity={0.85} />
        </>
      )}
      {/* photo */}
      <g transform={`translate(${x0},${colTop})`}>
        <rect width={photoW} height={photoH} fill={C.skyDayBottom} />
        <circle cx={photoW * 0.78} cy={photoH * 0.3} r={photoH * 0.13} fill={C.cream} />
        {[0.05, 0.2, 0.32, 0.5, 0.63, 0.8].map((px, i) => {
          const bh = photoH * (0.3 + ((i * 37) % 5) * 0.08);
          return <rect key={i} x={px * photoW} y={photoH - bh} width={photoW * 0.13} height={bh} fill={i % 2 ? C.slateBlue : C.steelDark} />;
        })}
        <rect y={photoH * 0.88} width={photoW} height={photoH * 0.12} fill={C.inkSoft} opacity={0.5} />
        <rect y={photoH + 3} width={photoW * 0.7} height={Math.max(2, bar * 0.6)} fill={C.paperShade} />
      </g>
      {/* copy lines: under the photo for cols 1-2, full height for col 3 */}
      {[0, 1, 2].map((c) => {
        const cx = x0 + c * (colW + m * 0.6);
        const start = c < 2 ? colTop + photoH + lineGap * 1.6 : colTop;
        const lines: number[] = [];
        for (let y = start; y < h / 2 - m - 2; y += lineGap) lines.push(y);
        return lines.map((y, i) => (
          <rect key={`${c}-${i}`} x={cx} y={y} width={colW * (i % 4 === 3 ? 0.6 : 1)} height={Math.max(1.5, lineGap * 0.38)} rx={1} fill={C.paperShade} />
        ));
      })}
      {/* boxed story in col 3 */}
      <rect x={x0 + 2 * (colW + m * 0.6) - 1} y={colTop + photoH * 0.55} width={colW + 2} height={photoH * 0.7} fill="none" stroke={C.inkSoft} strokeWidth={Math.max(1, bar * 0.5)} opacity={0.6} />
      <rect x={x0 + 2 * (colW + m * 0.6) + 2} y={colTop + photoH * 0.55 + 3} width={colW - 4} height={photoH * 0.7 - 6} fill={C.paper} />
      <rect x={x0 + 2 * (colW + m * 0.6) + 5} y={colTop + photoH * 0.62} width={colW - 10} height={lineGap * 0.6} fill={C.inkSoft} opacity={0.7} />
    </g>
  );
};
