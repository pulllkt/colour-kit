import { test } from "node:test";
import assert from "node:assert/strict";
import {
  clampHex,
  contrast,
  extractFromPixels,
  harmonise,
  hslToHex,
  ladder,
  luminance,
  nameOf,
  passes,
  readableOn,
  rgbToHsl,
  searchColours,
  searchPalettes,
  simulate,
  PALETTES,
  COLOUR_NAMES,
  apca,
  apcaLevel,
  toOklch,
  oklchToHex,
  ladderOklch,
  toCss,
  harmoniseOklch,
  HARMONIES,
} from "../src/index.js";

test("clampHex normalises and rejects", () => {
  assert.equal(clampHex("#ABC"), "#aabbcc");
  assert.equal(clampHex(" 3b3cf0 "), "#3b3cf0");
  assert.equal(clampHex("nope"), null);
  assert.equal(clampHex("#12345"), null);
});

test("contrast matches the WCAG extremes", () => {
  assert.equal(luminance("#000000"), 0);
  assert.equal(luminance("#ffffff"), 1);
  assert.equal(Math.round(contrast("#000000", "#ffffff")), 21);
  assert.equal(contrast("#777777", "#777777"), 1);
  assert.deepEqual(passes(4.5), { bodyAA: true, bodyAAA: false, largeAA: true });
  assert.equal(readableOn("#ffd02e"), "#000000");
  assert.equal(readableOn("#12235c"), "#ffffff");
});

test("hsl round trip stays within one step per channel", () => {
  for (const hex of ["#3b3cf0", "#ee520c", "#10b6e0", "#808080", "#000000", "#ffffff"]) {
    const [h, s, l] = rgbToHsl(hex);
    const back = hslToHex(h, s, l);
    for (let i = 1; i < 7; i += 2) {
      const a = parseInt(hex.slice(i, i + 2), 16);
      const b = parseInt(back.slice(i, i + 2), 16);
      assert.ok(Math.abs(a - b) <= 1, `${hex} -> ${back}`);
    }
  }
});

