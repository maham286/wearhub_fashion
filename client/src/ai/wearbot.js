// WearBot - shopping assistant that understands English and Roman Urdu.
//  1. normalise()        : lower-case, strip punctuation, map Roman Urdu words to canonical tokens
//  2. classifyIntent()   : Multinomial Naive Bayes trained on the phrases below when the module loads
//  3. extractEntities()  : category, fabric type, colours, budget, occasion, season, order id, body measurements
//  4. searchProducts()   : hard filters (category / type / budget) + TF-IDF cosine + colour (CIE94) + occasion keywords
//  5. reply()            : response in the language the shopper used

import { colourHex, deltaE, hexToLab } from "./colorScience.js";
import { predictSize } from "./sizeAdvisor.js";

/* ---------- 1. normalisation ---------- */

const SYN = {
  // categories
  aurat: "women", aurtein: "women", khawateen: "women", ladies: "women", lady: "women", larki: "women", female: "women", woman: "women", womens: "women", womans: "women", women: "women",
  mard: "men", gents: "men", gent: "men", larka: "men", mens: "men", man: "men", male: "men", men: "men",
  bacha: "kids", bache: "kids", bachay: "kids", bachon: "kids", bachi: "kids", bachiyan: "kids", baby: "kids", child: "kids", children: "kids", toddler: "kids", boys: "kids", girls: "kids", boy: "kids", girl: "kids", kids: "kids", kid: "kids",
  // occasions
  shaadi: "wedding", shadi: "wedding", barat: "wedding", walima: "wedding", mehndi: "wedding", nikah: "wedding", wedding: "wedding", bridal: "wedding",
  eid: "eid", festive: "eid", festival: "eid", tehwar: "eid",
  party: "party", function: "party", dawat: "party", event: "party",
  formal: "formal", office: "formal", job: "formal", interview: "formal",
  casual: "casual", daily: "casual", rozana: "casual", everyday: "casual", ghar: "casual",
  nightwear: "nightwear", sleepwear: "nightwear", pajama: "nightwear", pyjama: "nightwear",
  // seasons
  garmi: "summer", garmiyon: "summer", garmiyo: "summer", summer: "summer", hot: "summer",
  sardi: "winter", sardiyon: "winter", sardiyo: "winter", winter: "winter", cold: "winter", thand: "winter", thandi: "winter",
  // price words
  sasta: "cheap", sasti: "cheap", sastay: "cheap", cheap: "cheap", affordable: "cheap",
  // colours
  lal: "red", laal: "red", red: "red",
  kala: "black", kali: "black", kaala: "black", black: "black",
  safed: "white", safaid: "white", white: "white",
  neela: "blue", neeli: "blue", nila: "blue", blue: "blue",
  hara: "green", hari: "green", sabz: "green", green: "green",
  gulabi: "pink", pink: "pink",
  peela: "yellow", peeli: "yellow", zard: "yellow", yellow: "yellow",
  narangi: "orange", orange: "orange",
  jamni: "purple", baingani: "purple", purple: "purple",
  bhura: "brown", bhoora: "brown", brown: "brown",
  sunehri: "gold", golden: "gold", gold: "gold",
  grey: "grey", gray: "grey", slate: "grey",
  maroon: "maroon", navy: "navy", beige: "beige", cream: "cream", ivory: "ivory", charcoal: "charcoal", olive: "olive", emerald: "emerald",
  // generic
  kapray: "clothes", kapre: "clothes", kapra: "clothes", kapda: "clothes", clothes: "clothes", clothing: "clothes",
  dikhao: "show", dikha: "show", dikhaye: "show", dikhain: "show", show: "show", batao: "show", bataiye: "show", suggest: "show", recommend: "show",
  chahiye: "want", chahiyey: "want", chahye: "want", chahiay: "want", want: "want", need: "want", looking: "want",
  nahin: "nahi", nai: "nahi", nhi: "nahi",
  salaam: "salam", assalamualaikum: "salam", assalamoalaikum: "salam", aoa: "salam", slam: "salam",
  shukriya: "thanks", thanks: "thanks", thank: "thanks", thankyou: "thanks", jazakallah: "thanks", meherbani: "thanks",
  khuda: "bye", hafiz: "bye", bye: "bye", goodbye: "bye", allah: "bye",
};

