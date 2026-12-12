// Shot type for the Buffett film + small shared helpers used by every chapter.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Trans } from "../../components/transitions/Film";
import { C, FONT, W, H } from "../../style/tokens";
import { SENT, T } from "./tl";

/** A shot: `first` = index of its first narration sentence; `trans` = transition INTO this shot,
 *  given the previous shot's T and the previous-shot-local frame where the transition starts. */
export type BShot = {
  id: string;
  first: number;
  trans?: (prev: { T: T; f: number }) => Trans;
  render: (f: number, T: T) => React.ReactNode;
};

export const placeholder = (id: string, first: number): BShot => ({
  id,
  first,
  render: (f) => (
    <AbsoluteFill style={{ background: C.chalk, color: C.label, fontFamily: FONT, fontWeight: 900, fontSize: 48, padding: 120 }}>
      {id}: {SENT[first].text} ({f})
    </AbsoluteFill>
  ),
});

/** Talk range for sentence k (a character voicing a quoted line). */
export const say = (T: T, k: number, pad = 0): [number, number] => [T.s(k) - pad, T.e(k) + pad];

/** Washes the colour out of everything below it (period scenes). */
export const Desat: React.FC<{ amount?: number; tint?: string }> = ({ amount = 0.55, tint = C.paper }) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <svg width={W} height={H}>
      <rect width={W} height={H} fill="#808080" opacity={amount} style={{ mixBlendMode: "saturation" }} />
      <rect width={W} height={H} fill={tint} opacity={0.12} style={{ mixBlendMode: "multiply" }} />
    </svg>
  </AbsoluteFill>
);
