// Chapter 5: the shopping cart. Subscribe, Berkshire as a cart, insurance float, Munger,
// See's Candies, The Washington Post, Coca-Cola. Sentences 91-123.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Camera, Layer } from "../../components/camera/Camera";
import { Character } from "../../components/character/Character";
import { Act } from "../../components/character/types";
import { Motes, Glow, LightShaft } from "../../components/fx/fx";
import { BigText, Counter, Drop, Pop, LineChart, fmtMoney } from "../../components/info";
import { Book, CandyBox, Certificate, Cigar, Coin, ColaBottle, ContactShadow, MoneyBag, Newspaper, ShoppingCart, Stamp, SubscribeButton, Cash } from "../../components/props/biz";
import { Books } from "../../components/props/props";
import { ColumnBuilding, Counter as ShopCounter, Factory, Frame, Hills, PendantLamp, RoomWall, Shelf, Sky, Skyline, Street, Tree, Window, Lamppost } from "../../sets/kit";
import { C, FONT, SPR } from "../../style/tokens";
import { E, clamp, lerp, noise1, tween } from "../../lib/anim";
import { BShot } from "./shot";
import { T, at, moves } from "./tl";
import { Check, CrossOut, Overlay, Tag, Thought } from "./sets";
import { EXTRAS, MUNGER, WARREN_KID, WARREN_MID, WARREN_OLD, WARREN_PAPERBOY } from "./cast";

const GY = 905;

/* ───────────────────────── S24 quick pause: subscribe ───────────────────────── */
const Subscribe: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = moves([at(0, 960, 540, 1.05), at(T.s(93) - 6, 960, 520, 0.95, 70)]);
  const press = T.find(92, "subscribe");
  const pressed = clamp((f - press) / 6) * (1 - clamp((f - press - 14) / 10));
  const done = f > press + 10 ? 1 : 0;
  const warren: Act = {
    seed: 320,
    expr: [[0, "happy"], [press - 10, "joy"], [T.s(93), "earnest"]],
    gest: [[0, "wave"], [press - 20, "point"], [press + 30, "present"], [T.s(93), "presentL"]],
    look: [[0, 0, 0], [press - 20, 1, 0.2], [press + 30, 0, 0]],
    turn: [[0, 0.1], [press - 20, 0.4], [press + 30, 0]],
    hop: [press + 4],
  };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="sub" float={0.8}>
        <Layer depth={0.85} name="wall">
          <RoomWall id="sb" x0={-900} x1={2900} wb={770} wall={C.wallOchre} seams="stripes" wainscot={C.wainscot} />
          <Shelf x={1550} y={330} w={560}><Books x={-250} y={0} n={11} seed={31} /></Shelf>
          <Shelf x={1550} y={530} w={560}><Books x={-250} y={0} n={10} seed={32} /></Shelf>
        </Layer>
        <Layer depth={1} name="room">
          <Character design={WARREN_OLD} act={warren} f={f} x={620} y={GY + 20} scale={1.5} wallShadow={{ dx: -60, dy: -40 }} />
          <Pop f={f} at={T.s(92) - 10} x={1100} y={520}>
            <SubscribeButton s={1.6} pressed={done || pressed} bell={done ? Math.sin((f - press) / 3) * Math.exp(-(f - press) / 40) : 0} />
          </Pop>
          {[0, 1, 2, 3, 4].map((i) => (
            <Pop key={i} f={f} at={T.find(93, "story") - 6 + i * 7} x={1350 + i * 90} y={GY - 20}>
              <Book w={80} h={140} color={[C.teal, C.brick, C.mustard, C.sage, C.slateBlue][i]} title="" />
            </Pop>
          ))}
        </Layer>
        <Layer depth={1.05} name="air"><Motes f={f} n={18} seed={23} color={C.glowWarm} /></Layer>
      </Camera>
      <Overlay>
        <BigText f={f} at={T.s(91)} out={T.s(92) + 10} text="quick pause" x={960} y={200} size={84} />
        <BigText f={f} at={T.find(92, "litigace") - 6} out={T.s(93) + 30} text="litigace" x={1100} y={300} size={110} color={C.mustard} />
        <BigText f={f} at={T.find(93, "nobody") - 6} out={T.e(93) + 30} text="stories nobody else tells" x={960} y={200} size={74} />
      </Overlay>
    </AbsoluteFill>
  );
};

/* ───────────────────────── S25 Berkshire as a shopping cart ───────────────────────── */
const cartK = (T: T) =>
  moves([
    at(0, 960, 540, 1.05),
    at(T.s(96) - 6, 1300, 580, 1.25, 50),
    at(T.s(97) - 6, 1900, 560, 1.2, 80),
  ]);

