// Run with:  npm test      (Node 18+, no extra packages)
import test from "node:test";
import assert from "node:assert/strict";
import { copyFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

import { analysePhoto, rankProductsForSeason } from "../src/ai/skinTone.js";
import { describeImage, similarity } from "../src/ai/imageDescriptor.js";
import { deltaE, harmony, rgbToLab, labToRgb } from "../src/ai/colorScience.js";
import { bodyShape, fabricNeeded, kidsSize, pickFabricOption, predictSize } from "../src/ai/sizeAdvisor.js";
import { analyseReview, aspectSentiment } from "../src/ai/sentiment.js";
import { classifyIntent, extractEntities, reply } from "../src/ai/wearbot.js";
import { dailySeries, forecast, stockForecast } from "../src/ai/forecast.js";
import { buildRFM, segmentCustomers } from "../src/ai/segmentation.js";
import { completeTheLook } from "../src/ai/outfit.js";

// catalogue lives in a .jsx file, so copy it to a temp .mjs to import it from Node
const dir = mkdtempSync(join(tmpdir(), "wh-"));
copyFileSync(new URL("../src/data/catalogData.jsx", import.meta.url), join(dir, "catalog.mjs"));
const { products: raw } = await import(pathToFileURL(join(dir, "catalog.mjs")).href);
const products = raw.map((p) => ({ stock: 25, status: "active", ...p }));

const selfie = (skin, bg = [40, 90, 160], W = 240, H = 300) => {
  const data = new Uint8ClampedArray(W * H * 4);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4, dx = (x - W / 2) / (W * 0.3), dy = (y - H * 0.42) / (H * 0.3);
    const n = ((x * 7 + y * 13) % 11) - 5;
    const c = dx * dx + dy * dy < 1 ? skin.map((v) => v + n) : bg;
    data.set([c[0], c[1], c[2], 255], i);
  }
  return { data, width: W, height: H };
};
const flat = (c, W = 80, H = 100) => {
  const d = new Uint8ClampedArray(W * H * 4);
  for (let i = 0; i < W * H; i++) d.set([c[0], c[1], c[2], 255], i * 4);
  return { data: d, width: W, height: H };
};

test("colour space round trip and distance", () => {
  const back = labToRgb(...rgbToLab(120, 80, 200)).map(Math.round);
  assert.deepEqual(back, [120, 80, 200]);
  assert.ok(deltaE(rgbToLab(0, 0, 0), rgbToLab(255, 255, 255)) > 90);
});

test("skin analysis: undertone, depth, season", () => {
  const warm = analysePhoto(selfie([240, 205, 165]));
  assert.equal(warm.ok, true); assert.equal(warm.undertone, "warm"); assert.equal(warm.season, "Spring");
  const cool = analysePhoto(selfie([238, 200, 190]));
  assert.equal(cool.undertone, "cool"); assert.equal(cool.season, "Summer");
  const deep = analysePhoto(selfie([110, 70, 50]));
  assert.equal(deep.depth, "deep"); assert.equal(deep.season, "Winter");
});

test("skin analysis rejects non-face images", () => {
  assert.equal(analysePhoto(selfie([40, 90, 160], [40, 90, 160])).ok, false);        // plain blue
  assert.equal(analysePhoto(flat([236, 228, 206], 240, 300)).ok, false);              // cream fabric
});

test("season ranking prefers palette colours", () => {
  const winter = rankProductsForSeason("Winter", products).slice(0, 5).map((r) => r.colour);
  assert.ok(winter.every((c) => /Black|Navy|Emerald|Charcoal|Blue|Maroon|Red/.test(c)), winter.join());
});

test("visual descriptor similarity is sensible", () => {
  const black = describeImage(flat([20, 20, 22])), black2 = describeImage(flat([26, 26, 30]));
  const red = describeImage(flat([230, 60, 70])), white = describeImage(flat([240, 235, 225]));
  assert.ok(similarity(black, black2) > 0.9);
  assert.ok(similarity(black, red) < 0.4 && similarity(black, white) < 0.4);
});

