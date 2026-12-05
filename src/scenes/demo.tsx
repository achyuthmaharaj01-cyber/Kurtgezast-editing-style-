import React from "react";
import { useCurrentFrame } from "remotion";
import { CharacterRig, useActing } from "../components/rigs/CharacterRig";
import { useWorldToScreen } from "../components/world/CameraRig";
import { NameLabel } from "../components/world/Label";
import { Puff } from "../components/world/Particles";
import { BookStack, LanternBird } from "../components/world/props";
import { SNOW, Snowfield, WORKSHOP, Workshop } from "../components/world/sets";
import { stepFrame, walkPose } from "../lib/acting";
import { dropIn, ease, landingScaleY, popIn, POP_SETTLE_FRAMES } from "../lib/motion";
import { mixLab } from "../style/color";
import { BRASS, NELL, PIM } from "../style/cast";
import { MATERIALS } from "../style/materials";
import { EASE, EDIT, MOODS, MOTION } from "../style/tokens";
import type { ShotComponents } from "../timeline/types";
import { circlePoly, frameAtProgress, MORPH_HANDOVER } from "../transitions/sectionTransitions";

/**
 * Phase 4 demo: "pim and the lantern-bird". Original characters and story.
 * Section 1 workshop (lamplit) → zoom-through the window → section 2 snowfield (grey day)
 * → foreground pine wipe → section 3 night hill → the bird morphs into the moon → section 4.
 */

const floorWs = MATERIALS.workshop.floor;
const PIM_WS = { x: 430, y: 1000, s: 2.2 };
const BOOKS = { x: 930, y: WORKSHOP.bench.y + 10 };
const BIRD_W1 = { start: 46 }; // stack pops in at 46; bird drops 10 f after it settles

// ───────────────────────── section 1: workshop ─────────────────────────

const W1: React.FC = () => {
  const frame = useCurrentFrame();
  const stackPop = popIn(frame, BIRD_W1.start);
  const dropStart = BIRD_W1.start + POP_SETTLE_FRAMES + MOTION.dropIn.delayAfterSettle;
  const landAt = dropStart + MOTION.dropIn.fallFrames;
  const drop = dropIn(frame, dropStart);
  const stackTop = BOOKS.y - 76;
  const birdY = stackTop - (1 - drop) * 520;
  const pose = useActing(
    [
      { at: 0, pose: { turn: 1, mood: "determined", rightArmAngle: 78, rightElbow: 30, rightHand: "fist", eyeTarget: { x: 0.6, y: 0.5 } } },
      { at: 22, pose: { rightArmAngle: 66, rightElbow: 40 } },
      { at: 42, pose: { rightArmAngle: 80, rightElbow: 26 } },
      { at: dropStart - 6, pose: { eyeTarget: { x: 0.8, y: -0.6 } } },
      { at: landAt, pose: { mood: "shock", rightArmAngle: 30, rightElbow: 10, rightHand: "open", headTilt: -4 } },
      { at: landAt + 24, pose: { mood: "smile", eyeTarget: { x: 0.9, y: 0.0 }, headTilt: 3 } },
    ],
    { seed: "pim-w1" },
  );
  return (
    <Workshop
      onBench={
        <>
          {stackPop > 0 && <BookStack x={BOOKS.x} y={BOOKS.y} scale={stackPop} scaleY={landingScaleY(frame, landAt)} />}
          {frame >= dropStart && <LanternBird x={BOOKS.x + 6} y={birdY} scale={1.3} scaleY={1} />}
          <Puff x={BOOKS.x + 110} y={stackTop - 8} size={70} start={landAt} color={mixLab(MATERIALS.workshop.paper, MOODS.lamplit.surface, 0.4)} seed="dust" />
        </>
      }
      actors={<CharacterRig design={PIM} pose={pose} x={PIM_WS.x} y={PIM_WS.y} scale={PIM_WS.s} floor={floorWs} shadowSkew={-20} />}
    />
  );
};
const W1Label: React.FC = () => <NameLabel text="pim" x={70} y={190} target={{ x: 330, y: 460 }} on={mixLab(MATERIALS.workshop.wallUpper, MOODS.lamplit.surface, 0.55)} bend={-1} />;

