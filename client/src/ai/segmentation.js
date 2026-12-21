// Customer segmentation: RFM (recency, frequency, monetary) + k-means (k-means++ init, 10 restarts).

const DAY = 86400000;
const mean = (a) => (a.length ? a.reduce((s, v) => s + v, 0) / a.length : 0);

const mulberry32 = (a) => () => {
  a |= 0; a = (a + 0x6d2b79f5) | 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const d2 = (a, b) => a.reduce((s, v, i) => s + (v - b[i]) ** 2, 0);

function kmeansOnce(X, k, rnd) {
  const centres = [X[Math.floor(rnd() * X.length)].slice()];
  while (centres.length < k) {
    const dist = X.map((x) => Math.min(...centres.map((c) => d2(x, c))));
    const tot = dist.reduce((s, v) => s + v, 0);
    if (tot === 0) { centres.push(X[Math.floor(rnd() * X.length)].slice()); continue; }
    let r = rnd() * tot, i = 0;
    while (i < X.length - 1 && (r -= dist[i]) > 0) i++;
    centres.push(X[i].slice());
  }
  let assign = new Array(X.length).fill(0);
  for (let it = 0; it < 40; it++) {
    let moved = false;
    X.forEach((x, i) => {
      let b = 0, bd = Infinity;
      centres.forEach((c, ci) => { const d = d2(x, c); if (d < bd) { bd = d; b = ci; } });
      if (assign[i] !== b) { assign[i] = b; moved = true; }
    });
    centres.forEach((c, ci) => {
      const m = X.filter((_, i) => assign[i] === ci);
      if (m.length) for (let j = 0; j < c.length; j++) c[j] = mean(m.map((x) => x[j]));
    });
    if (!moved) break;
  }
  const inertia = X.reduce((s, x, i) => s + d2(x, centres[assign[i]]), 0);
  return { centres, assign, inertia };
}

export function kmeans(X, k, restarts = 10, seed = 11) {
  const rnd = mulberry32(seed);
  let best = null;
  for (let r = 0; r < restarts; r++) {
    const run = kmeansOnce(X, k, rnd);
    if (!best || run.inertia < best.inertia) best = run;
  }
  return best;
}

export const SEGMENTS = {
  champions: { name: "Champions", colour: "#2f6f4e", action: "Reward them: early access to new drops and a thank-you note." },
  loyal: { name: "Loyal", colour: "#4a6fa5", action: "Keep them buying: bundle offers on categories they already like." },
  promising: { name: "Promising", colour: "#b8862b", action: "Nudge a second order: free-delivery reminder or a small voucher." },
  atrisk: { name: "At risk", colour: "#a8433a", action: "Win them back: a personal message and a time-limited offer." },
  occasional: { name: "Occasional", colour: "#7c7468", action: "Stay in touch: seasonal lookbooks and new-arrival alerts." },
};

export function buildRFM(customers, orders, now = new Date()) {
  return customers.map((c) => {
    const mine = orders.filter((o) => o.userId === c.id && o.status !== "cancelled");
    const last = mine.reduce((m, o) => Math.max(m, +new Date(o.createdAt)), 0);
    return {
      customer: c,
      orders: mine.length,
      recency: mine.length ? Math.max(0, Math.round((+now - last) / DAY)) : null,
      frequency: mine.length,
      monetary: mine.reduce((s, o) => s + o.total, 0),
    };
  });
}

export function segmentCustomers(rfm) {
  const active = rfm.filter((r) => r.orders > 0);
  const idle = rfm.filter((r) => r.orders === 0);
  if (active.length < 4) {
    return { segments: [], idle, k: 0, note: "Need at least four customers with orders to segment." };
  }
  const feats = active.map((r) => [Math.log1p(r.recency), Math.log1p(r.frequency), Math.log1p(r.monetary)]);
  const mu = [0, 1, 2].map((j) => mean(feats.map((f) => f[j])));
  const sd = [0, 1, 2].map((j) => Math.sqrt(mean(feats.map((f) => (f[j] - mu[j]) ** 2))) || 1);
  const Z = feats.map((f) => f.map((v, j) => (v - mu[j]) / sd[j]));

  const k = Math.min(4, Math.max(2, Math.floor(active.length / 3)));
  const { centres, assign, inertia } = kmeans(Z, k);

  // describe each cluster by its real behaviour, then name it from that behaviour (not from its rank alone)
  const stats = centres.map((_, ci) => {
    const members = active.filter((_, i) => assign[i] === ci);
    return { members, avgRec: mean(members.map((m) => m.recency)), avgFreq: mean(members.map((m) => m.frequency)), avgSpend: mean(members.map((m) => m.monetary)) };
  }).filter((s) => s.members.length);
  const bestValue = Math.max(...stats.map((s) => s.avgSpend));
  const nameOf = (s) => {
    if (s.avgSpend === bestValue && s.avgFreq >= 2 && s.avgRec < 45) return "champions";
    if (s.avgRec >= 40) return "atrisk";
    if (s.avgFreq >= 3) return "loyal";
    if (s.avgFreq < 2.5 && s.avgRec <= 20) return "promising";
    return "occasional";
  };
  const grouped = {};
  for (const s of stats) (grouped[nameOf(s)] ||= []).push(...s.members);
  const ORDER = ["champions", "loyal", "promising", "occasional", "atrisk"];
  const segments = ORDER.filter((key) => grouped[key]).map((key) => {
    const members = grouped[key];
    return {
      key, ...SEGMENTS[key],
      count: members.length,
      avgRecency: Math.round(mean(members.map((m) => m.recency))),
      avgOrders: mean(members.map((m) => m.frequency)),
      avgSpend: Math.round(mean(members.map((m) => m.monetary))),
      revenue: members.reduce((s, m) => s + m.monetary, 0),
      members: members.sort((x, y) => y.monetary - x.monetary),
    };
  });
  return { segments, idle, k, inertia };
}
