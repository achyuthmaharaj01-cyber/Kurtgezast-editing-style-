// Chapter 2: childhood. Taipei, Bangkok, the plane to America, Kentucky, Oregon.
// Sentences 12-36.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Camera, Layer } from "../../components/camera/Camera";
import { Character } from "../../components/character/Character";
import { Act, CharacterDesign } from "../../components/character/types";
import { Motes } from "../../components/fx/fx";
import { Pop } from "../../components/info";
import { Book, CoinStack, ContactShadow } from "../../components/props/biz";
import { Books } from "../../components/props/props";
import { Fence, Hills, House, Plant, Rain, Sky, Skyline, Smoke, Tree, Window } from "../../sets/kit";
import { C, SPR } from "../../style/tokens";
import { E, clamp, fbm, mixHex, noise1, rand, shade, spr, tween } from "../../lib/anim";
import { JShot, say, walker } from "./shot";
import { T, at, moves } from "./tl";
import { Overlay, Tag, Thought, headAt } from "../buffett/sets";
import { BABY_BROTHER, EX, FATHER, JEFF_KID, JENSEN_KID, MOTHER } from "./cast";
import { Beam, Curtain, Dust, Glow, Haze, Jet, Lantern, LightPool, Palm, PFloor, Refinery, Scooter, Temple } from "./world";

const KS = 1.3; // child scale
const AS = 1.18; // adult scale

// ───────────────────────────────────────── shared pieces
/** Taipei arcade shophouse row: ground-floor colonnade, balconies, shutters, blank signboards. */
const Shophouses: React.FC<{ y: number; x0: number; n: number; f: number; seed?: number; s?: number }> = ({ y, x0, n, f, seed = 1, s = 1 }) => {
  const walls = [C.wallCream, C.wallOchre, C.wallRose, C.timberWhite, C.wallGreen, C.parchment];
  return (
    <g transform={`translate(0,${y}) scale(${s}) translate(0,${-y})`}>
      {Array.from({ length: n }, (_, i) => {
        const x = x0 + i * 300;
        const h = 520 + rand(i, seed) * 160;
        const wall = walls[Math.floor(rand(i, seed + 1) * walls.length)];
        const sign = [C.royalRed, C.teal, C.mustard, C.navyCloth][Math.floor(rand(i, seed + 2) * 4)];
        return (
          <g key={i}>
            <rect x={x} y={y - h} width={300} height={h} fill={wall} />
            <rect x={x} y={y - h} width={300} height={16} fill={shade(wall, -0.25)} />
            <rect x={x} y={y - h} width={40} height={h} fill="#FFF" opacity={0.05} />
            {/* upper floors: windows with shutters and a balcony */}
            {[0, 1].map((r) => (
              <g key={r}>
                {[0, 1].map((c) => (
                  <g key={c} transform={`translate(${x + 50 + c * 120},${y - h + 50 + r * 150})`}>
                    <rect x={0} y={0} width={80} height={100} rx={4} fill={shade(wall, -0.45)} />
                    <rect x={6} y={6} width={68} height={88} fill={rand(i * 7 + r * 3 + c, seed) > 0.5 ? C.windowWarm : C.slateBlue} opacity={0.7} />
                    <rect x={-16} y={0} width={18} height={100} fill={C.tealDark} opacity={0.8} />
                    <rect x={78} y={0} width={18} height={100} fill={C.tealDark} opacity={0.8} />
                  </g>
                ))}
                <rect x={x + 20} y={y - h + 150 + r * 150} width={260} height={10} fill={shade(wall, -0.3)} />
                {Array.from({ length: 13 }, (_, k) => <rect key={k} x={x + 26 + k * 20} y={y - h + 122 + r * 150} width={4} height={30} fill={shade(wall, -0.35)} />)}
                {rand(i + r, seed + 9) > 0.5 && <path d={`M${x + 40},${y - h + 140 + r * 150} Q${x + 150},${y - h + 160 + r * 150 + 6 * Math.sin(f / 40 + i)} ${x + 260},${y - h + 140 + r * 150}`} stroke={C.ink} strokeWidth={2} fill="none" opacity={0.4} />}
                {rand(i + r, seed + 9) > 0.5 && [0, 1, 2, 3].map((k) => <rect key={`l${k}`} x={x + 70 + k * 50} y={y - h + 146 + r * 150} width={22} height={34} fill={[C.shirtWhite, C.coralBlouse, C.sage, C.mustard][k]} transform={`rotate(${3 * Math.sin(f / 30 + k)},${x + 81 + k * 50},${y - h + 146 + r * 150})`} />)}
              </g>
            ))}
            {/* vertical signboard: a blank lacquer board with brass edges (no lettering) */}
            <rect x={x + 250} y={y - h + 60} width={40} height={240} rx={6} fill={sign} />
            <rect x={x + 254} y={y - h + 64} width={32} height={232} rx={4} fill="none" stroke={C.brass} strokeWidth={3} />
            {/* arcade: columns and the shaded walkway */}
            <rect x={x} y={y - 200} width={300} height={200} fill={shade(wall, -0.5)} />
            <rect x={x + 20} y={y - 180} width={260} height={180} fill={C.windowWarm} opacity={0.25} />
            {Array.from({ length: 6 }, (_, k) => <rect key={k} x={x + 30 + k * 42} y={y - 150} width={30} height={150} fill={shade(wall, -0.3)} />)}
            <rect x={x - 12} y={y - 214} width={324} height={20} fill={shade(wall, -0.15)} />
            <rect x={x - 10} y={y - 200} width={30} height={200} fill={shade(wall, -0.08)} />
            <rect x={x - 10} y={y - 200} width={8} height={200} fill="#FFF" opacity={0.12} />
          </g>
        );
      })}
    </g>
  );
};

/** Long-tail boat on the canal. */
const Boat: React.FC<{ s?: number; f: number; color?: string }> = ({ s = 1, f, color = C.wood }) => (
  <g transform={`scale(${s}) rotate(${1.5 * Math.sin(f / 30)})`}>
    <path d="M-220,-30 Q-210,10 -150,20 L180,20 Q240,0 260,-60 L230,-40 Q200,-20 140,-26 L-200,-26 Z" fill={color} />
    <path d="M-210,-30 L230,-36" stroke={shade(color, 0.25)} strokeWidth={6} />
    <rect x={-200} y={-10} width={400} height={6} fill={C.royalRed} opacity={0.7} />
    <ellipse cx={-180} cy={-40} rx={26} ry={16} fill={C.steelDark} />
    <path d="M-190,-40 L-300,10" stroke={C.steelDark} strokeWidth={6} />
    {[-40, 40, 110].map((x, i) => <path key={i} d={`M${x - 28},-26 Q${x},-60 ${x + 28},-26 Z`} fill={[C.mustard, C.coralBlouse, C.sage][i]} />)}
  </g>
);

const Water: React.FC<{ y: number; f: number; x0?: number; x1?: number; color?: string }> = ({ y, f, x0 = -1400, x1 = 3400, color = C.canal }) => (
  <g>
    <rect x={x0} y={y} width={x1 - x0} height={800} fill={color} />
    <rect x={x0} y={y} width={x1 - x0} height={300} fill={C.canalDark} opacity={0.25} />
    {Array.from({ length: 70 }, (_, i) => {
      const xx = x0 + ((rand(i, 3) * (x1 - x0) + f * 0.6) % (x1 - x0));
      const yy = y + 20 + Math.pow(rand(i, 5), 1.5) * 500;
      return <rect key={i} x={xx} y={yy} width={30 + rand(i, 7) * 60} height={4} rx={2} fill="#FFF" opacity={0.12 + 0.1 * Math.sin(f / 20 + i)} />;
    })}
  </g>
);

// ───────────────────────────────────────── S04 taipei (12-15)
const taipeiK = (T: T) =>
  moves([
    at(0, 960, 400, 1.0),
    at(T.find(12, "Taipei") - 10, 960, 520, 1.12, 90),
    at(T.find(12, "boy") - 30, 1080, 640, 1.85, 60),
    at(T.s(13) + 50, 1040, 600, 1.35, 60),
    at(T.s(14) - 6, 760, 560, 1.6, 50),
    at(T.find(14, "mother") - 12, 1300, 560, 1.6, 40),
    at(T.s(15) - 6, 1000, 520, 1.2, 60),
    at(T.find(15, "oil") - 10, 1040, 530, 1.36, 130),
  ]);

