/** A preview of how a colour looks with a colour-vision difference. */
import { rgbToHex, toRgb } from "./core.js";

export type View = "normal" | "protan" | "deutan" | "tritan";

export const VIEWS: { id: View; name: string; note: string }[] = [
  { id: "normal", name: "Normal", note: "As most people see it" },
  { id: "protan", name: "Protan", note: "Red-blind: reds go dark and muddy" },
  { id: "deutan", name: "Deutan", note: "Green-blind: reds and greens blur together" },
  { id: "tritan", name: "Tritan", note: "Blue-blind: blues and yellows blur together" },
];

const MATRICES: Record<Exclude<View, "normal">, number[][]> = {
  protan: [[0.567, 0.433, 0], [0.558, 0.442, 0], [0, 0.242, 0.758]],
  deutan: [[0.625, 0.375, 0], [0.7, 0.3, 0], [0, 0.3, 0.7]],
  tritan: [[0.95, 0.05, 0], [0, 0.433, 0.567], [0, 0.475, 0.525]],
};

/** An approximation of a colour as seen with a colour-vision difference. A design preview, not a medical simulation. */
export function simulate(hex: string, view: View): string {
  if (view === "normal") return hex;
  const m = MATRICES[view];
  const [r, g, b] = toRgb(hex);
  const [or, og, ob] = m.map((row) => row[0] * r + row[1] * g + row[2] * b);
  return rgbToHex(or, og, ob);
}