test("colour harmony", () => {
  assert.equal(harmony("#1a1a1a", "#d8c3a5").kind, "neutral base");
  assert.equal(harmony("#2f5fa5", "#e07a2f").kind, "complementary contrast");
  assert.ok(harmony("#b5252b", "#e07a2f").score < harmony("#1a1a1a", "#d8c3a5").score);
});

test("size prediction is monotonic and respects fit preference", () => {
  const order = ["XS", "S", "M", "L", "XL", "XXL"];
  const sizes = [52, 62, 75, 92].map((w) => predictSize({ gender: "women", height: 165, weight: w }).size);
  for (let i = 1; i < sizes.length; i++) assert.ok(order.indexOf(sizes[i]) >= order.indexOf(sizes[i - 1]), sizes.join());
  const reg = predictSize({ gender: "women", height: 160, weight: 60, bust: 90, waist: 72, hip: 96 });
  const rel = predictSize({ gender: "women", height: 160, weight: 60, bust: 90, waist: 72, hip: 96, fit: "relaxed" });
  assert.ok(order.indexOf(rel.size) >= order.indexOf(reg.size));
  assert.ok(reg.confidence > predictSize({ gender: "women", height: 160, weight: 60 }).confidence - 1);
});

test("kids size, fabric and body shape", () => {
  assert.equal(kidsSize({ age: 5, height: 108 }).size, "4-5Y");
  assert.equal(kidsSize({ height: 128 }, ["2-3Y", "4-5Y", "6-7Y"]).offered, "6-7Y");
  const f = fabricNeeded({ gender: "men", height: 178, chest: 100, waist: 88 });
  assert.ok(f.total >= 4 && f.total <= 5);
  assert.equal(pickFabricOption(f.total, ["4 Meter", "4.5 Meter"]).label, "4.5 Meter");
  assert.equal(pickFabricOption(6, ["4 Meter", "4.5 Meter"]).enough, false);
  assert.equal(bodyShape({ bust: 86, waist: 70, hip: 100 }).key, "pear");
  assert.equal(bodyShape({ bust: 100, waist: 76, hip: 90 }).key, "inverted-triangle");
});

test("sentiment: English, Roman Urdu, negation and mixed reviews", () => {
  assert.equal(analyseReview({ text: "Beautiful fabric and perfect fit, very happy!", rating: 5 }).label, "positive");
  assert.equal(analyseReview({ text: "Bohat acha suit hai, delivery bhi jaldi aayi", rating: 5 }).label, "positive");
  assert.equal(analyseReview({ text: "kapra bohat ghatiya hai aur size bhi chota", rating: 1 }).label, "negative");
  assert.equal(analyseReview({ text: "not good at all", rating: 2 }).label, "negative");
  assert.equal(analyseReview({ text: "not bad" }).label, "neutral");
  const mixed = analyseReview({ text: "Rang bilkul tasveer jaisa hai, lekin delivery late hui", rating: 4 });
  assert.equal(mixed.label, "neutral"); assert.equal(mixed.mixed, true);
  assert.equal(aspectSentiment("colour faded after wash").colour, "negative");
});

test("WearBot: intents, entities, budgets, language", () => {
  assert.equal(classifyIntent("delivery charges kitne hain").intent, "shipping_info");
  const e = extractEntities("5000 se kam kala kurta dikhao");
  assert.deepEqual(e.budget, { max: 5000 }); assert.deepEqual(e.colours, ["Black"]);
  assert.deepEqual(extractEntities("between 2000 and 4000 women").budget, { min: 2000, max: 4000 });
  assert.deepEqual(extractEntities("men shirt 3000 se zyada").budget, { min: 3000 });
  assert.equal(extractEntities("kids dress for eid").category, "Kids");

  const base = { products, user: null, getOrder: () => null, shipping: { fee: 250, freeOver: 5000 }, payments: { cod: "Cash on Delivery" } };
  const hello = reply("hello", base); assert.equal(hello.intent, "greet");
  const r = reply("black kurta under 5000", base);
  assert.equal(r.lang, "en"); assert.ok(r.products.length > 0);
  assert.ok(r.products.every((x) => x.product.price <= 5000));
  assert.equal(r.products[0].product.name, "Premium Men's Kurta");
  const ur = reply("mujhe shaadi ke liye suit chahiye", base); assert.equal(ur.lang, "ur"); assert.ok(ur.products.length > 0);
  assert.equal(reply("kala kurta 5000 se kam", base).lang, "ur");
  assert.equal(reply("black kurta under 5000", base).lang, "en");
  const cheap = reply("red shirt under 1000", base); assert.ok(/closest/.test(cheap.text));
  assert.equal(reply("asdf qwerty", base).intent, "fallback");
  assert.match(reply("track my order WH-10004", base).text, /sign in/i);
});

