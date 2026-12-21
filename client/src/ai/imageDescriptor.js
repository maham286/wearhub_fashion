// Image descriptor for "Snap & Match" visual search.
// Centre-weighted CIELAB k-means palette + 4x4x4 RGB histogram + gradient texture histogram.

import { deltaE, labToHex, nearestColourName, rgbToLab } from "./colorScience.js";

const mulberry32 = (a) => () => {
  a |= 0; a = (a + 0x6d2b79f5) | 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

export function kmeansLab(points, k, iters = 12, seed = 7) {
  // points: [{lab:[L,a,b], w}]
  const rnd = mulberry32(seed);
  const n = points.length;
  const centres = [points[Math.floor(rnd() * n)].lab.slice()];
  while (centres.length < Math.min(k, n)) {
    const d2 = points.map((p) => Math.min(...centres.map((c) => deltaE(p.lab, c) ** 2)) * p.w);
    const total = d2.reduce((s, v) => s + v, 0);
    if (total === 0) break;
    let r = rnd() * total, idx = 0;
    while (idx < n - 1 && (r -= d2[idx]) > 0) idx++;
    centres.push(points[idx].lab.slice());
  }
  const assign = new Array(n).fill(0);
  for (let it = 0; it < iters; it++) {
    for (let i = 0; i < n; i++) {
      let bi = 0, bd = Infinity;
      for (let c = 0; c < centres.length; c++) {
        const d = deltaE(points[i].lab, centres[c]);
        if (d < bd) { bd = d; bi = c; }
      }
      assign[i] = bi;
    }
    const sums = centres.map(() => [0, 0, 0, 0]);
    for (let i = 0; i < n; i++) {
      const s = sums[assign[i]], p = points[i];
      s[0] += p.lab[0] * p.w; s[1] += p.lab[1] * p.w; s[2] += p.lab[2] * p.w; s[3] += p.w;
    }
    sums.forEach((s, c) => { if (s[3] > 0) centres[c] = [s[0] / s[3], s[1] / s[3], s[2] / s[3]]; });
  }
  const weights = centres.map(() => 0);
  let tw = 0;
  for (let i = 0; i < n; i++) { weights[assign[i]] += points[i].w; tw += points[i].w; }
  return centres
    .map((lab, i) => ({ lab, weight: weights[i] / tw }))
    .filter((c) => c.weight > 0.01)
    .sort((a, b) => b.weight - a.weight);
}

export function describeImage(img, { size = 48, k = 5 } = {}) {
  const { data, width, height } = img;
  const pts = [];
  const hist = new Float32Array(64);
  const grey = new Float32Array(size * size);
  let hw = 0;
  for (let j = 0; j < size; j++) {
    for (let i = 0; i < size; i++) {
      const x = Math.min(width - 1, Math.floor(((i + 0.5) * width) / size));
      const y = Math.min(height - 1, Math.floor(((j + 0.5) * height) / size));
      const o = (y * width + x) * 4;
      const r = data[o], g = data[o + 1], b = data[o + 2];
      const dx = (i + 0.5) / size - 0.5, dy = (j + 0.5) / size - 0.5;
      const w = Math.exp(-(dx * dx + dy * dy) / (2 * 0.28 * 0.28));
      pts.push({ lab: rgbToLab(r, g, b), w });
      hist[(r >> 6) * 16 + (g >> 6) * 4 + (b >> 6)] += w;
      hw += w;
      grey[j * size + i] = 0.299 * r + 0.587 * g + 0.114 * b;
    }
  }
  for (let i = 0; i < 64; i++) hist[i] /= hw;

  const tex = new Float32Array(8);
  let tn = 0;
  for (let j = 1; j < size - 1; j++) {
    for (let i = 1; i < size - 1; i++) {
      const gx = grey[j * size + i + 1] - grey[j * size + i - 1];
      const gy = grey[(j + 1) * size + i] - grey[(j - 1) * size + i];
      const m = Math.min(255, Math.hypot(gx, gy));
      tex[Math.min(7, Math.floor(m / 32))] += 1;
      tn++;
    }
  }
  for (let i = 0; i < 8; i++) tex[i] /= tn;

  const palette = kmeansLab(pts, k).map((c) => ({
    ...c, hex: labToHex(c.lab), name: nearestColourName(c.lab),
  }));
  return { palette, hist: Array.from(hist), tex: Array.from(tex), aspect: width / height };
}

const chamfer = (A, B) => {
  const one = (X, Y) => X.reduce((s, c) => s + c.weight * Math.min(...Y.map((d) => deltaE(c.lab, d.lab))), 0);
  return (one(A, B) + one(B, A)) / 2;
};

export function similarity(a, b) {
  const pal = Math.max(0, 1 - chamfer(a.palette, b.palette) / 45);
  let inter = 0;
  for (let i = 0; i < 64; i++) inter += Math.min(a.hist[i], b.hist[i]);
  let tdiff = 0;
  for (let i = 0; i < 8; i++) tdiff += Math.abs(a.tex[i] - b.tex[i]);
  const tex = 1 - tdiff / 2;
  const asp = 1 - Math.min(1, Math.abs(Math.log(a.aspect / b.aspect)));
  return 0.52 * pal + 0.28 * inter + 0.14 * tex + 0.06 * asp;
}

export function rankBySimilarity(query, items) {
  // items: [{product, descriptor}] -> sorted best first, score = similarity as a percentage
  return items
    .map((it) => {
      const raw = similarity(query, it.descriptor);
      return { ...it, raw, score: Math.round(Math.min(99, Math.max(0, raw * 100))) };
    })
    .sort((a, b) => b.raw - a.raw);
}
