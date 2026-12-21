// Chapter 15: the recap gallery and the finale. Sentences 181-189.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Camera, Layer } from "../../components/camera/Camera";
import { Character } from "../../components/character/Character";
import { Act } from "../../components/character/types";
import { Glow, Motes } from "../../components/fx/fx";
import { Coin } from "../../components/props/biz";
import { Gear } from "../../components/props/props";
import { Hills, Sky } from "../../sets/kit";
import { C } from "../../style/tokens";
import { E, clamp, mixHex, rand, shade, tween } from "../../lib/anim";
import { EShot, walker } from "./shot";
import { T, at, moves } from "./tl";
import { Overlay, Tag, headAt } from "../buffett/sets";
import { AX, SAM } from "./cast";
import { LightPool } from "../jensen/world";
import { RoomBack, RoomFloor } from "../elon/sets";
import { CoinMound } from "../elon/things";
import { FlipPhone, LoopIcon, PhoneSea, ShareTray, TearPad, fadeIn, popIn } from "./props";
import { Hall } from "./ch7";

/** A gallery frame with a soft spotlight. Origin = frame centre. */
const Exhibit: React.FC<{ id: string; on: number; children: React.ReactNode; color?: string }> = ({ id, on, children, color = C.nightTop }) => (
  <g>
    <path d="M-120,-560 L120,-560 L460,420 L-460,420 Z" fill={C.windowGlow} opacity={0.12 * on} />
    <rect x={-400} y={-270} width={800} height={540} rx={12} fill={C.brassDark} />
    <rect x={-384} y={-254} width={768} height={508} rx={8} fill={C.brass} />
    <rect x={-366} y={-236} width={732} height={472} rx={6} fill={color} />
    <svg x={-366} y={-236} width={732} height={472} viewBox="-366 -236 732 472" overflow="hidden">{children}</svg>
    <rect x={-366} y={-236} width={732} height={472} rx={6} fill="#000" opacity={0.35 * (1 - on)} />
    <Glow id={id} x={0} y={0} r={420} color={C.windowGlow} opacity={0.18 * on} />
  </g>
);

// ───────────────────────────────────────── S74 the recap gallery (181-186)
const EX = [1700, 3000, 4300, 5600, 6900];
const recK = (T: T) =>
  moves([
    at(0, 1150, 480, 0.95),
    at(T.s(182) - 10, EX[0] - 160, 480, 1.0, 36),
    at(T.s(183) - 10, EX[1] - 160, 480, 1.0, 36),
    at(T.s(184) - 10, EX[2] - 160, 480, 1.0, 36),
    at(T.s(185) - 10, EX[3] - 160, 480, 1.0, 36),
    at(T.s(186) - 10, EX[4] - 160, 480, 1.0, 36),
    at(T.find(186, "zero") - 20, EX[4] - 220, 500, 1.06, 50),
  ]);