const Taipei: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = taipeiK(T);
  const GY = 860;
  const born = T.find(13, "born");
  const kid: Act = {
    seed: 41,
    expr: [[0, "curious"], [T.find(12, "boy") - 20, "happy"], [T.s(13), "joy"], [T.s(14), "happy"], [T.s(15), "curious"]],
    gest: [[0, "rest"], [T.find(12, "boy"), "wave"], [T.find(12, "boy") + 70, "rest"], [T.s(15), "hold"]],
    look: [[0, 0.4, 0], [T.find(12, "boy") - 20, 0, 0.1], [T.s(14), -0.6, -0.4], [T.find(14, "mother"), 0.6, -0.4], [T.s(15), 0, 0]],
    turn: [[0, 0.2], [T.find(12, "boy") - 20, 0]],
    hop: [T.find(12, "boy") + 4],
  };
  const jeff: Act = { seed: 42, expr: [[0, "happy"], [T.s(15), "curious"]], gest: [[0, "hips"], [T.s(14), "rest"]], look: [[0, 0.6, 0]], turn: [[0, 0.3]] };
  const baby: Act = { seed: 43, expr: [[0, "joy"]], gest: [[0, "cheer"], [born + 60, "rest"]], look: [[0, -0.5, 0]], hop: [born + 10, born + 40] };
  const dad: Act = {
    seed: 44,
    expr: [[0, "earnest"], [T.s(14), "proud"], [T.s(15), "earnest"]],
    gest: [[0, "rest"], [T.s(14), "show"], [T.find(14, "mother") - 10, "rest"], [T.s(15) + 20, "point"]],
    look: [[0, 0.7, 0.4], [T.s(14), 0, 0], [T.s(15) + 20, -0.9, -0.3]],
    turn: [[0, 0.3], [T.s(15) + 20, -0.4]],
  };
  const mom: Act = {
    seed: 45,
    expr: [[0, "happy"], [T.find(14, "mother"), "proud"], [T.s(15), "nervous"]],
    gest: [[0, "clasp"], [T.find(14, "mother"), "present"], [T.find(14, "mother") + 80, "clasp"]],
    look: [[0, -0.7, 0.4], [T.find(14, "mother"), 0, 0], [T.s(15), -0.8, -0.2]],
    turn: [[0, -0.3]],
  };
  const sc1 = tween(f, 0, 900, -500, 2600);
  const sc2 = tween(f, 200, 1100, 2600, -600);
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="tpe" dof={[[0, 0], [T.find(12, "boy") - 30, 2]]}>
        <Layer depth={0.2} name="sky">
          <Sky id="tpe-sky" mode="day" f={f} x0={-900} x1={3000} sun={[1500, 60]} clouds={6} />
          <Hills y={330} color={mixHex(C.mtnFar, C.skyDayBottom, 0.35)} seed={3} amp={140} x0={-900} x1={3000} />
          <Hills y={420} color={mixHex(C.hillShade, C.skyDayBottom, 0.35)} seed={9} amp={90} x0={-900} x1={3000} />
          <Haze id="tpe-h0" y0={150} y1={520} color={C.skyDayBottom} o={0.5} />
        </Layer>
        <Layer depth={0.55} name="far-row">
          <Shophouses y={640} x0={-800} n={13} f={f} seed={5} s={0.85} />
          <Haze id="tpe-h1" y0={200} y1={660} color={C.skyDayBottom} o={0.45} />
          {/* overhead wires and lanterns across the street */}
          <path d="M-900,180 Q960,300 3000,180" stroke={C.ink} strokeWidth={3} fill="none" opacity={0.5} />
        </Layer>
        <Layer depth={0.85} name="street">
          <rect x={-900} y={GY - 60} width={3900} height={600} fill={C.stone} />
          <PFloor id="tpe-rd" y={GY - 60} x0={-900} x1={3000} depth={500} color={C.slate} dark={C.slateDark} kind="tiles" rows={5} cols={30} />
          <g transform={`translate(${sc1},${GY + 40})`}><Scooter s={0.8} color={C.teal} roll={f * 6} /></g>
          <g transform={`translate(${sc2},${GY + 70}) scale(-1,1)`}><Scooter s={0.85} color={C.mustard} roll={-f * 6} /></g>
          {[200, 700, 1200, 1700].map((x, i) => <Lantern key={i} x={x} y={190 + (i % 2) * 20} f={f} s={1.1} seed={i} color={i % 2 ? C.royalRed : C.mustard} />)}
        </Layer>
        <Layer depth={1} name="home">
          {/* the family's shopfront home */}
          <Shophouses y={GY} x0={420} n={4} f={f} seed={12} />
          <rect x={-900} y={GY} width={3900} height={400} fill={shade(C.stone, -0.05)} />
          <rect x={-900} y={GY} width={3900} height={10} fill={shade(C.stone, 0.2)} />
          <LightPool id="tpe-lp" x={1050} y={GY + 30} rx={600} ry={60} color={C.windowGlow} o={0.2} />
          <Character design={FATHER} act={dad} f={f} x={760} y={GY + 30} scale={AS} />
          <Character design={JEFF_KID} act={jeff} f={f} x={930} y={GY + 40} scale={KS} />
          <Character design={JENSEN_KID} act={kid} f={f} x={1080} y={GY + 48} scale={KS} />
          <Character design={BABY_BROTHER} act={baby} f={f} x={1200} y={GY + 46} scale={KS * 0.8} />
          <Character design={MOTHER} act={mom} f={f} x={1340} y={GY + 30} scale={AS} />
          {/* dad's chemistry flask, mum's little chalkboard */}
          <Pop f={f} at={T.find(14, "chemical") - 6} x={640} y={GY - 300} cfg={SPR.bouncy} out={T.e(14) + 30}>
            <g>
              <path d="M-16,-60 L16,-60 L16,-20 L44,40 Q46,52 34,52 L-34,52 Q-46,52 -44,40 L-16,-20 Z" fill={C.chalk} opacity={0.9} />
              <path d="M-30,20 L30,20 L40,42 Q40,48 34,48 L-34,48 Q-40,48 -40,42 Z" fill={C.magicTeal} />
              {[0, 1, 2].map((i) => <circle key={i} cx={-10 + i * 12} cy={10 - ((f / 2 + i * 20) % 50)} r={4} fill={C.magicTeal} opacity={0.7} />)}
            </g>
          </Pop>
          <Pop f={f} at={T.find(14, "taught") - 6} x={1470} y={GY - 300} cfg={SPR.bouncy} out={T.e(14) + 30}>
            <g>
              <rect x={-70} y={-50} width={140} height={100} rx={8} fill={C.woodDark} />
              <rect x={-60} y={-40} width={120} height={80} fill={C.chalk} />
              <circle cx={-30} cy={-10} r={12} fill="none" stroke={C.chalkLine} strokeWidth={4} />
              <path d="M0,10 L20,-20 L40,10 Z" fill="none" stroke={C.chalkLine} strokeWidth={4} />
              <rect x={-44} y={16} width={30} height={14} fill="none" stroke={C.chalkLine} strokeWidth={4} />
            </g>
          </Pop>
        </Layer>
        <Layer depth={1.4} name="fg">
          <g transform={`translate(${tween(f, 300, 1300, -400, 2600)},1100)`}><Scooter s={1.5} color={C.royalRed} roll={f * 5} /></g>
          <rect x={-300} y={-400} width={120} height={1700} fill={shade(C.wallOchre, -0.45)} />
          <Lantern x={2050} y={40} f={f} s={1.8} seed={8} />
        </Layer>
      </Camera>
      <Overlay>
        <Tag f={f} at={T.find(12, "Jen")} hold={T.e(12) - T.find(12, "Jen") + 60} text="Jen-Hsun Huang" k={k} {...headAt(1080, GY + 48, KS, "child")} dx={-330} dy={-385} r={100} arrive="v" />
      </Overlay>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S05 bangkok (16-20)
const bkkK = (T: T) =>
  moves([
    at(0, 620, 520, 1.15),
    at(T.s(17) - 10, 1100, 420, 1.12, 70),
    at(T.s(18) + 40, 1400, 380, 1.05, 80),
    at(T.s(19) - 8, 760, 480, 1.35, 54),
    at(T.s(20) + 60, 820, 500, 1.25, 70),
  ]);

