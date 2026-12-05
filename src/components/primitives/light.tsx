import React, { createContext, useContext, useId } from "react";

/**
 * Key-light direction for a scene, as a unit vector pointing FROM the object TOWARD the light,
 * in screen space (y down). The references light characters from the upper side of the frame
 * and put the broad form shadow on the far side (AUDIT §1).
 */
export type LightDir = { x: number; y: number };

const normalise = (d: LightDir): LightDir => {
  const m = Math.hypot(d.x, d.y) || 1;
  return { x: d.x / m, y: d.y / m };
};

export const DEFAULT_LIGHT: LightDir = normalise({ x: -0.55, y: -0.85 });

const LightContext = createContext<LightDir>(DEFAULT_LIGHT);

export const KeyLight: React.FC<{ dir: LightDir; children: React.ReactNode }> = ({ dir, children }) => (
  <LightContext.Provider value={normalise(dir)}>{children}</LightContext.Provider>
);

export const useKeyLight = () => useContext(LightContext);

/** objectBoundingBox gradient endpoints running from the lit side to the shadow side. */
export const gradientAxis = (d: LightDir, rotationDeg = 0) => {
  // counter-rotate so a rotated limb keeps its shadow on the far side of the scene light
  const r = (-rotationDeg * Math.PI) / 180;
  const x = d.x * Math.cos(r) - d.y * Math.sin(r);
  const y = d.x * Math.sin(r) + d.y * Math.cos(r);
  return { x1: 0.5 + 0.5 * x, y1: 0.5 + 0.5 * y, x2: 0.5 - 0.5 * x, y2: 0.5 - 0.5 * y };
};

/** SVG-safe unique id (React ids contain colons). */
export const useSvgId = (prefix: string) => `${prefix}-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
