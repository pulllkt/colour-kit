/**
 * OKLab and OKLCH: a colour space where equal numeric steps look like equal steps. Lightness (L, 0 to 1) means what it
 * says, which HSL's does not. Conversions follow Björn Ottosson's published OKLab matrices.
 */
import { rgbToHex, toRgb } from "./core.js";

/** Lightness 0 to 1, chroma (about 0 to 0.4 for colours a screen can show), hue in degrees. */
export type Oklch = [L: number, C: number, h: number];

const toLinear = (v: number) => {
  const c = v / 255;
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
};
const fromLinear = (c: number) => 255 * (c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055);

/** Linear sRGB (0 to 1 per channel, may fall outside the gamut) from OKLab. */
const oklabToLinear = (L: number, a: number, b: number): [number, number, number] => {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
};

/** OKLab coordinates [L, a, b] for a hex colour. */
export function toOklab(hex: string): [number, number, number] {
  const [r, g, b] = toRgb(hex).map(toLinear);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

/** OKLCH [L, C, h] for a hex colour. Hue is 0 for greys, where it has no meaning. */
export function toOklch(hex: string): Oklch {
  const [L, a, b] = toOklab(hex);
  const C = Math.hypot(a, b);
  const h = C < 1e-4 ? 0 : ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360;
  return [L, C, h];
}

const inGamut = (rgb: [number, number, number]) => rgb.every((c) => c >= -0.0005 && c <= 1.0005);

/**
 * A hex colour from OKLCH. If the colour is too vivid for sRGB, chroma is reduced (lightness and hue kept) until it
 * fits, which keeps the colour recognisably the same instead of clipping channels into a different hue.
 */
export function oklchToHex(L: number, C: number, h: number): string {
  const l = Math.min(1, Math.max(0, L));
  if (l <= 0) return "#000000"; // at the extremes only black and white exist
  if (l >= 1) return "#ffffff";
  const rad = (h * Math.PI) / 180;
  const at = (chroma: number) => oklabToLinear(l, chroma * Math.cos(rad), chroma * Math.sin(rad));
  let c = Math.max(0, C);
  if (!inGamut(at(c))) {
    let lo = 0;
    let hi = c;
    for (let i = 0; i < 24; i++) {
      const mid = (lo + hi) / 2;
      if (inGamut(at(mid))) lo = mid;
      else hi = mid;
    }
    c = lo;
  }
  const [r, g, b] = at(c).map((v) => fromLinear(Math.min(1, Math.max(0, v))));
  return rgbToHex(r, g, b);
}

/**
 * Nine tints and shades of a colour, light to dark, evenly spaced in perceived lightness. Unlike an HSL ladder, no
 * step looks lighter or darker than it should for its position.
 */
export function ladderOklch(hex: string): string[] {
  const [, C, h] = toOklch(hex);
  return Array.from({ length: 9 }, (_, i) => oklchToHex(0.96 - i * 0.085, C, h));
}
