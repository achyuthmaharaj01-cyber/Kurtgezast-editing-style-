// Style tokens sampled from the reference clips (see docs/DESIGN_BIBLE.md §2).
// Scenes must use these tokens only: never a raw hex inside a scene.

export const FPS = 60;
export const W = 1920;
export const H = 1080;

export const C = {
  ink: "#1F1511",
  inkSoft: "#3A2A22",

  // skin families: [light, mid, shadow, crease]
  skinPeach: ["#F2B48A", "#E6A07A", "#C98563", "#9E6449"],
  skinWarm: ["#EEA06E", "#DE9064", "#BF7552", "#93583F"],
  skinTan: ["#D99A6C", "#C4855A", "#A26A46", "#7A4C33"],
  skinDeep: ["#9C6646", "#87553A", "#6C422C", "#4E2E1F"],
  skinPale: ["#F6CDB0", "#EDB898", "#D49C7C", "#A97A5E"],

  sclera: "#F6F1E8",
  scleraShade: "#DCD3C6",
  irisBlue: "#6E86A6",
  irisBlueRing: "#4C5F7A",
  irisBrown: "#6B4630",
  irisBrownRing: "#43291B",
  irisGreen: "#6F8F6A",
  irisGreenRing: "#44603F",
  spec: "#FFFFFF",

  hairDark: "#2E2019",
  hairBrown: "#4A3022",
  hairAuburn: "#9A4E2C",
  hairAuburnDark: "#713519",
  hairGrey: "#B9B4AC",
  hairGreyDark: "#8E8880",
  hairBlond: "#D9A85A",

  // interiors
  wallCream: "#D8C9A6",
  wallCreamDark: "#B5AA8B",
  wallPlankSeam: "#A89A7A",
  wainscot: "#765138",
  wainscotDark: "#5E3F2B",
  wood: "#8A5E3E",
  woodLight: "#A87650",
  woodDark: "#4E3A30",
  woodDeep: "#3A2520",
  floor: "#725338",
  floorDark: "#5A4029",
  rugRed: "#7E2F2A",
  rugGold: "#C9A04E",

  slate: "#525051",
  slateDark: "#4A4C51",
  slateBlue: "#5B6176",

  // exteriors
  skyDayTop: "#8FB0D2",
  skyDayBottom: "#C9D8E2",
  cloud: "#F3F1EC",
  cloudShade: "#D9DEE4",
  mtnFar: "#A9B8CC",
  mtnFarShade: "#95A7BF",
  snow: "#E9EEF3",
  hill: "#83968F",
  hillShade: "#6F857D",
  pine: "#425C47",
  pineLight: "#56755A",
  pineDark: "#34493A",
  grass: "#7E8C5E",
  grassLight: "#94A06C",
  grassDark: "#5F6B45",
  dirt: "#A08560",
  stone: "#B9AE9C",
  stoneDark: "#9A8F7E",

  timberWhite: "#E8DEC9",
  timberWhiteShade: "#CFC3AA",
  timberBeam: "#5C3E2C",
  roofRed: "#9A4A3A",
  roofRedDark: "#7A372C",
  roofSlate: "#5E6474",

  // night
  nightTop: "#141A38",
  nightMid: "#202550",
  nightBottom: "#3A3F6E",
  moon: "#F4EBCF",
  moonShade: "#DCCFAE",
  windowWarm: "#F2B868",
  windowGlow: "#FFD48A",
  star: "#FFF6DC",

  // cloth
  parchment: "#F6E3CA",
  parchmentShade: "#D9CAB3",
  cream: "#EFDDBE",
  royalRed: "#8B2E29",
  brick: "#9E4830",
  mustard: "#C9973E",
  teal: "#3F7A78",
  tealDark: "#2F5F5D",
  sage: "#7E9A6A",
  apronGreen: "#5C7A4E",
  apronGreenDark: "#475F3C",
  navyCloth: "#34405E",
  plum: "#6A3E5E",
  brownCloth: "#6E5038",
  greyCloth: "#7D7A76",
  sock: "#827874",
  shoe: "#3A2A22",

  // metals & accents
  brass: "#C9A04E",
  brassLight: "#E9C979",
  brassDark: "#8E6B2C",
  steel: "#A7AEB4",
  steelDark: "#737B82",
  fire: "#E05927",
  fireCore: "#F7C46A",
  glowWarm: "#FFD48A",
  magicTeal: "#7FE3C9",

  label: "#FBF6EC",
  vignette: "#0E0B10",
} as const;

export type SkinFamily = readonly [string, string, string, string];

// Spring presets (Remotion spring config) — bible §10
export const SPR = {
  snap: { damping: 14, stiffness: 170, mass: 1 },
  gesture: { damping: 12, stiffness: 110, mass: 1 },
  bouncy: { damping: 9, stiffness: 140, mass: 0.9 },
  heavy: { damping: 20, stiffness: 80, mass: 1.2 },
  settle: { damping: 18, stiffness: 120, mass: 1 },
} as const;

export const FONT = "'NunitoK', 'Nunito', 'Inter', sans-serif";
