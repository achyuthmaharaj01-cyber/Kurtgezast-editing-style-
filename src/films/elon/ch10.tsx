// Chapter 10: rivals, other fronts, the social network deal, chaos, the data engine.
// Sentences 142-168.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Camera, Layer } from "../../components/camera/Camera";
import { Character } from "../../components/character/Character";
import { Act } from "../../components/character/types";
import { Glow, Motes } from "../../components/fx/fx";
import { Cash, Coin } from "../../components/props/biz";
import { Hills, Sky, SkyMix, Skyline } from "../../sets/kit";
import { C } from "../../style/tokens";
import { E, clamp, mixHex, rand, shade, spr, tween } from "../../lib/anim";
import { EShot, walker } from "./shot";
import { T, at, moves } from "./tl";
import { ELON, ELON_TEE, EX } from "./cast";
import { Beam, LightPool, Table3D } from "../jensen/world";
import { Globe, Rocket, Sat, SpaceBg, Stars } from "./space";
import { BorerFace, BrainChip, ChatBubble, Confetti, EV, Phone, PriceTag, TradeBoard } from "./things";
import { RoomBack, RoomFloor } from "./sets";

/** Glowing AI orb. Origin = centre. */
export const Orb: React.FC<{ r?: number; f: number; color?: string; dark?: boolean }> = ({ r = 120, f, color = C.screenGlow, dark = false }) => (
  <g>
    <circle r={r * 1.5} fill={color} opacity={0.12 + 0.04 * Math.sin(f / 10)} />
    <circle r={r} fill={dark ? C.teeBlack : mixHex(color, C.nightTop, 0.5)} />
    {Array.from({ length: 3 }, (_, i) => (
      <ellipse key={i} rx={r * 0.9} ry={r * 0.32} fill="none" stroke={color} strokeWidth={4} opacity={0.7} transform={`rotate(${i * 60 + f * 0.8})`} />
    ))}
    <circle r={r * 0.28} fill={color} />
    <circle r={r * 0.14} fill="#FFF" opacity={0.8} />
  </g>
);

/** A plain social-network tower with a speech-bubble sign (no real logos). Origin = base centre. */
export const NetTower: React.FC<{ f: number; sign?: "bubble" | "dark" | "none"; swap?: number; empty?: number }> = ({ f, sign = "bubble", swap = 0, empty = 0 }) => (
  <g>
    <rect x={-260} y={-640} width={520} height={640} fill={C.steelBlue} />
    <rect x={-260} y={-640} width={120} height={640} fill="#FFF" opacity={0.08} />
    {Array.from({ length: 8 }, (_, r) =>
      Array.from({ length: 5 }, (_, c) => (
        <rect key={`${r}-${c}`} x={-220 + c * 90} y={-600 + r * 70} width={60} height={44} fill={rand(r * 5 + c, 4) < empty ? C.stageDark : C.windowGlow} opacity={0.75} />
      )),
    )}
    <rect x={-60} y={-120} width={120} height={120} fill={C.screenBlue} />
    {sign !== "none" && (
      <g transform="translate(0,-720)">
        <g transform={`translate(0,${-260 * swap})`} opacity={1 - swap}>
          <rect x={-150} y={-70} width={300} height={140} rx={20} fill={C.birdBlue} />
          <path d="M-60,-30 Q-60,-50 -40,-50 L40,-50 Q60,-50 60,-30 L60,10 Q60,30 40,30 L-10,30 L-40,52 L-34,30 L-40,30 Q-60,30 -60,10 Z" fill="#FFF" />
        </g>
        <g opacity={swap} transform={`translate(0,${80 * (1 - swap)})`}>
          <rect x={-150} y={-70} width={300} height={140} rx={20} fill={C.teeBlack} />
          <rect x={-150} y={-70} width={300} height={12} rx={6} fill="#FFF" opacity={0.15} />
        </g>
      </g>
    )}
  </g>
);

// ───────────────────────────────────────── S59 rivals (142-145)
const rivK = (T: T) =>
  moves([
    at(0, 960, 560, 1.3),
    at(T.find(142, "rival") - 20, 960, 540, 1.0, 60),
    at(T.s(143) - 20, 3360, 500, 1.05, 30),
    at(T.find(144, "speed") - 30, 3500, 480, 1.15, 50),
    at(T.s(145) - 20, 5760, 480, 1.05, 30),
    at(T.find(145, "crown") - 20, 5900, 420, 1.15, 50),
  ]);
