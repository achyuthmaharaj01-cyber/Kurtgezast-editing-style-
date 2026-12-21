// Chapter 1, the hook (sentences 0-7): Earth, the lit Kremlin window, eleven time zones, the
// portrait corridor, the communal flat, the frosted window, the Dresden desk, two doors, the
// nameplate, the 2% grid and the turn to camera.
import React from "react";
import { E, clamp, rand, shade, spr, tween } from "../../lib/anim";
import { SPR } from "../../style/tokens";
import { Beats } from "./beat";
import { Callout } from "./callout";
import { FATHER, MOTHER, P1, P4, P5, P6, P8, STALIN, VOTER } from "./cast";
import { Globe, LL, gview, mapProjector } from "./globe";
import { CH, P } from "./palette";
import { PillCharacter, pillHead, stroll } from "./rig";
import { Planes, PortraitRow, corridor, deskTop, kremlinExt, mapTable, stage, Stanchions } from "./sets";
import { Bloom, Box, Floor, MiniClock, Motes2, NamePlate, Plate, RotaryPhone, RubberStamp, Shot, SnowFall, Sheet, StampMark, TallWindow, VGrad, Wall, YearCard, drift, path, zAt } from "./shot";
import { Bust, Citizen, CITIZEN_COLORS, HAIRS, InsertHand } from "./things";

const H = CH.hook;
const O = CH.origin;
const D = CH.dresden;

