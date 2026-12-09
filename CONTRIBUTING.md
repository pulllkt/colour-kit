# Contributing to colour-kit

Thanks for looking. colour-kit is small on purpose: pure functions, no dependencies, no framework. Contributions that keep it that way are very welcome.

## Set up

```bash
git clone https://github.com/pulllkt/colour-kit.git
cd colour-kit
npm install
npm test          # typecheck and run the tests
npm run demo      # rebuild the demo's copy of the library and open it at http://localhost:4173
```

You need Node 20 or newer.

## What makes a good change

- **A test with a reference value.** Colour maths is easy to get subtly wrong. Where a spec or a published value exists (WCAG, OKLab, APCA), test against it. See `test/colour-kit.test.ts`.
- **No new dependencies.** If you think one is needed, open an issue first.
- **Small and focused.** One idea per pull request.
- **Keep the demo working.** If you change anything in `src/`, run `npm run demo:build` and commit the updated `docs/lib/`. CI checks this.

## Where things are

| File | What it holds |
| --- | --- |
| `src/core.ts` | hex parsing, WCAG luminance and contrast |
| `src/apca.ts` | APCA contrast |
| `src/oklch.ts` | OKLab, OKLCH and perceptual ladders |
| `src/css.ts` | CSS Color 4 string output |
| `src/harmony.ts` | HSL, harmonies with locked swatches (HSL and OKLCH) |
| `src/names.ts` | colour names (English, Hindi, Tamil, Bengali and Marathi) and ready-made palettes |
| `src/vision.ts` | colour-vision previews |
| `src/extract.ts` | dominant colours from pixels |
| `docs/` | the live demo (static, no build step) |

## Colour names

Names should be ones people actually use for the colour. For a language you speak, add the names you are confident of, and say in the pull request how you checked them. A short list that is right beats a long one that is not.

## Reporting a problem

Open an issue with the exact call and inputs, what you expected, and where the expected value comes from.
