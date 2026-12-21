// Vector Earth for the Putin film (BIBLE set "globe"): orthographic projection of Natural Earth
// countries (world-atlas), flat land tones with a lit/terminator shading pass, atmosphere rim,
// starfield, a cloud shell at altitude (so fly-ins stream through it), pins with mini flags,
// flight arcs, map arrows and glowing geo lines.
//
// Borders: world-atlas draws Crimea inside Russia. The film shows internationally recognised
// borders, so the Crimea polygon is moved back into Ukraine here; the annexation beat draws its
// own hatch over it.
import React from "react";
import { geoOrthographic, geoPath, geoContains, geoDistance, geoInterpolate, geoCentroid, geoAzimuthalEqualArea, geoGraticule10 } from "d3-geo";
import { feature, mesh } from "topojson-client";
import type { Topology, GeometryCollection, MultiPolygon, Polygon } from "topojson-specification";
import type { Feature, FeatureCollection, Geometry } from "geojson";
import w110 from "world-atlas/countries-110m.json";
import w50 from "world-atlas/countries-50m.json";
import { P } from "./palette";
import { FONT } from "../../style/tokens";
import { E, clamp, noise1, rand, spr, tween } from "../../lib/anim";
import { SPR } from "../../style/tokens";
import { FlagCloth, FlagDefs, FlagId } from "./flags";

export type LL = [number, number]; // lon, lat

// ------------------------------------------------------------------ data
type World = { countries: Feature<Geometry, { name: string }>[]; borders: Geometry; byId: Record<string, Feature<Geometry, { name: string }>> };

const fixCrimea = (topo: Topology): GeometryCollection => {
  const col = topo.objects.countries as GeometryCollection<{ name: string }>;
  const geoms = col.geometries.map((g) => ({ ...g })) as (MultiPolygon<{ name: string }> | Polygon<{ name: string }>)[];
  const ru = geoms.find((g) => String(g.id) === "643") as MultiPolygon<{ name: string }> | undefined;
  const uaI = geoms.findIndex((g) => String(g.id) === "804");
  if (ru && ru.type === "MultiPolygon" && uaI >= 0) {
    const idx = ru.arcs.findIndex((poly) => {
      const ft = feature(topo, { type: "Polygon", arcs: poly } as unknown as Polygon) as unknown as Feature;
      return geoContains(ft, [34.1, 45.0]);
    });
    if (idx >= 0) {
      const crimea = ru.arcs[idx];
      ru.arcs = ru.arcs.filter((_, i) => i !== idx);
      const ua = geoms[uaI];
      const uaArcs = ua.type === "Polygon" ? [ua.arcs] : ua.arcs;
      geoms[uaI] = { type: "MultiPolygon", id: ua.id, properties: ua.properties, arcs: [...uaArcs, crimea] } as MultiPolygon<{ name: string }>;
    }
  }
  return { type: "GeometryCollection", geometries: geoms } as GeometryCollection;
};

const load = (t: unknown): World => {
  const topo = t as Topology;
  const col = fixCrimea(topo);
  const fc = feature(topo, col) as unknown as FeatureCollection<Geometry, { name: string }>;
  const borders = mesh(topo, col as never, (a, b) => a !== b) as unknown as Geometry;
  const byId: World["byId"] = {};
  fc.features.forEach((f) => {
    byId[String(f.id)] = f;
    (f.properties as { c?: LL }).c = geoCentroid(f) as LL;
  });
  return { countries: fc.features, borders, byId };
};

let W110: World | null = null;
let W50: World | null = null;
const world = (fine: boolean) => {
  if (fine) return (W50 ??= load(w50));
  return (W110 ??= load(w110));
};

