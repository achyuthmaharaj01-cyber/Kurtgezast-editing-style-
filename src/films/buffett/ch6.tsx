// Chapter 6: tests. Salomon and trust, the dot-com bubble, 2008, BNSF, the hedge-fund bet.
// Sentences 124-155.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Camera, Layer } from "../../components/camera/Camera";
import { Character } from "../../components/character/Character";
import { Act } from "../../components/character/types";
import { Motes, Glow } from "../../components/fx/fx";
import { BigText, Bars, Counter, Drop, FitText, Pop, LineChart } from "../../components/info";
import { Bubble, CandyBox, Cheque, Coin, ColaBottle, ContactShadow, Gavel, Newspaper, ShoppingCart, Stamp, Train, CalendarCard, Cash } from "../../components/props/biz";
import { ColumnBuilding, Desk, Frame, Hills, Lamppost, RoomWall, Sky, Skyline, Street, Tree, Rain, Fence, Chair } from "../../sets/kit";
import { C, FONT, SPR } from "../../style/tokens";
import { E, clamp, lerp, mixHex, noise1, tween } from "../../lib/anim";
import { BShot } from "./shot";
import { T, at, moves } from "./tl";
import { Check, CrossOut, Overlay, Tag, Thought } from "./sets";
import { EXTRAS, WARREN_MID, WARREN_OLD } from "./cast";

const GY = 905;

/* ───────────────────────── S31 Salomon: the cracking tower ───────────────────────── */
const Tower: React.FC<{ f: number; crack: number; brace: number; wob: number }> = ({ f, crack, brace, wob }) => (
  <g transform={`rotate(${wob * Math.sin(f / 9) * 1.5},0,0)`}>
    <ContactShadow rx={300} />
    <rect x={-240} y={-700} width={480} height={700} fill={C.steelBlue} />
    <rect x={-240} y={-700} width={160} height={700} fill="#FFFFFF" opacity={0.07} />
    {Array.from({ length: 11 }, (_, r) =>
      Array.from({ length: 5 }, (_, c) => <rect key={`${r}-${c}`} x={-200 + c * 84} y={-660 + r * 60} width={50} height={36} fill={C.windowWarm} opacity={0.55} />),
    )}
    <rect x={-270} y={-760} width={540} height={70} rx={8} fill={C.ink} />
    <FitText text="salomon brothers" x={0} y={-725} w={500} size={36} fill={C.cream} />
    {crack > 0 && (
      <path d="M-40,-700 L10,-600 L-30,-520 L30,-440 L-10,-380 L40,-240 L0,-100" stroke={C.ink} strokeWidth={10} fill="none" strokeLinejoin="round"
        strokeDasharray={1000} strokeDashoffset={1000 * (1 - crack)} opacity={1 - brace * 0.85} />
    )}
    {brace > 0 &&
      [-1, 1].map((sd) => (
        <path key={sd} d={`M${sd * 240},-600 L${sd * (240 + 260 * brace)},0`} stroke={C.woodDark} strokeWidth={30} strokeLinecap="round" />
      ))}
  </g>
);

const salK = (T: T) =>
  moves([
    at(0, 960, 520, 1.1),
    at(T.s(125) - 6, 1200, 380, 0.85, 60),
    at(T.s(126) - 6, 1200, 300, 1.05, 40),
  ]);

