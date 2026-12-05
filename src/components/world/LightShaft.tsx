import React from "react";
import { random, useCurrentFrame } from "remotion";
import { withAlpha } from "../../style/color";
import { LIGHTS } from "../../style/tokens";
import { useSvgId } from "../primitives/light";

/**
 * Window light (AUDIT §1): a pale soft-edged trapezoid at 15–30 % lift, an elliptical pool where it
 * hits the floor, and 1–2 px dust specks drifting inside the beam. One of the few places blur is allowed.
 */
export const LightShaft: React.FC<{
  /** window opening: top-left / top-right */
  from: [[number, number], [number, number]];
  /** floor footprint: far-left / far-right */
  to: [[number, number], [number, number]];
  color: string;
  strength?: number;
  dust?: number;
  seed?: string;
}> = ({ from, to, color, strength = LIGHTS.shaftOpacity.max, dust = 26, seed = "shaft" }) => {
  const frame = useCurrentFrame();
  const id = useSvgId("shaft");
  const [a, b] = from;
  const [c, d] = to;
  const poolCx = (c[0] + d[0]) / 2;
  const poolCy = (c[1] + d[1]) / 2;
  const poolRx = Math.abs(d[0] - c[0]) / 2 + 30;
  return (
    <g style={{ mixBlendMode: "screen" }}>
      <defs>
        <filter id={`${id}-f`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation={10} />
        </filter>
        <linearGradient id={`${id}-g`} x1={0} y1={0} x2={0} y2={1}>
          <stop offset={0} stopColor={withAlpha(color, strength)} />
          <stop offset={1} stopColor={withAlpha(color, strength * 0.45)} />
        </linearGradient>
        <radialGradient id={`${id}-p`}>
          <stop offset={0} stopColor={withAlpha(color, strength * 1.6)} />
          <stop offset={0.7} stopColor={withAlpha(color, strength * 1.1)} />
          <stop offset={1} stopColor={withAlpha(color, 0)} />
        </radialGradient>
      </defs>
      <path d={`M ${a[0]} ${a[1]} L ${b[0]} ${b[1]} L ${d[0]} ${d[1]} L ${c[0]} ${c[1]} Z`} fill={`url(#${id}-g)`} filter={`url(#${id}-f)`} />
      <ellipse cx={poolCx} cy={poolCy} rx={poolRx} ry={poolRx * 0.2} fill={`url(#${id}-p)`} />
      {Array.from({ length: dust }).map((_, i) => {
        const u = random(`${seed}u${i}`);
        const v = random(`${seed}v${i}`);
        const drift = ((frame * (0.15 + 0.25 * random(`${seed}s${i}`))) % 140) - 70;
        // lerp inside the trapezoid
        const top = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
        const bot = [c[0] + (d[0] - c[0]) * u, c[1] + (d[1] - c[1]) * u];
        const x = top[0] + (bot[0] - top[0]) * v + Math.sin(frame / 50 + i) * 6;
        const y = top[1] + (bot[1] - top[1]) * v + drift * 0.4;
        return <circle key={i} cx={x} cy={y} r={1.4 + random(`${seed}r${i}`) * 1.2} fill={withAlpha(LIGHTS.coldWindow.core, 0.55 + 0.3 * random(`${seed}o${i}`))} />;
      })}
    </g>
  );
};
