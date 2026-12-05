import React from "react";
import { AbsoluteFill, staticFile } from "remotion";
import { loadFont } from "@remotion/fonts";
import { lightness } from "../../style/color";
import { FORMAT, TYPE } from "../../style/tokens";

loadFont({ family: TYPE.family, url: staticFile(TYPE.file), weight: String(TYPE.weight) });

/**
 * Name label (AUDIT §8): lowercase heavy geometric sans, x-height 7.8–11.5 % of frame height,
 * a hand-drawn tapered curved arrow from the word to the head. Cut on with the shot (no build),
 * fixed in screen space while the camera drifts. Place it in empty space beside the head.
 */
export const NameLabel: React.FC<{
  text: string;
  /** left edge of the word and its x-height centre, screen px */
  x: number;
  y: number;
  /** where the arrow points (the character's head), screen px */
  target: { x: number; y: number };
  /** the background colour right behind the word; picks dark or light ink (AUDIT §8) */
  on: string;
  xHeightFrac?: number;
  /** bend direction of the arrow: 1 or −1 */
  bend?: 1 | -1;
}> = ({ text, x, y, target, on, xHeightFrac = TYPE.label.xHeightFrac.default, bend = 1 }) => {
  const ink = lightness(on) >= TYPE.ink.switchL ? TYPE.ink.dark : TYPE.ink.light;
  const xh = xHeightFrac * FORMAT.height;
  const fontSize = xh / TYPE.xHeightEm;
  const wordW = text.length * fontSize * 0.56;
  const baseline = y + xh / 2;

  // tail starts below the word on the side facing the target
  const towardLeft = target.x < x + wordW / 2;
  const tail = { x: towardLeft ? x + wordW * 0.2 : x + wordW * 0.8, y: baseline + xh * 0.45 };
  const chord = Math.hypot(target.x - tail.x, target.y - tail.y);
  const maxLen = TYPE.arrow.widthXHeights * xh * 1.6;
  const len = Math.min(chord - xh * 0.35, maxLen);
  const ux = (target.x - tail.x) / chord;
  const uy = (target.y - tail.y) / chord;
  const tip = { x: tail.x + ux * len, y: tail.y + uy * len };
  const nx = -uy * bend;
  const ny = ux * bend;
  const ctrl = {
    x: (tail.x + tip.x) / 2 + nx * len * TYPE.arrow.curvature,
    y: (tail.y + tip.y) / 2 + ny * len * TYPE.arrow.curvature,
  };
  const stroke = TYPE.arrow.strokeXHeights * xh;

  const N = 28;
  const L: [number, number][] = [];
  const R: [number, number][] = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const px = (1 - t) ** 2 * tail.x + 2 * (1 - t) * t * ctrl.x + t * t * tip.x;
    const py = (1 - t) ** 2 * tail.y + 2 * (1 - t) * t * ctrl.y + t * t * tip.y;
    const dx = 2 * (1 - t) * (ctrl.x - tail.x) + 2 * t * (tip.x - ctrl.x);
    const dy = 2 * (1 - t) * (ctrl.y - tail.y) + 2 * t * (tip.y - ctrl.y);
    const m = Math.hypot(dx, dy) || 1;
    const wdt = (stroke / 2) * (0.35 + 0.65 * Math.sin(Math.PI * Math.min(1, t * 1.15 + 0.12)));
    L.push([px - (dy / m) * wdt, py + (dx / m) * wdt]);
    R.push([px + (dy / m) * wdt, py - (dx / m) * wdt]);
  }
  const body = "M " + [...L, ...R.reverse()].map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" L ") + " Z";
  // arrowhead along the final tangent
  const tdx = tip.x - ctrl.x;
  const tdy = tip.y - ctrl.y;
  const tm = Math.hypot(tdx, tdy) || 1;
  const hx = tdx / tm;
  const hy = tdy / tm;
  const hs = TYPE.arrow.headXHeights * xh;
  const tipOut = { x: tip.x + hx * hs * 0.55, y: tip.y + hy * hs * 0.55 };
  const back = { x: tip.x - hx * hs * 0.45, y: tip.y - hy * hs * 0.45 };
  const head = `M ${tipOut.x} ${tipOut.y} Q ${back.x - hy * hs * 0.2} ${back.y + hx * hs * 0.2} ${back.x - hy * hs * 0.62} ${back.y + hx * hs * 0.62} Q ${tip.x} ${tip.y} ${back.x + hy * hs * 0.62} ${back.y - hx * hs * 0.62} Q ${back.x + hy * hs * 0.2} ${back.y - hx * hs * 0.2} ${tipOut.x} ${tipOut.y} Z`;

  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: x,
          top: baseline - fontSize * 0.98,
          fontFamily: TYPE.family,
          fontWeight: TYPE.weight,
          fontSize,
          letterSpacing: `${TYPE.label.letterSpacingEm}em`,
          lineHeight: 1.2,
          color: ink,
          whiteSpace: "nowrap",
          textTransform: TYPE.label.case,
        }}
      >
        {text}
      </div>
      <svg viewBox={`0 0 ${FORMAT.width} ${FORMAT.height}`} width={FORMAT.width} height={FORMAT.height} style={{ position: "absolute", inset: 0 }}>
        <path d={body} fill={ink} />
        <path d={head} fill={ink} />
      </svg>
    </AbsoluteFill>
  );
};