const W2: React.FC = () => {
  const pose = useActing(
    [
      { at: 0, pose: { mood: "smile", eyeTarget: { x: 0.9, y: 0.1 }, turn: 1 } },
      { at: 14, pose: { mood: "laugh", headTilt: 4 } },
      { at: 25, pose: { headTilt: -3 } },
      { at: 36, pose: { headTilt: 4 } },
      { at: 47, pose: { headTilt: -2 } },
      { at: 60, pose: { mood: "smile", turn: 0, eyeTarget: { x: 0.2, y: -0.5 }, rightArmAngle: -12, rightElbow: 118, rightHand: "fist", headTilt: 2 } },
    ],
    { seed: "pim-w2" },
  );
  return (
    <Workshop
      onBench={
        <>
          <BookStack x={BOOKS.x} y={BOOKS.y} />
          <LanternBird x={BOOKS.x + 6} y={BOOKS.y - 76} scale={1.3} />
        </>
      }
      actors={<CharacterRig design={PIM} pose={pose} x={PIM_WS.x} y={PIM_WS.y} scale={PIM_WS.s} floor={floorWs} shadowSkew={-20} />}
    />
  );
};

export const OTT = { x: 1770, y: 1010, s: 1.85 };
const W3: React.FC = () => {
  const pose = useActing(
    [
      { at: 0, pose: { mood: "worried", eyeTarget: { x: -0.4, y: 0.2 }, leftArmAngle: -10, leftElbow: 110, leftHand: "fist", rightArmAngle: -10, rightElbow: 105, rightHand: "relaxed" } },
      { at: 34, pose: { eyeTarget: { x: -1, y: -0.5 }, turn: -1 } },
      { at: 48, pose: { leftArmAngle: 98, leftElbow: 4, leftHand: "point", mood: "determined" } },
    ],
    { seed: "ott-w3" },
  );
  return (
    <Workshop
      onBench={
        <>
          <BookStack x={BOOKS.x} y={BOOKS.y} />
          <LanternBird x={BOOKS.x + 6} y={BOOKS.y - 76} scale={1.3} />
        </>
      }
      actors={<CharacterRig design={NELL} pose={pose} x={OTT.x} y={OTT.y} scale={OTT.s} floor={floorWs} shadowSkew={-20} />}
    />
  );
};
const W3Label: React.FC = () => (
  <NameLabel text="nell" x={1410} y={130} target={{ x: 1310, y: 300 }} on={mixLab(MATERIALS.workshop.wallUpper, MOODS.lamplit.surface, 0.55)} xHeightFrac={0.085} bend={1} />
);

// ───────────────────────── section 2: snowfield ─────────────────────────

const snowFloor = MATERIALS.snow.lit;

const S1: React.FC = () => {
  const frame = useCurrentFrame();
  const f = stepFrame(frame);
  const scale = 1.45;
  const x = 560 + (f / 60) * MOTION.walk.speedPxPerSec;
  const y = 950;
  const pose = useActing([{ at: 0, pose: { mood: "determined", turn: 1, eyeTarget: { x: 0.8, y: 0 } } }], {
    seed: "pim-s1",
    extra: (sf) => walkPose(sf, scale),
  });
  const flap = Math.floor(f / 5) % 2;
  return (
    <Snowfield
      variant="day"
      actors={
        <>
          <CharacterRig design={PIM} pose={pose} x={x} y={y} scale={scale} floor={snowFloor} shadowSkew={-30} />
          <LanternBird x={x + 150} y={y - 420 + 14 * Math.sin(frame / 9)} scale={0.8} flap={flap} />
        </>
      }
    />
  );
};

const S2: React.FC = () => {
  const frame = useCurrentFrame();
  const f = stepFrame(frame);
  const pose = useActing(
    [
      { at: 0, pose: { mood: "neutral", turn: 1, eyeTarget: { x: 0.6, y: -0.2 } } },
      { at: 16, pose: { eyeTarget: { x: 0.4, y: -1 }, turn: 0, headTilt: -5 } },
      { at: 26, pose: { mood: "shock", leftArmAngle: 28, rightArmAngle: 28, leftHand: "open", rightHand: "open" } },
      { at: 62, pose: { mood: "determined", leftArmAngle: 8, leftElbow: 28, rightArmAngle: 8, rightElbow: 28, leftHand: "fist", rightHand: "fist", headTilt: 2 } },
    ],
    { seed: "pim-s2" },
  );
  const rise = ease(frame, 34, 60, 0, -340, EASE.inOut);
  return (
    <Snowfield
      variant="day"
      actors={
        <>
          <CharacterRig design={PIM} pose={pose} x={960} y={960} scale={1.45} floor={snowFloor} shadowSkew={-30} />
          <LanternBird x={1170} y={520 + rise + 10 * Math.sin(frame / 9)} scale={0.8} flap={Math.floor(f / 5) % 2} />
        </>
      }
    />
  );
};

