// Chapter 13, legacy: the two verdicts (sentences 159-164). Court blue against warm red.
// Sensitive: balanced visuals for disputed claims (critics on the left in cold blue, supporters
// mirrored on the right in warm red); the ICC charge is an empty platform with a suitcase and a
// toy bear (no children drawn); the war's toll is an empty burnt skyline.
import React from "react";
import { E, clamp, rand, shade, tween } from "../../lib/anim";
import { Beats } from "./beat";
import { COLLEAGUE, JOURNALIST, OFFICER_GREY, VOTER } from "./cast";
import { FlagDefs, PoleFlag } from "./flags";
import { LL, countryPath, mapProjector } from "./globe";
import { CH, P } from "./palette";
import { PillCharacter, PillDesign } from "./rig";
import { deskTop, kremlinExt, stage } from "./sets";
import { GlassBox } from "./ch12";
import { InsertHand } from "./things";
import { Bloom, Embers, Floor, Shot, SnowFall, VGrad, Wall, Word, drift, path, shaken } from "./shot";

const L = CH.legacy;
const SUPPORT = { top: "#5A1E1A", bottom: "#C0603A", floor: "#3A1A16", cards: ["#7A2A22", "#6A221C"] };
const CRITIC = { top: "#16233A", bottom: L.court, floor: "#1A2638", cards: ["#24385A", "#1E304E"] };

// ------------------------------------------------------------------ kit
/** A blank protest placard on a stick (hand prop, origin = palm). */
const Placard: React.FC<{ color?: string; w?: number }> = ({ color = L.courtLight, w = 150 }) => (
  <g>
    <rect x={-5} y={-240} width={10} height={250} rx={4} fill="#8A6A4A" />
    <rect x={-w / 2 + 6} y={-372} width={w} height={130} rx={6} fill={P.contact} opacity={0.25} />
    <rect x={-w / 2} y={-380} width={w} height={130} rx={6} fill={color} />
  </g>
);

/** A shield (no emblem): red with a gold rim. */
const Shield: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <path d="M0,-300 Q160,-260 250,-280 Q260,60 0,300 Q-260,60 -250,-280 Q-160,-260 0,-300 Z" fill={L.gold} />
    <path d="M0,-262 Q140,-226 216,-242 Q222,44 0,256 Q-222,44 -216,-242 Q-140,-226 0,-262 Z" fill={L.red} />
    <path d="M0,-262 Q-140,-226 -216,-242 Q-222,44 0,256 Z" fill="#000" opacity={0.12} />
    <path d="M-150,-200 Q-60,-220 0,-212" stroke="#FFFFFF" strokeWidth={10} fill="none" opacity={0.35} strokeLinecap="round" />
  </g>
);

const Arrow: React.FC<{ color?: string }> = ({ color = "#5E86B8" }) => (
  <g>
    <rect x={-150} y={-5} width={150} height={10} rx={4} fill={color} />
    <path d="M0,-20 L42,0 L0,20 Z" fill={shade(color, -0.2)} />
    <path d="M-150,0 L-180,-20 L-130,-6 Z M-150,0 L-180,20 L-130,6 Z" fill={shade(color, 0.3)} />
  </g>
);

const Teddy: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <ellipse cx={0} cy={4} rx={70} ry={10} fill={P.contact} opacity={0.3} />
    <ellipse cx={-40} cy={-20} rx={26} ry={20} fill="#A8743A" />
    <ellipse cx={40} cy={-20} rx={26} ry={20} fill="#A8743A" />
    <ellipse cx={0} cy={-64} rx={52} ry={58} fill="#B8844A" />
    <ellipse cx={0} cy={-56} rx={30} ry={34} fill="#D9B080" />
    <ellipse cx={-52} cy={-80} rx={16} ry={26} fill="#A8743A" transform="rotate(-20,-52,-80)" />
    <ellipse cx={52} cy={-80} rx={16} ry={26} fill="#A8743A" transform="rotate(20,52,-80)" />
    <circle cx={0} cy={-150} r={46} fill="#B8844A" />
    {[-36, 36].map((x) => <circle key={x} cx={x} cy={-186} r={18} fill="#A8743A" />)}
    <ellipse cx={0} cy={-136} rx={20} ry={15} fill="#D9B080" />
    <circle cx={0} cy={-142} r={6} fill="#2A1E1A" />
    {[-16, 16].map((x) => <circle key={x} cx={x} cy={-158} r={5} fill="#2A1E1A" />)}
    <path d="M-40,-104 Q0,-90 40,-104 L36,-92 Q0,-78 -36,-92 Z" fill="#5E86B8" />
  </g>
);