test("harmonise keeps locked swatches and is repeatable with a seeded rand", () => {
  const seeded = () => {
    let s = 7;
    return () => ((s = (s * 16807) % 2147483647) / 2147483647);
  };
  const start = [
    { hex: "#3b3cf0", locked: true },
    { hex: "#000000", locked: false },
    { hex: "#000000", locked: false },
    { hex: "#000000", locked: false },
  ];
  const a = harmonise(start, "triad", seeded());
  const b = harmonise(start, "triad", seeded());
  assert.deepEqual(a, b);
  assert.equal(a[0].hex, "#3b3cf0");
  assert.ok(a.slice(1).every((s) => /^#[0-9a-f]{6}$/.test(s.hex) && s.hex !== "#000000"));
});

test("mono and shades run dark to light", () => {
  const out = harmonise(Array.from({ length: 5 }, () => ({ hex: "#000000", locked: false })), "shades", () => 0.5);
  const lights = out.map((s) => rgbToHsl(s.hex)[2]);
  assert.deepEqual([...lights].sort((x, y) => x - y), lights);
});

test("ladder gives nine lightnesses, light to dark", () => {
  const l = ladder("#3b3cf0").map((h) => rgbToHsl(h)[2]);
  assert.equal(l.length, 9);
  assert.deepEqual([...l].sort((x, y) => y - x), l);
});

test("nameOf finds the exact and the nearest name", () => {
  assert.equal(nameOf("#050505"), "Ink");
  assert.equal(nameOf("#ffa31a"), "Kesar");
  assert.equal(nameOf("#fe4d0c"), "Vermilion");
});

test("nameOf and searchColours find the Tamil, Bengali and Marathi names", () => {
  assert.equal(nameOf("#d8232a"), "Sivappu");
  assert.equal(nameOf("#6a2fb3"), "Beguni");
  assert.equal(searchColours("komola")[0].name, "Komola");
  assert.equal(searchColours("keshari")[0].name, "Keshari");
});

test("search finds by name, partial name and hex", () => {
  assert.equal(searchColours("kes")[0].name, "Kesar");
  assert.equal(searchColours("#ffa31a")[0].name, "Kesar");
  assert.deepEqual(searchColours("zzzz"), []);
  assert.ok(searchPalettes("wedding").length >= 3);
});

test("every named colour and palette colour is a valid hex", () => {
  for (const [, hex] of COLOUR_NAMES) assert.ok(clampHex(hex), hex);
  for (const p of PALETTES) for (const c of p.colours) assert.ok(clampHex(c), `${p.name} ${c}`);
});

test("colour-vision preview leaves greys alone and moves reds", () => {
  assert.equal(simulate("#808080", "deutan"), "#808080");
  assert.equal(simulate("#e03131", "normal"), "#e03131");
  assert.notEqual(simulate("#e03131", "protan"), "#e03131");
});

test("extractFromPixels finds the dominant colours, darkest first, ignoring transparency", () => {
  const px: number[] = [];
  const add = (r: number, g: number, b: number, a: number, n: number) => {
    for (let i = 0; i < n; i++) px.push(r, g, b, a);
  };
  add(250, 250, 250, 255, 50);
  add(10, 10, 200, 255, 30);
  add(255, 0, 0, 0, 100); // transparent, must not count
  const out = extractFromPixels(px, 2);
  assert.equal(out.length, 2);
  assert.equal(out[0], "#0a0ac8");
  assert.equal(out[1], "#fafafa");
  assert.deepEqual(extractFromPixels([], 3), []);
});

test("extractFromPixels never returns duplicates when the picture has fewer colours than asked for", () => {
  const px: number[] = [];
  for (let i = 0; i < 40; i++) px.push(224, 49, 49, 255);
  for (let i = 0; i < 40; i++) px.push(47, 128, 237, 255);
  const out = extractFromPixels(px, 5);
  assert.deepEqual(out, ["#e03131", "#2f80ed"]);
  assert.deepEqual(extractFromPixels([10, 10, 10, 255], 4), ["#0a0a0a"]);
});

const near = (a: number, b: number, tol: number, msg = "") => assert.ok(Math.abs(a - b) <= tol, `${msg} ${a} vs ${b}`);

test("toOklch matches published reference values", () => {
  const white = toOklch("#ffffff");
  near(white[0], 1, 0.001, "white L");
  near(white[1], 0, 0.001, "white C");
  const black = toOklch("#000000");
  near(black[0], 0, 0.001, "black L");
  const red = toOklch("#ff0000");
  near(red[0], 0.62796, 0.001); near(red[1], 0.25768, 0.001); near(red[2], 29.23, 0.05);
  const blue = toOklch("#0000ff");
  near(blue[0], 0.45201, 0.001); near(blue[1], 0.31321, 0.001); near(blue[2], 264.05, 0.05);
  const green = toOklch("#00ff00");
  near(green[0], 0.86644, 0.001); near(green[1], 0.29483, 0.001); near(green[2], 142.5, 0.05);
});

test("oklch round trip returns the same hex", () => {
  for (const hex of ["#3b3cf0", "#ee520c", "#10b6e0", "#808080", "#f8aaf6", "#000000", "#ffffff"]) {
    assert.equal(oklchToHex(...toOklch(hex)), hex);
  }
});

test("oklchToHex pulls an out-of-gamut colour back in without changing its lightness much", () => {
  const hex = oklchToHex(0.7, 0.4, 150);
  assert.match(hex, /^#[0-9a-f]{6}$/);
  near(toOklch(hex)[0], 0.7, 0.02, "lightness kept");
  assert.equal(oklchToHex(2, 0.1, 10), "#ffffff");
  assert.equal(oklchToHex(-1, 0.1, 10), "#000000");
});

test("ladderOklch is nine steps, light to dark, evenly spaced in lightness", () => {
  const ls = ladderOklch("#3b3cf0").map((h) => toOklch(h)[0]);
  assert.equal(ls.length, 9);
  assert.deepEqual([...ls].sort((a, b) => b - a), ls);
  for (let i = 1; i < ls.length; i++) near(ls[i - 1] - ls[i], 0.085, 0.004, `step ${i}`);
  for (const hex of ["#ffd02e", "#10b6e0", "#808080"]) {
    const l = ladderOklch(hex).map((h) => toOklch(h)[0]);
    for (let i = 1; i < l.length; i++) near(l[i - 1] - l[i], 0.085, 0.006, `${hex} step ${i}`);
  }
});

test("apca matches reference values and is signed", () => {
  near(apca("#000000", "#ffffff"), 106.04, 0.05);
  near(apca("#ffffff", "#000000"), -107.88, 0.05);
  near(apca("#888888", "#ffffff"), 63.06, 0.05);
  assert.equal(apca("#777777", "#777777"), 0);
  assert.ok(apca("#12235c", "#ffffff") > 0 && apca("#ffffff", "#12235c") < 0);
});

test("apcaLevel maps Lc to the usual guide levels by magnitude", () => {
  assert.equal(apcaLevel(106), "body-small");
  assert.equal(apcaLevel(-80), "body");
  assert.equal(apcaLevel(63), "large");
  assert.equal(apcaLevel(-50), "headline");
  assert.equal(apcaLevel(35), "non-text");
  assert.equal(apcaLevel(10), "fail");
});

test("toCss formats CSS Color 4 strings", () => {
  assert.equal(toCss("#ff0000", "oklch"), "oklch(62.8% 0.258 29.2)");
  assert.equal(toCss("#ff0000", "hsl"), "hsl(0 100% 50%)");
  assert.equal(toCss("#ff0000", "rgb"), "rgb(255 0 0)");
  assert.equal(toCss("#F00", "hex"), "#ff0000");
  assert.equal(toCss("#ffffff", "oklch"), "oklch(100% 0 0)");
  assert.equal(toCss("#000000", "oklch"), "oklch(0% 0 0)");
  assert.equal(toCss("#3b3cf0", "oklch"), "oklch(49.6% 0.257 271.7)");
  assert.equal(toCss("#3b3cf0"), "#3b3cf0");
  assert.equal(toCss("not a colour", "rgb"), "rgb(0 0 0)");
});

const seededRand = () => {
  let s = 7;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
};
const blank = (n: number) => Array.from({ length: n }, () => ({ hex: "#000000", locked: false }));

test("harmoniseOklch holds perceived lightness steady for every hue relationship", () => {
  for (const h of HARMONIES.filter((x) => x.id !== "mono" && x.id !== "shades")) {
    const out = harmoniseOklch(blank(6), h.id, seededRand());
    for (const s of out) {
      assert.match(s.hex, /^#[0-9a-f]{6}$/);
      near(toOklch(s.hex)[0], 0.72, 0.03, `${h.id} ${s.hex}`);
    }
  }
});

test("harmoniseOklch is much more even in lightness than harmonise (HSL) for the same hues", () => {
  const spread = (hexes: string[]) => {
    const ls = hexes.map((h) => toOklch(h)[0]);
    return Math.max(...ls) - Math.min(...ls);
  };
  const hsl = spread(harmonise(blank(6), "triad", seededRand()).map((s) => s.hex));
  const ok = spread(harmoniseOklch(blank(6), "triad", seededRand()).map((s) => s.hex));
  assert.ok(ok < 0.05, `oklch spread ${ok}`);
  assert.ok(hsl > 0.2, `hsl spread ${hsl}`);
});

test("harmoniseOklch keeps locked swatches, anchors on them, and is repeatable", () => {
  const start = [{ hex: "#3b3cf0", locked: true }, ...blank(4)];
  const a = harmoniseOklch(start, "triad", seededRand());
  const b = harmoniseOklch(start, "triad", seededRand());
  assert.deepEqual(a, b);
  assert.equal(a[0].hex, "#3b3cf0");
  const target = toOklch("#3b3cf0")[0];
  for (const s of a.slice(1)) near(toOklch(s.hex)[0], target, 0.03, s.hex);
});

test("harmoniseOklch honours lightness and chroma options, and mono steps light to dark", () => {
  const out = harmoniseOklch(blank(5), "square", seededRand(), { lightness: 0.5, chroma: 0.05 });
  for (const s of out) {
    const [L, C] = toOklch(s.hex);
    near(L, 0.5, 0.03, s.hex);
    near(C, 0.05, 0.03, s.hex);
  }
  const lights = harmoniseOklch(blank(5), "mono", seededRand()).map((s) => toOklch(s.hex)[0]);
  assert.deepEqual([...lights].sort((x, y) => y - x), lights);
});
