import React from "react";
import { AbsoluteFill } from "remotion";
import plan from "../timeline/demo.plan.json";
import { Timeline } from "../timeline/Timeline";
import type { SectionTransitions, TimelinePlan } from "../timeline/types";
import { flubberMorph, foregroundWipe, frameAtProgress, MORPH_HANDOVER, zoomThrough } from "../transitions/sectionTransitions";
import { BIRD_GLASS, BIRD_N, BIRD_SILHOUETTE, DEMO_SHOTS, MOON, MOON_POLY } from "../scenes/demo";
import { WORKSHOP } from "../components/world/sets";
import { MATERIALS } from "../style/materials";
import { CAMERA, EDIT, LIGHTS } from "../style/tokens";
import { cameraAt, projectWorld } from "../components/world/CameraRig";

export const DEMO_PLAN = plan as TimelinePlan;

const shot = (id: string) => DEMO_PLAN.sections.flatMap((s) => s.shots).find((s) => s.id === id)!;

const camOf = (id: string) => {
  const s = shot(id);
  return { framing: s.framing, move: s.camera, durationInFrames: s.frames };
};
const [D_FAR, , D_ACT] = CAMERA.parallax;
const D_SHELL = 0.8; // the workshop shell layer (sets.tsx)

// zoom-through: the workshop window where w3's camera has it when the transition starts
const w3 = camOf("w3");
const win = WORKSHOP.window;
const winC = projectWorld(cameraAt(w3, w3.durationInFrames - EDIT.section.zoomThrough.frames), D_SHELL, win.x + win.w / 2, win.y + win.h / 2);
const portal = { x: winC.x, y: winC.y, w: win.w * winC.scale, h: win.h * winC.scale };

// flubber: the glowing bird in n2 (where the camera has it as the morph starts) becomes the moon in m1
// (where m1's camera has it at the hand-over frame, when m1 starts drawing its own moon)
const n2 = camOf("n2");
const birdC = projectWorld(cameraAt(n2, n2.durationInFrames - EDIT.section.flubberMorph.frames), D_ACT, BIRD_N.x, BIRD_N.y);
const from = { d: BIRD_SILHOUETTE, x: birdC.x, y: birdC.y, scale: BIRD_N.s * birdC.scale, fill: BIRD_GLASS };
const moonC = projectWorld(cameraAt(camOf("m1"), frameAtProgress("flubberMorph", MORPH_HANDOVER)), D_FAR, MOON.x, MOON.y);
const to = { d: MOON_POLY, x: moonC.x, y: moonC.y, scale: moonC.scale, fill: MATERIALS.snowNight.moon };

const TRANSITIONS = {
  snow: zoomThrough(portal),
  night: foregroundWipe({ pine: MATERIALS.snow.pineDark, snow: MATERIALS.snow.pineSnow, dir: 1 }),
  moon: flubberMorph({ from, to, glow: LIGHTS.warmWindow.core }),
} as unknown as SectionTransitions;

export const Phase4Demo: React.FC = () => (
  <AbsoluteFill>
    <Timeline plan={DEMO_PLAN} shots={DEMO_SHOTS} transitions={TRANSITIONS} />
  </AbsoluteFill>
);