const Rivals: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = rivK(T);
  const tWa = T.find(142, "wakes");
  const tCh = T.find(143, "China");
  const tSc = T.find(144, "scaled");
  const tBa = T.find(144, "batteries");
  const tSl = T.find(145, "slipped");
  const tSu = T.find(145, "surged");
  const tCr = T.find(145, "crown");
  const wake = clamp((f - tWa + 10) / 50);
  const ours = 8 - 1.2 * E.inOutCubic(clamp((f - tSl) / 40));
  const theirs = 3 + 8 * E.inOutCubic(clamp((f - tSu + 20) / 60));
  const crown = E.outBack(clamp((f - tCr + 6) / 24));
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="rv" focus={1}>
        <Layer depth={0.1} name="bg">
          <SpaceBg id="rv-bg" f={f} o={1 - clamp((f - T.s(143) + 30) / 20)} />
          <Sky id="rv-sky" mode="dusk" f={f} x0={-1400} x1={3400} clouds={5} />
          <rect x={-1400} y={-1200} width={4800} height={3000} fill={C.spaceTop} opacity={1 - clamp((f - T.s(143) + 30) / 20)} />
          <Stars f={f} x0={-600} x1={2600} y0={-300} y1={1200} n={140} seed={5} o={1 - clamp((f - T.s(143) + 30) / 20)} />
        </Layer>
        <Layer depth={1} name="action">
          {/* every rival on Earth waking up */}
          <g transform="translate(960,560)">
            <Globe id="rv-g" r={380} f={f} spin={f * 0.2} night={0.7} />
            {Array.from({ length: 18 }, (_, i) => {
              const a = rand(i, 3) * Math.PI * 2;
              const d = 300 * Math.sqrt(rand(i, 4));
              const on = clamp((f - tWa + 20 - i * 3) / 12);
              return <g key={i}><circle cx={Math.cos(a) * d} cy={Math.sin(a) * d} r={10} fill={C.tickerRed} opacity={on} /><circle cx={Math.cos(a) * d} cy={Math.sin(a) * d} r={26 * on} fill={C.tickerRed} opacity={0.25 * on} /></g>;
            })}
            <Glow id="rv-gg" x={0} y={0} r={520} color={C.tickerRed} opacity={0.2 * wake} />
          </g>
          {/* the rival's giant factory and its fleet */}
          <rect x={2200} y={880} width={4800} height={900} fill={C.slate} />
          <g transform="translate(3000,880)">
            <rect x={-500} y={-420} width={1000} height={420} fill={C.teal} />
            <rect x={-500} y={-440} width={1000} height={30} fill={C.tealDark} />
            {Array.from({ length: 8 }, (_, i) => <rect key={i} x={-460 + i * 120} y={-360} width={80} height={110} fill={C.windowGlow} opacity={0.6} />)}
            <rect x={-150} y={-200} width={300} height={200} fill={C.stageDark} />
          </g>
          {/* battery cells stacking up fast */}
          <g transform="translate(3800,880)">
            {Array.from({ length: Math.floor(clamp((f - tBa + 10) / 60) * 24) }, (_, i) => (
              <g key={i} transform={`translate(${(i % 6) * 46 - 115},${-Math.floor(i / 6) * 70})`}>
                <rect x={-20} y={-66} width={40} height={66} rx={8} fill={C.tealDark} />
                <rect x={-20} y={-66} width={40} height={14} rx={6} fill={C.chrome} />
              </g>
            ))}
          </g>
          {Array.from({ length: 10 }, (_, i) => {
            const t0 = tSc - 10 + i * 9;
            const x = 3000 + Math.max(0, f - t0) * 9;
            return f > t0 && x < 4800 ? (
              <g key={i} transform={`translate(${x},${930 + (i % 2) * 60})`}><EV kind="compact" s={0.45} color={[C.teal, C.evWhite, C.mustard][i % 3]} f={f} roll={x} /></g>
            ) : null;
          })}
          {Array.from({ length: 4 }, (_, i) => <rect key={`sp${i}`} x={3200 + ((f * 30 + i * 400) % 1600)} y={760 + i * 50} width={260} height={5} rx={2} fill="#FFF" opacity={0.5 * clamp((f - tCh) / 20)} />)}
          {/* the delivery race: two stacks of cars, a crown */}
          {[[-1, ours, C.evRed], [1, theirs, C.teal]].map(([d, n, col]) => (
            <g key={d as number} transform={`translate(${5760 + (d as number) * 260},880)`}>
              {Array.from({ length: Math.floor(n as number) }, (_, i) => (
                <g key={i} transform={`translate(0,${-i * 64})`}><EV kind="compact" s={0.38} color={col as string} f={f} /></g>
              ))}
              {(n as number) % 1 > 0.05 && <g transform={`translate(0,${-Math.floor(n as number) * 64})`} opacity={(n as number) % 1}><EV kind="compact" s={0.38} color={col as string} f={f} /></g>}
            </g>
          ))}
          {crown > 0.01 && (
            <g transform={`translate(${5760 + 260},${880 - theirs * 64 - 60 - 200 * (1 - crown)}) scale(${crown})`}>
              <path d="M-70,0 L-80,-70 L-40,-36 L0,-90 L40,-36 L80,-70 L70,0 Z" fill={C.domeGold} />
              <Glow id="rv-cr" x={0} y={-40} r={160} color={C.domeGold} opacity={0.5} />
            </g>
          )}
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S60 other fronts (146-149)
const FZ = [960, 3360, 5760, 8160];
const frontK = (T: T) =>
  moves([
    at(0, FZ[0], 520, 1.2),
    at(T.s(147) - 20, FZ[1], 500, 1.1, 30),
    at(T.find(147, "OpenAI") - 10, FZ[1], 440, 1.3, 60),
    at(T.find(147, "nonprofit") - 10, FZ[1] - 120, 470, 1.15, 60),
    at(T.find(147, "split") - 20, FZ[1], 480, 1.2, 50),
    at(T.s(148) - 20, FZ[2], 500, 1.1, 30),
    at(T.find(148, "launched") - 10, FZ[2] + 120, 480, 1.15, 50),
    at(T.find(148, "rival") - 10, FZ[2] + 200, 520, 1.25, 50),
    at(T.find(148, "2023") - 10, FZ[2] + 60, 480, 1.12, 50),
    at(T.find(148, "build") - 10, FZ[2] + 300, 470, 1.2, 60),
    at(T.find(148, "chatbot") - 10, FZ[2] + 100, 470, 1.1, 40),
    at(T.s(149) - 20, FZ[3], 500, 1.1, 30),
  ]);
