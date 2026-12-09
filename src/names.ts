/** Everyday colour names (English, Hindi, Tamil, Bengali and Marathi), nearest-name lookup, and ready-made palettes you can search by mood. */
import { clampHex, toRgb } from "./core.js";

export const COLOUR_NAMES: [string, string][] = [
  ["Black", "#000000"], ["Ink", "#050505"], ["Charcoal", "#2b2b2e"], ["Slate", "#5b6270"], ["Grey", "#8c8c90"], ["Silver", "#c0c0c4"],
  ["Paper", "#e6e6e6"], ["White", "#ffffff"], ["Cream", "#f4ecd8"], ["Sand", "#d8c3a0"], ["Tan", "#b08d57"], ["Brown", "#6b4423"],
  ["Chocolate", "#3b2418"], ["Maroon", "#6d1d2e"], ["Crimson", "#c8102e"], ["Red", "#e03131"], ["Vermilion", "#ee520c"], ["Orange", "#ff8a1f"],
  ["Amber", "#ffb000"], ["Marigold", "#ffd02e"], ["Yellow", "#ffe94a"], ["Lime", "#bfe03a"], ["Leaf", "#5cb85c"], ["Green", "#1f9d55"],
  ["Forest", "#14532d"], ["Teal", "#0f8b8d"], ["Aqua", "#1fd1c9"], ["Cyan", "#10b6e0"], ["Sky", "#7cc6f5"], ["Azure", "#2f80ed"],
  ["Cobalt", "#3b3cf0"], ["Navy", "#12235c"], ["Indigo", "#4b2bbf"], ["Violet", "#a45cf0"], ["Purple", "#7b2cbf"], ["Plum", "#5a1f4f"],
  ["Magenta", "#d6249f"], ["Pink", "#f8aaf6"], ["Rose", "#f27a9a"], ["Blush", "#f7c6c7"], ["Coral", "#ff7f6b"], ["Salmon", "#fa8c6f"],
  ["Peach", "#ffc9a3"], ["Mint", "#a8e6cf"], ["Olive", "#6b7a2b"], ["Moss", "#4a5d23"], ["Rust", "#a63f1f"], ["Terracotta", "#c8643c"],
  ["Lavender", "#c7b8f5"], ["Powder", "#cfe4f7"],
  ["Kesar", "#ffa31a"], ["Haldi", "#f2b705"], ["Sindoor", "#d7261e"], ["Gulab", "#e8508a"], ["Mehendi", "#5a6b1f"], ["Neel", "#1f3a93"],
  ["Sivappu", "#d8232a"], ["Pachai", "#1e8e4a"], ["Manjal", "#f0b400"], ["Karuppu", "#1a1a1e"], ["Beguni", "#6a2fb3"], ["Holud", "#e8a90c"], ["Golapi", "#ef6ea0"], ["Komola", "#f2751f"], ["Hirva", "#2e7d32"], ["Pivla", "#f7c948"], ["Keshari", "#ff6f00"], ["Tapkiri", "#7a5230"],
  ["Jamun", "#4a1f5c"], ["Nimbu", "#e3ec5a"], ["Anaar", "#b3202a"], ["Kajal", "#16161a"], ["Sandal", "#d9b98c"], ["Chai", "#a8693a"],
  ["Peacock", "#0b7a8c"], ["Turmeric", "#d99a00"], ["Chilli", "#c4321a"], ["Mustard", "#d6a21d"], ["Brick", "#8f3b2b"], ["Clay", "#b86f4a"],
  ["Khaki", "#b9a56a"], ["Fern", "#4f8a4b"], ["Pine", "#1b4d3e"], ["Jade", "#2aa876"], ["Seafoam", "#8fe3c8"], ["Ice", "#d7f0f7"],
  ["Denim", "#3f5fa6"], ["Midnight", "#161b44"], ["Orchid", "#c77be0"], ["Grape", "#6a2c91"], ["Berry", "#9c1f5e"], ["Fuchsia", "#e0309a"],
  ["Bubblegum", "#ff9ed2"], ["Apricot", "#ffb27a"], ["Honey", "#e8a83a"], ["Lemon", "#fff176"], ["Ivory", "#fbf7ea"], ["Smoke", "#a9a9ad"],
  ["Steel", "#6f7a88"], ["Graphite", "#3d3d42"], ["Onyx", "#0e0e10"], ["Bone", "#e8dfcf"], ["Latte", "#c9a98a"], ["Mocha", "#7a5a45"],
];

/** A weighted RGB distance that tracks how different two colours look better than a plain one does. */
const distance = (a: [number, number, number], b: [number, number, number]) => {
  const rm = (a[0] + b[0]) / 2;
  const dr = a[0] - b[0];
  const dg = a[1] - b[1];
  const db = a[2] - b[2];
  return (2 + rm / 256) * dr * dr + 4 * dg * dg + (2 + (255 - rm) / 256) * db * db;
};

/** The nearest everyday name for a colour. */
export function nameOf(hex: string): string {
  const c = toRgb(hex);
  let best = COLOUR_NAMES[0];
  let bd = Infinity;
  for (const n of COLOUR_NAMES) {
    const d = distance(c, toRgb(n[1]));
    if (d < bd) {
      bd = d;
      best = n;
    }
  }
  return best[0];
}

export type Found = { name: string; hex: string };

