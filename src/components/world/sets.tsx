import React from "react";
import { random, useCurrentFrame } from "remotion";
import { lift, mixLab, shade } from "../../style/color";
import { MATERIALS } from "../../style/materials";
import { CAMERA, LIGHTS, MOODS } from "../../style/tokens";
import { Facet, PlaneGradient, TonalLine, polyPath, ShadedPath, circlePath } from "../primitives/Shaded";
import { Layer } from "./CameraRig";
import { Glow } from "./Glow";
import { LightShaft } from "./LightShaft";
import { Snowfall, Stars } from "./Particles";
import { HangingLamp, Pegboard, Shelf, Window, Workbench } from "./props";

/**
 * Sets in world space (1920×1080 plus bleed). Parallax planes use CAMERA.parallax depths.
 * Environments are faceted (one flat value per plane); big planes get a gentle gradient.
 */

const BLEED = { x0: -700, x1: 2620, y0: -500, y1: 1500 };
const rectAll = `M ${BLEED.x0} ${BLEED.y0} H ${BLEED.x1} V ${BLEED.y1} H ${BLEED.x0} Z`;
const [D_FAR, D_MID, D_ACT, D_NEAR] = CAMERA.parallax;

// ───────────────────────── Workshop (lamplit interior) ─────────────────────────

export const WORKSHOP = { floorY: 790, bench: { x: 700, y: 640, w: 700, h: 330 }, window: { x: 1360, y: 150, w: 300, h: 290 } };

export const Workshop: React.FC<{ actors?: React.ReactNode; onBench?: React.ReactNode; front?: React.ReactNode }> = ({
  actors,
  onBench,
  front,
}) => {
  const frame = useCurrentFrame();
  const mood = MOODS.lamplit;
  const m = MATERIALS.workshop;
  const wall = mixLab(m.wallUpper, mood.surface, 0.55);
  const wains = mixLab(m.wainscot, mood.shadow, 0.3);
  const floor = mixLab(m.floor, mood.surface, 0.25);
  const { floorY, bench, window: win } = WORKSHOP;
  const wainTop = 520;
  return (
    <>
      <Layer depth={0.8}>
        <PlaneGradient d={`M ${BLEED.x0} ${BLEED.y0} H ${BLEED.x1} V ${wainTop} H ${BLEED.x0} Z`} top={shade(wall, 0.8)} bottom={wall} />
        {Array.from({ length: 30 }).map((_, i) => {
          const x = BLEED.x0 + 40 + i * 118;
          return <TonalLine key={i} d={`M ${x} ${BLEED.y0} L ${x} ${wainTop}`} on={wall} scale={0.88} width={3} />;
        })}
        <Facet d={`M ${BLEED.x0} ${wainTop} H ${BLEED.x1} V ${floorY} H ${BLEED.x0} Z`} fill={wains} tone="base" />
        {Array.from({ length: 22 }).map((_, i) => {
          const x = BLEED.x0 + 60 + i * 160;
          return <TonalLine key={i} d={`M ${x} ${wainTop + 26} L ${x} ${floorY}`} on={wains} scale={0.8} width={3} />;
        })}
        <Facet d={`M ${BLEED.x0} ${wainTop - 8} H ${BLEED.x1} V ${wainTop + 14} H ${BLEED.x0} Z`} fill={m.rail} tone="lit" />
        <Facet d={`M ${BLEED.x0} ${wainTop + 14} H ${BLEED.x1} V ${wainTop + 26} H ${BLEED.x0} Z`} fill={m.rail} tone="band" />
        <Facet d={`M ${BLEED.x0} ${floorY - 16} H ${BLEED.x1} V ${floorY} H ${BLEED.x0} Z`} fill={m.rail} tone="core" />
        <PlaneGradient d={`M ${BLEED.x0} ${floorY} H ${BLEED.x1} V ${BLEED.y1} H ${BLEED.x0} Z`} top={shade(floor, 0.82)} bottom={floor} />
        {Array.from({ length: 16 }).map((_, i) => {
          const xb = -1400 + i * 340;
          return <TonalLine key={i} d={`M ${960 + (xb - 960) * 0.28} ${floorY} L ${xb} ${BLEED.y1}`} on={floor} scale={0.85} width={3} />;
        })}
        <Window x={win.x} y={win.y} w={win.w} h={win.h} skyTop={m.duskSkyTop} skyBottom={m.duskSky} frame={m.rail} />
        <Shelf x={1740} y={330} w={380} />
        <Pegboard x={620} y={110} w={400} h={300} spin={frame * 0.15} />
        <LightShaft
          from={[[win.x + 10, win.y + 20], [win.x + win.w - 10, win.y + 20]]}
          to={[[win.x - 260, floorY + 150], [win.x + 40, floorY + 190]]}
          color={LIGHTS.warmPool.core}
          strength={LIGHTS.shaftOpacity.min}
          seed="ws"
        />
        <HangingLamp x={1080} y={200} color={m.rail} flicker={0.94 + 0.06 * Math.sin(frame / 7) * Math.sin(frame / 13)} />
      </Layer>
      <Layer depth={D_ACT}>
        <Workbench x={bench.x} y={bench.y} w={bench.w} h={bench.h} />
        {onBench}
        {actors}
      </Layer>
      {front && <Layer depth={D_NEAR}>{front}</Layer>}
    </>
  );
};

