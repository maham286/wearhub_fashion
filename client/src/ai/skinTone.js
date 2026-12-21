// Personal colour analysis from a selfie.
// Pipeline: skin-pixel segmentation (YCbCr + RGB rules) -> outlier rejection in CIELAB ->
// undertone (CIELAB hue angle) + depth (Individual Typology Angle) -> colour season ->
// catalogue ranking by CIE94 distance to the season palette.
// Runs fully in the browser; the photo never leaves the device.

import { deltaE, hexToLab, labToHex, rgbToLab, colourHex } from "./colorScience.js";

export const SEASONS = {
  Spring: {
    tagline: "Warm, light and clear",
    best: [["Peach", "#f6b48f"], ["Coral", "#ee735a"], ["Warm Ivory", "#f4ecd2"], ["Turquoise", "#2bb3a7"], ["Leaf Green", "#6fae4b"], ["Golden Yellow", "#eebf3a"], ["Camel", "#c19a6b"], ["Warm Pink", "#f08ea3"]],
    avoid: [["Black", "#111111"], ["Charcoal", "#3a3d42"], ["Icy Grey", "#b9c0c9"]],
    tip: "Choose fresh, sunlit shades. Cream and ivory flatter you more than stark white.",
  },
  Summer: {
    tagline: "Cool, light and soft",
    best: [["Rose Pink", "#e3a1b5"], ["Lavender", "#b9a6d3"], ["Powder Blue", "#a9c6e6"], ["Soft Teal", "#6aa6a6"], ["Dusty Mauve", "#a67c8c"], ["Cool Grey", "#9aa3ad"], ["Soft Navy", "#4a5d85"], ["Raspberry", "#b0446a"]],
    avoid: [["Orange", "#e07a2f"], ["Mustard", "#d19a2a"], ["Golden Beige", "#cdb07a"]],
    tip: "Choose muted, cool shades. Soft navy works better on you than jet black.",
  },
  Autumn: {
    tagline: "Warm, rich and earthy",
    best: [["Olive", "#6b7035"], ["Rust", "#b5532a"], ["Mustard", "#d19a2a"], ["Terracotta", "#c0694b"], ["Chocolate", "#5a3a26"], ["Warm Maroon", "#7a2a2a"], ["Forest Green", "#2f5d3a"], ["Golden Beige", "#cdb07a"]],
    avoid: [["Icy Pink", "#f3c6d7"], ["Sky Blue", "#8fc4e8"], ["Cool Grey", "#9aa3ad"]],
    tip: "Choose deep, earthy shades. Gold and bronze embroidery suits you best.",
  },
  Winter: {
    tagline: "Cool, deep and high-contrast",
    best: [["Black", "#111111"], ["Pure White", "#ffffff"], ["Navy", "#1c2a52"], ["Emerald", "#1d7a5b"], ["Royal Blue", "#2a4fb3"], ["Ruby Red", "#b01a3a"], ["Fuchsia", "#c2185b"], ["Charcoal", "#3a3d42"]],
    avoid: [["Beige", "#d8c3a5"], ["Peach", "#f6b48f"], ["Mustard", "#d19a2a"]],
    tip: "Choose bold, clear shades. High contrast pairs like black with white suit you.",
  },
};

const SEASON_LABS = Object.fromEntries(
  Object.entries(SEASONS).map(([k, v]) => [k, {
    best: v.best.map(([name, hex]) => ({ name, hex, lab: hexToLab(hex) })),
    avoid: v.avoid.map(([name, hex]) => ({ name, hex, lab: hexToLab(hex) })),
  }])
);

export function isSkin(r, g, b) {
  const cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b;
  const cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;
  return cb >= 77 && cb <= 127 && cr >= 133 && cr <= 173 && r > g && r > b && r >= 50;
}

