// Chapter 2: Clayton, family, the first computer, prep school, Stanford. Sentences 7-23.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Camera, Layer } from "../../components/camera/Camera";
import { Character } from "../../components/character/Character";
import { Act } from "../../components/character/types";
import { Glow, Motes } from "../../components/fx/fx";
import { Lectern } from "../../components/props/biz";
import { ColumnBuilding, Hills, House, Sky, Skyline, Street, Tree } from "../../sets/kit";
import { C } from "../../style/tokens";
import { E, clamp, fbm, mixHex, rand, shade, spr, tween } from "../../lib/anim";
import { EShot, say, walker } from "./shot";
import { T, at, moves } from "./tl";
import { Overlay, Tag, headAt } from "../buffett/sets";
import { AX, CONNIE, JERRY, SAM_KID, SAM_STANFORD, SAM_TEEN } from "./cast";
import { Beam, CRT, Chip, Crowd, Haze, LightPool, Palm, Papers, ScreenArt, Table3D } from "../jensen/world";
import { RoomBack, RoomFloor } from "../elon/sets";
import { Bookcase, Cabinet, Corkboard, Dress, FloorPlant, GroundDetail, Radiator, Socket, StreetDress, Vent, WallLight, WallShelf } from "./dress";
import { Arch, TearPad, fadeIn, popIn } from "./props";

/** A box van for the move. Origin = ground centre; faces right. */
const Van: React.FC<{ s?: number; roll?: number }> = ({ s = 1, roll = 0 }) => (
  <g transform={`scale(${s})`}>
    <ellipse cy={6} rx={300} ry={18} fill="#000" opacity={0.25} />
    <rect x={-280} y={-300} width={400} height={260} rx={14} fill={C.shirtWhite} />
    <rect x={-280} y={-300} width={400} height={30} rx={14} fill={C.shirtWhiteShade} />
    <rect x={-260} y={-150} width={360} height={26} fill={C.teal} />
    <path d="M130,-220 L210,-220 Q250,-216 270,-150 L280,-40 L130,-40 Z" fill={C.teal} />
    <path d="M150,-200 L205,-200 Q232,-196 246,-150 L150,-150 Z" fill={C.screenBlue} opacity={0.8} />
    <rect x={-290} y={-50} width={580} height={20} rx={8} fill={C.steelDark} />
    {[-180, 200].map((x) => (
      <g key={x} transform={`translate(${x},-24)`}>
        <circle r={46} fill={C.teeBlack} />
        <circle r={22} fill={C.chrome} />
        <path d="M-18,0 L18,0 M0,-18 L0,18" stroke={C.steelDark} strokeWidth={5} transform={`rotate(${roll * 0.6})`} />
      </g>
    ))}
  </g>
);

/** A baby cradle with a swaddled bundle. Origin = floor centre. */
const Cradle: React.FC<{ f: number }> = ({ f }) => (
  <g transform={`rotate(${3 * Math.sin(f / 30)} 0 -40)`}>
    <path d="M-160,-30 Q0,30 160,-30" stroke={C.woodDark} strokeWidth={16} fill="none" />
    <path d="M-150,-60 L150,-60 L130,-170 L-130,-170 Z" fill={C.woodLight} />
    {Array.from({ length: 9 }, (_, i) => <rect key={i} x={-120 + i * 30} y={-170} width={10} height={110} fill={C.wood} />)}
    <ellipse cx={-10} cy={-180} rx={90} ry={40} fill={C.hospitalMint} />
    <circle cx={-70} cy={-190} r={30} fill={C.skinPeach[0]} />
    <path d="M-92,-200 Q-70,-226 -48,-200" fill={C.hairBrownMid} />
  </g>
);

// ───────────────────────────────────────── S06 Clayton (7-8)
const clayK = (T: T) =>
  moves([
    at(0, 960, 300, 0.95),
    at(T.find(7, "Clayton") - 30, 1100, 420, 1.0, 120),
    at(T.find(7, "suburb") - 20, 1500, 500, 1.06, 90),
    at(T.find(8, "boy") - 30, 1180, 640, 1.38, 80),
  ]);