const RU_MARKERS = new Set("hai hain hy mujhe mjhe chahiye chahiyey chahye kya kaun kaunsa kitna kitni kitne dikhao dikha batao kapray kapre shaadi shadi sasta sasti nahi nahin mera meri mere aap aapka liye wala wali walay bohat bahut acha achi kaisa kaisi kab kahan kidhar karna karo kar sakta sakti sakte hoga hogi mein se ke ki ka ko par pe tak andar zyada kam bachon bachi bacha aurat mard salam shukriya kala kali kaala lal laal safed safaid neela neeli hara hari gulabi peela peeli sabz bhura bhoora sunehri jamni narangi garmi sardi bachay bachon".split(" ").filter((w) => !["se", "ke", "ki", "ka", "ko", "par", "pe", "tak", "mein", "kar", "karo"].includes(w)));

const STOP = new Set("any going offers offer discount sale promo code coupon items item right now koi kuch kab whats what which how much many new naya naye latest arrival arrivals products product gift best seller do does did will would should may might get give buy order a an the i me my to for of in on at is are am be do you your can could please pls show want need looking find something some any have has with and or it this that there want clothes hai hain ka ki ke ko se mein par ho kya mujhe aap liye wala wali under below above over than less more between within upto budget cheap rs pkr cm kg".split(" "));

export function normalise(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/(\d)\s*(k)\b/g, (_, n) => `${n}000`)
    .replace(/[^a-z0-9\s\-]/g, " ")
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => SYN[w] || w);
}

export function detectLanguage(text) {
  const raw = String(text || "").toLowerCase().replace(/[^a-z\s]/g, " ").split(/\s+/).filter(Boolean);
  if (!raw.length) return "en";
  const ru = raw.filter((w) => RU_MARKERS.has(w)).length;
  return ru >= 2 || ru / raw.length >= 0.3 ? "ur" : "en";
}

/* ---------- 2. intent classifier ---------- */

const INTENT_DATA = {
  greet: ["hello", "hi", "hey there", "good morning", "good evening", "salam", "salam kya haal hai", "hi how are you", "hello wearhub", "aoa"],
  product_search: [
    "show me red kurta", "i need a suit for wedding", "mujhe shaadi ke liye suit chahiye", "men kurta under 5000", "kids dress for eid",
    "do you have winter khaddar", "kapray dikhao", "gulabi lawn suit dikhao", "looking for a handbag", "suggest something for summer",
    "unstitched fabric for men", "new arrivals", "show me black shirt", "women ready to wear", "bachon ke liye kapray dikhao",
    "kala kurta chahiye", "garmi ke liye lawn", "sardi ka suit chahiye", "something casual for office", "party dress for girls",
    "5000 se kam suit dikhao", "men waistcoat", "women formal outfit", "i want a blue denim jacket", "eid ke liye bachon ka suit",
    "recommend a gift", "gift for my sister", "kuch acha dikhao", "best seller", "find me a cotton shirt",
    "show me something under 3000", "wedding outfit for women", "mard ke liye kapra", "boys shalwar kameez", "abaya",
  ],
  discount_offers: ["any discount", "do you have sale", "offers", "sale items", "koi sale hai", "discount kab hai", "sasta kuch dikhao", "kam price wale kapray", "promo code", "coupon", "any offer going on"],
  size_help: [
    "what size should i buy", "size guide", "mera size kya hoga", "kaunsa size lun", "i am 170 cm and 70 kg which size", "fitting kaisi hai",
    "help me choose a size", "size chart", "mera qad 165 aur wazan 60 kg hai kaunsa size", "will it fit me", "meri height 5 7 hai size batao",
  ],
  order_tracking: ["where is my order", "track my order", "order status", "mera order kahan hai", "parcel kab aaye ga", "order kab pohnchega", "track order wh-10004", "my order has not arrived", "order ka status batao", "delivery status"],
  shipping_info: ["delivery charges", "how much is shipping", "free delivery", "delivery fee kitni hai", "shipping cost", "delivery charges kitne hain", "do you offer free shipping", "delivery kitne ka hai", "kitne din mein delivery"],
  payment_info: ["payment methods", "can i pay cash on delivery", "jazzcash accept karte hain", "easypaisa", "cod available hai", "how can i pay", "card payment", "payment kaise karun", "do you accept credit card"],
  return_policy: ["return policy", "can i exchange", "wapis kar sakte hain", "exchange hoga", "refund", "i want to return", "kapra wapis karna hai", "exchange policy kya hai", "money back"],
  capabilities: ["what can you do", "help", "madad", "how can you help me", "tum kya kar sakte ho", "features", "colour match", "virtual try on", "kya kya kar sakte ho"],
  thanks: ["thank you", "thanks a lot", "shukriya", "bohat shukriya", "great thanks", "jazakallah"],
  bye: ["bye", "goodbye", "see you", "allah hafiz", "khuda hafiz", "talk later"],
};