const Fronts: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = frontK(T);
  const tFi = T.find(146, "fighting");
  const tCo = T.find(147, "cofounded");
  const tSp = T.find(147, "split");
  const tEx = T.find(148, "exploded");
  const tLa = T.find(148, "launched");
  const tNe = T.find(149, "Neuralink");
  const tTu = T.find(149, "tunnel");
  const snap = clamp((f - tSp) / 20);
  const burst = clamp((f - tEx + 6) / 40);
  const mine = spr(f, tLa);
  const elon: Act = {
    seed: 1001,
    expr: [[0, "earnest"], [tFi, "angry"], [tFi + 60, "scheming"]],
    gest: [[0, "hips"], [tFi - 10, "fist"], [tFi + 50, "explain"]],
    look: [[0, -0.5, 0], [tFi, 0.5, 0]],
    turn: [[0, 0]],
  };
  const elon2: Act = {
    seed: 1002,
    expr: [[0, "happy"], [tSp, "angry"]],
    gest: [[0, "handshake"], [tSp, "fold"]],
    look: [[0, 0.7, 0], [tSp, -0.4, 0]],
    turn: [[0, 0.4], [tSp, -0.3]],
    lean: [[tSp, -4]],
  };
  const partner: Act = {
    seed: 1003,
    expr: [[0, "happy"], [tSp, "nervous"]],
    gest: [[0, "handshake"], [tSp, "sides"]],
    look: [[0, -0.7, 0]],
    turn: [[0, -0.4]],
  };
  const elon3: Act = {
    seed: 1004,
    expr: [[0, "curious"], [tEx, "shocked"], [tLa, "scheming"], [tLa + 50, "proud"]],
    gest: [[0, "fold"], [tEx, "sides"], [tLa - 10, "presentL"]],
    look: [[0, -0.5, -0.3], [tLa, -0.6, -0.2]],
    turn: [[0, -0.3]],
  };
  const elon4: Act = {
    seed: 1005,
    expr: [[0, "proud"], [tTu, "happy"]],
    gest: [[0, "present"], [tTu - 10, "presentL"]],
    look: [[0, 0.5, 0], [tTu, -0.5, 0]],
    turn: [[0, 0.2], [tTu, -0.2]],
  };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="fr" focus={1}>
        <Layer depth={0.85} name="wall">
          <RoomBack id="frw" f={f} wall={C.stageDark} night={0} panels="wainscot" lamps={5} lampColor={C.spot} x0={-900} x1={8400}>
            {[FZ[0] - 600, FZ[0], FZ[0] + 600].map((x, i) => <Beam key={i} id={`frb${i}`} x={x} y={-100} w0={40} w1={360} h={900} color={[C.tickerRed, C.screenGlow, C.mustard][i]} o={0.18 * clamp((f - tFi + 30 - i * 6) / 20)} />)}
          </RoomBack>
          {/* the lab with a glowing mind */}
          <g transform={`translate(${960 + (FZ[1] - 960) * 0.85},330)`}>
            <rect x={-360} y={-230} width={720} height={460} rx={20} fill={C.steelBlue} />
            <g transform="translate(0,-20)"><Orb r={110} f={f} color={C.screenGlow} /></g>
          </g>
          {/* the chat explosion */}
          <g transform={`translate(${960 + (FZ[2] - 960) * 0.85},300)`}>
            {Array.from({ length: 14 }, (_, i) => {
              const a = (i / 14) * Math.PI * 2;
              const d = 40 + 460 * E.outCubic(burst);
              return burst > 0 ? (
                <g key={i} transform={`translate(${Math.cos(a) * d},${Math.sin(a) * d * 0.55}) scale(${0.5 + 0.4 * burst})`}>
                  <ChatBubble w={150} h={90} f={f} color={[C.chartUp, C.shirtWhite, C.screenGlow][i % 3]} dots={i % 2 === 0} />
                </g>
              ) : null;
            })}
            <g transform={`translate(380,40) scale(${mine})`}><Orb r={100} f={f} color={C.chalk} dark /></g>
          </g>
        </Layer>
        <Layer depth={0.92} name="floor">
          <RoomFloor id="frf" color={C.stageMid} dark={C.stageDark} kind="tiles" night={0.3} />
          <rect x={2700} y={700} width={6800} height={900} fill={C.stageMid} />
        </Layer>
        <Layer depth={1} name="action">
          <Character design={ELON} act={elon} f={f} x={FZ[0]} y={905} scale={1.25} />
          {/* co-founding, then the split */}
          <Character design={ELON} act={elon2} f={f} x={FZ[1] - 160 - 60 * snap} y={905} scale={1.2} />
          <Character design={EX.engineer4} act={partner} f={f} x={FZ[1] + 160 + 60 * snap} y={905} scale={1.2} facing={-1} />
          {/* the shared lab badge cracks in two at the split */}
          <g transform={`translate(${FZ[1]},380)`} opacity={clamp((f - tCo) / 20)}>
            {[-1, 1].map((d) => (
              <g key={d} transform={`translate(${d * 90 * snap},${40 * snap}) rotate(${d * 14 * snap})`}>
                <path d={d < 0 ? "M0,-70 L-10,-20 L8,10 L-6,70 A70,70 0 0 1 0,-70 Z" : "M0,-70 L-10,-20 L8,10 L-6,70 A70,70 0 0 0 0,-70 Z"} fill={C.screenGlow} transform={d < 0 ? "" : "scale(-1,1)"} />
              </g>
            ))}
          </g>
          {/* his own mind */}
          <Character design={ELON} act={elon3} f={f} x={FZ[2] + 420} y={905} scale={1.2} facing={-1} />
          {/* the brain chip and the borer */}
          <g transform={`translate(${FZ[3] - 420},560) scale(${spr(f, tNe - 6)})`}>
            <circle r={170} fill={C.steelBlue} />
            <BrainChip s={0.95} f={f} />
          </g>
          <g transform={`translate(${FZ[3] + 420},620) scale(${spr(f, tTu - 6)})`}>
            <circle r={230} fill={C.dirt} />
            <BorerFace r={200} f={f} />
          </g>
          <Character design={ELON} act={elon4} f={f} x={FZ[3]} y={905} scale={1.2} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S61 he bought it himself (150-154)
const buyK = (T: T) =>
  moves([
    at(0, 960, 520, 1.05),
    at(T.find(151, "crisis") - 20, 960, 500, 1.3, 50),
    at(T.s(152) - 10, 1500, 480, 1.0, 50),
    at(T.s(153) - 20, 3360, 500, 1.1, 30),
    at(T.find(153, "$44") - 20, 3360, 560, 1.3, 50),
    at(T.s(154) - 20, 5760, 480, 1.05, 30),
    at(T.find(154, "everything") - 20, 5900, 470, 1.2, 60),
    at(T.find(154, "echoing") - 10, 5980, 500, 1.32, 50),
    at(T.find(154, "1999") + 30, 5800, 470, 1.15, 60),
  ]);
