# colour-kit

[![CI](https://github.com/pulllkt/colour-kit/actions/workflows/ci.yml/badge.svg)](https://github.com/pulllkt/colour-kit/actions/workflows/ci.yml) [![npm](https://img.shields.io/npm/v/colour-kit)](https://www.npmjs.com/package/colour-kit)

A small colour toolkit for TypeScript and JavaScript. No dependencies, no DOM needed (except one optional browser helper), MIT licensed.

It is the colour engine behind the Colour Lab in Dā Art Studio, pulled out so anyone can use it.

**[Try it live](https://pulllkt.github.io/colour-kit/)**: a single page that runs only this library, in your browser. Nothing is uploaded or tracked.

## What it does

- **Contrast**: WCAG relative luminance and contrast ratio, AA/AAA checks for one pair of colours, and black-or-white text for any background.
- **APCA**: the draft WCAG 3 contrast measure, signed so light-on-dark and dark-on-light read differently, with the usual guide levels. Checked against the published reference values.
- **OKLCH**: convert any colour to OKLab or OKLCH and back, with gamut-safe chroma reduction, and nine-step tint and shade ladders that are even in perceived lightness (HSL ladders are not).
- **Harmonies**: analogous, complementary, split, triad, square, mono and shades. Lock any swatch and the rest are built around it. Pass your own `rand` for repeatable results. `harmonise()` works in HSL; `harmoniseOklch()` uses the same relationships but gives every swatch the same perceived lightness.
- **CSS output**: `toCss()` formats any colour as `hex`, `rgb()`, `hsl()` or `oklch()` (CSS Color 4), checked against what browsers render.
- **Names**: the nearest everyday name for any colour, from a list of 92 English and Hindi names (Kesar, Haldi, Neel, Mehendi and others), plus search by name or hex.
- **Palettes**: nineteen ready-made palettes you can search by mood ("wedding", "calm", "festival").
- **Colour-vision preview**: an approximation of how a colour looks with protan, deutan or tritan vision. A design check, not a medical simulation.
- **Extraction**: the dominant colours of a picture by k-means clustering, from raw RGBA pixels (works in Node) or straight from an image in the browser.

## Install

```bash
npm install colour-kit
```

It ships its own TypeScript types and works in Node 20 or newer and in modern browsers.

## Use

```ts
import { contrast, passes, apca, toOklch, toCss, ladderOklch, readableOn, harmonise, harmoniseOklch, nameOf, simulate, extractFromPixels } from "colour-kit";

const ratio = contrast("#3b3cf0", "#ffffff");   // 6.79
passes(ratio);                                  // { bodyAA: true, bodyAAA: false, largeAA: true }
apca("#000000", "#ffffff");                     // 106.04 (negative for light text on dark)
toOklch("#ff0000");                             // [0.628, 0.258, 29.2]
toCss("#ff0000", "oklch");                      // "oklch(62.8% 0.258 29.2)"
ladderOklch("#3b3cf0");                         // nine tints and shades, even in perceived lightness
readableOn("#ffd02e");                          // "#000000"
nameOf("#ffa31a");                              // "Kesar"
simulate("#e03131", "deutan");                  // how that red looks to a green-blind viewer

// a triad built around a locked brand colour
harmonise(
  [{ hex: "#3b3cf0", locked: true }, { hex: "#000000", locked: false }, { hex: "#000000", locked: false }],
  "triad",
);

// dominant colours from RGBA bytes (ImageData.data in a browser, or decoded pixels in Node)
extractFromPixels(imageData.data, 5);
```

## Develop

```bash
npm install
npm test          # typecheck and run the tests
npm run demo      # rebuild the demo's copy of the library and serve it at http://localhost:4173
```

The demo lives in `docs/` and is served by GitHub Pages. `docs/lib/` is the compiled library, rebuilt by `npm run demo:build`.

## Status

Version 0.3, new and small. Issues and pull requests are welcome: see [CONTRIBUTING.md](CONTRIBUTING.md).

APCA is still a draft standard. Use `contrast()` wherever you must meet WCAG 2 AA or AAA.

## Licence

MIT. See `LICENSE`.