const Salomon: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = salK(T);
  const crack = tween(f, T.find(126, "collapse") - 20, T.find(126, "collapse") + 30, 0, 1, E.outCubic);
  const strings = clamp((f - T.find(125, "rigging") + 6) / 20);
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="sal" float={0.8}>
        <Layer depth={0.08} name="sky">
          <Sky id="sl-s" mode="storm" f={f} />
        </Layer>
        <Layer depth={0.45} name="far">
          <Skyline y={820} seed={14} color={C.slateDark} f={f} hmin={200} hmax={560} />
        </Layer>
        <Layer depth={1} name="street">
          <Street y={GY} />
          <g transform={`translate(1200,${GY})`}><Tower f={f} crack={crack} brace={0} wob={crack} /></g>
          {/* bonds on puppet strings */}
          {[0, 1, 2].map((i) => (
            <g key={i} opacity={strings}>
              <path d={`M${560 + i * 200},${-200} L${560 + i * 200},${560 + 20 * Math.sin(f / 20 + i)}`} stroke={C.label} strokeWidth={3} opacity={0.6} />
              <g transform={`translate(${560 + i * 200},${600 + 20 * Math.sin(f / 20 + i)})`}>
                <rect x={-70} y={-40} width={140} height={80} rx={6} fill={C.paper} />
                <FitText text="u.s. bond" x={0} y={0} w={120} size={24} fill={C.inkSoft} />
              </g>
            </g>
          ))}
          <Pop f={f} at={T.s(124)} out={T.find(124, "soda") + 40} x={600} y={GY - 120}><CandyBox s={0.9} /></Pop>
          <Pop f={f} at={T.find(124, "soda") - 4} out={T.find(124, "soda") + 40} x={800} y={GY}><ColaBottle s={1} /></Pop>
          <Pop f={f} at={T.find(124, "soda") + 10} out={T.e(124) + 30} x={700} y={GY - 260}><CrossOut f={f} at={T.find(124, "soda") + 14} /></Pop>
        </Layer>
        <Layer depth={1.05} name="rain"><Rain f={f} n={90} opacity={0.3} /></Layer>
      </Camera>
      <Overlay>
        <BigText f={f} at={T.find(125, "1991")} out={T.find(125, "rigging") - 10} text="1991" x={500} y={200} size={90} />
        <BigText f={f} at={T.find(125, "rigging") - 6} out={T.s(126)} text="caught rigging treasury bids" x={960} y={990} size={66} color={C.chartDown} />
        <BigText f={f} at={T.find(126, "collapse") - 10} out={T.e(126) + 30} text="close to collapse" x={960} y={990} size={80} />
      </Overlay>
    </AbsoluteFill>
  );
};

/* ───────────────────────── S32 the hearing: reputation ───────────────────────── */
const hearK = (T: T) =>
  moves([
    at(0, 960, 520, 1.05),
    at(T.find(127, "congress") - 10, 760, 560, 1.4, 50),
    at(T.find(127, "lose") - 10, 960, 470, 1.0, 50),
    at(T.find(127, "lose", 20) - 8, 780, 540, 1.38, 30),
    at(T.s(128) - 6, 960, 520, 1.1, 50),
    at(T.s(130) - 4, 760, 520, 1.5, 30),
  ]);

const Hearing: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = hearK(T);
  const l1 = T.find(127, "lose");
  const l2 = T.find(127, "lose", 20);
  const warren: Act = {
    seed: 410,
    expr: [[0, "earnest"], [T.find(127, "chairman"), "proud"], [l1, "earnest"], [l2, "angry"], [T.s(128), "proud"], [T.s(129), "earnest"], [T.s(130), "happy"]],
    gest: [[0, "rest"], [T.find(127, "stepped"), "present"], [l1, "presentL"], [l2, "fist"], [T.s(128), "clasp"], [T.s(130), "chest"]],
    talk: [[l1 - 10, T.e(127)]],
    look: [[0, 0.6, -0.4], [T.s(130) - 4, 0, 0]],
    turn: [[0, 0.3], [T.s(130) - 4, 0]],
  };
  const panel = [EXTRAS.senatorA, EXTRAS.senatorB, EXTRAS.senatorC, EXTRAS.investorB];
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="hear" float={0.8}>
        <Layer depth={0.85} name="wall">
          <RoomWall id="hr" x0={-900} x1={2900} wb={770} wall={C.marble} seams="planks" wainscot={C.woodDark} />
          <g transform="translate(960,40)" opacity={1 - clamp((f - l1 + 12) / 10) + clamp((f - T.s(128) - 24) / 12)}>
            <rect x={-300} y={-50} width={600} height={100} rx={14} fill={C.woodDark} />
            <FitText text="u.s. congress · hearing" x={0} y={0} w={560} size={38} fill={C.cream} />
          </g>
        </Layer>
        <Layer depth={0.95} name="panel">
          {panel.map((d, i) => (
            <Character key={i} design={d} act={{ seed: 420 + i, expr: [[0, "neutral"], [l2, "shocked"], [T.s(128), "curious"]], gest: [[0, "clasp"]], look: [[0, -0.6, 0.3]], turn: [[0, -0.3]] }} f={f} x={1150 + i * 220} y={700} scale={1.2} />
          ))}
          <rect x={1000} y={620} width={1000} height={160} fill={C.wood} />
          <rect x={990} y={610} width={1020} height={24} rx={6} fill={C.woodLight} />
          <g transform="translate(1500,600)"><Gavel s={0.8} rot={-20 + 20 * Math.max(0, Math.sin((f - l2) / 3)) * (f > l2 && f < l2 + 30 ? 1 : 0)} /></g>
        </Layer>
        <Layer depth={1} name="witness">
          <Character design={WARREN_MID} act={warren} f={f} x={640} y={GY + 30} scale={1.5} />
          <Desk x={700} y={GY + 40} w={500} h={150} color={C.woodDark} drawers={false} />
          <rect x={760} y={GY - 260} width={8} height={160} fill={C.ink} />
          <circle cx={764} cy={GY - 266} r={14} fill={C.ink} />
          {/* the cracked tower, braced, in a frame */}
        </Layer>
      </Camera>
      <Overlay>
        <BigText f={f} at={T.find(127, "chairman") - 10} out={l1 - 6} text="interim chairman" x={1300} y={130} size={80} color={C.mustard} />
        <Pop f={f} at={l1} out={T.s(128) + 20} x={540} y={160}>
          <rect x={-370} y={-85} width={740} height={170} rx={24} fill={C.cream} />
          <FitText text="lose money for the firm:" x={0} y={-32} w={680} size={40} fill={C.inkSoft} />
          <FitText text="understanding" x={0} y={30} w={680} size={50} fill={C.chartUp} />
        </Pop>
        <Pop f={f} at={l2} out={T.s(128) + 20} x={1380} y={160}>
          <rect x={-370} y={-85} width={740} height={170} rx={24} fill={C.cream} />
          <FitText text="lose a shred of reputation:" x={0} y={-32} w={680} size={40} fill={C.inkSoft} />
          <FitText text="ruthless" x={0} y={30} w={680} size={50} fill={C.chartDown} />
        </Pop>
        <BigText f={f} at={T.find(128, "together") - 10} out={T.s(129)} text="held it together" x={960} y={200} size={80} />
        <BigText f={f} at={T.find(129, "money") - 4} out={T.s(130)} text="not money…" x={960} y={200} size={84} />
        <BigText f={f} at={T.find(130, "trust") - 4} out={T.e(130) + 40} text="trust." x={1150} y={300} size={150} color={C.mustard} />
      </Overlay>
    </AbsoluteFill>
  );
};

