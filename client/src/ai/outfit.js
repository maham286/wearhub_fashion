// "Complete the look": picks pieces from other garment roles whose colours harmonise with the chosen piece
// (neutral base, analogous, complementary...) using the CIE-based colour helpers.

import { colourHex, harmony } from "./colorScience.js";

export function roleOf(p) {
  const name = `${p.name} ${p.type}`.toLowerCase();
  if (p.category === "Accessories" || /handbag|\bbag\b|purse/.test(name)) return "bag";
  if (p.type === "Unstitched") return "fabric";
  if (/waistcoat|jacket|hoodie|shrug|coat/.test(name)) return "layer";
  return "top";
}

const WANTS = { top: ["layer", "bag"], layer: ["top", "bag"], bag: ["top", "fabric"], fabric: ["layer", "bag"] };

const audienceOk = (base, q) => {
  if (q.category === "Accessories") return base.category === "Women";
  if (base.category === "Accessories") return q.category === "Women";
  return base.category === q.category;
};

export function completeTheLook(product, colour, products, { limit = 3 } = {}) {
  const baseHex = colourHex(colour || product.colors?.[0]);
  const wants = WANTS[roleOf(product)] || ["bag"];
  const scored = [];
  for (const q of products) {
    if (q.id === product.id || q.status === "draft" || (q.stock ?? 1) <= 0) continue;
    const role = roleOf(q);
    if (!wants.includes(role) || !audienceOk(product, q)) continue;
    let best = null;
    for (const c of q.colors || []) {
      const h = harmony(baseHex, colourHex(c));
      if (!best || h.score > best.h.score) best = { c, h };
    }
    if (!best) continue;
    const priceFit = 1 - Math.min(1, Math.abs(Math.log(q.price / product.price)) / 2);
    scored.push({ product: q, role, colour: best.c, kind: best.h.kind, score: 0.85 * best.h.score + 0.15 * priceFit });
  }
  scored.sort((a, b) => b.score - a.score);
  const picked = [], seen = new Set();
  for (const s of scored) if (!seen.has(s.role) && picked.length < limit) { picked.push(s); seen.add(s.role); }
  for (const s of scored) if (picked.length < limit && !picked.includes(s)) picked.push(s);
  return picked.map((s) => ({ ...s, match: Math.round(s.score * 100) }));
}
