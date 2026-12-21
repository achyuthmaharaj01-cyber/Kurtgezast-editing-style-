// Prop sheet for the MrBeast film (engine check): the odometer, calendar, check, price tag,
// screens, flywheel, crown, bell and cash.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { CH, P } from "./palette";
import { BellButton, Calendar, CashStack, Check, Confetti, Crown, Flywheel, GlassCase, Laptop, Monitor, Odometer, Phone, PlayCard, PriceTag, ProgressBar, roll } from "./props";
import { PoleFlag } from "../putin/flags";

export const MrBeastProps: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: CH.hook.indigo }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <g transform="translate(700,150) scale(0.62)">
          <Odometer id="od" value={roll(f, 0, 150, 0, 525000000)} digits={9} />
        </g>
        <g transform="translate(1600,60) scale(0.7)">
          <Calendar lines={["february", "2012"]} />
        </g>
        <g transform="translate(330,170) scale(0.55)">
          <Check amount="$10,000" memo="paycheck" strike={1} replace="budget" write={1} />
        </g>
        <g transform="translate(330,400) scale(0.7)">
          <PriceTag text="$3,000,000 - $4,000,000" w={520} />
        </g>
        <g transform="translate(900,560) scale(0.8)">
          <Laptop id="lap" crack={f > 60 ? 1 : 0}>
            <g transform="translate(0,-90)"><PlayCard w={200} h={112} /></g>
          </Laptop>
        </g>
        <g transform="translate(1300,640) scale(0.6)">
          <Monitor id="mon"><ProgressBar w={300} p={0.6} /></Monitor>
        </g>
        <g transform="translate(1700,520) scale(0.5)">
          <Phone id="ph"><g transform="translate(0,-120)"><PlayCard w={240} h={135} bars avatar /></g></Phone>
        </g>
        <g transform="translate(420,800) scale(0.55)">
          <Flywheel ang={f * 2} labels={["deal", "stunt", "views", "bigger deal"]} />
        </g>
        <g transform="translate(980,960)">
          <GlassCase><g transform="translate(0,-90)"><Crown glint={1} /></g></GlassCase>
        </g>
        <g transform="translate(1350,930)"><BellButton ring={1} f={f} s={0.8} /></g>
        <g transform="translate(1650,1000)"><CashStack /></g>
        <PoleFlag id="us" x={1500} y={300} f={f} />
        <PoleFlag id="in" x={1600} y={300} f={f} />
        <PoleFlag id="gh" x={1700} y={300} f={f} />
        <PoleFlag id="se" x={1800} y={300} f={f} />
        <Confetti f={f} t0={0} n={60} />
        <rect x={0} y={0} width={4} height={4} fill={P.gold} />
      </svg>
    </AbsoluteFill>
  );
};
