// Cast sheet for the Buffett film (critic rubric section A).
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, W, H } from "../../style/tokens";
import { Character } from "../../components/character/Character";
import { GestName } from "../../components/character/types";
import { ASTRID, DORIS, EXTRAS, GRAHAM, GRANDPA, HOWARD, INTERVIEWER, MUNGER, STANTON, WARREN_KID, WARREN_MID, WARREN_OLD, WARREN_PAPERBOY, WARREN_TEEN, WARREN_YOUNG } from "./cast";

export const BuffettCastSheet: React.FC = () => {
  const f = useCurrentFrame();
  const row1 = [WARREN_KID, WARREN_PAPERBOY, WARREN_TEEN, WARREN_YOUNG, WARREN_MID, WARREN_OLD];
  const row2 = [HOWARD, DORIS, GRANDPA, GRAHAM, MUNGER, STANTON, INTERVIEWER, ASTRID];
  const row3 = Object.values(EXTRAS);
  const g: GestName[] = ["rest", "present", "chest", "hips", "wave", "think", "shrug", "point"];
  return (
    <AbsoluteFill style={{ background: C.wallCream }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        {row1.map((d, i) => (
          <Character key={d.id} design={d} f={f} x={170 + i * 300} y={430} scale={d.kind === "child" ? 1.25 : d.id === "warren-teen" ? 1.08 : 1.15}
            act={{ seed: i + 1, expr: [[0, i % 2 ? "happy" : "earnest"]], gest: [[0, g[i % g.length]]] }} />
        ))}
        {row2.map((d, i) => (
          <Character key={d.id} design={d} f={f} x={130 + i * 236} y={760} scale={d.kind === "child" ? 0.95 : 0.95}
            act={{ seed: 20 + i, expr: [[0, i % 3 ? "neutral" : "proud"]], gest: [[0, g[(i + 3) % g.length]]] }} />
        ))}
        {row3.map((d, i) => (
          <Character key={d.id} design={d} f={f} x={110 + i * 190} y={1070} scale={0.72}
            act={{ seed: 40 + i, expr: [[0, "happy"]], gest: [[0, "rest"]] }} />
        ))}
      </svg>
    </AbsoluteFill>
  );
};
