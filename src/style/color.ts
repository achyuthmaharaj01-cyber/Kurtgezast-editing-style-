/**
 * Colour helpers in CIE Lab (D65), so shading follows the reference rule:
 * shadows are the SAME hue, darker in L*, with a tiny hue shift (AUDIT.md §2).
 *
 * Use these instead of opacity-black overlays or CSS `filter: brightness()`.
 * All outputs are clamped so they can never reach pure #000 or #FFF.
 */

export type Lab = { L: number; a: number; b: number };
export type LCh = { L: number; C: number; h: number };

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

// ---------- sRGB <-> Lab ----------

const srgbToLinear = (c: number) => {
  const v = c / 255;
  return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
};
const linearToSrgb = (v: number) => {
  const c = v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055;
  return clamp(Math.round(c * 255), 0, 255);
};

const Xn = 0.95047;
const Yn = 1.0;
const Zn = 1.08883;
const f = (t: number) => (t > 216 / 24389 ? Math.cbrt(t) : (24389 / 27 * t + 16) / 116);
const fInv = (t: number) => (t ** 3 > 216 / 24389 ? t ** 3 : (116 * t - 16) / (24389 / 27));

export function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16)) as [number, number, number];
}

export function rgbToHex(r: number, g: number, b: number): string {
  return "#" + [r, g, b].map((v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, "0")).join("").toUpperCase();
}

export function hexToLab(hex: string): Lab {
  const [r, g, b] = hexToRgb(hex).map(srgbToLinear);
  const X = 0.4124564 * r + 0.3575761 * g + 0.1804375 * b;
  const Y = 0.2126729 * r + 0.7151522 * g + 0.072175 * b;
  const Z = 0.0193339 * r + 0.119192 * g + 0.9503041 * b;
  const fx = f(X / Xn);
  const fy = f(Y / Yn);
  const fz = f(Z / Zn);
  return { L: 116 * fy - 16, a: 500 * (fx - fy), b: 200 * (fy - fz) };
}

function labToLinear({ L, a, b }: Lab): [number, number, number] {
  const fy = (L + 16) / 116;
  const fx = fy + a / 500;
  const fz = fy - b / 200;
  const X = Xn * fInv(fx);
  const Y = Yn * fInv(fy);
  const Z = Zn * fInv(fz);
  return [
    3.2404542 * X - 1.5371385 * Y - 0.4985314 * Z,
    -0.969266 * X + 1.8760108 * Y + 0.041556 * Z,
    0.0556434 * X - 0.2040259 * Y + 1.0572252 * Z,
  ];
}

const inGamut = (lab: Lab) => labToLinear(lab).every((v) => v >= -1e-4 && v <= 1 + 1e-4);

/** LCh → hex, reducing chroma (keeping L and hue) until the colour fits sRGB, instead of clipping channels. */
export function lchToHexSafe(lch: LCh): string {
  if (inGamut(lchToLab(lch))) return labToHex(lchToLab(lch));
  let lo = 0;
  let hi = lch.C;
  for (let i = 0; i < 20; i++) {
    const mid = (lo + hi) / 2;
    if (inGamut(lchToLab({ ...lch, C: mid }))) lo = mid;
    else hi = mid;
  }
  return labToHex(lchToLab({ ...lch, C: lo }));
}

export function labToHex({ L, a, b }: Lab): string {
  const fy = (L + 16) / 116;
  const fx = fy + a / 500;
  const fz = fy - b / 200;
  const X = Xn * fInv(fx);
  const Y = Yn * fInv(fy);
  const Z = Zn * fInv(fz);
  const r = 3.2404542 * X - 1.5371385 * Y - 0.4985314 * Z;
  const g = -0.969266 * X + 1.8760108 * Y + 0.041556 * Z;
  const bl = 0.0556434 * X - 0.2040259 * Y + 1.0572252 * Z;
  return rgbToHex(linearToSrgb(r), linearToSrgb(g), linearToSrgb(bl));
}

export const labToLch = ({ L, a, b }: Lab): LCh => ({
  L,
  C: Math.hypot(a, b),
  h: ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360,
});
export const lchToLab = ({ L, C, h }: LCh): Lab => ({
  L,
  a: C * Math.cos((h * Math.PI) / 180),
  b: C * Math.sin((h * Math.PI) / 180),
});

// Never let generated colours hit pure black/white (benchmarks: pure share ≈ 0).
const L_FLOOR = 6;
const L_CEIL = 94;

/**
 * Same-hue shade or tint.
 * @param lScale multiply L* (0.74 = environment shadow band, 0.85 = soft character shadow)
 * @param hueShift degrees (reference median −3°; keep within ±5°)
 * @param chromaScale multiply chroma (reference: slight loss, ~0.95)
 */
export function shade(hex: string, lScale: number, hueShift = -3, chromaScale = 0.95): string {
  const lch = labToLch(hexToLab(hex));
  return lchToHexSafe({ L: clamp(lch.L * lScale, L_FLOOR, L_CEIL), C: lch.C * chromaScale, h: lch.h + hueShift });
}

/** Lighter, same hue, capped below pure white. `lAdd` is absolute L* to add. */
export function lift(hex: string, lAdd: number, chromaScale = 0.8): string {
  const lch = labToLch(hexToLab(hex));
  return lchToHexSafe({ L: clamp(lch.L + lAdd, L_FLOOR, L_CEIL), C: lch.C * chromaScale, h: lch.h });
}

/** Mix two colours in Lab (perceptual). t = 0 → a, 1 → b. */
export function mixLab(a: string, b: string, t: number): string {
  const A = hexToLab(a);
  const B = hexToLab(b);
  return labToHex({ L: A.L + (B.L - A.L) * t, a: A.a + (B.a - A.a) * t, b: A.b + (B.b - A.b) * t });
}

/** Lab L* of a colour (0–100). */
export const lightness = (hex: string) => hexToLab(hex).L;

/** Chroma of a colour (Lab). The reference keeps large areas under ≈ 35. */
export const chroma = (hex: string) => labToLch(hexToLab(hex)).C;

/** 8-digit hex with alpha (for SVG/CSS that needs transparency without rgba literals). */
export function withAlpha(hex: string, alpha: number): string {
  const a = clamp(Math.round(alpha * 255), 0, 255).toString(16).padStart(2, "0").toUpperCase();
  return hex.slice(0, 7).toUpperCase() + a;
}
