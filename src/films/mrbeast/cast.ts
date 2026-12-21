// Cast of the MrBeast film (films/mrbeast/BIBLE.md §1): six era variants of Jimmy and the
// supporting cast. Original caricatures on the pill rig, one signature trait each. No logos.
import { SPR } from "../../style/tokens";
import { P } from "./palette";
import { PillDesign } from "../putin/rig";

const kid = { timing: SPR.bouncy, idleAmp: 1.35, blinkEvery: 150, talkRate: 5 };
const teen = { timing: SPR.gesture, idleAmp: 1.1, blinkEvery: 170, talkRate: 5 };
const open = { timing: SPR.gesture, idleAmp: 1.05, blinkEvery: 200, talkRate: 4.5 };
const calm = { timing: SPR.settle, idleAmp: 0.75, blinkEvery: 260, talkRate: 4 };

const jimmyBase: Omit<PillDesign, "id" | "hair" | "outfit" | "cloth" | "pants"> = {
  skin: P.skinWarm,
  hairColor: P.hairJimmy,
  hairShade: P.hairJimmyShade,
  brow: P.hairJimmyShade,
  iris: P.irisBlue,
  shoes: "#E9E6E0",
  height: 1.12,
  build: 0.86,
  headW: 0.98,
  personality: open,
};

/** J1: Little League ballplayer, 8-14. The cap colour is hairShade on "ballcap". */
export const J1: PillDesign = { ...jimmyBase, id: "j1", child: true, height: 1.0, hair: "ballcap", hairShade: P.jerseyBlue, outfit: "jersey", cloth: P.jerseyBlue, shirt: "#F4F1EA", pants: "#E8E4DA", shoes: "#2A2524", belt: "#1F2A3E", personality: kid };
/** J2: teen gamer, grey hoodie and headset. */
export const J2: PillDesign = { ...jimmyBase, id: "j2", height: 1.04, build: 0.82, hair: "messy", outfit: "hoodie", cloth: P.greyHoodie, shirt: "#E9E6E0", pants: P.denim, headset: "on", personality: teen };
/** J2 sick: looser jersey, thinner face, tired eyes. */
export const J2sick: PillDesign = { ...J2, id: "j2s", headset: undefined, outfit: "jersey", cloth: "#7E93B0", shirt: "#E9E6E0", build: 0.92, headW: 0.92, bags: 0.6, number: undefined };
/** J3: the grinder, navy hoodie and sweatpants, messier hair. */
export const J3: PillDesign = { ...jimmyBase, id: "j3", hair: "messy", outfit: "hoodie", cloth: P.navyHoodie, shirt: "#D9DDE6", pants: P.sweat, bags: 0.35, personality: { ...teen, idleAmp: 0.9 } };
/** J4: rising creator, signature bright blue hoodie, jeans, light stubble. */
export const J4: PillDesign = { ...jimmyBase, id: "j4", hair: "short", outfit: "hoodie", cloth: P.beastBlue, clothShade: P.beastBlueShade, shirt: "#F4F1EA", pants: P.denim, stubble: true };
/** J5: peak, blue hoodie, trimmed full beard, longer swept hair. */
export const J5: PillDesign = { ...jimmyBase, id: "j5", hair: "swept", outfit: "hoodie", cloth: P.beastBlue, clothShade: P.beastBlueShade, shirt: "#F4F1EA", pants: P.denim, beard: P.beardJimmy };
/** J6: mogul, dark jacket over a blue tee, full beard, tidy swept hair. */
export const J6: PillDesign = { ...jimmyBase, id: "j6", hair: "swept", outfit: "jacket", cloth: P.jacket, shirt: P.beastBlue, pants: "#2B3242", shoes: "#2A2524", beard: P.beardJimmy, personality: calm };

