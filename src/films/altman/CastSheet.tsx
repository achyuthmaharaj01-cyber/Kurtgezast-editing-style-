// Cast sheet for the Sam Altman film (creative director gate 2).
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, W, H } from "../../style/tokens";
import { Character } from "../../components/character/Character";
import { GestName } from "../../components/character/types";
import * as K from "./cast";

export const AltmanCastSheet: React.FC = () => {
  const f = useCurrentFrame();
  const row1 = [K.SAM_KID, K.SAM_TEEN, K.SAM_STANFORD, K.SAM_LOOPT, K.SAM_YC, K.SAM, K.CONNIE, K.JERRY, K.JACK];
  const row2 = [K.GRAHAM, K.THIEL, K.ELON, K.BROCKMAN, K.ILYA, K.NADELLA, K.TRUMP, K.ELLISON, K.SON];
  const row3 = [K.IVE, K.LEIKE, K.MURATI, K.JOHANSSON, ...Object.values(K.AX).slice(0, 8)];
  const row4 = Object.values(K.AX).slice(8);
  const g: GestName[] = ["rest", "explain", "present", "chest", "hips", "fold", "explainHi", "think", "shrug"];
  return (
    <AbsoluteFill style={{ background: C.wallCream }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        {row1.map((d, i) => (
          <Character key={d.id} design={d} f={f} x={120 + i * 210} y={300} scale={d.kind === "child" ? 0.95 : 0.8}
            act={{ seed: i + 1, expr: [[0, i % 2 ? "happy" : "earnest"]], gest: [[0, g[i % g.length]]] }} />
        ))}
        {row2.map((d, i) => (
          <Character key={d.id} design={d} f={f} x={120 + i * 210} y={570} scale={0.78}
            act={{ seed: 20 + i, expr: [[0, i % 3 ? "neutral" : "proud"]], gest: [[0, g[(i + 3) % g.length]]] }} />
        ))}
        {row3.map((d, i) => (
          <Character key={d.id} design={d} f={f} x={90 + i * 160} y={820} scale={0.64}
            act={{ seed: 40 + i, expr: [[0, "happy"]], gest: [[0, "rest"]] }} />
        ))}
        {row4.map((d, i) => (
          <Character key={d.id} design={d} f={f} x={90 + i * 160} y={1070} scale={d.kind === "child" ? 0.75 : 0.64}
            act={{ seed: 60 + i, expr: [[0, "neutral"]], gest: [[0, "rest"]] }} />
        ))}
      </svg>
    </AbsoluteFill>
  );
};
