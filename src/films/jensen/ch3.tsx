// Chapter 3: Oregon teen, the diner job, college and Lori, chip-design years, the 1993 diner
// founding. Sentences 37-65.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Camera, Layer } from "../../components/camera/Camera";
import { Character } from "../../components/character/Character";
import { Act, CharacterDesign } from "../../components/character/types";
import { Motes } from "../../components/fx/fx";
import { Pop } from "../../components/info";
import { Book, CoffeeCup, CoinStack } from "../../components/props/biz";
import { Books } from "../../components/props/props";
import { Hills, Plant, Rain, Sky, Skyline, Tree, Car, Lamppost, Frame } from "../../sets/kit";
import { C, SPR } from "../../style/tokens";
import { E, clamp, fbm, mixHex, noise1, rand, shade, spr, tween } from "../../lib/anim";
import { JShot, say, walker } from "./shot";
import { T, at, moves } from "./tl";
import { Overlay, Tag, Thought, headAt } from "../buffett/sets";
import { CHRIS, CURTIS, EX, JENSEN_90S, JENSEN_COLLEGE, JENSEN_DINER, JENSEN_TEEN, LORI } from "./cast";
import { Beam, BigWindow, Booth, CRT, ChairBack, Chip, Dust, Glow, Haze, LightPool, Monitor, PCeiling, PFloor, Papers, Plate, ScreenArt, Steam, Table3D } from "./world";
import { seatY } from "./ch1";

const TS = 1.25; // teen/adult scale in these sets
const STU = (id: string, o: Partial<CharacterDesign>): CharacterDesign => ({ ...EX.student1, id, ...o });
const CLUB = [
  STU("c1", { hair: "spiky", hairColor: C.hairBlond, hairShade: "#B98A3E", browColor: "#B98A3E", overlay: "vest", overlayColor: C.mustard, overlayShade: "#A47A2E", build: 0.9 }),
  STU("c2", { skin: C.skinDeep, iris: "brown", hair: "short", hairColor: C.hairBlack, hairShade: C.hairBlackShade, browColor: C.hairBlack, glasses: true, shirt: C.teal, shirtShade: C.tealDark, overlay: "none", build: 0.9 }),
  STU("c3", { skin: C.skinPale, hair: "swoop", hairColor: C.hairAuburn, hairShade: C.hairAuburnDark, browColor: C.hairAuburnDark, overlay: "sweater", overlayColor: C.royalRed, overlayShade: C.lacquer, build: 0.9 }),
];

// ───────────────────────────────────────── S11 aloha (37-39)
const alohaK = (T: T) =>
  moves([
    at(0, 960, 520, 1.05),
    at(T.find(37, "caught") - 20, 820, 560, 1.5, 50),
    at(T.s(38) + 10, 960, 540, 1.2, 60),
    at(T.find(39, "bought") - 10, 1250, 560, 1.45, 60),
    at(T.find(39, "Star") - 20, 1310, 470, 2.3, 60),
  ]);

