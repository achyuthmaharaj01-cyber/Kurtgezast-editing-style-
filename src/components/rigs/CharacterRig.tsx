import React, { useMemo } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { lift, shade } from "../../style/color";
import type { CharacterDesign } from "../../style/cast";
import { PROPORTIONS } from "../../style/tokens";
import { poseAt, stepFrame, type ActingOptions, type Pose, type PoseKey } from "../../lib/acting";
import { ContactShadow, ShadedPath, TonalLine, circlePath, ellipsePath, roundRectPath } from "../primitives/Shaded";
import { Hand } from "./Hand";
import { Head } from "./Head";

/**
 * Parametric character rig (DESIGN_BIBLE §5 rig contract).
 * Local units: head height = 100, origin at the feet (y up is negative). `scale` = px per unit.
 *
 * Arms: two segments from the shoulder; angles in degrees, + = outward/up for both sides.
 * Elbow: extra forearm bend toward the body. Legs: + = outward. No visible joints; round caps.
 */
export type CharacterRigProps = {
  design: CharacterDesign;
  pose: Pose;
  x: number;
  y: number;
  scale: number;
  /** floor colour for the contact shadow; omit for no shadow */
  floor?: string;
  shadowSkew?: number;
};

const HH = 100;

export const CharacterRig: React.FC<CharacterRigProps> = ({ design, pose, x, y, scale, floor, shadowSkew = 0 }) => {
  const g = useMemo(() => geometry(design), [design]);
  const { w, T, chinY, shoulderY, hipY, sw, hipW, legW, armW, upperLen, foreLen, handSize } = g;
  const headCY = -T + HH / 2;

  const arm = (s: 1 | -1) => {
    const ang = s > 0 ? pose.leftArmAngle : pose.rightArmAngle;
    const elbow = s > 0 ? pose.leftElbow : pose.rightElbow;
    const hand = s > 0 ? pose.leftHand : pose.rightHand;
    const rotU = s * ang;
    const rotF = s * -elbow;
    const px = -s * (sw - armW * 0.55);
    const py = shoulderY + armW * 0.6;
    return (
      <g key={s} transform={`translate(${px} ${py}) rotate(${rotU})`}>
        <ShadedPath d={roundRectPath(-armW / 2, -armW / 2, armW, upperLen + armW, armW / 2)} fill={design.sleeves} rotation={rotU} />
        <g transform={`translate(0 ${upperLen}) rotate(${rotF})`}>
          <ShadedPath d={roundRectPath(-armW * 0.47, -armW * 0.47, armW * 0.94, foreLen + armW * 0.6, armW * 0.47)} fill={design.sleeves} rotation={rotU + rotF} />
          <TonalLine d={`M ${-armW * 0.45} ${foreLen - 1} L ${armW * 0.45} ${foreLen - 1}`} on={design.sleeves} width={2} />
          <g transform={`translate(0 ${foreLen})`}>
            <Hand pose={hand} size={handSize} skin={design.skin} side={s} rotation={rotU + rotF} />
          </g>
        </g>
      </g>
    );
  };

  const leg = (s: 1 | -1) => {
    const ang = s > 0 ? pose.leftLegAngle : pose.rightLegAngle;
    const lx = -s * hipW * 0.42;
    const len = -hipY - 6;
    return (
      <g key={s} transform={`translate(${lx} ${hipY}) rotate(${s * ang})`}>
        <ShadedPath d={roundRectPath(-legW / 2, -6, legW, len + 6, legW * 0.4)} fill={design.legs} rotation={s * ang} />
        <ShadedPath d={ellipsePath(-s * 3, len + 1, legW * 0.95, legW * 0.5)} fill={design.shoes} rotation={s * ang} />
      </g>
    );
  };

  const torso = () => {
    const top = shoulderY;
    if (design.coat) {
      const hem = -design.coat.hemFraction * T;
      const hemW = sw * 1.32;
      const d = `M ${-sw + 14} ${top} L ${sw - 14} ${top} Q ${sw} ${top} ${sw} ${top + 16} L ${hemW} ${hem - 6} Q ${hemW} ${hem} ${hemW - 8} ${hem} L ${-hemW + 8} ${hem} Q ${-hemW} ${hem} ${-hemW} ${hem - 6} L ${-sw} ${top + 16} Q ${-sw} ${top} ${-sw + 14} ${top} Z`;
      const coat = design.coat.color;
      return (
        <g>
          <ShadedPath d={d} fill={coat} />
          {design.under && <ShadedPath d={`M ${-w * 0.16} ${top - 2} L ${w * 0.16} ${top - 2} L 0 ${top + 30} Z`} fill={design.under} depth={0.5} />}
          <ShadedPath d={`M ${-w * 0.2} ${top - 3} L ${-w * 0.02} ${top + 34} L ${-w * 0.08} ${top + 40} L ${-w * 0.3} ${top + 6} Z`} fill={lift(coat, 4)} depth={0.6} />
          <ShadedPath d={`M ${w * 0.2} ${top - 3} L ${w * 0.02} ${top + 34} L ${w * 0.08} ${top + 40} L ${w * 0.3} ${top + 6} Z`} fill={shade(coat, 0.9)} depth={0.6} />
          <TonalLine d={`M 0 ${top + 36} L ${hemW * 0.04} ${hem - 2}`} on={coat} />
          {[0, 1, 2, 3].map((i) => (
            <ShadedPath key={i} d={circlePath(w * 0.07, top + 50 + i * ((hem - top - 70) / 3), 3.4)} fill={shade(coat, 0.7)} depth={0.5} />
          ))}
          <TonalLine d={`M ${-sw * 0.85} ${top + 70} Q ${-sw * 0.6} ${(top + hem) / 2} ${-hemW * 0.7} ${hem - 4}`} on={coat} scale={0.88} width={2} />
          <TonalLine d={`M ${sw * 0.7} ${top + 90} L ${hemW * 0.62} ${hem - 4}`} on={coat} scale={0.88} width={2} />
        </g>
      );
    }
    const hem = hipY + 8;
    const d = `M ${-sw + 13} ${top} L ${sw - 13} ${top} Q ${sw} ${top} ${sw} ${top + 15} L ${hipW} ${hem - 6} Q ${hipW} ${hem} ${hipW - 7} ${hem} L ${-hipW + 7} ${hem} Q ${-hipW} ${hem} ${-hipW} ${hem - 6} L ${-sw} ${top + 15} Q ${-sw} ${top} ${-sw + 13} ${top} Z`;
    const top_ = design.top;
    return (
      <g>
        <ShadedPath d={d} fill={top_} />
        {design.under && (
          <>
            <ShadedPath d={`M ${-w * 0.13} ${top - 1} L ${w * 0.13} ${top - 1} L ${w * 0.1} ${hem} L ${-w * 0.1} ${hem} Z`} fill={design.under} depth={0.5} />
            {/* collar points */}
            <ShadedPath d={`M ${-w * 0.16} ${top - 2} L 0 ${top + 4} L ${-w * 0.1} ${top + 13} Z`} fill={lift(design.under ?? design.top, 3)} depth={0.4} />
            <ShadedPath d={`M ${w * 0.16} ${top - 2} L 0 ${top + 4} L ${w * 0.1} ${top + 13} Z`} fill={shade(design.under ?? design.top, 0.93)} depth={0.4} />
            {[0, 1, 2].map((i) => (
              <ShadedPath key={i} d={circlePath(0, top + 24 + i * ((hem - top - 34) / 2), 2.2)} fill={shade(design.under ?? design.top, 0.75)} depth={0.4} />
            ))}
          </>
        )}
        <TonalLine d={`M ${-w * 0.13} ${top} L ${-w * 0.1} ${hem - 1}`} on={top_} scale={0.78} width={2.2} />
        <TonalLine d={`M ${w * 0.13} ${top} L ${w * 0.1} ${hem - 1}`} on={top_} scale={0.78} width={2.2} />
        <TonalLine d={`M ${-hipW + 4} ${hem - 9} L ${-w * 0.12} ${hem - 9}`} on={top_} scale={0.85} width={2} />
        <TonalLine d={`M ${w * 0.12} ${hem - 9} L ${hipW - 4} ${hem - 9}`} on={top_} scale={0.85} width={2} />
      </g>
    );
  };

  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      {floor && <ContactShadow cx={0} cy={0} rx={sw * 1.25} floor={floor} skew={shadowSkew} />}
      <g transform={`translate(0 ${pose.bodyY})`}>
        {leg(1)}
        {leg(-1)}
        <g transform={`rotate(${pose.lean} 0 ${hipY})`}>
          <ShadedPath d={roundRectPath(-w * 0.13, chinY - 14, w * 0.26, shoulderY - chinY + 22, 6)} fill={shade(design.skin, 0.9)} depth={0.6} />
          {torso()}
          <g transform={`rotate(${pose.headTilt} 0 ${chinY - 4}) translate(0 ${headCY})`}>
            <Head design={design} pose={pose} />
          </g>
          {arm(1)}
          {arm(-1)}
        </g>
      </g>
    </g>
  );
};