const median = (arr) => {
  const s = [...arr].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

/** img: { data: Uint8ClampedArray (RGBA), width, height } */
export function extractSkin(img) {
  const { data, width, height } = img;
  const step = Math.max(1, Math.floor(Math.max(width, height) / 160));
  const x0 = Math.floor(width * 0.2), x1 = Math.floor(width * 0.8);
  const y0 = Math.floor(height * 0.08), y1 = Math.floor(height * 0.8);
  const labs = [];
  let roi = 0;
  for (let y = y0; y < y1; y += step) {
    for (let x = x0; x < x1; x += step) {
      roi++;
      const i = (y * width + x) * 4;
      if (data[i + 3] < 200) continue;
      const r = data[i], g = data[i + 1], b = data[i + 2];
      if (isSkin(r, g, b)) labs.push(rgbToLab(r, g, b));
    }
  }
  if (roi === 0 || labs.length < 60) return { ok: false, reason: "no-skin", coverage: roi ? labs.length / roi : 0 };

  const med = [median(labs.map((l) => l[0])), median(labs.map((l) => l[1])), median(labs.map((l) => l[2]))];
  const kept = labs.filter((l) => deltaE(l, med) < 14);
  if (kept.length < 50) return { ok: false, reason: "unstable", coverage: labs.length / roi };

  // a real selfie always has eyes, hair, lips and background in the frame; a frame that is almost all "skin" is a fabric or wall
  if (labs.length / roi > 0.88) return { ok: false, reason: "no-face", coverage: labs.length / roi };

  const mean = [0, 1, 2].map((k) => kept.reduce((s, l) => s + l[k], 0) / kept.length);
  const spread = Math.sqrt(kept.reduce((s, l) => s + deltaE(l, mean) ** 2, 0) / kept.length);
  return { ok: true, lab: mean, samples: kept.length, coverage: labs.length / roi, spread };
}

export function classifySkin(lab) {
  const [L, a, b] = lab;
  const hue = (Math.atan2(b, a) * 180) / Math.PI;
  const chroma = Math.hypot(a, b);
  const ita = (Math.atan2(L - 50, b) * 180) / Math.PI;

  const undertone = hue < 48 ? "cool" : hue > 57 ? "warm" : "neutral";
  const depth = ita > 41 ? "light" : ita > 10 ? "medium" : "deep";

  let season;
  if (undertone === "cool") season = ita > 35 ? "Summer" : "Winter";
  else if (undertone === "warm") season = ita > 35 ? "Spring" : "Autumn";
  else season = ita > 41 ? "Summer" : ita > 10 ? "Autumn" : "Winter";

  const edge = undertone === "neutral" ? Math.min(Math.abs(hue - 48), Math.abs(hue - 57)) : Math.min(Math.abs(hue - 48), Math.abs(hue - 57)) + 3;
  return { undertone, depth, season, hue, chroma, ita, edge };
}

export function analysePhoto(img) {
  const skin = extractSkin(img);
  if (!skin.ok) return skin;
  const profile = classifySkin(skin.lab);
  // human skin sits in a narrow band of CIELAB: red-yellow, with moderate chroma
  if (skin.lab[1] < 6 || profile.hue < 25 || profile.hue > 80 || profile.chroma < 11) return { ok: false, reason: "no-face", coverage: skin.coverage };
  const sampleScore = Math.min(1, skin.samples / 600);
  const stability = Math.max(0, 1 - skin.spread / 12);
  const confidence = Math.round(100 * (0.45 * sampleScore + 0.4 * stability + 0.15 * Math.min(1, profile.edge / 5)));
  return { ok: true, ...skin, ...profile, skinHex: labToHex(skin.lab), confidence: Math.max(35, Math.min(96, confidence)) };
}

const sim = (dE) => 1 / (1 + (dE / 22) ** 2);

/** Rank catalogue products for a season. Returns [{product, score, colour, hex, why}] */
export function rankProductsForSeason(season, products) {
  const pal = SEASON_LABS[season];
  const out = [];
  for (const p of products) {
    let best = null;
    for (const colour of p.colors || []) {
      const hex = colourHex(colour);
      const lab = hexToLab(hex);
      let good = 0, goodName = "";
      for (const c of pal.best) {
        const s = sim(deltaE(lab, c.lab));
        if (s > good) { good = s; goodName = c.name; }
      }
      let bad = 0;
      for (const c of pal.avoid) bad = Math.max(bad, sim(deltaE(lab, c.lab)));
      const score = Math.max(0, good - 0.55 * bad);
      if (!best || score > best.score) best = { score, colour, hex, close: goodName, clash: bad > 0.6 };
    }
    if (best) {
      out.push({
        product: p,
        score: Math.round(best.score * 100),
        colour: best.colour,
        hex: best.hex,
        why: best.clash ? `${best.colour} is close to a shade that washes you out` : `${best.colour} sits close to ${best.close}`,
      });
    }
  }
  return out.sort((a, b) => b.score - a.score);
}
