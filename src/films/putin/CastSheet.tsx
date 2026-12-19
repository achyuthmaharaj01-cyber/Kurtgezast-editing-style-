// Cast sheet for the Putin film (creative director gate 2): the eight Putin eras and the
// supporting cast on the pill rig.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { FONT } from "../../style/tokens";
import { GestName, ExprName } from "../../components/character/types";
import { PillCharacter, PillDesign } from "./rig";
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

export const PutinCastSheet: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: CH.origin.cream }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <Row f={f} y={390} x0={110} dx={212} scale={0.98} seed={1}
          list={[[K.P1, "p1 boy"], [K.P1coat, "p1 winter"], [K.P2, "p2 judo"], [K.P3, "p3 student"], [K.P4, "p4 dresden"], [K.P5, "p5 city hall"], [K.P6, "p6 1999"], [K.P7, "p7 2008"], [K.P8, "p8 2024"]]}
          gest={["wave", "rest", "fist", "hold", "fold", "explain", "rest", "present", "fold"]} expr={["happy", "curious", "earnest", "neutral", "neutral", "earnest", "neutral", "proud", "scheming"]} />
        <Row f={f} y={730} x0={110} dx={212} scale={0.9} seed={20}
          list={[[K.FATHER, "father"], [K.MOTHER, "mother"], [K.SOBCHAK, "sobchak"], [K.YELTSIN, "yeltsin"], [K.YELTSIN_FRAIL, "yeltsin 1999"], [K.KHODORKOVSKY, "khodorkovsky"], [K.MEDVEDEV, "medvedev"], [K.YANUKOVYCH, "yanukovych"], [K.PRIGOZHIN, "prigozhin"]]}
          gest={["rest", "clasp", "explainHi", "cheer", "rest", "explain", "present", "shrug", "fist"]} expr={["tired", "sad", "happy", "joy", "tired", "earnest", "happy", "nervous", "angry"]} />
        <Row f={f} y={1045} x0={95} dx={160} scale={0.72} seed={40}
          list={[[K.STALIN, "stalin"], [K.NAVALNY, "navalny"], [K.KHODORKOVSKY_PRISON, "prison"], [K.FATHER_SOLDIER, "1941"], [K.STASI, "stasi"], [K.COMMANDER, "officer"], [K.OLIG1, "olig 1"], [K.OLIG2, "olig 2"], [K.OLIG3, "olig 3"], [K.SOLDIER, "soldier"], [K.JOURNALIST, "reporter"], [K.VOTER(0), "voter"]]}
          gest={["rest", "wave", "rest", "rest", "fold", "hips", "hold", "present", "shrug", "rest", "hold", "rest"]} expr={["neutral", "happy", "tired", "earnest", "neutral", "angry", "proud", "scheming", "nervous", "neutral", "curious", "neutral"]} />
      </svg>
    </AbsoluteFill>
  );
};
