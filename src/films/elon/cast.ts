// Cast for "The Entire History of Elon Musk" (documentary caricatures in the soft-diorama style).
// Elon's signatures across ages:
// - a small, dreamy boy in a Pretoria school shirt who stares into space;
// - a lanky teen with a rucksack;
// - the 1990s founder: thinning side part, an oversized blue shirt, khakis;
// - the 2000s chairman: fuller hair, navy blazer over an open white shirt;
// - today: swept brown hair, black tee, dark jacket, a broad frame.
// Real-world mannerisms go into the acting (see PLAN.md): he looks up and away to think, pauses,
// then bursts into explaining; he smirks; he laughs with a little hop.
import { C, SPR } from "../../style/tokens";
import { CharacterDesign } from "../../components/character/types";

const base = { iris: "brown" as const, shoes: C.shoe, nose: true };

const kidBase: CharacterDesign = {
  ...base,
  id: "kid",
  kind: "child",
  skin: C.skinPeach,
  iris: "green",
  hair: "short",
  hairColor: C.hairLightBrown,
  hairShade: C.hairLightBrownShade,
  browColor: C.hairLightBrownShade,
  nose: false,
  shirt: C.shirtWhite,
  shirtShade: C.shirtWhiteShade,
  overlay: "none",
  collar: C.shirtWhite,
  pants: C.greyCloth,
  socks: C.greyCloth,
  accent: C.steel,
  eyeSize: 1.14,
  personality: { timing: SPR.gesture, idleAmp: 0.85, blinkEvery: 220, talkRate: 4.0 },
};

/** Elon at 6 to 12 in Pretoria: quiet, dreamy, school shirt and grey shorts. */
export const ELON_KID: CharacterDesign = { ...kidBase, id: "elon-kid", hair: "sidepart", tie: C.tieNavy };
/** Elon at home (pyjama-blue tee) for the bedroom and computer scenes. */
export const ELON_KID_HOME: CharacterDesign = { ...ELON_KID, id: "elon-kid-home", tie: undefined, shirt: C.shirtBlue, shirtShade: C.shirtBlueShade, pants: C.navyCloth };

/** Teen Elon (17): lanky, tee and jeans. */
export const ELON_TEEN: CharacterDesign = {
  ...base,
  id: "elon-teen",
  kind: "adult",
  skin: C.skinPeach,
  iris: "green",
  hair: "sidepart",
  hairColor: C.hairLightBrown,
  hairShade: C.hairLightBrownShade,
  browColor: C.hairLightBrownShade,
  shirt: C.teal,
  shirtShade: C.tealDark,
  overlay: "none",
  pants: C.evBlue,
  socks: C.shirtWhite,
  shoes: C.shirtWhiteShade,
  accent: C.steel,
  build: 0.9,
  eyeSize: 1.06,
  personality: { timing: SPR.snap, idleAmp: 1.15, blinkEvery: 150, talkRate: 4.6 },
};
/** College Elon: a sweater over a collared shirt. */
export const ELON_COLLEGE: CharacterDesign = { ...ELON_TEEN, id: "elon-college", overlay: "sweater", overlayColor: C.suitNavy, overlayShade: C.suitNavyDark, shirt: C.shirtWhite, shirtShade: C.shirtWhiteShade, pants: C.brownCloth, build: 0.96 };
/** Elon working odd jobs: a boiler suit. */
export const ELON_WORK: CharacterDesign = { ...ELON_TEEN, id: "elon-work", shirt: C.steelBlue, shirtShade: C.suitNavyDark, pants: C.steelBlue, overlay: "apron", overlayColor: C.oliveCloth, overlayShade: "#555936" };

