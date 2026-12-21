// Multiplane camera (DESIGN_BIBLE §6): parallax by depth, depth-of-field blur,
// automatic directional motion blur from camera velocity, constant "breathing" float.
import React, { createContext, useContext } from "react";
import { AbsoluteFill } from "remotion";
import { W, H } from "../../style/tokens";
import { Key, keys, noise1 } from "../../lib/anim";

export type CamKeys = { x?: Key[]; y?: Key[]; z?: Key[]; r?: Key[] };
type CamState = { x: number; y: number; z: number; r: number; vx: number; vy: number; vz: number; focus: number; dof: number; mb: number; id: string };

const Ctx = createContext<CamState>({ x: 0, y: 0, z: 1, r: 0, vx: 0, vy: 0, vz: 0, focus: 1, dof: 0, mb: 1, id: "cam" });

const sample = (f: number, k: CamKeys, float: number, seed: number) => ({
  x: (k.x ? keys(f, k.x) : 0) + float * 6 * noise1(f / 160, seed),
  y: (k.y ? keys(f, k.y) : 0) + float * 4 * noise1(f / 190, seed + 2),
  z: (k.z ? keys(f, k.z) : 1) * (1 + float * 0.004 * noise1(f / 210, seed + 4)),
  r: (k.r ? keys(f, k.r) : 0) + float * 0.12 * noise1(f / 230, seed + 6),
});

export const Camera: React.FC<{
  f: number;
  k: CamKeys;
  focus?: number | Key[]; // depth that is sharp
  dof?: number | Key[]; // px blur per unit of depth distance
  float?: number;
  seed?: number;
  id: string;
  motionBlur?: number;
  children: React.ReactNode;
}> = ({ f, k, focus = 1, dof = 0, float = 1, seed = 1, id, motionBlur = 1, children }) => {
  const a = sample(f, k, float, seed);
  const b = sample(f - 1, k, float, seed);
  const st: CamState = {
    ...a,
    vx: a.x - b.x,
    vy: a.y - b.y,
    vz: a.z - b.z,
    focus: typeof focus === "number" ? focus : keys(f, focus),
    dof: typeof dof === "number" ? dof : keys(f, dof),
    mb: motionBlur,
    id,
  };
  return (
    <Ctx.Provider value={st}>
      <AbsoluteFill style={{ overflow: "hidden" }}>{children}</AbsoluteFill>
    </Ctx.Provider>
  );
};

export const useCam = () => useContext(Ctx);

/** One parallax plane. depth: 0 = infinitely far, 1 = character plane, >1 = foreground. */
export const Layer: React.FC<{ depth: number; children: React.ReactNode; blurExtra?: number; style?: React.CSSProperties; name?: string }> = ({ depth, children, blurExtra = 0, style, name }) => {
  const c = useCam();
  const s = 1 + (c.z - 1) * depth;
  const tx = -c.x * depth;
  const ty = -c.y * depth;
  // on-screen velocity of this plane (px / frame)
  const vx = Math.abs(c.vx * depth * s) * c.mb;
  const vy = Math.abs(c.vy * depth * s) * c.mb;
  const vz = Math.abs(c.vz) * depth * 900 * c.mb;
  const mbx = Math.max(0, vx * 0.45 - 0.6);
  const mby = Math.max(0, vy * 0.45 - 0.6);
  const dofPx = c.dof * Math.abs(depth - c.focus) + blurExtra;
  const fid = `${c.id}-blur-${String(depth).replace(".", "_")}-${name ?? ""}`;
  const zoomBlur = Math.max(0, vz - 6) * 0.08; // only on violent zooms
  const iso = dofPx + zoomBlur;
  const bx = (mbx > 0.3 ? mbx : 0) + (iso > 0.25 ? iso : 0);
  const by = (mby > 0.3 ? mby : 0) + (iso > 0.25 ? iso : 0);
  const blur = bx > 0 || by > 0;
  // The transform and the blur both live INSIDE one screen-sized SVG (native SVG filter with a
  // frame-bounded region). Huge CSS-transformed layers + CSS/URL filters on HTML caused
  // intermittent tiled-frame glitches in headless Chromium.
  const M = 120;
  return (
    <svg
      width={W + 2 * M}
      height={H + 2 * M}
      viewBox={`${-M} ${-M} ${W + 2 * M} ${H + 2 * M}`}
      style={{ position: "absolute", left: -M, top: -M, ...style }}
    >
      {blur && (
        <defs>
          <filter id={fid} filterUnits="userSpaceOnUse" x={-M} y={-M} width={W + 2 * M} height={H + 2 * M}>
            <feGaussianBlur stdDeviation={`${bx.toFixed(2)} ${by.toFixed(2)}`} />
          </filter>
        </defs>
      )}
      <g filter={blur ? `url(#${fid})` : undefined}>
        <g transform={`translate(${W / 2},${H / 2}) rotate(${c.r * depth}) scale(${s}) translate(${-W / 2 + tx},${-H / 2 + ty})`}>{children}</g>
      </g>
    </svg>
  );
};
