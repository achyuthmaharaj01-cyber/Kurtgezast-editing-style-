import type { TransitionPresentation } from "@remotion/transitions";
import type React from "react";
import type { CameraMove, Framing } from "../components/world/CameraRig";
import { EDIT, type MoodName } from "../style/tokens";

export type SectionTransitionKind = keyof typeof EDIT.section;

export type ShotPlan = { id: string; frames: number; camera: CameraMove; framing: Framing; mood?: MoodName };
export type SectionPlan = { id: string; mood: MoodName; transitionIn?: { kind: SectionTransitionKind }; shots: ShotPlan[] };
export type TimelinePlan = { id: string; fps: number; sections: SectionPlan[] };

/** A shot's drawing: `World` is graded by the mood; `Overlay` (labels) sits on top in screen space. */
export type ShotComponents = { World: React.FC; Overlay?: React.FC };

export type SectionTransitions = Record<string, TransitionPresentation<Record<string, unknown>>>;

export const transitionFrames = (kind: SectionTransitionKind) => EDIT.section[kind].frames;

/** Total length after the section transitions overlap their neighbours. */
export const planDuration = (plan: TimelinePlan) =>
  plan.sections.reduce(
    (sum, s) => sum + s.shots.reduce((a, b) => a + b.frames, 0) - (s.transitionIn ? transitionFrames(s.transitionIn.kind) : 0),
    0,
  );
