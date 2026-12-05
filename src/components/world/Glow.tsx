import React from "react";
import { withAlpha } from "../../style/color";
import { useSvgId } from "../primitives/light";

/**
 * Emissive halo: ONLY for light sources (lamps, lit windows, magic, glowing glass). AUDIT §1.
 * A radial falloff, screen-blended, with an optional slow flicker supplied by the caller.
 */
export const Glow: React.FC<{ cx: number; cy: number; r: number; color: string; strength?: number }> = ({
  cx,
  cy,
  r,
  color,
  strength = 0.55,
}) => {
  const id = useSvgId("glow");
  return (
    <g style={{ mixBlendMode: "screen" }}>
      <defs>
        <radialGradient id={id}>
          <stop offset={0} stopColor={withAlpha(color, strength)} />
          <stop offset={0.35} stopColor={withAlpha(color, strength * 0.45)} />
          <stop offset={1} stopColor={withAlpha(color, 0)} />
        </radialGradient>
      </defs>
      {/* taste-ok: emissive halo, a radial falloff is its shading */}
      <circle cx={cx} cy={cy} r={r} fill={`url(#${id})`} />
    </g>
  );
};
