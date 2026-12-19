// Cast sheet for the Elon Musk film (critic rubric section A).
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, W, H } from "../../style/tokens";
import { Character } from "../../components/character/Character";
import { GestName } from "../../components/character/types";
import * as K from "./cast";

export const ElonCastSheet: React.FC = () => {
  const f = useCurrentFrame();
  const row1 = [K.ELON_KID, K.ELON_KID_HOME, K.ELON_TEEN, K.ELON_COLLEGE, K.ELON_WORK, K.ELON_90S, K.ELON_EXEC, K.ELON_00S, K.ELON_TEE, K.ELON];
  const row2 = [K.KIMBAL, K.MOTHER, K.FATHER, K.VANCE, K.THIEL, K.LEVCHIN, K.EBERHARD, K.TARPENNING, K.TRUMP];
  const row3 = Object.values(K.EX).slice(0, 13);
  const row4 = Object.values(K.EX).slice(13);
  const g: GestName[] = ["rest", "explain", "present", "chest", "hips", "fold", "explainHi", "think", "shrug"];
  return (
    <AbsoluteFill style={{ background: C.wallCream }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        {row1.map((d, i) => (
          <Character key={d.id} design={d} f={f} x={110 + i * 190} y={300} scale={d.kind === "child" ? 0.9 : 0.78}
            act={{ seed: i + 1, expr: [[0, i % 2 ? "happy" : "earnest"]], gest: [[0, g[i % g.length]]] }} />
        ))}
        {row2.map((d, i) => (
          <Character key={d.id} design={d} f={f} x={120 + i * 210} y={570} scale={0.78}
            act={{ seed: 20 + i, expr: [[0, i % 3 ? "neutral" : "proud"]], gest: [[0, g[(i + 3) % g.length]]] }} />
        ))}
        {row3.map((d, i) => (
          <Character key={d.id} design={d} f={f} x={80 + i * 147} y={820} scale={0.62}
            act={{ seed: 40 + i, expr: [[0, "happy"]], gest: [[0, "rest"]] }} />
        ))}
        {row4.map((d, i) => (
          <Character key={d.id} design={d} f={f} x={80 + i * 147} y={1070} scale={d.kind === "child" ? 0.7 : 0.62}
            act={{ seed: 60 + i, expr: [[0, "neutral"]], gest: [[0, "rest"]] }} />
        ))}
      </svg>
    </AbsoluteFill>
  );
};

import { Rocket, Plume, Billow, Fireball, LaunchTower, Pad, Barge, Sea, Sat, Station, Capsule, Globe, MarsDisc, Greenhouse, SpaceBg } from "./space";
import { EV, GolfCart, Jacaranda, DomeChurch, RobotArm, BigTent, XmasTree, Jar, Dial, Bird, Phone, Whiteboard, PixelGame, ChargerStall, Briefcase, TradeBoard, CoinMound, ShareStack, BrainChip, BorerFace } from "./things";

export const ElonPropSheet: React.FC = () => {
  const f = useCurrentFrame() + 40;
  return (
    <AbsoluteFill style={{ background: C.wallCream }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <g transform="translate(0,0)">
          <rect x={0} y={0} width={700} height={540} fill={C.spaceTop} />
          <g transform="translate(350,270)"><SpaceBg id="sb" f={f} o={0.6} /></g>
          <g transform="translate(160,170)"><Globe id="gl" r={110} f={f} lights={0.6} /></g>
          <g transform="translate(470,140)"><MarsDisc id="md" r={70} f={f} /></g>
          <g transform="translate(500,330)"><Station s={0.3} f={f} /></g>
          <g transform="translate(200,420)"><Sat s={0.5} /></g>
          <g transform="translate(400,480)"><Capsule s={0.6} /></g>
        </g>
        <g transform="translate(820,1000)"><Rocket id="r1" kind="f1" s={0.9} /><Plume f={f} s={0.9} /></g>
        <g transform="translate(960,1000)"><Rocket id="r2" kind="f9" s={0.9} legs={1} fins={1} scorch={0.6} /></g>
        <g transform="translate(1110,1000)"><Rocket id="r3" kind="booster" s={0.9} /></g>
        <g transform="translate(1260,1000)"><Rocket id="r4" kind="starship" s={0.9} /></g>
        <g transform="translate(1390,1000)"><Rocket id="r5" kind="missile" s={0.9} /></g>
        <g transform="translate(1600,1000)"><LaunchTower h={700} s={0.9} arms armOpen={0.5} f={f} /></g>
        <g transform="translate(1800,1000)"><Pad s={0.5} /></g>
        <g transform="translate(1750,600)"><Fireball t={0.3} s={0.6} f={f} /></g>
        <g transform="translate(1500,300)"><Billow f={f} t={0.8} s={0.4} /></g>
        <g transform="translate(150,760)"><EV kind="roadster" s={0.5} /></g>
        <g transform="translate(420,760)"><EV kind="sedan" s={0.5} color={C.evWhite} driver={C.skinPeach[1]} /></g>
        <g transform="translate(150,880)"><EV kind="suv" s={0.5} color={C.evBlue} /></g>
        <g transform="translate(420,880)"><EV kind="gas" s={0.5} color={C.mustard} /></g>
        <g transform="translate(150,1000)"><EV kind="luxury" s={0.5} color={C.suitCharcoal} /></g>
        <g transform="translate(420,1000)"><GolfCart s={0.5} f={f} /></g>
        <g transform="translate(640,1060)"><Jacaranda x={0} y={0} s={0.6} f={f} /></g>
        <g transform="translate(1040,520)"><DomeChurch s={0.5} f={f} /></g>
        <g transform="translate(760,640)"><RobotArm s={0.5} spark={1} f={f} /></g>
        <g transform="translate(1250,560)"><BigTent s={0.25} /></g>
        <g transform="translate(1300,480)"><XmasTree s={0.3} f={f} /></g>
        <g transform="translate(1420,500)"><Jar s={0.5} n={1} /></g>
        <g transform="translate(1560,480)"><Dial s={0.5} v={0.1} /></g>
        <g transform="translate(1700,440)"><Bird s={0.8} f={f} flap={1} /></g>
        <g transform="translate(1840,420)"><Phone s={0.5}><Bird s={0.5} f={f} /></Phone></g>
        <g transform="translate(870,120)"><Whiteboard w={300} h={180} kind="bank" /></g>
        <g transform="translate(1230,120)"><PixelGame f={f} w={300} h={200} /></g>
        <g transform="translate(1600,140)"><TradeBoard w={360} h={200} f={f} /></g>
        <g transform="translate(860,420)"><ChargerStall s={0.6} f={f} /></g>
        <g transform="translate(1000,420)"><Briefcase s={0.5} /></g>
        <g transform="translate(1850,880)"><CoinMound w={140} h={70} /></g>
        <g transform="translate(1820,700)"><ShareStack s={0.4} /></g>
        <g transform="translate(1380,760)"><BrainChip s={0.4} f={f} /></g>
        <g transform="translate(1180,760)"><BorerFace r={60} f={f} /></g>
        <g transform="translate(160,560)"><Barge s={0.3} f={f} /></g>
      </svg>
    </AbsoluteFill>
  );
};
