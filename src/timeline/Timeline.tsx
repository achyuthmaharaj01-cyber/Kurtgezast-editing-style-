import React from "react";
import { TransitionSeries } from "@remotion/transitions";
import { CameraRig } from "../components/world/CameraRig";
import { LightingOverlay } from "../components/world/LightingOverlay";
import { sectionTiming } from "../transitions/sectionTransitions";
import type { SectionTransitions, ShotComponents, TimelinePlan } from "./types";

/**
 * Builds the edit from a plan (DESIGN_BIBLE §7):
 *  - inside a section, shots are adjacent sequences → 1-frame cuts, bridged by each shot's camera drift
 *    (CameraRig pre/post-rolls the move, so the camera is moving on both sides of every cut);
 *  - a section's transitionIn becomes a TransitionSeries.Transition with its custom presentation.
 */
export const Timeline: React.FC<{
  plan: TimelinePlan;
  shots: Record<string, ShotComponents>;
  transitions: SectionTransitions;
}> = ({ plan, shots, transitions }) => {
  const items: React.ReactNode[] = [];
  for (const section of plan.sections) {
    if (section.transitionIn) {
      const presentation = transitions[section.id];
      if (!presentation) throw new Error(`no presentation for section ${section.id}`);
      items.push(
        <TransitionSeries.Transition key={`t-${section.id}`} presentation={presentation} timing={sectionTiming(section.transitionIn.kind)} />,
      );
    }
    for (const shot of section.shots) {
      const comp = shots[shot.id];
      if (!comp) throw new Error(`no component for shot ${shot.id}`);
      const { World, Overlay } = comp;
      items.push(
        <TransitionSeries.Sequence key={shot.id} durationInFrames={shot.frames} name={`${section.id}/${shot.id}`}>
          <CameraRig framing={shot.framing} move={shot.camera} durationInFrames={shot.frames}>
            <LightingOverlay mood={shot.mood ?? section.mood}>
              <World />
            </LightingOverlay>
            {Overlay && <Overlay />}
          </CameraRig>
        </TransitionSeries.Sequence>,
      );
    }
  }
  return <TransitionSeries>{items}</TransitionSeries>;
};