function trainIntents() {
  const counts = {}, totals = {}, docs = {};
  const vocab = new Set();
  let N = 0;
  for (const [intent, phrases] of Object.entries(INTENT_DATA)) {
    counts[intent] = new Map(); totals[intent] = 0; docs[intent] = phrases.length; N += phrases.length;
    for (const ph of phrases) {
      for (const w of normalise(ph)) {
        counts[intent].set(w, (counts[intent].get(w) || 0) + 1);
        totals[intent]++; vocab.add(w);
      }
    }
  }
  return { counts, totals, docs, N, V: vocab.size, vocab, intents: Object.keys(INTENT_DATA) };
}
const NB = trainIntents();

export function classifyIntent(text) {
  const toks = normalise(text);
  const known = toks.filter((w) => NB.vocab.has(w)).length;
  const logp = {};
  for (const it of NB.intents) {
    let lp = Math.log(NB.docs[it] / NB.N);
    for (const w of toks) lp += Math.log(((NB.counts[it].get(w) || 0) + 0.5) / (NB.totals[it] + 0.5 * NB.V));
    logp[it] = lp;
  }
  const max = Math.max(...Object.values(logp));
  const ex = Object.entries(logp).map(([k, v]) => [k, Math.exp(v - max)]);
  const z = ex.reduce((s, [, v]) => s + v, 0);
  const ranked = ex.map(([k, v]) => ({ intent: k, p: v / z })).sort((a, b) => b.p - a.p);
  return { intent: ranked[0].intent, confidence: ranked[0].p, ranked, known };
}

/* ---------- 3. entities ---------- */

const GARMENT = new Set(["kurta", "kurti", "shirt", "suit", "jacket", "abaya", "dress", "frock", "hoodie", "waistcoat", "handbag", "maxi", "denim", "nightwear", "shalwar", "kameez", "t-shirt", "lawn", "linen", "khaddar", "chiffon", "silk", "boski", "cotton"]);
const stem = (w) => (GARMENT.has(w) ? w : GARMENT.has(w.replace(/s$/, "")) ? w.replace(/s$/, "") : w);

const OCCASIONS = {
  wedding: ["embroidered", "luxury", "silk", "chiffon", "formal", "maxi", "evening", "royal", "boski", "three piece", "waistcoat"],
  eid: ["festive", "embroidered", "party", "traditional", "chiffon", "waistcoat", "kurta", "eid"],
  party: ["party", "festive", "evening", "frock", "embroidered", "maxi", "formal"],
  formal: ["formal", "premium", "classic", "shirt", "waistcoat", "wash and wear", "executive", "kurta"],
  casual: ["casual", "cotton", "everyday", "kurti", "t-shirt", "denim", "printed", "lawn"],
  nightwear: ["nightwear", "soft"],
};
const SEASONS = {
  summer: ["lawn", "linen", "summer", "cotton", "lightweight", "breathable", "t-shirt"],
  winter: ["khaddar", "winter", "hoodie", "warm"],
};
const COLOUR_WORDS = {
  red: "Red", black: "Black", white: "White", blue: "Blue", green: "Green", pink: "Pink", yellow: "Yellow", orange: "Orange",
  purple: "Purple", brown: "Brown", gold: "Gold", grey: "Grey", maroon: "Maroon", navy: "Navy Blue", beige: "Beige", cream: "Cream",
  ivory: "Ivory", charcoal: "Charcoal", olive: "Olive Green", emerald: "Emerald",
};