const Clayton: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = clayK(T);
  const tBo = T.find(8, "boy");
  const tSa = T.find(8, "Samuel");
  const boy: Act = {
    seed: 201,
    expr: [[0, "curious"], [tBo, "happy"], [tSa + 10, "joy"]],
    gest: [[0, "rest"], [tBo - 6, "wave"], [tSa + 50, "rest"]],
    look: [[0, -0.5, -0.4], [tBo - 10, 0, 0.1]],
    turn: [[0, -0.3], [tBo, 0]],
    hop: [tSa],
  };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="cl" focus={1}>
        <Layer depth={0.05} name="sky">
          <Sky id="cl-sky" mode="day" f={f} sun={[1500, 160]} x0={-1400} x1={3600} clouds={6} />
        </Layer>
        <Layer depth={0.2} name="far">
          <Hills y={560} color={mixHex(C.mtnFarShade, C.skyDayBottom, 0.4)} seed={7} amp={90} x0={-1400} x1={3600} />
          {/* the steel arch and a little downtown on the horizon */}
          <g transform="translate(2050,560)"><Arch h={300} color={mixHex(C.chrome, C.skyDayBottom, 0.35)} hi="#FFFFFF" /></g>
          <Skyline y={560} seed={5} color={mixHex(C.mtnFarShade, C.skyDayBottom, 0.3)} f={f} x0={1700} x1={2500} hmin={60} hmax={180} />
          <Haze id="cl-h" y0={420} y1={600} color={C.skyDayBottom} o={0.5} />
        </Layer>
        <Layer depth={0.5} name="treeline">
          <rect x={-1400} y={600} width={5000} height={700} fill={C.grassDark} />
          {Array.from({ length: 16 }, (_, i) => <Tree key={i} x={-1100 + i * 300 + rand(i, 3) * 80} y={640} s={0.7 + rand(i, 4) * 0.25} f={f} seed={i} color={mixHex(C.pine, C.skyDayBottom, 0.25)} light={mixHex(C.pineLight, C.skyDayBottom, 0.2)} />)}
          {[-600, 200, 1000, 1800, 2600].map((x, i) => <House key={i} x={x} y={700} w={360} h={220} f={f} wall={[C.timberWhite, C.wallBlue, C.wallCream, C.wallRose, C.wallGreen][i]} roof={[C.roofSlate, C.roofRed, C.roofSlate, C.roofRedDark, C.roofSlate][i]} porch={i % 2 === 0} chimney />)}
        </Layer>
        <Layer depth={1} name="street">
          <rect x={-1000} y={860} width={4000} height={600} fill={C.grass} />
          <Street y={930} x0={-1000} x1={3000} />
          <House x={1240} y={880} w={620} h={360} f={f} wall={C.wallCream} roof={C.roofSlate} door={C.teal} porch dormer chimney />
          {/* white picket fence with a gate */}
          {Array.from({ length: 26 }, (_, i) => {
            const x = 760 + i * 40;
            const gate = x > 1060 && x < 1180;
            return gate ? null : <path key={i} d={`M${x},920 L${x},858 L${x + 10},846 L${x + 20},858 L${x + 20},920 Z`} fill={C.shirtWhite} />;
          })}
          <rect x={760} y={872} width={300} height={10} fill={C.shirtWhiteShade} />
          <rect x={1180} y={872} width={420} height={10} fill={C.shirtWhiteShade} />
          <Tree x={560} y={930} s={1.5} f={f} seed={21} />
          <Tree x={1900} y={930} s={1.3} f={f} seed={22} />
          <Character design={SAM_KID} act={boy} f={f} x={1120} y={930} scale={1.15} />
        </Layer>
        <Layer depth={1.4} name="fg">
          {Array.from({ length: 10 }, (_, i) => <circle key={i} cx={-300 + i * 70} cy={1220 - (i % 3) * 40} r={70} fill={mixHex(C.pineDark, C.grassDark, 0.3)} />)}
          {Array.from({ length: 10 }, (_, i) => <circle key={`r${i}`} cx={2300 + i * 70} cy={1220 - (i % 3) * 40} r={70} fill={mixHex(C.pineDark, C.grassDark, 0.3)} />)}
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S07 born in Chicago, the move (9-10)
const BZ = [960, 3400];
const bornK = (T: T) =>
  moves([
    at(0, BZ[0], 620, 1.35),
    at(T.find(9, "Chicago") - 20, BZ[0] + 60, 520, 1.05, 80),
    at(T.find(9, "oldest") - 20, BZ[0] + 40, 640, 1.3, 60),
    at(T.s(10) - 20, BZ[1] - 500, 560, 1.0, 40),
    at(T.find(10, "moved") - 20, BZ[1] + 200, 540, 1.02, 120),
  ]);