/* ───────────────────────── S33 the dot-com bubble ───────────────────────── */
const BUBS: [number, number, number, string][] = [
  [400, 0, 90, ".com"], [700, 40, 120, "pets.com"], [1000, 10, 100, ".com"], [1300, 60, 140, "e-stuff.com"], [1600, 20, 90, ".com"], [550, 70, 80, ".net"], [1450, 30, 110, "web.com"], [850, 50, 70, ".com"],
];

const bubK = (T: T) =>
  moves([
    at(0, 960, 520, 1.15),
    at(T.s(133) - 6, 960, 420, 0.95, 60),
    at(T.find(134, "refused") - 10, 760, 560, 1.4, 40),
  ]);

const Bubbles: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = bubK(T);
  const warren: Act = {
    seed: 430,
    expr: [[0, "neutral"], [T.s(132), "curious"], [T.find(134, "refused"), "tired"], [T.find(134, "understand"), "neutral"]],
    gest: [[0, "rest"], [T.find(134, "refused") - 10, "hips"], [T.find(134, "understand") - 6, "shrug"]],
    look: [[0, 0.3, -0.8], [T.find(134, "refused"), 0, 0]],
    turn: [[0, 0.2], [T.find(134, "refused"), 0]],
  };
  const crowd = [EXTRAS.trader, EXTRAS.studentA, EXTRAS.investorA, EXTRAS.studentB];
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="bub" float={0.8}>
        <Layer depth={0.08} name="sky"><Sky id="bb-s" mode="day" f={f} /></Layer>
        <Layer depth={0.45} name="far"><Skyline y={800} seed={16} color={C.slateBlue} f={f} hmin={220} hmax={560} /></Layer>
        <Layer depth={0.75} name="bubbles">
          {BUBS.map(([x, d, r, label], i) => {
            const st = T.find(133, "bubble") - 40 + i * 10;
            if (f < st) return null;
            const rise = Math.min(1, (f - st) / 130);
            const away = clamp((f - T.find(134, "refused") + 26) / 22);
            const y = lerp(900, 120 + d * 4, E.outCubic(rise)) + 16 * Math.sin(f / 30 + i) - 700 * E.inCubic(away);
            if (away >= 1) return null;
            return <g key={i} transform={`translate(${x + 20 * Math.sin(f / 50 + i)},${y})`} opacity={1 - away}><Bubble r={r} label={label} f={f} seed={i} /></g>;
          })}
        </Layer>
        <Layer depth={1} name="street">
          <Street y={GY} />
          <Character design={WARREN_OLD} act={warren} f={f} x={760} y={GY + 20} scale={1.5} />
          {crowd.map((d, i) => (
            <Character key={i} design={d} act={{ seed: 440 + i, expr: [[0, "joy"]], gest: [[0, "cheer"]], look: [[0, 0.2, -1]], turn: [[0, 0.2]], hop: [20 + i * 25, 120 + i * 25] }} f={f} x={1150 + i * 190} y={GY + 30 + (i % 2) * 10} scale={1.35} />
          ))}
          <Pop f={f} at={T.find(134, "understand") - 6} x={760} y={GY - 520}>
            <Thought x={0} y={0} r={70} tail={[0, 1]}>
              <FitText text="?" x={0} y={0} w={120} size={100} fill={C.ink} />
            </Thought>
          </Pop>
        </Layer>
      </Camera>
      <Overlay>
        <BigText f={f} at={T.find(131, "finished") - 6} out={T.s(132)} text="“he's finished”" x={960} y={200} size={90} />
        <BigText f={f} at={T.s(132) + 8} out={T.s(133)} text="the late 90s" x={960} y={200} size={90} />
        <BigText f={f} at={T.find(134, "refused") - 6} out={T.e(134) + 30} text="didn't understand it? didn't buy it." x={1100} y={110} size={66} />
      </Overlay>
    </AbsoluteFill>
  );
};

