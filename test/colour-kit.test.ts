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
