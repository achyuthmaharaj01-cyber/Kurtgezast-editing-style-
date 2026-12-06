// Chapter 3: lessons. Cities Service (the money is in the waiting), Harvard rejection, Graham
// at Columbia, the public-speaking course, working for Graham. Sentences 31-60.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Camera, Layer } from "../../components/camera/Camera";
import { Character } from "../../components/character/Character";
import { Act } from "../../components/character/types";
import { Motes, Glow, LightShaft } from "../../components/fx/fx";
import { BigText, Bars, Drop, Pop, DrawArrow } from "../../components/info";
import { Book, Certificate, Cheque, Lectern, Newspaper, Stamp } from "../../components/props/biz";
import { Books, Lamp, WallClock } from "../../components/props/props";
import { ColumnBuilding, Desk, Factory, Frame, PendantLamp, Plant, RoomWall, Rug, Shelf, Window, Chair } from "../../sets/kit";
import { C, FONT, SPR } from "../../style/tokens";
import { E, clamp, lerp, noise1, tween } from "../../lib/anim";
import { BShot } from "./shot";
import { T, at, moves } from "./tl";
import { Check, CrossOut, Overlay, Tag, Zzz } from "./sets";
import { DORIS, EXTRAS, GRAHAM, INTERVIEWER, WARREN_KID, WARREN_YOUNG } from "./cast";

const GY = 905;

/* ───────────────────────── S11 Cities Service: the money is in the waiting ───────────────────────── */
/** Price chart whose y-range widens (zooms out) at `zoomAt`, so the 38→27→40 wiggle reads first and
 *  then the climb to 200 dwarfs it. reveal = 0..1 along time. */
const ZoomChart: React.FC<{ f: number; reveal: number; zoom: number; w: number; h: number; soldAt: number }> = ({ f, reveal, zoom, w, h, soldAt }) => {
  const pts: [number, number][] = [
    [0, 38], [0.08, 35], [0.16, 31], [0.24, 27], [0.3, 30], [0.37, 34], [0.44, 40], [0.55, 52], [0.65, 70], [0.75, 96], [0.86, 140], [1, 200],
  ];
  const lo = lerp(20, 0, zoom);
  const hi = lerp(46, 215, zoom);
  const X = (t: number) => -w / 2 + 70 + t * (w - 120);
  const Y = (v: number) => h / 2 - 50 - ((v - lo) / (hi - lo)) * (h - 110);
  const sample = (t: number) => {
    let i = 0;
    while (i + 1 < pts.length && pts[i + 1][0] < t) i++;
    const [t0, v0] = pts[i];
    const [t1, v1] = pts[Math.min(i + 1, pts.length - 1)];
    const u = t1 === t0 ? 0 : (t - t0) / (t1 - t0);
    return lerp(v0, v1, E.inOutSine(clamp(u)));
  };
  const N = 120;
  const d: string[] = [];
  for (let i = 0; i <= N; i++) {
    const t = (i / N) * reveal;
    d.push(`${i ? "L" : "M"}${X(t).toFixed(1)},${Y(sample(t)).toFixed(1)}`);
  }
  const v = sample(reveal);
  const sold = sample(0.44);
  return (
    <g>
      <rect x={-w / 2 + 10} y={-h / 2 + 14} width={w} height={h} rx={14} fill="#000" opacity={0.2} />
      <rect x={-w / 2 - 14} y={-h / 2 - 14} width={w + 28} height={h + 28} rx={16} fill={C.woodDark} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={8} fill={C.chalk} />
      <path d={`M${-w / 2 + 50},${-h / 2 + 40} L${-w / 2 + 50},${h / 2 - 40} L${w / 2 - 40},${h / 2 - 40}`} stroke={C.chalkLine} strokeWidth={4} fill="none" opacity={0.7} />
      <text x={-w / 2 + 70} y={-h / 2 + 52} fontFamily={FONT} fontWeight={900} fontSize={30} fill={C.chalkLine}>cities service preferred</text>
      <path d={d.join(" ")} stroke={C.chartUp} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {reveal > 0.01 && <circle cx={X(reveal)} cy={Y(v)} r={11} fill={C.chartUp} />}
      {reveal > 0.01 && (
        <text x={X(reveal) + 18} y={Y(v) - 14} fontFamily={FONT} fontWeight={900} fontSize={36} fill={C.chalkLine}>${Math.round(v)}</text>
      )}
      {f >= soldAt && (
        <Pop f={f} at={soldAt} x={X(0.44)} y={Y(sold)}>
          <circle r={16} fill="none" stroke={C.mustard} strokeWidth={6} />
          <text y={52} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill={C.mustard}>sold</text>
        </Pop>
      )}
    </g>
  );
};