const Aloha: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = alohaK(T);
  const GY = 880;
  const fire = T.find(37, "caught");
  const glow = clamp((f - fire) / 30) * (1 - 0.6 * clamp((f - T.s(38) - 60) / 60));
  const sit = T.find(39, "bought") - 30;
  const jw = walker(f, T.s(38) + 40, sit, 820, 1180, TS);
  const jen: Act = {
    seed: 201,
    expr: [[0, "nervous"], [fire - 10, "curious"], [fire + 10, "joy"], [T.s(38), "proud"], [sit, "curious"], [T.find(39, "hours"), "joy"]],
    gest: [[0, "clasp"], [fire, "cheer"], [fire + 70, "explainHi"], [T.s(38) + 30, "rest"], [sit, "type"]],
    look: [[0, 0.2, 0.5], [fire - 10, 0, -0.2], [T.s(38) + 30, 0.8, 0], [sit, 0.4, 0.2]],
    turn: [[0, 0.2], [T.s(38) + 30, 0.6], [sit, 0.5]],
    hop: [fire + 4],
  };
  const typing = f >= sit;
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="alo" dof={[[0, 0], [T.find(39, "Star") - 20, 0], [T.find(39, "Star") + 20, 3]]}>
        <Layer depth={0.35} name="out">
          <Sky id="alo-sky" mode="day" f={f} x0={-900} x1={3000} sun={[300, 100]} clouds={6} />
          <Hills y={520} color={mixHex(C.pineDark, C.skyDayBottom, 0.45)} seed={3} amp={90} x0={-900} x1={3000} />
          {Array.from({ length: 16 }, (_, i) => <Tree key={i} x={-800 + i * 240} y={560} s={0.55} f={f} seed={i} kind="pine" />)}
          <Haze id="alo-h" y0={300} y1={600} color={C.skyDayBottom} o={0.35} />
        </Layer>
        <Layer depth={0.85} name="room">
          <path fillRule="evenodd" d="M-900,-500 L3000,-500 L3000,720 L-900,720 Z M-300,140 L500,140 L500,520 L-300,520 Z" fill={C.wallBlue} />
          <rect x={-900} y={520} width={3900} height={200} fill={shade(C.wallBlue, -0.1)} />
          <BigWindow id="alo-w" x={-300} y={140} w={800} h={380} cols={4} rows={2} frame={C.shirtWhite} />
          {/* chalkboard with geometry (no words), bulletin board, pennant-free walls */}
          <g transform="translate(1000,110)">
            <rect x={-330} y={0} width={660} height={330} rx={8} fill={C.woodDark} />
            <rect x={-310} y={20} width={620} height={290} fill={C.chalk} />
            <circle cx={-170} cy={150} r={70} fill="none" stroke={C.chalkLine} strokeWidth={4} />
            <path d="M-240,150 L-100,150 M-170,80 L-170,220" stroke={C.chalkLine} strokeWidth={3} />
            <path d="M-20,240 L80,60 L200,240 Z" fill="none" stroke={C.chalkLine} strokeWidth={4} />
            <path d="M40,240 Q120,120 260,90" stroke={C.mustard} strokeWidth={4} fill="none" />
            <rect x={-300} y={300} width={600} height={14} fill={C.wood} />
          </g>
          <g transform="translate(1700,160)">
            <rect x={-150} y={0} width={300} height={220} fill={C.brownCloth} />
            {Array.from({ length: 6 }, (_, i) => <rect key={i} x={-130 + (i % 3) * 90} y={20 + Math.floor(i / 3) * 100} width={70} height={80} fill={[C.paper, C.mustard, C.sage, C.paper, C.coralBlouse, C.paper][i]} transform={`rotate(${(i - 2) * 3},${-95 + (i % 3) * 90},${60 + Math.floor(i / 3) * 100})`} />)}
          </g>
          {/* wall clock */}
          <g transform="translate(2150,160)">
            <circle r={60} fill={C.shirtWhite} />
            <circle r={60} fill="none" stroke={C.steelDark} strokeWidth={8} />
            <path d={`M0,0 L${30 * Math.sin(f / 300)},${-30 * Math.cos(f / 300)}`} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
            <path d={`M0,0 L${44 * Math.sin(f / 30)},${-44 * Math.cos(f / 30)}`} stroke={C.ink} strokeWidth={3} strokeLinecap="round" />
          </g>
          <PCeiling id="alo-c" y={-30} color={C.shirtWhiteShade} rows={3} cols={8} f={f} x0={-900} x1={3000} h={500} />
          <PFloor id="alo-fl" y={720} x0={-900} x1={3000} depth={600} color={C.marble} dark={C.marbleShade} kind="checker" cols={26} rows={6} />
          <Beam id="alo-b" x={100} y={150} w0={800} w1={1300} h={800} tilt={500} color={C.windowGlow} o={0.18} />
          {/* rows of desks */}
          {[0, 1, 2].map((i) => <Table3D key={i} x={-100 + i * 420} y={780} w={320} d={70} h={110} color={C.steelDark} top={C.woodLight} />)}
        </Layer>
        <Layer depth={1} name="club">
          {CLUB.map((d, i) => (
            <Character key={i} design={d} f={f} x={[1420, 1560, 980][i]} y={GY + (i === 2 ? 0 : 10)} scale={TS * 0.95} facing={i === 2 ? 1 : -1}
              act={{ seed: 210 + i, expr: [[0, "curious"], [fire, "happy"], [T.find(39, "Star"), "joy"]], gest: [[0, i === 1 ? "fold" : "rest"], [T.s(39), i === 0 ? "point" : "hold"]], look: [[0, i === 2 ? 0.8 : -0.7, 0.2]], turn: [[0, i === 2 ? 0.4 : -0.4]] }} />
          ))}
          <Character design={JENSEN_TEEN} act={jen} f={f} x={jw.x} y={GY + (typing ? 0 : 20)} scale={TS} walk={jw.walk} legs={!typing} />
          {/* the club's computer on a desk: a generic beige micro (no maker's mark) */}
          <g>
            <Table3D x={1320} y={GY - 60} w={460} d={90} h={200} color={C.woodDark} top={C.wood} />
            <CRT id="alo-crt" x={1320} y={GY - 110} s={0.8}>
              {/* starship game: a little ship, stars, a target box */}
              {Array.from({ length: 18 }, (_, i) => <rect key={i} x={-96 + rand(i, 2) * 190} y={-70 + rand(i, 3) * 140} width={3} height={3} fill={C.gpuGreen} opacity={0.5 + 0.5 * Math.sin(f / 9 + i)} />)}
              <g transform={`translate(${-30 + 20 * Math.sin(f / 40)},${10 * Math.cos(f / 33)})`} fill={C.gpuGreen}>
                <rect x={-16} y={-4} width={32} height={8} />
                <rect x={-6} y={-12} width={12} height={8} />
                <rect x={-22} y={4} width={8} height={8} />
                <rect x={14} y={4} width={8} height={8} />
              </g>
              <rect x={40} y={-30} width={36} height={36} fill="none" stroke={C.gpuGreen} strokeWidth={3} />
              <rect x={-90} y={50} width={180} height={4} fill={C.gpuGreen} opacity={0.6} />
            </CRT>
            <Glow id="alo-g" x={1320} y={GY - 250} r={220} color={C.gpuGreen} opacity={typing ? 0.18 : 0} />
            <rect x={1220} y={GY - 120} width={200} height={26} rx={6} fill={C.parchmentShade} />
          </g>
          {/* the spark: a warm rim of light behind him when he "catches fire" */}
          <Glow id="alo-fire" x={jw.x} y={GY - 260} r={260} color={C.fire} opacity={0.35 * glow} />
        </Layer>
        <Layer depth={1.35} name="fg">
          <Table3D x={260} y={1230} w={520} d={90} h={200} color={C.steelDark} top={C.woodLight}>
            <g transform="translate(-80,-40)"><Books x={0} y={0} n={4} seed={2} /></g>
          </Table3D>
          <ChairBack x={1900} y={1320} s={1.3} color={C.steelDark} seat={C.royalRed} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S12 pingpong (40-43)
const Paddle: React.FC<{ color?: string }> = ({ color = C.royalRed }) => (
  <g transform="rotate(180)">
    <rect x={-5} y={-4} width={10} height={30} rx={4} fill={C.wood} />
    <ellipse cx={0} cy={-26} rx={24} ry={27} fill={color} />
    <ellipse cx={-6} cy={-32} rx={8} ry={10} fill="#FFF" opacity={0.15} />
  </g>
);

const pongK = (T: T) =>
  moves([
    at(0, 960, 520, 1.1),
    at(T.s(41) - 10, 760, 560, 1.4, 60),
    at(T.s(42) + 20, 560, 600, 1.7, 50),
    at(T.s(43) - 30, 3050, 520, 1.25, 30),
    at(T.find(43, "third") - 10, 3300, 470, 1.6, 60),
  ]);

