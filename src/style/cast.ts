/**
 * Original cast. Designed from the measured proportions (PROPORTIONS) and wardrobe tones
 * (CHARACTER.cloth family), never from a reference character. [C] for every design choice.
 */
import { CHARACTER, PROPORTIONS } from "./tokens";

export type HairStyle = "tuft" | "bun" | "crop" | "bald";
export type Accessory = "goggles" | "glasses" | "none";

export type CharacterDesign = {
  name: string;
  build: "child" | "adult";
  heightHeads: number;
  /** head width / head height */
  headWidth: number;
  skin: string;
  hair: { style: HairStyle; color: string };
  iris: string;
  /** brows are drawn in this colour (usually hair, darker) */
  brow: string;
  top: string;
  /** a centre panel (shirt under a cardigan / apron) */
  under?: string;
  sleeves: string;
  /** long A-line coat over the top (adults) */
  coat?: { color: string; hemFraction: number };
  legs: string;
  shoes: string;
  accessory: Accessory;
  accessoryColor?: string;
};

/** Pim: a young tinkerer, ≈ 2.7 heads. Olive cardigan over a cream shirt, brass goggles pushed up. */
export const PIM: CharacterDesign = {
  name: "pim",
  build: "child",
  heightHeads: PROPORTIONS.heightInHeads.child,
  headWidth: 0.9,
  skin: CHARACTER.skin,
  hair: { style: "tuft", color: "#4A2C22" },
  iris: CHARACTER.irisBrown,
  brow: "#2F1C17",
  top: "#6F7A4B",
  under: CHARACTER.cloth.cream,
  sleeves: "#6F7A4B",
  legs: "#4F4038",
  shoes: "#33262A",
  accessory: "goggles",
  accessoryColor: "#A8834C",
};

/** Nell: an old clock-mender, ≈ 4.1 heads. Plum A-line coat, grey bun, round glasses. */
export const NELL: CharacterDesign = {
  name: "nell",
  build: "adult",
  heightHeads: 4.1,
  headWidth: 0.88,
  skin: "#D9A487",
  hair: { style: "bun", color: "#A39D96" },
  iris: CHARACTER.irisBlueGrey,
  brow: "#6E6862",
  top: CHARACTER.cloth.plum,
  under: CHARACTER.cloth.cream,
  sleeves: "#6A4650",
  coat: { color: "#6A4650", hemFraction: 0.13 },
  legs: CHARACTER.cloth.charcoal,
  shoes: "#2F2629",
  accessory: "glasses",
  accessoryColor: "#8C6A3E",
};

/** The brass lantern-bird prop. */
export const BRASS = { body: "#B08A4A", dark: "#7A5B33", glass: "#F3D9A0" } as const;