// ------------------------------------------------------------------ places (verified coordinates)
export const PLACE: Record<string, LL> = {
  leningrad: [30.31, 59.94],
  moscow: [37.62, 55.76],
  dresden: [13.74, 51.05],
  barents: [37.58, 69.67], // where the Kursk sank, 69°40'N 37°35'E
  munich: [11.58, 48.14],
  tskhinvali: [43.97, 42.23],
  sukhumi: [41.02, 43.0],
  sochi: [39.73, 43.6],
  kyiv: [30.52, 50.45],
  helsinki: [24.94, 60.17],
  stockholm: [18.07, 59.33],
  beijing: [116.4, 39.9],
  crimea: [34.1, 45.0],
  donetsk: [37.8, 48.0],
  kharkiv: [36.23, 49.99],
  minsk: [27.56, 53.9],
};

// night lights: major cities (approximate, unlabelled)
const LIGHTS: [number, number, number][] = [
  [37.62, 55.76, 1.6], [30.31, 59.94, 1.2], [82.92, 55.03, 0.8], [60.6, 56.84, 0.8], [49.1, 55.79, 0.7], [44.0, 56.3, 0.7],
  [73.37, 54.98, 0.6], [61.4, 55.16, 0.6], [50.15, 53.2, 0.6], [39.72, 47.23, 0.6], [56.25, 58.0, 0.5], [92.87, 56.01, 0.6],
  [104.3, 52.29, 0.5], [131.9, 43.12, 0.5], [135.07, 48.48, 0.4], [39.2, 51.67, 0.5], [44.5, 48.7, 0.6], [55.97, 54.74, 0.5],
  [65.53, 57.15, 0.4], [86.08, 55.35, 0.4], [113.5, 52.03, 0.3], [129.73, 62.03, 0.3], [33.08, 68.97, 0.3], [40.52, 64.54, 0.3],
  [30.52, 50.45, 1.0], [36.23, 49.99, 0.6], [35.04, 48.46, 0.5], [30.73, 46.48, 0.5], [24.03, 49.84, 0.5], [27.56, 53.9, 0.7],
  [21.01, 52.23, 0.8], [13.4, 52.52, 1.0], [2.35, 48.86, 1.2], [-0.13, 51.51, 1.2], [12.5, 41.9, 0.8], [16.37, 48.21, 0.7],
  [19.04, 47.5, 0.6], [14.42, 50.09, 0.6], [11.58, 48.14, 0.6], [8.68, 50.11, 0.6], [4.9, 52.37, 0.6], [4.35, 50.85, 0.6],
  [-3.7, 40.42, 0.9], [9.19, 45.46, 0.7], [23.73, 37.98, 0.6], [28.98, 41.01, 1.1], [32.85, 39.93, 0.6], [26.1, 44.43, 0.6],
  [24.94, 60.17, 0.5], [18.07, 59.33, 0.6], [10.75, 59.91, 0.4], [12.57, 55.68, 0.5], [24.11, 56.95, 0.4], [25.28, 54.69, 0.4],
  [44.79, 41.72, 0.5], [49.87, 40.41, 0.6], [44.51, 40.18, 0.4], [69.24, 41.3, 0.6], [76.95, 43.24, 0.5], [71.45, 51.17, 0.4],
  [51.39, 35.69, 0.9], [44.37, 33.31, 0.6], [31.24, 30.04, 1.0], [36.29, 33.51, 0.5], [35.2, 31.77, 0.5], [46.68, 24.71, 0.5],
  [116.4, 39.9, 1.2], [121.47, 31.23, 1.2], [126.98, 37.57, 1.0], [139.69, 35.69, 1.3], [113.26, 23.13, 1.0], [104.07, 30.57, 0.8],
  [77.21, 28.61, 1.1], [72.88, 19.08, 1.0], [67.0, 24.86, 0.8], [87.62, 43.83, 0.4],
];

// cloud shell (lon, lat, size deg, seed)
const CLOUDS: [number, number, number][] = Array.from({ length: 70 }, (_, i) => [
  -180 + rand(i, 3) * 360,
  -60 + rand(i, 5) * 140,
  2.5 + rand(i, 7) * 6,
]);