const PingPong: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = pongK(T);
  const GY = 880;
  // ball: back and forth over the net, an arc per stroke
  const period = 46;
  const ph = (f % period) / period;
  const leg = Math.floor(f / period) % 2;
  const t = leg ? 1 - ph : ph;
  const bx = 640 + t * 760;
  const by = GY - 330 - Math.sin(ph * Math.PI) * 140 + (ph > 0.8 ? 0 : 0);
  const dive = T.find(42, "refused");
  const jen: Act = {
    seed: 221,
    expr: [[0, "angry"], [T.s(41), "earnest"], [dive, "angry"], [dive + 60, "joy"], [T.s(43), "proud"]],
    gest: [[0, "paddle"], [T.s(43) - 30, "hold"], [T.find(43, "third"), "chest"]],
    look: [[0, 0.8, -0.2]],
    turn: [[0, 0.6], [T.s(43) - 30, 0.1]],
    lean: [[0, 12], [dive, 26], [dive + 40, 12], [T.s(43) - 30, 0]],
    hop: [dive + 50],
  };
  const opp: Act = { seed: 222, expr: [[0, "earnest"], [dive + 30, "shocked"]], gest: [[0, "paddle"]], look: [[0, -0.8, -0.2]], turn: [[0, -0.6]], lean: [[0, 10]] };
  const bystander = (seed: number): Act => ({ seed, expr: [[0, "curious"], [dive + 20, "shocked"], [dive + 70, "joy"]], gest: [[0, "fold"], [dive + 70, "cheer"]], look: [[0, 0.5 * Math.sin(seed), -0.1]], turn: [[0, 0.2]] });
  const OPP: CharacterDesign = { ...EX.student3, kind: "adult", build: 0.95 };
  const PARTNER: CharacterDesign = { ...EX.student2, kind: "adult", build: 0.9 };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="pong" dof={[[0, 1]]}>
        <Layer depth={0.85} name="hall">
          <rect x={-900} y={-500} width={5000} height={1220} fill={C.wallOchre} />
          {Array.from({ length: 40 }, (_, i) => <rect key={i} x={-900 + i * 125} y={-500} width={4} height={1220} fill="#000" opacity={0.1} />)}
          {/* high windows with light shafts, banners without words, bleachers */}
          {[100, 900, 1700, 2500, 3300].map((x, i) => (
            <g key={i}>
              <rect x={x - 120} y={40} width={240} height={150} fill={C.skyDayBottom} />
              <rect x={x - 4} y={40} width={8} height={150} fill={C.shirtWhite} />
              <Beam id={`pg-b${i}`} x={x} y={190} w0={240} w1={500} h={700} tilt={200} color={C.windowGlow} o={0.18} />
            </g>
          ))}
          {[[-500, C.royalRed], [500, C.teal], [1300, C.mustard], [2200, C.navyCloth]].map(([x, c], i) => (
            <path key={i} d={`M${x as number - 70},220 L${x as number + 70},220 L${x as number + 70},380 L${x as number},420 L${x as number - 70},380 Z`} fill={c as string} />
          ))}
          {Array.from({ length: 4 }, (_, r) => <rect key={r} x={-900} y={500 + r * 55} width={2600} height={46} fill={shade(C.wood, -0.1 - r * 0.04)} />)}
          <PFloor id="pg-fl" y={720} x0={-900} x1={4200} depth={600} color={C.woodLight} dark={C.woodDark} kind="boards" />
          {/* podium area */}
          <rect x={2400} y={-500} width={1200} height={1220} fill={C.navyCloth} opacity={0.35} />
        </Layer>
        <Layer depth={1} name="table">
          {/* bystanders */}
          {[[EX.student1, 220], [EX.engineer2, 1820], [EX.student3, 1980]].map(([d, x], i) => (
            <Character key={i} design={{ ...(d as CharacterDesign), kind: "adult" }} act={bystander(230 + i)} f={f} x={x as number} y={GY - 60} scale={0.95} />
          ))}
          <Character design={JENSEN_TEEN} act={jen} f={f} x={tween(f, T.s(43) - 40, T.s(43) - 10, 450, 3200, E.inOutCubic)} y={tween(f, T.s(43) - 40, T.s(43) - 10, GY + 40, GY - 110)} scale={TS}
            rightProp={f < T.s(43) - 30 ? <Paddle /> : undefined} />
          <Character design={OPP} act={opp} f={f} x={1570} y={GY + 30} scale={TS} facing={-1} rightProp={<Paddle color={C.teeBlack} />} />
          {/* the table in 3/4 view with the net */}
          <g transform={`translate(1010,${GY - 150})`}>
            <path d="M-460,0 L460,0 L400,-120 L-400,-120 Z" fill={C.apronGreen} />
            <path d="M-460,0 L460,0 L400,-120 L-400,-120 Z" fill="none" stroke={C.shirtWhite} strokeWidth={5} />
            <path d="M0,0 L0,-120" stroke={C.shirtWhite} strokeWidth={3} />
            <rect x={-460} y={0} width={920} height={24} fill={C.apronGreenDark} />
            <rect x={-6} y={-150} width={12} height={150} fill={C.steelDark} />
            <path d="M-6,-150 L-6,0 L6,0 L6,-150 Z" fill={C.shirtWhite} opacity={0.5} />
            {[-420, 420].map((x, i) => <rect key={i} x={x - 10} y={24} width={20} height={150} fill={C.steelDark} />)}
          </g>
          {f < T.s(43) - 40 && (
            <g>
              <ellipse cx={bx} cy={GY - 145} rx={14} ry={4} fill="#000" opacity={0.2} />
              <circle cx={bx} cy={by} r={9} fill={C.shirtWhite} />
              {/* motion trail */}
              {[1, 2, 3].map((j) => <circle key={j} cx={bx - (leg ? -1 : 1) * j * 14} cy={by + j * 2} r={9 - j * 2} fill={C.shirtWhite} opacity={0.25 / j} />)}
            </g>
          )}
          {/* the podium (third place on the low step) */}
          <g transform={`translate(2950,${GY})`}>
            {[[-330, 160, C.shirtWhite, 240], [-60, 240, C.brass, 300], [350, 110, C.brick, 520]].map(([x, h, c, w], i) => (
              <g key={i}>
                <rect x={(x as number) - (w as number) / 2} y={-(h as number)} width={w as number} height={h as number} fill={shade(C.navyCloth, i === 1 ? 0.1 : 0)} />
                <rect x={(x as number) - (w as number) / 2} y={-(h as number)} width={w as number} height={12} fill={c as string} />
              </g>
            ))}
          </g>
          <Character design={PARTNER} f={f} x={3410} y={GY - 110} scale={TS * 0.95}
            act={{ seed: 240, expr: [[0, "proud"]], gest: [[0, "hips"], [T.find(43, "third"), "cheer"]], look: [[0, -0.6, 0]], turn: [[0, -0.3]] }} />
          <Pop f={f} at={T.find(43, "third") - 6} x={3200} y={GY - 300} cfg={SPR.bouncy}>
            <g>
              <path d="M-22,-70 L0,-20 L22,-70" stroke={C.royalRed} strokeWidth={10} fill="none" />
              <circle cx={0} cy={0} r={24} fill={C.brick} />
              <circle cx={0} cy={0} r={16} fill={shade(C.brick, 0.2)} />
            </g>
          </Pop>
          <Pop f={f} at={T.find(43, "third") + 4} x={3410} y={GY - 294} cfg={SPR.bouncy}>
            <g>
              <path d="M-22,-70 L0,-20 L22,-70" stroke={C.royalRed} strokeWidth={10} fill="none" />
              <circle cx={0} cy={0} r={24} fill={C.brick} />
              <circle cx={0} cy={0} r={16} fill={shade(C.brick, 0.2)} />
            </g>
          </Pop>
        </Layer>
        <Layer depth={1.35} name="fg">
          <Dust f={f} x0={-200} x1={2200} y0={0} y1={900} n={30} seed={9} color={C.windowGlow} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S13 diner77 (44-48)
