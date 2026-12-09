/** Dominant colours from a picture, by k-means clustering its pixels. Runs wherever JavaScript runs. */
import { rgbToHex, toRgb } from "./core.js";
/**
 * The `k` colours that best stand for a set of pixels, darkest first. `data` is RGBA bytes, as `ImageData.data`
 * gives them, or any array-like of the same shape. Transparent pixels (alpha 128 or less) are ignored.
 * Downscale large images first; this walks every pixel ten times.
 */
export function extractFromPixels(data, k) {
    const pts = [];
    for (let i = 0; i + 3 < data.length; i += 4)
        if (data[i + 3] > 128)
            pts.push([data[i], data[i + 1], data[i + 2]]);
    if (!pts.length || k < 1)
        return [];
    const dist = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;
    // start from points far apart, so a small bright accent is not swallowed by a big flat field
    const centres = [pts[Math.floor(pts.length / 2)]];
    while (centres.length < Math.min(k, pts.length)) {
        let far = pts[0];
        let fd = -1;
        for (const p of pts) {
            let d = Infinity;
            for (const q of centres)
                d = Math.min(d, dist(p, q));
            if (d > fd) {
                fd = d;
                far = p;
            }
        }
        if (fd <= 0)
            break; // every remaining pixel already matches a centre: no more distinct colours to find
        centres.push(far);
    }
    for (let it = 0; it < 10; it++) {
        const sums = centres.map(() => [0, 0, 0, 0]);
        for (const p of pts) {
            let bi = 0;
            let bd = Infinity;
            centres.forEach((q, i) => {
                const d = dist(p, q);
                if (d < bd) {
                    bd = d;
                    bi = i;
                }
            });
            sums[bi][0] += p[0];
            sums[bi][1] += p[1];
            sums[bi][2] += p[2];
            sums[bi][3]++;
        }
        sums.forEach((sm, i) => {
            if (sm[3])
                centres[i] = [sm[0] / sm[3], sm[1] / sm[3], sm[2] / sm[3]];
        });
    }
    const grey = (hex) => {
        const [r, g, b] = toRgb(hex);
        return r * 0.3 + g * 0.59 + b * 0.11;
    };
    // dark to light reads as a palette; unsorted it reads as noise
    return centres.map((q) => rgbToHex(q[0], q[1], q[2])).sort((a, b) => grey(a) - grey(b));
}
/**
 * Browser convenience: draws the image small onto a canvas and clusters it. Everything stays on the device.
 * `w` and `h` are the source's own pixel size.
 */
export function extractPalette(src, w, h, k) {
    const scale = 80 / Math.max(w, h);
    const cw = Math.max(1, Math.round(w * scale));
    const ch = Math.max(1, Math.round(h * scale));
    const c = document.createElement("canvas");
    c.width = cw;
    c.height = ch;
    const ctx = c.getContext("2d", { willReadFrequently: true });
    if (!ctx)
        return [];
    ctx.drawImage(src, 0, 0, cw, ch);
    return extractFromPixels(ctx.getImageData(0, 0, cw, ch).data, k);
}
