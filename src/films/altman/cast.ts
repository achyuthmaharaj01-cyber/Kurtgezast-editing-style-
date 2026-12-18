// Cast for "The Entire History of Sam Altman" (documentary caricatures in the soft-diorama style).
// Sam's signatures across ages: a slight build, short brown hair, very large green eyes and a
// steady, intense stare.
// - 8: a striped tee;
// - 17: a school blazer;
// - 19 to 23 (Loopt): two popped polo collars, the look he wore on the 2008 keynote stage;
// - YC: a plain grey tee;
// - OpenAI: a navy crew-neck sweater over a tee, jeans.
// Real-world mannerisms go into the acting (see films/altman/PLAN.md): he speaks softly and fast,
// holds a long stare, thinks with a hand on his chin, keeps a small calm smile and opens both
// hands when he explains.
import { C, SPR } from "../../style/tokens";
import { CharacterDesign } from "../../components/character/types";
import { ELON, THIEL, TRUMP } from "../elon/cast";

export { ELON, THIEL, TRUMP };

const base = { iris: "green" as const, shoes: C.shoe, nose: true };
const calm = { timing: SPR.gesture, idleAmp: 0.75, blinkEvery: 260, talkRate: 5.0 };

/** Sam at 8 in Clayton. */
export const SAM_KID: CharacterDesign = {
  ...base,
  id: "sam-kid",
  kind: "child",
  skin: C.skinPeach,
  hair: "short",
  hairColor: C.hairBrownMid,
  hairShade: C.hairBrownMidShade,
  browColor: C.hairBrownMidShade,
  nose: false,
  shirt: C.teal,
  shirtShade: C.tealDark,
  overlay: "none",
  collar: C.teal,
  pants: C.evBlue,
  socks: C.shirtWhite,
  accent: C.steel,
  eyeSize: 1.18,
  personality: { timing: SPR.gesture, idleAmp: 0.9, blinkEvery: 220, talkRate: 4.4 },
};

/** Sam at 17: a prep-school blazer. */
export const SAM_TEEN: CharacterDesign = {
  ...base,
  id: "sam-teen",
  kind: "adult",
  skin: C.skinPeach,
  hair: "sidepart",
  hairColor: C.hairBrownMid,
  hairShade: C.hairBrownMidShade,
  browColor: C.hairBrownMidShade,
  shirt: C.shirtWhite,
  shirtShade: C.shirtWhiteShade,
  overlay: "suit",
  overlayColor: C.suitNavy,
  overlayShade: C.suitNavyDark,
  tie: C.tieBurgundy,
  pants: C.greyCloth,
  accent: C.brass,
  build: 0.84,
  eyeSize: 1.06,
  personality: { ...calm, idleAmp: 0.85, blinkEvery: 220 },
};

/** Sam at 19 to 26 (Stanford, Loopt): two popped polo collars and jeans. */
export const SAM_LOOPT: CharacterDesign = {
  ...SAM_TEEN,
  id: "sam-loopt",
  hair: "short",
  shirt: C.coralBlouse,
  shirtShade: "#B95D52",
  overlay: "none",
  tie: undefined,
  collar: C.coralBlouse,
  popped: [C.coralBlouse, C.sage],
  pants: C.evBlue,
  shoes: C.shirtWhiteShade,
  build: 0.86,
  personality: { ...calm, idleAmp: 1.0, talkRate: 5.4 },
};
/** Sam at Stanford: a hoodie, before the polos. */
export const SAM_STANFORD: CharacterDesign = { ...SAM_LOOPT, id: "sam-stanford", popped: undefined, shirt: C.hoodieGrey, shirtShade: C.greyCloth, collar: C.hoodieGrey };

/** Sam at Y Combinator: a plain grey tee. */
export const SAM_YC: CharacterDesign = {
  ...SAM_LOOPT,
  id: "sam-yc",
  popped: undefined,
  shirt: C.teeCharcoal,
  shirtShade: C.teeCharcoalShade,
  collar: C.teeCharcoal,
  pants: C.evBlue,
  shoes: C.shoe,
  build: 0.9,
  personality: calm,
};

