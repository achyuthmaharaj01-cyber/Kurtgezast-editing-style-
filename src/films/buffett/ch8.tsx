// Chapter 8: the real secret (time + boring), and the open question. Sentences 176-189.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Camera, Layer } from "../../components/camera/Camera";
import { Character } from "../../components/character/Character";
import { Act } from "../../components/character/types";
import { Motes, Glow, LightShaft } from "../../components/fx/fx";
import { BigText, Pop } from "../../components/info";
import { Certificate, ContactShadow, Stamp } from "../../components/props/biz";
import { Books, Lamp } from "../../components/props/props";
import { Chair, Desk, Factory, Frame, Hills, RoomWall, Shelf, Sky, Skyline, Street, Window, Lamppost } from "../../sets/kit";
import { C, FONT, SPR } from "../../style/tokens";
import { E, clamp, mixHex, tween } from "../../lib/anim";
import { BShot } from "./shot";
import { T, at, moves } from "./tl";
import { Check, Overlay, Thought } from "./sets";
import { WARREN_OLD } from "./cast";

const GY = 905;

/* ───────────────────────── S44 the real secret ───────────────────────── */
const WealthCurve: React.FC<{ p: number; w: number; h: number; mark: number }> = ({ p, w, h, mark }) => {
  const N = 90;
  const X = (t: number) => -w / 2 + 70 + t * (w - 120);
  const Y = (t: number) => h / 2 - 50 - Math.pow(t, 6) * (h - 120);
  const d: string[] = [];
  for (let i = 0; i <= N; i++) {
    const t = (i / N) * p;
    d.push(`${i ? "L" : "M"}${X(t).toFixed(1)},${Y(t).toFixed(1)}`);
  }
  const t50 = 50 / 96;
  const area: string[] = [];
  if (mark > 0 && p > t50) {
    area.push(`M${X(t50)},${h / 2 - 50}`);
    for (let i = 0; i <= 40; i++) {
      const t = t50 + (i / 40) * (p - t50);
      area.push(`L${X(t).toFixed(1)},${Y(t).toFixed(1)}`);
    }
    area.push(`L${X(p)},${h / 2 - 50} Z`);
  }
  return (
    <g>
      <rect x={-w / 2 + 10} y={-h / 2 + 14} width={w} height={h} rx={14} fill="#000" opacity={0.2} />
      <rect x={-w / 2 - 14} y={-h / 2 - 14} width={w + 28} height={h + 28} rx={16} fill={C.woodDark} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={8} fill={C.chalk} />
      <path d={`M${-w / 2 + 50},${-h / 2 + 40} L${-w / 2 + 50},${h / 2 - 40} L${w / 2 - 40},${h / 2 - 40}`} stroke={C.chalkLine} strokeWidth={4} fill="none" opacity={0.7} />
      <text x={-w / 2 + 70} y={-h / 2 + 52} fontFamily={FONT} fontWeight={900} fontSize={30} fill={C.chalkLine}>his wealth, by age</text>
      {area.length > 0 && <path d={area.join(" ")} fill={C.mustard} opacity={0.35 * mark} />}
      <path d={d.join(" ")} stroke={C.chartUp} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <g opacity={mark}>
        <path d={`M${X(t50)},${-h / 2 + 70} L${X(t50)},${h / 2 - 40}`} stroke={C.cream} strokeWidth={4} strokeDasharray="12 10" />
        <text x={X(t50)} y={h / 2 - 10} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} fill={C.chalkLine}>age 50</text>
        <text x={X(0.82)} y={-h / 2 + 140} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={64} fill={C.mustard}>99%</text>
      </g>
    </g>
  );
};