const citiesK = (T: T) =>
  moves([
    at(0, 960, 560, 1.15),
    at(T.s(32) - 6, 900, 600, 1.3, 50),
    at(T.s(33) - 6, 1300, 470, 1.25, 50),
    at(T.s(35) - 6, 1300, 450, 1.08, 60),
    at(T.s(36) - 4, 760, 600, 1.55, 24),
    at(T.s(37) - 6, 960, 540, 1.12, 60),
  ]);

const Cities: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = citiesK(T);
  const reveal = clamp(
    tween(f, T.find(33, "dropped"), T.find(33, "twenty") + 20, 0, 0.24, E.inOutSine) +
      tween(f, T.find(34, "crawled"), T.find(34, "forty") + 10, 0, 0.2, E.inOutSine) +
      tween(f, T.find(35, "climbed"), T.e(35), 0, 0.56, E.inOutSine),
  );
  const zoom = tween(f, T.find(35, "climbed") - 10, T.e(35), 0, 1, E.inOutSine);
  const warren: Act = {
    seed: 180,
    expr: [[0, "earnest"], [T.s(32), "proud"], [T.find(33, "dropped"), "nervous"], [T.find(33, "doris") + 20, "sad"], [T.find(34, "sold"), "happy"], [T.find(35, "climbed"), "curious"], [T.s(36), "shocked"], [T.s(37), "earnest"], [T.s(38), "proud"]],
    gest: [[0, "rest"], [T.s(32), "show"], [T.s(33), "rest"], [T.find(33, "doris") + 10, "clasp"], [T.find(34, "sold"), "present"], [T.s(36), "shrug"], [T.s(37), "think"], [T.s(38), "present"]],
    look: [[0, 0, 0], [T.s(33), 1, -0.4], [T.find(33, "doris"), 1, 0], [T.find(35, "climbed"), 1, -0.6], [T.s(36), 0, 0]],
    turn: [[0, 0.1], [T.s(33), 0.45], [T.s(36), 0], [T.s(37), 0.1]],
    hop: [T.s(36)],
  };
  const doris: Act = {
    seed: 181,
    expr: [[0, "happy"], [T.find(33, "dropped"), "angry"], [T.find(34, "sold"), "happy"], [T.s(36), "shocked"], [T.s(37), "neutral"]],
    gest: [[0, "rest"], [T.find(33, "doris"), "point"], [T.find(34, "sold"), "rest"], [T.s(36), "shrug"], [T.s(37), "rest"]],
    talk: [[T.find(33, "doris"), T.e(33) + 10]],
    look: [[0, -1, 0], [T.s(36), 0, 0]],
    turn: [[0, -0.45], [T.s(36), -0.1]],
  };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="cities" float={0.8}>
        <Layer depth={0.85} name="wall">
          <RoomWall id="cs" x0={-900} x1={2900} wb={770} wall={C.wallBlue} seams="stripes" wainscot={C.wainscot} />
          <Window id="cs-w" x={300} y={330} w={260} h={300} mode="day" f={f} curtain={C.mustard} />
          <Pop f={f} at={T.find(33, "dropped") - 20} x={1340} y={380} cfg={SPR.settle}>
            <ZoomChart f={f} reveal={reveal} zoom={zoom} w={760} h={460} soldAt={T.find(34, "sold")} />
          </Pop>
        </Layer>
        <Layer depth={1} name="room">
          <g transform={`translate(260,${GY + 30})`}>
            <rect x={-260} y={-150} width={520} height={150} rx={22} fill={C.royalRed} />
            <rect x={-280} y={-260} width={60} height={260} rx={16} fill={C.woodDark} />
            <ellipse cx={-150} cy={-160} rx={90} ry={34} fill={C.cream} />
          </g>
          <Character design={WARREN_KID} act={warren} f={f} x={720} y={GY + 30} scale={1.45} wallShadow={{ dx: -60, dy: -40 }} />
          <Character design={DORIS} act={doris} f={f} x={980} y={GY + 34} scale={1.45} wallShadow={{ dx: 60, dy: -40 }} />
          {[0, 1, 2].map((i) => (
            <Pop key={i} f={f} at={T.find(32, "three") - 4 + i * 8} out={T.s(33) - 20} x={560 + i * 90} y={GY - 360 - i * 18} rot={-8}>
              <Certificate w={150} h={100} title="1 share" sub="cities service" />
            </Pop>
          ))}
          {[0, 1, 2].map((i) => (
            <Pop key={i} f={f} at={T.find(32, "doris") - 4 + i * 8} out={T.s(33) - 20} x={960 + i * 90} y={GY - 380 - i * 18} rot={8}>
              <Certificate w={150} h={100} title="1 share" sub="for doris" />
            </Pop>
          ))}
        </Layer>
        <Layer depth={1.05} name="air">
          <Motes f={f} n={20} seed={16} color={C.glowWarm} />
        </Layer>
      </Camera>
      <Overlay>
        <BigText f={f} at={T.find(31, "lesson")} out={T.s(32) + 10} text="lesson from a loss" x={960} y={180} size={84} />
        <BigText f={f} at={T.find(32, "eleven")} out={T.s(33) - 10} text="age 11" x={400} y={200} size={72} />
        <BigText f={f} at={T.s(36)} out={T.s(37) - 4} text="ouch." x={1300} y={250} size={130} color={C.chartDown} />
        <Pop f={f} at={T.find(37, "buying") - 4} out={T.s(38) + 20} x={420} y={160}>
          <text textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={70} fill={C.label} filter="url(#info-shadow)">buying</text>
          <g transform="translate(0,-24) scale(0.7)"><CrossOut f={f} at={T.find(37, "buying") + 10} /></g>
        </Pop>
        <Pop f={f} at={T.find(37, "selling") - 4} out={T.s(38) + 20} x={420} y={280}>
          <text textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={70} fill={C.label} filter="url(#info-shadow)">selling</text>
          <g transform="translate(0,-24) scale(0.7)"><CrossOut f={f} at={T.find(37, "selling") + 10} /></g>
        </Pop>
        <BigText f={f} at={T.find(38, "waiting") - 6} text="it's in the waiting." x={960} y={400} size={110} color={C.mustard} />
      </Overlay>
    </AbsoluteFill>
  );
};