/** Colours matching what was typed: part of a name, or a hex code (which finds that colour and its nearest name). */
export function searchColours(q: string, limit = 8): Found[] {
  const t = q.trim().toLowerCase().replace(/^#/, "");
  if (!t) return COLOUR_NAMES.slice(0, limit).map(([name, hex]) => ({ name, hex }));
  const asHex = clampHex(t);
  if (asHex) return [{ name: nameOf(asHex), hex: asHex }, ...COLOUR_NAMES.filter(([, h]) => h === asHex).map(([name, hex]) => ({ name, hex }))].slice(0, limit);
  const starts = COLOUR_NAMES.filter(([name]) => name.toLowerCase().startsWith(t));
  const has = COLOUR_NAMES.filter(([name]) => !name.toLowerCase().startsWith(t) && name.toLowerCase().includes(t));
  return [...starts, ...has].slice(0, limit).map(([name, hex]) => ({ name, hex }));
}

export type Ready = { name: string; tags: string[]; colours: string[] };

/** Palettes to start from, found by name or by mood. */
export const PALETTES: Ready[] = [
  { name: "Chai", tags: ["warm", "brown", "india", "cosy", "tea"], colours: ["#3b2418", "#6b4423", "#b08d57", "#d8c3a0", "#f4ecd8"] },
  { name: "Holi", tags: ["festival", "bright", "india", "spring", "party"], colours: ["#d6249f", "#f8aaf6", "#ffd02e", "#10b6e0", "#a45cf0"] },
  { name: "Himalaya", tags: ["cold", "snow", "mountain", "blue", "calm"], colours: ["#050505", "#2b3a67", "#7cc6f5", "#cfe4f7", "#ffffff"] },
  { name: "Marigold", tags: ["warm", "orange", "india", "wedding", "festival"], colours: ["#ee520c", "#ff8a1f", "#ffb000", "#ffd02e", "#f4ecd8"] },
  { name: "Monsoon", tags: ["rain", "green", "blue", "fresh", "india"], colours: ["#12235c", "#2f80ed", "#0f8b8d", "#5cb85c", "#14532d"] },
  { name: "Sunset", tags: ["evening", "warm", "purple", "orange", "sky"], colours: ["#4b2bbf", "#d6249f", "#ee520c", "#ffb000", "#ffe94a"] },
  { name: "Forest", tags: ["green", "nature", "earth", "calm"], colours: ["#14532d", "#1f9d55", "#6b7a2b", "#bfe03a", "#f4ecd8"] },
  { name: "Ocean", tags: ["blue", "water", "sea", "cool", "calm"], colours: ["#12235c", "#2f80ed", "#10b6e0", "#a8e6cf", "#e6e6e6"] },
  { name: "Desert", tags: ["warm", "sand", "dry", "earth", "red"], colours: ["#6d1d2e", "#a63f1f", "#c8643c", "#d8c3a0", "#f4ecd8"] },
  { name: "Candy", tags: ["pastel", "sweet", "playful", "bright", "kids"], colours: ["#f8aaf6", "#ff7f6b", "#ffd02e", "#a8e6cf", "#7cc6f5"] },
  { name: "Midnight", tags: ["dark", "night", "purple", "blue", "moody"], colours: ["#050505", "#12235c", "#4b2bbf", "#a45cf0", "#c7b8f5"] },
  { name: "Pastel", tags: ["soft", "light", "gentle", "baby", "wedding"], colours: ["#f7c6c7", "#ffc9a3", "#f4ecd8", "#a8e6cf", "#cfe4f7"] },
  { name: "Earth", tags: ["brown", "natural", "organic", "calm"], colours: ["#3b2418", "#6b4423", "#4a5d23", "#b08d57", "#d8c3a0"] },
  { name: "Neon", tags: ["bright", "electric", "night", "party", "loud"], colours: ["#1fd1c9", "#bfe03a", "#ffe94a", "#ff7f6b", "#d6249f"] },
  { name: "Greys", tags: ["mono", "neutral", "minimal", "black", "white"], colours: ["#050505", "#2b2b2e", "#8c8c90", "#c0c0c4", "#e6e6e6"] },
  { name: "Kesar", tags: ["saffron", "india", "warm", "festival", "gold"], colours: ["#c8102e", "#ee520c", "#ffb000", "#ffd02e", "#f4ecd8"] },
  { name: "Mehendi", tags: ["green", "india", "wedding", "henna", "earth"], colours: ["#14532d", "#4a5d23", "#6b7a2b", "#bfe03a", "#f4ecd8"] },
  { name: "Neelam", tags: ["blue", "india", "royal", "sapphire", "deep"], colours: ["#050505", "#12235c", "#3b3cf0", "#7cc6f5", "#e6e6e6"] },
  { name: "Gulab", tags: ["pink", "rose", "india", "romantic", "wedding"], colours: ["#6d1d2e", "#d6249f", "#f27a9a", "#f7c6c7", "#f4ecd8"] },
];

/** Palettes whose name or mood tags contain the search text. */
export function searchPalettes(q: string, limit = 6): Ready[] {
  const t = q.trim().toLowerCase();
  if (!t) return PALETTES.slice(0, limit);
  return PALETTES.filter((p) => p.name.toLowerCase().includes(t) || p.tags.some((g) => g.includes(t))).slice(0, limit);
}
