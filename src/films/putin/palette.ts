// Colour tokens for the Putin film: the locked chapter palettes from films/putin/BIBLE.md §2
// plus the rig and prop colours. Scenes take colours from here, never raw hex.

export const P = {
  // rig
  sclera: "#F7F3EA",
  pupil: "#1B1D24",
  mouth: "#5A2F2A",
  ink: "#1F1B22",
  glasses: "#2B2A30",
  contact: "#0E0C14",
  brass: "#C9A227",
  woodDark: "#4E3A30",
  wood: "#8A5E3E",
  woodLight: "#A87650",
  paper: "#F4EEDF",
  paperShade: "#DCD3BF",
  stampRed: "#B0302C",
  chalkboard: "#2F4A3F",
  chalk: "#EDEBE2",
  phone: "#1E1D22",
  white: "#FFFFFF",
  black: "#000000",
  calloutLight: "#FFFFFF",
  calloutDark: "#26262C",

  // skin [light, mid, shadow]
  skinPale: ["#F6D5BE", "#EEC2A6", "#D49F82"] as [string, string, string],
  skinFair: ["#F2C7A6", "#E6B08D", "#C68D6C"] as [string, string, string],
  skinRuddy: ["#F0BC9C", "#E2A383", "#C27F62"] as [string, string, string],
  skinOlive: ["#E2B48E", "#CF9C74", "#AA7853"] as [string, string, string],

  // hair
  hairSandy: "#C7A46E",
  hairSandyShade: "#A78550",
  hairSandyGrey: "#B9AA8E",
  hairGrey: "#B8B4AC",
  hairWhite: "#EDEAE4",
  hairDark: "#3A2C25",
  hairBrown: "#6B4A33",

  // irises
  irisGreyBlue: "#7F97AE",
  irisBlue: "#5E86B8",
  irisBrown: "#6B4630",

  // cloth
  charcoal: "#3B3E47",
  navy: "#283A5C",
  nearBlack: "#24262D",
  grey: "#7C8088",
  greyLight: "#A3A6AC",
  brown: "#6E4E3A",
  olive: "#6B6A45",
  khaki: "#8C7A55",
  maroon: "#7A2E34",
  burgundy: "#7B2233",
  steelTie: "#5C7593",
  paleBlueShirt: "#CFE0EE",
  shirt: "#EFEBE3",
  pioneerRed: "#C2392F",
  giWhite: "#F1EEE6",
  beltBlue: "#3D5A80",
  shoe: "#2A2524",
  shoeBrown: "#5A3B2A",
  polo: "#202227",

  // flags (simple map-pin flags only)
  flagRed: "#C8312B",
  flagWhite: "#F5F5F2",
  flagBlue: "#1F4FA3",
  flagYellow: "#F2C230",
  flagBlack: "#1E1E1E",
  flagGold: "#E6B422",
  flagGreen: "#3C8D4E",
  flagUkrBlue: "#2F6FB0",
  flagUkrYellow: "#F5D547",
  flagFinBlue: "#1F4E9E",
  flagSweBlue: "#2C68A8",
  flagSweYellow: "#F3C522",
  flagChinaRed: "#D2302A",

  // globe
  ocean: "#16224A",
  oceanDeep: "#0E1638",
  land: "#3E5A7A",
  landLit: "#5B7FA6",
  russia: "#C99A4A",
  russiaEdge: "#E9C46A",
  border: "#2A3D5C",
  atmosphere: "#6FA0E0",
  star: "#F4EBD9",
};

/** Locked chapter palettes (index = chapter in CHAPTERS order of storyboard.py). */
export const CH = {
  hook: { indigo: "#0E1430", indigo2: "#26346B", peri: "#5B6BB0", gold: "#E9C46A", cream: "#F4EBD9", red: "#B0413E" },
  origin: { cream: "#F2E3C6", amber: "#E0A458", wood: "#9C6B3E", slate: "#6F7F95", frost: "#C9D3DE", red: "#A33B33" },
  dresden: { steel: "#3E4A5C", slate: "#6B7A8F", overcast: "#A9B4C2", charcoal: "#1E2330", ember: "#D9572B", crimson: "#8E1E1E" },
  identity: { grey: "#8A939E", ochre: "#E6C97A", mint: "#9EC5B8", navy: "#3D5A80", paper: "#F1E9DA", red: "#C0504D" },
  setback: { asphalt: "#5A5550", orange: "#C8763B", sodium: "#E2B04A", night: "#2F3A4A", concrete: "#A8A29A", red: "#8F2D2D" },
  understood: { charcoal: "#1C1A22", crimson: "#9E2A2B", ember: "#E07A3F", tv: "#2B3E6B", gold: "#D9B45A", cream: "#EDE6DA" },
  business: { crude: "#1F1B16", gold: "#D9A441", champagne: "#F0D58C", green: "#2E5E4E", mahogany: "#7A4E2D", cream: "#F7F1E3" },
  moat: { sea: "#22313F", steel: "#4F6D7A", fog: "#A7B8C4", static: "#D6D2C4", alarm: "#C24B3A", candle: "#F2C14E" },
  global: { navy: "#1D2D50", blue: "#4A6FA5", marble: "#E8E4DA", red: "#B23A48", green: "#6B8F71", brass: "#C9A227" },
  midroll: { brown: "#3B2F2A", leather: "#8C5A3C", sand: "#E7CFA0", cream: "#F6EEDC", blue: "#4A6FA5", red: "#C0504D" },
  rupture: { snow: "#F4F6F8", ice: "#B9C6D3", dusk: "#3C4F76", flame: "#F2D16B", blue: "#2F6FB0", crimson: "#9B2226" },
  crisis: { charcoal: "#1B1B1F", ash: "#3A3A40", burnt: "#C1440E", ember: "#F28C28", khaki: "#7D8471", red: "#9E1B1B" },
  today: { slate: "#2E3440", steel: "#4C566A", frost: "#D8DEE9", blueGrey: "#88A0B8", red: "#BF616A", lamp: "#EBCB8B" },
  legacy: { court: "#3B5B7A", courtLight: "#D5DEE7", ink: "#2B2B2B", paper: "#F1EFEA", red: "#A4161A", gold: "#E9C46A" },
  reflect: { peach: "#FBE3C3", rose: "#F6C6C7", lavender: "#CBB7E4", sky: "#A9D6E5", sun: "#F4D35E", night: "#2E3B55" },
};