// ───────────────────────── Snowfield exterior (day / night) ─────────────────────────

export const SNOW = { groundY: 780 };

type SnowPalette = {
  skyTop: string;
  skyBottom: string;
  far: string;
  farSnow: string;
  pine: string;
  pineSnow: string;
  ground: string;
  groundFar: string;
  rock: string;
  rockTop: string;
  flake: string;
};

const palette = (variant: "day" | "night"): SnowPalette => {
  if (variant === "day") {
    const s = MATERIALS.snow;
    return {
      skyTop: MOODS.greyExterior.bgTop,
      skyBottom: mixLab(s.mountainFar, s.sky, 0.3),
      far: s.mountainFar,
      farSnow: lift(s.mountainFar, 12),
      pine: s.pineDark,
      pineSnow: s.pineSnow,
      ground: s.lit,
      groundFar: s.shade,
      rock: s.rockLit,
      rockTop: s.pineSnow,
      flake: MOODS.greyExterior.highlight,
    };
  }
  const n = MATERIALS.snowNight;
  return {
    skyTop: MOODS.night.bg,
    skyBottom: n.sky,
    far: n.mountain,
    farSnow: mixLab(n.mountain, n.rockTop, 0.6),
    pine: n.pineDark,
    pineSnow: n.pineSnow,
    ground: n.lit,
    groundFar: n.shade,
    rock: n.rock,
    rockTop: n.rockTop,
    flake: n.star,
  };
};

const Pine: React.FC<{ x: number; base: number; h: number; p: SnowPalette }> = ({ x, base, h, p }) => {
  const tiers = 4;
  const trunkH = h * 0.1;
  const nodes: React.ReactNode[] = [
    <Facet key="tr" d={polyPath([[x - h * 0.03, base], [x + h * 0.03, base], [x + h * 0.03, base - trunkH * 1.5], [x - h * 0.03, base - trunkH * 1.5]])} fill={MATERIALS.snow.post} tone="band" />,
  ];
  for (let i = 0; i < tiers; i++) {
    const k = i / tiers;
    const bw = h * (0.34 - 0.07 * i);
    const ty = base - trunkH - h * (0.22 + 0.2 * i) - h * 0.12;
    const by = base - trunkH - h * 0.2 * i;
    const apex: [number, number] = [x, ty];
    nodes.push(
      <Facet key={`l${i}`} d={polyPath([apex, [x - bw, by], [x, by]])} fill={p.pine} tone="lit" />,
      <Facet key={`r${i}`} d={polyPath([apex, [x, by], [x + bw, by]])} fill={p.pine} tone="band" />,
    );
    // snow cap with a jagged lower edge
    const cy = ty + (by - ty) * 0.55;
    const cw = bw * 0.55;
    nodes.push(
      <Facet key={`sl${i}`} d={polyPath([apex, [x - cw, cy], [x - cw * 0.55, cy - h * 0.025], [x - cw * 0.25, cy + h * 0.015], [x, cy - h * 0.01]])} fill={p.pineSnow} tone="lit" />,
      <Facet key={`sr${i}`} d={polyPath([apex, [x, cy - h * 0.01], [x + cw * 0.3, cy + h * 0.02], [x + cw * 0.6, cy - h * 0.02], [x + cw, cy]])} fill={p.pineSnow} tone="band" />,
    );
    void k;
  }
  return <g>{nodes}</g>;
};

const Rock: React.FC<{ x: number; base: number; s: number; p: SnowPalette; seed: string }> = ({ x, base, s, p, seed }) => {
  const j = (k: string) => (random(seed + k) - 0.5) * 0.2 * s;
  const L: [number, number] = [x - s * 0.62 + j("a"), base];
  const R: [number, number] = [x + s * 0.6 + j("b"), base];
  const TL: [number, number] = [x - s * 0.45 + j("c"), base - s * 0.62];
  const TR: [number, number] = [x + s * 0.38 + j("d"), base - s * 0.68];
  const M: [number, number] = [x + s * 0.05 + j("e"), base - s * 0.5];
  const B: [number, number] = [x + s * 0.1, base];
  return (
    <g>
      <Facet d={polyPath([L, TL, M, B])} fill={p.rock} tone="base" />
      <Facet d={polyPath([B, M, TR, R])} fill={p.rock} tone="band" />
      <Facet d={polyPath([TL, [TL[0] + s * 0.25, base - s * 0.82], TR, M])} fill={p.rockTop} tone="lit" />
    </g>
  );
};