const Cart: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = cartK(T);
  const go = T.s(96);
  const cx = tween(f, go, T.e(97) + 30, 1150, 2000, E.inOutSine);
  const warren: Act = {
    seed: 330,
    expr: [[0, "curious"], [T.s(96), "happy"], [T.find(97, "secret"), "scheming"], [T.find(97, "money"), "joy"]],
    gest: [[0, "think"], [T.s(96) - 10, "hold"], [T.find(97, "money"), "cheer"]],
    look: [[0, 0, -0.2], [T.s(96), 1, 0.3], [T.find(97, "money") - 10, 0, 0]],
    turn: [[0, 0], [T.s(96), 0.5], [T.find(97, "money") - 10, 0.1]],
  };
  const bagDrop = T.find(97, "bag") - 10;
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="cart" float={0.8}>
        <Layer depth={0.85} name="wall">
          <RoomWall id="ct2" x0={-900} x1={3600} wb={770} wall={C.wallCream} seams="plain" wainscot={null} tiles floor={C.stone} floorDark={C.slate} />
          {[0, 1, 2].map((r) => (
            <Shelf key={r} x={1400} y={250 + r * 180} w={2600}>
              {Array.from({ length: 18 }, (_, i) => (
                <g key={i} transform={`translate(${-1250 + i * 145},0)`}>
                  <rect x={-50} y={-110} width={100} height={110} rx={8} fill={[C.brick, C.teal, C.mustard, C.sage, C.slateBlue, C.cream][(i + r * 2) % 6]} />
                  <rect x={-50} y={-80} width={100} height={30} fill={C.cream} opacity={0.5} />
                  <text y={-58} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={16} fill={C.inkSoft}>co. {i + r * 18 + 1}</text>
                </g>
              ))}
            </Shelf>
          ))}
          <g transform="translate(400,120)">
            <rect x={-200} y={-46} width={400} height={92} rx={12} fill={C.royalRed} />
            <text y={16} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill={C.cream}>companies</text>
          </g>
          <PendantLamp id="ct-l" x={700} y={-80} f={f} />
          <PendantLamp id="ct-l2" x={2100} y={-80} f={f} />
        </Layer>
        <Layer depth={1} name="aisle">
          <Character design={WARREN_MID} act={warren} f={f} x={cx - 200} y={GY + 40} scale={1.5} />
          <g transform={`translate(${cx},${GY + 40})`}>
            <ShoppingCart s={1.25} roll={(cx / 40) * 57}>
              <g transform="translate(0,-230)">
                <Drop f={f} at={bagDrop} x={0} y={0} h={500}><MoneyBag s={1.0} f={f} label="$" /></Drop>
              </g>
            </ShoppingCart>
            <g transform="translate(10,-150)">
              <rect x={-110} y={-24} width={220} height={48} rx={8} fill={C.cream} />
              <text y={10} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={24} fill={C.inkSoft}>berkshire hathaway</text>
            </g>
          </g>
          <Pop f={f} at={T.find(95, "textile") - 6} out={T.s(96) + 10} x={960} y={GY - 520}>
            <g transform="scale(0.7)"><Factory x={0} y={130} w={360} h={200} f={f} color={C.stone} /></g>
            <text y={80} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={36} fill={C.label} filter="url(#info-shadow)">dying textile co.</text>
          </Pop>
        </Layer>
      </Camera>
      <Overlay>
        <BigText f={f} at={T.s(94)} out={T.s(95)} text="okay." x={960} y={200} size={90} />
        <BigText f={f} at={T.find(96, "shopping") - 6} out={T.s(97)} text="a shopping cart" x={960} y={200} size={90} color={C.mustard} />
        <BigText f={f} at={T.find(97, "secret") - 6} out={T.e(97) + 30} text="the secret behind the money bag" x={960} y={200} size={70} />
      </Overlay>
    </AbsoluteFill>
  );
};

/* ───────────────────────── S26 National Indemnity: the float machine ───────────────────────── */
const floatK = (T: T) =>
  moves([
    at(0, 960, 460, 1.1),
    at(T.s(100) - 6, 900, 540, 0.95, 60),
    at(T.s(102) - 6, 1300, 470, 1.15, 50),
    at(T.s(104) - 6, 960, 520, 0.95, 60),
    at(T.s(106) - 4, 1500, 470, 1.4, 30),
  ]);