const Bought: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = buyK(T);
  const tCl = T.find(150, "closing");
  const tBo = T.find(152, "bought");
  const tOf = T.find(153, "offered");
  const t44 = T.find(153, "$44");
  const tFr = T.find(154, "free");
  const tEv = T.find(154, "everything");
  const tBk = T.find(154, "bank");
  const close = E.inOutCubic(clamp((f - tCl + 20) / 80));
  const bw = walker(f, tBo - 40, tBo + 60, 1000, 1350, 1.2);
  const push = clamp((f - t44 + 20) / 40);
  const merge = E.inOutCubic(clamp((f - tEv + 10) / 50));
  const elon: Act = {
    seed: 1011,
    expr: [[0, "nervous"], [T.s(151), "curious"], [tBo, "scheming"]],
    gest: [[0, "fold"], [tBo - 20, "carry"]],
    look: [[0, -0.6, 0], [tCl, 0.6, 0], [tBo, 0.7, -0.3]],
    turn: [[0, 0], [tBo, 0.4]],
  };
  const elonT: Act = {
    seed: 1012,
    expr: [[0, "scheming"], [t44, "proud"]],
    gest: [[0, "fold"], [tOf - 10, "present"], [t44 + 40, "hips"]],
    look: [[0, 0.7, 0.2]],
    turn: [[0, 0.4]],
  };
  const board = (seed: number, d: number): Act => ({
    seed,
    expr: [[0, "neutral"], [t44 + d, "shocked"]],
    gest: [[0, "clasp"], [t44 + d, "sides"]],
    look: [[0, -0.6, 0.3]],
    turn: [[0, -0.4]],
  });
  const elonS: Act = {
    seed: 1015,
    expr: [[0, "earnest"], [tFr, "proud"], [tBk, "happy"]],
    gest: [[0, "explain"], [tFr, "cheer"], [tEv - 10, "presentL"]],
    look: [[0, 0.5, -0.3], [tEv, 0.6, 0]],
    turn: [[0, 0.3]],
  };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="bt" focus={1}>
        <Layer depth={0.1} name="sky">
          <SkyMix id="bt-sky" from="dusk" to="day" t={clamp((f - T.s(153) + 30) / 30)} f={f} x0={-1400} x1={3400} clouds={6} />
        </Layer>
        <Layer depth={0.35} name="far">
          <Skyline y={720} seed={61} color={mixHex(C.mtnFar, C.slateBlue, 0.4)} f={f} x0={-1400} x1={4800} />
        </Layer>
        <Layer depth={1} name="action">
          <rect x={-1400} y={880} width={9000} height={900} fill={C.stone} />
          {/* rivals closing in from both sides */}
          {[-1, 1].map((d) => (
            <g key={d}>
              {[0, 1, 2].map((i) => (
                <g key={i} transform={`translate(${960 + d * (1300 - 560 * close + i * 260)},${900 + i * 20}) scale(${-d},1)`}>
                  <EV kind="compact" s={0.55} color={mixHex(i % 2 ? C.teal : C.mustard, C.nightTop, 0.4)} f={f} />
                </g>
              ))}
            </g>
          ))}
          {/* the tower he walks into with a bag */}
          <g transform="translate(1900,880)"><NetTower f={f} /></g>
          <Character design={ELON} act={elon} f={f} x={bw.x} y={905} scale={1.2} walk={bw.walk} facing={1}
            rightProp={f > tBo - 20 ? <g transform="translate(-40,-10)"><path d="M0,0 Q-50,40 -40,100 Q0,130 40,100 Q50,40 0,0 Z" fill={C.moneyDark} /><circle cx={0} cy={0} r={12} fill={C.wood} /></g> : undefined} />
          {/* the offer at the table */}
          <Character design={ELON} act={elonT} f={f} x={3360 - 420} y={905} scale={1.25} />
          {[0, 1].map((i) => <Character key={i} design={i ? EX.board2 : EX.board1} act={board(1013 + i, i * 6)} f={f} x={3360 + 300 + i * 220} y={905} scale={1.2} facing={-1} />)}
          <Table3D x={3360} y={990} w={900} d={130} h={220} color={C.woodDeep} top={C.woodDark}>
            <g transform={`translate(${tween(push, 0, 1, -260, 0)},-30)`}>
              {Array.from({ length: Math.floor(clamp((f - tOf) / 30) * 18) }, (_, i) => (
                <g key={i} transform={`translate(${(i % 3) * 70 - 70},${-Math.floor(i / 3) * 18})`}><Cash w={64} h={30} n={1} /></g>
              ))}
            </g>
          </Table3D>
          {/* free speech, the everything app */}
          <g transform={`translate(${5760 - 400},500)`}>
            {Array.from({ length: 6 }, (_, i) => {
              const u = clamp((f - tFr - i * 6) / 60);
              return u > 0 ? (
                <g key={i} transform={`translate(${-100 + i * 50 + 200 * u * Math.cos(i)},${-u * 260 - i * 20})`} opacity={1 - clamp((u - 0.8) / 0.2)}>
                  <ChatBubble w={120} h={70} f={f} color={C.shirtWhite} />
                </g>
              ) : null;
            })}
          </g>
          <g transform={`translate(${5760 + 400},560)`}>
            <Phone s={1.6}>
              {Array.from({ length: 9 }, (_, i) => {
                const x = (-1 + (i % 3)) * 34 * (1 - merge);
                const y = (-1 + Math.floor(i / 3)) * 34 * (1 - merge);
                return <rect key={i} x={x - 14} y={y - 14} width={28} height={28} rx={8} fill={[C.chartUp, C.mustard, C.screenGlow, C.tickerRed, C.plum, C.teal][i % 6]} opacity={1 - merge * 0.6} />;
              })}
              <rect x={-34 * merge} y={-34 * merge} width={68 * merge} height={68 * merge} rx={16} fill={C.teeBlack} />
            </Phone>
            {/* the old bank, recalled */}
            <g transform={`translate(260,-180) scale(${spr(f, tBk - 6)})`}>
              <circle r={90} fill={C.shirtWhite} />
              <path d="M-50,30 L50,30 L50,40 L-50,40 Z M-40,-10 L-40,26 M-14,-10 L-14,26 M14,-10 L14,26 M40,-10 L40,26 M-56,-14 L0,-44 L56,-14 Z" stroke={C.steelBlue} strokeWidth={8} fill={C.steelBlue} />
            </g>
          </g>
          <Character design={ELON} act={elonS} f={f} x={5760 - 60} y={905} scale={1.2} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S62 walk away, sued, signed (155-158)