/* ───────────────────────── S34 what's wrong, Warren? → the pop ───────────────────────── */
const chartK = (T: T) =>
  moves([
    at(0, 960, 520, 1.1),
    at(T.s(136) - 6, 920, 520, 1.18, 50),
    at(T.s(137) - 6, 1100, 460, 1.1, 50),
    at(T.s(139) - 6, 960, 460, 0.95, 50),
    at(T.find(140, "berkshire") - 6, 1000, 500, 1.08, 40),
    at(T.find(140, "30") - 10, 1060, 470, 1.3, 45),
    at(T.find(140, "lost") - 10, 1330, 600, 1.2, 40),
    at(T.s(141) - 6, 900, 540, 1.12, 40),
  ]);

const DotChart: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = chartK(T);
  const pop = T.find(139, "popped");
  const warren: Act = {
    seed: 450,
    expr: [[0, "neutral"], [T.s(136), "tired"], [T.find(136, "wrong") - 4, "sad"], [T.s(137), "sad"], [pop, "curious"], [T.s(140), "happy"], [T.find(140, "30"), "proud"], [T.find(140, "lost"), "scheming"], [T.s(141), "proud"]],
    gest: [[0, "rest"], [T.s(136), "hold"], [T.find(136, "wrong") - 8, "rest"], [T.s(137), "rest"], [pop, "point"], [T.s(140), "present"], [T.find(140, "lost") - 6, "shrug"], [T.find(140, "lost") + 60, "hips"], [T.s(141), "cheer"]],
    look: [[0, 1, -0.4], [T.s(136), 0.3, 0.4], [T.find(136, "wrong"), 0, 0.1], [pop, 0.8, -0.8], [T.s(140), 1, -0.3], [T.find(140, "lost"), 1, 0.1], [T.s(141), 0, 0]],
    turn: [[0, 0.35], [T.s(141), 0]],
    hop: [T.s(141) + 4],
  };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="dot" float={0.8}>
        <Layer depth={0.85} name="wall">
          <RoomWall id="dc" x0={-900} x1={2900} wb={770} wall={C.wallCream} seams="stripes" wainscot={C.wainscot} />
          <LineChart f={f} at={T.s(135) - 10} dur={110} x={1250} y={360} w={900} h={480} title=""
            points={[[0, 0.55], [0.25, 0.5], [0.5, 0.46], [0.75, 0.4], [1, 0.36]]} color={C.chartDown}
            second={{ points: [[0, 0.5], [0.25, 0.58], [0.5, 0.66], [0.75, 0.76], [1, 0.88]], color: C.slateBlue }}
            labels={[{ t: 1, text: "berkshire −20%", dy: 40 }]} out={T.s(137) + 10} />
          <g opacity={clamp((f - T.s(137) - 10) / 14) * (1 - clamp((f - T.s(140) + 30) / 34))}>
            <LineChart f={f} at={T.s(137)} dur={100} x={1250} y={360} w={900} h={480} title="nasdaq · 1995 – 2000" color={C.slateBlue}
              points={[[0, 0.1], [0.3, 0.25], [0.6, 0.45], [0.85, 0.75], [1, 0.95]]} labels={[{ t: 1, text: "peak: mar 10, 2000", dy: -30 }]} />
          </g>
          <line x1={860} x2={1640} y1={520} y2={520} stroke={C.label} strokeWidth={5} strokeLinecap="round" opacity={0.7 * clamp((f - T.find(140, "berkshire") + 10) / 16) * (1 - clamp((f - T.e(141) - 200) / 18))} />
          <Bars f={f} at={T.find(140, "berkshire") - 10} x={1250} y={520} maxH={300} barW={200} gap={200} out={T.e(141) + 200} stagger={T.find(140, "lost") - T.find(140, "berkshire")}
            bars={[{ label: "berkshire", value: 30, color: C.chartUp, text: "+30%" }, { label: "s&p 500", value: -38, color: C.chartDown, text: "−38%" }]} />
        </Layer>
        <Layer depth={1} name="room">
          <Character design={WARREN_OLD} act={warren} f={f} x={560} y={GY + 30} scale={1.5} wallShadow={{ dx: -60, dy: -40 }}
            rightProp={f > T.s(136) - 10 && f < T.s(137) + 34 ? <g transform="translate(20,24) rotate(-8)" opacity={1 - clamp((f - T.s(137) - 12) / 20)}><Newspaper w={150} h={200} title="what's wrong, warren?" /></g> : undefined} />
          {BUBS.slice(0, 6).map(([x, d, r, label], i) => {
            const p = clamp((f - pop - i * 4) / 16);
            return <g key={i} transform={`translate(${200 + x * 0.9},${180 + d * 3 + 10 * Math.sin(f / 30 + i)})`} opacity={f > T.s(139) - 40 ? 1 : 0}><Bubble r={r * 0.7} label={label} pop={p} f={f} seed={i} /></g>;
          })}
        </Layer>
      </Camera>
      <Overlay>
        <BigText f={f} at={T.find(135, "20") - 6} out={T.s(136)} text="1999: berkshire −20%, market up" x={960} y={180} size={64} />
        <Pop f={f} at={T.s(136)} out={T.s(137) + 6} x={440} y={150} rot={-3}>
          <rect x={-360 + 6} y={-75 + 8} width={720} height={150} rx={10} fill="#000" opacity={0.2} />
          <rect x={-360} y={-75} width={720} height={150} rx={10} fill={C.paper} />
          <rect x={-344} y={-59} width={688} height={118} rx={6} fill="none" stroke={C.inkSoft} strokeWidth={2} opacity={0.35} />
          <FitText text="“what's wrong, warren?”" x={0} y={0} w={630} size={58} fill={C.inkSoft} />
        </Pop>
        <BigText f={f} at={T.find(137, "half") - 6} out={T.s(138)} text="down almost half" x={1250} y={150} size={72} color={C.chartDown} plate />
        <Pop f={f} at={T.find(137, "march") - 6} out={T.s(139)} x={360} y={300}><CalendarCard text="mar 10, 2000" s={1.1} /></Pop>
      </Overlay>
    </AbsoluteFill>
  );
};