const Born: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = bornK(T);
  const tCh = T.find(9, "Chicago");
  const tAp = T.find(9, "April");
  const tFo = T.find(9, "four");
  const tMo = T.find(10, "moved");
  const dawn = clamp((f - tCh + 40) / 120);
  const van = clamp((f - tMo + 60) / 220);
  const kids = [SAM_KID, AX.kid2, AX.kid3, AX.kid1];
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="bo" focus={1}>
        <Layer depth={0.05} name="sky">
          <Sky id="bo-sky" mode="dusk" f={f} sun={[1300, 520]} x0={-1400} x1={5200} clouds={5} />
          <rect x={-1400} y={-1200} width={6600} height={3000} fill={C.skyDayTop} opacity={0.6 * dawn} />
        </Layer>
        <Layer depth={0.3} name="city">
          <Skyline y={700} seed={8} color={mixHex(C.slateBlue, C.duskTop, 0.3 * (1 - dawn))} lit={dawn < 0.6} f={f} x0={-800} x1={2600} hmin={220} hmax={620} />
          {/* the move: the city falls behind, trees take over */}
          {Array.from({ length: 12 }, (_, i) => <Tree key={i} x={2500 + i * 260} y={720} s={0.8} f={f} seed={i + 40} />)}
          <Haze id="bo-h" y0={480} y1={740} color={C.skyDayBottom} o={0.4} />
        </Layer>
        <Layer depth={0.85} name="room">
          {/* a hospital nursery window looks out on the city */}
          <g transform={`translate(${BZ[0] - (BZ[0] - 960) * 0.15},0)`}>
            <path fillRule="evenodd" d="M-1300,-400 L1300,-400 L1300,720 L-1300,720 Z M-700,80 L700,80 L700,620 L-700,620 Z" fill={C.hospitalMint} />
            <rect x={-700} y={80} width={1400} height={540} fill="none" stroke={C.shirtWhite} strokeWidth={22} />
            <rect x={-8} y={80} width={16} height={540} fill={C.shirtWhite} />
            <rect x={-1300} y={620} width={2600} height={100} fill={shade(C.hospitalMint, -0.12)} />
          </g>
        </Layer>
        <Layer depth={0.92} name="floor">
          <rect x={-900} y={700} width={2800} height={700} fill={shade(C.hospitalMint, -0.2)} />
          <rect x={2200} y={760} width={3000} height={700} fill={C.grass} />
          <Street y={800} x0={2200} x1={5200} />
          <StreetDress id="bo-sd" f={f} x0={2300} x1={5200} y={792} seed={3} s={0.62} />
          <GroundDetail f={f} x0={2200} x1={5200} y0={770} y1={790} seed={4} n={40} />
        </Layer>
        <Layer depth={1} name="action">
          <g transform={`translate(${BZ[0]},905) scale(1.5)`}><Cradle f={f} /></g>
          <Glow id="bo-g" x={BZ[0]} y={720} r={300} color={C.windowGlow} opacity={0.3 * dawn} />
          {/* a birthday ring of candles stands in for the date */}
          <g transform={`translate(${BZ[0] - 520},600)`} opacity={fadeIn(f, tAp - 10, 16)}>
            <rect x={-150} y={-10} width={300} height={70} rx={12} fill={C.cream} />
            <rect x={-150} y={-10} width={300} height={20} rx={10} fill={C.wallRose} />
            <rect x={-180} y={60} width={360} height={14} rx={7} fill={C.chrome} />
          </g>
          {Array.from({ length: 4 }, (_, i) => {
            const on = popIn(f, tAp + i * 6, 20);
            return (
              <g key={i} transform={`translate(${BZ[0] - 610 + i * 60},${592}) scale(${on})`} opacity={on > 0.01 ? 1 : 0}>
                <rect x={-8} y={-50} width={16} height={50} rx={4} fill={[C.teal, C.mustard, C.royalRed, C.plum][i]} />
                <path d={`M0,-52 Q${-8 + 3 * Math.sin(f / 5 + i)},-66 0,-82 Q8,-66 0,-52 Z`} fill={C.fire} />
              </g>
            );
          })}
          {/* four children */}
          {kids.map((d, i) => {
            const on = spr(f, tFo - 10 + i * 8);
            return on > 0.01 ? (
              <g key={d.id} transform={`translate(${BZ[0] - 330 + i * 220},905) scale(${on}) translate(${-(BZ[0] - 330 + i * 220)},-905)`}>
                <Character design={d} act={{ seed: 210 + i, expr: [[0, i === 0 ? "proud" : "happy"]], gest: [[0, i === 0 ? "hips" : "rest"]], look: [[0, i === 0 ? 0.3 : -0.5, 0]] }} f={f} x={BZ[0] - 330 + i * 220} y={905} scale={0.95 - i * 0.08} />
              </g>
            ) : null;
          })}
          {/* the moving van */}
          <g transform={`translate(${tween(van, 0, 1, BZ[1] - 1100, BZ[1] + 900, E.inOutSine)},850)`}><Van s={0.9} roll={van * 2000} /></g>
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S08 Connie and Jerry (11-12)
const PZ = [960, 3200];
const parK = (T: T) =>
  moves([
    at(0, PZ[0] - 100, 520, 1.12),
    at(T.find(11, "dermatologist") - 20, PZ[0] + 80, 500, 1.25, 50),
    at(T.s(12) - 20, PZ[1], 520, 1.1, 30),
    at(T.find(12, "real") - 10, PZ[1] + 120, 500, 1.22, 60),
  ]);