/* ───────────────────────── S12 Harvard: ten minutes, rejected ───────────────────────── */
const harvardK = (T: T) =>
  moves([
    at(0, 960, 520, 1.1),
    at(T.s(41) - 6, 1180, 560, 1.3, 50),
    at(T.s(42) - 4, 1250, 640, 1.6, 20),
    at(T.s(43) - 4, 760, 560, 1.45, 40),
  ]);

const Harvard: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = harvardK(T);
  const rej = T.s(42);
  const warren: Act = {
    seed: 190,
    expr: [[0, "earnest"], [T.s(41), "nervous"], [rej, "shocked"], [rej + 40, "sad"], [T.s(43), "scheming"]],
    gest: [[0, "rest"], [T.s(40), "hold"], [T.s(41), "present"], [rej, "rest"], [T.s(43), "point"]],
    talk: [[T.s(41), T.e(41)]],
    look: [[0, 1, 0], [T.s(43) - 4, 0, 0]],
    turn: [[0, 0.5], [T.s(43) - 6, 0]],
  };
  const dean: Act = {
    seed: 191,
    expr: [[0, "neutral"], [T.s(41), "tired"], [rej - 20, "scheming"]],
    gest: [[0, "clasp"], [rej - 20, "point"], [rej + 30, "clasp"]],
    look: [[0, -1, 0]],
    turn: [[0, -0.5]],
  };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="harv" float={0.8}>
        <Layer depth={0.85} name="wall">
          <RoomWall id="hv" x0={-900} x1={2900} wb={770} wall={C.brickWall} seams="bricks" wainscot={C.woodDark} />
          <Window id="hv-w" x={300} y={320} w={240} h={320} mode="day" f={f} />
          <g transform="translate(960,190)">
            <rect x={-300} y={-50} width={600} height={100} rx={14} fill={C.woodDark} />
            <text x={0} y={18} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill={C.cream}>harvard business school</text>
          </g>
          <g transform="translate(1650,330)">
            <WallClock x={0} y={0} s={0.9} f={f * (tween(f, T.s(41), T.e(41), 1, 60) )} id="hv-clock" />
          </g>
          <Shelf x={1500} y={560} w={420}>
            <Books x={-180} y={0} n={8} seed={9} />
          </Shelf>
        </Layer>
        <Layer depth={1} name="room">
          <Character design={WARREN_YOUNG} act={warren} f={f} x={720} y={GY + 20} scale={1.5} wallShadow={{ dx: -60, dy: -40 }} />
          <Character design={INTERVIEWER} act={dean} f={f} x={1400} y={GY - 30} scale={1.45} />
          <Desk x={1300} y={GY + 30} w={560} h={190} color={C.woodDark} />
          <g transform={`translate(1200,${GY - 168}) rotate(-4)`}>
            <rect x={-90} y={-14} width={180} height={28} fill={C.paper} />
            <rect x={-90} y={-14} width={180} height={4} fill={C.paperShade} />
          </g>
          <Pop f={f} at={rej - 2} x={1160} y={GY - 190} from={3} cfg={SPR.snap}>
            <Stamp text="rejected" s={1.15} />
          </Pop>
        </Layer>
        <Layer depth={1.05} name="air">
          <Motes f={f} n={16} seed={17} color={C.glowWarm} />
        </Layer>
      </Camera>
      <Overlay>
        <BigText f={f} at={T.find(40, "nineteen")} out={T.s(41) - 6} text="age 19" x={480} y={200} size={72} />
        <BigText f={f} at={T.find(41, "ten")} out={T.s(42) - 4} text="~10 minutes" x={960} y={200} size={90} />
        <BigText f={f} at={T.find(43, "harvard")} out={T.e(43) + 50} text="that one's on you." x={1240} y={220} size={84} color={C.mustard} />
      </Overlay>
    </AbsoluteFill>
  );
};