/* umbrella held in the hand: origin = palm; the shaft leans out so it never crosses the face */
const Umbrella: React.FC = () => (
  <g transform="rotate(9)">
    <path d="M0,10 Q0,34 -16,34 Q-30,34 -30,20" stroke={C.woodDark} strokeWidth={9} fill="none" strokeLinecap="round" />
    <rect x={-3.5} y={-170} width={7} height={182} rx={3} fill={C.ink} />
    <g transform="translate(0,-168)">
      <path d="M-150,0 Q-148,-118 0,-128 Q148,-118 150,0 Z" fill={C.royalRed} />
      <path d="M-150,0 Q-140,-100 -40,-122 Q-92,-64 -75,0 Z" fill="#FFFFFF" opacity={0.12} />
      <path d="M0,-128 Q-30,-60 -75,0 M0,-128 Q30,-60 75,0 M0,-128 L0,0" stroke={C.brick} strokeWidth={4} fill="none" opacity={0.8} />
      <path d="M-150,0 Q-112,-18 -75,0 Q-38,-18 0,0 Q38,-18 75,0 Q112,-18 150,0" fill={C.brick} />
      <rect x={-4} y={-146} width={8} height={22} rx={3} fill={C.ink} />
    </g>
  </g>
);

/* ───────────────────────── S35 2008: shopping in the storm ───────────────────────── */
const crisisK = (T: T) =>
  moves([
    at(0, 960, 500, 1.0),
    at(T.find(142, "shopping") - 10, 760, 580, 1.4, 40),
    at(T.s(143) - 6, 1100, 520, 1.15, 50),
    at(T.s(144) - 6, 960, 500, 1.05, 50),
  ]);