const walkK = (T: T) =>
  moves([
    at(0, 960, 460, 1.05),
    at(T.s(156) - 20, 3360, 500, 1.1, 30),
    at(T.s(157) - 20, 5760, 480, 1.1, 30),
    at(T.find(158, "backed") - 20, 5760, 520, 1.25, 50),
    at(T.find(158, "closed") - 10, 8160, 500, 1.1, 30),
  ]);
const Walkaway: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = walkK(T);
  const tCr = T.find(155, "crashed");
  const tWa = T.find(156, "walk");
  const tSp = T.find(156, "spam");
  const tSu = T.find(157, "sued");
  const tBr = T.find(158, "brutal");
  const tBk = T.find(158, "backed");
  const tCl = T.find(158, "closed");
  const ww = walker(f, tWa - 20, tWa + 80, 3360 - 200, 3360 + 360, 1.2);
  const cw2 = walker(f, tCl - 10, tCl + 120, 8160 - 700, 8160 - 140, 1.2);
  const gavel = (t0: number) => -40 * Math.max(0, Math.sin(clamp((f - t0) / 30) * Math.PI * 2));
  const elonW: Act = {
    seed: 1021,
    expr: [[0, "scheming"], [tSp, "scheming"]],
    gest: [[0, "rest"], [tSp - 10, "point"]],
    look: [[0, -0.7, -0.2]],
    turn: [[0, -0.3]],
  };
  const boardS: Act = {
    seed: 1022,
    expr: [[0, "angry"]],
    gest: [[0, "hold"], [tSu - 6, "point"]],
    look: [[0, 0.6, 0]],
    turn: [[0, 0.4]],
  };
  const elonC: Act = {
    seed: 1023,
    expr: [[0, "angry"], [tBr, "nervous"], [tBk, "sad"]],
    gest: [[0, "fold"], [tBk - 10, "sides"]],
    look: [[0, 0.5, -0.4], [tBk, 0, 0.6]],
    turn: [[0, 0.3]],
  };
  const judge: Act = { seed: 1024, expr: [[0, "earnest"]], gest: [[0, "hold"]], look: [[0, -0.4, 0.4]], turn: [[0, 0]] };
  const elonK: Act = {
    seed: 1025,
    expr: [[0, "scheming"], [tCl + 120, "joy"]],
    gest: [[0, "carry"]],
    look: [[0, 0.6, -0.4]],
    turn: [[0, 0.4]],
  };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="wk" focus={1}>
        <Layer depth={0.85} name="wall">
          <RoomBack id="wkw" f={f} wall={C.stageDark} night={0} panels="wainscot" lamps={5} lampColor={C.spot} x0={-900} x1={2300} />
          <g transform="translate(960,300)"><TradeBoard w={900} h={420} f={f} trend={-1} t={clamp((f - tCr + 40) / 60)} seed={17} /></g>
          <rect x={2300} y={-500} width={1900} height={1200} fill={C.wallBlue} />
          <rect x={4200} y={-500} width={2100} height={1200} fill={C.courtWood} />
          {Array.from({ length: 10 }, (_, i) => <rect key={i} x={4260 + i * 200} y={-500} width={14} height={1200} fill={shade(C.courtWood, -0.2)} />)}
          <rect x={6300} y={-500} width={2400} height={1200} fill={C.steelBlue} />
        </Layer>
        <Layer depth={0.92} name="floor">
          <RoomFloor id="wkf" color={C.slate} dark={C.slateDark} kind="tiles" night={0.2} />
          <rect x={2700} y={700} width={7000} height={900} fill={C.slate} />
        </Layer>
        <Layer depth={1} name="action">
          {/* the deal table he walks away from; spam bots pop up */}
          <Table3D x={3360 - 360} y={990} w={500} d={120} h={210} color={C.woodDeep} top={C.woodDark}>
            <g transform="translate(0,-30)"><rect x={-90} y={-14} width={180} height={14} fill={C.paper} /></g>
          </Table3D>
          <Character design={ELON} act={elonW} f={f} x={ww.x} y={905} scale={1.2} walk={ww.walk} facing={ww.facing} />
          {Array.from({ length: 8 }, (_, i) => {
            const a = spr(f, tSp - 10 + i * 4);
            return a > 0.01 ? (
              <g key={i} transform={`translate(${3360 - 700 + (i % 4) * 160},${280 + Math.floor(i / 4) * 170 + 8 * Math.sin(f / 9 + i)}) scale(${a})`}>
                <rect x={-50} y={-40} width={100} height={80} rx={18} fill={C.chrome} />
                <circle cx={-20} cy={-6} r={10} fill={C.tickerRed} />
                <circle cx={20} cy={-6} r={10} fill={C.tickerRed} />
                <rect x={-22} y={18} width={44} height={6} fill={C.steelDark} />
                <rect x={-3} y={-64} width={6} height={24} fill={C.chrome} />
              </g>
            ) : null;
          })}
          {/* sued: the board with a summons */}
          <Character design={EX.board3} act={boardS} f={f} x={5760 - 360} y={905} scale={1.2} />
          <g transform={`translate(${5760 - 620},520) rotate(-6) scale(${spr(f, tSu - 4)})`}>
            <rect x={-70} y={-90} width={140} height={180} fill={C.paper} />
            <rect x={-70} y={-90} width={140} height={30} fill={C.royalRed} />
            {[0, 1, 2, 3].map((i) => <rect key={i} x={-50} y={-40 + i * 30} width={100} height={8} fill={C.paperShade} />)}
          </g>
          {/* the bench */}
          <Character design={EX.judge} act={judge} f={f} x={5760 + 330} y={660} scale={1.1} legs={false} />
          <g transform={`translate(${5760 + 330},905)`}>
            <rect x={-260} y={-340} width={520} height={340} fill={shade(C.courtWood, -0.1)} />
            <rect x={-280} y={-360} width={560} height={30} fill={C.courtWood} />
          </g>
          <g transform={`translate(${5760 + 520},545) rotate(${gavel(tBr)})`}>
            <rect x={-6} y={-70} width={12} height={70} fill={C.woodDark} />
            <rect x={-30} y={-90} width={60} height={30} rx={8} fill={C.woodDeep} />
          </g>
          <Character design={ELON} act={elonC} f={f} x={5760 - 20} y={905} scale={1.2} facing={1} />
          {/* signed: in through the doors, carrying a sink */}
          <g transform={`translate(8160,880)`}><NetTower f={f} /></g>
          <Character design={ELON} act={elonK} f={f} x={cw2.x} y={905} scale={1.2} walk={cw2.walk} facing={1}
            rightProp={<g transform="translate(-70,-40)"><path d="M0,0 L140,0 L120,70 L20,70 Z" fill={C.shirtWhite} /><rect x={60} y={-30} width={14} height={34} fill={C.chrome} /><rect x={0} y={0} width={140} height={10} fill={C.chrome} /></g>} />
          <Confetti f={f} t0={tCl + 100} x0={7400} x1={8900} y0={-100} y1={900} n={40} seed={6} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S63 chaos (159-162)
