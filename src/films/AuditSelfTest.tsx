// Regression test for the overlap audit (src/components/OverlapAudit.tsx). One case per frame:
//   node scripts/audit.mjs AuditSelfTest out/audit_selftest.json 1 0 7 1
// must flag exactly frames 0, 3, 4, 6 and 7.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { OverlapAudit } from "../components/OverlapAudit";

const T: React.FC<{ x: number; y: number; s?: string; o?: number }> = ({ x, y, s = "overlap", o = 1 }) => (
  <text x={x} y={y} fontSize={90} fontFamily="Poppins" fontWeight={700} fill="#222" opacity={o}>{s}</text>
);

const cases: Record<number, { moving?: boolean; node: React.ReactNode }> = {
  0: { node: <g><T x={600} y={500} s="first" /><T x={640} y={520} s="second" /></g> }, // flag: text over text
  1: { node: <g><clipPath id="st-c"><rect x={600} y={400} width={400} height={130} /></clipPath><g clipPath="url(#st-c)"><T x={620} y={500} s="1951" /><T x={620} y={640} s="1952" /></g><T x={620} y={620} s="terms" /></g> }, // ok: rolled-out digit is clipped away
  2: { node: <g><T x={620} y={500} s="1952" /><rect x={580} y={380} width={460} height={180} fill="#EEE" /><T x={620} y={500} s="1951" /></g> }, // ok: card on top hides the old year
  3: { node: <g><g data-head="1"><circle cx={800} cy={500} r={120} fill="#E8B" /></g><T x={700} y={520} s="name" /></g> }, // flag: text over a head
  4: { node: <g data-overlay="1"><T x={1760} y={300} s="caption" /></g> }, // flag: overlay text cut by the edge
  5: { moving: true, node: <T x={1820} y={300} s="sign" /> }, // ok: world text sliding off while the camera moves
  6: { moving: false, node: <T x={1820} y={300} s="sign" /> }, // flag: world text cut on a still frame
  7: { node: <g><T x={600} y={500} s="before" o={0.5} /><T x={610} y={505} s="after" o={0.5} /></g> }, // flag: two words crossfading in one place
};

export const AuditSelfTest: React.FC = () => {
  const f = useCurrentFrame();
  const c = cases[f] ?? cases[0];
  return (
    <AbsoluteFill style={{ background: "#F4F1EA" }} data-cam-moving={c.moving ? "1" : "0"}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">{c.node}</svg>
      <OverlapAudit />
    </AbsoluteFill>
  );
};
