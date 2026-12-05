import React, { useMemo } from "react";
import { lift, mixLab, shade } from "../../style/color";
import type { CharacterDesign } from "../../style/cast";
import { CHARACTER, PROPORTIONS } from "../../style/tokens";
import type { MoodKey, Pose } from "../../lib/acting";
import { useSvgId } from "../primitives/light";
import { ShadedPath, TonalLine, circlePath, ellipsePath, polyPath, roundRectPath } from "../primitives/Shaded";

/**
 * Head in local units: origin at the head centre, head height 100, width = design.headWidth × 100.
 * Front view with a replacement 3/4 turn (features shift; far ear hides).
 * Measured construction (AUDIT §3): fused eye whites spanning 0.87 of head width centred at 54 %,
 * iris = 1/3 of the eye, no nose in front view, mouth at 84 %, small C ears at eye level.
 */

type Lid = { top?: [number, number]; bottom?: number; underLines?: boolean };
type MoodSpec = {
  lid: Lid;
  brow: { lift: number; inner: number; liftR?: number };
  mouth: "flat" | "smile" | "frown" | "wobble" | "small" | "o" | "laugh" | "grit";
  dots?: boolean;
};

/** Replacement face sets. top lid = [outer, inner] coverage as a fraction of eye height. */
export const MOODS_FACE: Record<MoodKey, MoodSpec> = {
  neutral: { lid: { top: [0.1, 0.1] }, brow: { lift: 0, inner: 0 }, mouth: "flat" },
  smile: { lid: { top: [0.08, 0.08], bottom: 0.2 }, brow: { lift: 2, inner: 2 }, mouth: "smile" },
  laugh: { lid: { bottom: 0.34 }, brow: { lift: 4, inner: 4 }, mouth: "laugh" },
  worried: { lid: { top: [0.36, 0.1], underLines: true }, brow: { lift: 3, inner: 18 }, mouth: "wobble" },
  sad: { lid: { top: [0.44, 0.28] }, brow: { lift: 1, inner: 14 }, mouth: "frown" },
  angry: { lid: { top: [0.1, 0.42], underLines: true }, brow: { lift: -4, inner: -20 }, mouth: "frown" },
  determined: { lid: { top: [0.16, 0.3] }, brow: { lift: -2, inner: -10 }, mouth: "flat" },
  shock: { lid: {}, brow: { lift: 8, inner: 6 }, mouth: "o", dots: true },
  fear: { lid: { underLines: true }, brow: { lift: 6, inner: 20 }, mouth: "grit", dots: true },
  curious: { lid: { top: [0.12, 0.12] }, brow: { lift: 1, inner: 0, liftR: 8 }, mouth: "small" },
};

const HH = 100;