/** Sam at OpenAI: a navy crew-neck sweater over a tee, jeans. */
export const SAM: CharacterDesign = {
  ...SAM_YC,
  id: "sam",
  shirt: C.shirtWhite,
  shirtShade: C.shirtWhiteShade,
  collar: undefined,
  overlay: "sweater",
  overlayColor: C.suitNavy,
  overlayShade: C.suitNavyDark,
  pants: C.evBlue,
  build: 0.92,
  personality: calm,
};

const ad = (id: string, o: Partial<CharacterDesign>): CharacterDesign => ({
  ...base,
  iris: "brown",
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

/** Connie, a dermatologist: auburn bob, white coat. */
export const CONNIE = ad("connie", { iris: "green", hair: "bob", hairColor: C.hairAuburn, hairShade: C.hairAuburnDark, browColor: C.hairAuburnDark, shirt: C.coralBlouse, shirtShade: "#B95D52", overlay: "coat", overlayColor: C.shirtWhite, overlayShade: C.shirtWhiteShade, pants: C.navyCloth, build: 0.86, personality: { timing: SPR.settle, idleAmp: 0.85, blinkEvery: 180, talkRate: 4.4 } });
/** Jerry, a real-estate broker: short grey hair, glasses, cardigan. */
export const JERRY = ad("jerry", { iris: "blue", hair: "sidepart", hairColor: C.hairGrey, hairShade: C.hairGreyDark, browColor: C.hairGreyDark, glasses: { color: C.frameDark, shape: "square", size: 1, thick: 1 }, shirt: C.shirtBlue, shirtShade: C.shirtBlueShade, overlay: "sweater", overlayColor: C.brownCloth, overlayShade: C.suitBrownDark, pants: C.sandstoneDark, build: 1.06, personality: { timing: SPR.settle, idleAmp: 0.9, blinkEvery: 190, talkRate: 4.2 } });
/** Jack Altman: brown hair, short beard, quarter-zip. */
export const JACK = ad("jack", { iris: "green", hair: "swoop", hairColor: C.hairBrownMid, hairShade: C.hairBrownMidShade, browColor: C.hairBrownMidShade, beard: { color: C.hairBrownMid, shade: C.hairBrownMidShade, style: "full" }, shirt: C.sage, shirtShade: C.apronGreenDark, collar: C.sage, pants: C.evBlue, build: 0.98, personality: { timing: SPR.bouncy, idleAmp: 1.1, blinkEvery: 160, talkRate: 4.8 } });
/** Paul Graham: thinning grey hair, a polo. */
export const GRAHAM = ad("graham", { iris: "blue", skin: C.skinPale, hair: "ring", hairColor: C.hairGrey, hairShade: C.hairGreyDark, browColor: C.hairGreyDark, shirt: C.mustard, shirtShade: "#A47A2E", collar: C.mustard, pants: C.sandstone, build: 1.02, personality: { timing: SPR.settle, idleAmp: 0.8, blinkEvery: 200, talkRate: 4.3 } });
/** Greg Brockman: short dark hair, slim, a plain dark tee. */
export const BROCKMAN = ad("brockman", { hair: "short", hairColor: C.hairDark, hairShade: C.hairDarkShade, browColor: C.hairDark, shirt: C.teeBlack, shirtShade: C.teeBlackShade, collar: C.teeBlack, pants: C.greyCloth, build: 0.86, personality: { timing: SPR.snap, idleAmp: 1.2, blinkEvery: 130, talkRate: 5.2 } });
/** Ilya Sutskever: bald crown with dark hair at the sides, stubble, dark shirt. */
export const ILYA = ad("ilya", { skin: C.skinPale, hair: "ring", hairColor: C.hairDark, hairShade: C.hairDarkShade, browColor: C.hairDark, shirt: C.suitCharcoal, shirtShade: C.suitCharcoalDark, collar: C.suitCharcoal, pants: C.teeBlack, build: 0.98, personality: { timing: SPR.settle, idleAmp: 0.7, blinkEvery: 240, talkRate: 4.1 } });
/** Satya Nadella: bald, glasses, short grey beard, navy jacket. */
export const NADELLA = ad("nadella", { skin: C.skinTan, hair: "bald", glasses: { color: C.frameDark, shape: "square", size: 1.05, thick: 0.9 }, beard: { color: C.hairSalt, shade: C.hairSaltShade, style: "full" }, shirt: C.shirtWhite, shirtShade: C.shirtWhiteShade, overlay: "suit", overlayColor: C.suitNavy, overlayShade: C.suitNavyDark, pants: C.suitNavy, build: 1.0, personality: { timing: SPR.settle, idleAmp: 0.8, blinkEvery: 200, talkRate: 4.3 } });
/** Larry Ellison: short grey hair, tan, black suit. */
export const ELLISON = ad("ellison", { skin: C.skinWarm, iris: "blue", hair: "sidepart", hairColor: C.hairSalt, hairShade: C.hairSaltShade, browColor: C.hairSaltShade, shirt: C.teeBlack, shirtShade: C.teeBlackShade, collar: C.teeBlack, overlay: "suit", overlayColor: C.suitCharcoal, overlayShade: C.suitCharcoalDark, pants: C.suitCharcoal, build: 1.04, personality: { timing: SPR.settle, idleAmp: 0.8, blinkEvery: 200, talkRate: 4.3 } });
/** Masayoshi Son: bald, small build, dark suit. */
export const SON = ad("son", { skin: C.skinGold, hair: "bald", shirt: C.shirtWhite, shirtShade: C.shirtWhiteShade, overlay: "suit", overlayColor: C.suitNavy, overlayShade: C.suitNavyDark, tie: C.tieNavy, pants: C.suitNavy, build: 0.9, personality: { timing: SPR.bouncy, idleAmp: 1.1, blinkEvery: 170, talkRate: 4.6 } });
/** Jony Ive: shaved head, grey stubble beard, dark tee. */
export const IVE = ad("ive", { skin: C.skinPale, iris: "blue", hair: "bald", beard: { color: C.hairGrey, shade: C.hairGreyDark, style: "full" }, shirt: C.teeCharcoal, shirtShade: C.teeCharcoalShade, collar: C.teeCharcoal, pants: C.teeBlack, build: 1.12, personality: { timing: SPR.settle, idleAmp: 0.7, blinkEvery: 230, talkRate: 4 } });
/** Jan Leike: light-brown hair, beard, hoodie. */
export const LEIKE = ad("leike", { skin: C.skinPale, iris: "blue", hair: "swoop", hairColor: C.hairLightBrown, hairShade: C.hairLightBrownShade, browColor: C.hairLightBrownShade, beard: { color: C.hairLightBrown, shade: C.hairLightBrownShade, style: "full" }, shirt: C.hoodieGrey, shirtShade: C.greyCloth, collar: C.hoodieGrey, pants: C.evBlue });
/** Mira Murati: long dark hair, dark blazer. */
export const MURATI = ad("murati", { hair: "braids", hairColor: C.hairDark, hairShade: C.hairDarkShade, browColor: C.hairDark, shirt: C.shirtWhite, shirtShade: C.shirtWhiteShade, overlay: "suit", overlayColor: C.teeBlack, overlayShade: C.teeBlackShade, pants: C.teeBlack, build: 0.86, personality: { timing: SPR.settle, idleAmp: 0.8, blinkEvery: 200, talkRate: 4.3 } });
/** Scarlett Johansson: blonde bob, dark dress. */
export const JOHANSSON = ad("johansson", { iris: "green", hair: "bob", hairColor: C.hairBlond, hairShade: "#B98A3E", browColor: "#B98A3E", shirt: C.teeBlack, shirtShade: C.teeBlackShade, overlay: "dress", overlayColor: C.lacquer, overlayShade: C.royalRed, pants: C.skinPeach[1], shoes: C.teeBlack, build: 0.84, personality: { timing: SPR.settle, idleAmp: 0.8, blinkEvery: 200, talkRate: 4.3 } });

/** Extras. */
export const AX = {
  board1: ad("ab1", { skin: C.skinPale, iris: "blue", hair: "bob", hairColor: C.hairBlond, hairShade: "#B98A3E", browColor: "#B98A3E", overlay: "suit", overlayColor: C.suitGrey, overlayShade: C.suitGreyDark, pants: C.suitGrey, build: 0.88 }),
  board2: ad("ab2", { skin: C.skinPale, hair: "sidepart", hairColor: C.hairDark, hairShade: C.hairDarkShade, browColor: C.hairDark, glasses: true, shirt: C.shirtBlue, shirtShade: C.shirtBlueShade, collar: C.shirtBlue }),
  board3: ad("ab3", { skin: C.skinTan, hair: "bun", hairColor: C.hairBlack, hairShade: C.hairBlackShade, browColor: C.hairBlack, overlay: "sweater", overlayColor: C.plum, overlayShade: "#4F2D46", build: 0.88 }),
  exec1: ad("ae1", { skin: C.skinPale, hair: "silver", hairColor: C.hairGrey, hairShade: C.hairGreyDark, browColor: C.hairGreyDark, overlay: "suit", overlayColor: C.suitCharcoal, overlayShade: C.suitCharcoalDark, tie: C.tieRed, pants: C.suitCharcoal, build: 1.22, personality: { timing: SPR.heavy, idleAmp: 0.7, blinkEvery: 200, talkRate: 4 } }),
  exec2: ad("ae2", { skin: C.skinDeep, hair: "bald", overlay: "suit", overlayColor: C.suitBrown, overlayShade: C.suitBrownDark, tie: C.tieGold, pants: C.suitBrown, build: 1.14 }),
  exec3: ad("ae3", { skin: C.skinPale, hair: "ring", hairColor: C.hairGrey, hairShade: C.hairGreyDark, browColor: C.hairGreyDark, glasses: true, beard: { color: C.hairGrey, shade: C.hairGreyDark, style: "moustache" }, overlay: "suit", overlayColor: C.suitNavy, overlayShade: C.suitNavyDark, tie: C.tieBurgundy, pants: C.suitNavy, build: 1.18 }),
  founder1: ad("af1", { skin: C.skinGold, hair: "short", hairColor: C.hairBlack, hairShade: C.hairBlackShade, browColor: C.hairBlack, glasses: true, shirt: C.shirtBlue, shirtShade: C.shirtBlueShade, collar: C.shirtBlue }),
  founder2: ad("af2", { skin: C.skinTan, hair: "bun", hairColor: C.hairDark, hairShade: C.hairDarkShade, browColor: C.hairDark, shirt: C.mustard, shirtShade: "#A47A2E", build: 0.88 }),
  founder3: ad("af3", { skin: C.skinPale, iris: "blue", hair: "spiky", hairColor: C.hairAuburn, hairShade: C.hairAuburnDark, browColor: C.hairAuburnDark, shirt: C.hoodieGrey, shirtShade: C.greyCloth }),
  founder4: ad("af4", { skin: C.skinDeep, hair: "short", hairColor: C.hairBlack, hairShade: C.hairBlackShade, browColor: C.hairBlack, shirt: C.teal, shirtShade: C.tealDark }),
  scientist1: ad("as1", { skin: C.skinPale, hair: "silver", hairColor: C.hairWhite, hairShade: C.hairWhiteShade, browColor: C.hairGrey, glasses: { color: C.steelDark, shape: "round", size: 1, thick: 0.9 }, beard: { color: C.hairWhite, shade: C.hairWhiteShade, style: "full" }, overlay: "coat", overlayColor: C.shirtWhite, overlayShade: C.shirtWhiteShade, shirt: C.shirtBlue, shirtShade: C.shirtBlueShade }),
  scientist2: ad("as2", { skin: C.skinGold, hair: "bob", hairColor: C.hairBlack, hairShade: C.hairBlackShade, browColor: C.hairBlack, glasses: true, overlay: "coat", overlayColor: C.shirtWhite, overlayShade: C.shirtWhiteShade, shirt: C.coralBlouse, shirtShade: "#B95D52", build: 0.88 }),
  student1: ad("ast1", { skin: C.skinDeep, hair: "short", hairColor: C.hairBlack, hairShade: C.hairBlackShade, browColor: C.hairBlack, overlay: "suit", overlayColor: C.suitNavy, overlayShade: C.suitNavyDark, tie: C.tieBurgundy, pants: C.greyCloth, build: 0.86 }),
  student2: ad("ast2", { skin: C.skinPale, iris: "blue", hair: "bob", hairColor: C.hairBlond, hairShade: "#B98A3E", browColor: "#B98A3E", overlay: "suit", overlayColor: C.suitNavy, overlayShade: C.suitNavyDark, tie: C.tieBurgundy, pants: C.greyCloth, build: 0.82 }),
  student3: ad("ast3", { skin: C.skinTan, hair: "spiky", hairColor: C.hairDark, hairShade: C.hairDarkShade, browColor: C.hairDark, overlay: "suit", overlayColor: C.suitNavy, overlayShade: C.suitNavyDark, tie: C.tieBurgundy, pants: C.greyCloth, build: 0.86 }),
  kid1: { ...SAM_KID, id: "ak1", skin: C.skinTan, iris: "brown" as const, hairColor: C.hairDark, hairShade: C.hairDarkShade, browColor: C.hairDark, shirt: C.mustard, shirtShade: "#A47A2E", collar: C.mustard },
  kid2: { ...SAM_KID, id: "ak2", hair: "bob" as const, hairColor: C.hairAuburn, hairShade: C.hairAuburnDark, browColor: C.hairAuburnDark, shirt: C.coralBlouse, shirtShade: "#B95D52", collar: C.coralBlouse },
  kid3: { ...SAM_KID, id: "ak3", hair: "spiky" as const, hairColor: C.hairBlond, hairShade: "#B98A3E", browColor: "#B98A3E", shirt: C.sage, shirtShade: C.apronGreenDark, collar: C.sage, eyeSize: 1.1 },
  user1: ad("au1", { skin: C.skinGold, hair: "bob", hairColor: C.hairBlack, hairShade: C.hairBlackShade, browColor: C.hairBlack, shirt: C.teal, shirtShade: C.tealDark, build: 0.88 }),
  user2: ad("au2", { skin: C.skinDeep, hair: "braids", hairColor: C.hairBlack, hairShade: C.hairBlackShade, browColor: C.hairBlack, shirt: C.mustard, shirtShade: "#A47A2E", build: 0.88 }),
  user3: ad("au3", { skin: C.skinPale, iris: "blue", hair: "sidepart", hairColor: C.hairBlond, hairShade: "#B98A3E", browColor: "#B98A3E", overlay: "sweater", overlayColor: C.sage, overlayShade: C.apronGreenDark }),
  judge: ad("aj", { skin: C.skinDeep, hair: "silver", hairColor: C.hairWhite, hairShade: C.hairWhiteShade, browColor: C.hairGrey, glasses: { color: C.steelDark, shape: "round", size: 1, thick: 0.9 }, overlay: "coat", overlayColor: C.teeBlack, overlayShade: C.teeBlackShade, pants: C.teeBlack, build: 1.06 }),
};
