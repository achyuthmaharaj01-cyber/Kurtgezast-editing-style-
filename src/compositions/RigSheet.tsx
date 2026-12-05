import React from "react";
import { AbsoluteFill } from "remotion";
import { CharacterRig, useActing } from "../components/rigs/CharacterRig";
import { PlaneGradient } from "../components/primitives/Shaded";
import { NELL, PIM } from "../style/cast";
import { FORMAT, MOODS } from "../style/tokens";
import type { MoodKey, Pose } from "../lib/acting";

/** Dev sheet: both rigs, every replacement face, the hand poses and a few acting poses. */
const M = MOODS.warmDay;
const moods: MoodKey[] = ["neutral", "smile", "laugh", "worried", "sad", "angry", "determined", "shock", "fear", "curious"];

const Cell: React.FC<{ mood: MoodKey; x: number; y: number; s: number; extra?: Partial<Pose>; who?: "pim" | "nell" }> = ({ mood, x, y, s, extra, who = "pim" }) => {
  const p = useActing([{ at: 0, pose: { mood, ...extra } }], { seed: mood + who, blinks: false });
  return <CharacterRig design={who === "pim" ? PIM : NELL} pose={p} x={x} y={y} scale={s} floor={M.surface} />;
};

export const RigSheet: React.FC = () => (
  <AbsoluteFill>
    <svg viewBox={`0 0 ${FORMAT.width} ${FORMAT.height}`} width="100%" height="100%">
      <PlaneGradient d={`M 0 0 H ${FORMAT.width} V ${FORMAT.height} H 0 Z`} top={M.bgTop} bottom={M.bgBottom} />
      {moods.map((m, i) => (
        <Cell key={m} mood={m} x={110 + (i % 5) * 180} y={i < 5 ? 470 : 1010} s={1.45} />
      ))}
      <Cell mood="worried" who="nell" x={1080} y={1010} s={2.0} extra={{ leftArmAngle: 150, leftElbow: -75, leftHand: "open", rightArmAngle: -12, rightElbow: 115, rightHand: "fist" }} />
      <Cell mood="smile" who="nell" x={1330} y={1010} s={2.0} extra={{ turn: 1, rightArmAngle: 70, rightElbow: 10, rightHand: "point" }} />
      <Cell mood="fear" x={1560} y={1010} s={2.4} extra={{ leftArmAngle: 125, leftElbow: -55, rightArmAngle: 125, rightElbow: -55, leftHand: "open", rightHand: "open" }} />
      <Cell mood="laugh" x={1780} y={1010} s={2.4} extra={{ turn: -1, leftArmAngle: 30, leftElbow: 40 }} />
    </svg>
  </AbsoluteFill>
);