/* ───────────────────────── S13 Columbia: Graham's big idea ───────────────────────── */
const LotteryTicket: React.FC = () => (
  <g>
    <rect x={-110} y={-60} width={220} height={120} rx={10} fill={C.mustard} />
    <rect x={-96} y={-46} width={192} height={92} rx={6} fill="none" stroke={C.cream} strokeWidth={4} strokeDasharray="10 8" />
    <text y={-4} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill={C.inkSoft}>lottery</text>
    <text y={34} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={28} fill={C.inkSoft}>7 · 13 · 42</text>
  </g>
);

const columbiaK = (T: T) =>
  moves([
    at(0, 960, 540, 1.08),
    at(T.find(44, "graham") - 10, 640, 560, 1.35, 50),
    at(T.s(45) - 6, 1100, 470, 1.2, 50),
    at(T.s(48) - 6, 1200, 470, 1.18, 40),
    at(T.s(49) - 4, 1500, 620, 1.55, 30),
  ]);

const Columbia: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = columbiaK(T);
  const graham: Act = {
    seed: 200,
    expr: [[0, "earnest"], [T.s(45), "curious"], [T.s(46), "earnest"], [T.s(47), "happy"], [T.s(48), "proud"]],
    gest: [[0, "hold"], [T.s(45), "think"], [T.s(46), "point"], [T.s(47), "present"], [T.s(48), "presentL"], [T.s(49), "clasp"]],
    talk: [[T.s(45), T.e(48)]],
    look: [[0, 0.3, 0], [T.s(46), -0.6, -0.5], [T.s(49), 1, 0]],
    turn: [[0, 0.2], [T.s(46), -0.3], [T.s(49), 0.5]],
  };
  const warren: Act = {
    seed: 201,
    expr: [[0, "curious"], [T.s(46), "curious"], [T.s(48), "happy"], [T.s(49), "joy"]],
    gest: [[0, "rest"], [T.find(44, "intelligent"), "hold"], [T.s(46), "rest"], [T.s(49), "cheer"]],
    look: [[0, -1, -0.2], [T.s(49), 0, 0]],
    turn: [[0, -0.5], [T.s(49), -0.05]],
    hop: [T.s(49) + 4],
  };
  const peers = [EXTRAS.studentA, EXTRAS.studentB];
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="col" float={0.8}>
        <Layer depth={0.85} name="wall">
          <RoomWall id="cl" x0={-900} x1={2900} wb={770} wall={C.wallCream} seams="planks" wainscot={C.wainscot} />
          <g transform="translate(1150,340)">
            <rect x={-560} y={-230} width={1120} height={460} rx={16} fill={C.woodDark} />
            <rect x={-540} y={-210} width={1080} height={420} rx={8} fill={C.chalk} />
            <text x={-500} y={-150} fontFamily={FONT} fontWeight={900} fontSize={40} fill={C.chalkLine} opacity={clamp((f - T.s(45)) / 12)}>a stock is...</text>
            <Pop f={f} at={T.find(46, "lottery") - 4} x={-260} y={10}>
              <LotteryTicket />
              <CrossOut f={f} at={T.find(46, "ticket") + 4} s={1} />
            </Pop>
            <Pop f={f} at={T.find(47, "piece") - 6} x={240} y={60}>
              <g transform="scale(0.55)">
                <Factory x={0} y={120} w={360} h={200} f={f} />
              </g>
              <path d="M40,-40 L130,-40 L130,60 L40,60 Z" fill={C.mustard} opacity={0.75} />
              <g transform="translate(160,-120)"><Check f={f} at={T.find(47, "business") + 4} s={0.8} /></g>
            </Pop>
            <g opacity={clamp((f - T.s(48) + 6) / 14) * (1 - clamp((f - T.s(49) - 30) / 14))}>
              <rect x={-540} y={-210} width={1080} height={420} rx={8} fill={C.chalk} />
              <Bars f={f} at={T.s(48)} x={0} y={140} maxH={250} barW={170} gap={160} bars={[
                { label: "worth", value: 10, color: C.chartUp, text: "$10" },
                { label: "price", value: 6, color: C.mustard, text: "$6" },
              ]} />
              <Pop f={f} at={T.find(48, "protected") - 4} x={330} y={-60}>
                <path d="M0,-70 L60,-46 L56,10 Q50,52 0,74 Q-50,52 -56,10 L-60,-46 Z" fill={C.teal} />
                <path d="M-24,0 L-6,20 L28,-22" stroke={C.cream} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </Pop>
            </g>
          </g>
        </Layer>
        <Layer depth={1} name="room">
          <Character design={GRAHAM} act={graham} f={f} x={560} y={GY + 20} scale={1.5} wallShadow={{ dx: -60, dy: -40 }} />
          {peers.map((d, i) => (
            <Character key={i} design={d} act={{ seed: 210 + i, expr: [[0, "curious"]], gest: [[0, "rest"]], look: [[0, -1, -0.3]], turn: [[0, -0.4]] }} f={f} x={1750 + i * 220} y={GY + 40} scale={1.4} />
          ))}
          <Character design={WARREN_YOUNG} act={warren} f={f} x={1500} y={GY + 40} scale={1.45} />
          <Pop f={f} at={T.find(44, "intelligent") - 6} out={T.s(45) + 20} x={1500} y={GY - 520}>
            <Book w={200} h={260} color={C.teal} title={"the\nintelligent\ninvestor"} />
          </Pop>
        </Layer>
        <Layer depth={1.05} name="air">
          <Motes f={f} n={18} seed={18} color={C.glowWarm} />
        </Layer>
      </Camera>
      <Overlay>
        <Tag f={f} at={T.find(44, "columbia")} hold={100} text="columbia" k={k} wx={960} wy={130} dx={-300} dy={60} depth={0.85} />
        <Tag f={f} at={T.find(44, "graham") - 4} hold={140} text="benjamin graham" k={k} wx={560} wy={GY - 420} dx={260} dy={-120} />
        <BigText f={f} at={T.s(49)} out={T.e(49) + 50} text="hooked." x={1200} y={200} size={100} color={C.mustard} />
      </Overlay>
    </AbsoluteFill>
  );
};