// ------------------------------------------------------------------ kommunalka (cutaway)
const ROOM_W = 620;
const ROOM_H = 400;
export const kommunalka = (f: number, id: string, opt: { warm?: number } = {}): Planes & { rooms: { x: number; y: number }[] } => {
  const { warm = 1 } = opt;
  const x0 = 30;
  const y0 = 110;
  const rooms = [0, 1, 2, 3, 4, 5].map((i) => ({ x: x0 + (i % 3) * ROOM_W, y: y0 + Math.floor(i / 3) * ROOM_H }));
  const papers = ["#D9B98C", "#C9A27A", "#B8C2B0", "#E2C79A", "#C3B08E", "#D1A985"];
  return {
    bg: "#2C211B",
    rooms,
    far: (
      <g>
        <VGrad id={`${id}-sky`} y={-600} h={1900} top="#6F7F95" bottom="#C9D3DE" />
        {Array.from({ length: 8 }, (_, i) => (
          <g key={i}>
            <rect x={-500 + i * 420} y={260 + (i % 3) * 40} width={300} height={900} fill={shade("#8A93A0", -0.05 * (i % 3))} />
            <rect x={-420 + i * 420} y={200 + (i % 3) * 40} width={30} height={90} fill="#6F7783" />
          </g>
        ))}
      </g>
    ),
    back: (
      <g>
        {/* building section: walls of each room */}
        {rooms.map((r, i) => (
          <g key={i}>
            <rect x={r.x} y={r.y} width={ROOM_W} height={ROOM_H} fill={papers[i]} />
            {Array.from({ length: 10 }, (_, k) => <rect key={k} x={r.x + 20 + k * 62} y={r.y} width={14} height={ROOM_H} fill={shade(papers[i], 0.08)} opacity={0.6} />)}
            {/* courtyard window */}
            {i !== 4 && (
              <g>
                <rect x={r.x + ROOM_W - 220} y={r.y + 70} width={150} height={190} fill="#C9D3DE" />
                <rect x={r.x + ROOM_W - 220} y={r.y + 70} width={150} height={190} fill="#6F7F95" opacity={0.25} />
                {Array.from({ length: 6 }, (_, k) => <circle key={k} cx={r.x + ROOM_W - 210 + rand(k + i * 9, 1) * 130} cy={r.y + 70 + ((rand(k, 2) * 190 + f * 0.6) % 190)} r={3} fill="#FFFFFF" />)}
                <rect x={r.x + ROOM_W - 222} y={r.y + 160} width={154} height={8} fill="#E9E2D3" />
                <rect x={r.x + ROOM_W - 149} y={r.y + 70} width={8} height={190} fill="#E9E2D3" />
                <rect x={r.x + ROOM_W - 230} y={r.y + 66} width={170} height={198} fill="none" stroke="#E9E2D3" strokeWidth={10} />
              </g>
            )}
            <rect x={r.x} y={r.y + ROOM_H - 16} width={ROOM_W} height={16} fill="#7A5A40" />
          </g>
        ))}
      </g>
    ),
    mid: (
      <g>
        {/* floor slabs and party walls */}
        {[0, 1, 2].map((j) => <rect key={j} x={x0 - 30} y={y0 + j * ROOM_H - 14} width={ROOM_W * 3 + 60} height={28} fill="#5A4636" />)}
        {[0, 1, 2, 3].map((i) => <rect key={i} x={x0 + i * ROOM_W - 14} y={y0 - 14} width={28} height={ROOM_H * 2 + 28} fill="#5A4636" />)}
        {/* the single bulbs, warm pools */}
        {rooms.map((r, i) => {
          const sw = 8 * Math.sin(f / 50 + i);
          return (
            <g key={i}>
              <Bloom id={`${id}-pool${i}`} x={r.x + ROOM_W / 2} y={r.y + 120} r={330} color="#FFC870" o={0.32 * warm} />
              <line x1={r.x + ROOM_W / 2} y1={r.y + 14} x2={r.x + ROOM_W / 2 + sw} y2={r.y + 80} stroke="#3A2C25" strokeWidth={3} />
              <circle cx={r.x + ROOM_W / 2 + sw} cy={r.y + 90} r={13} fill="#FFE2A0" />
            </g>
          );
        })}
        {/* kitchen (room 3): three stoves, kettle */}
        {[0, 1, 2].map((k) => (
          <g key={k} transform={`translate(${rooms[3].x + 60 + k * 120},${rooms[3].y + ROOM_H - 16})`}>
            <rect x={0} y={-120} width={100} height={120} rx={6} fill="#E8E2D6" />
            <rect x={6} y={-112} width={88} height={10} fill="#3A3A40" />
            <rect x={14} y={-80} width={72} height={60} rx={6} fill="#CFC8BB" />
            <rect x={44} y={-330} width={12} height={210} fill="#6E6A64" />
          </g>
        ))}
        <g transform={`translate(${rooms[3].x + 110},${rooms[3].y + ROOM_H - 136})`}>
          <path d="M-26,0 Q-30,-40 0,-44 Q30,-40 26,0 Z" fill="#B0413E" />
          {Array.from({ length: 5 }, (_, k) => {
            const t = ((f + k * 14) % 70) / 70;
            return <circle key={k} cx={30 + t * 30 + 6 * Math.sin(t * 7)} cy={-40 - t * 90} r={8 + t * 16} fill="#FFFFFF" opacity={0.5 * (1 - t)} />;
          })}
        </g>
        {/* corridor (room 4): the bathroom door, coat hooks */}
        <g transform={`translate(${rooms[4].x + 440},${rooms[4].y + ROOM_H - 16})`}>
          <rect x={0} y={-300} width={140} height={300} fill="#7A5236" />
          <rect x={14} y={-286} width={112} height={130} fill="#8C6244" />
          <circle cx={118} cy={-150} r={7} fill={P.brass} />
        </g>
        {[0, 1, 2, 3].map((k) => (
          <g key={k} transform={`translate(${rooms[4].x + 60 + k * 70},${rooms[4].y + 110})`}>
            <rect x={-3} y={0} width={6} height={20} fill="#3A2C25" />
            <path d={`M-22,18 Q0,8 22,18 L28,${110 + (k % 2) * 20} L-28,${110 + (k % 2) * 20} Z`} fill={["#5A6470", "#6E4E3A", "#4A5A4A", "#7A2E34"][k]} />
          </g>
        ))}
        {/* laundry line (room 1) */}
        <path d={`M${rooms[1].x + 30},${rooms[1].y + 120} Q${rooms[1].x + ROOM_W / 2},${rooms[1].y + 160} ${rooms[1].x + ROOM_W - 30},${rooms[1].y + 120}`} stroke="#E8E2D6" strokeWidth={3} fill="none" />
        {Array.from({ length: 5 }, (_, k) => {
          const x = rooms[1].x + 90 + k * 100;
          const sw = 4 * Math.sin(f / 30 + k);
          return <rect key={k} x={x - 30} y={rooms[1].y + 138 + Math.abs(k - 2) * -6} width={60} height={70 + (k % 2) * 30} rx={6} fill={["#F2E3C6", "#A33B33", "#6F7F95", "#E0A458", "#C9D3DE"][k]} transform={`rotate(${sw},${x},${rooms[1].y + 138})`} />;
        })}
        {/* room 0: bunk, room 2: radio, room 5: bed and table */}
        <g transform={`translate(${rooms[0].x + 70},${rooms[0].y + ROOM_H - 16})`}>
          <rect x={0} y={-90} width={240} height={20} fill="#8A5E3E" />
          <rect x={0} y={-200} width={240} height={20} fill="#8A5E3E" />
          <rect x={10} y={-110} width={220} height={22} rx={8} fill="#C9D3DE" />
          <rect x={10} y={-220} width={220} height={22} rx={8} fill="#E0A458" />
          <rect x={0} y={-260} width={14} height={260} fill="#6E4E3A" />
          <rect x={226} y={-260} width={14} height={260} fill="#6E4E3A" />
        </g>
        <g transform={`translate(${rooms[2].x + 80},${rooms[2].y + ROOM_H - 16})`}>
          <rect x={0} y={-110} width={160} height={110} fill="#6E4E3A" />
          <rect x={20} y={-190} width={120} height={80} rx={12} fill="#8C5A3C" />
          <circle cx={60} cy={-150} r={22} fill="#3B2F2A" />
          <rect x={92} y={-170} width={34} height={8} fill="#E0A458" />
          {[0, 1, 2].map((k) => <path key={k} d={`M${150 + k * 16},${-180} q10,${-20} 0,${-40}`} stroke="#3A2C25" strokeWidth={3} fill="none" opacity={0.4 + 0.4 * Math.sin(f / 6 + k)} />)}
        </g>
        <g transform={`translate(${rooms[5].x + 70},${rooms[5].y + ROOM_H - 16})`}>
          <rect x={0} y={-70} width={260} height={50} rx={8} fill="#A33B33" />
          <rect x={0} y={-30} width={12} height={30} fill="#6E4E3A" />
          <rect x={248} y={-30} width={12} height={30} fill="#6E4E3A" />
          <rect x={0} y={-110} width={60} height={44} rx={10} fill="#F2E3C6" />
        </g>
      </g>
    ),
    fg: (
      <g>
        {/* the cut-away edge of the building, dark, framing */}
        <rect x={-900} y={-600} width={930} height={2000} fill="#3B2A20" />
        <rect x={x0 + ROOM_W * 3} y={-600} width={900} height={2000} fill="#3B2A20" />
        <rect x={-900} y={y0 + ROOM_H * 2 + 14} width={3800} height={600} fill="#3B2A20" />
        <rect x={-900} y={-600} width={3800} height={y0 - 14 + 600} fill="#3B2A20" />
        <path d={`M-200,60 Q500,150 1100,40 T2400,70`} stroke="#D9C9AA" strokeWidth={4} fill="none" />
        {Array.from({ length: 7 }, (_, k) => {
          const x = -100 + k * 340;
          return <rect key={k} x={x - 40} y={70 + 20 * Math.sin(k)} width={80} height={110 + (k % 3) * 20} rx={8} fill={["#F2E3C6", "#A33B33", "#6F7F95", "#E0A458", "#C9D3DE", "#9C6B3E", "#F2E3C6"][k]} transform={`rotate(${5 * Math.sin(f / 40 + k)},${x},${70})`} />;
        })}
      </g>
    ),
  };
};

