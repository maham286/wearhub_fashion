// Review sentiment model (English + Roman Urdu).
// Multinomial Naive Bayes (unigrams + bigrams, Laplace smoothing, negation marking)
// trained on a built-in labelled corpus when the module loads, plus an aspect detector.

const POS = [
  "love this kurta the fabric is so soft and the fit is perfect", "excellent quality and fast delivery",
  "beautiful embroidery exactly like the pictures", "very comfortable and stylish will order again",
  "great value for money", "the colour is gorgeous and looks premium", "perfect size and amazing stitching",
  "my daughter loves this dress", "highly recommend this", "lovely fabric true to size", "arrived early and well packed",
  "superb quality for the price", "looks elegant and i got so many compliments", "soft cotton breathable and light",
  "worth every rupee", "fits perfectly and looks stunning", "nice classy design and the packaging was great",
  "amazing product very happy with it", "good quality fabric and lovely colour", "beautiful and the material feels premium",
  "bohat acha kapra hai aur fitting bilkul perfect", "kapray ki quality zabardast hai", "mujhe bohat pasand aaya rang bohat khubsurat hai",
  "delivery time par aa gayi packing achi thi", "paisa wasool bohat sohna suit", "stitching kamal ki hai", "dobara order karungi shandar",
  "bachon ko bohat pasand aaya soft kapra", "bohat khoobsurat embroidery bilkul tasveer jaisa", "sasta aur acha maal",
  "fabric mulayam hai aur size bilkul theek", "bohat acha product hai mashallah", "shandar quality aur jaldi delivery",
  "rang bohat piyara hai aur kapra premium lagta hai", "bilkul perfect fit aur acha kapra",
];
const NEG = [
  "not good", "not good at all", "not worth it", "not happy with this", "not as good as expected", "acha nahi hai", "pasand nahi aaya",
  "poor quality fabric very thin", "colour faded after the first wash", "size is too small and does not fit",
  "delivery was late and the packaging was damaged", "not as shown in the pictures", "stitching came apart",
  "waste of money very disappointed", "fabric is rough and uncomfortable", "the colour is different from the picture",
  "too expensive for this quality", "terrible experience will not buy again", "the shirt shrunk after washing",
  "received the wrong size", "cheap material and bad finishing", "worst purchase returning it", "very bad stitching threads hanging",
  "looks nothing like the photo", "delayed delivery and no response from support", "bad quality and a waste of money",
  "kapra bohat ghatiya hai", "rang bilkul alag hai tasveer se", "size chota aaya fitting theek nahi", "delivery bohat late hui",
  "paisay zaya ho gaye bekar quality", "dhulai ke baad rang utar gaya", "silai kharab hai dhaga nikal raha hai",
  "bilkul pasand nahi aaya wapis karna hai", "bohat mehnga hai is quality ke hisaab se", "packing kharab thi aur kapra patla hai",
  "mayoos hui dobara nahi lungi", "bekar product hai bilkul na lein", "kapra kharab aur size bhi galat",
];
const NEU = [
  "not bad", "not bad not great", "its okay average quality", "decent for the price nothing special", "fabric is fine but the colour is slightly different",
  "fit is ok delivery took a week", "not bad", "average product", "theek thak hai", "kuch khas nahi average hai",
  "ok hai magar rang thora alag hai", "it is fine i guess", "so so quality",
];

const NORMALISE = {
  nahin: "nahi", nai: "nahi", nahi: "nahi", nhi: "nahi",
  acha: "acha", achha: "acha", achi: "acha", acchi: "acha", accha: "acha", achay: "acha",
  bohat: "bohat", boht: "bohat", bahut: "bohat", bhot: "bohat",
  kapra: "kapra", kapray: "kapra", kapda: "kapra",
  khubsurat: "khoobsurat", khubsoorat: "khoobsurat", khoobsoorat: "khoobsurat",
  bekar: "bekar", bakwas: "bekar", kharab: "kharab", kharaab: "kharab",
  paisa: "paisa", paise: "paisa", paisay: "paisa", mehnga: "mehnga", mehenga: "mehnga", mahnga: "mehnga",
  zabardast: "zabardast", zabardust: "zabardast", shandaar: "shandar", shandar: "shandar",
};
const NEGATORS = new Set(["not", "no", "never", "nahi", "dont", "doesnt", "didnt", "isnt", "wasnt", "cant", "wont", "cannot", "na"]);