/* ───────────────────────── S14 stage fright + the stopped cheque ───────────────────────── */
const stageK = (T: T) =>
  moves([
    at(0, 960, 520, 1.0),
    at(T.s(51) - 6, 900, 600, 1.45, 50),
    at(T.s(52) - 6, 1150, 520, 1.15, 50),
  ]);

const Stage: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = stageK(T);
  const shake = f > T.s(51) - 10 && f < T.find(52, "panicked") + 120 ? 3 * Math.sin(f * 1.7) : 0;
  const warren: Act = {
    seed: 220,
    expr: [[0, "curious"], [T.s(51) - 6, "nervous"], [T.find(52, "panicked"), "shocked"], [T.find(52, "stopped"), "nervous"]],
    gest: [[0, "rest"], [T.s(51), "clasp"], [T.find(52, "panicked"), "shrug"], [T.find(52, "stopped") - 10, "hold"]],
    look: [[0, 0.3, 0], [T.s(51), 0, 0.3], [T.find(52, "panicked"), -0.8, 0]],
    turn: [[0, 0.1], [T.find(52, "panicked"), -0.4]],
  };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="stage" float={0.8}>
        <Layer depth={0.85} name="wall">
          <RoomWall id="sg" x0={-900} x1={2900} wb={760} wall={C.royalRed} seams="planks" wainscot={null} floor={C.wood} floorDark={C.woodDark} />
          <LightShaft id="sg-l" x1={900} y1={-300} w1={120} x2={900} y2={900} w2={520} color={C.glowWarm} opacity={0.35} f={f} />
        </Layer>
        <Layer depth={1} name="stage">
          <g transform={`translate(1060,${GY + 10})`}>
            <Lectern s={1.1} />
          </g>
          <Character design={WARREN_YOUNG} act={warren} f={f} x={900 + shake} y={GY + 20} scale={1.5} />
          {[0, 1, 2].map((i) => {
            const t = (((f - T.s(51)) / 50 + i / 3) % 1 + 1) % 1;
            return f > T.s(51) ? <ellipse key={i} cx={830 + i * 60} cy={GY - 470 + t * 60} rx={7} ry={11} fill={C.wallBlue} opacity={Math.sin(t * Math.PI)} /> : null;
          })}
          <Pop f={f} at={T.find(52, "hundred") - 6} x={1450} y={460}>
            <Cheque amount="$100" to="public speaking course" w={460} h={200} />
            <g transform="translate(0,10)">
              <Pop f={f} at={T.find(52, "stopped") + 4} from={2.6} cfg={SPR.snap}>
                <Stamp text="stopped" s={1.2} />
              </Pop>
            </g>
          </Pop>
        </Layer>
        <Layer depth={1.25} name="audience">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <g key={i} transform={`translate(${300 + i * 300},${1240 + (i % 2) * 20})`}>
              <ellipse cx={0} cy={-80} rx={70} ry={78} fill={C.ink} opacity={0.85} />
              <rect x={-90} y={-30} width={180} height={140} rx={60} fill={C.ink} opacity={0.85} />
            </g>
          ))}
        </Layer>
      </Camera>
      <Overlay>
        <BigText f={f} at={T.s(50)} out={T.s(51) + 6} text="one problem." x={960} y={200} size={90} />
        <BigText f={f} at={T.find(51, "terrified")} out={T.s(52) + 10} text="terrified of public speaking" x={960} y={180} size={74} color={C.mustard} />
      </Overlay>
    </AbsoluteFill>
  );
};

