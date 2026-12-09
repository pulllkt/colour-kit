/** Hex parsing and the WCAG contrast maths. Pure functions, no dependencies, no DOM. */

/** Normalises "#abc", "abc" or "#AABBCC" to "#aabbcc". Returns null when the input is not a hex colour. */
export const clampHex = (hex: string): string | null => {
  const h = hex.trim().replace(/^#/, "");
  if (/^[0-9a-f]{3}$/i.test(h)) return `#${h[0]}${h[0]}${h[1]}${h[1]}${h[2]}${h[2]}`.toLowerCase();
  if (/^[0-9a-f]{6}$/i.test(h)) return `#${h}`.toLowerCase();
  return null;
};

/** Red, green and blue (0 to 255) for a hex colour. Invalid input reads as black. */
export const toRgb = (hex: string): [number, number, number] => {
  const h = clampHex(hex) ?? "#000000";
  return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
};

/** Red, green and blue (0 to 255, rounded and clamped) to a hex colour. */
export const rgbToHex = (r: number, g: number, b: number): string =>
  `#${[r, g, b].map((v) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, "0")).join("")}`;

const srgb = (v: number) => {
  const c = v / 255;
  return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
};

/** Relative luminance, as WCAG defines it: 0 for black, 1 for white. */
export const luminance = (hex: string): number => {
  const [r, g, b] = toRgb(hex);
  return 0.2126 * srgb(r) + 0.7152 * srgb(g) + 0.0722 * srgb(b);
};

/** Contrast ratio between two colours, from 1 (identical) to 21 (black on white). */
export const contrast = (a: string, b: string): number => {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
};

/** What a contrast ratio passes. This judges one pair of colours, never a whole palette. */
export const passes = (ratio: number) => ({
  bodyAA: ratio >= 4.5,
  bodyAAA: ratio >= 7,
  largeAA: ratio >= 3,
});

/** Black or white, whichever is easier to read on this colour. */
export const readableOn = (hex: string): "#ffffff" | "#000000" =>
  contrast(hex, "#ffffff") >= contrast(hex, "#000000") ? "#ffffff" : "#000000";
