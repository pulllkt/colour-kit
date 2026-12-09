/**
 * APCA contrast (the Accessible Perceptual Contrast Algorithm, a candidate for WCAG 3). Unlike the WCAG 2 ratio it knows
 * that light text on a dark background and dark text on a light one do not read the same, so the result is signed.
 *
 * Constants are those of APCA-W3 0.0.98G-4g. APCA is still a draft; treat the numbers as guidance, and keep using
 * `contrast()` wherever you must meet WCAG 2 AA or AAA.
 */
import { toRgb } from "./core.js";

const lum = (hex: string) => {
  const [r, g, b] = toRgb(hex);
  return 0.2126729 * Math.pow(r / 255, 2.4) + 0.7151522 * Math.pow(g / 255, 2.4) + 0.072175 * Math.pow(b / 255, 2.4);
};

const BLK_THRS = 0.022;
const BLK_CLMP = 1.414;
const soft = (y: number) => (y < BLK_THRS ? y + Math.pow(BLK_THRS - y, BLK_CLMP) : y);

/**
 * APCA lightness contrast (Lc) of text on a background. Positive for dark text on a light background, negative for
 * light text on dark. Magnitude runs from 0 to about 108.
 */
export function apca(text: string, background: string): number {
  const yt = soft(lum(text));
  const yb = soft(lum(background));
  if (Math.abs(yb - yt) < 0.0005) return 0;
  if (yb > yt) {
    const sapc = (Math.pow(yb, 0.56) - Math.pow(yt, 0.57)) * 1.14;
    return sapc < 0.1 ? 0 : (sapc - 0.027) * 100;
  }
  const sapc = (Math.pow(yb, 0.65) - Math.pow(yt, 0.62)) * 1.14;
  return sapc > -0.1 ? 0 : (sapc + 0.027) * 100;
}

/**
 * The commonly cited APCA guide levels, by absolute Lc: 90 for body text at small sizes, 75 for body text, 60 for
 * large or bold text, 45 for headlines, 30 for non-text and placeholders. A rough guide, not a certificate.
 */
export const apcaLevel = (lc: number): "body-small" | "body" | "large" | "headline" | "non-text" | "fail" => {
  const a = Math.abs(lc);
  if (a >= 90) return "body-small";
  if (a >= 75) return "body";
  if (a >= 60) return "large";
  if (a >= 45) return "headline";
  if (a >= 30) return "non-text";
  return "fail";
};