export const Head: React.FC<{ design: CharacterDesign; pose: Pose }> = ({ design, pose }) => {
  const w = design.headWidth * HH;
  const t = Math.max(-1, Math.min(1, pose.turn));
  const fx = t * 0.12 * w; // feature shift for the 3/4 replacement
  const clipId = useSvgId("eye");
  const skin = design.skin;
  const spec = MOODS_FACE[pose.mood];

  const c = useMemo(
    () => ({
      lidLine: shade(skin, 0.6),
      lidFill: shade(skin, 0.96, 0, 1),
      mouthLine: mixLab(CHARACTER.pupil, CHARACTER.mouthInterior, 0.35),
      tongue: lift(CHARACTER.mouthInterior, 18, 1),
      lens: lift(CHARACTER.irisBlueGrey, 22),
    }),
    [skin],
  );

  // ---- geometry
  const r = (PROPORTIONS.eyes.eachOfHeadWidth / 2) * w;
  const ex = (PROPORTIONS.eyes.spanOfHeadWidth / 2) * w - r;
  const ey = PROPORTIONS.eyes.centreY * HH - HH / 2;
  const my = PROPORTIONS.mouthY * HH - HH / 2;
  const eyes = [
    { cx: -ex + fx, s: 1 + 0.05 * t, side: -1 },
    { cx: ex + fx, s: 1 - 0.09 * t, side: 1 },
  ].map((e) => ({ ...e, r: r * e.s }));
  const ir = (r * 2 * PROPORTIONS.eyes.irisOfEye) / 2;

  const headD = `M ${-0.5 * w} -6 C ${-0.5 * w} -44 ${-0.33 * w} -50 0 -50 C ${0.33 * w} -50 ${0.5 * w} -44 ${0.5 * w} -6 C ${0.5 * w} 28 ${0.37 * w} 50 0 50 C ${-0.37 * w} 50 ${-0.5 * w} 28 ${-0.5 * w} -6 Z`;
  const earR = 10.5;
  const ears = [-1, 1]
    .map((s) => ({ s, x: s * (0.5 * w - 2) + fx * 0.35, hidden: t !== 0 && Math.sign(t) === s }))
    .filter((e) => !e.hidden);

  const eyeUnion = eyes.map((e) => circlePath(e.cx, ey, e.r)).join(" ");
  const closed = pose.blinkState > 0.5;

  // ---- pupils
  const travelX = r - ir - 2.5;
  const travelY = (r - ir - 2.5) * 0.75;
  const tx = Math.max(-1, Math.min(1, pose.eyeTarget.x + t * 0.35));
  const ty = Math.max(-1, Math.min(1, pose.eyeTarget.y));

  // ---- lids
  const lidShape = (e: (typeof eyes)[number]) => {
    const out: React.ReactNode[] = [];
    const top = ey - e.r;
    const d = 2 * e.r;
    const inner = -e.side; // inner corner is toward the face centre
    if (spec.lid.top) {
      const [o, i] = spec.lid.top;
      const xo = e.cx + e.side * e.r * 1.05;
      const xi = e.cx + inner * e.r * 1.05;
      const yo = top + o * d;
      const yi = top + i * d;
      out.push(
        <path key="lt" d={polyPath([[xo, top - 10], [xi, top - 10], [xi, yi], [xo, yo]])} fill={c.lidFill} />,
        <TonalLine key="ltl" d={`M ${xo} ${yo} L ${xi} ${yi}`} on={skin} scale={0.6} width={3} />,
      );
    }
    if (spec.lid.bottom) {
      const yb = ey + e.r - spec.lid.bottom * d;
      out.push(
        <path
          key="lb"
          d={`M ${e.cx - e.r * 1.1} ${ey + e.r + 4} L ${e.cx - e.r * 1.1} ${yb + 4} Q ${e.cx} ${yb - 5} ${e.cx + e.r * 1.1} ${yb + 4} L ${e.cx + e.r * 1.1} ${ey + e.r + 4} Z`}
          fill={c.lidFill}
        />,
        <TonalLine key="lbl" d={`M ${e.cx - e.r * 0.85} ${yb + 2} Q ${e.cx} ${yb - 5} ${e.cx + e.r * 0.85} ${yb + 2}`} on={skin} scale={0.68} width={2.5} />,
      );
    }
    return out;
  };

  // ---- brows
  const brow = (e: (typeof eyes)[number]) => {
    const L = e.r * 1.35;
    const th = 6.2;
    const lift_ = e.side > 0 && spec.brow.liftR !== undefined ? spec.brow.liftR : spec.brow.lift;
    const cy = ey - e.r - 5 - lift_;
    const cx = e.cx + -e.side * e.r * 0.08;
    // bean, thicker at the inner end
    const d = `M ${-L / 2} ${th * 0.25} Q ${-L * 0.05} ${-th * 1.05} ${L / 2} ${-th * 0.45} Q ${L / 2 + th * 0.45} ${th * 0.2} ${L / 2 - th * 0.15} ${th * 0.6} Q ${-L * 0.05} ${-th * 0.05} ${-L / 2 + th * 0.1} ${th * 0.7} Z`;
    // inner end rises with +inner
    const rot = e.side < 0 ? -spec.brow.inner : spec.brow.inner;
    const flip = e.side < 0 ? 1 : -1; // thick end toward the centre
    return (
      <g key={`b${e.side}`} transform={`translate(${cx} ${cy}) rotate(${rot}) scale(${flip} 1)`}>
        <ShadedPath d={d} fill={design.brow} depth={0.4} />
      </g>
    );
  };

  // ---- mouth
  const mouth = () => {
    const mw = 0.3 * w;
    const x = fx * 1.1;
    const g = (node: React.ReactNode) => <g transform={`translate(${x} ${my})`}>{node}</g>;
    const crescent = (d: string) => g(<ShadedPath d={d} fill={c.mouthLine} depth={0.3} />);
    switch (spec.mouth) {
      case "flat":
        return crescent(`M ${-mw / 2} 0 Q 0 1 ${mw / 2} 0 Q 0 7 ${-mw / 2} 0 Z`);
      case "smile":
        return crescent(`M ${-mw / 2} -3 Q 0 7 ${mw / 2} -3 Q 0 14 ${-mw / 2} -3 Z`);
      case "frown":
        return crescent(`M ${-mw / 2} 4 Q 0 -6 ${mw / 2} 4 Q 0 0 ${-mw / 2} 4 Z`);
      case "wobble":
        return crescent(`M ${-mw * 0.38} 3 Q ${-mw * 0.15} -3 0 1 Q ${mw * 0.15} -3 ${mw * 0.38} 3 Q ${mw * 0.15} 1 0 4.5 Q ${-mw * 0.15} 1 ${-mw * 0.38} 3 Z`);
      case "small":
        return crescent(`M ${-mw * 0.22} 0 Q 0 1 ${mw * 0.22} 0 Q 0 5 ${-mw * 0.22} 0 Z`);
      case "o":
        return g(
          <>
            <ShadedPath d={ellipsePath(0, 2, 4.8, 6.4)} fill={CHARACTER.mouthInterior} depth={0.5} />
            <ShadedPath d={ellipsePath(0, 5.5, 2.8, 2)} fill={c.tongue} depth={0.4} />
          </>,
        );
      case "laugh": {
        const outer = `M ${-mw * 0.58} -3 Q 0 -6 ${mw * 0.58} -3 Q ${mw * 0.5} 17 0 18 Q ${-mw * 0.5} 17 ${-mw * 0.58} -3 Z`;
        return g(
          <>
            <ShadedPath d={outer} fill={CHARACTER.mouthInterior} depth={0.5} />
            <ShadedPath d={`M ${-mw * 0.5} -3.4 Q 0 -6 ${mw * 0.5} -3.4 L ${mw * 0.46} 1.5 Q 0 0 ${-mw * 0.46} 1.5 Z`} fill={CHARACTER.teeth} depth={0.3} />
            <ShadedPath d={ellipsePath(0, 12.5, mw * 0.26, 4.5)} fill={c.tongue} depth={0.4} />
          </>,
        );
      }
      case "grit": {
        const ww = mw * 1.1;
        return g(
          <>
            <ShadedPath d={roundRectPath(-ww / 2, -5, ww, 11, 5)} fill={c.mouthLine} depth={0.3} />
            <ShadedPath d={roundRectPath(-ww / 2 + 2, -3.2, ww - 4, 7.4, 3.5)} fill={CHARACTER.teeth} depth={0.3} />
            {[-0.3, -0.1, 0.1, 0.3].map((k) => (
              <TonalLine key={k} d={`M ${k * ww} -3 L ${k * ww} 4`} on={CHARACTER.teeth} scale={0.7} width={1.4} />
            ))}
            <TonalLine d={`M ${-ww / 2 + 3} 0.5 L ${ww / 2 - 3} 0.5`} on={CHARACTER.teeth} scale={0.75} width={1.2} />
          </>,
        );
      }
    }
  };

  // ---- hair
  const hair = useMemo(() => buildHair(design, w), [design, w]);

  return (
    <g>
      {hair.back && <ShadedPath d={hair.back} fill={design.hair.color} />}
      {ears.map((e) => (
        <g key={e.s}>
          <ShadedPath d={`M ${e.x} ${ey - earR + 2} A ${earR} ${earR} 0 0 ${e.s > 0 ? 1 : 0} ${e.x} ${ey + earR + 2} Z`} fill={skin} />
          <TonalLine d={`M ${e.x + e.s * 2} ${ey - 4} Q ${e.x + e.s * 7} ${ey + 2} ${e.x + e.s * 2} ${ey + 8}`} on={skin} scale={0.72} width={2.4} />
        </g>
      ))}
      <ShadedPath d={headD} fill={skin} />
      {hair.front && <ShadedPath d={hair.front} fill={design.hair.color} />}
      {hair.strands.map((d, i) => (
        <TonalLine key={i} d={d} on={design.hair.color} lighter width={2.4} />
      ))}
      {design.accessory === "goggles" && (
        <Goggles w={w} fx={fx} rim={design.accessoryColor ?? CHARACTER.cloth.rust} lens={c.lens} band={shade(design.hair.color, 0.75)} />
      )}

      {/* eyes */}
      <defs>
        <clipPath id={clipId}>
          <path d={eyeUnion} />
        </clipPath>
      </defs>
      {!closed ? (
        <>
          <ShadedPath d={eyeUnion} fill={CHARACTER.eyeWhite} depth={0.45} light={{ x: 0, y: -1 }} />
          <g clipPath={`url(#${clipId})`}>
            {eyes.map((e) => {
              const px = e.cx + tx * travelX * e.s - e.side * r * 0.12;
              const py = ey + ty * travelY * e.s;
              return spec.dots ? (
                <ShadedPath key={e.side} d={circlePath(px, py, ir * 0.42)} fill={CHARACTER.pupil} depth={0.3} />
              ) : (
                <g key={e.side}>
                  <ShadedPath d={circlePath(px, py, ir * e.s)} fill={design.iris} depth={0.8} light={{ x: 0, y: 1 }} />
                  <ShadedPath d={circlePath(px, py, ir * 0.58 * e.s)} fill={CHARACTER.pupil} depth={0.3} />
                  <path d={circlePath(px - ir * 0.32, py - ir * 0.36, ir * 0.22)} fill={CHARACTER.specular} />
                </g>
              );
            })}
            {eyes.map((e) => (
              <g key={`l${e.side}`}>{lidShape(e)}</g>
            ))}
          </g>
          {spec.lid.underLines &&
            eyes.map((e) => (
              <TonalLine key={`u${e.side}`} d={`M ${e.cx - e.r * 0.6} ${ey + e.r + 3.5} Q ${e.cx} ${ey + e.r + 6.5} ${e.cx + e.r * 0.6} ${ey + e.r + 3.5}`} on={skin} scale={0.8} width={2} />
            ))}
        </>
      ) : (
        <>
          <ShadedPath d={eyeUnion} fill={c.lidFill} depth={0.5} />
          {eyes.map((e) => (
            <TonalLine key={e.side} d={`M ${e.cx - e.r * 0.82} ${ey + 1} Q ${e.cx} ${ey + e.r * 0.42} ${e.cx + e.r * 0.82} ${ey + 1}`} on={skin} scale={0.5} width={3.2} />
          ))}
        </>
      )}
      {design.accessory === "glasses" &&
        eyes.map((e) => (
          <path key={`g${e.side}`} d={circlePath(e.cx, ey, e.r + 3)} fill="none" stroke={design.accessoryColor} strokeWidth={3.2} />
        ))}
      {design.accessory === "glasses" && (
        <path d={`M ${eyes[0].cx + eyes[0].r + 2} ${ey - 4} Q ${(eyes[0].cx + eyes[1].cx) / 2} ${ey - 8} ${eyes[1].cx - eyes[1].r - 2} ${ey - 4}`} fill="none" stroke={design.accessoryColor} strokeWidth={3} />
      )}
      {eyes.map((e) => brow(e))}
      {t !== 0 && (
        // tiny nose bump only in 3/4
        <ShadedPath d={`M ${fx * 1.9 + t * 5} ${ey + r + 2} q ${t * 7} 5 0 10 z`} fill={shade(skin, 0.92)} depth={1.2} />
      )}
      {mouth()}
    </g>
  );
};