/* ───────────────────────── S15 the certificate on the wall ───────────────────────── */
const wallK = (T: T) =>
  moves([
    at(0, 760, 560, 1.15),
    at(T.find(53, "certificate") - 20, 960, 400, 1.3, 50),
    at(T.s(54) - 4, 960, 400, 1.3, 40),
    at(T.s(55) - 4, 1300, 390, 1.75, 40),
  ]);

const CertWall: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = wallK(T);
  const glow = tween(f, T.find(55, "public") - 10, T.find(55, "public") + 40, 0, 1, E.inOutSine);
  const dimCol = clamp((f - T.find(53, "columbia")) / 20);
  const dimNeb = clamp((f - T.find(54, "nebraska")) / 20);
  const warren: Act = {
    seed: 230,
    expr: [[0, "nervous"], [T.find(53, "finished"), "proud"], [T.find(53, "certificate"), "happy"]],
    gest: [[0, "hold"], [T.find(53, "finished"), "show"], [T.find(53, "certificate") - 10, "rest"]],
    look: [[0, 0, 0], [T.find(53, "certificate"), 0.6, -0.8]],
    turn: [[0, 0.1], [T.find(53, "certificate"), 0.4]],
    hop: [T.find(53, "finished")],
  };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="cert" float={0.8}>
        <Layer depth={0.85} name="wall">
          <RoomWall id="cw" x0={-900} x1={2900} wb={770} wall={C.wallGreen} seams="stripes" wainscot={C.wainscot} />
          <g opacity={1 - 0.55 * dimCol}>
            <Frame x={620} y={380} w={260} h={190} color={C.brassDark}>
              <Certificate w={210} h={140} title="columbia" sub="m.s. economics" />
            </Frame>
            <g transform="translate(620,380)"><CrossOut f={f} at={T.find(53, "columbia") + 4} s={0.9} /></g>
          </g>
          <g opacity={1 - 0.55 * dimNeb}>
            <Frame x={960} y={380} w={260} h={190} color={C.brassDark}>
              <Certificate w={210} h={140} title="nebraska" sub="b.s. business" />
            </Frame>
            <g transform="translate(960,380)"><CrossOut f={f} at={T.find(54, "nebraska") + 4} s={0.9} /></g>
          </g>
          <Glow id="cw-g" x={1300} y={380} r={260} color={C.glowWarm} opacity={0.6 * glow} f={f} />
          <g transform={`translate(1300,380) scale(${1 + 0.06 * glow})`}>
            <Frame x={0} y={0} w={260} h={190} color={C.woodDark}>
              <Certificate w={210} h={140} title="public speaking" sub="course certificate" />
            </Frame>
          </g>
          <Plant x={1800} y={770} f={f} s={1.2} />
        </Layer>
        <Layer depth={1} name="room">
          <Character design={WARREN_YOUNG} act={warren} f={f} x={560} y={GY + 20} scale={1.5} wallShadow={{ dx: -60, dy: -40 }}
            rightProp={f < T.find(53, "certificate") - 10 ? <g transform="translate(0,-40)"><Certificate w={120} h={80} title="passed!" sub="" /></g> : undefined} />
        </Layer>
        <Layer depth={1.05} name="air">
          <Motes f={f} n={20} seed={19} color={C.glowWarm} />
        </Layer>
      </Camera>
      <Overlay>
        <BigText f={f} at={T.find(53, "second")} out={T.find(53, "rest")} text="second try: passed" x={1250} y={200} size={72} />
      </Overlay>
    </AbsoluteFill>
  );
};