const CARDS: [number, string, string][] = [
  [178, "great businesses", "factory"],
  [179, "stay in what you understand", "circle"],
  [180, "greedy when others are scared", "storm"],
  [181, "guard your reputation", "shield"],
  [182, "boring money + time", "clock"],
];
const CardIcon: React.FC<{ kind: string; f: number }> = ({ kind, f }) => {
  switch (kind) {
    case "factory":
      return <g transform="scale(0.32)"><Factory x={0} y={130} w={360} h={200} f={f} /></g>;
    case "circle":
      return (
        <g>
          <circle r={56} fill="none" stroke={C.teal} strokeWidth={10} />
          <circle r={14} fill={C.mustard} />
          <circle cx={84} cy={-30} r={10} fill={C.chartDown} />
        </g>
      );
    case "storm":
      return (
        <g>
          <ellipse cx={0} cy={-20} rx={64} ry={30} fill={C.slate} />
          <path d="M-6,8 L-20,40 L0,36 L-10,66" stroke={C.mustard} strokeWidth={8} fill="none" strokeLinejoin="round" />
          <path d="M30,30 L60,30 L66,60 L24,60 Z" fill={C.chartUp} />
        </g>
      );
    case "shield":
      return (
        <g>
          <path d="M0,-60 L52,-40 L48,8 Q42,46 0,64 Q-42,46 -48,8 L-52,-40 Z" fill={C.teal} />
          <path d="M-20,0 L-4,18 L24,-18" stroke={C.cream} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      );
    default:
      return (
        <g>
          <circle r={56} fill={C.cream} stroke={C.woodDark} strokeWidth={8} />
          <path d={`M0,0 L0,-40 M0,0 L${30 * Math.cos(f / 20)},${30 * Math.sin(f / 20)}`} stroke={C.inkSoft} strokeWidth={7} strokeLinecap="round" />
        </g>
      );
  }
};

const secretK = (T: T) =>
  moves([
    at(0, 760, 560, 1.3),
    at(T.s(177) - 6, 1200, 400, 1.15, 50),
    at(T.find(177, "fiftieth") - 14, 1330, 380, 1.32, 50),
    at(T.s(178) - 6, 1180, 560, 0.92, 60),
    at(T.s(180) - 6, 1080, 550, 1.0, 50),
    at(T.s(181) - 6, 1300, 540, 1.02, 50),
    at(T.find(182, "time") - 12, 1640, 520, 1.16, 60),
    at(T.s(183) - 6, 1180, 540, 0.95, 40),
    at(T.s(184) - 4, 900, 520, 1.1, 34),
  ]);