const parseBudget = (norm) => {
  const s = norm.join(" ");
  const nums = [...s.matchAll(/\b(\d{3,6})\b/g)].map((m) => ({ v: Number(m[1]), i: m.index }));
  const prices = nums.filter((n) => n.v >= 300 && !/\b(cm|kg)\b/.test(s.slice(n.i, n.i + String(n.v).length + 4)));
  if (!prices.length) return null;
  const range = /\b(\d{3,6})\s*(?:to|se|-|and)\s*(\d{3,6})\b/.exec(s);
  if (range && Number(range[2]) >= 300) return { min: Number(range[1]), max: Number(range[2]) };
  const n = prices[0];
  const before = s.slice(Math.max(0, n.i - 24), n.i);
  const after = s.slice(n.i + String(n.v).length, n.i + String(n.v).length + 22);
  if (/(above|over|more than|at least|minimum|min)\s*$/.test(before) || /^\s*(se|ya|or)?\s*(zyada|ziada|upar|more|above|plus)/.test(after)) return { min: n.v };
  return { max: n.v };
};

const parseBody = (text) => {
  const t = String(text || "").toLowerCase();
  const out = {};
  const cm = /(\d{3})\s*cm/.exec(t);
  const ft = /\b([4-6])\s*(?:'|ft|feet|foot|fut)?\s*(\d{1,2})?\s*(?:"|inch|inches|in)?\b(?=[^\d]*(?:height|qad|tall|ft|feet|fut|'))/.exec(t) || /\b([4-6])\s*(?:'|ft|feet|foot)\s*(\d{1,2})?/.exec(t);
  if (cm) out.height = Number(cm[1]);
  else if (ft) out.height = Math.round((Number(ft[1]) * 12 + Number(ft[2] || 0)) * 2.54);
  const kg = /(\d{2,3})\s*(?:kg|kilo|kgs)/.exec(t);
  if (kg) out.weight = Number(kg[1]);
  return out;
};

export function extractEntities(text, products = []) {
  const norm = normalise(text);
  const e = { colours: [], occasions: [], seasons: [], tokens: [] };
  const raw = String(text || "").toLowerCase();

  for (const w of norm) {
    if (["women", "men", "kids"].includes(w)) e.category = w[0].toUpperCase() + w.slice(1);
    if (OCCASIONS[w]) e.occasions.push(w);
    if (SEASONS[w]) e.seasons.push(w);
    if (COLOUR_WORDS[w]) e.colours.push(COLOUR_WORDS[w]);
  }
  if (/handbag|\bbag\b|purse|accessor/.test(raw)) e.category = "Accessories";
  if (/\bunstitched\b|\bfabric\b|\bthaan\b|\bmeter\b/.test(raw)) e.type = "Unstitched";
  else if (/\bstitched\b|ready to wear|\bpret\b|\bready\b/.test(raw)) e.type = "Ready to Wear";
  if (norm.includes("cheap")) e.cheap = true;
  if (/\bnew\b|\bnaya\b|\bnaye\b|latest|arrival/.test(raw)) e.isNew = true;
  if (/\bsale\b|discount|offer/.test(raw)) e.sale = true;
  e.budget = parseBudget(norm);
  const order = /wh-?\s?(\d{4,6})/i.exec(raw);
  if (order) e.orderId = `WH-${order[1]}`;
  e.body = parseBody(text);
  if (/\bmen\b|\bmard\b|gents/.test(raw) && !e.category) e.gender = "men";
  if (e.category === "Men") e.gender = "men";
  if (e.category === "Women") e.gender = "women";

  const named = new Set([...Object.keys(COLOUR_WORDS), ...Object.keys(OCCASIONS), ...Object.keys(SEASONS), "women", "men", "kids", "cheap"]);
  e.tokens = norm.filter((w) => !STOP.has(w) && !named.has(w) && !/^\d+$/.test(w) && w.length > 2).map(stem);
  return e;
}