const Recap: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = recK(T);
  const tTh = T.find(181, "think");
  const tAp = T.find(182, "app");
  const tNo = T.find(182, "nobody");
  const tFa = T.find(183, "factory");
  const t90 = T.find(184, "900");
  const tPl = T.find(184, "platform");
  const tFi = T.find(185, "five");
  const tFo = T.find(186, "fortune");
  const tZe = T.find(186, "zero");
  const tSh = T.find(186, "shares");
  // Sam walks from exhibit to exhibit, arriving at each as its sentence begins
  const stops = [700, ...EX.map((x) => x - 620)];
  const starts = [181, 182, 183, 184, 185, 186].map((s) => T.s(s));
  let sx = stops[0];
  let walk = { phase: 0, amt: 0 };
  for (let i = 1; i < stops.length; i++) {
    if (f >= starts[i] - 40) {
      const w = walker(f, starts[i] - 40, starts[i] + 20, stops[i - 1], stops[i], 1.15);
      sx = w.x;
      walk = w.walk;
    }
  }
  const lit = (i: number) => fadeIn(f, starts[i + 1] - 20, 30);
  const sam: Act = { seed: 3001, expr: [[0, "earnest"], [tTh, "curious"], [starts[1] + 20, "happy"], [tNo, "sad"], [starts[2] + 20, "proud"], [starts[3] + 20, "joy"], [starts[4] + 20, "scheming"], [tFo, "proud"], [tZe, "happy"]], gest: [[0, "rest"], [tTh, "think"], [starts[1] + 20, "presentL"], [starts[2] + 20, "explain"], [starts[3] + 20, "presentL"], [t90, "explainHi"], [starts[4] + 20, "hips"], [starts[5] + 20, "presentL"], [tSh, "shrug"]], look: [[0, 0.6, -0.2]], turn: [[0, 0.3]] };
  const gears = f / 3;
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="rc" focus={1}>
        <Layer depth={0.85} name="room">
          <RoomBack id="rcw" f={f} wall={C.wallOchre} panels="wainscot" lamps={0} night={0.5} x0={-900} x1={7800} />
        </Layer>
        <Layer depth={0.92} name="floor">
          <RoomFloor id="rcf" color={C.woodDark} dark={C.woodDeep} kind="boards" night={0.3} x1={8000} />
        </Layer>
        <Layer depth={1} name="action">
          {/* 1: a phone app almost nobody used */}
          <g transform={`translate(${EX[0]},380)`}>
            <Exhibit id="rc-e0" on={lit(0)} color={mixHex(C.screenBlue, C.nightTop, 0.5)}>
              <g transform={`translate(-120,110) rotate(-8)`}><FlipPhone s={1.2} glow={lit(0)}><LoopIcon s={0.55} glow={1} /></FlipPhone></g>
              {[0, 1].map((i) => <g key={i} transform={`translate(${160 + i * 110},${90}) scale(${1.6 * popIn(f, tAp + i * 12, 20)})`}><circle cy={-20} r={16} fill={C.paper} /><path d="M-22,20 Q-22,-2 0,-2 Q22,-2 22,20 Z" fill={C.paper} /></g>)}
            </Exhibit>
          </g>
          {/* 2: the dealmaking factory */}
          <g transform={`translate(${EX[1]},380)`}>
            <Exhibit id="rc-e1" on={lit(1)} color={C.brickWallDark}>
              <g transform="translate(-240,-150)"><Gear r={66} teeth={12} rot={gears} color={C.brass} /></g>
              <g transform="translate(-140,-110)"><Gear r={44} teeth={10} rot={-gears * 1.5} color={C.brassDark} /></g>
              <rect x={-366} y={110} width={732} height={30} fill={C.steelDark} />
              {Array.from({ length: 6 }, (_, i) => {
                const x = -380 + ((f * 2 + i * 140) % 840);
                return (
                  <g key={i} transform={`translate(${x},110) scale(1.5)`}>
                    <path d="M0,-90 Q16,-70 14,-20 L-14,-20 Q-16,-70 0,-90 Z" fill={C.rocketWhite} />
                    <path d="M-14,-30 L-26,-6 L-14,-12 Z M14,-30 L26,-6 L14,-12 Z" fill={C.royalRed} />
                    <circle cy={-56} r={7} fill={C.screenBlue} />
                  </g>
                );
              })}
              <g transform="translate(200,-140)">{[0, 1, 2, 3, 4].map((i) => <g key={i} transform={`translate(${(i % 3) * 52 - 52},${-Math.floor(i / 3) * 40})`}><Coin r={30} spin={f * 0.02 + i} /></g>)}</g>
            </Exhibit>
          </g>
          {/* 3: a small lab becomes a platform for 900 million */}
          <g transform={`translate(${EX[2]},380)`}>
            <Exhibit id="rc-e2" on={lit(2)} color={C.nightTop}>
              <g transform="translate(-230,90) scale(0.32)"><Hall f={f} id="rc-h" /></g>
              <path d="M-120,40 L-40,40 M-60,20 L-40,40 L-60,60" stroke={C.windowGlow} strokeWidth={8} fill="none" strokeLinecap="round" opacity={fadeIn(f, tPl - 10, 20)} />
              <PhoneSea f={f} x0={-20} x1={350} y0={-200} y1={220} n={260} on={clamp((f - tPl + 10) / 80)} seed={9} />
            </Exhibit>
          </g>
          {/* 4: five days flat */}
          <g transform={`translate(${EX[3]},380)`}>
            <Exhibit id="rc-e3" on={lit(3)} color={C.wallGreen}>
              <g transform="translate(-170,0)"><TearPad s={1.1} torn={Math.min(4.99, clamp((f - starts[4]) / 90) * 5)} pages={5} color={C.mapleDark} /></g>
              <g transform="translate(180,0)">
                {[0, 1, 2, 3].map((i) => <rect key={i} x={-90 + i * 50} y={-90 * popIn(f, tFi + i * 6, 14)} width={22} height={180 * popIn(f, tFi + i * 6, 14)} rx={11} fill={C.shirtWhite} />)}
                <rect x={-120} y={-11} width={240} height={22} rx={11} fill={C.mustard} transform={`rotate(-28) scale(${popIn(f, tFi + 40, 14)},1)`} />
              </g>
            </Exhibit>
          </g>
          {/* 5: a fortune, and the share tray still empty */}
          <g transform={`translate(${EX[4]},380)`}>
            <Exhibit id="rc-e4" on={lit(4)} color={mixHex(C.wallBlue, C.nightTop, 0.55)}>
              <g transform={`translate(-170,${230 + (1 - E.inOutCubic(clamp((f - tFo + 10) / 60))) * 200})`}><CoinMound w={360} h={220} seed={21} /></g>
              <g transform="translate(190,130)"><ShareTray s={1.2} n={0} /></g>
              <g transform={`translate(190,-120) scale(${popIn(f, tZe - 6, 18)})`}><circle r={60} fill="none" stroke={C.tickerRed} strokeWidth={14} /><path d="M-42,42 L42,-42" stroke={C.tickerRed} strokeWidth={14} strokeLinecap="round" /></g>
            </Exhibit>
          </g>
          {/* gallery benches */}
          {EX.map((x, i) => <g key={i} transform={`translate(${x + 300},905)`}><rect x={-140} y={-80} width={280} height={30} rx={8} fill={C.woodDeep} /><rect x={-120} y={-50} width={20} height={50} fill={C.woodDeep} /><rect x={100} y={-50} width={20} height={50} fill={C.woodDeep} /></g>)}
          {/* visitors in the first room */}
          {[AX.user1, AX.founder3].map((d, i) => <Character key={d.id} design={d} act={{ seed: 3010 + i, expr: [[0, "curious"]], gest: [[0, i ? "think" : "clasp"]], look: [[0, 0.5, -0.4]], turn: [[0, 0.3]] }} f={f} x={EX[0] + 260 + i * 160} y={905 + i * 14} scale={1.0} facing={-1} />)}
          <Character design={SAM} act={sam} f={f} x={sx} y={905} scale={1.15} walk={walk} />
          <Motes f={f} seed={83} n={14} color={C.windowGlow} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S75 the finale: dawn over the crowd (187-189)
