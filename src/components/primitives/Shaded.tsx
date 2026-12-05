import React, { useMemo } from "react";
import { lift, shade, withAlpha } from "../../style/color";
import { RAMP } from "../../style/tokens";
import { gradientAxis, useKeyLight, useSvgId, type LightDir } from "./light";

/**
 * The building blocks every drawn thing goes through, so nothing on screen is a flat unshaded fill.
 *
 *  - ShadedPath: soft same-hue gradient (characters, soft props): lit edge → base → soft shadow.
 *  - Facet:      one flat value per plane (environments, hard props), chosen by tone.
 *  - ContactShadow: soft ellipse that grounds figures and props.
 *  - TonalLine:  interior detail line in a darker/lighter tone of the fill under it (never black).
 */

type SoftProps = {
  d: string;
  fill: string;
  /** degrees the element is rotated by its parent; keeps the shadow on the far side of the light */
  rotation?: number;
  /** override the scene key light */
  light?: LightDir;
  /** 0 = flat-ish, 1 = default soft form shading, 1.5 = rounder */
  depth?: number;
  opacity?: number;
  transform?: string;
};

export const ShadedPath: React.FC<SoftProps> = ({ d, fill, rotation = 0, light, depth = 1, opacity, transform }) => {
  const sceneLight = useKeyLight();
  const id = useSvgId("sh");
  const axis = gradientAxis(light ?? sceneLight, rotation);
  const stops = useMemo(() => {
    const k = (v: number) => 1 - (1 - v) * depth;
    return [
      { o: 0, c: lift(fill, 4 * depth) },
      { o: 0.42, c: fill },
      { o: 0.8, c: shade(fill, k(RAMP.softShadow), RAMP.hueShift, RAMP.chromaScale) },
      { o: 1, c: shade(fill, k(RAMP.softShadow - 0.05), RAMP.hueShift, RAMP.chromaScale) },
    ];
  }, [fill, depth]);
  return (
    <g transform={transform} opacity={opacity}>
      <defs>
        <linearGradient id={id} {...axis}>
          {stops.map((s) => (
            <stop key={s.o} offset={s.o} stopColor={s.c} />
          ))}
        </linearGradient>
      </defs>
      <path d={d} fill={`url(#${id})`} />
    </g>
  );
};

export type FacetTone = "lit" | "base" | "band" | "core";

export const facetColor = (fill: string, tone: FacetTone) =>
  tone === "lit"
    ? lift(fill, 5, 0.95)
    : tone === "band"
      ? shade(fill, RAMP.band, RAMP.hueShift, RAMP.chromaScale)
      : tone === "core"
        ? shade(fill, RAMP.core, RAMP.hueShift, RAMP.chromaScale)
        : fill;

export const Facet: React.FC<{ d: string; fill: string; tone?: FacetTone; opacity?: number }> = ({
  d,
  fill,
  tone = "base",
  opacity,
}) => {
  const c = useMemo(() => facetColor(fill, tone), [fill, tone]);
  return <path d={d} fill={c} opacity={opacity} />;
};

/** Vertical soft gradient for big planes (walls, floors, sky) that should not be perfectly flat. */
export const PlaneGradient: React.FC<{
  d: string;
  top: string;
  bottom: string;
  horizontal?: boolean;
}> = ({ d, top, bottom, horizontal }) => {
  const id = useSvgId("pg");
  return (
    <g>
      <defs>
        <linearGradient id={id} x1={0} y1={0} x2={horizontal ? 1 : 0} y2={horizontal ? 0 : 1}>
          <stop offset={0} stopColor={top} />
          <stop offset={1} stopColor={bottom} />
        </linearGradient>
      </defs>
      <path d={d} fill={`url(#${id})`} />
    </g>
  );
};

export const ContactShadow: React.FC<{
  cx: number;
  cy: number;
  rx: number;
  ry?: number;
  floor: string;
  strength?: number;
  /** horizontal offset of the far end, for the elongated shadows of low light */
  skew?: number;
}> = ({ cx, cy, rx, ry, floor, strength = 0.75, skew = 0 }) => {
  const id = useSvgId("cs");
  const c = useMemo(() => shade(floor, RAMP.contact, RAMP.hueShift, RAMP.chromaScale), [floor]);
  return (
    <g transform={`translate(${cx} ${cy}) skewX(${skew})`}>
      <defs>
        <radialGradient id={id}>
          <stop offset={0} stopColor={withAlpha(c, strength)} />
          <stop offset={0.65} stopColor={withAlpha(c, strength * 0.6)} />
          <stop offset={1} stopColor={withAlpha(c, 0)} />
        </radialGradient>
      </defs>
      <ellipse cx={0} cy={0} rx={rx} ry={ry ?? rx * 0.18} fill={`url(#${id})`} />
    </g>
  );
};

export const TonalLine: React.FC<{
  d: string;
  on: string;
  width?: number;
  lighter?: boolean;
  scale?: number;
  opacity?: number;
}> = ({ d, on, width = RAMP.interiorLineWidth.max, lighter, scale = RAMP.interiorLine, opacity }) => {
  const c = useMemo(() => (lighter ? lift(on, 10, 0.9) : shade(on, scale, RAMP.hueShift, RAMP.chromaScale)), [on, lighter, scale]);
  return <path d={d} fill="none" stroke={c} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" opacity={opacity} />;
};

/** Small helpers for path strings. */
export const circlePath = (cx: number, cy: number, r: number) =>
  `M ${cx - r} ${cy} a ${r} ${r} 0 1 0 ${2 * r} 0 a ${r} ${r} 0 1 0 ${-2 * r} 0 Z`;
export const ellipsePath = (cx: number, cy: number, rx: number, ry: number) =>
  `M ${cx - rx} ${cy} a ${rx} ${ry} 0 1 0 ${2 * rx} 0 a ${rx} ${ry} 0 1 0 ${-2 * rx} 0 Z`;
export const roundRectPath = (x: number, y: number, w: number, h: number, r: number) => {
  const rr = Math.min(r, w / 2, h / 2);
  return `M ${x + rr} ${y} H ${x + w - rr} Q ${x + w} ${y} ${x + w} ${y + rr} V ${y + h - rr} Q ${x + w} ${y + h} ${x + w - rr} ${y + h} H ${x + rr} Q ${x} ${y + h} ${x} ${y + h - rr} V ${y + rr} Q ${x} ${y} ${x + rr} ${y} Z`;
};
export const polyPath = (pts: ReadonlyArray<readonly [number, number]>) =>
  "M " + pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" L ") + " Z";