/* ---------- 4. product search ---------- */

const textOf = (p) => `${p.name} ${p.category} ${p.type} ${p.description} ${(p.colors || []).join(" ")}`.toLowerCase();

function tfidf(products) {
  const docs = products.map((p) => textOf(p).split(/[^a-z0-9\-]+/).filter(Boolean));
  const df = new Map();
  docs.forEach((d) => new Set(d).forEach((w) => df.set(w, (df.get(w) || 0) + 1)));
  const idf = (w) => Math.log((products.length + 1) / ((df.get(w) || 0) + 1)) + 1;
  return { docs, idf };
}

function colourMatch(product, wanted) {
  if (!wanted.length) return 0;
  let best = 0;
  for (const w of wanted) {
    const wl = hexToLab(colourHex(w));
    for (const c of product.colors || []) {
      if (c.toLowerCase() === w.toLowerCase()) return 1;
      const sim = Math.max(0, 1 - deltaE(wl, hexToLab(colourHex(c))) / 28);
      best = Math.max(best, sim * 0.9);
    }
  }
  return best;
}

export function searchProducts(products, e, { limit = 4 } = {}) {
  const live = products.filter((p) => p.status !== "draft" && (p.stock ?? 1) > 0);
  const { docs, idf } = tfidf(live);
  const hard = (p, relaxBudget) => {
    if (e.category && p.category !== e.category) return false;
    if (e.type && p.type !== e.type) return false;
    if (e.sale && !(p.oldPrice > p.price)) return false;
    if (!relaxBudget && e.budget) {
      if (e.budget.max && p.price > e.budget.max) return false;
      if (e.budget.min && p.price < e.budget.min) return false;
    }
    return true;
  };
  let pool = live.map((p, i) => ({ p, i })).filter(({ p }) => hard(p, false));
  let relaxed = false;
  if (!pool.length && e.budget) {
    pool = live.map((p, i) => ({ p, i })).filter(({ p }) => hard(p, true));
    relaxed = pool.length > 0;
  }
  const required = e.tokens.filter((w) => GARMENT.has(w));
  if (required.length) {
    const narrowed = pool.filter(({ p }) => required.some((w) => textOf(p).includes(w)));
    if (narrowed.length) pool = narrowed;
  }
  const scored = pool.map(({ p, i }) => {
    const text = textOf(p);
    let kw = 0, kn = 0;
    for (const o of e.occasions) for (const k of OCCASIONS[o]) { kn++; if (text.includes(k)) kw++; }
    for (const s of e.seasons) for (const k of SEASONS[s]) { kn++; if (text.includes(k)) kw++; }
    const kwScore = kn ? Math.min(1, (kw / Math.max(2, kn * 0.35))) : 0;
    const cm = colourMatch(p, e.colours);
    let tf = 0;
    if (e.tokens.length) {
      const dset = docs[i];
      let dot = 0, nq = 0, nd = 0;
      for (const w of new Set(e.tokens)) { const wi = idf(w); nq += wi * wi; if (dset.includes(w)) dot += wi * wi; }
      for (const w of new Set(dset)) nd += idf(w) ** 2;
      tf = dot / (Math.sqrt(nq) * Math.sqrt(nd) || 1);
    }
    let budgetFit = 0;
    if (e.budget?.max) budgetFit = Math.max(0, p.price / e.budget.max) * 0.12;
    const cheapBonus = e.cheap ? (1 - p.price / 9000) * 0.25 : 0;
    const saleBonus = e.sale && p.oldPrice > p.price ? (1 - p.price / p.oldPrice) * 0.5 : 0;
    const score = saleBonus + 0.4 * kwScore + 0.32 * cm + 0.28 * Math.min(1, tf * 3) + budgetFit + cheapBonus + (e.isNew && p.isNew ? 0.15 : 0) + (p.isNew ? 0.01 : 0);
    const reasons = [];
    if (cm >= 0.85) reasons.push(`${e.colours.join("/")} available`);
    if (kwScore > 0.4) reasons.push([...e.occasions, ...e.seasons][0]);
    if (e.budget?.max && !relaxed) reasons.push(`under Rs. ${e.budget.max.toLocaleString("en-PK")}`);
    if (e.sale && p.oldPrice > p.price) reasons.push(`${Math.round((1 - p.price / p.oldPrice) * 100)}% off`);
    return { product: p, score, reasons };
  });
  const filtered = e.colours.length || e.occasions.length || e.seasons.length || e.tokens.length
    ? scored.filter((s) => s.score > 0.06)
    : scored;
  const sorted = relaxed
    ? filtered.sort((a, b) => a.product.price - b.product.price || b.score - a.score)
    : filtered.sort((a, b) => b.score - a.score);
  return { results: sorted.slice(0, limit), relaxed };
}

