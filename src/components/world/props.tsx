import React from "react";
import { lift, shade } from "../../style/color";
import { BRASS } from "../../style/cast";
import { LIGHTS } from "../../style/tokens";
import { MATERIALS } from "../../style/materials";
import { ContactShadow, Facet, PlaneGradient, ShadedPath, TonalLine, circlePath, ellipsePath, polyPath, roundRectPath } from "../primitives/Shaded";
import { Glow } from "./Glow";

/** Props. Soft props use ShadedPath; hard props are faceted (lit top, base face, band side). */

/** Brass lantern-bird: the story prop. Origin at its feet; ~100 units tall. glow 0…1 lights its glass belly. */
export const LanternBird: React.FC<{ x: number; y: number; scale: number; glow?: number; scaleY?: number; flap?: number }> = ({
  x,
  y,
  scale,
  glow = 0,
  scaleY = 1,
  flap = 0,
}) => (
  <g transform={`translate(${x} ${y}) scale(${scale} ${scale * scaleY})`}>
    <TonalLine d="M -10 -14 L -12 0 M 8 -14 L 10 0" on={BRASS.dark} scale={0.85} width={4} />
    <ShadedPath d="M -46 -52 L -88 -70 L -80 -50 L -92 -38 L -48 -38 Z" fill={BRASS.dark} depth={0.8} />
    <ShadedPath d={ellipsePath(0, -44, 46, 34)} fill={BRASS.body} />
    <ShadedPath d={circlePath(30, -82, 22)} fill={BRASS.body} />
    <ShadedPath d="M 50 -86 L 70 -80 L 50 -74 Z" fill={BRASS.dark} depth={0.6} />
    <ShadedPath d={circlePath(36, -86, 4.5)} fill={shade(BRASS.dark, 0.45)} depth={0.3} />
    <path d={circlePath(34.5, -87.5, 1.4)} fill={LIGHTS.coldWindow.core} />
    {/* wing (flaps on twos when asked) */}
    <g transform={`rotate(${-flap * 50} -6 -54)`}>
      <ShadedPath d="M -6 -54 Q -40 -76 -54 -40 Q -30 -44 -6 -36 Z" fill={lift(BRASS.body, 4)} depth={0.8} />
      <TonalLine d="M -14 -50 Q -30 -56 -42 -46" on={BRASS.body} width={2.2} />
    </g>
    {/* glass belly */}
    <ShadedPath d={circlePath(6, -36, 15)} fill={shade(BRASS.dark, 0.9)} depth={0.5} />
    <ShadedPath d={circlePath(6, -36, 11)} fill={glow > 0.05 ? BRASS.glass : shade(BRASS.glass, 0.6)} depth={0.6} light={{ x: 0, y: -1 }} />
    {[-30, -12, 22, 36].map((a, i) => (
      <path key={i} d={circlePath(Math.cos((a * Math.PI) / 180) * 38, -44 + Math.sin((a * Math.PI) / 180) * 26, 1.8)} fill={shade(BRASS.body, 0.7)} />
    ))}
    {glow > 0.02 && <Glow cx={6} cy={-36} r={70 + 50 * glow} color={LIGHTS.warmWindow.core} strength={0.7 * glow} />}
  </g>
);

/** Faceted workbench: lit top plane, base front, band legs. */
export const Workbench: React.FC<{ x: number; y: number; w: number; h: number }> = ({ x, y, w, h }) => {
  const m = MATERIALS.workshop;
  const top = 26;
  return (
    <g>
      <ContactShadow cx={x + w / 2} cy={y + h} rx={w * 0.6} ry={26} floor={m.floor} strength={0.6} />
      <Facet d={polyPath([[x + 30, y + top + 10], [x + 70, y + top + 10], [x + 64, y + h], [x + 38, y + h]])} fill={m.benchFront} tone="core" />
      <Facet d={polyPath([[x + w - 70, y + top + 10], [x + w - 30, y + top + 10], [x + w - 38, y + h], [x + w - 64, y + h]])} fill={m.benchFront} tone="core" />
      <Facet d={polyPath([[x + 40, y + h - 70], [x + w - 40, y + h - 70], [x + w - 40, y + h - 52], [x + 40, y + h - 52]])} fill={m.benchFront} tone="band" />
      <Facet d={polyPath([[x - 12, y + top], [x + w + 12, y + top], [x + w + 6, y + top + 46], [x - 6, y + top + 46]])} fill={m.benchFront} tone="base" />
      <TonalLine d={`M ${x + w * 0.5} ${y + top + 6} L ${x + w * 0.5} ${y + top + 40}`} on={m.benchFront} />
      <Facet d={polyPath([[x + 6, y - 6], [x + w - 6, y - 6], [x + w + 12, y + top], [x - 12, y + top]])} fill={m.benchTop} tone="lit" />
      <TonalLine d={`M ${x + 40} ${y + 6} L ${x + w - 60} ${y + 6}`} on={lift(m.benchTop, 5)} width={2} />
    </g>
  );
};