const Bangkok: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = bkkK(T);
  const GY = 760;
  const dark = clamp(tween(f, T.s(17), T.s(18) + 80, 0, 1, E.inOutSine)) * (1 - 0.5 * clamp((f - T.s(20)) / 120));
  const sky = mixHex(C.skyDayTop, C.stormTop, dark * 0.8);
  const dad: Act = {
    seed: 51,
    expr: [[0, "happy"], [T.s(17), "nervous"], [T.s(18), "sad"], [T.s(19), "curious"], [T.find(19, "York"), "happy"], [T.s(20), "earnest"]],
    gest: [[0, "hips"], [T.s(17), "rest"], [T.s(18), "fold"], [T.s(19), "think"], [T.s(20) + 30, "fist"]],
    look: [[0, 0.5, 0.2], [T.s(18), 0.8, -0.5], [T.s(19), -0.5, -0.8], [T.s(20), 0.6, 0.3]],
    turn: [[0, 0.3], [T.s(19), -0.2], [T.s(20), 0.4]],
  };
  const mom: Act = { seed: 52, expr: [[0, "happy"], [T.s(18), "nervous"]], gest: [[0, "clasp"], [T.s(18), "hold"]], look: [[0, -0.6, 0], [T.s(18), 0.8, -0.4]], turn: [[0, -0.3]] };
  const boys = [JEFF_KID, JENSEN_KID].map((d, i) => ({
    d,
    a: {
      seed: 53 + i,
      expr: [[0, "joy"], [T.s(17), "curious"], [T.s(18), "nervous"]],
      gest: [[0, i ? "cheer" : "wave"], [T.s(16) + 60, "rest"], [T.s(18), "clasp"]],
      look: [[0, i ? -0.4 : 0.4, 0], [T.s(18), 0.8, -0.5]],
      hop: [T.s(16) + 10 + i * 14],
    } as Act,
  }));
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="bkk" dof={[[0, 0], [T.s(19) - 10, 0], [T.s(19) + 40, 2]]}>
        <Layer depth={0.15} name="sky">
          <rect x={-900} y={-900} width={4000} height={2400} fill={sky} />
          <Sky id="bkk-sky" mode="day" f={f} x0={-900} x1={3000} sun={[1800, 0]} clouds={7} />
          <rect x={-900} y={-900} width={4000} height={2400} fill={C.stormTop} opacity={dark * 0.65} />
        </Layer>
        <Layer depth={0.4} name="far">
          <Refinery x={2100} y={500} s={0.9} f={f} color={mixHex(C.mtnFarShade, C.skyDayBottom, 0.3)} />
          {/* distant unrest: dark smoke columns rising far away */}
          {[1700, 2400].map((x, i) => (
            <g key={i} opacity={dark}>
              <Smoke x={x} y={480} f={f} s={1.6} color={mixHex(C.slateDark, C.stormTop, 0.4)} n={8} />
            </g>
          ))}
          <Skyline y={520} seed={14} color={mixHex(C.slateBlue, C.skyDayBottom, 0.5)} f={f} x0={-900} x1={3000} hmin={60} hmax={220} />
          <Haze id="bkk-h1" y0={250} y1={540} color={C.skyDayBottom} o={0.5} />
        </Layer>
        <Layer depth={0.7} name="temple">
          <Temple x={1350} y={560} s={0.75} f={f} />
          <Palm x={500} y={580} s={0.8} f={f} seed={2} />
          <Palm x={2100} y={580} s={0.9} f={f} seed={4} lean={-1} />
          <Water y={560} f={f} x0={-900} x1={3000} />
          <g transform={`translate(${tween(f, 0, 1600, -400, 2400)},620)`}><Boat s={0.7} f={f} /></g>
          <g transform={`translate(${tween(f, 0, 1600, 2600, 400)},700) scale(-1,1)`}><Boat s={0.8} f={f} color={C.woodDark} /></g>
        </Layer>
        <Layer depth={1} name="porch">
          {/* the wooden canal-side house porch */}
          <rect x={-700} y={GY} width={1900} height={70} fill={C.wood} />
          {Array.from({ length: 19 }, (_, i) => <rect key={i} x={-700 + i * 100} y={GY} width={3} height={70} fill={C.woodDark} opacity={0.5} />)}
          {Array.from({ length: 8 }, (_, i) => <rect key={`p${i}`} x={-660 + i * 240} y={GY + 70} width={30} height={400} fill={C.woodDark} />)}
          <rect x={-700} y={-500} width={420} height={GY + 500} fill={C.wood} />
          <rect x={-700} y={-500} width={420} height={GY + 500} fill="#000" opacity={0.12} />
          <Window id="bkk-w" x={-490} y={300} w={240} h={260} mode="day" f={f} frame={C.woodDark} />
          <path d="M-760,-40 L-220,-40 L-180,40 L-800,40 Z" fill={C.templeRoof} />
          <rect x={-780} y={34} width={600} height={14} fill={C.templeRoofDark} />
          {/* porch rail */}
          <rect x={-280} y={GY - 110} width={1480} height={12} fill={C.woodDark} />
          {Array.from({ length: 30 }, (_, i) => <rect key={`r${i}`} x={-270 + i * 50} y={GY - 100} width={8} height={100} fill={C.woodDark} />)}
          <Character design={FATHER} act={dad} f={f} x={640} y={GY + 10} scale={AS} />
          <Character design={MOTHER} act={mom} f={f} x={840} y={GY + 10} scale={AS} />
          {boys.map((b, i) => <Character key={i} design={b.d} act={b.a} f={f} x={300 + i * 150} y={GY + 16} scale={KS} />)}
          {/* plants in pots on the porch rail */}
          {[-200, 1080].map((x, i) => <Plant key={i} x={x} y={GY + 4} s={1.1} f={f} />)}
          {/* father's memory of New York: a city of towers in a thought cloud */}
          <Pop f={f} at={T.find(19, "visited") - 10} x={440} y={210} cfg={SPR.bouncy} out={T.e(20) + 20}>
            <Thought x={0} y={0} r={160} tail={[1, 1]}>
              <g transform="translate(-140,80)">
                {[[0, 120], [40, 200], [90, 150], [130, 240], [180, 170], [220, 130]].map(([x, h], i) => (
                  <g key={i}>
                    <rect x={x} y={-h} width={36} height={h} fill={i === 3 ? C.steelBlue : C.slateBlue} />
                    {i === 3 && <path d={`M${x},${-h} L${x + 18},${-h - 50} L${x + 36},${-h} Z`} fill={C.steelBlue} />}
                    {Array.from({ length: Math.floor(h / 26) }, (_, j) => <rect key={j} x={x + 8} y={-h + 10 + j * 26} width={20} height={10} fill={C.windowWarm} opacity={0.8} />)}
                  </g>
                ))}
              </g>
            </Thought>
          </Pop>
          <Pop f={f} at={T.find(20, "safer") - 6} x={1220} y={420} cfg={SPR.bouncy} out={T.e(20) + 20}>
            <g transform="scale(0.55)">
              <House x={0} y={100} w={300} h={180} f={f} wall={C.timberWhite} roof={C.roofRed} door={C.teal} porch />
              <Tree x={200} y={100} s={0.7} f={f} />
            </g>
          </Pop>
        </Layer>
        <Layer depth={1.4} name="fg">
          <Palm x={1950} y={1300} s={1.4} f={f} seed={7} lean={-1} />
          {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${-300 + i * 30},1200 Q${-260 + i * 40 + 20 * fbm(f / 80, i)},900 ${-200 + i * 50},${700 + rand(i, 2) * 100}`} stroke={i % 2 ? C.palm : C.palmDark} strokeWidth={18} fill="none" strokeLinecap="round" />)}
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S06 study (21-23)
const studyK = (T: T) =>
  moves([
    at(0, 960, 520, 1.25),
    at(T.find(22, "dictionary") - 10, 900, 600, 1.6, 50),
    at(T.find(22, "drilled") - 10, 1060, 560, 1.4, 50),
    at(T.s(23) - 6, 1600, 470, 1.4, 50),
    at(T.s(23) + 50, 1570, 485, 1.56, 220),
  ]);

const Study: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = studyK(T);
  const GY = 860;
  const card = (i: number) => T.find(22, "ten") + i * 22;
  const mom: Act = {
    seed: 61,
    expr: [[0, "nervous"], [T.s(22), "earnest"], [T.find(22, "drilled"), "proud"], [T.s(23), "happy"]],
    gest: [[0, "clasp"], [T.find(22, "dictionary") - 10, "hold"], [card(0), "show"], [T.find(22, "drilled"), "point"], [T.s(23), "present"]],
    talk: [[T.find(22, "drilled") - 10, T.e(22)]],
    look: [[0, 0.2, 0.3], [card(0), 0.8, 0], [T.s(23), 0.9, -0.3]],
    turn: [[0, 0.4]],
    gesticulate: [[T.find(22, "drilled"), T.e(22)]],
  };
  const kids = [JEFF_KID, JENSEN_KID].map((d, i) => ({
    d,
    a: {
      seed: 62 + i,
      expr: [[0, "curious"], [T.find(22, "drilled"), "earnest"], [T.e(22) - 30, "joy"], [T.s(23), i ? "proud" : "happy"]],
      gest: [[0, "clasp"], [T.find(22, "drilled") + i * 20, "raise"], [T.e(22) - 10, "rest"], [T.s(23), i ? "hips" : "rest"]],
      talk: [[T.find(22, "drilled") + 30 + i * 30, T.find(22, "drilled") + 70 + i * 30]],
      look: [[0, -0.7, 0.2], [T.s(23), i ? 0.3 : -0.2, 0]],
      turn: [[0, -0.35]],
      hop: i ? [T.e(22) - 24] : [],
    } as Act,
  }));
  const fan = f * 7;
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="study" dof={[[0, 0], [T.s(22), 1.6]]}>
        <Layer depth={0.35} name="out">
          <Sky id="st-sky" mode="day" f={f} x0={-900} x1={3000} sun={[1700, 100]} />
          <Palm x={1100} y={700} s={0.9} f={f} seed={6} />
          {/* the international school across the road (seen through the window) */}
          <g transform="translate(1750,640)">
            <rect x={-260} y={-300} width={520} height={300} fill={C.timberWhite} />
            <path d="M-290,-300 L0,-420 L290,-300 Z" fill={C.redTile} />
            {Array.from({ length: 8 }, (_, i) => <rect key={i} x={-230 + (i % 4) * 120} y={-260 + Math.floor(i / 4) * 120} width={70} height={80} fill={C.slateBlue} />)}
            <rect x={-6} y={-560} width={6} height={140} fill={C.steelDark} />
            <rect x={0} y={-560} width={70} height={44} fill={C.teal} opacity={0.9 + 0.1 * Math.sin(f / 10)} />
          </g>
          <Haze id="st-h" y0={300} y1={700} color={C.skyDayBottom} o={0.35} />
        </Layer>
        <Layer depth={0.85} name="room">
          <path fillRule="evenodd" d="M-900,-500 L3000,-500 L3000,700 L-900,700 Z M1340,120 L2140,120 L2140,600 L1340,600 Z" fill={C.wallGreen} />
          <rect x={-900} y={460} width={3900} height={240} fill={shade(C.wallGreen, -0.12)} />
          <rect x={-900} y={452} width={3900} height={10} fill={C.woodDark} />
          {/* louvred shutters */}
          {[1240, 2140].map((x, i) => (
            <g key={i}>
              <rect x={x} y={120} width={100} height={480} fill={C.teal} />
              {Array.from({ length: 16 }, (_, j) => <rect key={j} x={x + 8} y={132 + j * 29} width={84} height={10} fill={C.tealDark} />)}
            </g>
          ))}
          <rect x={1320} y={600} width={840} height={24} fill={C.woodLight} />
          <rect x={1340} y={120} width={800} height={14} fill={C.woodDark} />
          <rect x={1734} y={120} width={12} height={480} fill={C.woodDark} />
          <g transform="translate(-300,380)">
            <rect x={-200} y={0} width={400} height={16} fill={C.woodDark} />
            <g transform="translate(-170,0)"><Books x={0} y={0} n={9} seed={4} /></g>
          </g>
          {/* family shrine shelf, calendar-free wall: framed picture, clock */}
          <g transform="translate(200,240)">
            <rect x={-150} y={-10} width={300} height={20} fill={C.woodDark} />
            <rect x={-40} y={-90} width={80} height={80} rx={6} fill={C.lacquer} />
            <circle cx={0} cy={-50} r={22} fill={C.templeGold} />
            {[-100, 100].map((x, i) => <g key={i}><rect x={x - 6} y={-50} width={12} height={40} fill={C.shirtWhite} /><ellipse cx={x} cy={-58} rx={6} ry={10} fill={C.fire} opacity={0.6 + 0.4 * noise1(f / 8, i)} /></g>)}
          </g>
          <PFloor id="st-fl" y={700} x0={-900} x1={3000} depth={600} color={C.floor} dark={C.floorDark} kind="boards" />
          <Beam id="st-b" x={1740} y={130} w0={800} w1={1200} h={800} tilt={-700} color={C.windowGlow} o={0.22} />
          {/* ceiling fan */}
          <g transform="translate(900,-60)">
            <rect x={-4} y={-200} width={8} height={170} fill={C.steelDark} />
            <ellipse cx={0} cy={-24} rx={30} ry={14} fill={C.woodDark} />
            {[0, 1, 2].map((i) => {
              const a = ((fan + i * 120) * Math.PI) / 180;
              return <ellipse key={i} cx={Math.cos(a) * 130} cy={-24 + Math.sin(a) * 18} rx={Math.abs(Math.cos(a)) * 120 + 20} ry={10} fill={C.wood} />;
            })}
          </g>
          <Dust f={f} x0={1300} x1={2100} y0={140} y1={700} n={24} seed={3} />
        </Layer>
        <Layer depth={1} name="table">
          <Character design={MOTHER} act={mom} f={f} x={720} y={800} scale={AS} legs={false} />
          {kids.map((c, i) => <Character key={i} design={c.d} act={c.a} f={f} x={1060 + i * 190} y={790} scale={KS} legs={false} />)}
          {/* low study table seen from above */}
          <g transform="translate(960,820)">
            <path d="M-560,0 L560,0 L500,-120 L-500,-120 Z" fill={C.woodLight} />
            <path d="M-560,0 L560,0 L560,40 L-560,40 Z" fill={C.wood} />
            <rect x={-540} y={40} width={30} height={160} fill={C.woodDark} />
            <rect x={510} y={40} width={30} height={160} fill={C.woodDark} />
            <g transform="translate(-260,-40)"><Book w={170} h={60} color={C.royalRed} /></g>
            {/* picture cards: sun, cat, apple, house, fish (no words) */}
            {[0, 1, 2, 3, 4].map((i) => (
              <Pop key={i} f={f} at={card(i)} x={-60 + i * 110} y={-60} cfg={SPR.bouncy}>
                <g transform={`rotate(${(i - 2) * 5})`}>
                  <rect x={-44} y={-34} width={88} height={68} rx={8} fill={C.paper} />
                  {i === 0 && <circle r={18} fill={C.mustard} />}
                  {i === 1 && <g fill={C.brownCloth}><circle r={16} cy={4} /><path d="M-14,-6 L-10,-22 L-2,-10 Z M14,-6 L10,-22 L2,-10 Z" /></g>}
                  {i === 2 && <g><circle r={16} cy={4} fill={C.royalRed} /><rect x={-2} y={-20} width={4} height={10} fill={C.woodDark} /></g>}
                  {i === 3 && <g><rect x={-16} y={-4} width={32} height={22} fill={C.wallOchre} /><path d="M-22,-4 L0,-22 L22,-4 Z" fill={C.roofRed} /></g>}
                  {i === 4 && <g fill={C.teal}><ellipse rx={20} ry={10} /><path d="M18,0 L32,-12 L32,12 Z" /></g>}
                </g>
              </Pop>
            ))}
            <g transform="translate(420,-50)"><rect x={-40} y={-10} width={80} height={14} rx={6} fill={C.mustard} transform="rotate(-20)" /></g>
          </g>
        </Layer>
        <Layer depth={1.4} name="fg">
          <Plant x={-180} y={1180} s={2.2} f={f} />
          <rect x={2400} y={-500} width={200} height={1800} fill={shade(C.wallGreen, -0.5)} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S07 airport (24-26)
const airK = (T: T) =>
  moves([
    at(0, 1100, 520, 1.1),
    at(T.find(25, "Jensen") - 20, 1300, 520, 1.45, 60),
    at(T.find(25, "plane") - 10, 1600, 420, 1.25, 60),
    at(T.s(26) - 6, 420, 560, 1.55, 50),
    at(T.e(26) - 30, 900, 440, 1.15, 70),
  ]);

const Airport: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = airK(T);
  const GY = 820;
  const board = T.find(25, "boarded");
  const takeoff = T.find(26, "save");
  const boys = [JEFF_KID, JENSEN_KID].map((d, i) => {
    const w = walker(f, board - 80 + i * 20, board + 60 + i * 20, 1060 + i * 150, 1700 + i * 60, KS);
    const climb = clamp((f - board - 40 - i * 20) / 60);
    return { d, w, climb, i };
  });
  const jetX = tween(f, takeoff - 40, takeoff + 220, 1900, 3600, E.inCubic);
  const jetY = tween(f, takeoff + 40, takeoff + 220, 0, -500, E.inCubic);
  const parentsA = (seed: number, sad: boolean): Act => ({
    seed,
    expr: [[0, "nervous"], [board, "sad"], [T.s(26), sad ? "sad" : "earnest"], [takeoff, "sad"]],
    gest: [[0, "clasp"], [board + 20, "wave"], [T.s(26) + 60, "clasp"], [takeoff + 30, "wave"]],
    look: [[0, 0.8, -0.1], [takeoff + 30, 0.9, -0.6]],
    turn: [[0, 0.5]],
  });
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="air" dof={[[0, 1.2]]}>
        <Layer depth={0.2} name="sky">
          <Sky id="air-sky" mode="dusk" f={f} x0={-900} x1={3000} sun={[1900, 280]} clouds={6} />
          <Hills y={520} color={mixHex(C.hillShade, C.duskBottom, 0.4)} seed={2} amp={50} x0={-900} x1={3000} />
        </Layer>
        <Layer depth={0.6} name="terminal">
          <rect x={-900} y={240} width={1800} height={360} fill={mixHex(C.stone, C.duskBottom, 0.25)} />
          {Array.from({ length: 16 }, (_, i) => <rect key={i} x={-860 + i * 108} y={280} width={90} height={170} fill={C.windowWarm} opacity={0.55} />)}
          <rect x={-900} y={232} width={1800} height={20} fill={C.slateDark} />
          {/* control tower */}
          <g transform="translate(700,240)">
            <rect x={-30} y={-280} width={60} height={280} fill={mixHex(C.stone, C.duskBottom, 0.2)} />
            <path d="M-80,-280 L80,-280 L60,-360 L-60,-360 Z" fill={C.steelBlue} />
            <rect x={-60} y={-370} width={120} height={14} fill={C.slateDark} />
            <circle cx={0} cy={-380} r={6} fill={C.royalRed} opacity={0.5 + 0.5 * Math.sin(f / 10)} />
          </g>
          <Haze id="air-h" y0={250} y1={620} color={C.duskBottom} o={0.4} />
          <PFloor id="air-tar" y={600} x0={-900} x1={3600} depth={500} color={mixHex(C.slate, C.duskBottom, 0.15)} dark={C.slateDark} kind="tiles" rows={6} />
          {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={-600 + i * 700} y={700} width={300} height={10} fill={C.mustard} opacity={0.7} />)}
        </Layer>
        <Layer depth={1} name="apron">
          <g transform={`translate(${jetX},${GY - 200 + jetY})`}>
            <Jet s={1.25} f={f} stripe={C.teal} />
          </g>
          {/* boarding stairs */}
          <g transform="translate(1720,820)" opacity={clamp(1 - (f - takeoff + 60) / 30)}>
            <path d="M-120,0 L120,0 L120,-300 L60,-300 Z" fill={C.steel} />
            {Array.from({ length: 10 }, (_, i) => <rect key={i} x={-110 + i * 18} y={-30 - i * 27} width={60} height={8} fill={C.steelDark} />)}
            <path d="M-120,-30 L60,-330" stroke={C.steelDark} strokeWidth={6} />
            <rect x={-130} y={0} width={260} height={20} fill={C.steelDark} />
          </g>
          {boys.map(({ d, w, climb, i }) => {
            const a: Act = {
              seed: 71 + i,
              expr: [[0, "nervous"], [board, i ? "sad" : "earnest"]],
              gest: [[0, "carry"], [board + 120, "wave"]],
              look: [[0, -0.6, 0], [board + 100, -0.9, 0]],
              turn: [[0, -0.3]],
            };
            const x = w.x + climb * 80;
            const y = GY + 20 - climb * 250;
            return (
              <g key={i} opacity={clamp(1 - (f - board - 150 - i * 20) / 20)}>
                <Character design={d} act={a} f={f} x={x} y={y} scale={KS} walk={{ phase: w.walk.phase + climb * 3, amt: Math.max(w.walk.amt, climb > 0 && climb < 1 ? 1 : 0) }} />
                <g transform={`translate(${x + 60},${y - 30})`}>
                  <rect x={-34} y={-50} width={68} height={56} rx={8} fill={i ? C.royalRed : C.navyCloth} />
                  <rect x={-12} y={-62} width={24} height={14} rx={4} fill="none" stroke={C.woodDark} strokeWidth={5} />
                </g>
              </g>
            );
          })}
          {/* the fence and the parents behind it */}
          <Character design={FATHER} act={parentsA(73, false)} f={f} x={300} y={GY - 40} scale={AS} />
          <Character design={MOTHER} act={parentsA(74, true)} f={f} x={480} y={GY - 40} scale={AS} />
          <g>
            {Array.from({ length: 22 }, (_, i) => <rect key={i} x={-200 + i * 50} y={GY - 230} width={6} height={260} fill={C.steelDark} />)}
            {Array.from({ length: 22 }, (_, i) =>
              Array.from({ length: 6 }, (_, j) => <path key={`${i}-${j}`} d={`M${-200 + i * 50},${GY - 220 + j * 42} l50,42 M${-150 + i * 50},${GY - 220 + j * 42} l-50,42`} stroke={C.steel} strokeWidth={2} opacity={0.55} />),
            )}
            <rect x={-200} y={GY - 236} width={1100} height={8} fill={C.steelDark} />
          </g>
        </Layer>
        <Layer depth={1.4} name="fg">
          <g transform="translate(-200,1150)">
            <rect x={0} y={-160} width={500} height={160} rx={20} fill={C.mustard} />
            <rect x={20} y={-220} width={200} height={70} rx={14} fill={shade(C.mustard, -0.1)} />
            <circle cx={90} cy={0} r={50} fill={C.teeBlack} />
            <circle cx={400} cy={0} r={50} fill={C.teeBlack} />
          </g>
        </Layer>
      </Camera>
      <Overlay>
        <Tag f={f} at={T.find(25, "Jeff")} hold={130} text="Jeff" k={k} {...headAt(boys[0].w.x + boys[0].climb * 80, GY + 20 - boys[0].climb * 250, KS, "child")} dx={-260} dy={-170} r={115} />
      </Overlay>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S08 oneida (27-30)
const BULLY1: CharacterDesign = { ...EX.bully1, kind: "adult", build: 1.1 };
const BULLY2: CharacterDesign = { ...EX.bully2, kind: "adult" };

const Campus: React.FC<{ f: number; id: string; grey?: number }> = ({ f, id, grey = 0 }) => (
  <g>
    {/* red-brick hall with a white cupola */}
    <g transform="translate(1250,620)">
      <rect x={-380} y={-300} width={760} height={300} fill={mixHex(C.brickWall, C.slate, grey * 0.4)} />
      {Array.from({ length: 12 }, (_, r) => <rect key={r} x={-380} y={-300 + r * 25} width={760} height={2} fill={C.brickWallDark} opacity={0.4} />)}
      {Array.from({ length: 12 }, (_, i) => <rect key={i} x={-340 + (i % 6) * 122} y={-260 + Math.floor(i / 6) * 130} width={60} height={90} fill={C.slateBlue} stroke={C.shirtWhite} strokeWidth={6} />)}
      <path d="M-410,-300 L0,-400 L410,-300 Z" fill={C.roofSlate} />
      <rect x={-40} y={-470} width={80} height={80} fill={C.shirtWhite} />
      <path d="M-56,-470 L0,-530 L56,-470 Z" fill={C.roofSlate} />
      <rect x={-50} y={-110} width={100} height={110} fill={C.shirtWhite} />
      <rect x={-34} y={-96} width={68} height={96} fill={C.woodDark} />
    </g>
    {/* white wooden chapel */}
    <g transform="translate(300,640)">
      <rect x={-160} y={-220} width={320} height={220} fill={C.timberWhite} />
      {Array.from({ length: 9 }, (_, r) => <rect key={r} x={-160} y={-220 + r * 24} width={320} height={2} fill={C.timberWhiteShade} />)}
      <path d="M-190,-220 L0,-320 L190,-220 Z" fill={C.roofSlate} />
      <rect x={-34} y={-420} width={68} height={110} fill={C.timberWhite} />
      <path d="M-44,-420 L0,-520 L44,-420 Z" fill={C.roofSlate} />
      <rect x={-30} y={-110} width={60} height={110} rx={30} fill={C.woodDark} />
    </g>
  </g>
);

const oneK = (T: T) =>
  moves([
    at(0, 960, 420, 1.0),
    at(40, 960, 400, 1.09, Math.max(60, T.s(28) - 60)),
    at(T.s(28) - 10, 960, 360, 1.15, 60),
    at(T.s(29) - 6, 820, 560, 1.3, 60),
    at(T.s(30) - 6, 1300, 560, 1.45, 50),
  ]);

const Oneida: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = oneK(T);
  const GY = 860;
  const grey = clamp(tween(f, T.s(29), T.s(30) + 60, 0, 1));
  const arrive = T.s(29) - 100;
  const boys = [JEFF_KID, JENSEN_KID].map((d, i) => ({ d, i, w: walker(f, arrive + i * 16, T.s(29) + 60 + i * 16, -200 + i * 140, 640 + i * 150, KS) }));
  const dream = clamp(tween(f, T.find(27, "elite") - 10, T.find(27, "elite") + 20, 0, 1)) * (1 - clamp((f - T.s(29) - 20) / 24));
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="one" dof={[[0, 0], [T.s(29), 1.5]]}>
        <Layer depth={0.15} name="sky">
          <Sky id="one-sky" mode="day" f={f} x0={-900} x1={3000} sun={[300, 40]} clouds={8} />
          <rect x={-900} y={-900} width={4000} height={2400} fill={C.stormTop} opacity={grey * 0.35} />
        </Layer>
        <Layer depth={0.4} name="hills">
          <Hills y={420} color={mixHex(C.hillShade, C.skyDayBottom, 0.45)} seed={11} amp={110} x0={-900} x1={3000} />
          <Hills y={500} color={mixHex(C.hill, C.skyDayBottom, 0.3)} seed={4} amp={80} x0={-900} x1={3000} />
          {Array.from({ length: 14 }, (_, i) => <Tree key={i} x={-700 + i * 260} y={500 + rand(i, 3) * 30} s={0.45} f={f} seed={i} kind={i % 3 ? "round" : "pine"} />)}
          <Haze id="one-h" y0={200} y1={540} color={C.skyDayBottom} o={0.45} />
        </Layer>
        <Layer depth={0.75} name="campus">
          <rect x={-900} y={600} width={4000} height={500} fill={C.grass} />
          <Campus f={f} id="one-c" grey={grey} />
          <Tree x={1900} y={640} s={1.1} f={f} seed={5} />
          <Tree x={-300} y={640} s={1.0} f={f} seed={7} />
        </Layer>
        <Layer depth={1} name="yard">
          <rect x={-900} y={GY - 40} width={4000} height={500} fill={C.grassLight} />
          <path d={`M-900,${GY + 20} Q600,${GY - 10} 2400,${GY + 30}`} stroke={C.dirt} strokeWidth={70} fill="none" />
          <Fence x0={900} x1={2600} y={GY} color={C.timberWhite} />
          {/* tough older kids leaning on the fence */}
          {[[BULLY1, 1250], [BULLY2, 1430]].map(([d, x], i) => (
            <Character key={i} design={d as CharacterDesign} f={f} x={x as number} y={GY + 30} scale={1.12}
              act={{ seed: 81 + i, expr: [[0, "neutral"], [T.s(29) + 40, "scheming"]], gest: [[0, i ? "hips" : "fold"]], look: [[0, -0.9, 0.1]], turn: [[0, -0.5]] }} />
          ))}
          {boys.map(({ d, i, w }) => (
            <Character key={i} design={d} f={f} x={w.x} y={GY + 40 + i * 6} scale={KS} walk={w.walk}
              act={{ seed: 83 + i, expr: [[0, "curious"], [T.s(29) + 30, "nervous"], [T.s(30), i ? "sad" : "nervous"]], gest: [[0, "carry"]], look: [[0, 0.8, -0.2], [T.s(30), 0.9, 0]], turn: [[0, 0.3]] }} />
          ))}
          {boys.map(({ i, w }) => (
            <g key={`b${i}`} transform={`translate(${w.x + 56},${GY + 10})`}>
              <rect x={-30} y={-46} width={60} height={50} rx={8} fill={i ? C.royalRed : C.navyCloth} />
            </g>
          ))}
          {/* the brochure dream: a grand campus that is not real */}
          <g opacity={dream} transform={`translate(1350,300) scale(${0.9 + 0.1 * dream})`}>
            <Thought x={0} y={0} r={190} tail={[-1, 1]}>
              <g transform="translate(0,70)">
                <rect x={-150} y={-120} width={300} height={120} fill={C.marble} />
                {Array.from({ length: 6 }, (_, i) => <rect key={i} x={-130 + i * 50} y={-110} width={16} height={110} fill={C.marbleShade} />)}
                <path d="M-170,-120 L0,-200 L170,-120 Z" fill={C.marbleShade} />
                <rect x={-30} y={-260} width={60} height={70} fill={C.marble} />
                <path d="M-40,-260 L0,-310 L40,-260 Z" fill={C.brass} />
              </g>
            </Thought>
          </g>
          {/* the parents' sacrifice: coins handed over */}
          <Pop f={f} at={T.find(28, "sold") - 8} x={520} y={380} cfg={SPR.bouncy} out={T.e(28) + 20}>
            <Thought x={0} y={0} r={130} tail={[1, 1]}>
              <g transform="translate(0,40)">
                <CoinStack n={7} r={30} />
              </g>
              <path d={`M-60,${-40 + 8 * Math.sin(f / 10)} L-90,-60`} stroke={C.ink} strokeWidth={4} opacity={0.4} />
            </Thought>
          </Pop>
        </Layer>
        <Layer depth={1.4} name="fg">
          <Tree x={2250} y={1250} s={1.8} f={f} seed={9} />
          {Array.from({ length: 30 }, (_, i) => <path key={i} d={`M${-400 + i * 20},1200 q${8 * Math.sin(f / 40 + i)},-90 ${10 + rand(i, 1) * 20},${-140 - rand(i, 2) * 80}`} stroke={i % 2 ? C.grassDark : C.grass} strokeWidth={10} strokeLinecap="round" fill="none" />)}
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S09a schoolhouse (31)
const schoolK = (T: T) => moves([at(0, 900, 500, 1.1), at(T.find(31, "elementary") - 20, 1050, 560, 1.35, 70)]);
const Schoolhouse: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = schoolK(T);
  const GY = 860;
  const w = walker(f, T.s(31) - 30, T.find(31, "elementary") + 20, 300, 1000, KS);
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="sch">
        <Layer depth={0.2} name="sky">
          <Sky id="sch-sky" mode="day" f={f} x0={-900} x1={3000} sun={[1700, 60]} />
          <Hills y={480} color={mixHex(C.hillShade, C.skyDayBottom, 0.4)} seed={6} amp={90} x0={-900} x1={3000} />
          <Haze id="sch-h" y0={250} y1={520} color={C.skyDayBottom} o={0.4} />
        </Layer>
        <Layer depth={0.75} name="school">
          <rect x={-900} y={620} width={4000} height={600} fill={C.grass} />
          <g transform="translate(1200,640)">
            <rect x={-260} y={-260} width={520} height={260} fill={C.brick} />
            {Array.from({ length: 10 }, (_, r) => <rect key={r} x={-260} y={-260 + r * 26} width={520} height={2} fill={C.brickWallDark} opacity={0.4} />)}
            <path d="M-300,-260 L0,-400 L300,-260 Z" fill={C.roofSlate} />
            <rect x={-40} y={-470} width={80} height={80} fill={C.timberWhite} />
            <path d="M-54,-470 L0,-520 L54,-470 Z" fill={C.roofSlate} />
            <circle cx={0} cy={-430} r={22} fill={C.brass} transform={`rotate(${12 * Math.sin(f / 18)},0,-470)`} />
            {[-180, 180].map((x, i) => <rect key={i} x={x - 50} y={-200} width={100} height={120} fill={C.slateBlue} stroke={C.timberWhite} strokeWidth={8} />)}
            <rect x={-50} y={-150} width={100} height={150} fill={C.woodDark} />
            <path d="M-80,0 L80,0 L60,30 L-60,30 Z" fill={C.stone} />
          </g>
          <Tree x={600} y={640} s={1.0} f={f} seed={3} />
          <Tree x={1850} y={640} s={1.1} f={f} seed={4} kind="pine" />
          <Fence x0={-900} x1={800} y={700} color={C.timberWhite} />
        </Layer>
        <Layer depth={1} name="path">
          <rect x={-900} y={GY - 40} width={4000} height={500} fill={C.grassLight} />
          <path d={`M-900,${GY + 30} Q700,${GY + 10} 1250,${GY - 50}`} stroke={C.dirt} strokeWidth={80} fill="none" />
          <Character design={JENSEN_KID} f={f} x={w.x} y={GY + 30} scale={KS} walk={w.walk}
            act={{ seed: 91, expr: [[0, "nervous"], [T.find(31, "too"), "sad"], [T.find(31, "elementary"), "earnest"]], gest: [[0, "carry"]], look: [[0, 0.8, -0.2]], turn: [[0, 0.4]] }} />
        </Layer>
        <Layer depth={1.4} name="fg">
          {Array.from({ length: 30 }, (_, i) => <path key={i} d={`M${1800 + i * 20},1200 q${8 * Math.sin(f / 40 + i)},-90 ${10 + rand(i, 1) * 20},${-140 - rand(i, 2) * 80}`} stroke={i % 2 ? C.grassDark : C.grass} strokeWidth={10} strokeLinecap="round" fill="none" />)}
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S09b dorm (32-33)
const dormK = (T: T) =>
  moves([
    at(0, 960, 520, 1.2),
    at(T.s(32) + 80, 1100, 560, 1.4, 60),
    at(T.s(33) - 8, 820, 560, 1.75, 50),
  ]);
const Dorm: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = dormK(T);
  const GY = 860;
  const bul = T.find(32, "bullied");
  const kid: Act = {
    seed: 101,
    expr: [[0, "sad"], [bul, "nervous"], [T.s(33), "earnest"], [T.find(33, "Jensen") + 10, "proud"]],
    gest: [[0, "clasp"], [bul, "fold"], [T.s(33), "rest"], [T.find(33, "Jensen"), "chest"]],
    look: [[0, 0.3, 0.5], [bul, 0.8, -0.4], [T.s(33), 0, 0]],
    turn: [[0, 0.3], [T.s(33), 0]],
  };
  const bullies = [BULLY1, BULLY2, { ...EX.student2, kind: "adult" as const }].map((d, i) => ({
    d,
    a: { seed: 102 + i, expr: [[0, "scheming"], [bul, "angry"], [T.s(33), "neutral"]], gest: [[0, i === 1 ? "point" : "hips"], [bul, i === 0 ? "point" : "fold"]], look: [[0, -0.9, 0.3]], turn: [[0, -0.5]] } as Act,
  }));
  const moon = mixHex(C.nightTop, C.slateBlue, 0.4);
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="dorm" dof={[[0, 1.4]]}>
        <Layer depth={0.3} name="out">
          <Sky id="dm-sky" mode="night" f={f} x0={-900} x1={3000} sun={[1600, 160]} />
          <Hills y={600} color={shade(C.nightTop, 0.08)} seed={5} amp={80} x0={-900} x1={3000} />
        </Layer>
        <Layer depth={0.85} name="room">
          <path fillRule="evenodd" d="M-900,-500 L3000,-500 L3000,700 L-900,700 Z M1380,140 L1780,140 L1780,520 L1380,520 Z" fill={moon} />
          {Array.from({ length: 34 }, (_, i) => <rect key={i} x={-900 + i * 115} y={-500} width={3} height={1200} fill="#000" opacity={0.2} />)}
          <BigWindowSimple x={1380} y={140} w={400} h={380} />
          <Beam id="dm-b" x={1580} y={150} w0={400} w1={700} h={800} tilt={-500} color={C.moon} o={0.16} />
          <PFloor id="dm-fl" y={700} x0={-900} x1={3000} depth={600} color={shade(C.floor, -0.45)} dark={shade(C.floorDark, -0.4)} kind="boards" />
          {/* bunk beds along the wall */}
          {[200, 2200].map((x, i) => (
            <g key={i} transform={`translate(${x},700)`}>
              {[-1, 1].map((s) => <rect key={s} x={s * 200 - 8} y={-560} width={16} height={560} fill={shade(C.steelDark, -0.2)} />)}
              {[-120, -400].map((y, j) => (
                <g key={j}>
                  <rect x={-200} y={y - 20} width={400} height={40} fill={shade(C.steelDark, -0.2)} />
                  <rect x={-196} y={y - 50} width={392} height={34} rx={10} fill={shade(C.slateBlue, -0.25)} />
                  <ellipse cx={-140} cy={y - 56} rx={50} ry={16} fill={shade(C.shirtWhite, -0.45)} />
                </g>
              ))}
            </g>
          ))}
          <g transform="translate(1000,700)">
            <rect x={-60} y={-150} width={120} height={150} fill={shade(C.wood, -0.45)} />
            <rect x={-20} y={-210} width={8} height={60} fill={C.steelDark} />
            <ellipse cx={-16} cy={-214} rx={36} ry={14} fill={C.mustard} />
            <circle cx={-16} cy={-190} r={50} fill={C.windowGlow} opacity={0.18} />
          </g>
        </Layer>
        <Layer depth={1} name="kids">
          <LightPool id="dm-lp" x={1000} y={900} rx={700} ry={90} color={C.moon} o={0.25} />
          <Character design={JENSEN_KID} act={kid} f={f} x={820} y={GY + 40} scale={KS} />
          {bullies.map((b, i) => <Character key={i} design={b.d} act={b.a} f={f} x={1160 + i * 170} y={GY + 20 + (i % 2) * 14} scale={0.95} facing={-1} />)}
        </Layer>
        <Layer depth={1.4} name="fg">
          <rect x={-400} y={-500} width={260} height={1900} fill={shade(C.steelDark, -0.4)} />
          <rect x={-400} y={560} width={900} height={40} fill={shade(C.steelDark, -0.4)} />
        </Layer>
      </Camera>
      <Overlay>
        <Tag f={f} at={T.find(33, "Jen")} hold={T.find(33, "Jensen") - T.find(33, "Jen") - 20} text="Jen-Hsun" k={k} {...headAt(820, GY + 40, KS, "child")} dx={-300} dy={-160} r={90} />
        <Tag f={f} at={T.find(33, "Jensen") + 4} hold={140} text="Jensen" k={k} {...headAt(820, GY + 40, KS, "child")} dx={-300} dy={-160} r={90} />
      </Overlay>
    </AbsoluteFill>
  );
};

const BigWindowSimple: React.FC<{ x: number; y: number; w: number; h: number }> = ({ x, y, w, h }) => (
  <g>
    <rect x={x + w / 2 - 6} y={y} width={12} height={h} fill={shade(C.wood, -0.5)} />
    <rect x={x} y={y + h / 2 - 6} width={w} height={12} fill={shade(C.wood, -0.5)} />
    <rect x={x - 18} y={y - 18} width={w + 36} height={18} fill={shade(C.wood, -0.5)} />
    <rect x={x - 30} y={y + h} width={w + 60} height={22} fill={shade(C.wood, -0.4)} />
  </g>
);

// ───────────────────────────────────────── S09c dusk field (34-35)
const fieldK = (T: T) => moves([at(0, 700, 520, 1.15), at(T.s(35) - 10, 1100, 560, 1.5, 120)]);
const Field: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = fieldK(T);
  const GY = 860;
  const w = walker(f, 0, T.s(35) + 40, 200, 1080, KS);
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="fld" dof={[[0, 0], [T.s(35), 2]]}>
        <Layer depth={0.15} name="sky">
          <Sky id="fld-sky" mode="dusk" f={f} x0={-900} x1={3000} sun={[1500, 420]} clouds={6} />
        </Layer>
        <Layer depth={0.4} name="hills">
          <Hills y={500} color={mixHex(C.hillShade, C.duskTop, 0.5)} seed={12} amp={100} x0={-900} x1={3000} />
          <Hills y={580} color={mixHex(C.hill, C.duskTop, 0.45)} seed={2} amp={70} x0={-900} x1={3000} />
          {Array.from({ length: 10 }, (_, i) => <Tree key={i} x={-700 + i * 380} y={590} s={0.4} f={f} seed={i + 3} kind="pine" color={mixHex(C.pineDark, C.duskTop, 0.4)} />)}
          <Haze id="fld-h" y0={300} y1={620} color={C.duskBottom} o={0.5} />
        </Layer>
        <Layer depth={0.75} name="far-field">
          <rect x={-900} y={640} width={4000} height={600} fill={mixHex(C.grass, C.duskTop, 0.35)} />
          <Fence x0={-900} x1={3000} y={690} color={mixHex(C.timberWhite, C.duskTop, 0.35)} />
          <g transform="translate(1800,680)">
            <rect x={-180} y={-260} width={360} height={260} fill={mixHex(C.brickWall, C.duskTop, 0.4)} />
            <path d="M-200,-260 L0,-360 L200,-260 Z" fill={mixHex(C.roofSlate, C.duskTop, 0.3)} />
            {[-100, 0, 100].map((x, i) => <rect key={i} x={x - 26} y={-200} width={52} height={70} fill={C.windowWarm} opacity={0.8} />)}
          </g>
        </Layer>
        <Layer depth={1} name="walk">
          <rect x={-900} y={GY - 30} width={4000} height={500} fill={mixHex(C.grassLight, C.duskTop, 0.3)} />
          <LightPool id="fld-lp" x={1200} y={GY} rx={900} ry={80} color={C.duskBottom} o={0.35} />
          <Character design={JENSEN_KID} f={f} x={w.x} y={GY + 30} scale={KS} walk={w.walk}
            act={{ seed: 111, expr: [[0, "sad"], [T.s(34) + 40, "earnest"], [T.s(35), "proud"]], gest: [[0, "rest"], [T.s(35) + 20, "fist"]], look: [[0, 0.7, 0.3], [T.s(35), 0.3, -0.2]], turn: [[0, 0.5], [T.s(35) + 30, 0.1]] }} />
        </Layer>
        <Layer depth={1.4} name="fg">
          {Array.from({ length: 50 }, (_, i) => <path key={i} d={`M${-500 + i * 60},1250 q${10 * Math.sin(f / 40 + i)},-100 ${10 + rand(i, 1) * 20},${-160 - rand(i, 2) * 120}`} stroke={i % 2 ? mixHex(C.grassDark, C.duskTop, 0.4) : mixHex(C.grass, C.duskTop, 0.4)} strokeWidth={12} strokeLinecap="round" fill="none" />)}
          <Motes f={f} area={[0, 200, 1920, 700]} n={20} seed={7} color={C.windowGlow} opacity={0.6} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S10 oregon (36)
const oreK = (T: T) => moves([at(0, 900, 480, 1.1), at(T.find(36, "reunited") - 30, 1000, 580, 1.45, 80)]);
const Oregon: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = oreK(T);
  const GY = 860;
  const hug = T.find(36, "reunited");
  const p = walker(f, T.s(36), hug - 10, -200, 760, AS);
  const m = walker(f, T.s(36) + 10, hug - 6, -360, 900, AS);
  const ja = (seed: number): Act => ({ seed, expr: [[0, "curious"], [T.s(36) + 40, "shocked"], [hug - 30, "joy"]], gest: [[0, "rest"], [hug - 40, "cheer"], [hug, "clasp"]], look: [[0, -0.9, 0]], turn: [[0, -0.5]], hop: [hug - 30] });
  const pa = (seed: number): Act => ({ seed, expr: [[0, "joy"], [hug, "happy"]], gest: [[0, "cheer"], [hug - 10, "clasp"]], look: [[0, 0.9, 0.3]], turn: [[0, 0.5]] });
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="ore" dof={[[0, 0], [hug, 1.5]]}>
        <Layer depth={0.2} name="sky">
          <Sky id="ore-sky" mode="storm" f={f} x0={-900} x1={3000} clouds={8} />
          <Hills y={420} color={mixHex(C.pineDark, C.stormBottom, 0.5)} seed={7} amp={140} x0={-900} x1={3000} />
          {Array.from({ length: 18 }, (_, i) => <Tree key={i} x={-800 + i * 220} y={470} s={0.5} f={f} seed={i} kind="pine" color={mixHex(C.pineDark, C.stormBottom, 0.35)} />)}
          <Haze id="ore-h" y0={200} y1={520} color={C.stormBottom} o={0.5} />
        </Layer>
        <Layer depth={0.75} name="street">
          <rect x={-900} y={600} width={4000} height={600} fill={mixHex(C.grass, C.stormBottom, 0.3)} />
          <House x={300} y={640} w={420} h={230} f={f} wall={C.wallBlue} roof={C.roofSlate} door={C.royalRed} lit porch />
          <House x={1500} y={640} w={460} h={250} f={f} wall={C.wallCream} roof={C.roofRed} door={C.teal} lit porch dormer />
          <Tree x={900} y={640} s={1.0} f={f} seed={8} kind="pine" />
          <Tree x={2150} y={640} s={1.1} f={f} seed={2} />
          <rect x={-900} y={680} width={4000} height={60} fill={C.slate} />
        </Layer>
        <Layer depth={1} name="yard">
          <rect x={-900} y={GY - 40} width={4000} height={500} fill={mixHex(C.grassLight, C.stormBottom, 0.25)} />
          <ellipse cx={1050} cy={GY + 60} rx={500} ry={40} fill={C.canal} opacity={0.35} />
          <Character design={JEFF_KID} act={ja(121)} f={f} x={1150} y={GY + 40} scale={KS} facing={-1} />
          <Character design={JENSEN_KID} act={ja(122)} f={f} x={1030} y={GY + 46} scale={KS} facing={-1} />
          <Character design={FATHER} act={pa(123)} f={f} x={p.x} y={GY + 30} scale={AS} walk={p.walk} />
          <Character design={MOTHER} act={pa(124)} f={f} x={m.x} y={GY + 34} scale={AS} walk={m.walk} />
          {/* umbrella over the family */}
          <g transform={`translate(${(m.x + 1090) / 2},${GY - 460})`} opacity={clamp((f - hug + 20) / 20)}>
            <path d="M-260,40 Q0,-140 260,40 Q200,20 130,40 Q60,20 0,40 Q-60,20 -130,40 Q-200,20 -260,40 Z" fill={C.royalRed} />
            <rect x={-4} y={-90} width={8} height={300} fill={C.steelDark} />
          </g>
        </Layer>
        <Layer depth={1.4} name="fg">
          <Rain f={f} n={180} opacity={0.5} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

export const CH2: JShot[] = [
  { id: "taipei", first: 12, trans: () => ({ type: "iris", dur: 40, x: 960, y: 500 }), render: (f, T) => <Taipei f={f} T={T} /> },
  { id: "bangkok", first: 16, trans: () => ({ type: "whip", dur: 28, dir: 1 }), render: (f, T) => <Bangkok f={f} T={T} /> },
  { id: "study", first: 21, trans: () => ({ type: "push", dur: 34, x: 960, y: 480 }), render: (f, T) => <Study f={f} T={T} /> },
  { id: "airport", first: 24, trans: () => ({ type: "whip", dur: 28, dir: -1 }), render: (f, T) => <Airport f={f} T={T} /> },
  { id: "oneida", first: 27, trans: () => ({ type: "whip", dur: 28, dir: 1 }), render: (f, T) => <Oneida f={f} T={T} /> },
  { id: "school", first: 31, trans: () => ({ type: "whip", dur: 26, dir: 1 }), render: (f, T) => <Schoolhouse f={f} T={T} /> },
  { id: "dorm", first: 32, trans: () => ({ type: "whip", dur: 26, dir: -1 }), render: (f, T) => <Dorm f={f} T={T} /> },
  { id: "field", first: 34, trans: () => ({ type: "push", dur: 34, x: 1580, y: 330 }), render: (f, T) => <Field f={f} T={T} /> },
  { id: "oregon", first: 36, trans: () => ({ type: "iris", dur: 40, x: 960, y: 560 }), render: (f, T) => <Oregon f={f} T={T} /> },
];