const Parents: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = parK(T);
  const tCo = T.find(11, "Connie");
  const tDe = T.find(11, "dermatologist");
  const tJe = T.find(12, "Jerry");
  const tBr = T.find(12, "broker");
  const sold = popIn(f, tBr - 10, 26);
  const connie: Act = { seed: 221, expr: [[0, "earnest"], [tDe, "happy"]], gest: [[0, "hold"], [tDe - 10, "point"]], look: [[0, 0.6, 0.3], [tCo, 0, 0], [tDe + 30, 0.6, 0.3]], turn: [[0, 0.3]], talk: [[tCo + 10, tCo + 60]] };
  const patient: Act = { seed: 222, expr: [[0, "nervous"], [tDe + 20, "happy"]], gest: [[0, "show"]], look: [[0, -0.6, 0]], turn: [[0, -0.3]] };
  const jerry: Act = { seed: 223, expr: [[0, "happy"], [tBr, "joy"]], gest: [[0, "rest"], [tJe, "present"], [tBr, "cheer"]], look: [[0, 0.5, 0], [tJe, 0, 0]], turn: [[0, 0.3], [tJe, 0]] };
  const buyer: Act = { seed: 224, expr: [[0, "curious"], [tBr + 10, "joy"]], gest: [[0, "clasp"], [tBr + 10, "cheer"]], look: [[0, -0.6, 0]], turn: [[0, -0.4]] };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="pa" focus={1}>
        <Layer depth={0.05} name="sky">
          <Sky id="pa-sky" mode="day" f={f} x0={-1400} x1={5000} clouds={5} />
        </Layer>
        <Layer depth={0.4} name="far">
          <Hills y={640} color={mixHex(C.hill, C.skyDayBottom, 0.3)} seed={9} amp={80} x0={1200} x1={5000} />
          {Array.from({ length: 8 }, (_, i) => <Tree key={i} x={2300 + i * 260} y={680} s={0.6} f={f} seed={i + 60} />)}
        </Layer>
        <Layer depth={0.85} name="clinic">
          <RoomBack id="paw" f={f} wall={C.hospitalMint} panels="none" lamps={2} x0={-900} x1={2100} wins={[{ x: 1300, y: 60, w: 500, h: 420, cols: 2, rows: 2 }]}>
            {/* skin diagrams (circles and layers, no words) */}
            <g transform="translate(420,280)">
              <rect x={-170} y={-190} width={340} height={380} rx={10} fill={C.paper} />
              {[0, 1, 2].map((i) => <rect key={i} x={-130} y={-140 + i * 70} width={260} height={56} rx={10} fill={[C.skinPeach[0], C.skinPeach[1], C.rugRed][i]} />)}
              <circle cx={40} cy={110} r={34} fill={C.skinPeach[2]} />
              <circle cx={40} cy={110} r={46} fill="none" stroke={C.teal} strokeWidth={6} />
            </g>
            <Cabinet x={-40} color={C.shirtWhite} n={4} />
            <FloorPlant x={130} f={f} seed={8} kind="fiddle" pot={C.teal} s={0.9} />
            <WallShelf x={880} y={170} w={260} seed={6} f={f} color={C.shirtWhiteShade} />
            <Socket x={700} y={640} />
            <FloorPlant x={1950} f={f} seed={9} kind="monstera" pot={C.cream} />
          </RoomBack>
        </Layer>
        <Layer depth={0.92} name="floor">
          <RoomFloor id="paf" color={C.paperShade} dark={shade(C.paperShade, -0.2)} kind="tiles" x0={-900} x1={2100} />
          <rect x={2100} y={700} width={3000} height={700} fill={C.grass} />
          <GroundDetail f={f} x0={2150} x1={5000} y0={720} y1={880} seed={11} n={70} />
        </Layer>
        <Layer depth={1} name="action">
          {/* exam bed and magnifier lamp */}
          <rect x={980} y={760} width={420} height={60} rx={20} fill={C.shirtWhite} />
          <rect x={1000} y={820} width={30} height={90} fill={C.steel} />
          <rect x={1350} y={820} width={30} height={90} fill={C.steel} />
          <Character design={AX.user3} act={patient} f={f} x={1180} y={905} scale={1.15} facing={-1} />
          <Character design={CONNIE} act={connie} f={f} x={760} y={905} scale={1.2} />
          <g transform="translate(900,460)">
            <path d="M-260,440 L-260,40 L60,-40" stroke={C.steel} strokeWidth={12} fill="none" />
            <ellipse cx={90} cy={-20} rx={70} ry={40} fill={C.chrome} />
            <ellipse cx={90} cy={-6} rx={52} ry={22} fill={C.screenGlow} opacity={0.5 + 0.2 * Math.sin(f / 12)} />
            <Glow id="pa-lamp" x={110} y={60} r={160} color={C.windowGlow} opacity={0.5} />
          </g>
          {/* Jerry outside a house with a sold board and keys */}
          <House x={PZ[1] + 320} y={900} w={520} h={300} f={f} wall={C.wallOchre} roof={C.roofRed} door={C.royalRed} porch />
          <g transform={`translate(${PZ[1] - 380},905)`}>
            <rect x={-6} y={-300} width={12} height={300} fill={C.woodDark} />
            <rect x={-120} y={-300} width={130} height={10} fill={C.woodDark} />
            <rect x={-110} y={-280} width={110} height={90} rx={6} fill={C.shirtWhite} />
            <g transform={`translate(-55,-150) scale(${sold})`}>
              <rect x={-60} y={-34} width={120} height={68} rx={8} fill={C.chartUp} />
              <path d="M-26,0 L-8,18 L28,-18" stroke={C.shirtWhite} strokeWidth={10} fill="none" strokeLinecap="round" />
            </g>
          </g>
          <Character design={JERRY} act={jerry} f={f} x={PZ[1] - 120} y={905} scale={1.2} />
          <Character design={AX.user1} act={buyer} f={f} x={PZ[1] + 180} y={905} scale={1.15} facing={-1} />
          <g transform={`translate(${PZ[1] + 20},${620 - 30 * sold})`} opacity={fadeIn(f, tJe + 10, 20)}>
            <circle r={18} fill="none" stroke={C.brass} strokeWidth={6} />
            <path d="M14,8 L50,30 M36,22 L30,32 M44,26 L40,36" stroke={C.brass} strokeWidth={6} strokeLinecap="round" />
          </g>
        </Layer>
      </Camera>
      <Overlay>
        <Tag f={f} at={tCo} hold={T.e(11) - tCo + 40} text="Connie" k={k} {...headAt(760, 905, 1.2)} dx={-280} dy={-60} r={110} />
        <Tag f={f} at={tJe} hold={T.e(12) - tJe - 12} text="Jerry" k={k} {...headAt(PZ[1] - 120, 905, 1.2)} dx={-280} dy={-60} r={110} />
      </Overlay>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S09 the first computer (13-15)
const MZ = [960, 2900];
const macK = (T: T) =>
  moves([
    at(0, MZ[0], 520, 1.08),
    at(T.find(13, "got") - 20, MZ[0] + 120, 480, 1.3, 50),
    at(T.s(14) - 16, MZ[1], 520, 1.12, 30),
    at(T.s(15) - 16, MZ[0], 520, 1.12, 30),
    at(T.find(15, "apart") - 6, MZ[0] + 180, 470, 1.4, 40),
    at(T.find(15, "code") - 30, MZ[0] + 250, 420, 1.65, 70),
  ]);