/* ---------- 5. replies ---------- */

const rs = (n) => `Rs. ${n.toLocaleString("en-PK")}`;
const budgetText = (e) => (e.budget?.min && e.budget?.max ? ` between ${rs(e.budget.min)} and ${rs(e.budget.max)}` : e.budget?.max ? ` under ${rs(e.budget.max)}` : e.budget?.min ? ` above ${rs(e.budget.min)}` : "");
const budgetTextUr = (e) => (e.budget?.min && e.budget?.max ? ` ${rs(e.budget.min)} se ${rs(e.budget.max)} ke beech` : e.budget?.max ? ` ${rs(e.budget.max)} ke andar` : e.budget?.min ? ` ${rs(e.budget.min)} se upar` : "");

const T = {
  en: {
    greet: "Hello! I'm WearBot. I can find outfits by colour, occasion or budget, help with sizing, and check your order.",
    greetUr: null,
    found: (n, e) => `Here ${n === 1 ? "is" : "are"} ${n} ${n === 1 ? "match" : "matches"}${budgetText(e)}.`,
    relaxed: (e) => `Nothing fits under Rs. ${e.budget.max.toLocaleString("en-PK")} exactly, so these are the closest options.`,
    none: "I couldn't find a match for that. Try a colour, an occasion (wedding, Eid, casual) or a category.",
    sale: (n) => `There ${n === 1 ? "is" : "are"} ${n} ${n === 1 ? "item" : "items"} on sale right now.`,
    noSale: "Nothing is marked down at the moment. New arrivals are worth a look.",
    ship: (fee, free) => `Delivery is Rs. ${fee} per order, and free when your bag is Rs. ${free.toLocaleString("en-PK")} or more.`,
    pay: (list) => `You can pay with ${list}.`,
    returns: "For returns or exchanges, write to info@wearhubfashion.com with your order number and we will help.",
    orderNeedLogin: "Please sign in so I can look up your order.",
    orderAsk: "Send me your order number (it looks like WH-10004) and I will check it.",
    orderNotFound: (id) => `I couldn't find order ${id} on your account.`,
    order: (o) => `Order ${o.id} is ${o.status}. Total Rs. ${o.total.toLocaleString("en-PK")}, ${o.items.length} ${o.items.length === 1 ? "item" : "items"}. Payment: ${o.payment.status}.`,
    sizeAskGender: "Is this for men or women? Add your height and weight too, for example: women 165 cm 60 kg.",
    sizeAskBody: "Tell me your height and weight (for example 170 cm, 68 kg) and I will suggest a size.",
    size: (s, r, g) => `For ${g}, I'd suggest size ${s.size}${s.alt ? ` (or ${s.alt} for a looser fit)` : ""} based on ${r.height} cm and ${r.weight} kg. Confidence ${s.confidence}%. Say "men" or "women" to switch.`,
    capabilities: "I can: find outfits by colour, budget and occasion; suggest a size; track an order; and answer questions about delivery, payment and returns.",
    thanks: "You're welcome. Anything else you'd like to find?",
    bye: "Goodbye! Come back any time.",
    fallback: "I didn't quite get that. You can ask for something like \"black kurta under 5000\" or \"wedding suit for women\".",
  },
  ur: {
    greet: "Assalam o Alaikum! Main WearHub ka assistant hoon. Main rang, mauqa ya budget ke hisaab se kapray dhoond sakta hoon, size bata sakta hoon aur aapka order check kar sakta hoon.",
    found: (n, e) => `Yeh rahe ${n} ${n === 1 ? "match" : "matches"}${budgetTextUr(e)}.`,
    relaxed: (e) => `Rs. ${e.budget.max.toLocaleString("en-PK")} ke andar exact kuch nahi mila, is liye sab se qareeb options dikha raha hoon.`,
    none: "Is ke mutabiq kuch nahi mila. Koi rang, mauqa (shaadi, Eid, casual) ya category likh kar dobara try karein.",
    sale: (n) => `Is waqt ${n} cheezein sale par hain.`,
    noSale: "Abhi koi cheez sale par nahi hai. New arrivals zaroor dekhein.",
    ship: (fee, free) => `Delivery charges Rs. ${fee} per order hain, aur Rs. ${free.toLocaleString("en-PK")} ya us se zyada ki shopping par delivery free hai.`,
    pay: (list) => `Aap ${list} se payment kar sakte hain.`,
    returns: "Return ya exchange ke liye info@wearhubfashion.com par order number ke saath email karein, hum madad karenge.",
    orderNeedLogin: "Order check karne ke liye pehle sign in karein.",
    orderAsk: "Apna order number bhejein (jaise WH-10004), main check kar deta hoon.",
    orderNotFound: (id) => `Aapke account mein order ${id} nahi mila.`,
    order: (o) => `Order ${o.id} ka status ${o.status} hai. Total Rs. ${o.total.toLocaleString("en-PK")}, ${o.items.length} items. Payment: ${o.payment.status}.`,
    sizeAskGender: "Yeh men ke liye hai ya women ke liye? Apna qad aur wazan bhi likhein, jaise: women 165 cm 60 kg.",
    sizeAskBody: "Apna qad aur wazan likhein (jaise 170 cm, 68 kg), main size bata deta hoon.",
    size: (s, r, g) => `${g} ke liye ${r.height} cm aur ${r.weight} kg ke hisaab se size ${s.size}${s.alt ? ` (khulay fit ke liye ${s.alt})` : ""} theek rahega. Confidence ${s.confidence}%.`,
    capabilities: "Main rang, budget aur mauqe ke hisaab se kapray dhoond sakta hoon, size bata sakta hoon, order track kar sakta hoon, aur delivery, payment aur return ke sawalon ka jawab de sakta hoon.",
    thanks: "Shukriya! Kuch aur dhoondna ho to batayein.",
    bye: "Allah hafiz! Phir milenge.",
    fallback: "Main samajh nahi paya. Aap aise likh sakte hain: \"kala kurta 5000 se kam\" ya \"shaadi ke liye suit\".",
  },
};

