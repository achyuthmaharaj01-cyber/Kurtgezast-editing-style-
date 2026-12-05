import React from "react";
import { AbsoluteFill } from "remotion";
import { withAlpha } from "../../style/color";
import { MOODS, type MoodName } from "../../style/tokens";

/**
 * Scene light (DESIGN_BIBLE §2): the mood grade applies to EVERYTHING in the shot, characters
 * included (the same skin reads differently per scene), plus the mood's vignette.
 * Grade = brightness(exposure) + a multiply layer of the mood's grade colour.
 */
export const LightingOverlay: React.FC<{ mood: MoodName; children: React.ReactNode; vignette?: number }> = ({
  mood,
  children,
  vignette,
}) => {
  const m = MOODS[mood];
  const v = vignette ?? m.vignette;
  // corner/centre luminance target → overlay strength (calibrated with taste_audit's vignette metric)
  const alpha = Math.max(0, Math.min(0.85, (1 - v) * 1.25));
  return (
    <AbsoluteFill style={{ isolation: "isolate" }}>
      <AbsoluteFill style={{ filter: `brightness(${m.grade.exposure})` }}>
        {children}
        <AbsoluteFill style={{ backgroundColor: m.grade.multiply, mixBlendMode: "multiply" }} />
      </AbsoluteFill>
      {alpha > 0.01 && (
        <AbsoluteFill
          style={{
            background: `radial-gradient(ellipse farthest-corner at 50% 46%, ${withAlpha(m.deep, 0)} 0%, ${withAlpha(m.deep, 0)} 36%, ${withAlpha(m.deep, alpha * 0.55)} 70%, ${withAlpha(m.deep, alpha)} 100%)`,
          }}
        />
      )}
    </AbsoluteFill>
  );
};