const DinerRoom: React.FC<{ f: number; id: string; night?: boolean }> = ({ f, id, night = false }) => (
  <g>
    <rect x={-900} y={-500} width={5200} height={1220} fill={night ? shade(C.dinerCream, -0.25) : C.dinerCream} />
    <rect x={-900} y={440} width={5200} height={280} fill={C.dinerTeal} />
    <rect x={-900} y={430} width={5200} height={14} fill={C.chrome} />
    {/* big windows with the parking lot outside */}
    {[0, 1, 2, 3].map((i) => (
      <BigWindow key={i} id={`${id}-w${i}`} x={-300 + i * 900} y={60} w={600} h={320} cols={3} rows={1} frame={C.chrome} glare={0.12}>
        <rect x={-300 + i * 900} y={60} width={600} height={320} fill={night ? C.nightBottom : C.skyDayBottom} />
        <rect x={-300 + i * 900} y={290} width={600} height={90} fill={night ? C.slateDark : C.slate} />
        {night && <circle cx={-100 + i * 900} cy={200} r={50} fill={C.windowGlow} opacity={0.2} />}
        <Car x={-100 + i * 900 + ((f * 2 + i * 300) % 900) - 300} y={360} s={0.5} f={f} color={[C.royalRed, C.teal, C.mustard, C.navyCloth][i]} />
      </BigWindow>
    ))}
    {/* pendant lamps */}
    {Array.from({ length: 8 }, (_, i) => (
      <g key={i} transform={`translate(${-500 + i * 500},-20) rotate(${2 * Math.sin(f / 70 + i)})`}>
        <rect x={-2} y={-300} width={4} height={300} fill={C.steelDark} />
        <path d="M-50,0 L50,0 L30,-40 L-30,-40 Z" fill={C.royalRed} />
        <ellipse cx={0} cy={2} rx={46} ry={8} fill={C.windowGlow} />
        <Beam id={`${id}-pl${i}`} x={0} y={4} w0={90} w1={300} h={500} color={C.windowGlow} o={night ? 0.22 : 0.12} />
      </g>
    ))}
    <PFloor id={`${id}-fl`} y={720} x0={-900} x1={4300} depth={600} color={C.dinerCream} dark={C.checkerDark} kind="checker" cols={40} rows={6} />
  </g>
);

const diner77K = (T: T) =>
  moves([
    at(0, 3300, 520, 1.15),
    at(T.find(44, "job") - 10, 3360, 560, 1.4, 60),
    at(T.s(45) + 40, 3300, 560, 1.3, 50),
    at(T.find(45, "cleared") - 10, 1500, 540, 1.2, 30),
    at(T.s(46) + 10, 1180, 520, 1.7, 50),
    at(T.s(47) + 30, 1300, 540, 1.25, 60),
    at(T.s(48) - 10, 1180, 520, 1.6, 50),
  ]);

const Diner77: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = diner77K(T);
  const GY = 880;
  const floor = T.find(45, "cleared") - 10;
  const cups = T.find(48, "coffee");
  const atSink = f < floor;
  const sink: Act = {
    seed: 251,
    expr: [[0, "tired"], [T.find(44, "job"), "earnest"], [T.s(45), "earnest"]],
    gest: [[0, "wash"]],
    look: [[0, 0, 0.6]],
    turn: [[0, 0]],
  };
  const floorA: Act = {
    seed: 252,
    expr: [[0, "earnest"], [T.s(46), "nervous"], [T.find(47, "look") - 10, "earnest"], [T.find(47, "calm"), "happy"], [cups, "joy"]],
    gest: [[0, "carry"], [T.s(46), "clasp"], [T.s(47), "carry"], [cups - 20, "carry"]],
    look: [[0, -0.6, 0], [T.s(46), 0, 0.7], [T.find(47, "look") - 10, -0.9, -0.1], [cups, 0, -0.5]],
    turn: [[0, -0.3], [T.s(46), 0.1], [T.find(47, "look"), -0.5]],
  };
  const fx = tween(f, floor, floor + 60, 1700, 1180, E.inOutSine);
  const fw = { phase: Math.abs(fx - 1700) / 120, amt: clamp(Math.min((f - floor) / 14, (floor + 60 - f) / 14)) };
  const stack = Math.floor(clamp((f - cups + 30) / 60) * 9);
  const diners: [CharacterDesign, number, number][] = [
    [EX.diner1, 560, 1],
    [EX.diner2, 760, -1],
    [EX.investor3, 1880, 1],
    [EX.engineer4, 2080, -1],
  ];
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="d77" dof={[[0, 1.2]]}>
        <Layer depth={0.85} name="room">
          <DinerRoom f={f} id="d77r" />
          {/* kitchen pass-through and the dish pit on the right */}
          <rect x={2700} y={-500} width={1500} height={1220} fill={C.steel} />
          {Array.from({ length: 12 }, (_, r) => Array.from({ length: 12 }, (_, c) => <rect key={`${r}-${c}`} x={2700 + c * 125} y={-500 + r * 100} width={122} height={97} fill={shade(C.shirtWhite, -0.05)} opacity={0.9} />))}
          <rect x={3000} y={120} width={700} height={30} fill={C.steelDark} />
          {Array.from({ length: 6 }, (_, i) => <ellipse key={i} cx={3100 + i * 100} cy={110} rx={40} ry={10} fill={C.shirtWhite} />)}
          {Array.from({ length: 5 }, (_, i) => <rect key={`p${i}`} x={3040 + i * 130} y={-10} width={10} height={120} fill={C.steelDark} />)}
        </Layer>
        <Layer depth={1} name="floor">
          {/* the sink */}
          <g transform={`translate(3300,${GY - 120})`}>
            <rect x={-320} y={0} width={640} height={300} fill={C.chrome} />
            <rect x={-320} y={-20} width={640} height={30} rx={8} fill={C.steel} />
            <rect x={-260} y={-14} width={520} height={20} rx={8} fill={C.steelDark} />
            {Array.from({ length: 8 }, (_, i) => <ellipse key={i} cx={-200 + rand(i, 3) * 120} cy={-20 - i * 12} rx={60} ry={12} fill={i % 2 ? C.shirtWhite : C.shirtWhiteShade} />)}
            {Array.from({ length: 10 }, (_, i) => <circle key={`b${i}`} cx={-60 + rand(i, 5) * 220} cy={-30 - ((f * 0.6 + i * 23) % 80)} r={6 + rand(i, 6) * 8} fill="#FFF" opacity={0.6} />)}
            <path d="M120,-20 L120,-120 Q120,-150 150,-150 L190,-150" stroke={C.chrome} strokeWidth={14} fill="none" />
          </g>
          <Steam x={3300} y={GY - 160} f={f} s={1.4} />
          {atSink && <Character design={JENSEN_DINER} act={sink} f={f} x={3300} y={GY - 40} scale={TS} legs={false} />}
          {/* booths with customers */}
          {[[660, 1], [1980, 1]].map(([x], i) => (
            <g key={i}>
              <Booth x={(x as number) - 200} y={GY - 40} w={300} h={420} />
              <Booth x={(x as number) + 200} y={GY - 40} w={300} h={420} />
            </g>
          ))}
          {diners.map(([d, x, fc], i) => (
            <Character key={i} design={d} f={f} x={x} y={seatY(GY - 160, 1.05)} scale={1.05} facing={fc as 1 | -1} legs={false}
              act={{ seed: 260 + i, expr: [[0, "happy"], [T.find(47, "packed"), i % 2 ? "curious" : "earnest"]], gest: [[0, "rest"], [i * 40 + 30, "hold"]], talk: [[40 + i * 70, 120 + i * 70], [T.s(47), T.s(47) + 80]], look: [[0, fc * 0.6, 0.2]], turn: [[0, fc * 0.5]] }} />
          ))}
          {[660, 1980].map((x, i) => (
            <Table3D key={i} x={x} y={GY - 120} w={340} d={70} h={160} color={C.chrome} top={C.dinerCream}>
              <g transform="translate(-80,-30)"><Plate s={0.8} /></g>
              <g transform="translate(70,-30)"><Plate s={0.8} food={C.royalRed} /></g>
              <g transform="translate(0,-50) scale(0.6)"><CoffeeCup /></g>
              <Steam x={0} y={-80} f={f} s={0.5} />
            </Table3D>
          ))}
          {!atSink && (
            <Character design={JENSEN_DINER} act={floorA} f={f} x={fx} y={GY + 30} scale={TS} walk={fw} />
          )}
          {/* the tray / the famous stack of coffee cups */}
          {!atSink && (
            <g transform={`translate(${fx},${GY - 175 + 4 * Math.sin(f / 9)}) rotate(${stack > 4 ? 3 * Math.sin(f / 7) : 0})`}>
              <rect x={-80} y={-8} width={160} height={14} rx={6} fill={C.chrome} />
              {Array.from({ length: Math.max(2, stack) }, (_, i) => (
                <g key={i} transform={`translate(${(i % 3 - 1) * 44},${-Math.floor(i / 3) * 40 - 8})`}>
                  <path d="M-18,-30 L18,-30 L14,0 L-14,0 Z" fill={C.shirtWhite} />
                  <path d="M18,-24 Q28,-18 18,-8" stroke={C.shirtWhite} strokeWidth={5} fill="none" />
                  <ellipse cx={0} cy={-30} rx={18} ry={5} fill={C.woodDeep} />
                </g>
              ))}
            </g>
          )}
        </Layer>
        <Layer depth={1.35} name="fg">
          <g transform="translate(-200,1100)">
            <rect x={-300} y={-260} width={900} height={60} rx={20} fill={C.dinerTeal} />
            <rect x={-300} y={-260} width={900} height={12} fill={C.chrome} />
            {[0, 1, 2].map((i) => (
              <g key={i} transform={`translate(${-100 + i * 260},-200)`}>
                <rect x={-8} y={0} width={16} height={200} fill={C.chrome} />
                <ellipse cx={0} cy={-10} rx={60} ry={20} fill={C.vinylRed} />
              </g>
            ))}
          </g>
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S14 osu (49-55)
const osuK = (T: T) =>
  moves([
    at(0, 960, 470, 1.0),
    // a slow creep in on the nervous student while the narration sets the scene
    at(40, 930, 505, 1.07, Math.max(60, T.s(50) - 70)),
    at(T.s(50) - 10, 960, 540, 1.12, 60),
    // pull back on "almost every student in the room was male" to show the room
    at(T.find(50, "almost") - 10, 1000, 520, 0.98, 110),
    at(T.find(51, "Lori") - 30, 1060, 560, 1.55, 60),
    at(T.s(52) + 30, 1000, 560, 1.4, 60),
    at(T.s(54) - 10, 900, 540, 1.7, 50),
    at(T.s(55) - 10, 1500, 400, 1.6, 50),
  ]);

