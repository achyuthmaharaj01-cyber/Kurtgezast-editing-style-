import React, { createContext, useContext } from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { CAMERA, EASE, FORMAT } from "../../style/tokens";

/**
 * Camera for one shot (DESIGN_BIBLE §6).
 *
 * - framing: which world point sits at the frame centre, and the base zoom (world = 1920×1080 set space).
 * - move: a slow constant drift. The move is evaluated over [−preRoll, duration + postRoll], so the
 *   camera is already moving on the first visible frame and still moving on the last: it is never
 *   seen starting or stopping, and every cut is camera-bridged.
 * - Layers read the camera from context; `depth` scales the drift for parallax (bg < 1 < fg).
 *   Children outside a <Layer> are in screen space (labels).
 */

export type CameraMoveKind = "push" | "pull" | "pan" | "tilt" | "locked";

export type CameraMove = {
  kind: CameraMoveKind;
  /** push/pull: % scale per second; pan/tilt: px per second at 1080p */
  rate?: number;
  /** pan: +1 = content moves left (camera pans right); tilt: +1 = camera tilts up */
  dir?: 1 | -1;
};

export type Framing = { zoom: number; cx: number; cy: number };

export type CameraState = { framing: Framing; drift: { scale: number; x: number; y: number } };

const CameraContext = createContext<CameraState>({
  framing: { zoom: 1, cx: FORMAT.width / 2, cy: FORMAT.height / 2 },
  drift: { scale: 1, x: 0, y: 0 },
});

export const useCamera = () => useContext(CameraContext);

/** Drift at a frame (exported for tests and for transitions that need the camera state). */
export function cameraDrift(move: CameraMove, frame: number, durationInFrames: number) {
  const pre = CAMERA.preRollFrames;
  const post = CAMERA.postRollFrames;
  const span = durationInFrames + pre + post;
  const secs = span / FORMAT.fps;
  // progress 0 → 1 across the whole pre/post-rolled move; constant velocity inside the shot
  const p = interpolate(frame, [-pre, durationInFrames + post], [0, 1], { easing: EASE.cameraDrift });
  const rate = move.rate ?? 0;
  switch (move.kind) {
    case "push":
      return { scale: 1 + (rate / 100) * secs * p, x: 0, y: 0 };
    case "pull":
      return { scale: 1 + (rate / 100) * secs * (1 - p), x: 0, y: 0 };
    case "pan": {
      const total = rate * secs;
      return { scale: 1, x: -(move.dir ?? 1) * total * (p - 0.5), y: 0 };
    }
    case "tilt": {
      const total = rate * secs;
      return { scale: 1, x: 0, y: (move.dir ?? 1) * total * (p - 0.5) };
    }
    case "locked":
    default:
      return { scale: 1, x: 0, y: 0 };
  }
}

export const CameraRig: React.FC<{
  framing: Framing;
  move: CameraMove;
  durationInFrames: number;
  children: React.ReactNode;
}> = ({ framing, move, durationInFrames, children }) => {
  const frame = useCurrentFrame();
  const drift = cameraDrift(move, frame, durationInFrames);
  return <CameraContext.Provider value={{ framing, drift }}>{children}</CameraContext.Provider>;
};

/**
 * A parallax plane: an SVG in world units (1920×1080 set space, draw with bleed beyond the edges).
 * depth: CAMERA.parallax values (0.35 far … 1.45 near).
 */
/** Screen transform of a layer: scale S, then translate (tx, ty). Pure: shared by Layer and the transitions. */
export function layerTransform(cam: CameraState, depth: number) {
  const { framing, drift } = cam;
  const S = framing.zoom * (1 + (drift.scale - 1) * zoomDepth(depth));
  return {
    S,
    tx: FORMAT.width / 2 - framing.cx * S + drift.x * depth,
    ty: FORMAT.height / 2 - framing.cy * S + drift.y * depth,
  };
}

/** World point at a layer depth → screen point, for a camera state. */
export function projectWorld(cam: CameraState, depth: number, x: number, y: number) {
  const { S, tx, ty } = layerTransform(cam, depth);
  return { x: tx + x * S, y: ty + y * S, scale: S };
}

/** Camera state of a shot at a frame (for section transitions that hand a subject across). */
export const cameraAt = (shot: { framing: Framing; move: CameraMove; durationInFrames: number }, frame: number): CameraState => ({
  framing: shot.framing,
  drift: cameraDrift(shot.move, frame, shot.durationInFrames),
});

/** Push/pull is mostly global with a residual depth parallax; pans keep full depth parallax. */
const zoomDepth = (depth: number) => CAMERA.zoomGlobalShare + (1 - CAMERA.zoomGlobalShare) * depth;

export const Layer: React.FC<{ depth?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({
  depth = 1,
  children,
  style,
}) => {
  const { framing, drift } = useCamera();
  const W = FORMAT.width;
  const H = FORMAT.height;
  const { S, tx, ty } = layerTransform({ framing, drift }, depth);
  return (
    <AbsoluteFill style={{ transform: `translate(${tx}px, ${ty}px) scale(${S})`, transformOrigin: "0 0", ...style }}>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{ overflow: "visible" }}>
        {children}
      </svg>
    </AbsoluteFill>
  );
};

/** World point → screen point for a given depth (for placing screen-space labels on characters). */
export const useWorldToScreen = (depth = 1) => {
  const cam = useCamera();
  return (x: number, y: number) => projectWorld(cam, depth, x, y);
};