const Float: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = floatK(T);
  const tank = tween(f, T.find(100, "collect"), T.e(104), 0.08, 0.9, E.inOutSine);
  const gauge = tween(f, T.find(106, "unlimited") - 10, T.find(106, "unlimited") + 40, -70, 75, E.outBack);
  const inv = T.find(102, "invest");
  const warren: Act = {
    seed: 340,
    expr: [[0, "earnest"], [T.s(99), "scheming"], [inv, "happy"], [T.s(103), "joy"], [T.s(105), "neutral"], [T.s(106), "proud"]],
    gest: [[0, "rest"], [T.s(99), "point"], [inv - 10, "hold"], [T.s(103), "cheer"], [T.s(104), "hips"], [T.s(106), "fist"]],
    look: [[0, -0.6, -0.5], [inv, 0.6, -0.8], [T.s(105), 0, 0]],
    turn: [[0, -0.2], [inv, 0.3], [T.s(105), 0]],
  };
  const payers = [EXTRAS.investorA, EXTRAS.barber, EXTRAS.studentB];
  const inflow = (i: number) => {
    const st = T.find(100, "collect") + i * 22;
    if (f < st) return null;
    const p = ((f - st) % 70) / 70;
    return <g key={i} transform={`translate(${lerp(420, 720, p)},${lerp(GY - 300, GY - 470, p)})`} opacity={Math.sin(p * Math.PI)}><Coin r={18} spin={f / 4 + i} /></g>;
  };
  const outflow = (i: number) => {
    const st = T.find(100, "later") + i * 60;
    if (f < st) return null;
    const p = ((f - st) % 120) / 120;
    return <g key={i} transform={`translate(${lerp(1140, 1340, p)},${GY - 120 + p * p * 80})`} opacity={Math.sin(p * Math.PI)}><Coin r={16} spin={f / 4} /></g>;
  };
  const investFlow = (i: number) => {
    const st = inv + i * 14;
    if (f < st) return null;
    const p = ((f - st) % 60) / 60;
    return <g key={i} transform={`translate(${lerp(1060, 1520, p)},${lerp(GY - 610, GY - 760, Math.sin(p * Math.PI / 2))})`} opacity={Math.sin(p * Math.PI)}><Coin r={18} spin={f / 4} /></g>;
  };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="float" float={0.8}>
        <Layer depth={0.85} name="wall">
          <RoomWall id="fl" x0={-900} x1={2900} wb={770} wall={C.wallBlue} seams="planks" wainscot={C.wainscot} />
          <g transform="translate(960,90)">
            <rect x={-300} y={-46} width={600} height={92} rx={12} fill={C.woodDark} />
            <text y={16} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={38} fill={C.cream}>national indemnity</text>
          </g>
          {/* investments up top-right */}
          <g transform="translate(1650,200)">
            {[0, 1, 2].map((i) => (
              <Pop key={i} f={f} at={inv + 10 + i * 12} x={(i - 1) * 170} y={0}>
                <Certificate w={150} h={100} title={["stocks", "companies", "bonds"][i]} sub="" />
              </Pop>
            ))}
          </g>
          {/* fuel gauge */}
          <g transform="translate(1650,520)" opacity={clamp((f - T.s(105) + 10) / 12)}>
            <path d="M-140,0 A140,140 0 0 1 140,0" stroke={C.inkSoft} strokeWidth={26} fill="none" />
            <path d="M-140,0 A140,140 0 0 1 -60,-126" stroke={C.chartDown} strokeWidth={26} fill="none" />
            <path d="M60,-126 A140,140 0 0 1 140,0" stroke={C.chartUp} strokeWidth={26} fill="none" />
            <g transform={`rotate(${gauge})`}><path d="M-8,0 L0,-120 L8,0 Z" fill={C.cream} /></g>
            <circle r={16} fill={C.cream} />
            <text x={-140} y={46} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill={C.label}>e</text>
            <text x={140} y={46} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill={C.label}>∞</text>
          </g>
        </Layer>
        <Layer depth={1} name="machine">
          {payers.map((d, i) => (
            <Character key={i} design={d} act={{ seed: 350 + i, expr: [[0, "neutral"]], gest: [[0, "rest"], [T.find(100, "collect") + i * 10, "present"], [T.find(100, "collect") + i * 10 + 60, "rest"]], look: [[0, 1, 0]], turn: [[0, 0.45]] }} f={f} x={80 + i * 150} y={GY + 30} scale={1.3} />
          ))}
          {/* tank */}
          <g transform={`translate(930,${GY + 20})`}>
            <ContactShadow rx={260} />
            <rect x={-230} y={-620} width={460} height={620} rx={60} fill={C.steel} />
            <clipPath id="fl-tank"><rect x={-200} y={-590} width={400} height={560} rx={40} /></clipPath>
            <rect x={-200} y={-590} width={400} height={560} rx={40} fill={C.steelDark} />
            <g clipPath="url(#fl-tank)">
              <rect x={-200} y={-30 - 560 * tank + 6 * Math.sin(f / 12)} width={400} height={600} fill={C.brass} />
              <path d={`M-200,${-30 - 560 * tank} Q-100,${-40 - 560 * tank + 10 * Math.sin(f / 10)} 0,${-30 - 560 * tank} T200,${-30 - 560 * tank}`} fill={C.brassDark} opacity={0.5} />
            </g>
            <rect x={-150} y={-400} width={300} height={90} rx={12} fill={C.cream} />
            <text y={-340} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={52} fill={C.inkSoft}>{f > T.find(101, "float") - 6 ? "float" : "premiums"}</text>
            {/* inlet, outlet, invest pipe */}
            <rect x={-400} y={-520} width={180} height={40} fill={C.steel} />
            <rect x={210} y={-150} width={170} height={40} fill={C.steel} />
            <rect x={110} y={-760} width={40} height={150} fill={C.steel} />
            <rect x={110} y={-790} width={480} height={40} fill={C.steel} />
          </g>
          {[0, 1, 2].map(inflow)}
          {[0, 1].map(outflow)}
          {[0, 1, 2, 3].map(investFlow)}
          <Character design={WARREN_MID} act={warren} f={f} x={1500} y={GY + 30} scale={1.5} />
        </Layer>
        <Layer depth={1.05} name="air"><Motes f={f} n={16} seed={24} color={C.glowWarm} /></Layer>
      </Camera>
      <Overlay>
        <BigText f={f} at={T.find(98, "1967")} out={T.s(99)} text="1967 · omaha" x={1500} y={200} size={80} />
        <BigText f={f} at={T.find(98, "8.6") - 6} out={T.s(100) - 6} text="$8.6 million" x={1500} y={300} size={90} color={C.mustard} />
        <BigText f={f} at={T.find(99, "genius") - 6} out={T.s(100)} text="genius." x={500} y={260} size={90} />
        <BigText f={f} at={T.find(100, "collect")} out={T.s(101)} text="money in today…" x={420} y={220} size={60} />
        <BigText f={f} at={T.find(100, "later")} out={T.s(101)} text="…claims out later" x={1300} y={720} size={60} />
        <BigText f={f} at={T.find(103, "free") - 6} out={T.s(104)} text="a free loan, every year" x={960} y={180} size={74} color={C.chartUp} />
        <Counter f={f} at={T.find(104, "176") - 10} dur={70} from={0} to={176} format={(v) => `$${Math.round(v)} billion`} x={960} y={190} size={110} out={T.s(105)} />
        <BigText f={f} at={T.s(105)} out={T.e(106) + 40} text="boring business." x={700} y={200} size={80} />
        <BigText f={f} at={T.s(106)} out={T.e(106) + 40} text="unlimited fuel." x={1250} y={300} size={90} color={C.mustard} />
      </Overlay>
    </AbsoluteFill>
  );
};