/* ───────────────────────── S16 working for Graham ───────────────────────── */
const grahamK = (T: T) =>
  moves([
    at(0, 960, 540, 1.12),
    at(T.s(57) - 6, 1300, 560, 1.4, 40),
    at(T.s(58) - 6, 760, 560, 1.4, 40),
    at(T.s(59) - 6, 1050, 540, 1.12, 50),
    at(T.s(60) - 6, 960, 540, 1.0, 60),
  ]);

const GrahamOffice: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = grahamK(T);
  const hired = T.find(59, "1954");
  const retire = T.find(60, "retired");
  const warren: Act = {
    seed: 240,
    expr: [[0, "earnest"], [T.find(56, "free"), "happy"], [T.s(57), "shocked"], [T.s(58), "sad"], [T.s(59), "earnest"], [hired, "joy"], [retire, "earnest"]],
    gest: [[0, "rest"], [T.find(56, "offered"), "present"], [T.s(57), "rest"], [T.s(59), "show"], [T.s(59) + 60, "present"], [hired, "cheer"], [hired + 60, "rest"], [retire + 20, "wave"]],
    talk: [[T.find(56, "offered"), T.e(56)], [T.s(59), T.s(59) + 90]],
    look: [[0, 1, 0], [T.s(58), 0, 0.2], [T.s(59), 1, 0]],
    turn: [[0, 0.45], [T.s(58), 0], [T.s(59), 0.45]],
    hop: [hired],
  };
  const graham: Act = {
    seed: 241,
    expr: [[0, "neutral"], [T.s(57), "tired"], [T.s(59), "curious"], [hired - 10, "happy"], [retire, "happy"]],
    gest: [[0, "clasp"], [T.s(57), "hips"], [T.s(59), "clasp"], [hired - 10, "present"], [retire, "wave"]],
    talk: [[T.s(57), T.e(57)]],
    look: [[0, -1, 0], [retire, 0, 0]],
    turn: [[0, -0.45], [retire, -0.1]],
  };
  const pitches = [0, 1, 2, 3, 4, 5, 6];
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="gro" float={0.8}>
        <Layer depth={0.85} name="wall">
          <RoomWall id="go" x0={-900} x1={2900} wb={770} wall={C.wallOchre} seams="plain" wainscot={C.woodDark} />
          <Window id="go-w" x={960} y={320} w={300} h={320} mode="day" f={f} />
          <Shelf x={1650} y={360} w={420}><Books x={-180} y={0} n={8} seed={12} /></Shelf>
          <Frame x={340} y={300} w={200} h={150}><text y={10} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} fill={C.inkSoft}>graham-newman</text></Frame>
        </Layer>
        <Layer depth={1} name="room">
          <Character design={WARREN_YOUNG} act={warren} f={f} x={760} y={GY + 20} scale={1.5} wallShadow={{ dx: -60, dy: -40 }} />
          <Character design={GRAHAM} act={graham} f={f} x={1400} y={GY - 20} scale={1.45} />
          <Desk x={1300} y={GY + 30} w={560} h={190} color={C.woodDark} />
          {pitches.map((i) => (
            <Drop key={i} f={f} at={T.find(59, "pitching") + i * 10} x={1180 + (i % 2) * 14} y={GY - 160 - i * 12} h={200}>
              <rect x={-80} y={-10} width={160} height={10} fill={i % 2 ? C.paper : C.paperShade} />
            </Drop>
          ))}
          <Pop f={f} at={T.s(57)} out={T.s(58) + 40} x={1400} y={GY - 560} from={2.4} cfg={SPR.snap}>
            <Stamp text="no" s={1.6} />
          </Pop>
        </Layer>
        <Layer depth={1.05} name="air">
          <Motes f={f} n={16} seed={20} color={C.glowWarm} />
        </Layer>
      </Camera>
      <Overlay>
        <BigText f={f} at={T.find(56, "free")} out={T.s(57) - 6} text="salary: $0" x={760} y={200} size={84} color={C.mustard} />
        <BigText f={f} at={T.find(58, "nothing") - 10} out={T.s(59)} text="rejected… for $0" x={960} y={200} size={84} />
        <BigText f={f} at={hired} out={retire - 10} text="1954: hired" x={1100} y={200} size={90} color={C.chartUp} />
        <Pop f={f} at={retire - 6} x={960} y={250}>
          <rect x={-420} y={-110} width={840} height={220} rx={24} fill={C.cream} />
          <circle cx={290} cy={-10} r={16} fill={C.royalRed} />
          <text x={290} y={46} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill={C.inkSoft}>new york</text>
          <circle cx={-290} cy={-10} r={16} fill={C.royalRed} />
          <text x={-290} y={46} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill={C.inkSoft}>omaha</text>
        </Pop>
        <DrawArrow f={f} at={T.find(60, "omaha") - 30} x1={1230} y1={225} x2={690} y2={225} bend={0.18} color={C.royalRed} />
      </Overlay>
    </AbsoluteFill>
  );
};

