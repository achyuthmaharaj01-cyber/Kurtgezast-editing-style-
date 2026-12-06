// Film compositor: shots overlap during designed transitions. There are NO hard cuts:
// every shot change is one of the motion-continuous transitions of DESIGN_BIBLE §7.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { W, H } from "../../style/tokens";
import { clamp, E, lerp } from "../../lib/anim";

export type Shot = { id: string; dur: number; render: (f: number) => React.ReactNode };

export type Trans =
  | { type: "match"; dur: number; x: number; y: number; x2?: number; y2?: number; scaleA?: number; scaleB?: number }
  | { type: "whip"; dur: number; dir?: 1 | -1; vertical?: boolean }
  | { type: "push"; dur: number; x: number; y: number; scaleA?: number; scaleB?: number }
  | { type: "iris"; dur: number; x: number; y: number; feather?: number }
  | { type: "bloom"; dur: number; x: number; y: number; color?: string }
  /** Seamless zoom-match: point (x,y) in A and (x2,y2) in B are locked together while the
   *  frame zooms by ratio R (= size in B / size in A). Sizes match on every frame. `r` = radius of
   *  the locked subject in B (px): B is revealed through a soft circle around it that grows to the
   *  full frame, so B's frame edge never shows while it is still small. */
  | { type: "zoomMatch"; dur: number; x: number; y: number; x2: number; y2: number; ratio: number; r?: number }
  | { type: "dissolveZoom"; dur: number; scaleA?: number; scaleB?: number; x?: number; y?: number };

export type FilmSpec = { shots: Shot[]; trans: Trans[]; fadeIn?: number; fadeOut?: number; fadeColor?: string; overlay?: (F: number) => React.ReactNode };

export const timeline = (spec: FilmSpec) => {
  const starts: number[] = [];
  let t = 0;
  spec.shots.forEach((s, i) => {
    starts.push(t);
    t += s.dur - (i < spec.trans.length ? spec.trans[i].dur : 0);
  });
  const total = starts[starts.length - 1] + spec.shots[spec.shots.length - 1].dur;
  return { starts, total };
};

const wrap = (key: string, node: React.ReactNode, style: React.CSSProperties) => (
  <AbsoluteFill key={key} style={style}>
    {node}
  </AbsoluteFill>
);

export const Film: React.FC<{ spec: FilmSpec }> = ({ spec }) => {
  const F = useCurrentFrame();
  const { starts, total } = timeline(spec);
  let i = 0;
  while (i + 1 < starts.length && starts[i + 1] <= F) i++;
  const shot = spec.shots[i];
  const lf = F - starts[i];
  const layers: React.ReactNode[] = [];

  const prevT = i > 0 ? spec.trans[i - 1] : undefined;
  const inPrevTrans = prevT && lf < prevT.dur;
  if (inPrevTrans && prevT) {
    const A = spec.shots[i - 1];
    const af = F - starts[i - 1];
    layers.push(...composite(prevT, lf / prevT.dur, A.render(af), shot.render(lf), `${A.id}-${shot.id}`));
  } else {
    layers.push(wrap(shot.id, shot.render(lf), {}));
  }

  const fi = spec.fadeIn ? 1 - clamp(F / spec.fadeIn) : 0;
  const fo = spec.fadeOut ? clamp((F - (total - spec.fadeOut)) / spec.fadeOut) : 0;
  const fadeA = Math.max(E.inOutSine(fi), E.inOutSine(fo));
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      {layers}
      {spec.overlay?.(F)}
      {fadeA > 0 && <AbsoluteFill style={{ background: spec.fadeColor ?? "#0E0B10", opacity: fadeA }} />}
    </AbsoluteFill>
  );
};