const chaosK = (T: T) =>
  moves([
    at(0, 960, 500, 1.15),
    at(T.find(160, "cut") - 20, 960, 470, 1.0, 50),
    at(T.find(160, "ditched") - 20, 3360, 380, 1.0, 30),
    at(T.s(161) - 20, 5760, 480, 1.05, 30),
    at(T.find(161, "moderation") - 10, 7250, 480, 1.15, 60),
    at(T.s(162) - 20, 8160, 480, 1.1, 30),
    at(T.find(162, "estimated") - 10, 8160 - 100, 520, 1.3, 60),
    at(T.find(162, "debt") - 20, 8160 + 150, 480, 1.15, 50),
  ]);
const Chaos: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = chaosK(T);
  const tCh = T.find(159, "Chaos");
  const tFi = T.find(160, "fired");
  const tCu = T.find(160, "cut");
  const tDi = T.find(160, "ditched");
  const tRe = T.find(160, "rename");
  const tFl = T.find(161, "fled");
  const tFe = T.find(162, "fell");
  const tDe = T.find(162, "debt");
  const swap = E.inOutCubic(clamp((f - tRe + 20) / 40));
  const empty = clamp((f - tCu + 10) / 50) * 0.8;
  const execs = [0, 1, 2].map((i) => walker(f, tFi + i * 14, tFi + 120 + i * 14, 1100 + i * 280, 2300 + i * 280, 1.1));
  const flee = (i: number) => walker(f, tFl - 20 + i * 6, tFl + 100 + i * 6, 5760 - 400 + i * 330, 5760 + 1300 + i * 330, 1.1);
  const rev = 10 - 5 * E.inOutCubic(clamp((f - tFe) / 50));
  const chain = clamp((f - tDe + 10) / 20);
  const elon: Act = {
    seed: 1031,
    expr: [[0, "scheming"], [tFi, "angry"], [tCu, "earnest"]],
    gest: [[0, "hips"], [tFi - 10, "point"], [tCu, "fold"]],
    look: [[0, 0.6, 0]],
    turn: [[0, 0.3]],
  };
  const exec = (seed: number): Act => ({ seed, expr: [[0, "sad"]], gest: [[0, "carry"]], look: [[0, 0.5, 0.4]], turn: [[0, 0.3]] });
  const adv = (seed: number): Act => ({ seed, expr: [[0, "nervous"]], gest: [[0, "carry"]], look: [[0, 0.6, 0]], turn: [[0, 0.3]] });
  const elon2: Act = {
    seed: 1036,
    expr: [[0, "earnest"], [tFe, "nervous"], [tDe, "tired"]],
    gest: [[0, "fold"], [tFe, "sides"], [tDe + 10, "clasp"]],
    look: [[0, 0.6, -0.3], [tDe, 0, 0.6]],
    turn: [[0, 0.3]],
    lean: [[tDe, 8]],
  };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="ch" focus={1}>
        <Layer depth={0.1} name="sky">
          <SkyMix id="ch-sky" from="day" to="storm" t={0.4} f={f} x0={-1400} x1={3400} clouds={8} />
        </Layer>
        <Layer depth={0.35} name="far">
          <Skyline y={720} seed={71} color={C.mtnFar} f={f} x0={-1400} x1={4800} />
        </Layer>
        <Layer depth={1} name="action">
          <rect x={-1400} y={880} width={11000} height={900} fill={C.stone} />
          {/* the office floor emptying */}
          <g transform="translate(960,880)">
            <rect x={-760} y={-560} width={1520} height={560} fill={C.wallCream} />
            {Array.from({ length: 10 }, (_, i) => {
              const gone = rand(i, 9) < empty;
              return (
                <g key={i} transform={`translate(${-640 + (i % 5) * 320},${-300 + Math.floor(i / 5) * 200})`}>
                  <rect x={-90} y={0} width={180} height={14} fill={C.wood} />
                  <rect x={-50} y={-70} width={100} height={64} rx={6} fill={gone ? C.stageMid : C.screenBlue} />
                  {!gone && <circle cx={0} cy={50} r={26} fill={[C.skinPeach[1], C.skinTan[1], C.skinDeep[1]][i % 3]} />}
                </g>
              );
            })}
            {Array.from({ length: 10 }, (_, i) => {
              const u = clamp((f - tCh - i * 4) / 80);
              return u > 0 && u < 1 ? <rect key={`p${i}`} x={-600 + i * 130 + 200 * u} y={-500 + 600 * u * u - 200 * u} width={50} height={64} fill={C.paper} opacity={1 - u} transform={`rotate(${400 * u})`} /> : null;
            })}
          </g>
          {execs.map((w, i) => <Character key={i} design={[EX.investor1, EX.trader3, EX.board2][i]} act={exec(1032 + i)} f={f} x={w.x} y={905} scale={1.1} walk={w.walk} facing={1} rightProp={<rect x={-50} y={-70} width={100} height={70} fill={C.parchmentShade} />} />)}
          <Character design={ELON} act={elon} f={f} x={500} y={905} scale={1.15} />
          {/* the sign swap */}
          <g transform="translate(3360,880)"><NetTower f={f} swap={swap} empty={empty} /></g>
          <path d={`M3360,-900 L3360,${-640 - 260 * swap - 40}`} stroke={C.steelDark} strokeWidth={6} opacity={clamp((f - tDi) / 10)} />
          {/* advertisers leaving */}
          <g transform={`translate(${5760 - 500},880)`}>
            <rect x={-200} y={-400} width={400} height={400} fill={C.steelBlue} opacity={0.4} />
          </g>
          {[0, 1, 2].map((i) => {
            const w = flee(i);
            return <Character key={i} design={[EX.investor2, EX.trader1, EX.official][i]} act={adv(1040 + i)} f={f} x={w.x} y={905} scale={1.1} walk={w.walk} facing={1}
              rightProp={<g transform="translate(-50,-10)"><rect x={0} y={0} width={100} height={70} rx={6} fill={[C.mustard, C.teal, C.royalRed][i]} /><rect x={0} y={0} width={100} height={12} rx={6} fill="#FFF" opacity={0.25} /></g>} />;
          })}
          {/* revenue down, debt chained on */}
          <g transform="translate(8160,880)">
            {Array.from({ length: Math.floor(rev) }, (_, i) => (
              <g key={i} transform={`translate(-320,${-i * 22})`}><ellipse rx={60} ry={16} fill={C.brassDark} /><ellipse cy={-6} rx={60} ry={16} fill={C.brass} /></g>
            ))}
            <g opacity={chain}>
              <path d="M60,-10 Q160,40 260,20" stroke={C.steelDark} strokeWidth={14} strokeDasharray="22 10" fill="none" />
              <rect x={240} y={-120} width={200} height={140} rx={12} fill={C.stageDark} transform={`translate(0,${-60 * (1 - chain)})`} />
            </g>
          </g>
          <Character design={ELON} act={elon2} f={f} x={8160} y={905} scale={1.2} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S64 the worst deal (163-164)