const Mac: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = macK(T);
  const tGo = T.find(13, "got");
  const tPl = T.find(14, "played");
  const tAp = T.find(15, "apart");
  const tWo = T.find(15, "worked");
  const tCo = T.find(15, "taught");
  const unbox = clamp((f - tGo + 20) / 40);
  const apart = clamp((f - tAp + 10) / 40) * (1 - clamp((f - tWo - 20) / 40));
  const code = clamp((f - tCo + 10) / 30);
  const sam: Act = {
    seed: 231,
    expr: [[0, "curious"], [tGo, "joy"], [tAp - 20, "scheming"], [tWo, "curious"], [tCo, "proud"]],
    gest: [[0, "cheer"], [tGo + 60, "present"], [tAp - 20, "type"], [tCo, "type"]],
    look: [[0, 0.4, 0], [tAp, 0.6, 0.3], [tCo, 0.6, -0.1]],
    turn: [[0, 0.3]],
    hop: [tGo + 6],
  };
  const gamer = (seed: number): Act => ({ seed, expr: [[0, "happy"], [tPl + 20, "joy"]], gest: [[0, "hold"]], look: [[0, 0.5, -0.2]], turn: [[0, 0.3]], hop: [tPl + 10] });
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="ma" focus={1}>
        <Layer depth={0.05} name="sky">
          <Sky id="ma-sky" mode="day" f={f} x0={-1400} x1={5000} clouds={4} />
        </Layer>
        <Layer depth={0.4} name="far">
          <Hills y={560} color={mixHex(C.hill, C.skyDayBottom, 0.3)} seed={14} amp={70} x0={-1400} x1={5000} />
          {Array.from({ length: 10 }, (_, i) => <Tree key={i} x={600 + i * 300} y={600} s={0.55} f={f} seed={i + 90} />)}
        </Layer>
        <Layer depth={0.85} name="wall">
          <RoomBack id="maw" f={f} wall={C.wallpaper70} panels="wainscot" lamps={4} x0={-900} x1={4400} wins={[{ x: 1350, y: 80, w: 380, h: 360, cols: 2, rows: 2 }]}>
            <g transform="translate(400,240)">
              <rect x={-140} y={-110} width={280} height={220} rx={8} fill={C.woodDark} />
              <rect x={-126} y={-96} width={252} height={192} fill={C.skyDayTop} />
              <path d="M-126,60 L-40,-20 L30,40 L80,0 L126,40 L126,96 L-126,96 Z" fill={C.grass} />
            </g>
            <Dress theme="home" f={f} id="ma-d" x0={-900} x1={4400} seed={5} clear={[[220, 580], [1300, 1790]]} clearLow={[[2300, 3500]]} />
            <Radiator x={1540} />
          </RoomBack>
        </Layer>
        <Layer depth={0.92} name="floor">
          <RoomFloor id="maf" color={C.rugRed} dark={shade(C.rugRed, -0.3)} kind="carpet" x0={-900} x1={4400} />
        </Layer>
        <Layer depth={1} name="action">
          <Character design={SAM_KID} act={sam} f={f} x={MZ[0] - 200} y={905} scale={1.2} />
          <Table3D x={MZ[0] + 160} y={905} w={520} d={90} h={230} color={C.woodDark} top={C.wood}>
            <g transform={`translate(0,-50) scale(${0.6 + 0.4 * unbox})`} opacity={unbox}>
              <CRT x={0} y={0} s={0.95} id="ma-crt" body={C.parchment}>
                <g opacity={1 - code}><rect x={-30} y={-24} width={60} height={46} rx={10} fill={C.shirtWhite} opacity={0.8} /><circle cx={-10} cy={-6} r={4} fill={C.ink} /><circle cx={10} cy={-6} r={4} fill={C.ink} /><path d="M-12,8 Q0,16 12,8" stroke={C.ink} strokeWidth={3} fill="none" /></g>
                <g opacity={code}><ScreenArt kind="code" f={f} w={200} h={150} seed={4} /></g>
              </CRT>
            </g>
            {/* the box it came in */}
            <g transform={`translate(200,-50) rotate(${12 * unbox})`} opacity={1 - clamp((f - tGo - 60) / 30)}>
              <rect x={-90} y={-140} width={180} height={140} fill={C.sandstone} />
              <path d="M-90,-140 L-130,-190 L-20,-190 L0,-140 Z" fill={C.sandstoneDark} />
            </g>
          </Table3D>
          {/* parts floating out of the case */}
          {Array.from({ length: 5 }, (_, i) => {
            const a = -Math.PI * (0.2 + i * 0.15);
            const d = 260 * E.outCubic(apart);
            return apart > 0.01 ? (
              <g key={i} transform={`translate(${MZ[0] + 160 + Math.cos(a) * d},${640 + Math.sin(a) * d * 0.8}) rotate(${i * 40 + f})`} opacity={apart}>
                {i % 2 ? <g transform="scale(0.35)"><Chip /></g> : <g><circle r={26} fill={C.brass} /><circle r={10} fill={C.brassDark} /></g>}
              </g>
            ) : null;
          })}
          <Glow id="ma-scr" x={MZ[0] + 160} y={640} r={260} color={C.screenGlow} opacity={0.3 * code} />
          {/* most kids: a couch, a TV and game pads */}
          <g transform={`translate(${MZ[1] + 300},905)`}>
            <rect x={-110} y={-270} width={220} height={170} rx={14} fill={C.teeBlack} />
            <rect x={-96} y={-256} width={192} height={142} rx={8} fill={C.screenBlue} />
            <rect x={-60} y={-210} width={30} height={30} fill={C.tickerRed} transform={`translate(${40 * Math.sin(f / 10)},0)`} />
            <rect x={20} y={-170} width={20} height={20} fill={C.mustard} />
            <rect x={-80} y={-100} width={160} height={100} fill={C.woodDark} />
          </g>
          <g transform={`translate(${MZ[1] - 160},905)`}>
            <rect x={-260} y={-170} width={520} height={130} rx={30} fill={C.teal} />
            <rect x={-300} y={-110} width={600} height={110} rx={30} fill={C.tealDark} />
          </g>
          <Character design={AX.kid1} act={gamer(232)} f={f} x={MZ[1] - 280} y={870} scale={1.0} legs={false} />
          <Character design={AX.kid3} act={gamer(233)} f={f} x={MZ[1] - 60} y={870} scale={1.0} legs={false} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S10 prep school, tense rooms (16-18)
const prepK = (T: T) =>
  moves([
    at(0, 900, 460, 0.98),
    at(T.find(16, "private") - 20, 1100, 520, 1.1, 90),
    at(T.s(18) - 10, 1600, 560, 1.2, 60),
    at(T.find(18, "tense") - 30, 2800, 540, 1.15, 50),
  ]);