function composite(t: Trans, p: number, a: React.ReactNode, b: React.ReactNode, key: string): React.ReactNode[] {
  switch (t.type) {
    case "match": {
      const e = E.inOutSine(p);
      const sa = lerp(1, t.scaleA ?? 1.6, E.inCubic(p));
      const sb = lerp(t.scaleB ?? 1.6, 1, E.outCubic(p));
      const x2 = t.x2 ?? t.x;
      const y2 = t.y2 ?? t.y;
      return [
        wrap(key + "a", a, { transform: `scale(${sa})`, transformOrigin: `${t.x}px ${t.y}px` }),
        wrap(key + "b", b, { transform: `scale(${sb})`, transformOrigin: `${x2}px ${y2}px`, opacity: e }),
      ];
    }
    case "whip": {
      const dir = t.dir ?? 1;
      const e = E.inOutCubic(p);
      const span = t.vertical ? H : W;
      const off = span * e * dir;
      const blur = 34 * Math.pow(Math.sin(Math.PI * p), 2);
      const fid = `whip-${key}`;
      const ax = t.vertical ? `translateY(${-off}px)` : `translateX(${-off}px)`;
      const bx = t.vertical ? `translateY(${dir * span - off}px)` : `translateX(${dir * span - off}px)`;
      const filt = blur > 0.3 ? `url(#${fid})` : undefined;
      return [
        <svg key={fid} width={0} height={0} style={{ position: "absolute" }}>
          <filter id={fid} x="-5%" y="-5%" width="110%" height="110%">
            <feGaussianBlur stdDeviation={t.vertical ? `0 ${blur.toFixed(2)}` : `${blur.toFixed(2)} 0`} />
          </filter>
        </svg>,
        wrap(key + "a", a, { transform: ax, filter: filt }),
        wrap(key + "b", b, { transform: bx, filter: filt }),
      ];
    }
    case "push": {
      const sa = lerp(1, t.scaleA ?? 7, E.inCubic(clamp(p / 0.8)));
      const oa = 1 - clamp((p - 0.42) / 0.33);
      const sb = lerp(t.scaleB ?? 1.35, 1, E.outCubic(clamp((p - 0.3) / 0.7)));
      const ob = E.inOutSine(clamp((p - 0.32) / 0.4));
      return [
        wrap(key + "b", b, { transform: `scale(${sb})`, transformOrigin: "50% 50%", opacity: ob }),
        wrap(key + "a", a, { transform: `scale(${sa})`, transformOrigin: `${t.x}px ${t.y}px`, opacity: oa }),
      ];
    }
    case "iris": {
      // grow the revealed AREA evenly (r ~ sqrt), so the change spreads over the whole transition
      const r = Math.sqrt(E.inOutSine(p)) * Math.hypot(W, H) * 1.05;
      const fe = t.feather ?? 90;
      const mask = `radial-gradient(circle at ${t.x}px ${t.y}px, #000 ${Math.max(0, r - fe)}px, transparent ${r}px)`;
      return [
        wrap(key + "a", a, { transform: `scale(${lerp(1, 1.08, E.inOutSine(p))})`, transformOrigin: `${t.x}px ${t.y}px` }),
        wrap(key + "b", b, { WebkitMaskImage: mask, maskImage: mask, transform: `scale(${lerp(1.1, 1, E.outCubic(p))})`, transformOrigin: `${t.x}px ${t.y}px` }),
      ];
    }
    case "bloom": {
      const k = Math.sin(Math.PI * p);
      const ob = E.inOutSine(clamp((p - 0.35) / 0.3));
      const col = t.color ?? "#FFE7B8";
      return [
        wrap(key + "a", a, { transform: `scale(${lerp(1, 1.12, E.inCubic(p))})`, transformOrigin: `${t.x}px ${t.y}px` }),
        wrap(key + "b", b, { opacity: ob, transform: `scale(${lerp(1.08, 1, E.outCubic(p))})` }),
        <AbsoluteFill key={key + "bl"} style={{ background: `radial-gradient(circle at ${t.x}px ${t.y}px, ${col} 0%, ${col}00 ${20 + 70 * k}%)`, opacity: Math.min(1, k * 1.25), mixBlendMode: "screen" }} />,
      ];
    }
    case "zoomMatch": {
      // Both frames scale about ONE origin O chosen so A's anchor (x,y) lands exactly on B's
      // anchor (x2,y2) when A has zoomed by `ratio`: O = (R*P - P2) / (R - 1). Pure scales about a
      // point inside the frame never expose an edge, and the anchors coincide on every frame.
      const R = t.ratio;
      const ox = (R * t.x - t.x2) / (R - 1);
      const oy = (R * t.y - t.y2) / (R - 1);
      const e = E.inOutCubic(p);
      const sa = Math.pow(R, e);
      const sb = Math.pow(R, e - 1);
      const ob = E.inOutSine(clamp((p - 0.2) / 0.6));
      // reveal circle in B's local px (the mask scales with B): subject-sized at first, frame-sized at the end
      const r0 = (t.r ?? 300) * 1.7;
      // the circle must stay inside B's own frame (nearest edge from the anchor) while B is smaller
      // than the screen, otherwise B's rectangular edge shows; only when B is ~full-size (p > 0.86,
      // scale > 0.99) does it open to the whole frame.
      const dEdge = Math.max(120, Math.min(t.x2, W - t.x2, t.y2, H - t.y2));
      const grow = Math.min(dEdge, r0 * Math.pow(dEdge / r0, E.inOutSine(clamp((p - 0.1) / 0.6))));
      const rl = lerp(grow, Math.hypot(W, H) * 1.3, E.inOutSine(clamp((p - 0.8) / 0.2)));
      const mask = `radial-gradient(circle at ${t.x2}px ${t.y2}px, #000 ${rl * 0.62}px, transparent ${rl}px)`;
      // periphery: in the last third A fades onto a blurred full-frame copy of B (by then B is >72%
      // scale and the blur reads as zoom blur), so the outer frame changes over ~16 frames instead of popping.
      const fadeA = E.inOutSine(clamp((p - 0.62) / 0.38));
      return [
        ...(fadeA > 0 ? [wrap(key + "u", b, { transform: `scale(${lerp(1.04, 1, fadeA)})`, transformOrigin: `${t.x2}px ${t.y2}px`, filter: `blur(${(14 * (1 - 0.6 * fadeA)).toFixed(2)}px)` })] : []),
        wrap(key + "a", a, { transform: `scale(${sa})`, transformOrigin: `${ox}px ${oy}px`, opacity: 1 - fadeA }),
        wrap(key + "b", b, { transform: `scale(${sb})`, transformOrigin: `${ox}px ${oy}px`, opacity: ob, WebkitMaskImage: mask, maskImage: mask }),
      ];
    }
    case "dissolveZoom":
    default: {
      const e = E.inOutSine(p);
      const tt = t as { scaleA?: number; scaleB?: number; x?: number; y?: number };
      const org = `${tt.x ?? 960}px ${tt.y ?? 540}px`;
      return [
        wrap(key + "a", a, { transform: `scale(${lerp(1, tt.scaleA ?? 1.06, E.inCubic(p))})`, transformOrigin: org }),
        wrap(key + "b", b, { transform: `scale(${lerp(tt.scaleB ?? 0.95, 1, e)})`, opacity: e }),
      ];
    }
  }
}
