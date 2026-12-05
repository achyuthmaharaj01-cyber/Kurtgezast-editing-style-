import React from "react";
import { Composition, AbsoluteFill } from "remotion";
import { FORMAT, MOODS } from "./style/tokens";

// Pipeline check only. Rigs, camera and the calibration composition arrive in Phase 4.
const PipelineCheck: React.FC = () => <AbsoluteFill style={{ backgroundColor: MOODS.greyExterior.bg }} />;

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="PipelineCheck"
      component={PipelineCheck}
      durationInFrames={60}
      fps={FORMAT.fps}
      width={FORMAT.width}
      height={FORMAT.height}
    />
  </>
);