/** Stack of books; `scaleY` dips for a landing (anchored at the bottom). */
export const BookStack: React.FC<{ x: number; y: number; scale?: number; scaleY?: number }> = ({ x, y, scale = 1, scaleY = 1 }) => {
  const books = [
    { w: 150, h: 26, c: MATERIALS.workshop.jarGreen, dx: -6 },
    { w: 136, h: 22, c: "paper" as const, dx: 6 },
    { w: 142, h: 28, c: MATERIALS.workshop.pegboard, dx: -2 },
  ];
  let yy = 0;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale} ${scale * scaleY})`}>
      {books.map((b, i) => {
        yy -= b.h;
        const fill = b.c === "paper" ? shade(MATERIALS.workshop.jarAmber, 0.8) : b.c;
        return (
          <g key={i}>
            <ShadedPath d={roundRectPath(-b.w / 2 + b.dx, yy, b.w, b.h, 4)} fill={fill} depth={0.7} />
            <ShadedPath d={roundRectPath(-b.w / 2 + b.dx + 8, yy + 4, b.w - 12, b.h - 8, 2)} fill={MATERIALS.workshop.paper} depth={0.4} />
            <ShadedPath d={roundRectPath(-b.w / 2 + b.dx, yy, 12, b.h, 4)} fill={fill} depth={0.5} />
          </g>
        );
      })}
    </g>
  );
};

const gearPath = (cx: number, cy: number, r: number, teeth: number) => {
  let d = "";
  for (let i = 0; i < teeth * 2; i++) {
    const a0 = (i / (teeth * 2)) * Math.PI * 2;
    const a1 = ((i + 1) / (teeth * 2)) * Math.PI * 2;
    const rr = i % 2 === 0 ? r : r * 0.82;
    d += `${i === 0 ? "M" : "L"} ${cx + Math.cos(a0) * rr} ${cy + Math.sin(a0) * rr} L ${cx + Math.cos(a1) * rr} ${cy + Math.sin(a1) * rr} `;
  }
  return d + "Z";
};

/** Pegboard with gears and tools (original set dressing). */
export const Pegboard: React.FC<{ x: number; y: number; w: number; h: number; spin?: number }> = ({ x, y, w, h, spin = 0 }) => {
  const m = MATERIALS.workshop;
  return (
    <g>
      <Facet d={polyPath([[x, y], [x + w, y], [x + w, y + h], [x, y + h]])} fill={m.pegboard} tone="base" />
      <Facet d={polyPath([[x, y + h - 10], [x + w, y + h - 10], [x + w, y + h], [x, y + h]])} fill={m.pegboard} tone="band" />
      {Array.from({ length: 6 }).map((_, i) =>
        Array.from({ length: 4 }).map((__, j) => (
          <path key={`${i}-${j}`} d={circlePath(x + 30 + i * ((w - 60) / 5), y + 30 + j * ((h - 60) / 3), 3)} fill={shade(m.pegboard, 0.7)} />
        )),
      )}
      <g transform={`rotate(${spin} ${x + w * 0.3} ${y + h * 0.42})`}>
        <ShadedPath d={gearPath(x + w * 0.3, y + h * 0.42, 62, 10)} fill={BRASS.body} />
        <ShadedPath d={circlePath(x + w * 0.3, y + h * 0.42, 16)} fill={BRASS.dark} />
      </g>
      <g transform={`rotate(${-spin * 1.6} ${x + w * 0.62} ${y + h * 0.66})`}>
        <ShadedPath d={gearPath(x + w * 0.62, y + h * 0.66, 40, 8)} fill={shade(BRASS.body, 0.85)} />
        <ShadedPath d={circlePath(x + w * 0.62, y + h * 0.66, 10)} fill={BRASS.dark} />
      </g>
      <ShadedPath d={roundRectPath(x + w * 0.78, y + 34, 16, h * 0.55, 8)} fill={MATERIALS.snow.rockLit} depth={0.6} />
      <ShadedPath d={circlePath(x + w * 0.78 + 8, y + 40, 18)} fill={MATERIALS.snow.rockLit} depth={0.6} />
    </g>
  );
};

/** Wall window with a dusk sky; returns its frame. */
export const Window: React.FC<{ x: number; y: number; w: number; h: number; skyTop: string; skyBottom: string; frame: string }> = ({
  x,
  y,
  w,
  h,
  skyTop,
  skyBottom,
  frame,
}) => (
  <g>
    <PlaneGradient d={polyPath([[x, y], [x + w, y], [x + w, y + h], [x, y + h]])} top={skyTop} bottom={skyBottom} />
    <Facet d={polyPath([[x + w * 0.1, y + h * 0.78], [x + w * 0.3, y + h * 0.62], [x + w * 0.45, y + h * 0.7], [x + w * 0.7, y + h * 0.55], [x + w * 0.9, y + h * 0.68], [x + w, y + h], [x, y + h]])} fill={shade(skyBottom, 0.82)} tone="base" />
    <Facet d={`M ${x - 14} ${y - 14} H ${x + w + 14} V ${y + h + 14} H ${x - 14} Z M ${x} ${y} V ${y + h} H ${x + w} V ${y} Z`} fill={frame} tone="base" />
    <Facet d={polyPath([[x + w / 2 - 7, y], [x + w / 2 + 7, y], [x + w / 2 + 7, y + h], [x + w / 2 - 7, y + h]])} fill={frame} tone="band" />
    <Facet d={polyPath([[x, y + h / 2 - 7], [x + w, y + h / 2 - 7], [x + w, y + h / 2 + 7], [x, y + h / 2 + 7]])} fill={frame} tone="lit" />
    <Facet d={polyPath([[x - 34, y + h + 14], [x + w + 34, y + h + 14], [x + w + 26, y + h + 36], [x - 26, y + h + 36]])} fill={frame} tone="lit" />
  </g>
);

/** Hanging lamp: cord, faceted shade, glowing bulb. */
export const HangingLamp: React.FC<{ x: number; y: number; color: string; flicker?: number }> = ({ x, y, color, flicker = 1 }) => (
  <g>
    <TonalLine d={`M ${x} -300 L ${x} ${y - 40}`} on={color} scale={0.4} width={4} />
    <Glow cx={x} cy={y + 18} r={260} color={LIGHTS.warmWindow.core} strength={0.42 * flicker} />
    <ShadedPath d={circlePath(x, y + 14, 16)} fill={LIGHTS.fire[3]} depth={0.3} />
    <Facet d={polyPath([[x - 14, y - 44], [x, y - 44], [x, y + 6], [x - 62, y + 6]])} fill={color} tone="lit" />
    <Facet d={polyPath([[x, y - 44], [x + 14, y - 44], [x + 62, y + 6], [x, y + 6]])} fill={color} tone="band" />
  </g>
);

/** Shelf with glass jars (small saturated accents only). */
export const Shelf: React.FC<{ x: number; y: number; w: number }> = ({ x, y, w }) => {
  const m = MATERIALS.workshop;
  const jars = [
    { dx: 30, h: 70, c: m.jarGreen },
    { dx: 100, h: 52, c: m.jarAmber },
    { dx: 160, h: 84, c: shade(m.jarGreen, 0.85) },
    { dx: 250, h: 46, c: m.paper },
    { dx: 310, h: 62, c: m.jarAmber },
  ];
  return (
    <g>
      {jars.map((j, i) => (
        <g key={i}>
          <ShadedPath d={roundRectPath(x + j.dx, y - j.h, 46, j.h, 12)} fill={j.c} />
          <ShadedPath d={roundRectPath(x + j.dx + 6, y - j.h - 10, 34, 14, 4)} fill={m.rail} depth={0.5} />
          <TonalLine d={`M ${x + j.dx + 12} ${y - j.h + 14} L ${x + j.dx + 12} ${y - 14}`} on={j.c} lighter width={3} />
        </g>
      ))}
      <Facet d={polyPath([[x - 10, y], [x + w + 10, y], [x + w + 10, y + 18], [x - 10, y + 18]])} fill={m.rail} tone="base" />
      <Facet d={polyPath([[x - 10, y - 6], [x + w + 10, y - 6], [x + w + 10, y], [x - 10, y]])} fill={m.rail} tone="lit" />
    </g>
  );
};
