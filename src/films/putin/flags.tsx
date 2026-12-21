// Small flat flags for map pins, desk stands and flagpoles. Drawn in a w x h box with its top-left
// at (0, 0). Simplified emblems only; colours from the palette.
import React from "react";
import { P } from "./palette";

export type FlagId = "ru" | "su" | "gdr" | "de" | "ua" | "fi" | "se" | "cn" | "ge" | "us" | "in" | "gh";

const Star: React.FC<{ x: number; y: number; r: number; fill: string; rot?: number }> = ({ x, y, r, fill, rot = 0 }) => {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5 - Math.PI / 2 + rot;
    const rr = i % 2 ? r * 0.42 : r;
    pts.push(`${x + Math.cos(a) * rr},${y + Math.sin(a) * rr}`);
  }
  return <polygon points={pts.join(" ")} fill={fill} />;
};

const tri = (w: number, h: number, a: string, b: string, c: string) => (
  <>
    <rect width={w} height={h / 3 + 0.5} fill={a} />
    <rect y={h / 3} width={w} height={h / 3 + 0.5} fill={b} />
    <rect y={(2 * h) / 3} width={w} height={h / 3} fill={c} />
  </>
);

const nordic = (w: number, h: number, bg: string, cross: string) => (
  <>
    <rect width={w} height={h} fill={bg} />
    <rect x={w * 0.28} width={h * 0.22} height={h} fill={cross} />
    <rect y={h * 0.39} width={w} height={h * 0.22} fill={cross} />
  </>
);