const OSU: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = osuK(T);
  const GY = 880;
  const pair = T.find(51, "Lori") - 40;
  const lw = walker(f, pair - 50, pair + 20, 1700, 1180, TS);
  const ceo = T.find(54, "CEO");
  const wed = T.find(55, "married");
  const jen: Act = {
    seed: 271,
    expr: [[0, "nervous"], [pair, "curious"], [T.s(52), "earnest"], [T.s(53), "joy"], [T.s(54), "proud"], [ceo, "joy"]],
    gest: [[0, "type"], [110, "think"], [200, "type"], [pair + 10, "rest"], [T.s(52), "explain"], [T.s(53), "cheer"], [T.s(53) + 50, "rest"], [T.s(54), "chest"], [ceo - 10, "raise"], [ceo + 70, "explain"]],
    talk: [say(T, 52, -10), say(T, 54)],
    look: [[0, -0.2, 0.6], [110, 0.4, -0.5], [200, -0.2, 0.6], [pair, 0.8, -0.1]],
    turn: [[0, 0.2], [110, 0.35], [200, 0.2], [pair, 0.5]],
    gesticulate: [[T.s(52), T.e(52)]],
    hop: [T.s(53) + 4],
  };
  const lori: Act = {
    seed: 272,
    expr: [[0, "curious"], [pair + 20, "happy"], [T.s(52) + 40, "curious"], [T.s(53), "joy"], [ceo, "shocked"], [ceo + 40, "joy"]],
    gest: [[0, "rest"], [pair + 30, "wave"], [pair + 90, "hold"], [T.s(53), "cheer"], [T.s(53) + 60, "rest"], [ceo + 20, "clasp"]],
    look: [[0, -0.8, 0], [T.s(52), -0.8, 0.3]],
    turn: [[0, -0.5]],
    hop: [T.s(53) + 8],
  };
  const jx = 900;
  const lx = f < pair + 20 ? lw.x : 1180;
  const students = [EX.student1, EX.student2, EX.student3, EX.engineer4, EX.trader1, EX.investor1].map((d, i) => ({ d: { ...d, kind: "adult" as const }, x: -500 + i * 330 + (i > 2 ? 1500 : 0) }));
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="osu" dof={[[0, 0], [pair, 1.4]]}>
        <Layer depth={0.3} name="out">
          <Sky id="osu-sky" mode="day" f={f} x0={-900} x1={3000} sun={[1700, 80]} />
          <Hills y={480} color={mixHex(C.hill, C.skyDayBottom, 0.4)} seed={6} amp={70} x0={-900} x1={3000} />
          {/* brick campus halls through the windows */}
          {[200, 1000, 1800].map((x, i) => (
            <g key={i} transform={`translate(${x},560)`}>
              <rect x={-200} y={-200} width={400} height={200} fill={C.brickWall} />
              {Array.from({ length: 6 }, (_, j) => <rect key={j} x={-170 + j * 60} y={-170} width={34} height={60} fill={C.slateBlue} />)}
              <path d="M-220,-200 L0,-270 L220,-200 Z" fill={C.roofSlate} />
            </g>
          ))}
          <Tree x={600} y={560} s={0.8} f={f} seed={3} />
          <Tree x={1500} y={560} s={0.8} f={f} seed={5} />
        </Layer>
        <Layer depth={0.85} name="lab">
          <path fillRule="evenodd" d="M-900,-500 L3000,-500 L3000,720 L-900,720 Z M-400,120 L400,120 L400,480 L-400,480 Z M1500,120 L2300,120 L2300,480 L1500,480 Z" fill={C.wallCream} />
          <BigWindow id="osu-w1" x={-400} y={120} w={800} h={360} cols={4} rows={2} frame={C.woodDark} />
          <BigWindow id="osu-w2" x={1500} y={120} w={800} h={360} cols={4} rows={2} frame={C.woodDark} />
          {/* lab shelves with instruments and a frame for the wedding photo */}
          <g transform="translate(950,200)">
            <rect x={-300} y={150} width={600} height={14} fill={C.woodDark} />
            {[-220, -80, 60, 200].map((x, i) => (
              <g key={i} transform={`translate(${x},150)`}>
                <rect x={-50} y={-90} width={100} height={90} rx={6} fill={[C.steelBlue, C.mustard, C.steel, C.teal][i]} />
                <rect x={-36} y={-76} width={72} height={40} rx={4} fill={C.nightTop} />
                <ScreenArt kind="waves" f={f + i * 20} w={72} h={40} />
                <circle cx={-24} cy={-18} r={6} fill={C.shirtWhite} />
                <circle cx={0} cy={-18} r={6} fill={C.shirtWhite} />
              </g>
            ))}
          </g>
          <PCeiling id="osu-c" y={-30} color={C.shirtWhiteShade} rows={3} cols={8} f={f} x0={-900} x1={3000} h={500} />
          <PFloor id="osu-fl" y={720} x0={-900} x1={3000} depth={600} color={C.stone} dark={C.stoneDark} kind="tiles" cols={30} rows={6} />
          <Beam id="osu-b1" x={0} y={130} w0={800} w1={1200} h={800} tilt={400} color={C.windowGlow} o={0.16} />
          <Beam id="osu-b2" x={1900} y={130} w0={800} w1={1200} h={800} tilt={400} color={C.windowGlow} o={0.16} />
        </Layer>
        <Layer depth={1} name="bench">
          {students.map((s, i) => (
            <Character key={i} design={s.d} f={f} x={s.x} y={seatY(GY - 150, 1.0)} scale={1.0} legs={false}
              act={{ seed: 280 + i, expr: [[0, "earnest"], [pair + 30, i % 2 ? "curious" : "shocked"]], gest: [[0, "type"]], look: [[0, 0, 0.7], [pair + 30, i < 3 ? 0.9 : -0.9, 0]], turn: [[0, 0.2]] }} />
          ))}
          <Character design={JENSEN_COLLEGE} act={jen} f={f} x={jx} y={seatY(GY - 150, TS)} scale={TS} legs={false} />
          <Character design={LORI} act={lori} f={f} x={lx} y={f < pair + 20 ? GY + 30 : seatY(GY - 150, TS)} scale={TS} walk={f < pair + 20 ? lw.walk : undefined} legs={f >= pair + 20 ? false : true} facing={-1} />
          <Table3D x={960} y={GY - 50} w={2600} d={100} h={200} color={C.woodDark} top={C.wood}>
            {/* breadboards, an oscilloscope, books: a Sunday homework table */}
            <g transform="translate(-60,-50)"><rect x={-60} y={-14} width={120} height={28} rx={4} fill={C.shirtWhite} />{Array.from({ length: 10 }, (_, i) => <rect key={i} x={-52 + i * 11} y={-6} width={5} height={5} fill={C.steelDark} />)}</g>
            <g transform="translate(160,-40)"><Book w={140} h={50} color={C.teal} /></g>
            <g transform="translate(300,-46)"><Papers s={0.7} rot={6} /></g>
            <g transform="translate(-900,-60)"><Papers s={0.7} rot={-6} /></g>
            <g transform="translate(900,-60)"><Papers s={0.7} rot={4} /></g>
          </Table3D>
          {/* the CEO promise: a tiny office and a big desk in a thought cloud */}
          <Pop f={f} at={ceo - 16} x={720} y={250} cfg={SPR.bouncy} out={T.e(54) + 30}>
            <Thought x={0} y={0} r={150} tail={[1, 1]}>
              <g transform="translate(0,40)">
                <rect x={-110} y={-30} width={220} height={20} fill={C.woodDark} />
                <rect x={-100} y={-10} width={20} height={60} fill={C.woodDark} />
                <rect x={80} y={-10} width={20} height={60} fill={C.woodDark} />
                <rect x={-40} y={-140} width={80} height={110} rx={20} fill={C.teeBlack} />
                <path d="M-40,-140 L0,-180 L40,-140" fill={C.brass} />
              </g>
            </Thought>
          </Pop>
          {/* wedding photo on the wall */}
          <Pop f={f} at={wed - 10} x={1500} y={300} cfg={SPR.bouncy}>
            <g>
              <rect x={-120} y={-90} width={240} height={180} rx={6} fill={C.brass} />
              <rect x={-104} y={-74} width={208} height={148} fill={C.skyDayBottom} />
              <circle cx={-34} cy={-14} r={22} fill={C.skinGold[0]} />
              <path d="M-34,-40 Q-60,-40 -56,-10 L-12,-10 Q-8,-40 -34,-40 Z" fill={C.hairBlack} />
              <path d="M-60,74 L-56,10 L-12,10 L-8,74 Z" fill={C.suitCharcoal} />
              <circle cx={34} cy={-14} r={22} fill={C.skinPale[0]} />
              <path d="M8,-44 Q34,-60 60,-44 L74,60 L-6,60 Z" fill={C.shirtWhite} opacity={0.9} />
              <circle cx={34} cy={-14} r={22} fill={C.skinPale[0]} />
              <path d="M10,-24 Q34,-46 58,-24 L56,-34 Q34,-52 12,-34 Z" fill={C.hairAuburn} />
              <path d="M10,74 L18,10 L50,10 L58,74 Z" fill={C.shirtWhite} />
            </g>
          </Pop>
        </Layer>
        <Layer depth={1.4} name="fg">
          <Plant x={-180} y={1150} s={2} f={f} />
          <rect x={2250} y={980} width={600} height={300} rx={20} fill={C.woodDark} />
        </Layer>
      </Camera>
      <Overlay>
        <Tag f={f} at={T.find(51, "Lori")} hold={130} text="Lori Mills" k={k} {...headAt(lx, f < pair + 20 ? GY + 30 : seatY(GY - 150, TS), TS)} dx={260} dy={-200} r={100} />
      </Overlay>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S15 cubicle (56-59)