/* ───────────────────────── S27 Charlie Munger: buy the whole cigar shop ───────────────────────── */
const mungerK = (T: T) =>
  moves([
    at(0, 760, 540, 1.2),
    at(T.s(108) - 6, 1100, 470, 1.1, 50),
    at(T.find(108, "fair", 10) - 24, 1240, 430, 1.3, 50),
    at(T.s(109) - 6, 800, 640, 1.45, 40),
    at(T.s(110) - 6, 2000, 520, 1.15, 40),
  ]);

const Munger: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = mungerK(T);
  const enter = T.find(107, "charlie") - 30;
  const mx = tween(f, enter, enter + 60, 1700, 1000, E.outCubic);
  const shopX = tween(f, T.s(110) - 10, T.s(110) + 40, 1000, 1750, E.inOutSine);
  const munger: Act = {
    seed: 360,
    expr: [[0, "scheming"], [T.find(107, "funny"), "joy"], [T.s(108), "earnest"], [T.s(109), "scheming"], [T.s(110), "happy"]],
    gest: [[0, "rest"], [T.find(107, "blunt"), "point"], [T.s(108), "present"], [T.find(108, "wonderful", 6), "presentL"], [T.s(109), "point"], [T.s(110), "present"]],
    talk: [[T.s(108), T.e(110)]],
    look: [[0, -1, 0]],
    turn: [[0, -0.45]],
  };
  const warren: Act = {
    seed: 361,
    expr: [[0, "curious"], [T.find(107, "funny"), "joy"], [T.s(108), "curious"], [T.s(110), "joy"]],
    gest: [[0, "rest"], [T.s(108), "think"], [T.s(110), "cheer"]],
    look: [[0, 1, 0], [T.s(108), 0.6, -0.6], [T.s(110), 1, 0]],
    turn: [[0, 0.45]],
    hop: [T.s(110) + 6],
  };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="mng" float={0.8}>
        <Layer depth={0.08} name="sky"><Sky id="mg-s" mode="day" f={f} x0={-1400} x1={4400} /></Layer>
        <Layer depth={0.4} name="far"><Skyline y={760} seed={11} color={C.slateBlue} f={f} hmin={160} hmax={420} x0={-1400} x1={4400} /></Layer>
        <Layer depth={1} name="street">
          <Street y={GY} x0={-1400} x1={4400} />
          {/* billboard */}
          <g transform="translate(1100,480)">
            <rect x={-12} y={140} width={24} height={300} fill={C.steelDark} />
            <rect x={-480} y={-200} width={960} height={340} rx={14} fill={C.woodDark} />
            <rect x={-460} y={-180} width={920} height={300} rx={8} fill={C.chalk} />
            <g opacity={clamp((f - T.s(108)) / 12)}>
              <text x={-230} y={-110} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill={C.chalkLine}>fair business</text>
              <text x={-230} y={-60} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill={C.chalkLine}>wonderful price</text>
              <g transform="translate(-230,40) scale(0.7)"><CrossOut f={f} at={T.find(108, "start") - 4} /></g>
            </g>
            <g opacity={clamp((f - T.find(108, "start")) / 12)}>
              <text x={230} y={-110} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill={C.mustard}>wonderful business</text>
              <text x={230} y={-60} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill={C.mustard}>fair price</text>
              <g transform="translate(230,40)"><Check f={f} at={T.find(108, "fair", 10) + 4} s={0.8} /></g>
            </g>
          </g>
          {/* cigar shop */}
          <g transform={`translate(2350,${GY})`}>
            <rect x={-380} y={-500} width={760} height={500} fill={C.brickWall} />
            <rect x={-400} y={-540} width={800} height={60} rx={8} fill={C.woodDark} />
            <text y={-498} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill={C.cream}>cigar shop</text>
            <rect x={-320} y={-420} width={380} height={260} fill={C.windowWarm} />
            {[0, 1, 2, 3].map((i) => (
              <g key={i} transform={`translate(${-260 + i * 90},-260)`}><Cigar s={0.9} f={f} /></g>
            ))}
            <rect x={120} y={-330} width={180} height={330} fill={C.woodDark} />
            <Pop f={f} at={T.find(110, "shop") - 4} x={-130} y={-300} from={2.6} cfg={SPR.snap}>
              <Stamp text="sold" s={1.8} />
            </Pop>
          </g>
          <Character design={WARREN_MID} act={warren} f={f} x={tween(f, T.s(110) - 10, T.s(110) + 40, 640, 1500, E.inOutSine)} y={GY + 20} scale={1.5} />
          <Character design={MUNGER} act={munger} f={f} x={Math.max(mx, shopX)} y={GY + 20} scale={1.5} />
          <Pop f={f} at={T.find(109, "cigar") - 6} out={T.s(110) + 10} x={820} y={GY + 30}>
            <Cigar s={1.4} f={f} butt />
            <g transform="translate(0,-30) scale(0.8)"><CrossOut f={f} at={T.find(109, "butts")} /></g>
          </Pop>
        </Layer>
      </Camera>
      <Overlay>
        <Tag f={f} at={T.find(107, "charlie")} hold={160} text="charlie munger" k={k} wx={1000} wy={GY - 470} dx={300} dy={-120} />
        <BigText f={f} at={T.find(107, "upgraded") - 6} out={T.find(107, "charlie")} text="brain upgrade" x={960} y={1000} size={84} color={C.mustard} />
        <BigText f={f} at={T.find(107, "lawyer") - 6} out={T.s(108)} text="blunt · funny · lawyer · omaha" x={960} y={1000} size={60} />
        <BigText f={f} at={T.find(109, "translation")} out={T.s(110) - 6} text="stop picking up cigar butts" x={960} y={1000} size={70} />
        <BigText f={f} at={T.s(110) + 10} out={T.e(110) + 40} text="buy the whole shop" x={960} y={1000} size={90} color={C.mustard} />
      </Overlay>
    </AbsoluteFill>
  );
};