// ───────────────────────── section 3: night hill ─────────────────────────

const nightFloor = MATERIALS.snowNight.lit;
export const BIRD_N = { x: 1120, y: 530, s: 2.2 };

const N1: React.FC = () => {
  const frame = useCurrentFrame();
  const f = stepFrame(frame);
  const glow = ease(frame, 18, 50, 0.15, 1, EASE.inOut);
  const pose = useActing(
    [
      { at: 0, pose: { mood: "curious", eyeTarget: { x: 0.7, y: -0.9 }, turn: 1 } },
      { at: 54, pose: { mood: "smile", leftArmAngle: 40, rightArmAngle: 40, leftElbow: -12, rightElbow: -12, leftHand: "open", rightHand: "open" } },
    ],
    { seed: "pim-n1" },
  );
  return (
    <Snowfield
      variant="night"
      actors={
        <>
          <CharacterRig design={PIM} pose={pose} x={820} y={900} scale={1.5} floor={nightFloor} shadowSkew={20} />
          <LanternBird x={BIRD_N.x} y={BIRD_N.y + 8 * Math.sin(frame / 10)} scale={1.0} glow={glow} flap={Math.floor(f / 5) % 2} />
        </>
      }
    />
  );
};

const N2_FRAMES = 100;
const N2: React.FC = () => {
  const frame = useCurrentFrame();
  const f = stepFrame(frame);
  // the bird becomes the morph shape the moment the section transition begins
  const handedOver = frame >= N2_FRAMES - EDIT.section.flubberMorph.frames;
  const pose = useActing([{ at: 0, pose: { mood: "smile", eyeTarget: { x: 0.8, y: -1 }, turn: 1 } }], { seed: "pim-n2" });
  return (
    <Snowfield
      variant="night"
      actors={
        <>
          <CharacterRig design={PIM} pose={pose} x={820} y={900} scale={1.5} floor={nightFloor} />
          {!handedOver && <LanternBird x={BIRD_N.x} y={BIRD_N.y} scale={BIRD_N.s} glow={1} flap={Math.floor(f / 5) % 2} />}
        </>
      }
    />
  );
};

// ───────────────────────── section 4: the moon ─────────────────────────

export const MOON = { x: 1320, y: 250, r: 64 };

const M1: React.FC = () => {
  const frame = useCurrentFrame();
  const pose = useActing(
    [
      { at: 0, pose: { mood: "smile", eyeTarget: { x: 0.8, y: -1 }, turn: 1 } },
      { at: 60, pose: { rightArmAngle: 150, rightElbow: -20, rightHand: "open" } },
      { at: 74, pose: { rightArmAngle: 132 } },
      { at: 88, pose: { rightArmAngle: 152 } },
      { at: 102, pose: { rightArmAngle: 134 } },
    ],
    { seed: "pim-m1" },
  );
  return <Snowfield variant="night" moon={frame >= frameAtProgress("flubberMorph", MORPH_HANDOVER) ? MOON : undefined} actors={<CharacterRig design={PIM} pose={pose} x={700} y={SNOW.groundY + 90} scale={0.9} floor={nightFloor} />} />;
};

/** Bird silhouette in LanternBird units (origin at the feet), for the morph. */
export const BIRD_SILHOUETTE =
  "M -92 -38 L -80 -50 L -88 -70 L -44 -62 C -30 -80 0 -82 12 -78 C 14 -98 40 -108 50 -90 L 70 -80 L 50 -74 C 54 -50 40 -14 0 -10 C -26 -10 -42 -24 -46 -38 Z";
export const MOON_POLY = circlePoly(MOON.r);
export const BIRD_GLASS = BRASS.glass;

export const DEMO_SHOTS: Record<string, ShotComponents> = {
  w1: { World: W1, Overlay: W1Label },
  w2: { World: W2 },
  w3: { World: W3, Overlay: W3Label },
  s1: { World: S1 },
  s2: { World: S2 },
  n1: { World: N1 },
  n2: { World: N2 },
  m1: { World: M1 },
};

/** Helper for scenes that want a label to track a world point at shot start (kept for later shots). */
export const useScreenPoint = (x: number, y: number, depth = 1) => useWorldToScreen(depth)(x, y);