const worstK = (T: T) =>
  moves([
    at(0, 960, 480, 1.05),
    at(T.s(164) - 20, 1100, 520, 1.15, 40),
  ]);
const WorstDeal: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = worstK(T);
  const tWo = T.find(163, "worst");
  const tOv = T.find(164, "overpaid");
  const tr = (seed: number, d: number): Act => ({
    seed,
    expr: [[0, "scheming"], [tWo + d, "joy"]],
    gest: [[0, "fold"], [tWo - 10 + d, "point"], [tWo + 40 + d, "shrug"]],
    look: [[0, 0.6, -0.2]],
    turn: [[0, 0.4]],
    hop: [tWo + 20 + d],
  });
  const elon: Act = {
    seed: 1051,
    expr: [[0, "nervous"], [tOv - 10, "tired"], [tOv + 30, "happy"]],
    gest: [[0, "fold"], [tOv - 10, "shrug"], [tOv + 50, "chest"]],
    look: [[0, -0.5, 0], [tOv, 0, 0.2]],
    turn: [[0, -0.2], [tOv, 0]],
  };
  const tag = spr(f, tOv - 20);
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="wd" focus={1}>
        <Layer depth={0.85} name="wall">
          <RoomBack id="wdw" f={f} wall={C.stageDark} night={0} panels="wainscot" lamps={5} lampColor={C.spot}>
            <g transform="translate(700,280)"><TradeBoard w={820} h={380} f={f} trend={-1} t={1} seed={19} /></g>
          </RoomBack>
        </Layer>
        <Layer depth={0.92} name="floor">
          <RoomFloor id="wdf" color={C.slate} dark={C.slateDark} kind="tiles" night={0.3} />
        </Layer>
        <Layer depth={1} name="action">
          {[0, 1, 2].map((i) => <Character key={i} design={[EX.trader1, EX.trader2, EX.trader3][i]} act={tr(1052 + i, i * 6)} f={f} x={380 + i * 230} y={905} scale={1.15} />)}
          <Character design={ELON} act={elon} f={f} x={1500} y={905} scale={1.25} facing={-1} />
          <g transform={`translate(1060,330) rotate(-12) scale(${tag * 1.6})`}><PriceTag w={1} color={C.tickerRed} /></g>
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S65 the data engine (165-168)
const dataK = (T: T) =>
  moves([
    at(0, 960, 460, 1.05),
    at(T.find(165, "treat") - 10, 880, 480, 1.18, 60),
    at(T.find(165, "ad") - 10, 1040, 450, 1.08, 50),
    at(T.s(166) - 20, 960, 420, 1.2, 50),
    at(T.s(167) - 20, 1200, 440, 1.0, 50),
    at(T.find(168, "putting") - 30, 960, 400, 1.0, 60),
    at(T.find(168, "social") - 10, 1100, 450, 1.15, 50),
    at(T.find(168, "roof") - 10, 960, 380, 0.98, 60),
  ]);