export function tokenise(text) {
  const raw = String(text || "").toLowerCase().replace(/n't/g, "nt").replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter(Boolean);
  const out = [];
  let neg = 0;
  for (const w0 of raw) {
    const w = NORMALISE[w0] || w0;
    if (NEGATORS.has(w)) { neg = 3; out.push(w); continue; }
    out.push(neg > 0 ? `NOT_${w}` : w);
    if (neg > 0) neg--;
  }
  return out;
}

const features = (text) => {
  const t = tokenise(text);
  const f = [...t];
  for (let i = 0; i < t.length - 1; i++) f.push(`${t[i]}_${t[i + 1]}`);
  return f;
};

function train() {
  const classes = { positive: POS, neutral: NEU, negative: NEG };
  const counts = {}, totals = {}, docs = {};
  const vocab = new Set();
  let N = 0;
  for (const [c, list] of Object.entries(classes)) {
    counts[c] = new Map(); totals[c] = 0; docs[c] = list.length; N += list.length;
    for (const doc of list) {
      for (const f of features(doc)) {
        counts[c].set(f, (counts[c].get(f) || 0) + 1);
        totals[c]++; vocab.add(f);
      }
    }
  }
  return { counts, totals, docs, N, V: vocab.size, classes: Object.keys(classes) };
}
const MODEL = train();
export const MODEL_INFO = { documents: MODEL.N, vocabulary: MODEL.V };

export function classify(text) {
  const f = features(text);
  const logp = {};
  for (const c of MODEL.classes) {
    let lp = Math.log(MODEL.docs[c] / MODEL.N);
    for (const x of f) lp += Math.log(((MODEL.counts[c].get(x) || 0) + 1) / (MODEL.totals[c] + MODEL.V));
    logp[c] = lp;
  }
  const max = Math.max(...Object.values(logp));
  const ex = Object.fromEntries(Object.entries(logp).map(([c, v]) => [c, Math.exp(v - max)]));
  const z = Object.values(ex).reduce((s, v) => s + v, 0);
  const p = Object.fromEntries(Object.entries(ex).map(([c, v]) => [c, v / z]));
  return { probs: p, score: p.positive - p.negative };
}

export function analyseReview({ text, rating }) {
  const t = classify(text);
  const r = rating ? (Number(rating) - 3) / 2 : 0;
  let score = rating ? 0.65 * t.score + 0.35 * r : t.score;
  // A review praising one thing and criticising another is "mixed", not negative.
  const aspects = Object.values(aspectSentiment(text));
  const mixed = aspects.includes("positive") && aspects.includes("negative");
  if (mixed) score = Math.max(-0.19, Math.min(0.19, score * 0.4));
  const label = score > 0.2 ? "positive" : score < -0.2 ? "negative" : "neutral";
  return { label, score: Math.round(score * 100) / 100, mixed };
}

/* ---------- aspects ---------- */

export const ASPECTS = {
  quality: ["quality", "fabric", "kapra", "material", "stitching", "silai", "finishing", "soft", "thin", "patla", "mulayam", "cotton", "embroidery"],
  fit: ["size", "fit", "fitting", "small", "large", "chota", "bara", "tight", "loose", "shrunk"],
  delivery: ["delivery", "late", "packaging", "packing", "courier", "shipping", "arrived", "delayed", "jaldi"],
  price: ["price", "expensive", "cheap", "value", "mehnga", "sasta", "paisa", "rupee", "money"],
  colour: ["colour", "color", "rang", "shade", "faded", "picture", "photo", "tasveer"],
};

export function aspectSentiment(text) {
  const sentences = String(text || "").split(/[.!?\n]+|\bbut\b|\blekin\b|\bmagar\b/i).map((s) => s.trim()).filter((s) => s.length > 2);
  const out = {};
  for (const s of sentences) {
    const toks = new Set(tokenise(s).map((x) => x.replace(/^NOT_/, "")));
    const sc = classify(s).score;
    for (const [a, words] of Object.entries(ASPECTS)) {
      if (words.some((w) => toks.has(w))) (out[a] ||= []).push(sc);
    }
  }
  return Object.fromEntries(
    Object.entries(out).map(([a, arr]) => {
      const avg = arr.reduce((s, v) => s + v, 0) / arr.length;
      return [a, avg > 0.15 ? "positive" : avg < -0.15 ? "negative" : "neutral"];
    })
  );
}

/** Aggregate for the admin dashboard. reviews: [{rating,text,sentiment?}] */
export function summarise(reviews) {
  const total = reviews.length;
  const labels = { positive: 0, neutral: 0, negative: 0 };
  const aspects = {};
  for (const a of Object.keys(ASPECTS)) aspects[a] = { positive: 0, neutral: 0, negative: 0 };
  let ratingSum = 0, scoreSum = 0;
  for (const r of reviews) {
    const s = r.sentiment || analyseReview(r);
    labels[s.label]++;
    scoreSum += s.score;
    ratingSum += Number(r.rating) || 0;
    for (const [a, l] of Object.entries(aspectSentiment(r.text))) aspects[a][l]++;
  }
  return {
    total, labels,
    avgRating: total ? ratingSum / total : 0,
    avgScore: total ? scoreSum / total : 0,
    aspects,
  };
}

/** Words most associated with positive or negative reviews (log-odds), for "what customers praise / complain about" */
export function topTerms(reviews, label = "negative", n = 6) {
  const stop = new Set("the a an and is it this that was for of to in with i my me very so but are be as on at we you they have has had not no after first aur hai hain ki ka ke bhi tha thi hua hui ho se mein par magar lekin kar ko ne".split(" "));
  const count = (list) => {
    const m = new Map();
    for (const r of list) for (const w of new Set(tokenise(r.text).filter((x) => !x.startsWith("NOT_") && !stop.has(x) && x.length > 2))) m.set(w, (m.get(w) || 0) + 1);
    return m;
  };
  const mine = reviews.filter((r) => (r.sentiment || analyseReview(r)).label === label);
  const others = reviews.filter((r) => (r.sentiment || analyseReview(r)).label !== label);
  const a = count(mine), b = count(others);
  return [...a.entries()]
    .map(([w, c]) => ({ word: w, count: c, lift: Math.log((c + 1) / (mine.length + 2)) - Math.log(((b.get(w) || 0) + 1) / (others.length + 2)) }))
    .filter((x) => x.count >= 2 && x.lift > 0)
    .sort((x, y) => y.lift - x.lift || y.count - x.count)
    .slice(0, n);
}
