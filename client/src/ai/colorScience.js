// Colour science helpers shared by every WearHub AI module.
// sRGB <-> CIELAB (D65), CIE94 colour difference, HSL, and fashion colour harmony.

export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

export const hexToRgb = (hex) => {
  const h = hex.replace("#", "");
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
};

export const rgbToHex = (r, g, b) =>
  "#" + [r, g, b].map((v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, "0")).join("");

export function rgbToLab(r, g, b) {
  const lin = (c) => {
    c /= 255;
    return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  };
  const R = lin(r), G = lin(g), B = lin(b);
  const X = (R * 0.4124564 + G * 0.3575761 + B * 0.1804375) / 0.95047;
  const Y = R * 0.2126729 + G * 0.7151522 + B * 0.072175;
  const Z = (R * 0.0193339 + G * 0.119192 + B * 0.9503041) / 1.08883;
  const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  const fx = f(X), fy = f(Y), fz = f(Z);
  return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
}

export function labToRgb(L, a, b) {
  const fy = (L + 16) / 116, fx = fy + a / 500, fz = fy - b / 200;
  const inv = (t) => (t ** 3 > 0.008856 ? t ** 3 : (t - 16 / 116) / 7.787);
  const X = inv(fx) * 0.95047, Y = inv(fy), Z = inv(fz) * 1.08883;
  const R = X * 3.2404542 + Y * -1.5371385 + Z * -0.4985314;
  const G = X * -0.969266 + Y * 1.8760108 + Z * 0.041556;
  const B = X * 0.0556434 + Y * -0.2040259 + Z * 1.0572252;
  const gam = (c) => 255 * clamp(c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(Math.max(c, 0), 1 / 2.4) - 0.055, 0, 1);
  return [gam(R), gam(G), gam(B)];
}

export const hexToLab = (hex) => rgbToLab(...hexToRgb(hex));
export const labToHex = (lab) => rgbToHex(...labToRgb(...lab));

// CIE94 (graphic arts) colour difference.
export function deltaE(l1, l2) {
  const dL = l1[0] - l2[0];
  const C1 = Math.hypot(l1[1], l1[2]);
  const C2 = Math.hypot(l2[1], l2[2]);
  const dC = C1 - C2;
  const dH2 = Math.max(0, (l1[1] - l2[1]) ** 2 + (l1[2] - l2[2]) ** 2 - dC * dC);
  const sc = 1 + 0.045 * C1;
  const sh = 1 + 0.015 * C1;
  return Math.sqrt(dL * dL + (dC / sc) ** 2 + dH2 / (sh * sh));
}

export function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;
  if (d === 0) return [0, 0, l];
  const s = d / (1 - Math.abs(2 * l - 1));
  let h;
  if (max === r) h = ((g - b) / d) % 6;
  else if (max === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  h *= 60;
  if (h < 0) h += 360;
  return [h, s, l];
}
export const hexToHsl = (hex) => rgbToHsl(...hexToRgb(hex));

/* ---------- colour names used by the WearHub catalogue ---------- */

export const COLOUR_HEX = {
  "Ivory": "#f4efe1", "Beige": "#d8c3a5", "White": "#f8f8f6", "Pink": "#e9a6b8",
  "Black": "#1a1a1a", "Cream": "#f3e5c8", "Green": "#3f7d4e", "Blue": "#2f5fa5",
  "Maroon": "#6d1a2b", "Purple": "#6a3d8f", "Brown": "#6b4429", "Navy Blue": "#1c2a52",
  "Grey": "#8a8d91", "Off White": "#f1eee6", "Golden Beige": "#cdb07a", "Charcoal": "#3a3d42",
  "Jet Black": "#0b0b0c", "Sky Blue": "#8fc4e8", "Olive Green": "#6b7035", "Gold": "#c9a227",
  "Emerald": "#1d7a5b", "Red": "#b5252b", "Yellow": "#e8c547", "Orange": "#e07a2f",
  "Default": "#9a8f82",
};

export function colourHex(name) {
  if (!name) return COLOUR_HEX.Default;
  const key = Object.keys(COLOUR_HEX).find((k) => k.toLowerCase() === String(name).toLowerCase());
  if (key) return COLOUR_HEX[key];
  const lower = String(name).toLowerCase();
  const partial = Object.keys(COLOUR_HEX).find((k) => lower.includes(k.toLowerCase()));
  return partial ? COLOUR_HEX[partial] : COLOUR_HEX.Default;
}

const NAME_LABS = Object.entries(COLOUR_HEX)
  .filter(([n]) => n !== "Default")
  .map(([name, hex]) => ({ name, lab: hexToLab(hex) }));

export function nearestColourName(lab) {
  let best = NAME_LABS[0], bd = Infinity;
  for (const c of NAME_LABS) {
    const d = deltaE(lab, c.lab);
    if (d < bd) { bd = d; best = c; }
  }
  return best.name;
}

/* ---------- harmony (used by Complete the Look) ---------- */

const hueDiff = (a, b) => {
  const d = Math.abs(a - b) % 360;
  return d > 180 ? 360 - d : d;
};
export const isNeutral = ([, s, l]) => s < 0.16 || l < 0.13 || l > 0.9;

export function harmony(hexA, hexB) {
  const a = hexToHsl(hexA), b = hexToHsl(hexB);
  const na = isNeutral(a), nb = isNeutral(b);
  const contrast = Math.min(1, Math.abs(a[2] - b[2]) / 0.45) * 0.08;
  if (na && nb) return { score: Math.min(1, 0.82 + contrast), kind: "neutral pairing" };
  if (na || nb) return { score: Math.min(1, 0.88 + contrast), kind: "neutral base" };
  const d = hueDiff(a[0], b[0]);
  if (d <= 14) return { score: 0.72 + contrast * 2, kind: "tonal match" };
  if (d <= 40) return { score: 0.86 + contrast, kind: "analogous blend" };
  if (Math.abs(d - 180) <= 25) return { score: 0.84 + contrast, kind: "complementary contrast" };
  if (Math.abs(d - 150) <= 15) return { score: 0.74 + contrast, kind: "split-complementary" };
  if (Math.abs(d - 120) <= 18) return { score: 0.68 + contrast, kind: "triadic accent" };
  return { score: 0.32 + contrast, kind: "clashing tones" };
}
