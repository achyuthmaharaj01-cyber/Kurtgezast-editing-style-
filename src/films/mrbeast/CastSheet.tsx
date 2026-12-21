// Cast sheet for the MrBeast film (creative director gate 2): Jimmy's six eras and the supporting
// cast on the pill rig.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { FONT } from "../../style/tokens";
import { GestName, ExprName } from "../../components/character/types";
import { PillCharacter, PillDesign } from "../putin/rig";
import { CH } from "./palette";
import * as K from "./cast";

const Row: React.FC<{ f: number; list: [PillDesign, string][]; y: number; x0: number; dx: number; scale: number; seed: number; gest: GestName[]; expr: ExprName[] }> = ({ f, list, y, x0, dx, scale, seed, gest, expr }) => (
  <>
    {list.map(([d, name], i) => (
      <g key={d.id}>
        <PillCharacter d={d} f={f} x={x0 + i * dx} y={y} scale={d.child ? scale * 1.15 : scale}
          act={{ seed: seed + i, expr: [[0, expr[i % expr.length]]], gest: [[0, gest[i % gest.length]]], look: [[0, 0.2, 0]] }} />
        <text x={x0 + i * dx} y={y + 34} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={20} fill="#2A2730">{name}</text>
      </g>
    ))}
  </>
);

export const MrBeastCastSheet: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: CH.understood.cream }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <Row f={f} y={420} x0={170} dx={225} scale={1.0} seed={1}
          list={[[K.J1, "j1 ballplayer"], [K.J2, "j2 gamer"], [K.J2sick, "j2 sick"], [K.J3, "j3 grinder"], [K.J4, "j4 rising"], [K.J5, "j5 peak"], [K.J6, "j6 mogul"], [K.SUSAN, "susan"]]}
          gest={["fist", "type", "rest", "fold", "explainHi", "cheer", "rest", "clasp"]} expr={["earnest", "curious", "tired", "tired", "happy", "joy", "proud", "happy"]} />
        <Row f={f} y={760} x0={140} dx={205} scale={0.92} seed={20}
          list={[[K.CHANDLER, "chandler"], [K.AVA, "ava"], [K.REED, "reed"], [K.ROBER, "rober"], [K.PEWDS, "pewdiepie"], [K.HOUSENBOLD, "housenbold"], [K.DOCTOR, "doctor"], [K.COACH, "coach"], [K.MANONBENCH, "bench"]]}
          gest={["hold", "present", "explain", "point", "wave", "fold", "hold", "hips", "rest"]} expr={["happy", "happy", "earnest", "joy", "scheming", "neutral", "earnest", "neutral", "neutral"]} />
        <Row f={f} y={1050} x0={120} dx={190} scale={0.66} seed={40}
          list={[[K.CREW(0), "crew"], [K.CREW(1), "crew"], [K.CREW(2), "crew"], [K.CREW(3), "crew"], [K.CREW(4), "crew"], [K.CONTESTANT(0, 12), "bib"], [K.CONTESTANT(1, 47), "bib"], [K.CONTESTANT(2, 305), "bib"], [K.CONTESTANT(3, 456), "bib"], [K.CREW(5), "crew"]]}
          gest={["rest", "hold", "point", "carry", "wave", "rest", "cheer", "shrug", "fist", "rest"]} expr={["neutral", "happy", "curious", "earnest", "happy", "nervous", "joy", "nervous", "earnest", "neutral"]} />
      </svg>
    </AbsoluteFill>
  );
};