export const STARTER_CHIPS = {
  en: ["Show new arrivals", "Black kurta under 5000", "Wedding outfit for women", "What size should I buy?", "Delivery charges"],
  ur: ["Naye arrivals dikhao", "Kala kurta 5000 se kam", "Shaadi ke liye suit", "Mera size kya hoga?", "Delivery charges"],
};

/**
 * ctx: { products, user, getOrder, shipping:{fee, freeOver}, payments:{key:label}, memory }
 * returns { text, products:[{product,reasons}], actions:[{label,to}], chips:[], lang, intent, memory }
 */
export function reply(message, ctx) {
  const lang = detectLanguage(message);
  const t = T[lang];
  const memory = { ...(ctx.memory || {}) };
  const e = extractEntities(message, ctx.products);
  const { intent: nbIntent, confidence, known } = classifyIntent(message);

  const hasSearchSignal = Boolean(e.category || e.type || e.colours.length || e.occasions.length || e.seasons.length || e.budget || e.isNew || e.sale || e.cheap);
  let intent = nbIntent;
  if (e.orderId) intent = "order_tracking";
  else if ((intent === "greet" || intent === "thanks" || intent === "bye") && hasSearchSignal) intent = "product_search";
  else if (known === 0 && hasSearchSignal) intent = "product_search";
  else if (known === 0) intent = "fallback";
  else if (confidence < 0.25 && hasSearchSignal) intent = "product_search";
  else if (confidence < 0.25) intent = "fallback";
  if (intent === "size_help" && !e.body.height && hasSearchSignal && !/size|fit|fitting/.test(String(message).toLowerCase())) intent = "product_search";
  if (e.sale && intent === "product_search") intent = "discount_offers";

  if (e.gender) memory.gender = e.gender;
  const out = { lang, intent, text: "", products: [], actions: [], chips: [], memory };

  switch (intent) {
    case "greet": out.text = t.greet; out.chips = STARTER_CHIPS[lang]; break;
    case "thanks": out.text = t.thanks; break;
    case "bye": out.text = t.bye; break;
    case "capabilities":
      out.text = t.capabilities;
      out.actions = [{ label: "Colour match", to: "/studio/colour" }, { label: "Size & fabric", to: "/studio/size" }, { label: "Snap & match", to: "/studio/snap" }];
      out.chips = STARTER_CHIPS[lang];
      break;
    case "shipping_info": out.text = t.ship(ctx.shipping.fee, ctx.shipping.freeOver); break;
    case "payment_info": out.text = t.pay(Object.values(ctx.payments).join(", ")); break;
    case "return_policy": out.text = t.returns; break;
    case "order_tracking": {
      if (!ctx.user) { out.text = t.orderNeedLogin; out.actions = [{ label: "Sign in", to: "/login" }]; break; }
      if (!e.orderId) { out.text = t.orderAsk; out.actions = [{ label: "My orders", to: "/account" }]; break; }
      const o = ctx.getOrder(e.orderId);
      if (!o || (o.userId !== ctx.user.id && ctx.user.role !== "admin")) { out.text = t.orderNotFound(e.orderId); break; }
      out.text = t.order(o);
      out.actions = [{ label: "View in account", to: "/account" }];
      break;
    }
    case "size_help": {
      const gender = e.gender || memory.gender;
      const body = { ...(memory.body || {}), ...e.body };
      memory.body = body;
      if (!(body.height && body.weight)) {
        out.text = t.sizeAskBody;
        out.actions = [{ label: "Open size advisor", to: "/studio/size" }];
        break;
      }
      if (!gender) { out.text = t.sizeAskGender; break; }
      const s = predictSize({ gender, height: body.height, weight: body.weight });
      out.text = t.size(s, body, gender);
      out.actions = [{ label: "Full size & fabric advisor", to: "/studio/size" }];
      break;
    }
    case "discount_offers":
    case "product_search": {
      if (intent === "discount_offers") e.sale = true;
      if (!e.category && memory.category && !hasSearchSignal) e.category = memory.category;
      const { results, relaxed } = searchProducts(ctx.products, e);
      if (e.category) memory.category = e.category;
      if (!results.length) { out.text = intent === "discount_offers" ? t.noSale : t.none; out.chips = STARTER_CHIPS[lang].slice(0, 3); break; }
      out.products = results;
      out.text = relaxed ? t.relaxed(e) : intent === "discount_offers" ? t.sale(results.length) : t.found(results.length, e);
      out.actions = [{ label: lang === "ur" ? "Shop mein dekhein" : "Open in shop", to: shopLink(e) }];
      break;
    }
    default: out.text = t.fallback; out.chips = STARTER_CHIPS[lang];
  }
  return out;
}

function shopLink(e) {
  const p = new URLSearchParams();
  if (e.category) p.set("category", e.category);
  if (e.type) p.set("type", e.type);
  if (e.sale) p.set("sale", "1");
  if (e.isNew) p.set("tag", "new");
  const s = p.toString();
  return s ? `/shop?${s}` : "/shop";
}