const Crisis: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = crisisK(T);
  const tilt = (i: number) => tween(f, T.find(142, "collapsing") - 10 + i * 12, T.find(142, "collapsing") + 50 + i * 12, 0, [8, -10, 6][i], E.inOutSine);
  const warren: Act = {
    seed: 460,
    expr: [[0, "neutral"], [T.find(142, "shopping"), "joy"], [T.s(143), "scheming"], [T.s(144), "proud"]],
    gest: [[0, "brolly"], [T.s(143), "brollyL"], [T.s(144), "brolly"]],
    look: [[0, 0.8, -0.4], [T.find(142, "shopping"), 0, 0], [T.s(143), 1, 0]],
    turn: [[0, 0.4], [T.find(142, "shopping"), 0], [T.s(143), 0.4]],
  };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="crisis" float={0.8}>
        <Layer depth={0.08} name="sky"><Sky id="cr-s" mode="storm" f={f} /></Layer>
        <Layer depth={0.55} name="banks">
          {[300, 1000, 1700].map((x, i) => (
            <g key={i} transform={`translate(${x},860) rotate(${tilt(i)})`}>
              <ColumnBuilding x={0} y={0} w={460} h={360} cols={5} color={mixHex(C.marble, C.stormTop, 0.3)} />
              <g transform="translate(0,-330)">
                <rect x={-120} y={-30} width={240} height={50} rx={6} fill={C.ink} />
                <FitText text="bank" x={0} y={-5} w={200} size={30} fill={C.cream} />
              </g>
            </g>
          ))}
        </Layer>
        <Layer depth={1} name="street">
          <Street y={GY} road={C.slateDark} />
          <Character design={WARREN_OLD} act={warren} f={f} x={760} y={GY + 20} scale={1.5} rightProp={<Umbrella />} />
          <g transform={`translate(990,${GY + 20})`}>
            <ShoppingCart s={1.0} />
          </g>
          <Pop f={f} at={T.find(143, "five") - 6} x={1500} y={GY - 570} rot={-6}>
            <Cheque amount="$5 billion" to="goldman sachs" w={560} h={230} />
          </Pop>
        </Layer>
        <Layer depth={1.05} name="rain"><Rain f={f} n={150} opacity={0.45} /></Layer>
      </Camera>
      <Overlay>
        <BigText f={f} at={T.find(142, "2008")} out={T.find(142, "shopping")} text="2008: banks collapsing" x={960} y={140} size={80} color={C.chartDown} />
        <BigText f={f} at={T.find(142, "shopping") + 6} out={T.s(143)} text="buffett went shopping" x={960} y={140} size={80} color={C.mustard} />
        <BigText f={f} at={T.find(143, "ten") - 6} out={Math.min(T.s(144), T.find(144, "500") - 26)} text="10% a year" x={1330} y={230} size={80} color={C.chartUp} />
        <Counter f={f} at={T.find(144, "500") - 10} dur={60} from={0} to={500} format={(v) => `$${Math.round(v)} million / year`} x={960} y={150} size={90} out={T.e(144) + 40} color={C.chartUp} />
      </Overlay>
    </AbsoluteFill>
  );
};

/* ───────────────────────── S36 BNSF: trains ───────────────────────── */
const bnsfK = (T: T) =>
  moves([
    at(0, 960, 500, 0.95),
    at(T.s(146) - 6, 1100, 520, 1.1, 60),
    at(T.s(147) - 4, 700, 600, 1.5, 24),
    at(T.s(148) - 4, 900, 560, 1.3, 20),
    at(T.s(149) - 4, 700, 580, 1.55, 20),
  ]);