const Secret: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = secretK(T);
  const curve = tween(f, T.s(177), T.find(177, "fiftieth") + 30, 0, 1, E.inOutSine);
  const mark = clamp((f - T.find(177, "fiftieth") + 10) / 20);
  const boardLift = E.inOutCubic(clamp((f - T.s(178) + 44) / 48));
  const warren: Act = {
    seed: 560,
    expr: [[0, "curious"], [T.s(177), "earnest"], [T.s(178), "proud"], [T.s(180), "scheming"], [T.s(181), "earnest"], [T.s(182), "happy"], [T.s(183), "tired"], [T.s(184), "happy"]],
    gest: [[0, "think"], [T.s(177), "presentL"], [T.s(178), "present"], [T.s(179), "point"], [T.s(180), "fist"], [T.s(181), "chest"], [T.s(182), "present"], [T.s(183), "shrug"], [T.s(184), "clasp"]],
    look: [[0, 0.4, -0.7], [T.s(177), 1, -0.4], [T.s(178), 1, 0], [T.s(184) - 4, 0, 0]],
    turn: [[0, 0.2], [T.s(177), 0.45], [T.s(184) - 4, 0]],
  };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="secret" float={0.8}>
        <Layer depth={0.85} name="wall">
          <RoomWall id="sc" x0={-900} x1={3200} wb={770} wall={C.wallCream} seams="stripes" stripe={C.wallCreamDark} wainscot={C.wainscot} />
          <Window id="sc-w" x={300} y={320} w={240} h={300} mode="dusk" f={f} curtain={C.royalRed} />
          <g opacity={1 - clamp((boardLift - 0.7) / 0.3)} transform={`translate(1250,${360 - 820 * boardLift})`}>
            <WealthCurve p={curve} w={860} h={480} mark={mark} />
          </g>
          {CARDS.map(([sk, label, icon], i) => {
            const x = 760 + i * 300;
            return (
              <Pop key={i} f={f} at={T.s(sk) - 4} x={x} y={370} rot={(i % 2 ? 1 : -1) * 4}>
                <rect x={-128} y={-160} width={256} height={320} rx={14} fill="#000" opacity={0.18} transform="translate(6,8)" />
                <rect x={-128} y={-160} width={256} height={320} rx={14} fill={C.paper} />
                <circle cx={0} cy={-150} r={10} fill={C.royalRed} />
                <g transform="translate(0,-40)"><CardIcon kind={icon} f={f} /></g>
                {label.split(" ").reduce<string[]>((rows, w) => {
                  const last = rows[rows.length - 1];
                  if (last && (last + " " + w).length <= 14) rows[rows.length - 1] = last + " " + w;
                  else rows.push(w);
                  return rows;
                }, []).map((ln, j) => (
                  <text key={j} y={70 + j * 34} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} fill={C.inkSoft}>{ln}</text>
                ))}
              </Pop>
            );
          })}
          <Pop f={f} at={T.find(183, "boring") - 4} x={1360} y={380} from={3} cfg={SPR.snap}>
            <Stamp text="boring" s={2.2} />
          </Pop>
        </Layer>
        <Layer depth={1} name="room">
          <Character design={WARREN_OLD} act={warren} f={f} x={480} y={GY + 30} scale={1.5} wallShadow={{ dx: -60, dy: -40 }} />
          <Pop f={f} at={T.s(176)} out={T.s(177) + 10} x={520} y={GY - 560}>
            <Thought x={0} y={0} r={90} tail={[0, 1]}>
              <text y={30} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={100} fill={C.ink}>?</text>
            </Thought>
          </Pop>
        </Layer>
        <Layer depth={1.05} name="air"><Motes f={f} n={20} seed={31} color={C.glowWarm} /></Layer>
      </Camera>
      <Overlay>
        <BigText f={f} at={T.find(176, "secret") - 6} out={T.s(177)} text="the real secret?" x={1250} y={200} size={90} />
        <BigText f={f} at={T.find(184, "whole") - 6} out={T.e(184) + 40} text="that was the whole point." x={1200} y={200} size={84} color={C.mustard} />
      </Overlay>
    </AbsoluteFill>
  );
};

/* ───────────────────────── S45 the empty chair + watch next ───────────────────────── */
const qK = (T: T) =>
  moves([
    at(0, 960, 480, 0.95),
    at(T.s(186) - 6, 960, 600, 1.45, 90),
    at(T.s(187) - 6, 960, 560, 1.2, 60),
    at(T.s(187) + 60, 990, 640, 1.42, 110),
  ], 54, 0.02, 8);

