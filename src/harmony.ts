/** HSL conversion and palette generation by colour relationship, with locked colours kept as they are. */
import { clampHex, toRgb } from "./core.js";
import { oklchToHex, toOklch } from "./oklch.js";

/** Hue in degrees (0 to 360), saturation and lightness as percentages (0 to 100). */
export const rgbToHsl = (hex: string): [number, number, number] => {
  const [r, g, b] = toRgb(hex).map((v) => v / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l * 100];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
  else if (max === g) h = ((b - r) / d + 2) / 6;
  else h = ((r - g) / d + 4) / 6;
  return [h * 360, s * 100, l * 100];
};

/** Hue in degrees (any value, it wraps), saturation and lightness as percentages (clamped). */
export const hslToHex = (hDeg: number, sPct: number, lPct: number): string => {
  const h = ((hDeg % 360) + 360) % 360;
  const s = Math.min(100, Math.max(0, sPct)) / 100;
  const l = Math.min(100, Math.max(0, lPct)) / 100;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    const c = l - a * Math.max(-1, Math.min(k - 3, Math.min(9 - k, 1)));
    return Math.round(255 * Math.min(1, Math.max(0, c)))
      .toString(16)
      .padStart(2, "0");
  };
  return `#${f(0)}${f(8)}${f(4)}`;
};

export type Harmony = "free" | "analogous" | "complementary" | "split" | "triad" | "square" | "mono" | "shades";

export const HARMONIES: { id: Harmony; name: string; note: string }[] = [
  { id: "free", name: "Spread", note: "Colours spread right round the wheel" },
  { id: "analogous", name: "Analogous", note: "Neighbours on the wheel, quiet together" },
  { id: "complementary", name: "Complementary", note: "Two sides of the wheel, loud together" },
  { id: "split", name: "Split", note: "One colour and the two beside its opposite" },
  { id: "triad", name: "Triad", note: "Three evenly spaced hues" },
  { id: "square", name: "Square", note: "Four hues, a quarter turn apart" },
  { id: "mono", name: "Mono", note: "One hue, many lights" },
  { id: "shades", name: "Shades", note: "One hue, dark to light, evenly stepped" },
];

/** The hue offsets each relationship uses, from the anchor colour's hue. They repeat, nudged, past their length. */
export const HUE_OFFSETS: Record<Exclude<Harmony, "mono" | "shades">, number[]> = {
  free: [0, 52, 104, 156, 208, 260, 312, 26],
  analogous: [0, 22, 44, -22, -44, 66, -66, 88],
  complementary: [0, 180, 16, 196, 32, 212, -16, 164],
  split: [0, 150, 210, 20, 170, 190, -20, 130],
  triad: [0, 120, 240, 40, 160, 280, 20, 140],
  square: [0, 90, 180, 270, 30, 120, 210, 300],
};

export type Swatch = { hex: string; locked: boolean };

/**
 * A new palette in the chosen relationship, keeping every locked colour exactly as it is. Works for any number of
 * colours: the first locked colour becomes the anchor the rest are built around. Pass your own `rand` (returning
 * values in [0, 1)) for repeatable results.
 */
export function harmonise(swatches: Swatch[], harmony: Harmony, rand: () => number = Math.random): Swatch[] {
  const n = swatches.length;
  const anchor = swatches.find((s) => s.locked);
  const [baseHue, baseSat] = anchor ? rgbToHsl(anchor.hex) : [rand() * 360, 58 + rand() * 30];
  return swatches.map((s, i) => {
    if (s.locked) return s;
    if (harmony === "mono" || harmony === "shades") {
      const t = n === 1 ? 0.5 : i / (n - 1);
      const light = 12 + t * 76;
      const sat = harmony === "mono" ? Math.max(30, baseSat) : Math.max(24, baseSat - 18 + t * 10);
      return { ...s, hex: hslToHex(baseHue + (harmony === "mono" ? rand() * 8 - 4 : 0), sat, light) };
    }
    const offs = HUE_OFFSETS[harmony];
    const lap = Math.floor(i / offs.length);
    const hue = baseHue + offs[i % offs.length] + lap * 11 + (harmony === "free" ? rand() * 12 - 6 : rand() * 6 - 3);
    const sat = harmony === "analogous" ? 52 + rand() * 30 : 62 + rand() * 32;
    const light = 40 + ((i * 13) % 32) + rand() * 6;
    return { ...s, hex: hslToHex(hue, sat, Math.min(82, light)) };
  });
}

/** Options for `harmoniseOklch`. */
export type OklchOptions = {
  /** Perceived lightness for every new swatch, 0 to 1. Defaults to the locked swatch's own, else 0.72. */
  lightness?: number;
  /** Chroma (colourfulness) for every new swatch, about 0 to 0.3. Defaults to the locked swatch's own, else 0.14. */
  chroma?: number;
};

/**
 * Like `harmonise`, with the same hue relationships, but built in OKLCH so every new swatch has the same perceived
 * lightness (and chroma). In HSL, a yellow and a blue at the same lightness value look very different in brightness;
 * here they match. Colours too vivid for sRGB have their chroma reduced to fit. `mono` and `shades` step evenly in
 * lightness from light to dark instead. Locked swatches are kept exactly, and the first one anchors hue.
 */
export function harmoniseOklch(
  swatches: Swatch[],
  harmony: Harmony,
  rand: () => number = Math.random,
  options: OklchOptions = {},
): Swatch[] {
  const n = swatches.length;
  const anchor = swatches.find((s) => s.locked);
  const [aL, aC, aH] = anchor ? toOklch(anchor.hex) : [0.72, 0.14, rand() * 360];
  const L = options.lightness ?? aL;
  const C = options.chroma ?? Math.max(aC, 0.04);
  return swatches.map((s, i) => {
    if (s.locked) return s;
    if (harmony === "mono" || harmony === "shades") {
      const t = n === 1 ? 0.5 : i / (n - 1);
      return { ...s, hex: oklchToHex(0.94 - t * 0.68, C, aH + (harmony === "mono" ? rand() * 8 - 4 : 0)) };
    }
    const offs = HUE_OFFSETS[harmony];
    const lap = Math.floor(i / offs.length);
    const hue = aH + offs[i % offs.length] + lap * 11 + (harmony === "free" ? rand() * 12 - 6 : rand() * 6 - 3);
    return { ...s, hex: oklchToHex(L + (rand() * 0.02 - 0.01), C + (rand() * 0.03 - 0.015), hue) };
  });
}

/** A CSS linear gradient across the palette. */
export const gradientOf = (hexes: string[]): string => `linear-gradient(135deg, ${hexes.join(", ")})`;

/** A valid hex colour from user input, or the fallback. */
export const safeHex = (v: string, fallback: string): string => clampHex(v) ?? fallback;

/** The same hue and saturation at nine lightnesses, light to dark. */
export function ladder(hex: string): string[] {
  const [h, s] = rgbToHsl(hex);
  return [94, 84, 74, 64, 54, 44, 34, 22, 12].map((l) => hslToHex(h, s, l));
}
