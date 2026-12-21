// Sales forecasting and stock-out prediction for the admin panel.
// Candidate models: seasonal-naive, moving average, damped Holt trend, additive Holt-Winters (weekly).
// The model with the lowest error on a 7-day hold-out is used for the final forecast.

const DAY = 86400000;
const startOfDay = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
const key = (d) => startOfDay(d).getTime();
const mean = (a) => (a.length ? a.reduce((s, v) => s + v, 0) / a.length : 0);
const std = (a) => { const m = mean(a); return Math.sqrt(mean(a.map((v) => (v - m) ** 2))); };

/** orders -> [{date, value}] for the last `days` days ending today. metric: "revenue" | "units" | "orders" */
export function dailySeries(orders, { days = 60, now = new Date(), productId = null, metric = "revenue" } = {}) {
  const end = startOfDay(now).getTime();
  const buckets = new Map();
  for (let i = days - 1; i >= 0; i--) buckets.set(end - i * DAY, 0);
  for (const o of orders) {
    if (o.status === "cancelled") continue;
    const k = key(o.createdAt);
    if (!buckets.has(k)) continue;
    if (productId != null) {
      const units = o.items.filter((i) => i.productId === productId).reduce((s, i) => s + i.quantity, 0);
      if (metric === "revenue") buckets.set(k, buckets.get(k) + o.items.filter((i) => i.productId === productId).reduce((s, i) => s + i.price * i.quantity, 0));
      else buckets.set(k, buckets.get(k) + units);
    } else if (metric === "revenue") buckets.set(k, buckets.get(k) + o.total);
    else if (metric === "units") buckets.set(k, buckets.get(k) + o.items.reduce((s, i) => s + i.quantity, 0));
    else buckets.set(k, buckets.get(k) + 1);
  }
  return [...buckets.entries()].map(([t, value]) => ({ date: new Date(t), value }));
}

/* ----- models: each takes (y, h) and returns array of h forecasts ----- */

const seasonalNaive = (y, h, m = 7) => Array.from({ length: h }, (_, i) => y[y.length - m + (i % m)] ?? mean(y));
const movingAverage = (y, h, w = 7) => Array.from({ length: h }, () => mean(y.slice(-w)));

function holt(y, h, a = 0.3, b = 0.1, phi = 0.9) {
  let l = y[0], t = y.length > 1 ? y[1] - y[0] : 0;
  for (let i = 1; i < y.length; i++) {
    const pl = l;
    l = a * y[i] + (1 - a) * (pl + phi * t);
    t = b * (l - pl) + (1 - b) * phi * t;
  }
  let acc = 0, damp = 1;
  return Array.from({ length: h }, () => { damp *= phi; acc += damp; return l + acc * t; });
}

function hwRun(y, m, a, b, g) {
  let l = mean(y.slice(0, m));
  let t = (mean(y.slice(m, 2 * m)) - mean(y.slice(0, m))) / m;
  const s = y.slice(0, m).map((v) => v - l);
  let sse = 0;
  for (let i = m; i < y.length; i++) {
    const f = l + t + s[i % m];
    sse += (y[i] - f) ** 2;
    const pl = l;
    l = a * (y[i] - s[i % m]) + (1 - a) * (pl + t);
    t = b * (l - pl) + (1 - b) * t;
    s[i % m] = g * (y[i] - l) + (1 - g) * s[i % m];
  }
  return { l, t, s, sse };
}

function holtWinters(y, h, m = 7) {
  if (y.length < 2 * m) return holt(y, h);
  let best = null;
  for (const a of [0.1, 0.3, 0.5]) for (const b of [0.01, 0.05, 0.1]) for (const g of [0.1, 0.3]) {
    const r = hwRun(y, m, a, b, g);
    if (!best || r.sse < best.sse) best = r;
  }
  const n = y.length;
  return Array.from({ length: h }, (_, i) => best.l + (i + 1) * best.t * 0.8 + best.s[(n + i) % m]);
}

const MODELS = {
  "Holt-Winters (weekly)": holtWinters,
  "Damped Holt trend": holt,
  "Seasonal naive": seasonalNaive,
  "7-day moving average": movingAverage,
};

export function forecast(series, horizon = 7) {
  const y = series.map((p) => p.value);
  const lastDate = series[series.length - 1].date;
  const out = { model: null, points: [], mae: null, wape: null, weekError: null, backtest: [], history: series };
  if (y.length < 10) {
    const f = movingAverage(y, horizon);
    out.model = "7-day moving average";
    out.points = f.map((v, i) => ({ date: new Date(+lastDate + (i + 1) * DAY), value: Math.max(0, v), low: 0, high: Math.max(0, v) * 1.4 }));
    return out;
  }
  const hold = 7;
  const train = y.slice(0, -hold), actual = y.slice(-hold);
  let best = null;
  for (const [name, fn] of Object.entries(MODELS)) {
    if (name.startsWith("Holt-Winters") && train.length < 21) continue;
    const pred = fn(train, hold).map((v) => Math.max(0, v));
    const mae = mean(pred.map((p, i) => Math.abs(p - actual[i])));
    if (!best || mae < best.mae) best = { name, mae, pred };
  }
  const fn = MODELS[best.name];
  const f = fn(y, horizon).map((v) => Math.max(0, v));
  const resid = best.pred.map((p, i) => actual[i] - p);
  const sigma = Math.max(std(resid), mean(actual) * 0.05);
  const total = actual.reduce((s, v) => s + v, 0);
  out.model = best.name;
  out.mae = best.mae;
  // WAPE = total absolute miss / total actual. Daily sales include zero days, which makes MAPE explode.
  out.wape = total > 0 ? best.pred.reduce((s, p, i) => s + Math.abs(p - actual[i]), 0) / total : null;
  out.weekError = total > 0 ? Math.abs(best.pred.reduce((s, v) => s + v, 0) - total) / total : null;
  out.backtest = actual.map((a, i) => ({ date: series[series.length - hold + i].date, actual: a, predicted: best.pred[i] }));
  out.points = f.map((v, i) => ({
    date: new Date(+lastDate + (i + 1) * DAY),
    value: v,
    low: Math.max(0, v - 1.28 * sigma * Math.sqrt(1 + i * 0.08)),
    high: v + 1.28 * sigma * Math.sqrt(1 + i * 0.08),
  }));
  return out;
}

/* ----- stock-out prediction ----- */

export function stockForecast(products, orders, { window = 21, now = new Date() } = {}) {
  const rows = products.map((p) => {
    const s = dailySeries(orders, { days: window, now, productId: p.id, metric: "units" }).map((x) => x.value);
    // exponentially weighted daily rate (recent days count more)
    let w = 0, acc = 0;
    s.forEach((v, i) => { const wi = Math.pow(0.93, s.length - 1 - i); acc += wi * v; w += wi; });
    const rate = acc / (w || 1);
    const stock = p.stock ?? 0;
    const daysLeft = rate > 0.01 ? stock / rate : Infinity;
    const status = stock <= 0 ? "out" : daysLeft < 7 ? "critical" : daysLeft < 14 ? "soon" : "ok";
    const reorder = Math.max(0, Math.ceil((rate * 30 - stock) / 5) * 5);
    return { product: p, rate, stock, daysLeft, status, reorder, sold: s.reduce((a, b) => a + b, 0) };
  });
  return rows.sort((a, b) => (a.daysLeft === b.daysLeft ? b.rate - a.rate : a.daysLeft - b.daysLeft));
}