const Goggles: React.FC<{ w: number; fx: number; rim: string; lens: string; band: string }> = ({ w, fx, rim, lens, band }) => {
  const y = -35;
  const lr = 0.13 * w;
  return (
    <g>
      <ShadedPath d={`M ${-0.52 * w} ${y + 2} Q 0 ${y - 6} ${0.52 * w} ${y + 2} L ${0.52 * w} ${y + 9} Q 0 ${y + 1} ${-0.52 * w} ${y + 9} Z`} fill={band} depth={0.5} />
      {[-1, 1].map((s) => {
        const cx = s * 0.18 * w + fx * 0.8;
        return (
          <g key={s}>
            <ShadedPath d={circlePath(cx, y, lr)} fill={rim} />
            <ShadedPath d={circlePath(cx, y, lr * 0.7)} fill={lens} depth={0.7} light={{ x: 0.3, y: 1 }} />
            <TonalLine d={`M ${cx - lr * 0.45} ${y - lr * 0.15} Q ${cx - lr * 0.3} ${y - lr * 0.45} ${cx} ${y - lr * 0.5}`} on={lens} lighter width={2} />
          </g>
        );
      })}
    </g>
  );
};

function buildHair(design: CharacterDesign, w: number): { back?: string; front?: string; strands: string[] } {
  const hw = 0.5 * w;
  switch (design.hair.style) {
    case "tuft": {
      // messy crown of soft spikes + an uneven fringe above the brows
      const pts: [number, number][] = [[-hw - 2, -4]];
      const n = 11;
      for (let i = 0; i <= n; i++) {
        const a = Math.PI * (1.0 + i / n);
        const rad = i % 2 === 0 ? 1.0 : 1.16;
        pts.push([Math.cos(a) * (hw + 4) * rad, -16 + Math.sin(a) * 40 * rad]);
      }
      pts.push([hw + 2, -4]);
      const fringe: [number, number][] = [
        [hw - 1, -14], [0.36 * w, -27], [0.26 * w, -23], [0.12 * w, -31], [0.0, -25], [-0.14 * w, -32],
        [-0.26 * w, -24], [-0.38 * w, -29], [-hw + 1, -16],
      ];
      const all = [...pts, ...fringe];
      // soften: quadratic through midpoints
      let d = "";
      for (let i = 0; i < all.length; i++) {
        const p = all[i];
        const q = all[(i + 1) % all.length];
        const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
        d += i === 0 ? `M ${m[0]} ${m[1]}` : ` Q ${p[0]} ${p[1]} ${m[0]} ${m[1]}`;
      }
      const p0 = all[0];
      const m0 = [(p0[0] + all[1][0]) / 2, (p0[1] + all[1][1]) / 2];
      d += ` Q ${p0[0]} ${p0[1]} ${m0[0]} ${m0[1]} Z`;
      return {
        front: d,
        strands: [`M ${-0.3 * w} -44 Q ${-0.12 * w} -52 ${0.05 * w} -47`, `M ${0.1 * w} -40 Q ${0.26 * w} -45 ${0.34 * w} -38`],
      };
    }
    case "bun":
      return {
        back: circlePath(0, -58, 15),
        front: `M ${-hw - 1} -2 C ${-hw - 3} -40 ${-0.3 * w} -54 0 -54 C ${0.3 * w} -54 ${hw + 3} -40 ${hw + 1} -2 C ${hw - 4} -18 ${0.32 * w} -30 ${0.04 * w} -31 L 0 -36 L ${-0.04 * w} -31 C ${-0.32 * w} -30 ${-hw + 4} -18 ${-hw - 1} -2 Z`,
        strands: [`M ${-0.05 * w} -50 Q ${-0.3 * w} -46 ${-0.42 * w} -22`, `M ${0.05 * w} -50 Q ${0.3 * w} -46 ${0.42 * w} -22`, `M -9 -64 Q 0 -70 9 -64`],
      };
    case "crop":
      return {
        front: `M ${-hw - 1} -6 C ${-hw - 2} -44 ${-0.3 * w} -53 0 -53 C ${0.3 * w} -53 ${hw + 2} -44 ${hw + 1} -6 C ${hw - 4} -22 ${0.3 * w} -32 0 -32 C ${-0.3 * w} -32 ${-hw + 4} -22 ${-hw - 1} -6 Z`,
        strands: [`M ${-0.2 * w} -46 Q 0 -50 ${0.2 * w} -46`],
      };
    case "bald":
      return { strands: [] };
  }
}