// ------------------------------------------------------------------ Dresden office
export const dresdenOffice = (f: number, id: string, opt: { phoneRing?: number; light?: number } = {}): Planes => {
  const { light = 1 } = opt;
  const wall = "#7C8794";
  return {
    bg: "#1E2330",
    far: (
      <g>
        <VGrad id={`${id}-sky`} y={-300} h={1300} top="#8E99A8" bottom="#C3CAD3" />
        <rect x={-200} y={420} width={2600} height={800} fill="#5F6875" />
        {Array.from({ length: 9 }, (_, i) => <rect key={i} x={-100 + i * 280} y={360 + (i % 2) * 30} width={160} height={70} fill="#6B7480" />)}
        <path d="M600,420 L760,300 L920,420 Z M1200,420 L1360,320 L1520,420 Z" fill="#4E5663" />
      </g>
    ),
    back: (
      <g>
        <Wall id={`${id}-w`} floor={900} color={wall} kind="paper" />
        {/* barred window (opening) */}
        <TallWindow id={`${id}-win`} x={1240} y={150} w={420} h={430} frame="#5E6773" view={<rect width={420} height={430} fill="#B3BCC7" opacity={0} />} cols={2} rows={2} glass={0.08} />
        {Array.from({ length: 6 }, (_, i) => <rect key={i} x={1270 + i * 66} y={150} width={9} height={430} fill="#30353F" />)}
        {/* portrait hook, empty: a pale rectangle where a frame hung */}
        <rect x={520} y={190} width={260} height={320} fill={shade(wall, 0.08)} />
        <circle cx={650} cy={170} r={7} fill="#3A3E46" />
        {/* wall clock */}
        <g transform="translate(260,250)">
          <circle r={70} fill="#E7E3DA" />
          <circle r={70} fill="none" stroke="#3A3E46" strokeWidth={10} />
          <rect x={-3} y={-50} width={6} height={50} fill="#1E2330" transform={`rotate(${f * 0.5})`} />
          <rect x={-3} y={-36} width={6} height={36} fill="#1E2330" transform="rotate(110)" />
        </g>
        {/* safe */}
        <g transform="translate(1800,900)">
          <rect x={-130} y={-330} width={260} height={330} rx={10} fill="#4A5060" />
          <rect x={-110} y={-310} width={220} height={290} rx={6} fill="#555C6D" />
          <circle cx={30} cy={-170} r={36} fill="#3A3E46" />
          <circle cx={30} cy={-170} r={26} fill="#8A919C" />
          <rect x={60} y={-180} width={40} height={20} rx={6} fill="#C9A227" />
        </g>
        <Bloom id={`${id}-lamp`} x={1450} y={360} r={700} color="#DDE4EC" o={0.25 * light} />
      </g>
    ),
    mid: (
      <g>
        <Floor id={`${id}-f`} y={900} color="#5E5A55" kind="boards" />
        {/* filing cabinet */}
        <g transform="translate(160,900)">
          <rect x={-90} y={-420} width={180} height={420} rx={6} fill="#6B7480" />
          {[0, 1, 2, 3].map((k) => (
            <g key={k}>
              <rect x={-78} y={-406 + k * 102} width={156} height={90} rx={4} fill="#788290" />
              <rect x={-26} y={-372 + k * 102} width={52} height={10} rx={4} fill="#C9CED6" />
              <rect x={-34} y={-394 + k * 102} width={68} height={18} fill="#EDEBE2" />
            </g>
          ))}
        </g>
      </g>
    ),
  };
};