const Prep: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = prepK(T);
  const tSt = T.find(18, "stepped");
  const tTe = T.find(18, "tense");
  const w = walker(f, 20, tSt + 40, 300, 2460, 1.2);
  const door = clamp((f - tSt + 10) / 30);
  const storm = clamp((f - tTe + 10) / 40);
  const sam: Act = { seed: 241, expr: [[0, "earnest"], [tTe, "nervous"], [tTe + 50, "earnest"]], gest: [[0, "carry"], [tTe + 20, "rest"]], look: [[0, 0.5, 0], [tTe, 0.5, 0.2]], turn: [[0, 0.3]] };
  const arguer = (seed: number, d: number): Act => ({ seed, expr: [[0, "angry"]], gest: [[0, d ? "point" : "fold"], [40, d ? "explainHi" : "point"]], look: [[0, d ? -0.6 : 0.6, 0]], turn: [[0, d ? -0.4 : 0.4]], talk: [[0, 2000]] });
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="pr" focus={1}>
        <Layer depth={0.05} name="sky">
          <Sky id="pr-sky" mode="day" f={f} x0={-1400} x1={4400} clouds={6} />
        </Layer>
        <Layer depth={0.5} name="campus">
          <rect x={-1400} y={660} width={6000} height={600} fill={C.grassDark} />
          {/* brick halls */}
          {[-300, 700, 1700].map((x, i) => (
            <g key={i} transform={`translate(${x},700)`}>
              <rect x={-360} y={-380} width={720} height={380} fill={C.brick} />
              <path d="M-400,-380 L0,-520 L400,-380 Z" fill={C.roofSlate} />
              {Array.from({ length: 10 }, (_, j) => <rect key={j} x={-300 + (j % 5) * 130} y={-330 + Math.floor(j / 5) * 160} width={70} height={110} rx={4} fill={C.windowGlow} opacity={0.7} />)}
              <rect x={-14} y={-620} width={28} height={110} fill={C.shirtWhite} />
              <path d="M-40,-620 L0,-680 L40,-620 Z" fill={C.roofSlate} />
            </g>
          ))}
          <ColumnBuilding x={2700} y={700} w={760} h={420} color={C.brick} cols={6} />
        </Layer>
        <Layer depth={1} name="action">
          <rect x={-1000} y={880} width={5000} height={600} fill={C.grass} />
          <rect x={-1000} y={900} width={5000} height={60} fill={C.stone} />
          {Array.from({ length: 6 }, (_, i) => <Tree key={i} x={-200 + i * 700} y={900} s={1.2} f={f} seed={70 + i} color={C.maple} light={C.mapleGold} />)}
          {/* a door into a tense room: two students argue under a little storm cloud */}
          <g transform="translate(2700,905)">
            <rect x={-420} y={-520} width={840} height={520} fill={C.wallCream} />
            <rect x={-420} y={-520} width={840} height={520} fill={C.nightTop} opacity={0.25 * door} />
            <rect x={-440} y={-540} width={880} height={30} fill={C.woodDark} />
          </g>
          <Character design={AX.student1} act={arguer(242, 1)} f={f} x={2560} y={905} scale={1.1} facing={1} />
          <Character design={AX.student2} act={arguer(243, 0)} f={f} x={2860} y={905} scale={1.1} facing={-1} />
          <g transform={`translate(2710,${300 - 20 * storm})`} opacity={storm}>
            {[-60, 0, 60].map((x, i) => <circle key={i} cx={x} cy={i === 1 ? -20 : 0} r={56} fill={C.stormTop} />)}
            <path d={`M-10,40 L-30,90 L0,90 L-20,140`} stroke={C.mustard} strokeWidth={8} fill="none" opacity={Math.sin(f / 4) > 0.3 ? 1 : 0.2} />
          </g>
          <Character design={SAM_TEEN} act={sam} f={f} x={w.x} y={910} scale={1.2} walk={w.walk} facing={w.facing} />
        </Layer>
        <Layer depth={1.4} name="fg">
          {Array.from({ length: 12 }, (_, i) => {
            const t = (f * 1.1 + i * 160) % 1800;
            return <ellipse key={i} cx={-300 + i * 340 + 40 * Math.sin(t / 90)} cy={-200 + t} rx={16} ry={9} fill={[C.maple, C.mapleGold, C.mapleDark][i % 3]} transform={`rotate(${t} ${-300 + i * 340} ${-200 + t})`} />;
          })}
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S11 the assembly (19-20)
const asmK = (T: T) =>
  moves([
    at(0, 960, 500, 1.0),
    at(T.find(19, "protested") - 20, 820, 560, 1.12, 60),
    at(T.s(20) - 10, 1080, 440, 1.3, 50),
    at(T.find(20, "publicly") - 20, 1080, 420, 1.5, 70),
    at(T.find(20, "urging") - 20, 960, 500, 1.06, 90),
  ]);