const DataEngine: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = dataK(T);
  const tAd = T.find(165, "standalone");
  const tEn = T.find(166, "engine");
  const tAc = T.find(167, "acquired");
  const tAb = T.find(168, "absorbed");
  const tRo = T.find(168, "rockets");
  const tSa = T.find(168, "satellites");
  const tSo = T.find(168, "social");
  const tAi = T.find(168, "AI");
  const tRf = T.find(168, "roof");
  const ads = 1 - clamp((f - tEn + 20) / 30);
  const flow = clamp((f - tEn) / 30);
  const eat = E.inOutCubic(clamp((f - tAc) / 60));
  const roof = E.outBack(clamp((f - tRf + 30) / 40));
  const items = [[tRo, -480, "rocket"], [tSa, -160, "sat"], [tSo, 160, "phone"], [tAi, 480, "orb"]] as const;
  const absorb = E.inOutCubic(clamp((f - tAb + 10) / 50));
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="de" focus={1}>
        <Layer depth={0.1} name="bg">
          <Sky id="de-sky" mode="night" f={f} x0={-1400} x1={3400} clouds={3} />
          <Stars f={f} x0={-600} x1={2600} y0={-400} y1={500} n={90} seed={8} o={0.8} />
        </Layer>
        <Layer depth={0.35} name="far">
          <Skyline y={760} seed={81} color={C.nightMid} f={f} x0={-1400} x1={4800} />
        </Layer>
        <Layer depth={1} name="action">
          <rect x={-1400} y={880} width={5000} height={900} fill={C.slateDark} />
          {/* the tower stops selling ads and starts feeding data */}
          <g transform={`translate(${tween(eat, 0, 1, 700, 1200)},${880}) scale(${1 - 0.7 * eat})`} opacity={1 - absorb}>
            <NetTower f={f} swap={1} />
            {[-1, 1].map((d) => (
              <g key={d} transform={`translate(${d * 360},-420)`} opacity={ads}>
                <rect x={-90} y={-60} width={180} height={120} fill={d < 0 ? C.mustard : C.teal} />
                <rect x={-4} y={60} width={8} height={300} fill={C.steelDark} />
              </g>
            ))}
          </g>
          {flow > 0 && Array.from({ length: 30 }, (_, i) => {
            const u = ((f * 0.02 + i / 30) % 1);
            const x = tween(u, 0, 1, 900, 1300);
            const y = 300 + 40 * Math.sin(u * 6 + i) - 60 * u;
            return <circle key={i} cx={x} cy={y} r={6} fill={C.screenGlow} opacity={flow * (1 - absorb) * Math.sin(u * Math.PI)} />;
          })}
          <g transform={`translate(${tween(absorb, 0, 1, 1400, 960 + 480)},${tween(absorb, 0, 1, 300, 560)}) scale(${(0.8 + 0.6 * clamp((f - tAc) / 40)) * (1 - absorb * 0.5)})`} opacity={clamp((f - T.s(166) + 30) / 30)}>
            <Orb r={120} f={f} color={C.chalk} dark />
          </g>
          {/* one roof over it all */}
          {items.map(([t0, x, kind], i) => {
            const a = spr(f, t0 - 6);
            return a > 0.01 && kind !== "orb" ? (
              <g key={i} transform={`translate(${960 + x},${kind === "rocket" ? 760 : 560}) scale(${a})`}>
                {kind === "rocket" && <Rocket kind="f9" id="de-r" s={0.32} />}
                {kind === "sat" && <Sat s={1} glow={1} />}
                {kind === "phone" && <Phone s={1}><circle r={30} fill={C.shirtWhite} opacity={0.6} /></Phone>}
              </g>
            ) : null;
          })}
          {roof > 0.01 && (
            <g transform={`translate(960,${380 - 300 * (1 - roof)})`} opacity={clamp(roof * 2)}>
              <path d="M-760,0 L0,-220 L760,0 L720,30 L0,-180 L-720,30 Z" fill={C.stainless} />
              <path d="M-760,0 L0,-220 L0,-180 L-720,30 Z" fill="#FFF" opacity={0.25} />
              {[-700, 700].map((x) => <rect key={x} x={x - 14} y={20} width={28} height={460} fill={C.stainlessDark} />)}
            </g>
          )}
          <rect x={-200} y={880} width={2400} height={30} fill={C.stainlessDark} opacity={roof} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

export const CH10: EShot[] = [
  { id: "rivals", first: 142, trans: () => ({ type: "whip", dur: 26, dir: 1 }), render: (f, T) => <Rivals f={f} T={T} /> },
  { id: "fronts", first: 146, trans: () => ({ type: "whip", dur: 26, dir: -1 }), render: (f, T) => <Fronts f={f} T={T} /> },
  { id: "bought", first: 150, trans: () => ({ type: "whip", dur: 26, dir: 1, vertical: true }), render: (f, T) => <Bought f={f} T={T} /> },
  { id: "walkaway", first: 155, trans: () => ({ type: "whip", dur: 26, dir: -1 }), render: (f, T) => <Walkaway f={f} T={T} /> },
  { id: "chaos", first: 159, trans: () => ({ type: "whip", dur: 26, dir: 1 }), render: (f, T) => <Chaos f={f} T={T} /> },
  { id: "worstdeal", first: 163, trans: () => ({ type: "whip", dur: 26, dir: -1, vertical: true }), render: (f, T) => <WorstDeal f={f} T={T} /> },
  { id: "dataengine", first: 165, trans: () => ({ type: "bloom", dur: 36, x: 960, y: 420, color: C.screenGlow }), render: (f, T) => <DataEngine f={f} T={T} /> },
];

export { Hills, Coin, LightPool, Motes, ELON_TEE };
