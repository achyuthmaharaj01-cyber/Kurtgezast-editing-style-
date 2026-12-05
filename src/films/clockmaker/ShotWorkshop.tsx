import React from "react";
import { AbsoluteFill } from "remotion";
import { Camera, Layer } from "../../components/camera/Camera";
import { Character } from "../../components/character/Character";
import { NameLabel } from "../../components/NameLabel";
import { PocketWatch } from "../../components/props/props";
import { WorkshopAir, WorkshopBench, WorkshopFG, WorkshopWall } from "../../sets/Workshop";
import { E, keys } from "../../lib/anim";
import { LENA, OTTO } from "../cast";
import { Act } from "../../components/character/types";

export const OTTO_X = 760;
export const LENA_X = 2420;
export const FLOOR_Y = 905;

export const ottoActWS: Act = {
  seed: 11,
  // from 790 Otto settles into the MCU's opening pose (hold, earnest, turned to camera) so the
  // zoom-match into the MCU has continuous acting and no ghosted arm
  expr: [[0, "neutral"], [110, "earnest"], [250, "proud"], [380, "neutral"], [600, "curious"], [700, "happy"], [792, "earnest"]],
  gest: [[0, "hold"], [150, "present"], [300, "hold"], [710, "presentL"], [776, "hold"]],
  talk: [[120, 230], [262, 320], [720, 774]],
  look: [[0, 0.1, -0.2], [100, 0.4, 0], [330, 1, 0], [690, 1, 0.1], [786, -0.5, 0.05]],
  turn: [[0, 0.15], [330, 0.6], [786, -0.25]],
};

export const lenaActWS: Act = {
  seed: 23,
  expr: [[0, "neutral"], [372, "shocked"], [440, "joy"], [520, "happy"], [640, "earnest"], [760, "happy"]],
  gest: [[0, "rest"], [372, "rest"], [440, "clasp"], [560, "chest"], [650, "rest"], [770, "wave"]],
  talk: [[528, 640]],
  look: [[0, -0.6, 0], [372, -0.2, -0.2], [520, 0, 0], [660, -1, 0]],
  turn: [[0, -0.3], [520, -0.1], [650, -0.55]],
  hop: [446],
};

export const WORKSHOP_DUR = 860;

export const wsX: [number, number, ((t: number) => number)?][] = [
  [0, -376],
  [110, -40, E.inOutCubic],
  [336, -40],
  [366, 1450, E.inOutCubic],
  [650, 1450],
  [790, 640, E.inOutSine],
];
export const wsY: [number, number, ((t: number) => number)?][] = [
  [0, -353],
  [110, 30, E.inOutCubic],
  [336, 40],
  [366, 60, E.inOutCubic],
  [650, 80],
  [790, -40, E.inOutSine],
];
export const wsZ: [number, number, ((t: number) => number)?][] = [
  [0, 2.6],
  [110, 1.12, E.inOutCubic],
  [336, 1.2],
  [366, 1.25, E.inOutCubic],
  [650, 1.38],
  [790, 0.74, E.inOutSine],
  [860, 0.76],
];

export const ShotWorkshop: React.FC<{ f: number }> = ({ f }) => {
  const x = wsX;
  const y = wsY;
  const z = wsZ;
  return (
    <AbsoluteFill>
      <Camera f={f} k={{ x, y, z }} id="ws" focus={1} dof={0}>
        <Layer depth={0.85} name="wall">
          <WorkshopWall f={f} />
        </Layer>
        <Layer depth={0.95} name="bench">
          <WorkshopBench f={f} />
        </Layer>
        <Layer depth={1} name="chars">
          <Character design={OTTO} act={ottoActWS} f={f} x={OTTO_X} y={FLOOR_Y} scale={1.55} rightProp={<PocketWatch f={f} id="otto-watch" />} wallShadow={{ dx: -60, dy: -40 }} />
          <Character design={LENA} act={lenaActWS} f={f} x={LENA_X} y={FLOOR_Y + 15} scale={1.55} wallShadow={{ dx: 70, dy: -40 }} />
          <NameLabel f={f} at={150} text="otto" x={OTTO_X - 340} y={300} ax={200} ay={140} />
          <NameLabel f={f} at={470} text="lena" x={LENA_X + 330} y={400} ax={-230} ay={170} side={-1} />
        </Layer>
        <Layer depth={1.05} name="air">
          <WorkshopAir f={f} />
        </Layer>
        <Layer depth={1.4} name="fg">
          <WorkshopFG f={f} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

/** Screen position of a depth-1 world point under the workshop camera (float ignored). */
export const wsScreen = (f: number, wx: number, wy: number) => {
  const z = keys(f, wsZ);
  return { x: 960 + z * (wx - 960 - keys(f, wsX)), y: 540 + z * (wy - 540 - keys(f, wsY)), z };
};