/* ───────────────────────── registry ───────────────────────── */
export const CH3: BShot[] = [
  { id: "cities", first: 31, trans: () => ({ type: "whip", dur: 28, dir: -1 }), render: (f, T) => <Cities f={f} T={T} /> },
  { id: "harvard", first: 39, trans: () => ({ type: "whip", dur: 28, dir: 1 }), render: (f, T) => <Harvard f={f} T={T} /> },
  { id: "columbia", first: 44, trans: () => ({ type: "whip", dur: 28, dir: 1 }), render: (f, T) => <Columbia f={f} T={T} /> },
  { id: "stage", first: 50, trans: () => ({ type: "iris", dur: 36, x: 960, y: 460, feather: 300 }), render: (f, T) => <Stage f={f} T={T} /> },
  { id: "certwall", first: 53, trans: () => ({ type: "whip", dur: 28, dir: 1 }), render: (f, T) => <CertWall f={f} T={T} /> },
  { id: "graham", first: 56, trans: () => ({ type: "whip", dur: 28, dir: -1 }), render: (f, T) => <GrahamOffice f={f} T={T} /> },
];

void Glow;
void Newspaper;
void Lamp;
void ColumnBuilding;
void PendantLamp;
void Rug;
void Chair;
void Zzz;
void noise1;
