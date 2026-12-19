// Turnaround / expression sheet used by the critic to check character design.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Character } from "../components/character/Character";
import { ExprName, GestName } from "../components/character/types";
import { C, FONT } from "../style/tokens";
import { BAKER, LENA, MIRA, OTTO } from "./cast";

const EXPRS: ExprName[] = ["neutral", "happy", "joy", "sad", "angry", "shocked", "tired", "scheming"];
const GESTS: GestName[] = ["rest", "present", "chest", "shrug", "wave", "hips", "point", "clasp"];

export const CharacterSheet: React.FC = () => {
  const f = useCurrentFrame();
  const cast = [OTTO, LENA, BAKER, MIRA];
  return (
    <AbsoluteFill style={{ background: C.wallCream, fontFamily: FONT }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        {/* row 1: cast lineup, gestures */}
        {cast.map((d, i) => (
          <Character key={d.id} design={d} f={f + 200} x={260 + i * 460} y={500} scale={1.45}
            act={{ seed: i + 1, gest: [[0, GESTS[(i * 2 + Math.floor(f / 60)) % GESTS.length]]], expr: [[0, "earnest"]], talk: [[0, 9999]] }} />
        ))}
        {/* row 2: expression heads (Lena + Otto alternating) */}
        {EXPRS.map((e, i) => (
          <Character key={e} design={i % 2 ? OTTO : LENA} f={f + 400} x={130 + i * 236} y={i % 2 ? 1350 : 1215} scale={2.5} shadow={false}
            act={{ seed: 20 + i, expr: [[0, e]] }} />
        ))}
        {EXPRS.map((e, i) => (
          <text key={e} x={130 + i * 236} y={1062} textAnchor="middle" fontSize={26} fontWeight={900} fill={C.woodDeep}>{e}</text>
        ))}
      </svg>
    </AbsoluteFill>
  );
};