const Suitcase: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <ellipse cx={0} cy={4} rx={150} ry={12} fill={P.contact} opacity={0.3} />
    <path d="M-50,-170 L-50,-210 Q-50,-226 -34,-226 L34,-226 Q50,-226 50,-210 L50,-170" stroke="#5A3A24" strokeWidth={14} fill="none" />
    <rect x={-140} y={-176} width={280} height={176} rx={18} fill="#C9A06A" />
    <rect x={-140} y={-176} width={280} height={30} rx={14} fill="#D9B880" />
    {[-90, 90].map((x) => <rect key={x} x={x - 14} y={-176} width={28} height={176} fill="#8A5A3A" />)}
    <rect x={-20} y={-130} width={40} height={24} rx={4} fill={L.gold} />
  </g>
);

/** A row of people on the stage (mirrored for the two halves). */
const group = (lf: number, xs: number[], ds: PillDesign[], o: { facing: 1 | -1; expr: "angry" | "neutral" | "happy" | "proud" | "tired"; gest: (i: number) => "hold" | "fold" | "cheer" | "rest" | "raise"; props?: (i: number) => React.ReactNode; seed: number; y?: number; s?: number }) =>
  xs.map((x, i) => (
    <PillCharacter key={i} d={ds[i % ds.length]} f={lf} x={x} y={(o.y ?? 930) + (i % 2) * 30} scale={(o.s ?? 1.0) + (i % 2) * 0.06} facing={o.facing}
      rightProp={o.props?.(i)}
      act={{ seed: o.seed + i, expr: [[0, "neutral"], [10 + i * 6, o.expr]], gest: [[0, "rest"], [8 + i * 7, o.gest(i)]], look: [[0, 0.3 * o.facing, 0.1]] }} />
  ));

const CRITICS: PillDesign[] = [JOURNALIST, { ...OFFICER_GREY, id: "dip1" }, VOTER(181), COLLEAGUE, VOTER(182)];
const SUPPORTERS: PillDesign[] = [VOTER(191), VOTER(192), VOTER(193), VOTER(194), VOTER(195)];

/** The ICC building's glass doors. */
const courtFront = (f: number, id: string) => ({
  bg: "#9AB0C4",
  far: (
    <g>
      <VGrad id={`${id}-s`} y={-700} h={1600} top="#7FA0C0" bottom="#E4ECF2" />
      {Array.from({ length: 5 }, (_, i) => <ellipse key={i} cx={-200 + ((i * 640 + f * 0.3) % 2800)} cy={120 + (i % 2) * 60} rx={260} ry={40} fill="#FFFFFF" opacity={0.5} />)}
    </g>
  ),
  back: (
    <g>
      {/* the glass box of the court building */}
      <rect x={-400} y={-200} width={2700} height={1100} fill="#5A7A96" />
      {Array.from({ length: 22 }, (_, i) => <rect key={i} x={-400 + i * 124} y={-200} width={6} height={1100} fill="#C9D6E2" />)}
      {Array.from({ length: 8 }, (_, j) => <rect key={j} x={-400} y={-200 + j * 140} width={2700} height={6} fill="#C9D6E2" />)}
      {Array.from({ length: 6 }, (_, i) => <path key={`r${i}`} d={`M${-300 + i * 480},-200 L${-120 + i * 480},-200 L${-480 + i * 480},900 L${-660 + i * 480},900 Z`} fill="#FFFFFF" opacity={0.12} />)}
      <rect x={-400} y={880} width={2700} height={40} fill="#C9D0D8" />
    </g>
  ),
  mid: (
    <g>
      <rect x={-1200} y={900} width={4600} height={600} fill="#B8BEC6" />
      {Array.from({ length: 10 }, (_, i) => <rect key={i} x={-1200} y={920 + i * i * 7} width={4600} height={3} fill="#9AA2AC" />)}
      {/* the doors */}
      <rect x={680} y={340} width={560} height={560} fill="#2E3A48" />
      {[0, 1].map((i) => (
        <g key={i}>
          <rect x={696 + i * 272} y={356} width={256} height={544} fill="#7A98B4" opacity={0.85} />
          <rect x={700 + i * 272} y={360} width={70} height={536} fill="#FFFFFF" opacity={0.2} />
          <rect x={i ? 980 : 928} y={560} width={12} height={140} rx={6} fill="#C9D0D8" />
        </g>
      ))}
      <rect x={640} y={300} width={640} height={50} fill="#3A4656" />
      <Word x={960} y={334} text="international criminal court" size={30} weight={700} color="#E4ECF2" />
      {/* flag poles with plain cloth */}
      {[180, 420, 1500, 1740].map((x, i) => (
        <g key={x}>
          <rect x={x - 6} y={120} width={12} height={790} fill="#C9D0D8" />
          <path d={`M${x + 6},${130} q60,${10 * Math.sin(f / 12 + i)} 120,0 t120,0 l0,140 q-60,${-10 * Math.sin(f / 12 + i + 1)} -120,0 t-120,0 Z`} fill={["#5E86B8", "#E4ECF2", "#7A98B4", "#3B5B7A"][i]} />
        </g>
      ))}
    </g>
  ),
});