/** The cloth of a flag (no pole). `wave` 0..1 bends it a little (map pins use 0.4). */
export const FlagCloth: React.FC<{ id: FlagId; w?: number; h?: number; wave?: number; phase?: number }> = ({ id, w = 48, h = 32, wave = 0, phase = 0 }) => {
  const clip = `flag-${id}-${Math.round(w)}-${Math.round(h)}`;
  const a = wave * h * 0.08;
  const s1 = Math.sin(phase) * a, s2 = Math.sin(phase + 1.8) * a;
  const shape = `M0,0 C${w * 0.33},${s1} ${w * 0.66},${-s2} ${w},${s2 * 0.6} L${w},${h + s2 * 0.6} C${w * 0.66},${h - s2} ${w * 0.33},${h + s1} 0,${h} Z`;
  let body: React.ReactNode = null;
  switch (id) {
    case "ru":
      body = tri(w, h, P.flagWhite, P.flagBlue, P.flagRed);
      break;
    case "us":
      body = (
        <>
          {Array.from({ length: 7 }, (_, i) => <rect key={i} y={(i * 2 * h) / 13} width={w} height={h / 13 + 0.4} fill={P.flagRed} />)}
          {Array.from({ length: 6 }, (_, i) => <rect key={`w${i}`} y={((i * 2 + 1) * h) / 13} width={w} height={h / 13 + 0.4} fill={P.flagWhite} />)}
          <rect width={w * 0.42} height={(h * 7) / 13} fill="#2B3A6E" />
          {Array.from({ length: 12 }, (_, i) => <circle key={`s${i}`} cx={w * 0.05 + (i % 4) * w * 0.1} cy={h * 0.07 + Math.floor(i / 4) * h * 0.16} r={Math.max(0.6, h * 0.025)} fill={P.flagWhite} />)}
        </>
      );
      break;
    case "in":
      body = (
        <>
          {tri(w, h, "#F2993A", P.flagWhite, "#2E8B47")}
          <circle cx={w / 2} cy={h / 2} r={h * 0.13} fill="none" stroke="#1F3C88" strokeWidth={Math.max(0.6, h * 0.035)} />
        </>
      );
      break;
    case "gh":
      body = (
        <>
          {tri(w, h, "#CE2B37", "#F2C230", "#2E7D4F")}
          <Star x={w / 2} y={h / 2} r={h * 0.15} fill={P.flagBlack} />
        </>
      );
      break;
    case "de":
      body = tri(w, h, P.flagBlack, P.flagRed, P.flagGold);
      break;
    case "gdr":
      body = (
        <>
          {tri(w, h, P.flagBlack, P.flagRed, P.flagGold)}
          <circle cx={w / 2} cy={h / 2} r={h * 0.22} fill="none" stroke={P.flagGold} strokeWidth={h * 0.07} />
          <circle cx={w / 2} cy={h / 2} r={h * 0.1} fill={P.flagGold} />
        </>
      );
      break;
    case "su":
      body = (
        <>
          <rect width={w} height={h} fill={P.flagRed} />
          <Star x={w * 0.2} y={h * 0.16} r={h * 0.08} fill={P.flagGold} />
          <path d={`M${w * 0.13},${h * 0.42} A${h * 0.14},${h * 0.14} 0 1 0 ${w * 0.27},${h * 0.28}`} stroke={P.flagGold} strokeWidth={h * 0.05} fill="none" strokeLinecap="round" />
          <path d={`M${w * 0.12},${h * 0.3} L${w * 0.26},${h * 0.44}`} stroke={P.flagGold} strokeWidth={h * 0.05} strokeLinecap="round" />
        </>
      );
      break;
    case "ua":
      body = (
        <>
          <rect width={w} height={h / 2 + 0.5} fill={P.flagUkrBlue} />
          <rect y={h / 2} width={w} height={h / 2} fill={P.flagUkrYellow} />
        </>
      );
      break;
    case "fi":
      body = nordic(w, h, P.flagWhite, P.flagFinBlue);
      break;
    case "se":
      body = nordic(w, h, P.flagSweBlue, P.flagSweYellow);
      break;
    case "cn":
      body = (
        <>
          <rect width={w} height={h} fill={P.flagChinaRed} />
          <Star x={w * 0.17} y={h * 0.27} r={h * 0.15} fill={P.flagYellow} />
          {[[0.33, 0.1], [0.4, 0.2], [0.4, 0.35], [0.33, 0.45]].map(([sx, sy], i) => (
            <Star key={i} x={w * sx} y={h * sy} r={h * 0.05} fill={P.flagYellow} rot={0.4 * i} />
          ))}
        </>
      );
      break;
    case "ge":
      body = (
        <>
          <rect width={w} height={h} fill={P.flagWhite} />
          <rect x={w / 2 - h * 0.09} width={h * 0.18} height={h} fill={P.flagRed} />
          <rect y={h * 0.41} width={w} height={h * 0.18} fill={P.flagRed} />
        </>
      );
      break;
  }
  return (
    <g>
      <defs>
        <clipPath id={clip}>
          <path d={shape} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clip})`}>
        {body}
        <rect width={w} height={h} fill="url(#flagSheen)" opacity={0.25 * wave} />
      </g>
    </g>
  );
};

/** Defs used by flags (a soft sheen); mount once per svg that draws waving flags. */
export const FlagDefs: React.FC = () => (
  <linearGradient id="flagSheen" x1="0" x2="1" y1="0" y2="0">
    <stop offset="0" stopColor="#000" stopOpacity="0" />
    <stop offset="0.35" stopColor="#fff" stopOpacity="0.6" />
    <stop offset="0.6" stopColor="#000" stopOpacity="0.4" />
    <stop offset="1" stopColor="#fff" stopOpacity="0.3" />
  </linearGradient>
);

/** A flag on a pole, the pole foot at (x, y). */
export const PoleFlag: React.FC<{ id: FlagId; x: number; y: number; pole?: number; w?: number; h?: number; f?: number; wave?: number }> = ({ id, x, y, pole = 90, w = 70, h = 46, f = 0, wave = 0.6 }) => (
  <g transform={`translate(${x},${y})`}>
    <rect x={-2.5} y={-pole} width={5} height={pole} rx={2} fill={P.brass} />
    <circle cx={0} cy={-pole - 3} r={5} fill={P.brass} />
    <g transform={`translate(2.5,${-pole})`}>
      <FlagCloth id={id} w={w} h={h} wave={wave} phase={f / 14} />
    </g>
  </g>
);