/** The front-facing office desk (act plane). Origin = top-centre of the desk front. */
export const OfficeDesk: React.FC<{ w?: number; h?: number; color?: string; top?: string }> = ({ w = 900, h = 260, color = "#5A4A3E", top = "#6E5A4A" }) => (
  <g>
    <rect x={-w / 2 - 20} y={-26} width={w + 40} height={34} rx={6} fill={top} />
    <rect x={-w / 2 - 20} y={-26} width={w + 40} height={8} rx={4} fill={shade(top, 0.15)} />
    <rect x={-w / 2} y={8} width={w} height={h} fill={color} />
    <rect x={-w / 2 + 30} y={40} width={w * 0.3} height={h - 70} rx={6} fill={shade(color, 0.08)} />
    <rect x={w / 2 - 30 - w * 0.3} y={40} width={w * 0.3} height={h - 70} rx={6} fill={shade(color, 0.08)} />
    <rect x={-w / 2 + 30 + w * 0.15 - 30} y={100} width={60} height={12} rx={6} fill={P.brass} />
    <rect x={w / 2 - 30 - w * 0.15 - 30} y={100} width={60} height={12} rx={6} fill={P.brass} />
  </g>
);

// ------------------------------------------------------------------ the 2% poll stage
const GRID = { cols: 10, rows: 10, x0: 520, y0: 330, dx: 92, dy: 52 };
const GOLD = [34, 67];
const pollPos = (n: number) => {
  const j = Math.floor(n / GRID.cols);
  const i = n % GRID.cols;
  const s = 0.62 + j * 0.05;
  return { x: GRID.x0 + i * GRID.dx * (0.9 + j * 0.02) - j * 9, y: GRID.y0 + j * GRID.dy + j * j * 2.2, s };
};
const PollStage: React.FC<{ f: number; lit: number; card: number; shrug: number }> = ({ f, lit, card, shrug }) => (
  <g>
    {/* bleacher steps */}
    {Array.from({ length: GRID.rows }, (_, j) => {
      const p = pollPos(j * GRID.cols);
      return <rect key={j} x={p.x - 70} y={p.y - 4} width={GRID.cols * GRID.dx * (0.9 + j * 0.02) + 40} height={16} rx={6} fill={shade(H.indigo2, 0.05 + j * 0.02)} />;
    })}
    {Array.from({ length: GRID.cols * GRID.rows }, (_, n) => {
      const p = pollPos(n);
      const gold = GOLD.includes(n);
      const on = gold ? clamp((f - lit - GOLD.indexOf(n) * 8) / 12) : 0;
      return (
        <g key={n} transform={`translate(${p.x},${p.y})`}>
          {on > 0 && <Bloom id={`pg-${n}`} x={0} y={-60 * p.s} r={90 * p.s} color={H.gold} o={0.6 * on} />}
          <Citizen s={p.s} f={f} seed={n * 3 + 1} color={gold && on > 0.5 ? H.gold : CITIZEN_COLORS[(n * 7) % CITIZEN_COLORS.length]} skin={[P.skinFair[1], P.skinPale[1], P.skinRuddy[1]][n % 3]} hair={HAIRS[(n * 5) % HAIRS.length]} o={gold ? 1 : 1 - 0.35 * clamp((f - lit) / 30)} shrug={gold ? shrug : 0} look={gold ? 0 : rand(n, 4) - 0.5} />
        </g>
      );
    })}
    {/* the 2% card on a stand */}
    <g transform={`translate(1560,${880}) scale(${spr(f, card, SPR.bouncy)})`}>
      <rect x={-8} y={-260} width={16} height={260} fill={shade(H.gold, -0.4)} />
      <rect x={-150} y={-470} width={300} height={220} rx={16} fill={H.cream} />
      <rect x={-150} y={-470} width={300} height={36} rx={16} fill={H.gold} />
      <text x={0} y={-305} textAnchor="middle" fontFamily="'PoppinsK', 'Poppins', sans-serif" fontWeight={800} fontSize={120} fill={H.indigo}>
        2%
      </text>
    </g>
  </g>
);

// ------------------------------------------------------------------ beats
const RUSSIA_CLOCKS: [LL, number][] = [
  [[20.5, 54.7], 2], [[37.6, 55.8], 3], [[50.1, 53.2], 4], [[60.6, 56.8], 5], [[73.4, 55.0], 6], [[92.9, 56.0], 7],
  [[104.3, 52.3], 8], [[129.7, 62.0], 9], [[131.9, 43.1], 10], [[150.8, 59.6], 11], [[158.6, 53.0], 12],
];
const MAP_C: LL = [95, 62];
const MAP_S = 1150;