const Assembly: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = asmK(T);
  const tPr = T.find(19, "protested");
  const tSt = T.find(20, "stood");
  const tCa = T.find(20, "came");
  const tUr = T.find(20, "urging");
  const tOp = T.find(20, "open");
  const boards = clamp((f - tPr + 10) / 30) * (1 - clamp((f - tUr) / 50));
  const warm = clamp((f - tCa + 10) / 80);
  const doors = E.inOutCubic(clamp((f - tOp + 20) / 60));
  const sam: Act = {
    seed: 251,
    expr: [[0, "earnest"], [tSt, "nervous"], [tCa - 10, "earnest"], [tUr, "proud"]],
    gest: [[0, "rest"], [tSt + 10, "clasp"], [tCa - 10, "chest"], [tUr, "present"]],
    look: [[0, 0.4, 0.2], [tSt, 0, 0.2]],
    turn: [[0, 0]],
    talk: [say(T, 20, 0)],
  };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="as" focus={1}>
        <Layer depth={0.85} name="wall">
          <RoomBack id="asw" f={f} wall={C.wallOchre} panels="wainscot" lamps={5} x0={-900} x1={2900} night={0.25 * (1 - warm)} />
          {/* side doors open and light pours in */}
          {[-1, 1].map((d) => (
            <g key={d} transform={`translate(${960 + d * 760},700)`}>
              <rect x={-110} y={-380} width={220} height={380} fill={C.windowGlow} opacity={0.3 + 0.6 * doors} />
              <rect x={d < 0 ? -110 : 110 - 220 * (1 - doors * 0.85)} y={-380} width={220 * (1 - doors * 0.85)} height={380} fill={C.woodDark} />
            </g>
          ))}
          {[-1, 1].map((d) => <Beam key={`b${d}`} id={`as-b${d}`} x={960 + d * 760} y={320} w0={200} w1={600} h={700} color={C.windowGlow} o={0.25 * doors} tilt={-d * 18} />)}
          {/* stage curtain */}
          <rect x={560} y={-200} width={800} height={540} fill={C.royalRed} />
          {Array.from({ length: 9 }, (_, i) => <rect key={i} x={570 + i * 90} y={-200} width={20} height={540} fill="#000" opacity={0.12} />)}
        </Layer>
        <Layer depth={0.92} name="floor">
          <RoomFloor id="asf" color={C.wood} dark={C.woodDark} kind="boards" x0={-900} x1={2900} pool={C.windowGlow} poolO={0.2 + 0.2 * warm} />
          <rect x={460} y={700} width={1000} height={90} fill={C.woodDeep} />
          <rect x={440} y={690} width={1040} height={20} fill={C.wood} />
        </Layer>
        <Layer depth={1} name="stage">
          <Character design={SAM_TEEN} act={sam} f={f} x={1080} y={700} scale={1.0} />
          <g transform="translate(1210,700)"><Lectern s={0.75} /></g>
          <Glow id="as-sp" x={1080} y={500} r={320} color={C.windowGlow} opacity={0.25 + 0.35 * warm} />
        </Layer>
        <Layer depth={1.25} name="students">
          {/* classmates from behind, some holding blank boards */}
          <g transform="translate(0,90)">
            <Crowd f={f} x0={-500} x1={2500} y={800} rows={2} s={2.3} seed={12} dark={0.45 - 0.3 * warm} cheer={0.4 * clamp((f - tOp) / 60)} />
          </g>
          {[[-80, 0], [420, 1], [1700, 2], [2150, 3]].map(([x, i]) => (
            <g key={i} transform={`translate(${x},${900 - 240 * boards}) rotate(${(i - 1.5) * 5}) scale(1.1)`} opacity={boards}>
              <rect x={-6} y={0} width={12} height={160} fill={C.woodDark} />
              <rect x={-110} y={-120} width={220} height={130} rx={8} fill={C.paper} />
            </g>
          ))}
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────── S12 Stanford, two years, pulled out (21-23)
const SZ = [960, 3400];
const stanK = (T: T) =>
  moves([
    at(0, SZ[0], 500, 1.0),
    at(T.find(21, "computer") - 20, SZ[0] + 100, 520, 1.15, 70),
    at(T.s(22) - 20, SZ[1] - 400, 520, 1.12, 30),
    at(T.s(23) - 10, SZ[1], 520, 1.06, 50),
    at(T.find(23, "pulled") - 10, SZ[1] + 260, 500, 1.2, 50),
  ]);