/** 1990s founder: thinning side part, oversized blue shirt, khakis. */
export const ELON_90S: CharacterDesign = {
  ...base,
  id: "elon-90s",
  kind: "adult",
  skin: C.skinPeach,
  iris: "green",
  hair: "sidepart",
  hairColor: C.hairBrownMid,
  hairShade: C.hairBrownMidShade,
  browColor: C.hairBrownMidShade,
  shirt: C.shirtBlue,
  shirtShade: C.shirtBlueShade,
  overlay: "none",
  collar: C.shirtBlue,
  pants: C.sandstone,
  accent: C.steel,
  build: 1.06,
  personality: { timing: SPR.snap, idleAmp: 1.2, blinkEvery: 130, talkRate: 4.9 },
};
/** 1999-2002 executive: a grey suit, no tie. */
export const ELON_EXEC: CharacterDesign = { ...ELON_90S, id: "elon-exec", shirt: C.shirtWhite, shirtShade: C.shirtWhiteShade, overlay: "suit", overlayColor: C.suitGrey, overlayShade: C.suitGreyDark, pants: C.suitGrey };
/** 2000s Elon: fuller swept hair, navy blazer over an open white shirt. */
export const ELON_00S: CharacterDesign = {
  ...ELON_90S,
  id: "elon-00s",
  hair: "swept",
  shirt: C.shirtWhite,
  shirtShade: C.shirtWhiteShade,
  collar: C.shirtWhite,
  overlay: "suit",
  overlayColor: C.suitNavy,
  overlayShade: C.suitNavyDark,
  pants: C.teeBlack,
  build: 1.1,
  personality: { timing: SPR.snap, idleAmp: 1.15, blinkEvery: 130, talkRate: 4.8 },
};
/** Elon in the factory years: a plain black tee. */
export const ELON_TEE: CharacterDesign = {
  ...ELON_00S,
  id: "elon-tee",
  overlay: "none",
  shirt: C.teeBlack,
  shirtShade: C.teeBlackShade,
  collar: C.teeBlack,
  pants: C.teeBlack,
  shoes: C.teeBlackShade,
  build: 1.14,
};
/** Elon today: swept brown hair, black tee, dark jacket. */
export const ELON: CharacterDesign = {
  ...ELON_TEE,
  id: "elon",
  overlay: "suit",
  overlayColor: C.suitCharcoal,
  overlayShade: C.suitCharcoalDark,
  build: 1.18,
  personality: { timing: SPR.snap, idleAmp: 1.1, blinkEvery: 120, talkRate: 4.7 },
};

export const KIMBAL: CharacterDesign = {
  ...base,
  id: "kimbal",
  kind: "adult",
  skin: C.skinPeach,
  iris: "brown",
  hair: "swoop",
  hairColor: C.hairDark,
  hairShade: C.hairDarkShade,
  browColor: C.hairDark,
  shirt: C.flannel,
  shirtShade: C.flannelDark,
  overlay: "none",
  collar: C.flannel,
  pants: C.evBlue,
  accent: C.brass,
  build: 0.98,
  personality: { timing: SPR.bouncy, idleAmp: 1.1, blinkEvery: 150, talkRate: 4.8 },
};

export const MOTHER: CharacterDesign = {
  ...base,
  id: "maye",
  kind: "adult",
  skin: C.skinPeach,
  iris: "blue",
  hair: "bob",
  hairColor: C.hairBlond,
  hairShade: "#B98A3E",
  browColor: "#B98A3E",
  shirt: C.coralBlouse,
  shirtShade: "#B95D52",
  overlay: "dress",
  overlayColor: C.teal,
  overlayShade: C.tealDark,
  pants: C.skinPeach[1],
  shoes: C.woodDark,
  build: 0.88,
  personality: { timing: SPR.settle, idleAmp: 0.9, blinkEvery: 170, talkRate: 4.4 },
};
export const FATHER: CharacterDesign = {
  ...base,
  id: "father",
  kind: "adult",
  skin: C.skinPeach,
  iris: "blue",
  hair: "sidepart",
  hairColor: C.hairBrown,
  hairShade: C.hairDarkShade,
  browColor: C.hairBrown,
  beard: { color: C.hairBrown, shade: C.hairDarkShade, style: "moustache" },
  shirt: C.shirtWhite,
  shirtShade: C.shirtWhiteShade,
  overlay: "vest",
  overlayColor: C.sandstone,
  overlayShade: C.sandstoneDark,
  pants: C.brownCloth,
  accent: C.steel,
  build: 1.08,
  personality: { timing: SPR.settle, idleAmp: 0.8, blinkEvery: 190, talkRate: 4 },
};

export const VANCE: CharacterDesign = {
  ...base,
  id: "vance",
  kind: "adult",
  skin: C.skinPeach,
  iris: "blue",
  hair: "short",
  hairColor: C.hairBrown,
  hairShade: C.hairDarkShade,
  browColor: C.hairBrown,
  beard: { color: C.hairBrown, shade: C.hairDarkShade, style: "full" },
  shirt: C.shirtWhite,
  shirtShade: C.shirtWhiteShade,
  overlay: "suit",
  overlayColor: C.suitBrown,
  overlayShade: C.suitBrownDark,
  pants: C.navyCloth,
  personality: { timing: SPR.gesture, idleAmp: 0.9, blinkEvery: 170, talkRate: 4.4 },
};

