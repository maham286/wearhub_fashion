// Size & fabric advisor.
//  - estimateMeasurements(): regression from height + weight when the person has no tape measure
//  - predictSize(): nearest-prototype classifier over standard size charts, softmax probabilities
//  - kidsSize(): age / height lookup for the catalogue's kids sizes
//  - fabricNeeded(): metres of fabric for an unstitched suit (kameez + shalwar + dupatta)
//  - bodyShape(): women's silhouette classification from bust / waist / hip

const WOMEN = { XS: [80, 62, 86], S: [84, 66, 90], M: [88, 70, 94], L: [94, 76, 100], XL: [100, 82, 106], XXL: [106, 88, 112] };
const MEN = { XS: [86, 71], S: [91, 76], M: [97, 82], L: [104, 90], XL: [111, 98], XXL: [118, 106] };
export const SIZE_ORDER = ["XS", "S", "M", "L", "XL", "XXL"];

// linear fits: value = a + b*weight + c*height  (centimetres, kg)
const FIT = {
  women: { bust: [79.1, 0.6545, -0.1818], waist: [63.3, 0.836, -0.2582], hip: [85.1, 0.6545, -0.1818] },
  men: { chest: [55.2, 0.6927, -0.0487], waist: [80.85, 0.8488, -0.3413] },
};

const num = (v) => (v === "" || v == null ? NaN : Number(v));
const round1 = (v) => Math.round(v * 10) / 10;

export function estimateMeasurements({ gender, height, weight }) {
  const h = num(height), w = num(weight);
  const ev = ([a, b, c]) => round1(a + b * w + c * h);
  if (gender === "men") return { chest: ev(FIT.men.chest), waist: ev(FIT.men.waist) };
  return { bust: ev(FIT.women.bust), waist: ev(FIT.women.waist), hip: ev(FIT.women.hip) };
}

export function validateBody({ gender, height, weight }) {
  const h = num(height), w = num(weight);
  const errors = {};
  if (!(h >= 120 && h <= 215)) errors.height = "Enter a height between 120 and 215 cm.";
  if (!(w >= 30 && w <= 180)) errors.weight = "Enter a weight between 30 and 180 kg.";
  if (!["men", "women"].includes(gender)) errors.gender = "Choose men or women.";
  return errors;
}

export function predictSize(input) {
  const { gender, fit = "regular" } = input;
  const measured = {};
  let provided = 0;
  const estimated = estimateMeasurements(input);
  const keys = gender === "men" ? ["chest", "waist"] : ["bust", "waist", "hip"];
  for (const k of keys) {
    const v = num(input[k]);
    if (v > 40) { measured[k] = v; provided++; } else measured[k] = estimated[k];
  }
  const ease = fit === "relaxed" ? 3 : fit === "slim" ? -1.5 : 0;
  const vec = keys.map((k) => measured[k] + ease);

  const protos = gender === "men" ? MEN : WOMEN;
  const sigma = gender === "men" ? [3.5, 3.5] : [3, 3.5, 3.5];
  const weight = gender === "men" ? [1.2, 0.8] : [1.0, 0.7, 0.6];

  const d2 = SIZE_ORDER.map((s) => protos[s].reduce((acc, p, i) => acc + weight[i] * ((vec[i] - p) / sigma[i]) ** 2, 0));
  const min = Math.min(...d2);
  const ex = d2.map((d) => Math.exp(-(d - min) / 2));
  const tot = ex.reduce((s, v) => s + v, 0);
  const probs = SIZE_ORDER.map((s, i) => ({ size: s, p: ex[i] / tot })).sort((a, b) => b.p - a.p);

  const best = probs[0];
  const second = probs[1];
  const alt = second.p >= 0.2 ? second.size : null;
  let confidence = Math.round(55 + 43 * best.p);
  if (provided === 0) confidence = Math.min(confidence, 78);

  const notes = [];
  if (provided === 0) notes.push("Measurements are estimated from height and weight. Add a tape measure reading for a sharper result.");
  if (alt) {
    const bigger = SIZE_ORDER.indexOf(alt) > SIZE_ORDER.indexOf(best.size) ? alt : best.size;
    notes.push(`You sit between ${best.size} and ${alt}. Choose ${bigger} if you prefer room to move.`);
  }
  if (fit === "relaxed") notes.push("Sized up slightly for a relaxed fit.");
  if (fit === "slim") notes.push("Sized for a closer fit.");

  return { size: best.size, alt, probs, confidence, measurements: measured, estimated: provided === 0, notes };
}

/** pick the closest size that a product actually offers */
export function nearestAvailable(size, available = []) {
  const order = (s) => SIZE_ORDER.indexOf(s);
  const pool = available.filter((s) => order(s) >= 0);
  if (!pool.length || order(size) < 0) return null;
  return pool.reduce((best, s) => (Math.abs(order(s) - order(size)) < Math.abs(order(best) - order(size)) ? s : best), pool[0]);
}

/* ---------- kids ---------- */