const Bnsf: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = bnsfK(T);
  const tx = -600 + f * 3.2;
  const warren: Act = {
    seed: 470,
    expr: [[0, "happy"], [T.s(146), "earnest"], [T.s(147), "joy"], [T.s(148), "proud"], [T.s(149), "joy"]],
    gest: [[0, "wave"], [T.s(146), "presentL"], [T.s(147), "cheer"], [T.s(148), "hips"], [T.s(149), "cheer"]],
    look: [[0, 1, -0.2], [T.s(147), 0, 0]],
    turn: [[0, 0.4], [T.s(147), 0]],
    hop: [T.s(147), T.s(149)],
  };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="bnsf" float={0.7}>
        <Layer depth={0.06} name="sky"><Sky id="bn-s" mode="day" f={f} sun={[1500, 200]} clouds={5} /></Layer>
        <Layer depth={0.35} name="far">
          <Hills y={760} color={C.hillShade} seed={61} amp={100} />
        </Layer>
        <Layer depth={0.7} name="prairie">
          <Hills y={830} color={mixHex(C.hill, C.mustard, 0.35)} seed={62} amp={30} />
          {[0, 1, 2, 3, 4].map((i) => <Tree key={i} x={-200 + i * 600} y={835} s={0.8} f={f} seed={70 + i} />)}
        </Layer>
        <Layer depth={1} name="track">
          <rect x={-1400} y={GY - 140} width={4800} height={1000} fill={mixHex(C.hill, C.mustard, 0.25)} />
          <rect x={-1400} y={GY - 120} width={4800} height={14} fill={C.steelDark} />
          {Array.from({ length: 60 }, (_, i) => <rect key={i} x={-1400 + i * 80} y={GY - 112} width={46} height={18} fill={C.woodDark} />)}
          <g transform={`translate(${tx},${GY - 120})`}><Train s={1.1} f={f} cars={6} roll={tx * 0.9} /></g>
          <Fence x0={-1400} x1={3400} y={GY + 40} color={C.woodLight} />
          <Character design={WARREN_OLD} act={warren} f={f} x={700} y={GY + 60} scale={1.5} />
        </Layer>
      </Camera>
      <Overlay>
        <BigText f={f} at={T.find(145, "bnsf") - 4} out={T.s(146)} text="bnsf railroad" x={960} y={180} size={90} />
        <BigText f={f} at={T.find(145, "26") - 6} out={T.s(146)} text="~$26 billion" x={960} y={290} size={84} />
        <BigText f={f} at={T.find(146, "all-in") - 6} out={T.s(147) - 4} text="“an all-in wager on america”" x={960} y={200} size={70} />
        <BigText f={f} at={T.s(147) + 8} out={T.e(149) + 40} text="trains." x={420} y={170} size={100} />
        <BigText f={f} at={T.s(148)} out={T.e(149) + 40} text="peak boring." x={420} y={290} size={90} />
        <BigText f={f} at={T.s(149)} out={T.e(149) + 40} text="peak buffett." x={440} y={405} size={90} />
      </Overlay>
    </AbsoluteFill>
  );
};

/* ───────────────────────── S37 the hedge-fund bet ───────────────────────── */
const betK = (T: T) =>
  moves([
    at(0, 960, 520, 1.0),
    at(T.find(150, "million") - 12, 1180, 420, 1.14, 50),
    at(T.find(150, "hedge") - 10, 1240, 480, 1.12, 50),
    at(T.s(151) - 6, 960, 470, 1.05, 50),
    at(T.s(154) - 6, 1200, 520, 1.25, 50),
    at(T.s(155) - 6, 700, 560, 1.4, 50),
    at(T.find(155, "regular") - 6, 760, 540, 1.56, 90),
  ]);