// ------------------------------------------------------------------ projection maths
const RAD = Math.PI / 180;
/** Orthographic projection by hand (fast) for points and lines. Returns x, y, z (z>0 = facing us). */
const projector = (lon0: number, lat0: number, R: number, cx: number, cy: number) => {
  const sl0 = Math.sin(lat0 * RAD), cl0 = Math.cos(lat0 * RAD);
  return (p: LL, alt = 0) => {
    const l = (p[0] - lon0) * RAD, ph = p[1] * RAD;
    const cp = Math.cos(ph), sp = Math.sin(ph);
    const x = cp * Math.sin(l);
    const y = cl0 * sp - sl0 * cp * Math.cos(l);
    const z = sl0 * sp + cl0 * cp * Math.cos(l);
    const r = R * (1 + alt);
    return { x: cx + x * r, y: cy - y * r, z, vis: z > 0 || alt > 0 && Math.hypot(x, y) * (1 + alt) > 1 };
  };
};
export type Proj = ReturnType<typeof projector>;

// ------------------------------------------------------------------ overlays
export type GPin = { at: LL; t: number; label?: string; label2?: string; t2?: number; flag?: FlagId; side?: 1 | -1; dy?: number; color?: string; out?: number; size?: number };
export type GArc = { from: LL; to: LL; t0: number; t1: number; color?: string; width?: number; lift?: number; out?: number; dot?: boolean };
export type GLine = { pts: LL[]; t0: number; t1: number; color?: string; width?: number; glow?: number; dash?: string; out?: number };
export type GArrow = { pts: LL[]; t0: number; t1: number; color?: string; width?: number; out?: number };