// ------------------------------------------------------------------ beats
export const CH13: Beats = {
  // the tower's star, and a shadow slides over half of it
  s159: (lf, { dur }) => {
    const S = kremlinExt(lf, "ke159", { lit: 0 });
    const k = drift(dur, [1180, 40, 2.2], [1180, 10, 2.35]);
    const sh = tween(lf, 40, dur - 20, 0, 1, E.inOutCubic);
    return (
      <Shot f={lf} k={k} id="ke159" bg={S.bg} far={S.far} back={S.back} mid={S.mid}
        air={
          <g>
            <defs>
              <linearGradient id="ke159-sh" x1="0" x2="1">
                <stop offset="0" stopColor="#05060C" stopOpacity={0} />
                <stop offset="0.25" stopColor="#05060C" stopOpacity={0.7} />
                <stop offset="1" stopColor="#05060C" stopOpacity={0.75} />
              </linearGradient>
            </defs>
            <rect x={1920 - 1260 * sh} y={0} width={1500} height={1080} fill="url(#ke159-sh)" />
            <SnowFall f={lf} n={50} seed={59} o={0.7} />
          </g>
        } />
    );
  },

  // left half, cold blue: critics, rights workers and diplomats
  s160: (lf, { dur }) => {
    const S = stage(lf, "st160", { ...CRITIC, skyline: "none", spot: [520, 420], spotColor: L.courtLight });
    const k = path([[0, 900, 600, 1.06], [100, 885, 600, 1.08, E.inOutSine], [150, 860, 575, 1.2, E.inOutCubic], [dur, 855, 570, 1.22, E.inOutSine]]);
    return (
      <Shot f={lf} k={k} id="st160" bg={S.bg} far={S.far} back={<g>{S.back}<rect x={960} y={-900} width={3000} height={3000} fill="#0A0E18" opacity={0.55} /></g>} mid={S.mid}>
        {group(lf, [180, 380, 560, 740, 900], CRITICS, { facing: 1, expr: "angry", gest: (i) => (i % 2 ? "fold" : "raise"), props: (i) => (i % 2 ? undefined : <g transform="rotate(180)"><Placard color={[L.courtLight, "#E4ECF2", "#B8C8D8"][i % 3]} /></g>), seed: 1601 })}
      </Shot>
    );
  },

  // hands take a ballot box apart
  "s160.dismantling": (lf, { dur }) => {
    const S = deskTop(lf, "dt160", { wood: "#3A4656", leather: "#24385A", light: L.courtLight });
    const t = tween(lf, 10, 70, 0, 1, E.inOutCubic);
    const k = drift(dur, [960, 600, 1.1], [960, 580, 1.18]);
    return (
      <Shot f={lf} k={k} id="dt160" bg={S.bg} far={S.far} back={S.back}>
        <g transform={`translate(${960 - 260 * t},${880}) rotate(${-14 * t})`}>
          <clipPath id="dt160-l"><rect x={-400} y={-600} width={400} height={800} /></clipPath>
          <g clipPath="url(#dt160-l)"><GlassBox f={lf} fill={0.6} seed={8} /></g>
        </g>
        <g transform={`translate(${960 + 260 * t},${880}) rotate(${14 * t})`}>
          <clipPath id="dt160-r"><rect x={0} y={-600} width={400} height={800} /></clipPath>
          <g clipPath="url(#dt160-r)"><GlassBox f={lf} fill={0.6} seed={8} /></g>
        </g>
        {Array.from({ length: 8 }, (_, i) => <rect key={i} x={900 + (rand(i, 2) - 0.5) * 300 * t} y={760 + 160 * t * rand(i, 3)} width={48} height={30} fill="#F6F2E8" transform={`rotate(${(rand(i, 4) - 0.5) * 120 * t},${924},${775})`} />)}
        <InsertHand x={960 - 300 * t} y={620} rot={100} sleeve={P.charcoal} cuff={P.shirt} shape="fist" s={1.1} len={900} />
        <InsertHand x={960 + 300 * t} y={620} rot={-100} sleeve={P.charcoal} cuff={P.shirt} shape="fist" s={1.1} len={900} />
      </Shot>
    );
  },

  // a hand closes over a microphone
  "s160.silencing": (lf, { dur }) => {
    const t = tween(lf, 6, 40, 0, 1, E.outCubic);
    const k = drift(dur, [960, 560, 1.15], [960, 540, 1.22]);
    return (
      <Shot f={lf} k={k} id="mc160" bg="#16233A"
        far={<g><rect x={-1200} y={-800} width={4600} height={2600} fill="#1E2A40" /><Bloom id="mc160-s" x={960} y={360} r={700} color={L.courtLight} o={0.25 * (1 - 0.6 * t)} /></g>}>
        <g transform="translate(960,1200)">
          <rect x={-14} y={-700} width={28} height={700} fill="#2A2E36" />
          <rect x={-40} y={-720} width={80} height={60} rx={10} fill="#3A3E46" />
          <g transform="translate(0,-760)">
            <rect x={-60} y={-60} width={120} height={150} rx={20} fill="#2A2E36" />
            <ellipse cx={0} cy={-60} rx={80} ry={90} fill="#4A4E58" />
            {Array.from({ length: 6 }, (_, i) => <rect key={i} x={-70} y={-130 + i * 24} width={140} height={6} fill="#2A2E36" opacity={0.7} />)}
            <ellipse cx={-30} cy={-100} rx={20} ry={30} fill="#FFFFFF" opacity={0.18} />
          </g>
        </g>
        <InsertHand x={960 + 900 * (1 - t)} y={420} rot={90} sleeve={P.navy} cuff={P.shirt} shape="flat" s={1.5} len={1100} />
      </Shot>
    );
  },

  // a burnt city skyline, smoke and embers
  "s160.unleashing": (lf, { dur }) => {
    const k = drift(dur, [960, 560, 1.0], [1060, 540, 1.06]);
    return (
      <Shot f={lf} k={k} id="bc160" bg="#2A1E1E"
        far={
          <g>
            <VGrad id="bc160-s" y={-700} h={1600} top="#2A2030" bottom="#C0603A" />
            {[200, 900, 1600].map((x, i) => Array.from({ length: 7 }, (_, j) => {
              const t = ((lf * 0.5 + j * 45 + i * 30) % 315) / 315;
              return <circle key={`${i}${j}`} cx={x + t * 300 + 40 * Math.sin(j + i)} cy={640 - t * 600} r={60 + t * 200} fill="#2A2228" opacity={0.45 * (1 - t)} />;
            }))}
          </g>
        }
        back={
          <g>
            {Array.from({ length: 12 }, (_, i) => {
              const x = -600 + i * 300, h = 240 + 260 * rand(i, 4), w = 220;
              const bite = rand(i, 5);
              return (
                <g key={i}>
                  <path d={`M${x},900 L${x},${900 - h} L${x + w * 0.4},${900 - h + 40 * bite} L${x + w * 0.6},${900 - h + 120 * bite} L${x + w},${900 - h + 60} L${x + w},900 Z`} fill="#2E2626" />
                  {Array.from({ length: 12 }, (_, j) => <rect key={j} x={x + 24 + (j % 4) * 48} y={900 - h + 80 + Math.floor(j / 4) * 70} width={26} height={36} fill={rand(j, i + 9) < 0.15 ? "#F28C28" : "#1A1416"} opacity={0.9} />)}
                </g>
              );
            })}
          </g>
        }
        mid={<g><rect x={-1400} y={880} width={5200} height={700} fill="#3A2E2A" />{Array.from({ length: 30 }, (_, i) => <path key={i} d={`M${-1200 + i * 160},${900 + 30 * rand(i, 2)} l40,-24 l40,20 l30,-10`} fill="#4A3A34" />)}</g>}
        air={<Embers f={lf} n={60} x0={0} x1={1920} y0={300} y1={1000} color="#F28C28" />} />
    );
  },

  // the glass doors of the international court
  s161: (lf, { dur }) => {
    const S = courtFront(lf, "cf161");
    const k = drift(dur, [960, 560, 1.0], [960, 540, 1.1]);
    return <Shot f={lf} k={k} id="cf161" bg={S.bg} far={S.far} back={S.back} mid={S.mid} />;
  },

  // the warrant, dated march 2023, receives its seal
  "s161.issued": (lf, { dur }) => {
    const S = deskTop(lf, "dt161", { wood: "#3A4656", leather: "#24385A", light: L.courtLight });
    const down = tween(lf, 30, 46, 0, 1, E.inCubic) - tween(lf, 56, 84, 0, 3, E.inCubic);
    const sealed = lf > 46;
    const k = shaken(drift(dur, [960, 540, 1.05], [960, 540, 1.12]), lf, 46, 8, 16);
    return (
      <Shot f={lf} k={k} id="dt161" bg={S.bg} far={S.far} back={S.back}>
        <g transform="translate(960,540) rotate(3)">
          <rect x={-370} y={-460} width={740} height={920} fill={P.contact} opacity={0.25} transform="translate(14,18)" />
          <rect x={-370} y={-460} width={740} height={920} fill={L.paper} />
          <Word x={0} y={-330} text="arrest warrant" size={64} weight={800} color={L.ink} />
          <Word x={0} y={-260} text="march 2023" size={36} weight={600} color="#5A5650" />
          <rect x={-300} y={-220} width={600} height={4} fill={L.ink} opacity={0.5} />
          {Array.from({ length: 9 }, (_, i) => <rect key={i} x={-300} y={-170 + i * 46} width={600 - 160 * rand(i, 3)} height={12} rx={5} fill="#B8B2A8" />)}
          {sealed && (
            <g transform="translate(200,320)">
              <circle r={86} fill={L.red} />
              <circle r={66} fill="none" stroke={shade(L.red, 0.25)} strokeWidth={6} />
              {Array.from({ length: 12 }, (_, i) => <circle key={i} cx={Math.cos(i / 1.9) * 92} cy={Math.sin(i / 1.9) * 92} r={14} fill={L.red} />)}
            </g>
          )}
        </g>
        <g transform={`translate(${1170 + 900 * (1 - down)},860)`}>
          <g transform="rotate(3)"><rect x={-60} y={-60} width={120} height={40} rx={8} fill="#5A3A24" /><rect x={-16} y={-150} width={32} height={100} rx={10} fill="#5A3A24" /><ellipse cx={0} cy={-160} rx={40} ry={30} fill="#7A5434" /><rect x={-70} y={-24} width={140} height={24} rx={6} fill="#C9A227" /></g>
        </g>
        <InsertHand x={1190 + 900 * (1 - down)} y={710} rot={-90} sleeve={L.court} cuff={P.shirt} shape="fist" s={1.0} len={900} />
      </Shot>
    );
  },

  // an empty platform: a small suitcase and a toy bear on a bench
  "s161.alleged": (lf, { dur }) => {
    // a slow push toward the bear as the narration reaches "children"
    const k = path([[0, 960, 600, 1.05], [60, 965, 606, 1.07, E.inOutSine], [112, 1060, 690, 1.24, E.inOutCubic], [dur, 1066, 694, 1.26, E.inOutSine]]);
    return (
      <Shot f={lf} k={k} id="pf161" bg="#3A4A5E"
        far={
          <g>
            <VGrad id="pf161-s" y={-700} h={1600} top="#3A4A66" bottom="#C9B8A8" />
            <path d="M-1200,640 L3400,640 L3400,700 L-1200,700 Z" fill="#5A6478" />
          </g>
        }
        back={
          <g>
            {/* canopy, posts and the tracks */}
            <rect x={-1200} y={60} width={4600} height={60} fill="#4A5468" />
            {Array.from({ length: 9 }, (_, i) => <rect key={i} x={-700 + i * 520} y={120} width={22} height={700} fill="#4A5468" />)}
            {Array.from({ length: 9 }, (_, i) => <g key={`l${i}`} transform={`translate(${-690 + i * 520},170)`}><rect x={-30} y={0} width={60} height={20} rx={6} fill="#3A4458" /><Bloom id={`pf161-l${i}`} x={0} y={30} r={120} color="#F4E0B0" o={0.3} /></g>)}
            <rect x={-1200} y={720} width={4600} height={100} fill="#5A5048" />
            {[740, 790].map((y) => <rect key={y} x={-1200} y={y} width={4600} height={8} fill="#8A8A90" />)}
          </g>
        }
        mid={<g><rect x={-1400} y={820} width={5200} height={700} fill="#8A8A86" /><rect x={-1400} y={820} width={5200} height={26} fill="#E8C85A" /><Floor id="pf161-f" y={846} color="#8A8A86" kind="tile" /></g>}
        air={<SnowFall f={lf} n={40} seed={61} o={0.5} size={0.9} />}>
        {/* the bench */}
        <g transform="translate(960,1000)">
          <ellipse cx={0} cy={10} rx={420} ry={20} fill={P.contact} opacity={0.3} />
          {[-320, 320].map((x) => <rect key={x} x={x - 14} y={-150} width={28} height={150} fill="#3A3E46" />)}
          <rect x={-380} y={-170} width={760} height={30} rx={8} fill="#8A5E3E" />
          <rect x={-380} y={-300} width={760} height={26} rx={8} fill="#8A5E3E" />
          <rect x={-380} y={-250} width={760} height={26} rx={8} fill="#7A5236" />
          <g transform="translate(-140,-170)"><Suitcase s={0.9} /></g>
          <g transform="translate(150,-170)"><Teddy s={0.8} /></g>
        </g>
      </Shot>
    );
  },

  // right half, warm red: supporters with flags (the mirror of the critics)
  s162: (lf, { dur }) => {
    const S = stage(lf, "st162", { ...SUPPORT, skyline: "kremlin", spot: [1400, 420], spotColor: "#FFD7A0" });
    const k = drift(dur, [1020, 600, 1.06], [1060, 600, 1.12]);
    return (
      <Shot f={lf} k={k} id="st162" bg={S.bg} far={S.far} back={<g><FlagDefs />{S.back}<rect x={-2000} y={-900} width={2960} height={3000} fill="#1A0A08" opacity={0.55} /></g>} mid={S.mid}>
        {group(lf, [1020, 1180, 1360, 1540, 1740], SUPPORTERS, { facing: -1, expr: "happy", gest: (i) => (i % 2 ? "cheer" : "raise"), props: (i) => (i % 2 ? undefined : <g transform="rotate(180)"><PoleFlag id="ru" x={0} y={0} pole={280} w={150} h={100} f={lf + i * 12} wave={0.7} /></g>), seed: 1621 })}
      </Shot>
    );
  },

  // a hand fits the cracked 1990s map back together
  s163: (lf, { dur }) => {
    const S = deskTop(lf, "dt163", { wood: "#5A3A24", leather: "#3A2A1E" });
    const center: LL = [95, 62];
    const scale = 900;
    const d = countryPath("643", center, scale, 960, 560);
    const pieces = [
      { clip: "M-400,-400 L760,-400 L700,1500 L-400,1500 Z", dx: -120, dy: 40, r: -6, t0: 10 },
      { clip: "M760,-400 L1250,-400 L1180,1500 L700,1500 Z", dx: 30, dy: -90, r: 4, t0: 40 },
      { clip: "M1250,-400 L2400,-400 L2400,1500 L1180,1500 Z", dx: 150, dy: 60, r: 7, t0: 70 },
    ];
    const k = drift(dur, [960, 560, 1.0], [960, 560, 1.06]);
    const cur = pieces.map((p) => 1 - tween(lf, p.t0, p.t0 + 40, 0, 1, E.inOutCubic));
    const active = pieces.findIndex((p, i) => cur[i] > 0.02 && lf >= p.t0) ;
    const hand = active >= 0 ? pieces[active] : pieces[2];
    const hc = active >= 0 ? cur[active] : 0;
    return (
      <Shot f={lf} k={k} id="dt163" bg={S.bg} far={S.far} back={S.back}>
        {pieces.map((p, i) => (
          <g key={i} transform={`translate(${p.dx * cur[i]},${p.dy * cur[i]}) rotate(${p.r * cur[i]},960,560)`}>
            <clipPath id={`dt163-c${i}`}><path d={p.clip} /></clipPath>
            <g clipPath={`url(#dt163-c${i})`}>
              <path d={d} fill={P.contact} opacity={0.3} transform="translate(10,14)" />
              <path d={d} fill="#E8D8B8" />
              <path d={d} fill="none" stroke="#B89A6A" strokeWidth={4} />
            </g>
          </g>
        ))}
        <InsertHand x={(i => [600, 980, 1500][i])(pieces.indexOf(hand)) + hand.dx * hc} y={720 + hand.dy * hc} rot={20} sleeve={P.navy} cuff={P.shirt} shape="flat" s={1.0} len={900} />
      </Shot>
    );
  },

  // callback: the empty 1990s shelves refill; flags in the window
  "s163.restored": (lf, { dur }) => {
    const k = drift(dur, [860, 560, 1.1], [1060, 560, 1.12]);
    const goods = ["#C0504D", "#E0A458", "#5BA05B", "#2F6FB0", "#F2D16B", "#E8E2D6"];
    return (
      <Shot f={lf} k={k} id="sh163" bg="#3A3E46"
        far={<g><rect x={-1200} y={-800} width={4600} height={2400} fill="#E8DCC0" /><Bloom id="sh163-l" x={960} y={-100} r={1200} color="#FFF4DC" o={0.5} /></g>}
        back={
          <g>
            <FlagDefs />
            {/* the shop window with little flags */}
            <rect x={1640} y={120} width={520} height={560} fill="#BFD6E8" />
            <rect x={1640} y={120} width={520} height={560} fill="none" stroke="#8A6A4A" strokeWidth={20} />
            {[1740, 1900, 2060].map((x, i) => <PoleFlag key={x} id="ru" x={x} y={640} pole={160} w={90} h={60} f={lf + i * 10} wave={0.5} />)}
            {[0, 1, 2, 3].map((r) => (
              <g key={r}>
                <rect x={-1000} y={120 + r * 190} width={2600} height={22} fill="#8A6A4A" />
                <rect x={-1000} y={142 + r * 190} width={2600} height={10} fill="#6A4E36" />
                {Array.from({ length: 26 }, (_, i) => {
                  const t = clamp((lf - 6 - ((i * 7 + r * 11) % 40) * 2) / 10);
                  const c = goods[(i + r * 2) % goods.length];
                  const h = 70 + 30 * rand(i, r + 2);
                  return t > 0 ? (
                    <g key={i} transform={`translate(${-960 + i * 100},${120 + r * 190}) scale(1,${t})`}>
                      <rect x={0} y={-h} width={70} height={h} rx={8} fill={c} />
                      <rect x={0} y={-h * 0.7} width={70} height={h * 0.3} fill="#F4F0E6" opacity={0.85} />
                    </g>
                  ) : null;
                })}
              </g>
            ))}
            <rect x={-1200} y={900} width={4600} height={600} fill="#9A8A74" />
          </g>
        }
        near={<g><rect x={-1200} y={800} width={4600} height={600} fill="#7A5A3E" /><rect x={-1200} y={800} width={4600} height={16} fill="#9A7A56" />{Array.from({ length: 12 }, (_, i) => <rect key={i} x={-1000 + i * 360} y={840} width={300} height={200} rx={10} fill="#6A4C34" />)}</g>}>
        <PillCharacter d={{ ...VOTER(197), id: "shopkeep" }} f={lf} x={1180} y={930} scale={1.15}
          act={{ seed: 1631, expr: [[0, "neutral"], [50, "happy"]], gest: [[0, "rest"], [60, "present"]], look: [[0, -0.3, 0.2], [70, 0, 0.3]] }} />
      </Shot>
    );
  },

  // a shield takes the blue arrows; they bounce off
  "s163.defended": (lf, { dur }) => {
    const S = stage(lf, "st163", { ...SUPPORT, skyline: "none", spot: [960, 480] });
    const hits = [20, 48, 74, 102, 126];
    let kick = 0;
    hits.forEach((h) => { if (lf > h && lf < h + 14) kick = Math.max(kick, 1 - (lf - h) / 14); });
    const k = drift(dur, [960, 560, 1.1], [960, 560, 1.16]);
    return (
      <Shot f={lf} k={k} id="st163" bg={S.bg} far={S.far} back={S.back} mid={S.mid}>
        <g transform={`translate(${880 - 16 * kick},560) rotate(${-4 - 3 * kick})`}><Shield s={1.1} /></g>
        {hits.map((h, i) => {
          const y = 360 + i * 90 - (i % 2) * 40;
          if (lf < h - 40) return null;
          if (lf < h) { const t = (lf - (h - 40)) / 40; return <g key={i} transform={`translate(${2200 - (2200 - 1160) * t},${y}) scale(-1,1)`}><Arrow /></g>; }
          const t = lf - h;
          return <g key={i} transform={`translate(${1160 + t * 9},${y + 0.6 * t * t * 0.3}) rotate(${-160 + t * 6}) scale(-1,1)`} opacity={clamp(1 - t / 50)}><Arrow /></g>;
        })}
      </Shot>
    );
  },

  // an official's hand pushes the warrant back across the table
  s164: (lf, { dur, T }) => {
    const S = deskTop(lf, "dt164", { wood: "#4A2E22", leather: "#2E3A4A" });
    const tr = Math.max(30, T.find(164, "reject") - 10);
    const inT = tween(lf, 0, 40, 0, 1, E.outCubic);
    const push = tween(lf, tr, tr + 170, 0, 1, E.inOutCubic);
    const y = 1500 - 900 * inT - 560 * push;
    const k = drift(dur, [960, 600, 1.0], [960, 520, 1.08]);
    return (
      <Shot f={lf} k={k} id="dt164" bg={S.bg} far={S.far} back={S.back}>
        <g transform={`translate(960,${y}) rotate(${-4 + 6 * push})`}>
          <rect x={-330} y={-420} width={660} height={840} fill={P.contact} opacity={0.25} transform="translate(14,18)" />
          <rect x={-330} y={-420} width={660} height={840} fill={L.paper} />
          <Word x={0} y={-300} text="arrest warrant" size={58} weight={800} color={L.ink} />
          <Word x={0} y={-236} text="march 2023" size={32} weight={600} color="#5A5650" />
          {Array.from({ length: 8 }, (_, i) => <rect key={i} x={-270} y={-170 + i * 46} width={540 - 140 * rand(i, 5)} height={12} rx={5} fill="#B8B2A8" />)}
          <g transform="translate(180,300)"><circle r={76} fill={L.red} /><circle r={58} fill="none" stroke={shade(L.red, 0.25)} strokeWidth={6} /></g>
        </g>
        <g opacity={clamp((lf - tr + 30) / 20)}>
          <InsertHand x={960} y={y + 560} rot={0} sleeve={P.navy} cuff={P.shirt} shape="flat" s={1.3} len={1000} />
        </g>
      </Shot>
    );
  },
};