const KIDS = [
  ["2-3Y", 95, 2.5], ["3-4Y", 101, 3.5], ["4-5Y", 107, 4.5], ["5-6Y", 113, 5.5],
  ["6-7Y", 119, 6.5], ["7-8Y", 125, 7.5], ["8-9Y", 131, 8.5],
];
export function kidsSize({ age, height }, available = KIDS.map((k) => k[0])) {
  const a = num(age), h = num(height);
  if (!(a > 0) && !(h > 0)) return null;
  const score = ([, ch, ca]) => {
    const dh = h > 0 ? Math.abs(h - ch) / 6 : null;
    const da = a > 0 ? Math.abs(a - ca) / 1 : null;
    return dh != null && da != null ? 0.7 * dh + 0.3 * da : dh ?? da;
  };
  const ranked = [...KIDS].sort((x, y) => score(x) - score(y));
  const best = ranked[0][0];
  const pool = KIDS.filter((k) => available.includes(k[0]));
  const offered = pool.length ? [...pool].sort((x, y) => score(x) - score(y))[0][0] : null;
  const growth = (h > 0 && h > ranked[0][1] + 3) || (a > 0 && a > ranked[0][2] + 0.3);
  return { size: best, offered, growRoom: growth };
}

/* ---------- fabric for unstitched suits ---------- */

const roundUp = (v, step = 0.25) => Math.ceil(v / step - 1e-9) * step;

export function fabricNeeded({ gender, height, bust, chest, hip, waist, kids = false }) {
  const h = num(height);
  if (!(h > 60)) return null;
  const pieces = [];
  if (kids) {
    pieces.push({ name: "Kameez", m: (0.6 * h + 0.3 * h + 20) / 100 });
    pieces.push({ name: "Shalwar", m: (0.56 * h + 15) / 100 });
  } else if (gender === "men") {
    const c = num(chest) || estimateMeasurements({ gender, height: h, weight: 75 }).chest;
    const w = num(waist) || 90;
    pieces.push({ name: "Kameez", m: (0.62 * h + 0.34 * h + 30 + Math.max(0, c - 104)) / 100 });
    pieces.push({ name: "Shalwar", m: (2 * 0.57 * h + 20) / 100 + (w > 100 ? 0.15 : 0) });
  } else {
    const b = num(bust) || 88, p = num(hip) || 94;
    pieces.push({ name: "Kameez", m: (2 * 0.58 * h + 0.33 * h + 25) / 100 + (b > 110 ? 0.5 : b > 100 ? 0.25 : 0) });
    pieces.push({ name: "Shalwar", m: (2 * 0.6 * h + 20) / 100 + (p > 104 ? 0.25 : 0) });
    pieces.push({ name: "Dupatta", m: 2.5 });
  }
  const rounded = pieces.map((p) => ({ ...p, m: roundUp(p.m) }));
  const total = rounded.reduce((s, p) => s + p.m, 0);
  return { pieces: rounded, total };
}

/** "4.5 Meter" -> 4.5 */
export const meterValue = (label) => {
  const m = /([\d.]+)\s*meter/i.exec(label || "");
  return m ? Number(m[1]) : null;
};

export function pickFabricOption(total, options = []) {
  const vals = options.map((o) => ({ label: o, m: meterValue(o) })).filter((o) => o.m);
  if (!vals.length) return null;
  const enough = vals.filter((o) => o.m >= total - 1e-9).sort((a, b) => a.m - b.m)[0];
  if (enough) return { label: enough.label, enough: true };
  const largest = vals.sort((a, b) => b.m - a.m)[0];
  return { label: largest.label, enough: false, short: roundUp(total - largest.m) };
}

/* ---------- body shape (women) ---------- */

export const SHAPES = {
  hourglass: { name: "Hourglass", tip: "Balanced bust and hips with a defined waist. Fitted or belted kameez cuts follow your line.", keywords: ["fitted", "pret"] },
  pear: { name: "Pear", tip: "Hips are fuller than the bust. Detail near the neckline and straight or A-line kameez cuts balance the silhouette.", keywords: ["embroidered", "printed"] },
  "inverted-triangle": { name: "Inverted triangle", tip: "Shoulders and bust are broader than the hips. Flared shalwars and longer kameez add volume below.", keywords: ["maxi", "flared"] },
  apple: { name: "Apple", tip: "Fuller through the middle. Long, straight kameez cuts with a V-neckline keep the line smooth.", keywords: ["kurti", "casual"] },
  rectangle: { name: "Rectangle", tip: "Bust, waist and hips are similar. Layers, peplum cuts and embroidered panels create shape.", keywords: ["embroidered", "formal"] },
};

export function bodyShape({ bust, waist, hip }) {
  const b = num(bust), w = num(waist), h = num(hip);
  if (!(b > 40 && w > 40 && h > 40)) return null;
  const bh = (b - h) / h;
  let key;
  if (w >= 0.86 * b && w >= 0.86 * h) key = "apple";
  else if (Math.abs(bh) <= 0.05 && b - w >= 17 && h - w >= 19) key = "hourglass";
  else if (bh <= -0.05) key = "pear";
  else if (bh >= 0.05) key = "inverted-triangle";
  else key = "rectangle";
  return { key, ...SHAPES[key], ratios: { bustHip: round1(b / h), waistHip: round1(w / h) } };
}