/* ───────────────────────── S28 See's Candies ───────────────────────── */
const seesK = (T: T) =>
  moves([
    at(0, 960, 520, 1.08),
    at(T.s(112) - 6, 1100, 560, 1.4, 50),
    at(T.s(114) - 6, 1300, 520, 1.1, 50),
    at(T.s(115) - 6, 960, 500, 0.98, 60),
  ]);

const Sees: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = seesK(T);
  const price = tween(f, T.find(114, "raising") - 10, T.e(114) + 30, 1.95, 4.5, E.inOutSine);
  const warren: Act = {
    seed: 370,
    expr: [[0, "happy"], [T.s(112), "scheming"], [T.find(112, "munger"), "angry"], [T.s(113), "happy"], [T.s(115), "proud"]],
    gest: [[0, "rest"], [T.s(112), "point"], [T.s(112) + 70, "shrug"], [T.s(113), "hips"], [T.s(114), "present"]],
    talk: [[T.s(112), T.s(112) + 110]],
    look: [[0, 1, 0], [T.s(115), 0, 0]],
    turn: [[0, 0.45], [T.s(115), 0.1]],
  };
  const munger: Act = {
    seed: 371,
    expr: [[0, "curious"], [T.find(112, "munger"), "scheming"], [T.find(112, "joked"), "joy"]],
    gest: [[0, "clasp"], [T.find(112, "joked"), "present"], [T.s(113), "clasp"]],
    talk: [[T.find(112, "joked"), T.e(112)]],
    look: [[0, 1, 0]],
    turn: [[0, 0.5]],
  };
  const seller: Act = { seed: 372, expr: [[0, "happy"], [T.s(112), "nervous"], [T.s(113), "happy"]], gest: [[0, "clasp"], [T.s(112), "present"], [T.s(113), "clasp"]], look: [[0, -1, 0]], turn: [[0, -0.45]] };
  const buyers = [EXTRAS.investorA, EXTRAS.studentA, EXTRAS.friend, EXTRAS.senatorC];
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="sees" float={0.8}>
        <Layer depth={0.85} name="wall">
          <RoomWall id="se" x0={-900} x1={2900} wb={770} wall={C.cream} seams="stripes" stripe={C.wallRose} wainscot={C.shirtWhite} tiles floor={C.cream} floorDark={C.paperShade} />
          <g transform="translate(960,130)">
            <rect x={-330} y={-60} width={660} height={120} rx={60} fill={C.shirtWhite} />
            <rect x={-310} y={-46} width={620} height={92} rx={46} fill="none" stroke={C.plum} strokeWidth={4} />
            <text y={18} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={50} fill={C.plum}>see's candies</text>
          </g>
          <Shelf x={960} y={360} w={1200}>
            {Array.from({ length: 8 }, (_, i) => (
              <g key={i} transform={`translate(${-520 + i * 150},-10)`}><CandyBox s={0.55} lid={i % 2 ? C.cream : C.shirtWhite} /></g>
            ))}
          </Shelf>
        </Layer>
        <Layer depth={1} name="room">
          <Character design={EXTRAS.barber} act={seller} f={f} x={1400} y={GY - 20} scale={1.45} />
          <ShopCounter x={1300} y={GY + 40} w={760} h={250} color={C.shirtWhite} top={C.cream} />
          <g transform={`translate(1150,${GY - 210})`}>
            <CandyBox s={0.9} open={clamp((f - T.s(113)) / 20)} />
          </g>
          <g transform={`translate(1520,${GY - 210})`}>
            <rect x={-90} y={-60} width={180} height={70} rx={10} fill={C.cream} />
            <text y={-12} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill={C.brick}>{fmtMoney(price, 2)}</text>
          </g>
          <Character design={WARREN_MID} act={warren} f={f} x={720} y={GY + 30} scale={1.5} />
          <Character design={MUNGER} act={munger} f={f} x={430} y={GY + 30} scale={1.45} />
          {buyers.map((d, i) => {
            const st = T.find(114, "buying") - 20 + i * 10;
            const x = tween(f, st, st + 40, 2400 + i * 160, 1850 + i * 170, E.outCubic);
            const a: Act = { seed: 380 + i, expr: [[0, "happy"], [st + 40, "joy"]], gest: [[0, "rest"], [st + 40, "hold"]], look: [[0, -1, 0]], turn: [[0, -0.45]] };
            return <Character key={i} design={d} act={a} f={f} x={x} y={GY + 40 + (i % 2) * 10} scale={1.35} rightProp={f > st + 40 ? <g transform="translate(0,-20)"><CandyBox s={0.35} /></g> : undefined} />;
          })}
        </Layer>
        <Layer depth={1.05} name="air"><Motes f={f} n={18} seed={25} color={C.glowWarm} /></Layer>
      </Camera>
      <Overlay>
        <BigText f={f} at={T.find(111, "1972")} out={T.s(112)} text="1972" x={500} y={200} size={84} />
        <BigText f={f} at={T.find(111, "25") - 6} out={T.s(112)} text="$25 million" x={1400} y={200} size={90} color={C.mustard} />
        <BigText f={f} at={T.find(112, "twenty-five") - 6} out={T.s(113)} text="“not even the last $25,000”" x={960} y={330} size={66} />
        <BigText f={f} at={T.s(113) + 16} out={T.s(114)} text="worth it." x={960} y={200} size={100} color={C.chartUp} />
        <Counter f={f} at={T.find(115, "two") - 10} dur={70} from={0} to={2} format={(v) => `$${v.toFixed(1)} billion+ pretax`} x={960} y={330} size={84} out={T.e(115) + 40} />
        <BigText f={f} at={T.find(115, "2019")} out={T.e(115) + 40} text="by 2019" x={960} y={430} size={60} />
      </Overlay>
    </AbsoluteFill>
  );
};

