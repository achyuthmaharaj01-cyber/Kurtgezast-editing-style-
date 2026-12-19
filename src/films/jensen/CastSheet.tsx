// Cast sheet for the Jensen Huang film (critic rubric section A).
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, W, H } from "../../style/tokens";
import { Character } from "../../components/character/Character";
import { GestName } from "../../components/character/types";
import * as K from "./cast";

export const JensenCastSheet: React.FC = () => {
  const f = useCurrentFrame();
  const row1 = [K.JENSEN_KID, K.JENSEN_TEEN, K.JENSEN_DINER, K.JENSEN_COLLEGE, K.JENSEN_90S, K.JENSEN_90S_SUIT, K.JENSEN, K.JENSEN_HOME];
  const row2 = [K.JEFF_KID, K.FATHER, K.MOTHER, K.LORI, K.LORI_NOW, K.IRIMAJIRI, K.CHRIS, K.CURTIS, K.IAN_BUCK];
  const row3 = [K.ALEX_K, K.ILYA, K.HINTON, K.LISA_SU, K.MUSK, K.ELLISON, ...Object.values(K.EX).slice(0, 6)];
  const g: GestName[] = ["rest", "explain", "present", "chest", "hips", "fold", "explainHi", "think", "shrug"];
  return (
    <AbsoluteFill style={{ background: C.wallCream }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        {row1.map((d, i) => (
          <Character key={d.id} design={d} f={f} x={140 + i * 235} y={370} scale={d.kind === "child" ? 1.0 : 0.92}
            act={{ seed: i + 1, expr: [[0, i % 2 ? "happy" : "earnest"]], gest: [[0, g[i % g.length]]] }} />
        ))}
        {row2.map((d, i) => (
          <Character key={d.id} design={d} f={f} x={120 + i * 210} y={720} scale={d.kind === "child" ? 0.95 : 0.85}
            act={{ seed: 20 + i, expr: [[0, i % 3 ? "neutral" : "proud"]], gest: [[0, g[(i + 3) % g.length]]] }} />
        ))}
        {row3.map((d, i) => (
          <Character key={d.id} design={d} f={f} x={100 + i * 160} y={1065} scale={0.7}
            act={{ seed: 40 + i, expr: [[0, "happy"]], gest: [[0, "rest"]] }} />
        ))}
      </svg>
    </AbsoluteFill>
  );
};