export function geometry(design: CharacterDesign) {
  const w = design.headWidth * HH;
  const T = design.heightHeads * HH;
  const child = design.build === "child";
  const chinY = -T + HH;
  const shoulderY = chinY + (child ? 2 : 4);
  const legShare = (PROPORTIONS.legShareOfHeight[0] + PROPORTIONS.legShareOfHeight[1]) / 2;
  const hipY = -legShare * T;
  const sw = ((child ? PROPORTIONS.shoulderToHeadWidth.child : PROPORTIONS.shoulderToHeadWidth.adult) * w) / 2;
  const armLen = (hipY - shoulderY) * 0.95 + (child ? 16 : 14);
  return {
    w,
    T,
    chinY,
    shoulderY,
    hipY,
    sw,
    hipW: sw * (child ? 0.9 : 0.95),
    legW: child ? 15 : 16,
    armW: child ? 15 : 16,
    upperLen: armLen * 0.52,
    foreLen: armLen * 0.44,
    handSize: PROPORTIONS.handOfHeadWidth * w,
  };
}

/** Evaluate a pose timeline on twos (characters step every 5 f; camera stays on ones). */
export const useActing = (keys: PoseKey[], opts: ActingOptions & { extra?: (f: number) => Partial<Pose> } = {}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f = stepFrame(frame);
  const p = poseAt(keys, f, { fps, ...opts });
  if (opts.extra) {
    const e = opts.extra(f);
    for (const [k, v] of Object.entries(e)) {
      if (typeof v === "number") (p as Record<string, unknown>)[k] = ((p as Record<string, unknown>)[k] as number) + v;
    }
  }
  return p;
};