export const Snowfield: React.FC<{
  variant: "day" | "night";
  actors?: React.ReactNode;
  moon?: { x: number; y: number; r: number };
  foregroundPines?: boolean;
  snow?: boolean;
}> = ({ variant, actors, moon, foregroundPines, snow = true }) => {
  const p = palette(variant);
  const { groundY } = SNOW;
  const fade = (c: string, k: number) => mixLab(c, p.skyBottom, k);
  const peaks = [
    [-600, 330, 120],
    [-150, 250, 140],
    [380, 300, 100],
    [820, 210, 160],
    [1350, 280, 120],
    [1800, 230, 150],
    [2300, 300, 120],
  ];
  return (
    <>
      <Layer depth={D_FAR}>
        <PlaneGradient d={rectAll} top={p.skyTop} bottom={p.skyBottom} />
        {variant === "night" && <Stars color={MATERIALS.snowNight.star} />}
        {moon && (
          <g>
            <Glow cx={moon.x} cy={moon.y} r={moon.r * 5} color={LIGHTS.coldWindow.core} strength={0.35} />
            <ShadedPath d={circlePath(moon.x, moon.y, moon.r)} fill={MATERIALS.snowNight.moon} depth={0.6} />
            <path d={circlePath(moon.x + moon.r * 0.3, moon.y - moon.r * 0.2, moon.r * 0.18)} fill={shade(MATERIALS.snowNight.moon, 0.93)} />
            <path d={circlePath(moon.x - moon.r * 0.35, moon.y + moon.r * 0.3, moon.r * 0.12)} fill={shade(MATERIALS.snowNight.moon, 0.93)} />
          </g>
        )}
        {peaks.map(([px, py, wv], i) => {
          const w = 380 + wv;
          const top: [number, number] = [px, py + 120];
          const base = 720;
          const far = fade(p.far, 0.35);
          return (
            <g key={i}>
              <Facet d={polyPath([top, [px - w, base], [px - w * 0.1, base]])} fill={far} tone="lit" />
              <Facet d={polyPath([top, [px - w * 0.1, base], [px + w, base]])} fill={far} tone="band" />
              <Facet d={polyPath([top, [px - w * 0.3, py + 120 + w * 0.36], [px - w * 0.12, py + 120 + w * 0.3], [px, py + 120 + w * 0.38]])} fill={fade(p.farSnow, 0.25)} tone="lit" />
              <Facet d={polyPath([top, [px, py + 120 + w * 0.38], [px + w * 0.2, py + 120 + w * 0.32], [px + w * 0.32, py + 120 + w * 0.37]])} fill={fade(p.farSnow, 0.25)} tone="band" />
            </g>
          );
        })}
      </Layer>
      <Layer depth={D_MID}>
        <Facet d={`M ${BLEED.x0} 700 L -200 640 L 300 690 L 760 620 L 1200 680 L 1700 630 L 2200 690 L ${BLEED.x1} 650 V ${BLEED.y1} H ${BLEED.x0} Z`} fill={fade(p.groundFar, 0.15)} tone="base" />
        {[-420, -250, 120, 260, 1460, 1620, 1780, 2150, 2330].map((x, i) => (
          <Pine key={i} x={x} base={700 + (i % 3) * 8} h={260 + (i % 4) * 50} p={{ ...p, pine: fade(p.pine, 0.18), pineSnow: fade(p.pineSnow, 0.15) }} />
        ))}
      </Layer>
      <Layer depth={D_ACT}>
        <PlaneGradient d={`M ${BLEED.x0} ${groundY - 60} Q 400 ${groundY - 90} 960 ${groundY - 50} T ${BLEED.x1} ${groundY - 70} V ${BLEED.y1} H ${BLEED.x0} Z`} top={p.groundFar} bottom={p.ground} />
        <Rock x={-80} base={groundY + 30} s={160} p={p} seed="r1" />
        <Rock x={1700} base={groundY + 60} s={210} p={p} seed="r2" />
        <Rock x={1250} base={groundY - 20} s={90} p={p} seed="r3" />
        {[[200, 830], [1480, 900], [880, 1010]].map(([x, y], i) => (
          <TonalLine key={i} d={`M ${x - 18} ${y} L ${x - 6} ${y - 34} M ${x} ${y} L ${x + 2} ${y - 44} M ${x + 14} ${y} L ${x + 24} ${y - 30}`} on={p.ground} scale={0.62} width={3} />
        ))}
        {actors}
      </Layer>
      {snow && (
        <Layer depth={1.2}>
          <Snowfall color={p.flake} seed={`sf-${variant}`} />
        </Layer>
      )}
      {foregroundPines && (
        <Layer depth={D_NEAR}>
          <Pine x={-260} base={1320} h={1100} p={p} />
          <Pine x={2200} base={1340} h={1000} p={p} />
        </Layer>
      )}
    </>
  );
};

export { Pine };
