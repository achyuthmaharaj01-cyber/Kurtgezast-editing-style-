import React from "react";
import { lift } from "../../style/color";
import type { HandPose } from "../../lib/acting";
import { ShadedPath, TonalLine, ellipsePath, roundRectPath } from "../primitives/Shaded";

/**
 * Mitten hand with 4 fingers + thumb (AUDIT §3): ≈ 0.4 head width, lighter palm, finger separations
 * as tonal lines. Swaps between drawn poses; no finger articulation.
 * Local coords: wrist at (0,0), hand extends along +y. `side` = +1 puts the thumb on +x.
 */
export const Hand: React.FC<{ pose: HandPose; size: number; skin: string; side: 1 | -1; rotation?: number }> = ({
  pose,
  size: s,
  skin,
  side,
  rotation = 0,
}) => {
  const palm = lift(skin, 3, 0.95);
  const capsule = (len: number, wid: number, angle: number, x: number, y: number, key: string, fill = skin) => (
    <g key={key} transform={`translate(${x} ${y}) rotate(${angle})`}>
      <ShadedPath d={roundRectPath(-wid / 2, -wid / 2, wid, len + wid / 2, wid / 2)} fill={fill} rotation={rotation + angle} />
    </g>
  );
  const sx = side;
  switch (pose) {
    case "open":
      return (
        <g>
          {[-27, -9, 9, 27].map((a, i) =>
            capsule(s * (i === 0 || i === 3 ? 0.42 : 0.5), s * 0.16, -a * sx, sx * (i - 1.5) * s * 0.11, s * 0.42, `f${i}`),
          )}
          {capsule(s * 0.36, s * 0.17, -sx * 62, sx * s * 0.2, s * 0.22, "t")}
          <ShadedPath d={ellipsePath(0, s * 0.34, s * 0.29, s * 0.27)} fill={palm} rotation={rotation} />
        </g>
      );
    case "fist":
      return (
        <g>
          <ShadedPath d={roundRectPath(-s * 0.3, s * 0.05, s * 0.6, s * 0.58, s * 0.22)} fill={skin} rotation={rotation} />
          {[-0.1, 0.06].map((k) => (
            <TonalLine key={k} d={`M ${-s * 0.26} ${s * (0.36 + k)} Q 0 ${s * (0.4 + k)} ${s * 0.26} ${s * (0.36 + k)}`} on={skin} width={1.8} />
          ))}
          <TonalLine d={`M ${sx * s * 0.3} ${s * 0.2} Q ${sx * s * 0.02} ${s * 0.26} ${-sx * s * 0.06} ${s * 0.44}`} on={skin} scale={0.75} width={2} />
        </g>
      );
    case "point":
      return (
        <g>
          {capsule(s * 0.55, s * 0.16, 0, -sx * s * 0.12, s * 0.5, "i")}
          <ShadedPath d={roundRectPath(-s * 0.3, s * 0.05, s * 0.6, s * 0.55, s * 0.22)} fill={skin} rotation={rotation} />
          <TonalLine d={`M ${sx * s * 0.28} ${s * 0.22} Q ${sx * s * 0.0} ${s * 0.3} ${-sx * s * 0.04} ${s * 0.46}`} on={skin} scale={0.75} width={2} />
        </g>
      );
    case "relaxed":
    default:
      return (
        <g>
          {capsule(s * 0.3, s * 0.17, -sx * 28, sx * s * 0.22, s * 0.16, "t")}
          <ShadedPath d={`M ${-s * 0.27} ${s * 0.1} Q ${-s * 0.33} ${s * 0.82} 0 ${s * 0.88} Q ${s * 0.33} ${s * 0.82} ${s * 0.27} ${s * 0.1} Z`} fill={palm} rotation={rotation} />
          {[-0.1, 0.03, 0.15].map((k) => (
            <TonalLine key={k} d={`M ${s * k} ${s * 0.6} L ${s * k * 1.15} ${s * 0.82}`} on={palm} width={1.6} />
          ))}
        </g>
      );
  }
};