const Stanford: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = stanK(T);
  const tLe = T.find(21, "left");
  const tCo = T.find(21, "computer");
  const tTw = T.find(22, "two");
  const tOp = T.find(23, "opportunity");
  const tPu = T.find(23, "pulled");
  const w1 = walker(f, tLe - 20, tCo + 10, SZ[0] - 520, SZ[0] - 80, 1.2);
  const w2 = walker(f, tPu, tPu + 120, SZ[1] - 330, SZ[1] + 330, 1.2);
  const door = E.inOutCubic(clamp((f - tOp + 20) / 40));
  const leaves = clamp((f - tTw + 10) / 30) * 2;
  const atLab = f > T.s(22) - 20;
  const sam: Act = {
    seed: 261,
    expr: [[0, "happy"], [tCo, "curious"], [T.s(22), "earnest"], [tOp, "shocked"], [tPu, "proud"]],
    gest: [[0, "carry"], [T.s(22), "type"], [tOp - 10, "rest"], [tPu - 10, "present"]],
    look: [[0, 0.5, -0.2], [T.s(22), 0.5, 0.2], [tOp, 0.8, 0]],
    turn: [[0, 0.3]],
    lean: [[tPu - 20, 0], [tPu, 8]],
  };
  const x = atLab ? (f < tPu ? SZ[1] - 330 : w2.x) : w1.x;
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="st" focus={1}>
        <Layer depth={0.05} name="sky">
          <Sky id="st-sky" mode="day" f={f} x0={-1400} x1={5000} clouds={4} sun={[1500, 140]} />
        </Layer>
        <Layer depth={0.45} name="arches">
          <rect x={-1400} y={640} width={4000} height={700} fill={C.sandstone} />
          {/* sandstone arcade with red tile roofs */}
          <g transform="translate(960,700)">
            <rect x={-1500} y={-420} width={3000} height={420} fill={C.sandstone} />
            <rect x={-1540} y={-460} width={3080} height={50} fill={C.redTile} />
            {Array.from({ length: 11 }, (_, i) => (
              <path key={i} d={`M${-1350 + i * 270},0 L${-1350 + i * 270},-220 A100,100 0 0 1 ${-1150 + i * 270},-220 L${-1150 + i * 270},0 Z`} fill={C.sandstoneDark} />
            ))}
            <rect x={-260} y={-640} width={520} height={200} fill={C.sandstone} />
            <path d="M-300,-640 L0,-760 L300,-640 Z" fill={C.redTile} />
          </g>
          {[-300, 380, 1560, 2240].map((x, i) => <Palm key={i} x={x} y={700} s={1.1} f={f} seed={i + 3} lean={i % 2 ? 1 : -1} />)}
        </Layer>
        <Layer depth={0.85} name="lab">
          <g transform={`translate(${SZ[1] - (SZ[1] - 960) * 0.15},0)`}>
            <path fillRule="evenodd" d="M-1200,-600 L1600,-600 L1600,720 L-1200,720 Z" fill={C.wallCream} />
            {/* a whiteboard of diagrams and a tall window */}
            <rect x={-260} y={60} width={640} height={340} rx={10} fill={C.chrome} />
            <rect x={-246} y={74} width={612} height={312} fill={C.shirtWhite} />
            {[0, 1, 2].map((i) => <rect key={i} x={-200 + i * 190} y={140} width={120} height={80} rx={8} fill="none" stroke={[C.teal, C.royalRed, C.navyCloth][i]} strokeWidth={6} />)}
            <path d="M-80,180 L-10,180 M110,180 L180,180" stroke={C.inkSoft} strokeWidth={5} />
            <path d="M-120,300 Q60,240 260,320" stroke={C.teal} strokeWidth={6} fill="none" />
            <rect x={1100} y={40} width={300} height={420} fill={C.skyDayTop} />
            <rect x={1100} y={40} width={300} height={420} fill="none" stroke={C.shirtWhite} strokeWidth={16} />
            <rect x={1244} y={40} width={12} height={420} fill={C.shirtWhite} />
            <Bookcase x={-950} seed={12} f={f} color={C.woodLight} />
            <Corkboard x={545} y={220} w={240} h={170} seed={4} />
            <FloorPlant x={1520} f={f} seed={12} kind="palm" pot={C.brick} />
            <Vent x={-300} y={-20} />
            <WallLight id="st-wl" x={-380} y={250} f={f} lit={0.4} />
            {/* a calendar shedding two leaves */}
            <g transform="translate(-620,260) scale(0.55)"><TearPad torn={leaves} color={C.royalRed} pages={4} /></g>
            {/* the glowing door of opportunity */}
            <g transform="translate(860,700)">
              <rect x={-150} y={-440} width={300} height={440} fill={C.windowGlow} opacity={0.3 + 0.7 * door} />
              <rect x={-150} y={-440} width={300 * (1 - door * 0.9)} height={440} fill={C.woodDark} />
              <circle cx={110 - 270 * door} cy={-220} r={10} fill={C.brass} />
            </g>
          </g>
          <Beam id="st-door" x={SZ[1] + 860 - (SZ[1] - 960) * 0.15} y={260} w0={300} w1={900} h={700} color={C.windowGlow} o={0.35 * door} tilt={40} />
        </Layer>
        <Layer depth={0.92} name="floor">
          <rect x={-1400} y={860} width={3600} height={600} fill={C.sandstoneDark} />
          <rect x={2200} y={700} width={3000} height={800} fill={C.paperShade} />
        </Layer>
        <Layer depth={1} name="action">
          {/* lab desks with old monitors */}
          {[SZ[1] - 760, SZ[1] + 60, SZ[1] + 560].map((dx, i) => (
            <Table3D key={i} x={dx} y={905} w={420} d={80} h={210} color={C.steelDark} top={C.steel}>
              <CRT x={0} y={-44} s={0.6} id={`st-c${i}`} body={C.paperShade}><ScreenArt kind="code" f={f + i * 30} w={200} h={150} seed={i + 7} /></CRT>
            </Table3D>
          ))}
          <Character design={SAM_STANFORD} act={sam} f={f} x={x} y={905} scale={1.2} walk={atLab ? w2.walk : w1.walk} />
          {atLab && door > 0 && Array.from({ length: 10 }, (_, i) => {
            const p = ((f * 0.01 + i * 0.1) % 1);
            return <circle key={i} cx={tween(p, 0, 1, SZ[1] - 330, SZ[1] + 700)} cy={640 + 60 * Math.sin(i * 3 + p * 6)} r={6} fill={C.windowGlow} opacity={door * Math.sin(p * Math.PI)} />;
          })}
          <Motes f={f} n={30} seed={8} color={C.windowGlow} area={[SZ[1] - 300, 200, 1200, 700]} opacity={0.6 * door} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

export const CH2: EShot[] = [
  { id: "clayton", first: 7, trans: () => ({ type: "bloom", dur: 50, x: 960, y: 420, color: C.windowGlow }), render: (f, T) => <Clayton f={f} T={T} /> },
  { id: "born", first: 9, trans: () => ({ type: "whip", dur: 26, dir: 1 }), render: (f, T) => <Born f={f} T={T} /> },
  { id: "parents", first: 11, trans: () => ({ type: "whip", dur: 26, dir: -1 }), render: (f, T) => <Parents f={f} T={T} /> },
  { id: "mac", first: 13, trans: () => ({ type: "whip", dur: 26, dir: 1 }), render: (f, T) => <Mac f={f} T={T} /> },
  { id: "prep", first: 16, trans: () => ({ type: "whip", dur: 26, dir: -1 }), render: (f, T) => <Prep f={f} T={T} /> },
  { id: "assembly", first: 19, trans: () => ({ type: "whip", dur: 26, dir: 1 }), render: (f, T) => <Assembly f={f} T={T} /> },
  { id: "stanford", first: 21, trans: () => ({ type: "whip", dur: 26, dir: -1 }), render: (f, T) => <Stanford f={f} T={T} /> },
];

export { Papers, Haze, LightPool, fbm, Chip };
