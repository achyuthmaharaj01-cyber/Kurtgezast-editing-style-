import React from "react";
import { Composition, AbsoluteFill } from "remotion";
import { FORMAT, MOODS } from "./style/tokens";
import { RigSheet } from "./compositions/RigSheet";
import { DEMO_PLAN, Phase4Demo } from "./compositions/Phase4Demo";
import { planDuration } from "./timeline/types";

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
    <Composition id="Phase4Demo" component={Phase4Demo} durationInFrames={planDuration(DEMO_PLAN)} fps={FORMAT.fps} width={FORMAT.width} height={FORMAT.height} />
    <Composition id="RigSheet" component={RigSheet} durationInFrames={120} fps={FORMAT.fps} width={FORMAT.width} height={FORMAT.height} />
  </>
);