const interp = (pts: LL[], n: number): LL[] => {
  // resample a polyline into n points along its length (lon/lat linear; fine at map scale)
  const seg: number[] = [0];
  for (let i = 1; i < pts.length; i++) seg.push(seg[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const L = seg[seg.length - 1] || 1;
  const out: LL[] = [];
  for (let k = 0; k < n; k++) {
    const d = (k / (n - 1)) * L;
    let i = 1;
    while (i < seg.length - 1 && seg[i] < d) i++;
    const t = (d - seg[i - 1]) / (seg[i] - seg[i - 1] || 1);
    out.push([pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * t, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t]);
  }
  return out;
};

const pathOf = (pr: Proj, pts: LL[], alt: (t: number) => number = () => 0) => {
  let d = "";
  let pen = false;
  pts.forEach((p, i) => {
    const q = pr(p, alt(i / (pts.length - 1)));
    if (!q.vis) {
      pen = false;
      return;
    }
    d += `${pen ? "L" : "M"}${q.x.toFixed(1)},${q.y.toFixed(1)}`;
    pen = true;
  });
  return d;
};

const Label: React.FC<{ x: number; y: number; text: string; size: number; anchor: "start" | "end" | "middle"; opacity: number; color?: string }> = ({ x, y, text, size, anchor, opacity, color = P.calloutLight }) => (
  <text x={x} y={y} fontFamily={FONT} fontWeight={700} fontSize={size} fill={color} textAnchor={anchor} opacity={opacity} style={{ letterSpacing: -0.3 }} filter="url(#glbTextShadow)">
    {text}
  </text>
);

// ------------------------------------------------------------------ the globe
export const Globe: React.FC<{
  f: number;
  lon: number;
  lat: number;
  /** globe radius in screen px (~430 full Earth, 2500+ a region) */
  R: number;
  cx?: number;
  cy?: number;
  night?: boolean;
  /** country id -> fill */
  hl?: Record<string, string>;
  /** Russia's gold edge (0..1) */
  edge?: number;
  pins?: GPin[];
  arcs?: GArc[];
  lines?: GLine[];
  arrows?: GArrow[];
  lights?: number;
  clouds?: number;
  /** extra svg drawn above the land, gets the projector */
  extra?: (pr: Proj, R: number) => React.ReactNode;
  id?: string;
}> = ({ f, lon, lat, R, cx = 960, cy = 540, night = false, hl = {}, edge = 1, pins = [], arcs = [], lines = [], arrows = [], lights, clouds = 1, extra, id = "glb" }) => {
  const fine = R > 1500;
  const Wd = world(fine);
  const proj = geoOrthographic().rotate([-lon, -lat]).scale(R).translate([cx, cy]).clipAngle(90).precision(fine ? 0.6 : 0.4);
  const gp = geoPath(proj);
  const pr = projector(lon, lat, R, cx, cy);
  const centre: LL = [lon, lat];
  // cull countries far round the back (cheap bounding test on a sample point)
  const near = (ft: Feature) => {
    const c = (ft.properties as { c?: LL } | null)?.c;
    return !c || geoDistance(c, centre) < 2.2;
  };
  const ocean = night ? P.oceanDeep : P.ocean;
  const land = night ? "#24365A" : P.land;
  const ru = hl["643"] ?? P.russia;
  const lightAmt = lights ?? (night ? 1 : 0);
  const zoomed = clamp((R - 600) / 1600); // 0 full globe .. 1 region
  const starFade = 1 - clamp((R - 520) / 500);

  return (
    <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
      <defs>
        <radialGradient id={`${id}-space`} cx="0.5" cy="0.5" r="0.75">
          <stop offset="0" stopColor={P.ocean} />
          <stop offset="1" stopColor="#070A1C" />
        </radialGradient>
        <radialGradient id={`${id}-sea`} cx="0.38" cy="0.32" r="0.8">
          <stop offset="0" stopColor={night ? "#1A2A55" : "#22336A"} />
          <stop offset="0.7" stopColor={ocean} />
          <stop offset="1" stopColor="#0A1030" />
        </radialGradient>
        <radialGradient id={`${id}-shade`} cx="0.36" cy="0.3" r="0.78">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity={night ? 0.06 : 0.16} />
          <stop offset="0.45" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="0.8" stopColor="#000010" stopOpacity={night ? 0.3 : 0.22} />
          <stop offset="1" stopColor="#000010" stopOpacity={night ? 0.6 : 0.5} />
        </radialGradient>
        <radialGradient id={`${id}-atmo`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0.86" stopColor={P.atmosphere} stopOpacity="0" />
          <stop offset="0.905" stopColor={P.atmosphere} stopOpacity={night ? 0.45 : 0.7} />
          <stop offset="0.94" stopColor={P.atmosphere} stopOpacity={night ? 0.12 : 0.22} />
          <stop offset="1" stopColor={P.atmosphere} stopOpacity="0" />
        </radialGradient>
        <filter id={`${id}-glow`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
        <filter id={`${id}-cloud`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation={4 + zoomed * 10} />
        </filter>
        <filter id="glbTextShadow" x="-20%" y="-40%" width="140%" height="180%">
          <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#05070F" floodOpacity="0.7" />
        </filter>
        <clipPath id={`${id}-disk`}>
          <circle cx={cx} cy={cy} r={R} />
        </clipPath>
        <FlagDefs />
      </defs>
      {/* far: space and stars */}
      <rect width={1920} height={1080} fill={`url(#${id}-space)`} />
      {starFade > 0 &&
        Array.from({ length: 160 }, (_, i) => {
          const sx = ((rand(i, 1) * 2200 - lon * 1.2) % 2200 + 2200) % 2200 - 140;
          const sy = rand(i, 2) * 1080 + lat * 0.8;
          const tw = 0.5 + 0.5 * Math.sin(f / (18 + rand(i, 4) * 30) + i);
          return <circle key={i} cx={sx} cy={sy} r={0.8 + rand(i, 3) * 1.6} fill={P.star} opacity={starFade * (0.25 + 0.6 * tw * rand(i, 6))} />;
        })}
      {/* atmosphere rim */}
      <circle cx={cx} cy={cy} r={R * 1.12} fill={`url(#${id}-atmo)`} />
      {/* bg: ocean and land */}
      <circle cx={cx} cy={cy} r={R} fill={`url(#${id}-sea)`} />
      <g clipPath={`url(#${id}-disk)`}>
        {Wd.countries.map((c) => {
          if (!near(c)) return null;
          const idc = String(c.id);
          const fill = idc === "643" ? ru : hl[idc] ?? land;
          const d = gp(c);
          return d ? <path key={idc + c.properties.name} d={d} fill={fill} /> : null;
        })}
        <path d={gp(Wd.borders) ?? ""} fill="none" stroke={night ? "#16223E" : P.border} strokeWidth={0.8 + zoomed * 1.4} strokeLinejoin="round" />
        {edge > 0 && Wd.byId["643"] && (
          <>
            <path d={gp(Wd.byId["643"]) ?? ""} fill="none" stroke={P.russiaEdge} strokeWidth={3 + zoomed * 3} opacity={0.55 * edge} filter={`url(#${id}-glow)`} />
            <path d={gp(Wd.byId["643"]) ?? ""} fill="none" stroke={P.russiaEdge} strokeWidth={1.2 + zoomed} opacity={0.9 * edge} />
          </>
        )}
        {/* night lights */}
        {lightAmt > 0 &&
          LIGHTS.map(([lo, la, s], i) => {
            const q = pr([lo, la]);
            if (q.z < 0.05) return null;
            const rr = (2 + s * 3.2) * (R / 430) ** 0.6;
            const fl = 0.85 + 0.15 * Math.sin(f / 9 + i * 1.7);
            return (
              <g key={i} opacity={lightAmt * clamp(q.z * 3) * fl}>
                <circle cx={q.x} cy={q.y} r={rr * 2.6} fill="#F6C66A" opacity={0.18} />
                <circle cx={q.x} cy={q.y} r={rr} fill="#FFE2A0" opacity={0.85} />
              </g>
            );
          })}
        {/* lit / terminator shading */}
        <circle cx={cx} cy={cy} r={R} fill={`url(#${id}-shade)`} />
      </g>
      {/* mg: map graphics */}
      {extra?.(pr, R)}
      {lines.map((ln, i) => {
        const prog = clamp(tween(f, ln.t0, ln.t1, 0, 1, E.inOutSine));
        if (prog <= 0) return null;
        const o = ln.out !== undefined ? 1 - clamp((f - ln.out) / 20) : 1;
        const n = Math.max(8, Math.round(prog * 90));
        const pts = interp(ln.pts, 90).slice(0, n);
        const d = pathOf(pr, pts);
        const wdt = (ln.width ?? 3) * (R / 430) ** 0.5;
        return (
          <g key={`l${i}`} opacity={o}>
            {(ln.glow ?? 1) > 0 && <path d={d} stroke={ln.color ?? P.russiaEdge} strokeWidth={wdt * 3.5} fill="none" opacity={0.45 * (ln.glow ?? 1)} filter={`url(#${id}-glow)`} strokeLinecap="round" />}
            <path d={d} stroke={ln.color ?? P.russiaEdge} strokeWidth={wdt} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={ln.dash} />
          </g>
        );
      })}
      {arrows.map((a, i) => {
        const prog = clamp(tween(f, a.t0, a.t1, 0, 1, E.outCubic));
        if (prog <= 0.02) return null;
        const o = a.out !== undefined ? 1 - clamp((f - a.out) / 20) : 1;
        const pts = interp(a.pts, 60).slice(0, Math.max(3, Math.round(prog * 60)));
        const sp = pts.map((p) => pr(p));
        if (sp.length < 3 || !sp[sp.length - 1].vis) return null;
        const wdt = (a.width ?? 26) * (R / 1400);
        // tapered body: offset both sides
        const L: string[] = [], Rr: string[] = [];
        for (let k = 0; k < sp.length - 1; k++) {
          const p = sp[k], q = sp[k + 1];
          const nx = -(q.y - p.y), ny = q.x - p.x;
          const nl = Math.hypot(nx, ny) || 1;
          const ww = wdt * (0.45 + 0.55 * (k / sp.length));
          L.push(`${p.x + (nx / nl) * ww},${p.y + (ny / nl) * ww}`);
          Rr.unshift(`${p.x - (nx / nl) * ww},${p.y - (ny / nl) * ww}`);
        }
        const tip = sp[sp.length - 1], pre = sp[sp.length - 2];
        const ang = Math.atan2(tip.y - pre.y, tip.x - pre.x);
        const hl2 = wdt * 2.4, hw = wdt * 1.9;
        const base = { x: tip.x - Math.cos(ang) * hl2 * 0.2, y: tip.y - Math.sin(ang) * hl2 * 0.2 };
        const headTip = { x: base.x + Math.cos(ang) * hl2, y: base.y + Math.sin(ang) * hl2 };
        const h1 = { x: base.x - Math.sin(ang) * hw, y: base.y + Math.cos(ang) * hw };
        const h2 = { x: base.x + Math.sin(ang) * hw, y: base.y - Math.cos(ang) * hw };
        const col = a.color ?? P.flagRed;
        return (
          <g key={`a${i}`} opacity={o}>
            <polygon points={[...L, ...Rr].join(" ")} fill="#000" opacity={0.25} transform="translate(4,6)" />
            <polygon points={[...L, ...Rr].join(" ")} fill={col} opacity={0.92} />
            <polygon points={`${headTip.x},${headTip.y} ${h1.x},${h1.y} ${h2.x},${h2.y}`} fill={col} />
          </g>
        );
      })}
      {arcs.map((a, i) => {
        const prog = clamp(tween(f, a.t0, a.t1, 0, 1, E.inOutCubic));
        if (prog <= 0) return null;
        const o = a.out !== undefined ? 1 - clamp((f - a.out) / 20) : 1;
        const gi = geoInterpolate(a.from, a.to);
        const n = 80;
        const all: LL[] = Array.from({ length: n }, (_, k) => gi(k / (n - 1)) as LL);
        const m = Math.max(2, Math.round(prog * n));
        const lift = a.lift ?? Math.min(0.12, geoDistance(a.from, a.to) * 0.35);
        const alt = (t: number) => lift * Math.sin(Math.PI * t * (m / n));
        const pts = all.slice(0, m);
        const d = pathOf(pr, pts, (t) => alt(t));
        const head = pr(pts[pts.length - 1], alt(1));
        const wdt = a.width ?? 4;
        return (
          <g key={`c${i}`} opacity={o}>
            <path d={d} stroke={a.color ?? P.russiaEdge} strokeWidth={wdt * 3} fill="none" opacity={0.35} filter={`url(#${id}-glow)`} />
            <path d={d} stroke={a.color ?? P.russiaEdge} strokeWidth={wdt} fill="none" strokeLinecap="round" strokeDasharray="2 12" />
            {(a.dot ?? true) && prog < 1 && head.vis && <circle cx={head.x} cy={head.y} r={wdt * 2} fill={P.white} />}
          </g>
        );
      })}
      {/* pins */}
      {pins.map((p, i) => {
        const q = pr(p.at);
        if (q.z < 0.08 || f < p.t - 2) return null;
        const pop = spr(f, p.t, SPR.bouncy);
        const o = (p.out !== undefined ? 1 - clamp((f - p.out) / 18) : 1) * clamp(q.z * 4);
        const sz = (p.size ?? 1) * 22;
        const side = p.side ?? 1;
        const lx = q.x + side * (sz * 1.6 + (p.flag ? 70 : 10));
        const ly = q.y - sz * 1.9 + (p.dy ?? 0);
        const col = p.color ?? P.flagRed;
        const l2 = p.label2 && p.t2 !== undefined ? clamp((f - p.t2) / 18) : 0;
        return (
          <g key={`p${i}`} opacity={o}>
            <ellipse cx={q.x} cy={q.y} rx={sz * 0.7 * pop} ry={sz * 0.25 * pop} fill={P.contact} opacity={0.45} />
            <circle cx={q.x} cy={q.y} r={sz * (0.6 + 1.6 * clamp((f - p.t) / 40))} fill="none" stroke={col} strokeWidth={3} opacity={0.7 * (1 - clamp((f - p.t) / 40))} />
            <g transform={`translate(${q.x},${q.y}) scale(${pop})`}>
              <path d={`M0,0 C${-sz * 0.2},${-sz * 0.7} ${-sz * 0.95},${-sz * 1.15} ${-sz * 0.95},${-sz * 1.9} A${sz * 0.95},${sz * 0.95} 0 1 1 ${sz * 0.95},${-sz * 1.9} C${sz * 0.95},${-sz * 1.15} ${sz * 0.2},${-sz * 0.7} 0,0 Z`} fill={col} />
              <circle cx={0} cy={-sz * 1.9} r={sz * 0.4} fill={P.white} />
              {p.flag && (
                <g transform={`translate(${side * sz * 1.25},${-sz * 2.4})`}>
                  <rect x={-1.5} y={0} width={3} height={sz * 2.2} fill={P.star} />
                  <g transform={`translate(${side > 0 ? 1.5 : -49.5},0)`}>
                    <FlagCloth id={p.flag} w={48} h={32} wave={0.5} phase={f / 12 + i} />
                  </g>
                </g>
              )}
            </g>
            {p.label && <Label x={p.flag ? lx + side * 10 : lx} y={ly} text={p.label} size={44} anchor={side > 0 ? "start" : "end"} opacity={clamp((f - p.t - 6) / 14)} />}
            {p.label2 && l2 > 0 && <Label x={p.flag ? lx + side * 10 : lx} y={ly + 46} text={p.label2} size={34} anchor={side > 0 ? "start" : "end"} opacity={l2 * 0.92} color={P.russiaEdge} />}
          </g>
        );
      })}
      {/* fg: cloud shell at altitude */}
      {clouds > 0 && (
        <g filter={`url(#${id}-cloud)`} opacity={(night ? 0.22 : 0.42) * clouds}>
          {CLOUDS.map(([lo, la, s], i) => {
            const drift = f * 0.004 * (0.6 + rand(i, 9));
            const q = pr([lo + drift, la], 0.025 + zoomed * 0.03);
            if (q.z < 0.15) return null;
            const r = (s * RAD) * R * (0.6 + 0.4 * q.z);
            const flat = 0.45 + 0.55 * q.z;
            return (
              <g key={i} opacity={clamp((q.z - 0.15) * 3)}>
                {[0, 1, 2].map((k) => (
                  <ellipse key={k} cx={q.x + (k - 1) * r * 0.7} cy={q.y + noise1(i + k, 2) * r * 0.2} rx={r * (0.7 + 0.3 * rand(i * 3 + k, 4))} ry={r * 0.42 * flat} fill="#F2F5FA" />
                ))}
              </g>
            );
          })}
        </g>
      )}
    </svg>
  );
};

/** Globe camera: keyed lon/lat/R through a list of views [frame, lon, lat, R], eased. */
export type GView = [number, number, number, number];
export const gview = (f: number, list: GView[], ease = E.inOutCubic) => {
  if (f <= list[0][0]) return { lon: list[0][1], lat: list[0][2], R: list[0][3] };
  for (let i = 1; i < list.length; i++) {
    const [f1, lo1, la1, R1] = list[i];
    const [f0, lo0, la0, R0] = list[i - 1];
    if (f <= f1) {
      const t = ease(clamp((f - f0) / (f1 - f0)));
      // zoom in log space so fly-ins feel even
      const R = Math.exp(Math.log(R0) + (Math.log(R1) - Math.log(R0)) * t);
      return { lon: lo0 + (lo1 - lo0) * t, lat: la0 + (la1 - la0) * t, R };
    }
  }
  const l = list[list.length - 1];
  // keep drifting after the last view
  const dt = f - l[0];
  return { lon: l[1] + dt * 0.006, lat: l[2], R: l[3] * (1 + dt * 0.00015) };
};

// ------------------------------------------------------------------ flat maps (map table, wall map)

export type MapStyle = { sea: string; land: string; russia: string; border: string; grid: string; coast?: string };
export const MAP_PAPER: MapStyle = { sea: "#B9C7C4", land: "#EFE3C8", russia: "#D9A28F", border: "#8C6E55", grid: "#9AAFAC", coast: "#7C9A98" };
export const MAP_NIGHT: MapStyle = { sea: "#1E2A3F", land: "#3A4A63", russia: "#7E3A3A", border: "#5C6E8A", grid: "#2C3A52", coast: "#46597A" };
export const MAP_WAR: MapStyle = { sea: "#3A3E44", land: "#6E6A60", russia: "#7A3A30", border: "#3A3530", grid: "#4A4E54", coast: "#555A60" };

export type MapProj = (p: LL) => [number, number];

/** A flat map of the Russia region (azimuthal equal-area), drawn at (cx, cy) with `scale`.
 *  `extra` draws overlays with the projection. */
export const FlatMap: React.FC<{
  cx?: number;
  cy?: number;
  scale?: number;
  center?: LL;
  style?: MapStyle;
  hl?: Record<string, string>;
  fine?: boolean;
  grid?: boolean;
  /** clip to a rectangle (world coords) */
  clip?: [number, number, number, number];
  extra?: (pr: MapProj) => React.ReactNode;
  id: string;
}> = ({ cx = 960, cy = 540, scale = 900, center = [95, 62], style = MAP_PAPER, hl = {}, fine = false, grid = true, clip, extra, id }) => {
  const Wd = world(fine);
  const proj = geoAzimuthalEqualArea().rotate([-center[0], -center[1]]).scale(scale).translate([cx, cy]).clipAngle(100).precision(0.5);
  const gp = geoPath(proj);
  const pr: MapProj = (p) => (proj(p) as [number, number]) ?? [0, 0];
  const centre: LL = center;
  return (
    <g>
      {clip && (
        <defs>
          <clipPath id={`${id}-clip`}>
            <rect x={clip[0]} y={clip[1]} width={clip[2]} height={clip[3]} />
          </clipPath>
        </defs>
      )}
      <g clipPath={clip ? `url(#${id}-clip)` : undefined}>
        <rect x={clip ? clip[0] : cx - 3000} y={clip ? clip[1] : cy - 2000} width={clip ? clip[2] : 6000} height={clip ? clip[3] : 4000} fill={style.sea} />
        {grid && <path d={gp(geoGraticule10()) ?? ""} fill="none" stroke={style.grid} strokeWidth={1.2} opacity={0.6} />}
        {Wd.countries.map((c) => {
          const cc = (c.properties as { c?: LL }).c;
          if (cc && geoDistance(cc, centre) > 1.9) return null;
          const idc = String(c.id);
          const d = gp(c);
          return d ? <path key={idc + c.properties.name} d={d} fill={idc === "643" ? hl["643"] ?? style.russia : hl[idc] ?? style.land} stroke={style.coast ?? style.border} strokeWidth={0.6} /> : null;
        })}
        <path d={gp(Wd.borders) ?? ""} fill="none" stroke={style.border} strokeWidth={1.6} strokeDasharray="6 4" strokeLinejoin="round" />
        {extra?.(pr)}
      </g>
    </g>
  );
};

/** Outline path of one country on a flat map (for cracks, glows and clips). */
export const countryPath = (idc: string, center: LL, scale: number, cx: number, cy: number, fine = false) => {
  const Wd = world(fine);
  const proj = geoAzimuthalEqualArea().rotate([-center[0], -center[1]]).scale(scale).translate([cx, cy]).clipAngle(100);
  return geoPath(proj)(Wd.byId[idc]) ?? "";
};

/** The flat-map projection by itself (for camera framing). */
export const mapProjector = (center: LL, scale: number, cx = 960, cy = 540): MapProj => {
  const proj = geoAzimuthalEqualArea().rotate([-center[0], -center[1]]).scale(scale).translate([cx, cy]);
  return (p) => (proj(p) as [number, number]) ?? [0, 0];
};