test("WearBot: order lookup is private to the owner", () => {
  const order = { id: "WH-10004", userId: 2, status: "shipped", total: 5000, items: [1], payment: { status: "unpaid" } };
  const ctx = (user) => ({ products, user, getOrder: (id) => (id === order.id ? order : null), shipping: { fee: 250, freeOver: 5000 }, payments: {} });
  assert.match(reply("track WH-10004", ctx({ id: 2, role: "customer" })).text, /shipped/);
  assert.match(reply("track WH-10004", ctx({ id: 3, role: "customer" })).text, /couldn't find/);
});

// deterministic noisy series with weekly seasonality + growth
const makeOrders = () => {
  let seed = 5; const rnd = () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296);
  const now = new Date(), DAY = 864e5, out = [];
  for (let d = 74; d >= 0; d--) {
    const dt = new Date(+now - d * DAY), dow = dt.getDay();
    const n = Math.max(0, Math.round(2 + (75 - d) * 0.03 + (dow === 5 || dow === 6 ? 2.5 : 0) + (rnd() - 0.5) * 2));
    for (let i = 0; i < n; i++) {
      const p = products[Math.floor(rnd() * products.length)];
      out.push({ id: out.length, userId: 2 + Math.floor(rnd() * 8), status: "delivered", createdAt: dt.toISOString(), total: p.price, items: [{ productId: p.id, price: p.price, quantity: 1 }] });
    }
  }
  return { orders: out, now };
};

test("forecast: picks a model, stays non-negative, reports error", () => {
  const { orders, now } = makeOrders();
  const f = forecast(dailySeries(orders, { days: 60, now }), 7);
  assert.equal(f.points.length, 7);
  assert.ok(f.points.every((p) => p.value >= 0 && p.low <= p.value && p.value <= p.high));
  assert.ok(f.weekError < 0.35, `week error ${f.weekError}`);
  assert.equal(forecast(dailySeries(orders, { days: 8, now }), 3).model, "7-day moving average");
});

test("stock forecast flags fast sellers", () => {
  const { orders, now } = makeOrders();
  const low = products.map((p) => ({ ...p, stock: 1 }));
  const rows = stockForecast(low, orders, { now });
  assert.ok(rows.some((r) => r.status === "critical"));
  assert.ok(rows[0].daysLeft <= rows[rows.length - 1].daysLeft);
});

test("segmentation separates high-value from lapsed customers", () => {
  const now = new Date(), DAY = 864e5, orders = [];
  const add = (uid, n, ago, total) => { for (let i = 0; i < n; i++) orders.push({ userId: uid, status: "delivered", total, createdAt: new Date(+now - (ago + i * 3) * DAY).toISOString() }); };
  const people = Array.from({ length: 12 }, (_, i) => ({ id: i + 1, name: `C${i}` }));
  people.forEach((p, i) => { if (i < 4) add(p.id, 12, 2, 6000); else if (i < 8) add(p.id, 2, 60, 2500); else add(p.id, 1, 25, 3000); });
  const { segments } = segmentCustomers(buildRFM(people, orders, now));
  assert.ok(segments.length >= 3);
  assert.ok(segments[0].avgSpend > segments[segments.length - 1].avgSpend);
  assert.ok(segments.find((s) => s.key === "atrisk")?.avgRecency > 45);
});

test("complete the look suggests other roles with harmonious colour", () => {
  const kurta = products.find((p) => p.name === "Premium Men's Kurta");
  const picks = completeTheLook(kurta, "Black", products);
  assert.ok(picks.length >= 1);
  assert.ok(picks.every((p) => p.product.category === "Men" && p.product.id !== kurta.id && p.match >= 60));
});
