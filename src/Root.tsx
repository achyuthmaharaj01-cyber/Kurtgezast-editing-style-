import React from "react";
import { Composition } from "remotion";
import { FPS, H, W } from "./style/tokens";
import { ensureFonts } from "./style/fonts";
import { CharacterSheet } from "./films/CharacterSheet";
import { ClockmakerFilm, CLOCKMAKER_FRAMES } from "./films/clockmaker/ClockmakerFilm";

ensureFonts();

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="ClockmakerFilm" component={ClockmakerFilm} durationInFrames={CLOCKMAKER_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="CharacterSheet" component={CharacterSheet} durationInFrames={480} fps={FPS} width={W} height={H} />
  </>
);