export const THIEL: CharacterDesign = {
  ...base,
  id: "thiel",
  kind: "adult",
  skin: C.skinPale,
  iris: "blue",
  hair: "short",
  hairColor: C.hairBrown,
  hairShade: C.hairDarkShade,
  browColor: C.hairBrown,
  shirt: C.shirtBlue,
  shirtShade: C.shirtBlueShade,
  overlay: "sweater",
  overlayColor: C.suitNavy,
  overlayShade: C.suitNavyDark,
  pants: C.greyCloth,
  build: 0.98,
  personality: { timing: SPR.settle, idleAmp: 0.6, blinkEvery: 220, talkRate: 4 },
};
export const LEVCHIN: CharacterDesign = {
  ...base,
  id: "levchin",
  kind: "adult",
  skin: C.skinPale,
  iris: "brown",
  hair: "spiky",
  hairColor: C.hairBlack,
  hairShade: C.hairBlackShade,
  browColor: C.hairBlack,
  shirt: C.hoodieGrey,
  shirtShade: C.greyCloth,
  overlay: "none",
  collar: C.hoodieGrey,
  pants: C.teeBlack,
  build: 0.92,
  personality: { timing: SPR.snap, idleAmp: 1.25, blinkEvery: 120, talkRate: 5 },
};

export const EBERHARD: CharacterDesign = {
  ...base,
  id: "eberhard",
  kind: "adult",
  skin: C.skinPale,
  iris: "blue",
  hair: "silver",
  hairColor: C.hairGrey,
  hairShade: C.hairGreyDark,
  browColor: C.hairGreyDark,
  glasses: { color: C.steelDark, shape: "square", size: 1.0, thick: 0.9 },
  shirt: C.shirtWhite,
  shirtShade: C.shirtWhiteShade,
  overlay: "vest",
  overlayColor: C.oliveCloth,
  overlayShade: "#555936",
  pants: C.brownCloth,
  build: 1.02,
  personality: { timing: SPR.gesture, idleAmp: 1.0, blinkEvery: 160, talkRate: 4.6 },
};
export const TARPENNING: CharacterDesign = {
  ...base,
  id: "tarpenning",
  kind: "adult",
  skin: C.skinPeach,
  iris: "brown",
  hair: "ring",
  hairColor: C.hairBrown,
  hairShade: C.hairDarkShade,
  browColor: C.hairBrown,
  beard: { color: C.hairGrey, shade: C.hairGreyDark, style: "full" },
  glasses: { color: C.frameDark, shape: "round", size: 1.0, thick: 1.0 },
  shirt: C.shirtBlue,
  shirtShade: C.shirtBlueShade,
  overlay: "none",
  collar: C.shirtBlue,
  pants: C.navyCloth,
  build: 1.06,
  personality: { timing: SPR.settle, idleAmp: 0.8, blinkEvery: 190, talkRate: 4.2 },
};

export const TRUMP: CharacterDesign = {
  ...base,
  id: "trump",
  kind: "adult",
  skin: C.skinWarm,
  iris: "blue",
  hair: "swoop",
  hairColor: C.hairBlondTrump,
  hairShade: C.hairBlondTrumpShade,
  browColor: C.hairBlondTrumpShade,
  shirt: C.shirtWhite,
  shirtShade: C.shirtWhiteShade,
  overlay: "suit",
  overlayColor: C.suitNavy,
  overlayShade: C.suitNavyDark,
  tie: C.tieRed,
  pants: C.suitNavy,
  accent: C.brass,
  build: 1.28,
  personality: { timing: SPR.heavy, idleAmp: 0.8, blinkEvery: 200, talkRate: 4.2 },
};

const ex = (id: string, o: Partial<CharacterDesign>): CharacterDesign => ({
  ...base,
  id,
  kind: "adult",
  skin: C.skinPeach,
  hair: "short",
  hairColor: C.hairBrown,
  hairShade: C.hairDarkShade,
  browColor: C.hairBrown,
  shirt: C.shirtWhite,
  shirtShade: C.shirtWhiteShade,
  overlay: "none",
  pants: C.navyCloth,
  personality: { timing: SPR.gesture, idleAmp: 1, blinkEvery: 170, talkRate: 4.5 },
  ...o,
});
const kex = (id: string, o: Partial<CharacterDesign>): CharacterDesign => ({ ...kidBase, id, eyeSize: 1.08, ...o });

