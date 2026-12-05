import React from "react";
import { Composition, AbsoluteFill } from "remotion";

// Pipeline check only. StyleCalibrationTest is added in Phase 5, after
// src/style/tokens.ts has been generated from ./analysis/ data.
const PipelineCheck: React.FC = () => <AbsoluteFill style={{ backgroundColor: "#808080" }} />;

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="PipelineCheck" component={PipelineCheck} durationInFrames={60} fps={60} width={1920} height={1080} />
  </>
);