const cubeK = (T: T) =>
  moves([
    at(0, 960, 520, 1.1),
    at(T.find(56, "Stanford") - 20, 1250, 500, 1.5, 50),
    at(T.s(57) - 10, 900, 520, 1.45, 60),
    at(T.s(58) - 10, 1180, 480, 1.9, 60),
    at(T.s(59) - 10, 960, 500, 1.1, 60),
  ]);

const Cubicles: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = cubeK(T);
  const GY = 880;
  const boom = T.find(59, "explode");
  const cpu = T.find(59, "processors");
  const jen: Act = {
    seed: 301,
    expr: [[0, "earnest"], [T.find(56, "Stanford"), "proud"], [T.s(57), "curious"], [T.s(58), "scheming"], [T.s(59), "shocked"], [boom + 40, "joy"]],
    gest: [[0, "type"], [T.find(56, "Stanford") - 10, "show"], [T.s(57), "think"], [T.s(58), "point"], [T.s(59), "explainHi"]],
    look: [[0, 0.5, 0.3], [T.s(57), 0.9, -0.2], [T.s(58), 0.8, 0], [T.s(59), 0, -0.3]],
    turn: [[0, 0.5], [T.s(59), 0.1]],
    gesticulate: [[T.s(59) + 40, T.e(59)]],
  };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="cube" dof={[[0, 1.4]]}>
        <Layer depth={0.85} name="office">
          <rect x={-900} y={-500} width={3900} height={1220} fill={C.wallCreamDark} />
          <PCeiling id="cb-c" y={80} color={C.shirtWhiteShade} rows={4} cols={9} f={f} x0={-900} x1={3000} h={580} />
          {/* rows of cubicle partitions receding */}
          {[0, 1, 2].map((r) => (
            <g key={r} opacity={1 - r * 0.15}>
              {Array.from({ length: 12 }, (_, i) => (
                <g key={i} transform={`translate(${-800 + i * 320 + r * 60},${520 - r * 60}) scale(${1 - r * 0.15})`}>
                  <rect x={-150} y={-160} width={300} height={160} rx={8} fill={mixHex(C.greyCloth, C.wallCreamDark, 0.3 + r * 0.2)} />
                  <rect x={-150} y={-160} width={300} height={10} fill={C.steel} />
                  <rect x={-20} y={-220} width={60} height={60} rx={6} fill={C.parchment} />
                  <rect x={-14} y={-214} width={48} height={36} fill={C.screenBlue} opacity={0.8} />
                </g>
              ))}
            </g>
          ))}
          <Haze id="cb-h" y0={200} y1={600} color={C.wallCreamDark} o={0.35} />
          <PFloor id="cb-fl" y={720} x0={-900} x1={3000} depth={600} color={C.greyCloth} dark={C.suitGreyDark} kind="carpet" cols={30} />
        </Layer>
        <Layer depth={1} name="desk">
          {/* his cubicle: partition, pinned chip layouts, a plotter print, coffee */}
          <rect x={300} y={GY - 520} width={1300} height={420} rx={10} fill={C.greyCloth} />
          <rect x={300} y={GY - 520} width={1300} height={14} fill={C.steel} />
          {[0, 1, 2].map((i) => (
            <g key={i} transform={`translate(${420 + i * 170},${GY - 440}) rotate(${(i - 1) * 3})`}>
              <rect x={-60} y={-60} width={120} height={150} fill={C.paper} />
              <ScreenArt kind="chip" f={0} w={110} h={130} seed={i + 4} color={C.steelBlue} />
            </g>
          ))}
          <Pop f={f} at={T.find(56, "Stanford") - 8} x={1250} y={GY - 400} cfg={SPR.bouncy}>
            <g>
              <rect x={-110} y={-80} width={220} height={160} rx={6} fill={C.royalRed} />
              <rect x={-94} y={-64} width={188} height={128} fill={C.parchment} />
              <circle cx={50} cy={30} r={22} fill={C.brass} />
              {[0, 1, 2].map((j) => <rect key={j} x={-70} y={-40 + j * 22} width={140 - j * 30} height={6} fill={C.inkSoft} opacity={0.3} />)}
            </g>
          </Pop>
          <Character design={JENSEN_90S} act={jen} f={f} x={900} y={seatY(GY - 160, TS)} scale={TS} legs={false} facing={1} />
          <Table3D x={960} y={GY - 60} w={1300} d={100} h={200} color={C.steelDark} top={C.woodLight}>
            <g transform="translate(-380,-50) scale(0.6)"><CoffeeCup /></g>
            <Steam x={-380} y={-100} f={f} s={0.5} />
            <g transform="translate(-200,-50)"><Papers s={0.8} rot={-5} /></g>
          </Table3D>
          {/* workstation: chip layout, then the flat clunky game */}
          <Monitor id="cb-m" x={1250} y={GY - 130} w={340} h={220} screen={C.nightTop}>
            {f < T.s(58) - 10 ? (
              <ScreenArt kind="chip" f={f} w={340} h={220} seed={9} />
            ) : (
              <g>
                {/* flat, blocky PC game: square hero, square walls, no depth */}
                <rect x={-170} y={60} width={340} height={50} fill={C.slate} />
                {Array.from({ length: 6 }, (_, i) => <rect key={i} x={-160 + i * 60} y={20} width={40} height={40} fill={C.brick} />)}
                <rect x={-40 + 40 * Math.round(Math.sin(f / 30) * 2)} y={-10} width={30} height={30} fill={C.mustard} />
                <rect x={60} y={-60} width={20} height={20} fill={C.royalRed} />
              </g>
            )}
          </Monitor>
          {/* video games explode: arcade screens burst out; a regular processor overheats */}
          {Array.from({ length: 6 }, (_, i) => (
            <Pop key={i} f={f} at={boom + i * 7} x={360 + i * 260} y={260 + (i % 2) * 70} cfg={SPR.bouncy}>
              <g transform={`rotate(${(i - 2.5) * 6})`}>
                <rect x={-80} y={-60} width={160} height={120} rx={14} fill={[C.teal, C.royalRed, C.mustard, C.plum, C.sage, C.navyCloth][i]} />
                <rect x={-64} y={-46} width={128} height={80} rx={6} fill={C.nightTop} />
                <ScreenArt kind={i % 2 ? "mesh" : "grid"} f={f} w={128} h={80} seed={i} />
              </g>
            </Pop>
          ))}
          <Pop f={f} at={cpu - 6} x={1540} y={GY - 300} cfg={SPR.bouncy}>
            <g transform={`translate(${2 * Math.sin(f / 2)},0)`}>
              <Chip s={1.1} color={C.steelDark} />
              <path d={`M-30,-70 q10,-20 0,-40 M0,-70 q10,-20 0,-40 M30,-70 q10,-20 0,-40`} stroke={C.fire} strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.6 + 0.4 * Math.sin(f / 5)} />
              <circle cx={50} cy={-40} r={10} fill={C.skyDayBottom} opacity={0.8} />
            </g>
          </Pop>
        </Layer>
        <Layer depth={1.35} name="fg">
          <rect x={-500} y={700} width={900} height={500} rx={16} fill={C.greyCloth} />
          <rect x={-500} y={700} width={900} height={14} fill={C.steel} />
          <Plant x={2150} y={1200} s={2} f={f} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S16 diner93 (60-65)
