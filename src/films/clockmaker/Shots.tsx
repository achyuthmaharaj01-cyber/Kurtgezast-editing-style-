import React from "react";
import { AbsoluteFill } from "remotion";
import { Camera, CamKeys, Layer } from "../../components/camera/Camera";
import { Character, rightHandPos } from "../../components/character/Character";
import { Act } from "../../components/character/types";
import { Glow, Motes } from "../../components/fx/fx";
import { ClockFace, Gear, PocketWatch, watchSwing } from "../../components/props/props";
import { NightForeground, NightMountains, NightSky, NightVillage, NightVillageBack, Moon } from "../../sets/NightVillage";
import { Birds, DaySky, FarMountains, HillVillage, Hills, MeadowFG, MeadowGround } from "../../sets/Meadow";
import { WorkshopAir, WorkshopBench, WorkshopFG, WorkshopWall } from "../../sets/Workshop";
import { C } from "../../style/tokens";
import { E, clamp, keys, noise1, rand, tween } from "../../lib/anim";
import { BAKER, LENA, MIRA, OTTO } from "../cast";
import { FLOOR_Y, OTTO_X, WORKSHOP_DUR } from "./ShotWorkshop";

// ---------------------------------------------------------------- 1. night village
export const NIGHT_DUR = 330;
export const ShotNight: React.FC<{ f: number }> = ({ f }) => {
  const k: CamKeys = {
    x: [[0, -50], [306, 0, E.inOutSine], [330, 2]],
    y: [[0, 60], [130, 20, E.inOutSine], [306, -1933, E.inOutCubic], [330, -1940]],
    z: [[0, 1.02], [130, 1.06, E.inOutSine], [306, 3, E.inOutCubic], [330, 3.04]],
  };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="nv" float={0.6}>
        <Layer depth={0.05} name="sky"><NightSky f={f} /></Layer>
        <Layer depth={0.15} name="moon"><Moon f={f} /></Layer>
        <Layer depth={0.3} name="mtn"><NightMountains f={f} /></Layer>
        <Layer depth={0.55} name="villageback"><NightVillageBack f={f} /></Layer>
        <Layer depth={0.75} name="village"><NightVillage f={f} /></Layer>
        <Layer depth={1.3} name="fg"><NightForeground f={f} /></Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 3. Otto medium close-up
export const MCU_DUR = 420;
export const ottoActMCU: Act = {
  seed: 31,
  expr: [[0, "earnest"], [130, "proud"], [196, "curious"], [250, "happy"], [330, "proud"]],
  gest: [[0, "hold"], [30, "chest"], [180, "show"]],
  talk: [[16, 168], [258, 330]],
  look: [[0, -0.5, 0.05], [60, -0.1, 0], [196, 0.55, 0.75], [258, -0.2, 0], [330, 0.55, 0.75]],
  turn: [[0, -0.25], [196, 0.2], [258, -0.1]],
};
export const mcuCam: CamKeys = {
  x: [[0, OTTO_X - 960 + 40], [420, OTTO_X - 960 + 80, E.inOutSine]],
  y: [[0, 60], [300, 70], [420, 90, E.inOutSine]],
  // gentle settle (no zoom during the last 60 frames, so the zoom-match into the watch is exact)
  z: [[0, 2.35], [300, 2.5, E.inOutSine], [360, 2.56, E.inOutSine]],
};
const ottoMcuScale = 1.55;
/** the MCU continues the wide shot's watch swing phase (it starts 40 frames before the wide ends) */
const WS_PHASE = WORKSHOP_DUR - 40;
/** Otto stops the watch swinging as he shows it, so the zoom-match into it locks perfectly. */
export const mcuWatchAmp = (f: number) => 1 - E.inOutSine(clamp((f - 300) / 60));
/** World-space centre of the hanging pocket watch face (prop: face at (0,50), rotated by the swing). */
export const watchWorld = (f: number) => {
  const p = rightHandPos(OTTO, ottoActMCU, f, OTTO_X, FLOOR_Y, ottoMcuScale);
  const a = (watchSwing(f + WS_PHASE, mcuWatchAmp(f)) * Math.PI) / 180;
  return { x: p.x - 50 * Math.sin(a) * ottoMcuScale, y: p.y + 50 * Math.cos(a) * ottoMcuScale };
};
/** Screen position and on-screen face radius of the pocket watch in the MCU. */
export const watchScreenPos = (f: number) => {
  const w = watchWorld(f);
  const cx = keys(f, mcuCam.x!);
  const cy = keys(f, mcuCam.y!);
  const z = keys(f, mcuCam.z!);
  return { x: 960 + z * (w.x - 960 - cx), y: 540 + z * (w.y - 540 - cy), r: 19 * ottoMcuScale * z };
};
export const ShotOttoMCU: React.FC<{ f: number }> = ({ f }) => {
  const glow = clamp((f - 200) / 120);
  const hp = watchWorld(f);
  return (
    <AbsoluteFill>
      <Camera f={f} k={mcuCam} id="mcu" focus={1} dof={16}>
        <Layer depth={0.85} name="wall"><WorkshopWall f={f + 900} /></Layer>
        <Layer depth={0.95} name="bench"><WorkshopBench f={f + 900} /></Layer>
        <Layer depth={1} name="chars">
          <Character design={OTTO} act={ottoActMCU} f={f} x={OTTO_X} y={FLOOR_Y} scale={ottoMcuScale}
            rightProp={<PocketWatch f={f + WS_PHASE} id="mcu-watch" amp={mcuWatchAmp(f)} />} wallShadow={{ dx: -60, dy: -40 }} />
          {glow > 0 && <Glow id="mcu-wglow" x={hp.x} y={hp.y} r={90 + 50 * glow} color={C.glowWarm} opacity={0.65 * glow} f={f} />}
        </Layer>
        <Layer depth={1.05} name="air"><WorkshopAir f={f + 900} /></Layer>
        <Layer depth={1.4} name="fg"><WorkshopFG f={f + 900} /></Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 4. pocket watch close-up
export const WATCH_DUR = 300;
export const ShotWatch: React.FC<{ f: number }> = ({ f }) => {
  const accel = Math.pow(clamp(f / WATCH_DUR), 2.2);
  const speed = 2 + accel * 160;
  // integrate speed so hands accelerate smoothly
  const tf = 2 * f + (160 * Math.pow(clamp(f / WATCH_DUR), 3.2) * WATCH_DUR) / 3.2;
  void speed;
  const glow = clamp((f - 120) / 180);
  const k: CamKeys = { z: [[0, 1], [300, 1.22, E.inOutSine]], r: [[0, -2], [300, 3, E.inOutSine]] };
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="wcu" float={0.8}>
        <Layer depth={0.3} name="bg">
          <defs>
            <radialGradient id="wcu-bg" cx="0.5" cy="0.5" r="0.75">
              <stop offset="0" stopColor={C.wood} />
              <stop offset="1" stopColor={C.woodDeep} />
            </radialGradient>
          </defs>
          <rect x={-600} y={-400} width={3120} height={1880} fill="url(#wcu-bg)" />
          {Array.from({ length: 14 }, (_, i) => (
            <circle key={i} cx={-200 + rand(i, 3) * 2300} cy={-100 + rand(i, 4) * 1300} r={40 + rand(i, 5) * 90} fill={C.glowWarm} opacity={0.05 + 0.05 * rand(i, 6)} />
          ))}
        </Layer>
        <Layer depth={0.7} name="gears" blurExtra={4}>
          <g transform="translate(330,280)"><Gear r={150} teeth={18} rot={tf * 0.3} color={C.brassDark} /></g>
          <g transform="translate(1640,820)"><Gear r={190} teeth={22} rot={-tf * 0.24} color={C.brassDark} /></g>
          <g transform="translate(1700,180)"><Gear r={90} teeth={12} rot={tf * 0.5} color={C.steelDark} /></g>
        </Layer>
        <Layer depth={1} name="watch">
          <g transform="translate(960,540)">
            <path d="M0,-400 Q-30,-520 40,-640" stroke={C.brassDark} strokeWidth={14} strokeDasharray="22 12" fill="none" />
            <rect x={-40} y={-430} width={80} height={46} rx={12} fill={C.brass} />
            <circle cx={0} cy={-448} r={30} fill="none" stroke={C.brass} strokeWidth={14} />
            <ClockFace r={330} f={tf} id="wcu-face" speed={1} />
            {/* skeleton window with gears */}
            <g transform="translate(0,96) scale(0.82)">
              <circle r={96} fill={C.woodDeep} />
              <clipPath id="wcu-win"><circle r={94} /></clipPath>
              <g clipPath="url(#wcu-win)">
                <g transform="translate(-30,-10)"><Gear r={62} teeth={14} rot={tf * 2} /></g>
                <g transform="translate(52,30)"><Gear r={40} teeth={10} rot={-tf * 3.1} color={C.steel} /></g>
                <g transform="translate(40,-58)"><Gear r={30} teeth={9} rot={tf * 4} color={C.brassLight} /></g>
              </g>
              <circle r={96} fill="none" stroke={C.brassDark} strokeWidth={8} />
            </g>
          </g>
          <Glow id="wcu-glow" x={960} y={540} r={420 + 300 * glow} color={C.glowWarm} opacity={0.15 + 0.55 * glow} f={f} />
        </Layer>
        <Layer depth={1.2} name="sparks">
          {Array.from({ length: 40 }, (_, i) => {
            const start = 120 + rand(i, 1) * 160;
            const t = (f - start) / 70;
            if (t < 0 || t > 1) return null;
            const a = rand(i, 2) * Math.PI * 2;
            const d = 300 + t * (500 + rand(i, 3) * 400);
            return <circle key={i} cx={960 + Math.cos(a) * d} cy={540 + Math.sin(a) * d} r={3 + 4 * (1 - t)} fill={C.glowWarm} opacity={1 - t} />;
          })}
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 5. meadow finale
export const MEADOW_DUR = 600;
const MX = { bruno: 640, otto: 920, lena: 1150, mira: 1420 };
const actLena: Act = { seed: 51, expr: [[0, "joy"], [90, "happy"], [300, "joy"], [380, "happy"], [470, "joy"]], gest: [[0, "cheer"], [100, "wave"], [300, "cheer"], [400, "wave"], [470, "cheer"]], hop: [10, 300, 472], look: [[0, 0, -0.2], [120, -0.8, 0], [250, 0, 0], [400, -0.4, -0.6]], talk: [[130, 230]] };
const actOtto: Act = { seed: 52, expr: [[0, "happy"], [200, "proud"], [400, "curious"], [470, "joy"]], gest: [[0, "rest"], [150, "presentL"], [330, "chest"], [400, "rest"], [470, "chest"]], look: [[0, 0.8, 0], [150, -1, -0.2], [330, 0.2, 0], [400, 0.3, -0.7]], turn: [[0, 0.3], [150, -0.4], [330, 0]], talk: [[160, 260]] };
const actBruno: Act = { seed: 53, expr: [[0, "happy"], [260, "joy"], [380, "happy"], [478, "joy"]], gest: [[0, "hips"], [250, "cheer"], [380, "hips"], [476, "cheer"]], look: [[0, 0.7, 0], [400, 0.5, -0.7]], turn: [[0, 0.4]], hop: [262, 480] };
const actMira: Act = { seed: 54, expr: [[0, "happy"], [400, "curious"], [474, "joy"]], gest: [[0, "rest"], [200, "wave"], [360, "rest"], [474, "cheer"]], look: [[0, -0.7, 0], [400, -0.2, -0.7]], turn: [[0, -0.35]], hop: [476] };

export const ShotMeadow: React.FC<{ f: number }> = ({ f }) => {
  const k: CamKeys = {
    x: [[0, MX.lena - 960], [90, MX.lena - 960 + 10], [330, 1040 - 960, E.inOutCubic], [600, 1060 - 960]],
    y: [[0, 110], [90, 100], [330, 10, E.inOutCubic], [600, -70, E.inOutSine]],
    z: [[0, 1.85], [90, 1.78], [330, 0.95, E.inOutCubic], [600, 0.88]],
  };
  const s = 1.5;
  return (
    <AbsoluteFill>
      <Camera f={f} k={k} id="md">
        <Layer depth={0.05} name="sky"><DaySky f={f} /></Layer>
        <Layer depth={0.3} name="birds"><Birds f={f} start={260} y={230} /><Birds f={f} start={420} n={5} y={330} speed={-3.6} /></Layer>
        <Layer depth={0.2} name="far"><FarMountains /></Layer>
        <Layer depth={0.4} name="hills"><Hills f={f} /></Layer>
        <Layer depth={0.65} name="village"><HillVillage f={f} /></Layer>
        <Layer depth={1} name="ground">
          <MeadowGround f={f} />
          <Character design={BAKER} act={actBruno} f={f} x={MX.bruno} y={FLOOR_Y + 5} scale={s} />
          <Character design={MIRA} act={actMira} f={f} x={MX.mira} y={FLOOR_Y + 10} scale={s} />
          <Character design={OTTO} act={actOtto} f={f} x={MX.otto} y={FLOOR_Y + 20} scale={s} rightProp={<PocketWatch f={f} id="md-watch" />} />
          <Character design={LENA} act={actLena} f={f} x={MX.lena} y={FLOOR_Y + 30} scale={s} />
        </Layer>
        <Layer depth={1.4} name="fg"><MeadowFG f={f} /></Layer>
      </Camera>
    </AbsoluteFill>
  );
};

export const _unused = { tween, noise1, Motes };

export const mcuScreen = (f: number, wx: number, wy: number) => {
  const z = keys(f, mcuCam.z!);
  return { x: 960 + z * (wx - 960 - keys(f, mcuCam.x!)), y: 540 + z * (wy - 540 - keys(f, mcuCam.y!)), z };
};