const Bet: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = betK(T);
  const warren: Act = {
    seed: 480,
    expr: [[0, "scheming"], [T.find(150, "million"), "happy"], [T.s(151), "proud"], [T.s(153), "joy"], [T.s(154), "happy"], [T.s(155), "earnest"]],
    gest: [[0, "rest"], [T.find(150, "bet"), "show"], [T.find(150, "hedge") - 6, "point"], [T.s(151), "rest"], [T.s(153), "cheer"], [T.s(154), "present"], [T.s(155), "presentL"], [T.find(155, "index") - 4, "present"]],
    talk: [[T.s(155), T.e(155)]],
    look: [[0, 1, 0], [T.s(155), 0, 0]],
    turn: [[0, 0.4], [T.s(155), 0]],
  };
  const fundGuys = [EXTRAS.trader, EXTRAS.investorB, EXTRAS.investorA];
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="bet" float={0.8}>
        <Layer depth={0.85} name="wall">
          <RoomWall id="bt" x0={-900} x1={2900} wb={770} wall={C.wallGreen} seams="planks" wainscot={C.wainscot} />
          <Bars f={f} at={T.find(151, "seven") - 10} x={1250} y={640} maxH={420} barW={200} gap={220}
            bars={[{ label: "index fund", value: 7, color: C.chartUp, text: "7%/yr" }, { label: "hedge funds", value: 2.2, color: C.chartDown, text: f > T.find(153, "two") - 4 ? "2%/yr" : "?" }]} out={T.s(154) - 10} />
          <g opacity={clamp((f - T.s(150)) / 14) * (1 - clamp((f - T.find(151, "seven") + 20) / 14))}>
            <rect x={760} y={170} width={980} height={300} rx={20} fill={C.cream} />
            <FitText text="the bet: $1,000,000" x={1250} y={245} w={900} size={46} fill={C.inkSoft} />
            <FitText text="s&p 500 index fund vs. hedge funds" x={1250} y={325} w={900} size={40} fill={C.inkSoft} />
            <FitText text="10 years" x={1250} y={398} w={900} size={36} fill={C.inkSoft} />
          </g>
        </Layer>
        <Layer depth={1} name="room">
          <Character design={WARREN_OLD} act={warren} f={f} x={560} y={GY + 30} scale={1.5} wallShadow={{ dx: -60, dy: -40 }} />
          {fundGuys.map((d, i) => (
            <Character key={i} design={d} act={{ seed: 490 + i, expr: [[0, "scheming"], [T.find(150, "hedge") + i * 8, "proud"], [T.s(152), "nervous"], [T.s(153), "sad"]], gest: [[0, "hips"], [T.find(150, "hedge") + i * 8, "fist"], [T.find(150, "hedge") + 70 + i * 8, "hips"], [T.s(152), "clasp"]], look: [[0, -1, 0]], turn: [[0, -0.4]], hop: [T.find(150, "hedge") + 4 + i * 8] }} f={f} x={1800 + i * 180} y={GY + 30 + (i % 2) * 10} scale={1.35} />
          ))}
          <Pop f={f} at={T.find(154, "girls") - 6} out={T.s(155) - 12} x={1180} y={GY - 360} rot={-5}>
            <Cheque amount="the winnings" to="girls inc. of omaha" w={600} h={240} />
          </Pop>
        </Layer>
      </Camera>
      <Overlay>
        <BigText f={f} at={T.find(155, "cheap") - 6} out={T.e(155) + 40} text="buy a cheap index fund. be patient." x={1150} y={200} size={64} color={C.mustard} />
      </Overlay>
    </AbsoluteFill>
  );
};

/* ───────────────────────── registry ───────────────────────── */
export const CH6: BShot[] = [
  { id: "salomon", first: 124, trans: () => ({ type: "whip", dur: 28, dir: 1, vertical: true }), render: (f, T) => <Salomon f={f} T={T} /> },
  { id: "hearing", first: 127, trans: () => ({ type: "whip", dur: 28, dir: 1 }), render: (f, T) => <Hearing f={f} T={T} /> },
  { id: "bubbles", first: 131, trans: () => ({ type: "whip", dur: 28, dir: -1 }), render: (f, T) => <Bubbles f={f} T={T} /> },
  { id: "dotchart", first: 135, trans: () => ({ type: "whip", dur: 28, dir: 1 }), render: (f, T) => <DotChart f={f} T={T} /> },
  { id: "crisis", first: 142, trans: () => ({ type: "whip", dur: 28, dir: -1, vertical: true }), render: (f, T) => <Crisis f={f} T={T} /> },
  { id: "bnsf", first: 145, trans: () => ({ type: "whip", dur: 28, dir: 1 }), render: (f, T) => <Bnsf f={f} T={T} /> },
  { id: "bet", first: 150, trans: () => ({ type: "whip", dur: 28, dir: 1 }), render: (f, T) => <Bet f={f} T={T} /> },
];

void Glow;
void Motes;
void Coin;
void Stamp;
void Cash;
void Drop;
void Check;
void Tag;
void Frame;
void Lamppost;
void Chair;
void noise1;