/* ───────────────────────── S29 The Washington Post ───────────────────────── */
const wapoK = (T: T) =>
  moves([
    at(0, 960, 520, 1.05),
    at(T.s(117) - 6, 1450, 380, 1.6, 50),
    at(T.s(118) - 6, 960, 520, 1.05, 60),
  ]);

const Wapo: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = wapoK(T);
  const warren: Act = {
    seed: 390,
    expr: [[0, "earnest"], [T.find(116, "crashing"), "scheming"], [T.s(117), "happy"], [T.s(118), "proud"]],
    gest: [[0, "hold"], [T.find(116, "bought"), "show"], [T.s(117), "point"], [T.s(118), "hips"]],
    look: [[0, 0.6, -0.4], [T.s(117), 1, -0.8], [T.s(118), 0, 0]],
    turn: [[0, 0.3], [T.s(117), 0.5], [T.s(118), 0.05]],
  };
  const photoGlow = tween(f, T.s(117), T.s(117) + 30, 0, 1, E.inOutSine) * (1 - tween(f, T.s(118), T.s(118) + 40, 0, 1));
  const kidAct: Act = { seed: 391, expr: [[0, "joy"]], gest: [[0, "wave"]], look: [[0, 0, 0]], turn: [[0, 0.1]] };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="wapo" float={0.8}>
        <Layer depth={0.85} name="wall">
          <RoomWall id="wp" x0={-900} x1={2900} wb={770} wall={C.wallGreen} seams="plain" wainscot={C.woodDark} />
          <LineChart f={f} at={T.find(116, "market") - 10} dur={60} x={560} y={330} w={560} h={340} title="1973 market" color={C.chartDown}
            points={[[0, 0.8], [0.25, 0.7], [0.5, 0.55], [0.75, 0.35], [1, 0.18]]} out={T.s(118) + 60} />
          <Glow id="wp-g" x={1450} y={380} r={220} color={C.glowWarm} opacity={0.55 * photoGlow} f={f} />
          <Frame x={1450} y={380} w={240} h={200} color={C.brassDark} mat={C.paper}>
            <g transform="translate(0,90)">
              <Character design={WARREN_PAPERBOY} act={kidAct} f={f} x={0} y={0} scale={0.6} shadow={false} />
            </g>
          </Frame>
          <PendantLamp id="wp-l" x={960} y={-80} f={f} />
        </Layer>
        <Layer depth={1} name="room">
          {/* printing press */}
          <g transform={`translate(1500,${GY + 30})`}>
            <ContactShadow rx={330} />
            <rect x={-300} y={-260} width={600} height={260} rx={20} fill={C.steelDark} />
            {[-160, 0, 160].map((x, i) => (
              <g key={i} transform={`translate(${x},-180) rotate(${f * 3 * (i % 2 ? 1 : -1)})`}>
                <circle r={60} fill={C.steel} />
                <rect x={-6} y={-60} width={12} height={120} fill={C.steelDark} />
              </g>
            ))}
            <rect x={-320} y={-60} width={640} height={30} fill={C.ink} />
          </g>
          {[0, 1, 2, 3].map((i) => {
            const p = ((f / 50 + i / 4) % 1);
            return <g key={i} transform={`translate(${1820 + p * 260},${GY - 60})`} opacity={Math.sin(p * Math.PI)}><Newspaper w={110} h={70} title="the post" /></g>;
          })}
          <Character design={WARREN_MID} act={warren} f={f} x={820} y={GY + 30} scale={1.5} wallShadow={{ dx: -60, dy: -40 }}
            rightProp={f < T.s(117) ? <g transform="translate(20,-10) rotate(-10)"><Newspaper w={130} h={170} title="the post" /></g> : undefined} />
        </Layer>
      </Camera>
      <Overlay>
        <BigText f={f} at={T.find(116, "washington") - 6} out={T.s(117)} text="the washington post" x={1300} y={170} size={74} />
        <BigText f={f} at={T.find(116, "eleven") - 6} out={T.s(117)} text="~$11 million" x={1300} y={270} size={80} color={C.mustard} />
        <BigText f={f} at={T.find(117, "porches") - 10} out={T.s(118)} text="his old paper route" x={1000} y={180} size={70} />
        <Counter f={f} at={T.find(118, "billion") - 30} dur={60} from={11} to={1000} format={(v) => (v < 1000 ? `$${Math.round(v)} million` : "$1 billion")} x={1300} y={200} size={100} out={T.e(118) + 40} />
      </Overlay>
    </AbsoluteFill>
  );
};