export const CH01: Beats = {
  // 0:00 night Earth, Russia's gold edge
  s0: (lf, { dur }) => {
    const v = gview(lf, [[0, 62, 74, 360], [dur + 30, 80, 60, 470]], E.inOutSine);
    return <Globe f={lf} {...v} night edge={clamp(lf / 60)} id="g-s0" />;
  },

  // the Kremlin at night: one lit window
  "s0.stood": (lf, { dur }) => {
    const S = kremlinExt(lf, "ke0", { crows: 1 });
    const k = drift(dur, [960, 560, 1.0], [S.window.x, S.window.y + 10, 1.75], E.inOutSine);
    return (
      <Shot f={lf} k={k} id="ke0" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg} air={<SnowFall f={lf} n={110} seed={2} o={0.8} />}>
        <g />
      </Shot>
    );
  },

  // eleven time zones
  s1: (lf, { dur }) => {
    const pr = mapProjector(MAP_C, MAP_S);
    const a = pr(RUSSIA_CLOCKS[0][0]);
    const b = pr(RUSSIA_CLOCKS[10][0]);
    const k = path([[0, a[0] + 380, 560, 1.05], [dur, b[0] - 300, 520, 1.12, E.inOutSine]]);
    const S = mapTable(lf, "mt1", {
      center: MAP_C,
      scale: MAP_S,
      paper: [-900, -300, 3800, 1700],
      extra: (p) => (
        <g>
          {RUSSIA_CLOCKS.map(([ll, off], i) => {
            const q = p(ll);
            const on = clamp((lf - 8 - i * 12) / 10);
            return (
              <g key={i} transform={`translate(${q[0]},${q[1]}) scale(${0.9 + 0.25 * spr(lf, 8 + i * 12, SPR.bouncy)})`}>
                {on > 0 && <Bloom id={`clk${i}`} x={0} y={0} r={80} color="#FFE2A0" o={0.6 * on} />}
                <MiniClock r={34} hour={(off + 9) % 12} on={on} />
              </g>
            );
          })}
        </g>
      ),
    });
    return <Shot f={lf} k={k} id="mt1" bg={S.bg} far={S.far} back={S.back} mid={S.mid} air={<Motes2 f={lf} n={20} o={0.35} />} />;
  },

  // the portrait corridor to Stalin, then an empty frame
  "s1.and": (lf, { dur, T }) => {
    const xs = [400, 840, 1280, 1720, 2160, 2600, 3040];
    const iSt = 5;
    const w = 220, h = 280, y = 170;
    const hd = pillHead(STALIN, w / 2, h * 1.85, h / 230);
    const k = path([[0, 1000, 500, 1.2], [Math.round(dur * 0.62), xs[iSt] - 20, 450, 1.35, E.inOutSine], [dur, xs[iSt] + 260, 450, 1.42, E.inOutSine]]);
    const tJ = T.find(1, "Joseph");
    const S = corridor(lf, "cr1", {
      arches: [],
      cols: [700, 2400, 3700],
      children: <Stanchions x0={-200} x1={3600} y={1180} n={9} />,
    });
    return (
      <Shot f={lf} k={k} id="cr1" bg={S.bg} far={S.far} back={S.back} mid={S.mid} near={S.near} fg={S.fg} air={<Motes2 f={lf} n={26} o={0.3} />}>
        <PortraitRow
          f={lf}
          xs={xs}
          y={y}
          w={w}
          h={h}
          empty={[6]}
          special={{ [iSt]: <Bust d={STALIN} f={0} w={w} h={h} seed={4} tint={["#C9A26A", 0.18]} /> }}
        />
        <Callout f={lf} at={tJ} text="joseph stalin" x={xs[iSt] - w / 2 + hd.wx} y={y + hd.wy} r={hd.r} side={-1} dy={-20} z={zAt(k, tJ)} />
      </Shot>
    );
  },

  // the crowded communal flat
  s2: (lf, { dur }) => {
    const S = kommunalka(lf, "km2");
    const R = S.rooms;
    const k = drift(dur, [760, 520, 1.14], [1200, 540, 1.2]);
    const boy = stroll(lf, 20, dur - 10, R[4].x + 60, R[4].x + 400, 90);
    const fy = (r: number) => R[r].y + ROOM_H - 16;
    const sc = 0.62;
    return (
      <Shot f={lf} k={k} id="km2" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg}>
        {/* kitchen: two cooks */}
        <PillCharacter d={MOTHER} f={lf} x={R[3].x + 450} y={fy(3)} scale={sc} facing={-1} act={{ seed: 21, expr: [[0, "tired"]], gest: [[0, "wash"]], look: [[0, -0.6, 0.3]] }} />
        <PillCharacter d={VOTER(2)} f={lf} x={R[3].x + 300} y={fy(3)} scale={sc} act={{ seed: 22, expr: [[0, "neutral"], [80, "happy"]], gest: [[0, "hold"], [100, "explain"]], look: [[0, 0.6, 0]] }} />
        {/* corridor queue at the bathroom door */}
        <PillCharacter d={VOTER(5)} f={lf} x={R[4].x + 400} y={fy(4)} scale={sc} facing={1} act={{ seed: 31, expr: [[0, "tired"]], gest: [[0, "fold"]], look: [[0, 0.8, 0]] }} />
        <PillCharacter d={VOTER(7)} f={lf} x={R[4].x + 300} y={fy(4)} scale={sc} facing={1} act={{ seed: 32, expr: [[0, "nervous"]], gest: [[0, "clasp"]], look: [[0, 0.8, 0]] }} />
        <PillCharacter d={P1} f={lf} x={boy.x} y={fy(4) + 2} scale={sc * 1.05} facing={boy.facing} walk={boy.walk} act={{ seed: 33, expr: [[0, "curious"]], gest: [[0, "rest"]], look: [[0, 0.5, -0.2]] }} />
        {/* laundry room, radio room, father's room, bunk room */}
        <PillCharacter d={VOTER(1)} f={lf} x={R[1].x + 200} y={fy(1)} scale={sc} act={{ seed: 34, expr: [[0, "neutral"]], gest: [[0, "raise"], [60, "rest"], [120, "raise"]], look: [[0, 0.2, -0.6]] }} />
        <PillCharacter d={VOTER(3)} f={lf} x={R[2].x + 330} y={fy(2)} scale={sc} facing={-1} act={{ seed: 35, expr: [[0, "happy"]], gest: [[0, "think"]], look: [[0, -0.7, 0]] }} />
        <PillCharacter d={FATHER} f={lf} x={R[5].x + 420} y={fy(5)} scale={sc} facing={-1} act={{ seed: 36, expr: [[0, "tired"]], gest: [[0, "rest"]], look: [[0, 0.7, -0.1]] }} />
        <PillCharacter d={VOTER(9)} f={lf} x={R[0].x + 420} y={fy(0)} scale={sc} act={{ seed: 37, expr: [[0, "neutral"]], gest: [[0, "hold"]], look: [[0, -0.4, 0.3]] }} />
      </Shot>
    );
  },

  // the boy at the frosted window
  "s2.postwar": (lf, { dur }) => {
    const k = drift(dur, [960, 520, 1.0], [960, 500, 1.09]);
    const breath = (t: number) => clamp(Math.sin(((lf - t) / 80) * Math.PI)) * (lf > t ? 1 : 0);
    return (
      <Shot
        f={lf}
        k={k}
        id="wn2"
        bg="#2C211B"
        far={
          <g>
            <rect x={-800} y={-600} width={3600} height={2400} fill="#6E4E3A" />
            {Array.from({ length: 30 }, (_, i) => <rect key={i} x={-800 + i * 120} y={-600} width={40} height={2400} fill="#7C5A44" opacity={0.6} />)}
            <Bloom id="wn2-lamp" x={1500} y={300} r={700} color="#FFC870" o={0.45} />
          </g>
        }
        fg={
          <g>
            {/* window frame and frost ferns on the glass */}
            <path fillRule="evenodd" fill="#D9D0BE" d="M-900,-700 L2900,-700 L2900,1900 L-900,1900 Z M180,-60 L1740,-60 L1740,1160 L180,1160 Z" />
            <rect x={520} y={-60} width={40} height={1220} fill="#D9D0BE" />
            <rect x={180} y={300} width={1560} height={34} fill="#D9D0BE" />
            {[[180, -60], [1740, -60], [180, 1160], [1740, 1160]].map(([x, y], i) => (
              <g key={i}>
                <Bloom id={`frost${i}`} x={x} y={y} r={420} color="#FFFFFF" o={0.75} />
                {Array.from({ length: 9 }, (_, j) => {
                  const a = (Math.atan2(540 - y, 960 - x) + (j - 4) * 0.16);
                  const L = 120 + 90 * rand(j + i * 9, 2);
                  return <path key={j} d={`M${x + Math.cos(a) * 60},${y + Math.sin(a) * 60} l${Math.cos(a) * L},${Math.sin(a) * L} m${-Math.cos(a) * L * 0.4},${-Math.sin(a) * L * 0.4} l${Math.cos(a + 0.6) * 34},${Math.sin(a + 0.6) * 34}`} stroke="#FFFFFF" strokeWidth={2.5} fill="none" opacity={0.55} strokeLinecap="round" />;
                })}
              </g>
            ))}
            {/* breath fog in front of the mouth */}
            <ellipse cx={1060} cy={930} rx={260 * (0.6 + 0.4 * breath(10))} ry={120 * (0.6 + 0.4 * breath(10))} fill="#FFFFFF" opacity={0.28 * breath(10)} />
          </g>
        }
        air={<SnowFall f={lf} n={70} seed={7} size={1.4} o={0.9} />}
      >
        <PillCharacter d={P1} f={lf} x={1060} y={1440} scale={3.3} shadow={false} act={{ seed: 41, expr: [[0, "curious"]], look: [[0, 0.1, -0.5], [60, -0.25, -0.6]], gest: [[0, "rest"]] }} />
      </Shot>
    );
  },

  // the Dresden desk: stamping beside the black phone
  s3: (lf, { dur }) => {
    const S = dresdenOffice(lf, "do3");
    const k = drift(dur, [960, 560, 1.0], [960, 520, 1.18]);
    const per = 44;
    const gest: [number, "stampUp" | "stampDn"][] = [];
    for (let t = 0; t < dur + 40; t += per) gest.push([t, "stampUp"], [t + per * 0.55, "stampDn"]);
    const marks = Math.max(0, Math.floor((lf - per * 0.55 + 6) / per) + 1);
    return (
      <Shot f={lf} k={k} id="do3" bg={S.bg} far={S.far} back={S.back} mid={S.mid} dof={0.6}
        fg={<g><path d="M-200,1300 L-200,820 Q-200,760 -140,760 L300,760 Q360,760 360,820 L360,1300 Z" fill="#2A2420" /><rect x={-160} y={790} width={480} height={40} rx={18} fill="#3A322C" /></g>}>
        <PillCharacter d={P4} f={lf} x={900} y={1010} scale={1.6} act={{ seed: 51, expr: [[0, "neutral"]], gest, look: [[0, 0.1, 0.5]] }} rightProp={<g transform="rotate(180) translate(0,-30)"><RubberStamp s={0.55} /></g>} />
        <g transform="translate(960,860)">
          <OfficeDesk />
        </g>
        <g transform="translate(640,800)">
          {[0, 1, 2, 3].map((i) => <Sheet key={i} w={200} h={50} lines={0} rot={-4 + i * 3} seed={i} />)}
        </g>
        <g transform="translate(860,800)">
          <rect x={0} y={0} width={240} height={44} fill={P.paper} />
          {Array.from({ length: Math.min(marks, 4) }, (_, i) => (
            <g key={i} transform={`translate(${60 + i * 42},22) scale(0.2,0.12)`}>
              <StampMark text="" w={300} o={0.8} />
            </g>
          ))}
        </g>
        <g transform="translate(1290,836)">
          <RotaryPhone s={0.75} />
        </g>
      </Shot>
    );
  },

  // two doors: 1991, 1996
  s4: (lf, { dur }) => {
    const doors = [700, 2000];
    const k = path([[0, 900, 520, 1.05], [Math.round(dur * 0.42), 900, 520, 1.08], [Math.round(dur * 0.72), 2200, 520, 1.08, E.inOutCubic], [dur, 2260, 520, 1.1]]);
    const t2 = Math.round(dur * 0.55);
    const S = corridor(lf, "cr4", {
      arches: [],
      cols: [1450, 3100],
      children: (
        <g>
          {doors.map((x, i) => {
            const t = i === 0 ? 0 : t2;
            const open = clamp(1 - Math.abs(lf - t - 30) / 40);
            return (
              <g key={i} transform={`translate(${x},930)`}>
                <rect x={-150} y={-520} width={300} height={520} fill="#3A1C18" />
                <rect x={-140} y={-510} width={280} height={510} fill="#1E1210" />
                <g transform={`translate(-140,0) scale(${1 - open * 0.75},1)`}>
                  <rect x={0} y={-510} width={280} height={510} fill="#6E3A2A" />
                  <rect x={24} y={-480} width={232} height={200} rx={6} fill="#7E4632" />
                  <rect x={24} y={-250} width={232} height={220} rx={6} fill="#7E4632" />
                  <circle cx={248} cy={-260} r={10} fill={P.brass} />
                </g>
                <rect x={-170} y={-560} width={340} height={40} fill="#D9B45A" />
                <g transform="translate(0,-610)">
                  <Plate text={i === 0 ? "1991" : "1996"} w={240} h={84} size={58} />
                </g>
              </g>
            );
          })}
        </g>
      ),
    });
    const w1 = stroll(lf, 24, t2 - 10, doors[0], doors[0] + 520, 110);
    const w2 = stroll(lf, t2 + 24, dur + 60, doors[1], doors[1] + 520, 110);
    const box = <g transform="translate(36,-46)"><Box w={150} h={100} /></g>;
    const act = (s: number) => ({ seed: s, expr: [[0, "sad"]] as [number, "sad"][], gest: [[0, "carry"]] as [number, "carry"][], look: [[0, 0.4, 0.5]] as [number, number, number][] });
    return (
      <Shot f={lf} k={k} id="cr4" bg={S.bg} far={S.far} back={S.back} mid={S.mid} near={S.near} fg={S.fg}>
        {lf > 18 && (
          <g>
            <PillCharacter d={P5} f={lf} x={w1.x} y={1010} scale={1.25} facing={1} walk={w1.walk} act={act(61)} />
            <g transform={`translate(${w1.x},${1010 + 0})`}>
              <g transform="scale(1.25)">{box}</g>
            </g>
          </g>
        )}
        {lf > t2 + 18 && (
          <g>
            <PillCharacter d={P5} f={lf} x={w2.x} y={1010} scale={1.25} facing={1} walk={w2.walk} act={act(62)} />
            <g transform={`translate(${w2.x},1010) scale(1.25)`}>{box}</g>
          </g>
        )}
      </Shot>
    );
  },

  // the prime minister's nameplate, 1999
  s5: (lf, { dur }) => {
    const S = deskTop(lf, "dt5");
    const k = path([[0, 960, 560, 1.12], [dur, 1000, 540, 1.2, E.inOutSine]]);
    const slide = tween(lf, 6, 46, 1, 0, E.outCubic);
    const npX = 1080 + slide * 900;
    return (
      <Shot f={lf} k={k} id="dt5" bg={S.bg} far={S.far} back={S.back} dof={0}
        fg={<g opacity={0.95}><rect x={1550} y={980} width={420} height={26} rx={13} fill="#1E1D22" transform="rotate(-18,1550,980)" /><rect x={1530} y={984} width={70} height={18} rx={9} fill={P.brass} transform="rotate(-18,1550,980)" /></g>}>
        <g transform="translate(260,240) rotate(-6)">
          <YearCard year="1999" w={260} h={290} color={CH.setback.red} />
        </g>
        <g transform={`translate(${npX},700)`}>
          <NamePlate text="prime minister" w={520} />
        </g>
        <InsertHand x={npX + 300} y={700 + 40 - 30} rot={-70} sleeve={P.charcoal} cuff={P.paleBlueShirt} shape="flat" s={0.9} />
        <g transform="translate(560,640) rotate(4)">
          <Sheet w={300} h={380} seed={5} />
        </g>
      </Shot>
    );
  },

  // the 2% poll grid
  "s5.just": (lf, { dur, T }) => {
    const S = stage(lf, "st5", { top: H.indigo, bottom: H.indigo2, floor: "#1A2048", cards: ["#26346B", "#1F2A5C"], spot: [960, 380] });
    const k = drift(dur, [960, 520, 1.55], [960, 560, 1.0], E.inOutSine);
    const t2 = T.find(5, "2");
    const tp = T.find(5, "percent");
    return (
      <Shot f={lf} k={k} id="st5" bg={S.bg} far={S.far} back={S.back} mid={S.mid}>
        <PollStage f={lf} lit={t2} card={tp + 6} shrug={0} />
      </Shot>
    );
  },

  // SNAP: just 2 percent
  s6: (lf, { dur }) => {
    const S = stage(lf, "st6", { top: H.indigo, bottom: H.indigo2, floor: "#1A2048", cards: ["#26346B", "#1F2A5C"], spot: [960, 380] });
    const a = pollPos(GOLD[0]);
    const b = pollPos(GOLD[1]);
    const cx = (a.x + 1560) / 2 + 40;
    const cy = (a.y + b.y) / 2 - 70;
    const k = path([[0, cx, cy, 1.4], [9, cx, cy, 1.95, E.outCubic], [dur, cx + 20, cy, 2.02, E.inOutSine]]);
    const sh = clamp(spr(lf, 30, SPR.bouncy)) * (lf < dur - 30 ? 1 : 1 - clamp((lf - dur + 30) / 20));
    return (
      <Shot f={lf} k={k} id="st6" bg={S.bg} far={S.far} back={S.back} mid={S.mid}>
        <PollStage f={lf + 400} lit={-200} card={-200} shrug={sh} />
      </Shot>
    );
  },

  // the entire history of Vladimir Putin: the turn
  s7: (lf, { dur, T }) => {
    const S = corridor(lf, "cr7", { arches: [960], cols: [-200, 2200] });
    const k = drift(dur, [960, 560, 1.0], [960, 520, 1.32]);
    const turnAt = 36;
    const back = lf < turnAt;
    const squash = 1 - 0.14 * clamp(1 - Math.abs(lf - turnAt) / 8);
    const tV = T.find(7, "Vladimir");
    const x = 960, y = 1040, sc = 1.7;
    const hd = pillHead(P8, x, y, sc);
    return (
      <Shot f={lf} k={k} id="cr7" bg={S.bg} far={S.far} back={S.back} mid={S.mid} near={S.near} fg={S.fg} air={<Motes2 f={lf} n={30} o={0.35} />}>
        <g transform={`translate(${x},0) scale(${squash},1) translate(${-x},0)`}>
          <PillCharacter d={P8} f={lf} x={x} y={y} scale={sc} back={back} armsBack={!back} act={{ seed: 71, expr: [[0, "neutral"], [turnAt + 20, "scheming"]], gest: [[0, "behind"]], turn: [[turnAt, -0.6], [turnAt + 30, 0]], look: [[0, 0, 0], [turnAt + 20, 0, 0.05]] }} />
        </g>
        <Callout f={lf} at={tV} text="vladimir putin" x={hd.wx} y={hd.wy} r={hd.r} side={1} z={zAt(k, tV)} />
      </Shot>
    );
  },
};
