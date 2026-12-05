/** Prop motion helpers built only from measured springs/easings (AUDIT §5). */
import { interpolate, spring } from "remotion";
import { EASE, FORMAT, MOTION, SPRINGS } from "../style/tokens";

/** [M] pop-in scale: 0 → 1 with +8.6 % overshoot peaking 22 f after `start`. */
export const popIn = (frame: number, start: number, fps: number = FORMAT.fps) =>
  frame < start ? 0 : spring({ frame: frame - start, fps, config: SPRINGS.popIn });

/** Frame at which a pop-in counts as settled (for chaining a drop-in 10 f later). */
export const POP_SETTLE_FRAMES = 36;

/** [M] drop-in: falls under gravity for MOTION.dropIn.fallFrames. Returns progress 0…1 (1 = landed). */
export const dropIn = (frame: number, start: number) =>
  interpolate(frame, [start, start + MOTION.dropIn.fallFrames], [0, 1], {
    easing: EASE.fall,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

/** [M] landing recoil on the base object: dips 5 % in 6 f, recovers in 8 f. Returns scaleY. */
export const landingScaleY = (frame: number, landAt: number, fps: number = FORMAT.fps) => {
  const { dip, dipFrames } = MOTION.landing;
  const f = frame - landAt;
  if (f < 0) return 1;
  if (f <= dipFrames) return 1 - dip * interpolate(f, [0, dipFrames], [0, 1], { easing: EASE.dip });
  return 1 - dip * (1 - spring({ frame: f - dipFrames, fps, config: SPRINGS.heavyLanding }));
};

/** Eased value between two keys (props, not characters): fast-in, soft-settle. */
export const ease = (frame: number, start: number, frames: number, from: number, to: number, easing = EASE.snapOut) =>
  interpolate(frame, [start, start + frames], [from, to], { easing, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