export const SUSAN: PillDesign = { id: "susan", skin: P.skinWarm, hair: "bob", hairColor: P.hairLightBrown, brow: "#7A5A3C", iris: P.irisBrown, outfit: "cardigan", cloth: "#B5715A", shirt: "#F1E6D3", pants: "#4B5568", shoes: P.shoeBrown, height: 0.98, build: 0.92, personality: calm };
export const CHANDLER: PillDesign = { id: "chandler", skin: P.skinWarm, hair: "short", hairColor: "#3A2C25", brow: "#2E231D", iris: P.irisBrown, outfit: "hoodie", cloth: "#3F9A5C", shirt: "#EDEBE2", pants: "#3B4252", shoes: "#E9E6E0", height: 1.2, build: 0.8, stubble: true, personality: { ...open, idleAmp: 1.2 } };
export const AVA: PillDesign = { id: "ava", skin: P.skinWarm, hair: "long", hairColor: P.hairBlond, hairShade: P.hairBlondShade, brow: "#B08A4E", iris: P.irisBlue, outfit: "hoodie", cloth: "#E58FB0", shirt: "#F7EDF1", pants: "#3B4252", shoes: "#E9E6E0", earrings: P.brass, height: 1.0, build: 0.84, personality: open };
export const REED: PillDesign = { id: "reed", skin: P.skinFair, hair: "short", hairColor: "#2E2420", brow: "#2E2420", iris: P.irisBrown, outfit: "jacket", cloth: "#26365C", shirt: "#E8EEF4", pants: "#3B3E47", shoes: P.shoeBrown, beard: "#3A2C25", personality: calm };
export const ROBER: PillDesign = { id: "rober", skin: P.skinFair, hair: "short", hairColor: "#6E4E36", brow: "#5A3E2A", iris: P.irisBrown, outfit: "worker", cloth: "#4F7CA8", shirt: "#E8EEF4", pants: "#7A6A55", shoes: P.shoeBrown, belt: "#8A6A40", build: 0.95, personality: { ...open, idleAmp: 1.15 } };
export const PEWDS: PillDesign = { id: "pewds", skin: P.skinPale, hair: "swept", hairColor: P.hairBlond, hairShade: P.hairBlondShade, brow: "#B08A4E", iris: P.irisBlue, outfit: "tshirt", cloth: "#22232A", pants: "#2E3440", shoes: "#E9E6E0", beard: "#C9A867", headset: "neck", build: 0.88, personality: open };
export const HOUSENBOLD: PillDesign = { id: "housen", skin: P.skinFair, hair: "short", hairColor: P.hairGrey, brow: "#8E8A84", iris: P.irisBrown, outfit: "suit", cloth: P.charcoal, shirt: "#EEF1F4", pants: P.charcoal, shoes: P.shoe, glasses: true, personality: calm };

// generic cast
export const DOCTOR: PillDesign = { id: "doctor", skin: P.skinBrown, hair: "crop", hairColor: "#2B2420", brow: "#2B2420", iris: P.irisBrown, outfit: "coat", cloth: "#F1F3F5", clothShade: "#D5DAE0", shirt: "#B8D3E6", pants: "#4E5A6A", shoes: P.shoe, glasses: true, personality: calm };
export const COACH: PillDesign = { id: "coach", skin: P.skinFair, hair: "ballcap", hairColor: "#6B4A33", hairShade: "#B0413E", brow: "#5A3E2A", iris: P.irisBrown, outfit: "polo", cloth: "#B0413E", pants: "#5A5F6B", shoes: P.shoe, build: 1.1, personality: calm };
export const MANONBENCH: PillDesign = { id: "bench", skin: P.skinDeep, hair: "short", hairColor: "#9A958E", brow: "#6F6A64", iris: P.irisBrown, outfit: "coat", cloth: "#6E5A48", shirt: "#C9BFAE", pants: "#4A4440", shoes: P.shoeBrown, stubble: true, beard: "#A9A39A", personality: calm };
export const CREW = (i: number): PillDesign => ({
  id: `crew${i}`,
  skin: [P.skinWarm, P.skinTan, P.skinBrown, P.skinFair, P.skinDeep][i % 5],
  hair: (["short", "crop", "ballcap", "messy", "bob", "dark"] as const)[i % 6],
  hairColor: ["#3A2C25", "#6B4A33", "#2B2420", "#9C7650", "#1E1A18", "#C7A46E"][i % 6],
  hairShade: i % 6 === 2 ? "#2E3440" : undefined,
  brow: "#3A2C25",
  iris: P.irisBrown,
  outfit: (["tshirt", "hoodie", "tshirt", "worker"] as const)[i % 4],
  cloth: ["#2E3440", "#4A5568", "#22232A", "#5A6B7A", "#3B4252"][i % 5],
  shirt: "#E9E6E0",
  pants: ["#2B3242", "#3B4252", "#4A4440"][i % 3],
  shoes: P.shoe,
  build: 0.85 + (i % 3) * 0.08,
  height: 0.95 + (i % 4) * 0.05,
  personality: open,
});
/** Contestants in plain numbered bibs (no game-show trade dress). */
export const CONTESTANT = (i: number, n: number): PillDesign => ({
  ...CREW(i + 2),
  id: `con${i}`,
  outfit: "jersey",
  cloth: ["#2E7D6B", "#3F7FA8", "#7A6AA8", "#A8693F"][i % 4],
  shirt: "#F4F1EA",
  number: String(n),
});
