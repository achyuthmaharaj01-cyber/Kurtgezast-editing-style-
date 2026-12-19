// Shot type for the Jensen film.
import React from "react";
import { Trans } from "../../components/transitions/Film";
import { T } from "./tl";

/** A shot: `first` = index of its first narration sentence; `trans` = transition INTO this shot. */
export type JShot = {
  id: string;
  first: number;
  trans?: (prev: { T: T; f: number }) => Trans;
  render: (f: number, T: T) => React.ReactNode;
};

/** Talk range for sentence k. */
export const say = (T: T, k: number, pad = 0): [number, number] => [T.s(k) - pad, T.e(k) + pad];

import { E, clamp, tween } from "../../lib/anim";

/** Walk from x0 to x1 between frames t0 and t1: x position plus the rig's walk cycle (stride
 *  ≈ 120 px × scale), blended in and out over 14 frames so starts and stops are soft. */
export const walker = (f: number, t0: number, t1: number, x0: number, x1: number, scale = 1) => {
  const x = tween(f, t0, t1, x0, x1, E.inOutSine);
  const amt = clamp(Math.min((f - t0) / 14, (t1 - f) / 14));
  return { x, walk: { phase: Math.abs(x - x0) / (120 * scale), amt }, facing: (x1 >= x0 ? 1 : -1) as 1 | -1 };
};