/** Extras. */
export const EX = {
  russian1: ex("russian1", { skin: C.skinPale, hair: "silver", hairColor: C.hairGrey, hairShade: C.hairGreyDark, browColor: C.hairGreyDark, beard: { color: C.hairGrey, shade: C.hairGreyDark, style: "moustache" }, overlay: "suit", overlayColor: C.suitGrey, overlayShade: C.suitGreyDark, tie: C.tieBurgundy, pants: C.suitGrey, build: 1.25, personality: { timing: SPR.heavy, idleAmp: 0.7, blinkEvery: 200, talkRate: 4 } }),
  russian2: ex("russian2", { skin: C.skinPale, hair: "ring", hairColor: C.hairDark, hairShade: C.hairDarkShade, browColor: C.hairDark, glasses: { color: C.frameDark, shape: "square", size: 1, thick: 1.2 }, overlay: "suit", overlayColor: C.suitBrown, overlayShade: C.suitBrownDark, tie: C.tieNavy, pants: C.suitBrown, build: 1.1 }),
  russian3: ex("russian3", { skin: C.skinPale, hair: "short", hairColor: C.hairBlond, hairShade: "#B98A3E", browColor: "#B98A3E", overlay: "suit", overlayColor: C.suitCharcoal, overlayShade: C.suitCharcoalDark, tie: C.tieRed, pants: C.suitCharcoal }),
  doctor: ex("doctor", { skin: C.skinPale, hair: "silver", hairColor: C.hairGrey, hairShade: C.hairGreyDark, browColor: C.hairGreyDark, glasses: { color: C.steelDark, shape: "round", size: 1, thick: 0.9 }, overlay: "coat", overlayColor: C.shirtWhite, overlayShade: C.shirtWhiteShade, shirt: C.shirtBlue, shirtShade: C.shirtBlueShade, tie: C.tieNavy, personality: { timing: SPR.settle, idleAmp: 0.7, blinkEvery: 190, talkRate: 4 } }),
  nurse: ex("nurse", { skin: C.skinDeep, iris: "brown", hair: "bun", hairColor: C.hairBlack, hairShade: C.hairBlackShade, browColor: C.hairBlack, shirt: C.canal, shirtShade: C.canalDark, pants: C.canal, build: 0.9 }),
  friend: ex("friend", { skin: C.skinTan, hair: "swoop", hairColor: C.hairDark, hairShade: C.hairDarkShade, browColor: C.hairDark, overlay: "sweater", overlayColor: C.xmasRed, overlayShade: C.flannelDark }),
  wife: ex("wife", { hair: "bob", hairColor: C.hairDark, hairShade: C.hairDarkShade, browColor: C.hairDark, shirt: C.plum, shirtShade: "#4F2D46", overlay: "dress", overlayColor: C.plum, overlayShade: "#4F2D46", build: 0.86 }),
  board1: ex("board1", { skin: C.skinPale, hair: "ring", hairColor: C.hairGrey, hairShade: C.hairGreyDark, browColor: C.hairGreyDark, glasses: true, overlay: "suit", overlayColor: C.suitNavy, overlayShade: C.suitNavyDark, tie: C.tieGold, pants: C.suitNavy, build: 1.15 }),
  board2: ex("board2", { skin: C.skinDeep, iris: "brown", hair: "bald", overlay: "suit", overlayColor: C.suitBrown, overlayShade: C.suitBrownDark, tie: C.tieBurgundy, pants: C.suitBrown }),
  board3: ex("board3", { skin: C.skinTan, hair: "bob", hairColor: C.hairDark, hairShade: C.hairDarkShade, browColor: C.hairDark, overlay: "suit", overlayColor: C.suitCharcoal, overlayShade: C.suitCharcoalDark, pants: C.suitCharcoal, build: 0.9 }),
  shopkeeper: ex("shopkeeper", { skin: C.skinTan, hair: "ring", hairColor: C.hairDark, hairShade: C.hairDarkShade, browColor: C.hairDark, beard: { color: C.hairDark, shade: C.hairDarkShade, style: "moustache" }, overlay: "apron", overlayColor: C.shirtWhite, overlayShade: C.shirtWhiteShade, shirt: C.xmasRed, shirtShade: C.flannelDark, build: 1.25 }),
  shopkeeper2: ex("shopkeeper2", { skin: C.skinGold, hair: "bun", hairColor: C.hairBlack, hairShade: C.hairBlackShade, browColor: C.hairBlack, overlay: "apron", overlayColor: C.apronGreen, overlayShade: C.apronGreenDark, build: 0.9 }),
  investor1: ex("investor1", { overlay: "suit", overlayColor: C.suitGrey, overlayShade: C.suitGreyDark, tie: C.tieRed, pants: C.suitGrey, hair: "sidepart" }),
  investor2: ex("investor2", { skin: C.skinDeep, iris: "brown", hair: "short", hairColor: C.hairBlack, hairShade: C.hairBlackShade, browColor: C.hairBlack, glasses: true, overlay: "suit", overlayColor: C.suitNavy, overlayShade: C.suitNavyDark, tie: C.tieGold, pants: C.suitNavy }),
  engineer1: ex("engineer1", { skin: C.skinGold, hair: "short", hairColor: C.hairBlack, hairShade: C.hairBlackShade, browColor: C.hairBlack, glasses: true, shirt: C.shirtBlue, shirtShade: C.shirtBlueShade }),
  engineer2: ex("engineer2", { skin: C.skinTan, hair: "bun", hairColor: C.hairDark, hairShade: C.hairDarkShade, browColor: C.hairDark, shirt: C.coralBlouse, shirtShade: "#B95D52", build: 0.9 }),
  engineer3: ex("engineer3", { skin: C.skinPale, hair: "swoop", hairColor: C.hairAuburn, hairShade: C.hairAuburnDark, browColor: C.hairAuburnDark, beard: { color: C.hairAuburn, shade: C.hairAuburnDark, style: "full" }, overlay: "sweater", overlayColor: C.teal, overlayShade: C.tealDark }),
  engineer4: ex("engineer4", { skin: C.skinDeep, iris: "brown", hair: "short", hairColor: C.hairBlack, hairShade: C.hairBlackShade, browColor: C.hairBlack, shirt: C.mustard, shirtShade: "#A47A2E" }),
  worker1: ex("worker1", { skin: C.skinTan, hair: "short", hairColor: C.hairDark, hairShade: C.hairDarkShade, browColor: C.hairDark, shirt: C.hoodieGrey, shirtShade: C.greyCloth, overlay: "vest", overlayColor: C.hazard, overlayShade: "#B8952A", pants: C.teeBlack }),
  worker2: ex("worker2", { skin: C.skinDeep, iris: "brown", hair: "bald", shirt: C.navyCloth, shirtShade: C.suitNavyDark, overlay: "vest", overlayColor: C.robotOrange, overlayShade: C.robotOrangeDark, pants: C.teeBlack }),
  worker3: ex("worker3", { skin: C.skinPale, hair: "bun", hairColor: C.hairAuburn, hairShade: C.hairAuburnDark, browColor: C.hairAuburnDark, shirt: C.hoodieGrey, shirtShade: C.greyCloth, overlay: "vest", overlayColor: C.hazard, overlayShade: "#B8952A", pants: C.teeBlack, build: 0.9 }),
  trader1: ex("trader1", { overlay: "suit", overlayColor: C.suitNavy, overlayShade: C.suitNavyDark, tie: C.tieRed, pants: C.suitNavy, hair: "swoop" }),
  trader2: ex("trader2", { skin: C.skinTan, overlay: "vest", overlayColor: C.tickerRed, overlayShade: C.royalRed, shirt: C.shirtBlue, shirtShade: C.shirtBlueShade, hair: "short", hairColor: C.hairDark, hairShade: C.hairDarkShade }),
  trader3: ex("trader3", { skin: C.skinPale, hair: "ring", hairColor: C.hairGrey, hairShade: C.hairGreyDark, browColor: C.hairGreyDark, glasses: true, overlay: "suit", overlayColor: C.suitCharcoal, overlayShade: C.suitCharcoalDark, tie: C.tieGold, pants: C.suitCharcoal, build: 1.2 }),
  official: ex("official", { skin: C.skinPale, hair: "silver", hairColor: C.hairGrey, hairShade: C.hairGreyDark, browColor: C.hairGreyDark, glasses: true, overlay: "suit", overlayColor: C.suitCharcoal, overlayShade: C.suitCharcoalDark, tie: C.tieRed, pants: C.suitCharcoal }),
  official2: ex("official2", { skin: C.skinDeep, iris: "brown", hair: "bob", hairColor: C.hairBlack, hairShade: C.hairBlackShade, browColor: C.hairBlack, overlay: "suit", overlayColor: C.suitNavy, overlayShade: C.suitNavyDark, pants: C.suitNavy, build: 0.92 }),
  judge: ex("judge", { skin: C.skinPale, hair: "silver", hairColor: C.hairWhite, hairShade: C.hairWhiteShade, browColor: C.hairGrey, glasses: { color: C.steelDark, shape: "round", size: 1, thick: 0.9 }, overlay: "coat", overlayColor: C.teeBlack, overlayShade: C.teeBlackShade, shirt: C.shirtWhite, shirtShade: C.shirtWhiteShade, pants: C.teeBlack, build: 1.1 }),
  critic1: ex("critic1", { skin: C.skinTan, hair: "bob", hairColor: C.hairDark, hairShade: C.hairDarkShade, browColor: C.hairDark, overlay: "coat", overlayColor: C.oliveCloth, overlayShade: "#555936", build: 0.9 }),
  critic2: ex("critic2", { skin: C.skinPale, hair: "spiky", hairColor: C.hairAuburn, hairShade: C.hairAuburnDark, browColor: C.hairAuburnDark, glasses: true, overlay: "sweater", overlayColor: C.plum, overlayShade: "#4F2D46" }),
  astro1: ex("astro1", { skin: C.skinPale, hair: "short", hairColor: C.hairBrown, hairShade: C.hairDarkShade, browColor: C.hairBrown, shirt: C.shirtWhite, shirtShade: C.shirtWhiteShade, overlay: "suit", overlayColor: C.rocketWhite, overlayShade: C.rocketShade, pants: C.rocketWhite, shoes: C.interstage, build: 1.1 }),
  astro2: ex("astro2", { skin: C.skinPeach, hair: "bald", shirt: C.shirtWhite, shirtShade: C.shirtWhiteShade, overlay: "suit", overlayColor: C.rocketWhite, overlayShade: C.rocketShade, pants: C.rocketWhite, shoes: C.interstage, build: 1.12 }),
  buyer1: ex("buyer1", { skin: C.skinGold, hair: "bob", hairColor: C.hairBlack, hairShade: C.hairBlackShade, browColor: C.hairBlack, shirt: C.mustard, shirtShade: "#A47A2E", build: 0.9 }),
  buyer2: ex("buyer2", { skin: C.skinDeep, iris: "brown", hair: "braids", hairColor: C.hairBlack, hairShade: C.hairBlackShade, browColor: C.hairBlack, shirt: C.teal, shirtShade: C.tealDark, build: 0.9 }),
  buyer3: ex("buyer3", { skin: C.skinPale, hair: "short", hairColor: C.hairBlond, hairShade: "#B98A3E", browColor: "#B98A3E", overlay: "sweater", overlayColor: C.sage, overlayShade: C.apronGreenDark }),
  buyer4: ex("buyer4", { skin: C.skinTan, hair: "ring", hairColor: C.hairGrey, hairShade: C.hairGreyDark, browColor: C.hairGreyDark, beard: { color: C.hairGrey, shade: C.hairGreyDark, style: "full" }, overlay: "coat", overlayColor: C.brownCloth, overlayShade: C.suitBrownDark, build: 1.15 }),
  bully1: kex("bully1", { hair: "spiky", hairColor: C.hairBlond, hairShade: "#B98A3E", browColor: "#B98A3E", shirt: C.shirtWhite, shirtShade: C.shirtWhiteShade, tie: C.tieNavy, build: 1.25, eyeSize: 1.0 }),
  bully2: kex("bully2", { skin: C.skinWarm, hair: "short", hairColor: C.hairAuburn, hairShade: C.hairAuburnDark, browColor: C.hairAuburnDark, tie: C.tieNavy, build: 1.18, eyeSize: 1.0 }),
  kid1: kex("kid1", { skin: C.skinDeep, iris: "brown", hair: "short", hairColor: C.hairBlack, hairShade: C.hairBlackShade, browColor: C.hairBlack, tie: C.tieNavy, overlay: "sweater", overlayColor: C.royalRed, overlayShade: C.lacquer }),
  kid2: kex("kid2", { skin: C.skinTan, hair: "spiky", hairColor: C.hairDark, hairShade: C.hairDarkShade, browColor: C.hairDark, tie: C.tieNavy }),
};