const finK = (T: T) =>
  moves([
    at(0, 960, 470, 1.2),
    at(T.find(188, "conviction") - 20, 960, 460, 1.0, 80),
    at(T.find(188, "future") - 20, 1060, 420, 0.86, 90),
    at(T.find(189, "entire") - 20, 960, 500, 1.1, 90),
  ]);
const Finale: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = finK(T);
  const tCo = T.find(187, "code");
  const tCv = T.find(188, "conviction");
  const tPe = T.find(188, "persuading");
  const tBe = T.find(188, "bet");
  const tFu = T.find(188, "future");
  const tEn = T.find(189, "entire");
  const tSa = T.find(189, "Sam");
  const dawn = clamp(f / 600);
  const crowd = clamp((f - tCv + 20) / 80);
  const bets = clamp((f - tBe + 10) / 60);
  const sam: Act = { seed: 3101, expr: [[0, "earnest"], [tCo, "neutral"], [tCv, "proud"], [tFu, "happy"], [tEn, "proud"]], gest: [[0, "rest"], [tCv, "chest"], [tPe, "presentL"], [tFu, "explainHi"], [tEn, "hips"]], look: [[0, 0.4, -0.3], [tFu, 0.7, -0.5], [tEn, 0, 0]], turn: [[0, 0.3], [tEn, 0]] };
  const sunY = 620 - 260 * dawn;
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="fn" focus={1}>
        <Layer depth={0.05} name="sky">
          <Sky id="fn-sky" mode="dusk" f={f} sun={[1500, sunY]} x0={-1600} x1={3600} clouds={6} />
          <rect x={-1600} y={-600} width={5200} height={1800} fill={C.windowGlow} opacity={0.12 * dawn} />
        </Layer>
        <Layer depth={0.3} name="far"><Hills y={720} color={mixHex(C.mtnFarShade, C.duskBottom, 0.5)} seed={301} amp={110} x0={-1600} x1={3600} /></Layer>
        <Layer depth={1} name="ground">
          {/* the glowing future on the horizon, and bets flying to it */}
          <Glow id="fn-sun" x={1500} y={sunY} r={520} color={C.windowGlow} opacity={0.35 + 0.3 * dawn} />
          {Array.from({ length: 30 }, (_, i) => {
            const p = ((f - tBe) / 90 + rand(i, 1)) % 1;
            if (bets <= 0 || p < 0) return null;
            const x0 = 200 + rand(i, 2) * 1300;
            const x = tween(p, 0, 1, x0, 1500);
            const y = tween(p, 0, 1, 1000, sunY) - 200 * Math.sin(p * Math.PI);
            return <g key={i} transform={`translate(${x},${y}) scale(${1 - p * 0.6})`} opacity={bets * (1 - p * p)}><Coin r={22} spin={f * 0.3 + i} /></g>;
          })}
          {/* the valley full of lights: everyone who uses it */}
          <path d="M-1600,760 Q-400,740 200,780 Q700,800 1300,780 Q2000,750 3600,770 L3600,1700 L-1600,1700 Z" fill={mixHex(C.nightMid, C.duskBottom, 0.3 * dawn)} />
          <PhoneSea f={f} x0={-600} x1={2600} y0={790} y1={1100} n={900} on={crowd} seed={17} />
          {/* the ridge Sam stands on */}
          <path d="M520,1400 L560,780 Q700,700 860,690 L1060,690 Q1200,700 1300,780 L1360,1400 Z" fill={C.nightTop} />
          <path d="M560,780 Q700,700 860,690 L1060,690 Q1200,700 1300,780" stroke={C.windowGlow} strokeWidth={8} fill="none" opacity={0.35 + 0.45 * dawn} />
          <LightPool id="fn-lp" x={960} y={695} rx={180} ry={20} color={C.windowGlow} o={0.3} />
          <Character design={SAM} act={sam} f={f} x={960} y={695} scale={1.1} />
          <Motes f={f} seed={85} n={20} color={C.windowGlow} />
        </Layer>
      </Camera>
      <Overlay>
        <Tag f={f} at={tSa} hold={600} text="Sam Altman" k={k} {...headAt(960, 695, 1.1)} dx={-1} dy={0} r={110} arrive="v" />
      </Overlay>
    </AbsoluteFill>
  );
};

export const CH15: EShot[] = [
  { id: "recap", first: 181, trans: () => ({ type: "whip", dur: 26, dir: 1 }), render: (f, T) => <Recap f={f} T={T} /> },
  { id: "finale", first: 187, trans: () => ({ type: "bloom", dur: 40, x: 1200, y: 400 }), render: (f, T) => <Finale f={f} T={T} /> },
];
void shade;
