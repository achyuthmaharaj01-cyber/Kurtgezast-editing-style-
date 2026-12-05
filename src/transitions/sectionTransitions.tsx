import React, { useMemo } from "react";
import { AbsoluteFill } from "remotion";
import { linearTiming, type TransitionPresentation, type TransitionPresentationComponentProps } from "@remotion/transitions";
import { interpolate as flubberInterpolate } from "flubber";
import { mixLab } from "../style/color";
import { EASE, EDIT, FORMAT } from "../style/tokens";
import { Facet, ShadedPath, polyPath } from "../components/primitives/Shaded";
import { Glow } from "../components/world/Glow";

/**
 * Section transitions (DESIGN_BIBLE §7.2). ONLY at section changes; inside a section every shot
 * change is a camera-bridged 1-frame cut. Both scenes keep their own camera drift during these.
 */

const W = FORMAT.width;
const H = FORMAT.height;

export const sectionTiming = (kind: keyof typeof EDIT.section) =>
  linearTiming({ durationInFrames: EDIT.section[kind].frames, easing: EASE.inOut });

/** First frame of a section transition at which its (eased) presentation progress reaches p. */
export const frameAtProgress = (kind: keyof typeof EDIT.section, p: number) => {
  const n = EDIT.section[kind].frames;
  for (let f = 0; f <= n; f++) if (EASE.inOut(f / n) >= p) return f;
  return n;
};

// ───────────────────────── zoom-through portal ─────────────────────────

export type ZoomThroughProps = {
  /** portal centre and size on screen (px) in the outgoing shot */
  x: number;
  y: number;
  w: number;
  h: number;
  radius?: number;
  maxScale?: number;
};

const ZoomThrough: React.FC<TransitionPresentationComponentProps<ZoomThroughProps>> = ({
  children,
  presentationDirection,
  presentationProgress: p,
  passedProps: { x, y, w, h, radius = 10, maxScale = 6 },
}) => {
  // Remotion keeps the entering scene inside the presentation for the rest of its sequence (progress 1):
  // once the move is over, get out of the way entirely.
  if (p >= 1) return <AbsoluteFill>{children}</AbsoluteFill>;
  // log-scale push through the portal
  const s = Math.exp(Math.log(maxScale) * p);
  if (presentationDirection === "exiting") {
    return <AbsoluteFill style={{ transform: `scale(${s})`, transformOrigin: `${x}px ${y}px` }}>{children}</AbsoluteFill>;
  }
  const hw = (w / 2) * s;
  const hh = (h / 2) * s;
  const inset = `inset(${Math.max(0, y - hh)}px ${Math.max(0, W - (x + hw))}px ${Math.max(0, H - (y + hh))}px ${Math.max(0, x - hw)}px round ${radius * Math.sqrt(s)}px)`;
  // the new shot is already pushing in: it arrives a little large and eases into its own drift
  const inner = 1 + 0.25 * (1 - p);
  return (
    <AbsoluteFill style={{ clipPath: inset }}>
      <AbsoluteFill style={{ transform: `scale(${inner})`, transformOrigin: `${x}px ${y}px` }}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};

export const zoomThrough = (props: ZoomThroughProps): TransitionPresentation<ZoomThroughProps> => ({ component: ZoomThrough, props });

// ───────────────────────── foreground wipe ─────────────────────────

export type ForegroundWipeProps = {
  /** colours of the wiping set element (a near-camera pine) */
  pine: string;
  snow: string;
  /** +1: travels right → left (reveals the new shot on the right) */
  dir?: 1 | -1;
};

const WipePine: React.FC<{ cx: number; pine: string; snow: string }> = ({ cx, pine, snow }) => {
  const base = H + 300;
  const h = 1700;
  const parts: React.ReactNode[] = [];
  for (let i = 0; i < 4; i++) {
    const bw = h * (0.36 - 0.07 * i);
    const by = base - h * 0.2 * i;
    const ty = by - h * 0.42;
    const apex: [number, number] = [cx, ty];
    const cy = ty + (by - ty) * 0.5;
    const cw = bw * 0.5;
    parts.push(
      <Facet key={`l${i}`} d={polyPath([apex, [cx - bw, by], [cx, by]])} fill={pine} tone="lit" />,
      <Facet key={`r${i}`} d={polyPath([apex, [cx, by], [cx + bw, by]])} fill={pine} tone="band" />,
      <Facet key={`s${i}`} d={polyPath([apex, [cx - cw, cy], [cx - cw * 0.4, cy - 30], [cx, cy + 10]])} fill={snow} tone="lit" />,
      <Facet key={`t${i}`} d={polyPath([apex, [cx, cy + 10], [cx + cw * 0.5, cy - 24], [cx + cw, cy]])} fill={snow} tone="band" />,
    );
  }
  return <g>{parts}</g>;
};

const ForegroundWipe: React.FC<TransitionPresentationComponentProps<ForegroundWipeProps>> = ({
  children,
  presentationDirection,
  presentationProgress: p,
  passedProps: { pine, snow, dir = 1 },
}) => {
  const from = dir > 0 ? W * 1.55 : -W * 0.55;
  const to = dir > 0 ? -W * 0.55 : W * 1.55;
  // Remotion keeps the entering scene inside the presentation for the rest of its sequence (progress 1):
  // once the move is over, get out of the way entirely.
  if (p >= 1) return <AbsoluteFill>{children}</AbsoluteFill>;
  const cx = from + (to - from) * p;
  if (presentationDirection === "exiting") return <AbsoluteFill>{children}</AbsoluteFill>;
  const clip = dir > 0 ? `inset(0px 0px 0px ${Math.max(0, cx)}px)` : `inset(0px ${Math.max(0, W - cx)}px 0px 0px)`;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ clipPath: clip }}>{children}</AbsoluteFill>
      <AbsoluteFill>
        <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
          <WipePine cx={cx} pine={pine} snow={snow} />
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const foregroundWipe = (props: ForegroundWipeProps): TransitionPresentation<ForegroundWipeProps> => ({ component: ForegroundWipe, props });