const Question: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = qK(T);
  const inside = tween(f, T.s(186) - 30, T.s(186) + 40, 0, 1, E.inOutSine);
  const card = E.inOutSine(clamp((f - T.s(188) + 30) / 44));
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="q" float={0.6}>
        <Layer depth={0.06} name="sky"><Sky id="q-s" mode="dusk" f={f} sun={[1500, 640]} /></Layer>
        <Layer depth={0.4} name="far"><Skyline y={820} seed={19} color={mixHex(C.slateBlue, C.duskTop, 0.45)} lit f={f} hmin={160} hmax={420} /></Layer>
        <Layer depth={1} name="hq">
          <Street y={GY + 60} />
          <g transform={`translate(960,${GY + 60})`} opacity={1 - inside}>
            <ContactShadow rx={560} />
            <rect x={-480} y={-600} width={960} height={600} fill={C.stone} />
            <rect x={-480} y={-600} width={300} height={600} fill="#FFFFFF" opacity={0.06} />
            {Array.from({ length: 8 }, (_, r) => Array.from({ length: 9 }, (_, c) => (
              <rect key={`${r}-${c}`} x={-430 + c * 100} y={-560 + r * 66} width={60} height={40} fill={C.windowWarm} opacity={(r * 9 + c) % 5 ? 0.75 : 0.2} />
            )))}
            <rect x={-300} y={-660} width={600} height={70} rx={8} fill={C.woodDark} />
            <text y={-612} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill={C.cream}>berkshire hathaway</text>
          </g>
          {/* inside: the empty chair, his glasses on the desk */}
          <g opacity={inside}>
            <rect x={-900} y={-500} width={3800} height={1500} fill={mixHex(C.wallGreen, C.vignette, 0.45)} />
            <rect x={-900} y={GY - 60} width={3800} height={1000} fill={mixHex(C.woodDark, C.vignette, 0.3)} />
            <LightShaft id="q-l" x1={960} y1={-200} w1={160} x2={960} y2={GY} w2={620} color={C.glowWarm} opacity={0.4} f={f} />
            <Chair x={960} y={GY + 20} s={2.2} color={C.royalRed} />
            <Desk x={960} y={GY + 120} w={760} h={200} color={C.woodDark} drawers={false} />
            <g transform={`translate(1000,${GY - 92})`}>
              <rect x={-58} y={-20} width={50} height={36} rx={8} fill="none" stroke={C.frameDark} strokeWidth={9} />
              <rect x={8} y={-20} width={50} height={36} rx={8} fill="none" stroke={C.frameDark} strokeWidth={9} />
              <path d="M-8,-6 L8,-6" stroke={C.frameDark} strokeWidth={7} />
            </g>
          </g>
        </Layer>
        <Layer depth={1.05} name="air"><Motes f={f} n={24} seed={32} color={C.glowWarm} /></Layer>
      </Camera>
      <Overlay>
        <BigText f={f} at={T.find(185, "question") - 6} out={T.s(186)} text="the question nobody can answer yet" x={960} y={190} size={66} />
        <BigText f={f} at={T.find(186, "gone") - 6} out={T.s(187)} text="built around one man." x={960} y={190} size={74} />
        <BigText f={f} at={T.s(187) + 4} out={T.s(188) - 4} text="berkshire without buffett?" x={960} y={190} size={84} color={C.mustard} />
        <g opacity={card}>
          <rect width={1920} height={1080} fill={C.vignette} opacity={0.55} />
        </g>
        <Pop f={f} at={T.s(188)} x={960} y={520}>
          <rect x={-470} y={-270} width={940} height={540} rx={30} fill="#000" opacity={0.3} transform="translate(10,14)" />
          <rect x={-470} y={-270} width={940} height={540} rx={30} fill={C.cream} />
          <rect x={-440} y={-240} width={880} height={400} rx={18} fill={mixHex(C.slateBlue, C.duskTop, 0.4)} />
          <g transform="translate(0,140) scale(0.5)">
            <rect x={-480} y={-600} width={960} height={600} fill={C.stone} />
            <rect x={-300} y={-660} width={600} height={70} rx={8} fill={C.woodDark} />
          </g>
          <text y={-60} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={110} fill={C.cream}>?</text>
          <text y={222} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={50} fill={C.inkSoft}>berkshire after buffett</text>
        </Pop>
        <g opacity={clamp((f - T.s(189)) / 12)} transform={`translate(960,${930 + 6 * Math.sin(f / 8)})`}>
          <rect x={-200} y={-50} width={400} height={100} rx={50} fill={C.cola} />
          <text y={18} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={52} fill={C.label}>watch next</text>
        </g>
      </Overlay>
    </AbsoluteFill>
  );
};

/* ───────────────────────── registry ───────────────────────── */
export const CH8: BShot[] = [
  { id: "secret", first: 176, trans: () => ({ type: "dissolveZoom", dur: 50, scaleA: 1.04, scaleB: 0.96 }), render: (f, T) => <Secret f={f} T={T} /> },
  { id: "question", first: 185, trans: () => ({ type: "whip", dur: 30, dir: 1 }), render: (f, T) => <Question f={f} T={T} /> },
];

void Glow;
void Certificate;
void Books;
void Lamp;
void Frame;
void Hills;
void Shelf;
void Lamppost;
void Check;