/* ───────────────────────── S30 Coca-Cola: the whole vending machine ───────────────────────── */
const VendingMachine: React.FC<{ f: number; s?: number }> = ({ f, s = 1 }) => (
  <g transform={`scale(${s})`}>
    <ContactShadow rx={200} />
    <rect x={-170} y={-560} width={340} height={560} rx={20} fill={C.cola} />
    <rect x={-170} y={-560} width={120} height={560} rx={20} fill="#FFFFFF" opacity={0.08} />
    <rect x={-140} y={-520} width={190} height={380} rx={10} fill={C.colaDark} />
    {[0, 1, 2].map((r) =>
      [0, 1, 2].map((c) => (
        <g key={`${r}-${c}`} transform={`translate(${-105 + c * 60},${-420 + r * 120})`}><ColaBottle s={0.5} /></g>
      )),
    )}
    <text x={110} y={-460} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill={C.cream} transform="rotate(90,110,-460)">cola</text>
    <rect x={70} y={-300} width={70} height={30} rx={6} fill={C.steel} />
    <rect x={-140} y={-110} width={280} height={60} rx={10} fill={C.ink} />
    <circle cx={105} cy={-240} r={10} fill={C.windowGlow} opacity={0.6 + 0.4 * Math.sin(f / 8)} />
  </g>
);

const colaK = (T: T) =>
  moves([
    at(0, 960, 520, 1.05),
    at(T.s(121) - 6, 1320, 420, 1.3, 50),
    at(T.s(122) - 6, 1000, 520, 1.1, 50),
    at(T.s(123) - 6, 1000, 540, 1.0, 60),
  ]);