const d93K = (T: T) =>
  moves([
    at(0, 960, 470, 1.0),
    at(T.s(61) - 10, 960, 560, 1.3, 70),
    at(T.find(61, "Chris") - 20, 1300, 540, 1.65, 44),
    at(T.find(61, "Curtis") - 16, 640, 540, 1.65, 34),
    at(T.s(62) + 20, 960, 600, 1.9, 60),
    at(T.s(63) - 10, 900, 560, 1.45, 50),
    at(T.find(64, "founded") - 10, 960, 560, 1.3, 60),
    at(T.s(65) - 10, 980, 520, 1.6, 60),
  ]);

const Diner93: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = d93K(T);
  const GY = 880;
  const sketch = clamp((f - T.find(62, "sketched")) / 70);
  const named = T.find(64, "named");
  const cube = (a: number) => {
    const pts = [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]].map(([x, y, z]) => {
      const ca = Math.cos(a), sa = Math.sin(a);
      const X = x * ca - z * sa;
      const Z = x * sa + z * ca;
      const Y = y * 0.9 + Z * 0.3;
      return [X * 40, Y * 40];
    });
    const E2 = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]];
    return E2.map(([p, q], i) => <line key={i} x1={pts[p][0]} y1={pts[p][1]} x2={pts[q][0]} y2={pts[q][1]} stroke={C.inkSoft} strokeWidth={3} strokeDasharray="80" strokeDashoffset={80 * (1 - clamp(sketch * 12 - i))} />);
  };
  const jen: Act = {
    seed: 311,
    expr: [[0, "earnest"], [T.s(62), "joy"], [T.s(63), "happy"], [named - 10, "shocked"], [named + 30, "joy"], [T.s(65), "proud"]],
    gest: [[0, "explain"], [T.s(61), "hold"], [T.s(62), "explain"], [T.s(63), "rest"], [T.find(64, "founded"), "handshake"], [named, "chest"], [T.s(65), "clasp"]],
    talk: [[T.s(62), T.e(62)]],
    look: [[0, 0.6, 0.2], [T.find(61, "Curtis"), -0.7, 0], [T.s(62), 0, 0.6], [T.find(64, "founded"), 0.8, 0], [T.s(65), 0, -0.3]],
    turn: [[0, 0.1]],
    gesticulate: [[T.s(62), T.e(62)]],
  };
  const chris: Act = { seed: 312, expr: [[0, "earnest"], [T.s(62), "curious"], [named - 20, "proud"]], gest: [[0, "hold"], [T.find(64, "founded"), "handshake"], [named - 20, "presentL"]], talk: [[T.find(64, "Chris"), named]], look: [[0, -0.8, 0.1]], turn: [[0, -0.5]] };
  const curt: Act = { seed: 313, expr: [[0, "happy"], [T.s(62), "joy"], [named - 20, "proud"]], gest: [[0, "rest"], [T.s(62), "point"], [named - 20, "present"]], look: [[0, 0.8, 0.2]], turn: [[0, 0.5]] };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="d93" dof={[[0, 0], [T.s(61), 1.5]]}>
        <Layer depth={0.85} name="room">
          <DinerRoom f={f} id="d93r" night />
        </Layer>
        <Layer depth={1} name="booth">
          <Booth x={960} y={GY - 40} w={1100} h={560} />
          <Character design={CURTIS} act={curt} f={f} x={640} y={seatY(GY - 170, TS)} scale={TS} legs={false} />
          <Character design={JENSEN_90S} act={jen} f={f} x={960} y={seatY(GY - 175, TS)} scale={TS} legs={false} />
          <Character design={CHRIS} act={chris} f={f} x={1290} y={seatY(GY - 170, TS)} scale={TS} legs={false} facing={-1} />
          <Table3D x={960} y={GY - 40} w={1000} d={130} h={180} color={C.chrome} top={C.vinylRed}>
            <rect x={-480} y={-6} width={960} height={8} fill={C.chrome} />
            <g transform="translate(-330,-50) scale(0.7)"><CoffeeCup /></g>
            <Steam x={-330} y={-90} f={f} s={0.5} />
            <g transform="translate(330,-50) scale(0.7)"><CoffeeCup /></g>
            <g transform="translate(-180,-40)"><Plate s={0.8} /></g>
            <g transform="translate(220,-40)"><Plate s={0.8} food={C.brick} /></g>
            {/* the napkin with a cube sketched in perspective */}
            <g transform="translate(20,-70)">
              <path d="M-80,-40 L80,-40 L100,30 L-100,30 Z" fill={C.paper} />
              <g transform="translate(0,-5) scale(0.6)">{cube(0.6 + Math.max(0, f - T.find(62, "3D")) / 90)}</g>
            </g>
            {/* a slice of pie with one candle (thirty) */}
            <Pop f={f} at={T.s(63) - 6} x={-60} y={-110} cfg={SPR.bouncy} out={T.e(63) + 30}>
              <g>
                <path d="M-40,0 L40,0 L0,-30 Z" fill={C.mustard} />
                <rect x={-3} y={-60} width={6} height={30} fill={C.coralBlouse} />
                <ellipse cx={0} cy={-68} rx={5} ry={9} fill={C.fire} opacity={0.8 + 0.2 * Math.sin(f / 4)} />
              </g>
            </Pop>
            {/* the starting capital */}
            <Pop f={f} at={T.find(64, "capital") - 16} x={120} y={-60} cfg={SPR.bouncy}>
              <CoinStack n={5} r={26} />
            </Pop>
          </Table3D>
          {/* the promise kept: Lori smiling in a thought cloud */}
          <Pop f={f} at={T.s(65) - 6} x={960} y={200} cfg={SPR.bouncy} out={T.e(65) + 40}>
            <Thought x={0} y={0} r={120} tail={[0, 1]}>
              <Character design={LORI} f={f} x={0} y={140} scale={0.62} legs={false} shadow={false} act={{ seed: 320, expr: [[0, "joy"]], gest: [[0, "cheer"]], hop: [T.s(65) + 10] }} />
            </Thought>
          </Pop>
        </Layer>
        <Layer depth={1.35} name="fg">
          <Booth x={-260} y={1300} w={700} h={520} />
          <Booth x={2180} y={1300} w={700} h={520} />
        </Layer>
      </Camera>
      <Overlay>
        <Tag f={f} at={T.find(61, "Chris")} hold={T.find(61, "Curtis") - T.find(61, "Chris") - 30} text="Chris Malachowsky" k={k} {...headAt(1290, seatY(GY - 170, TS), TS)} dx={-40} dy={-250} r={100} />
        <Tag f={f} at={T.find(61, "Curtis")} hold={140} text="Curtis Priem" k={k} {...headAt(640, seatY(GY - 170, TS), TS)} dx={60} dy={-250} r={100} />
      </Overlay>
    </AbsoluteFill>
  );
};

export const CH3: JShot[] = [
  { id: "aloha", first: 37, trans: () => ({ type: "whip", dur: 28, dir: 1 }), render: (f, T) => <Aloha f={f} T={T} /> },
  { id: "pingpong", first: 40, trans: () => ({ type: "whip", dur: 28, dir: -1 }), render: (f, T) => <PingPong f={f} T={T} /> },
  { id: "diner77", first: 44, trans: () => ({ type: "whip", dur: 28, dir: 1 }), render: (f, T) => <Diner77 f={f} T={T} /> },
  { id: "osu", first: 49, trans: () => ({ type: "whip", dur: 28, dir: -1 }), render: (f, T) => <OSU f={f} T={T} /> },
  { id: "cubicle", first: 56, trans: () => ({ type: "whip", dur: 28, dir: 1 }), render: (f, T) => <Cubicles f={f} T={T} /> },
  { id: "diner93", first: 60, trans: () => ({ type: "push", dur: 36, x: 960, y: 420 }), render: (f, T) => <Diner93 f={f} T={T} /> },
];
