/** Format a colour as a CSS Color 4 string, ready to paste into a stylesheet. */
import { clampHex, toRgb } from "./core.js";
import { rgbToHsl } from "./harmony.js";
import { toOklch } from "./oklch.js";

export type CssFormat = "hex" | "rgb" | "hsl" | "oklch";

/** Rounds to `d` decimals and drops trailing zeros: 29.234 becomes "29.2", 100 stays "100". */
const n = (v: number, d: number) => String(+v.toFixed(d) + 0);

/**
 * `toCss("#ff0000", "oklch")` gives `"oklch(62.8% 0.258 29.2)"`. Uses the modern space-separated syntax that current
 * browsers accept. Invalid input reads as black, as everywhere else in colour-kit.
 */
export function toCss(hex: string, format: CssFormat = "hex"): string {
  switch (format) {
    case "hex":
      return clampHex(hex) ?? "#000000";
    case "rgb": {
      const [r, g, b] = toRgb(hex);
      return `rgb(${r} ${g} ${b})`;
    }
    case "hsl": {
      const [h, s, l] = rgbToHsl(hex);
      return `hsl(${n(h, 1)} ${n(s, 1)}% ${n(l, 1)}%)`;
    }
    case "oklch": {
      const [L, C, h] = toOklch(hex);
      return `oklch(${n(L * 100, 1)}% ${n(C, 3)} ${n(h, 1)})`;
    }
  }
}