const Cola: React.FC<{ f: number; T: T }> = ({ f, T }) => {
  const k = colaK(T);
  const bow = T.find(122, "whole") - 6;
  const warren: Act = {
    seed: 400,
    expr: [[0, "happy"], [T.find(119, "big"), "joy"], [T.s(121), "curious"], [T.s(122), "joy"], [T.s(123), "proud"]],
    gest: [[0, "rest"], [T.find(119, "big") - 6, "cheer"], [T.s(120), "present"], [T.s(121), "think"], [T.s(122), "presentL"], [T.s(123), "hips"]],
    look: [[0, 1, -0.3], [T.s(121), 0.5, -0.8], [T.s(122), 0, 0]],
    turn: [[0, 0.4], [T.s(122), 0.05]],
    hop: [T.find(119, "big")],
  };
  const kidAct: Act = { seed: 401, expr: [[0, "scheming"]], gest: [[0, "present"]], look: [[0, 0.6, 0]], turn: [[0, 0.3]] };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="cola" float={0.8}>
        <Layer depth={0.85} name="wall">
          <RoomWall id="co" x0={-900} x1={2900} wb={770} wall={C.wallRose} seams="bricks" wainscot={null} />
        </Layer>
        <Layer depth={1} name="room">
          <Street y={GY + 10} />
          <g transform={`translate(1350,${GY + 10})`}>
            <VendingMachine f={f} s={1.15} />
            <Pop f={f} at={bow} x={0} y={-660}>
              <path d="M0,0 C-90,-70 -110,40 0,0 C110,40 90,-70 0,0 Z" fill={C.royalRed} />
              <circle r={18} fill={C.brick} />
              <path d="M-10,10 L-40,80 M10,10 L40,80" stroke={C.royalRed} strokeWidth={16} strokeLinecap="round" />
            </Pop>
          </g>
          <Character design={WARREN_OLD} act={warren} f={f} x={760} y={GY + 30} scale={1.5} />
          {Array.from({ length: 14 }, (_, i) => {
            const st = T.find(123, "dividends") - 80 + i * 9;
            const p = clamp((f - st) / 45);
            if (f < st) return null;
            return (
              <g key={i} transform={`translate(${1350 + (i % 2 ? 1 : -1) * (40 + p * (80 + (i % 4) * 40))},${GY - 70 + p * 90 - Math.sin(p * Math.PI) * 120})`}>
                <Coin r={20} spin={f / 4 + i} />
              </g>
            );
          })}
          <Pop f={f} at={T.s(121) - 6} out={T.s(122) + 40} x={1000} y={330}>
            <Thought x={0} y={0} r={170} tail={[-0.8, 1]}>
              <g transform="translate(0,90)">
                <Character design={WARREN_KID} act={kidAct} f={f} x={-40} y={0} scale={0.55} shadow={false} />
                <g transform="translate(60,-10)"><ColaBottle s={0.45} /></g>
              </g>
            </Thought>
          </Pop>
        </Layer>
        <Layer depth={1.05} name="air"><Motes f={f} n={18} seed={26} color={C.glowWarm} /></Layer>
      </Camera>
      <Overlay>
        <BigText f={f} at={T.find(119, "1988")} out={T.s(120)} text="1988" x={500} y={200} size={90} />
        <BigText f={f} at={T.find(120, "1.3") - 6} out={T.s(121)} text="$1.3 billion" x={960} y={180} size={90} color={C.mustard} />
        <BigText f={f} at={T.find(120, "400") - 6} out={T.s(121)} text="400 million shares" x={960} y={290} size={70} />
        <BigText f={f} at={T.find(122, "vending") - 10} out={T.s(123)} text="the whole vending machine" x={960} y={180} size={76} />
        <BigText f={f} at={T.find(123, "never")} out={T.find(123, "816") - 10} text="never sold a share" x={960} y={180} size={74} />
        <Counter f={f} at={T.find(123, "816") + 6} dur={70} from={0} to={816} format={(v) => `$${Math.round(v)}M / year`} x={960} y={190} size={100} out={T.e(123) + 40} color={C.chartUp} />
      </Overlay>
    </AbsoluteFill>
  );
};

/* ───────────────────────── registry ───────────────────────── */
export const CH5: BShot[] = [
  { id: "subscribe", first: 91, trans: () => ({ type: "bloom", dur: 40, x: 960, y: 540 }), render: (f, T) => <Subscribe f={f} T={T} /> },
  { id: "cart", first: 94, trans: () => ({ type: "whip", dur: 28, dir: 1 }), render: (f, T) => <Cart f={f} T={T} /> },
  { id: "float", first: 98, trans: () => ({ type: "whip", dur: 28, dir: 1 }), render: (f, T) => <Float f={f} T={T} /> },
  { id: "munger", first: 107, trans: () => ({ type: "whip", dur: 28, dir: -1 }), render: (f, T) => <Munger f={f} T={T} /> },
  { id: "sees", first: 111, trans: () => ({ type: "whip", dur: 28, dir: 1 }), render: (f, T) => <Sees f={f} T={T} /> },
  { id: "wapo", first: 116, trans: () => ({ type: "whip", dur: 28, dir: -1 }), render: (f, T) => <Wapo f={f} T={T} /> },
  { id: "cola", first: 119, trans: () => ({ type: "whip", dur: 28, dir: 1 }), render: (f, T) => <Cola f={f} T={T} /> },
];

void Cash;
void ColumnBuilding;
void Hills;
void Tree;
void Lamppost;
void Window;
void LightShaft;
void noise1;