// ───────────────────────── flubber morph ─────────────────────────

/** [C] fraction of a flubber morph after which the incoming shot draws its own copy of the shape */
export const MORPH_HANDOVER = 0.75;

export type MorphShape = { d: string; x: number; y: number; scale: number; fill: string };
export type FlubberMorphProps = { from: MorphShape; to: MorphShape; glow?: string };

const FlubberMorph: React.FC<TransitionPresentationComponentProps<FlubberMorphProps>> = ({
  children,
  presentationDirection,
  presentationProgress: p,
  passedProps: { from, to, glow },
}) => {
  const interp = useMemo(() => flubberInterpolate(from.d, to.d, { maxSegmentLength: 8 }), [from.d, to.d]);
  // Remotion keeps the entering scene inside the presentation for the rest of its sequence (progress 1):
  // once the move is over, get out of the way entirely.
  if (p >= 1) return <AbsoluteFill>{children}</AbsoluteFill>;
  if (presentationDirection === "exiting") return <AbsoluteFill>{children}</AbsoluteFill>;
  // the shape travels and morphs over the first MORPH_HANDOVER of the move and arrives on its target ...
  const q = Math.min(1, p / MORPH_HANDOVER);
  const x = from.x + (to.x - from.x) * q;
  const y = from.y + (to.y - from.y) * q;
  const s = from.scale + (to.scale - from.scale) * q;
  const fill = mixLab(from.fill, to.fill, q);
  // ... the scenes swap underneath it mid-move (the outgoing shot hides its own copy when the move starts) ...
  const swap = EASE.inOut(Math.min(1, Math.max(0, (p - 0.3) / 0.4)));
  // ... and, sitting on the target, the ungraded overlay dissolves into the incoming shot's own graded copy,
  // which that shot starts drawing at MORPH_HANDOVER (frameAtProgress).
  const handover = 1 - EASE.inOut(Math.min(1, Math.max(0, (p - MORPH_HANDOVER) / (1 - MORPH_HANDOVER))));
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ opacity: swap }}>{children}</AbsoluteFill>
      <AbsoluteFill style={{ opacity: handover }}>
        <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
          {glow && <Glow cx={x} cy={y} r={260 * s} color={glow} strength={0.4} />}
          <g transform={`translate(${x} ${y}) scale(${s})`}>
            <ShadedPath d={interp(q)} fill={fill} depth={0.6} />
          </g>
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const flubberMorph = (props: FlubberMorphProps): TransitionPresentation<FlubberMorphProps> => ({ component: FlubberMorph, props });

/** Polygon circle (flubber-friendly; no arc commands). */
export const circlePoly = (r: number, n = 48) =>
  "M " +
  Array.from({ length: n })
    .map((_, i) => `${(Math.cos((i / n) * Math.PI * 2) * r).toFixed(2)} ${(Math.sin((i / n) * Math.PI * 2) * r).toFixed(2)}`)
    .join(" L ") +
  " Z";
