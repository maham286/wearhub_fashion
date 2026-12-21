// WEARHUB - local data store (localStorage).
// Backend (PHP API) zip mein nahi tha, is liye sab kuch browser mein chalta hai.
// Baad mein is file ke functions ko API calls se replace kar sakte hain.
import { products as seedProducts } from "./catalogData";

import { analyseReview } from "../ai/sentiment.js";

const KEYS = {
  users: "wh_users",
  orders: "wh_orders",
  products: "wh_products",
  session: "wh_session",
  reviews: "wh_reviews",
  demo: "wh_demo_history_v1",
};
const wishKey = (owner) => `wh_wishlist_${owner}`;

export const FREE_SHIPPING_OVER = 5000;
export const SHIPPING_FEE = 250;
export const ORDER_STATUSES = ["pending", "processing", "shipped", "delivered", "cancelled"];
export const PAYMENT_METHODS = {
  cod: "Cash on Delivery",
  jazzcash: "JazzCash",
  easypaisa: "Easypaisa",
  card: "Credit / Debit Card",
};

export const money = (n) => `Rs. ${Number(n || 0).toLocaleString("en-PK")}`;

const read = (key, fallback) => {
  try {
    const v = localStorage.getItem(key);
    return v ? JSON.parse(v) : fallback;
  } catch {
    return fallback;
  }
};
const write = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
};

const daysAgo = (n, hour = 14) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  d.setHours(hour, 20, 0, 0);
  return d.toISOString();
};

/* ---------- SEED ---------- */

const SEED_USERS = [
  { id: 1, name: "WearHub Admin", email: "admin@admin.com", password: "password", role: "admin", phone: "", address: "", city: "", createdAt: daysAgo(60) },
  { id: 2, name: "Ayesha Khan", email: "demo@wearhub.com", password: "demo123", role: "customer", phone: "0300-1234567", address: "House 12, Street 4, Satellite Town", city: "Gujranwala", createdAt: daysAgo(30) },
  { id: 3, name: "Hamza Ali", email: "hamza@example.com", password: "hamza123", role: "customer", phone: "0321-7654321", address: "Flat 5, Gulberg III", city: "Lahore", createdAt: daysAgo(18) },
  { id: 4, name: "Sana Malik", email: "sana@example.com", password: "sana123", role: "customer", phone: "0333-1112233", address: "45-B, F-7 Markaz", city: "Islamabad", createdAt: daysAgo(9) },
];

// [userId, daysAgo, [[productId, size, color, qty]], status, method]
const SEED_ORDERS = [
  [2, 13, [[1, "Unstitched", "Ivory", 1]], "delivered", "cod"],
  [3, 11, [[3, "M", "Black", 1], [6, "L", "Blue", 2]], "delivered", "card"],
  [4, 9, [[2, "S", "Pink", 2]], "delivered", "jazzcash"],
  [2, 7, [[5, "Unstitched", "Pink", 1]], "shipped", "cod"],
  [3, 5, [[4, "4-5Y", "Cream", 1], [7, "2-3Y", "White", 1]], "shipped", "easypaisa"],
  [4, 3, [[1, "Unstitched", "Beige", 1]], "processing", "card"],
  [2, 2, [[6, "M", "White", 1]], "processing", "cod"],
  [3, 1, [[3, "L", "White", 1]], "pending", "cod"],
  [4, 0, [[2, "M", "White", 1], [5, "Unstitched", "Green", 1]], "pending", "jazzcash"],
];

const calcTotals = (items) => {
  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
  const shipping = subtotal >= FREE_SHIPPING_OVER || subtotal === 0 ? 0 : SHIPPING_FEE;
  return { subtotal, shipping, total: subtotal + shipping };
};
export { calcTotals };

function buildSeedOrders() {
  return SEED_ORDERS.map(([uid, ago, lines, status, method], idx) => {
    const user = SEED_USERS.find((u) => u.id === uid);
    const items = lines.map(([pid, size, color, quantity]) => {
      const p = seedProducts.find((x) => x.id === pid);
      return { productId: pid, name: p.name, image: p.image, size, color, price: p.price, quantity };
    });
    const t = calcTotals(items);
    return {
      id: `WH-${10001 + idx}`,
      userId: uid,
      customer: { name: user.name, email: user.email, phone: user.phone },
      shipping: { address: user.address, city: user.city, postal: "", notes: "" },
      items,
      subtotal: t.subtotal,
      shippingFee: t.shipping,
      total: t.total,
      payment: { method, status: method === "cod" && status !== "delivered" ? "unpaid" : "paid" },
      status,
      createdAt: daysAgo(ago, 10 + idx),
    };
  });
}

function ensureSeed() {
  if (!localStorage.getItem(KEYS.users)) write(KEYS.users, SEED_USERS);
  if (!localStorage.getItem(KEYS.orders)) write(KEYS.orders, buildSeedOrders());
  if (!localStorage.getItem(KEYS.products)) {
    write(KEYS.products, seedProducts.map((p) => ({ stock: 25, status: "active", ...p })));
  }
}
try { ensureSeed(); } catch { /* storage blocked */ }

/* ---------- DEMO HISTORY ----------
   Adds ~75 days of realistic orders, 22 demo customers and customer reviews ONCE, so the admin
   forecasting / segmentation / sentiment screens have data to work with.
   Set DEMO_HISTORY = false to skip it. Demo users are flagged `demo: true`. */
const DEMO_HISTORY = true;

const mulberry = (a) => () => {
  a |= 0; a = (a + 0x6d2b79f5) | 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const DEMO_PEOPLE = [
  ["Fatima Noor", "Lahore"], ["Usman Tariq", "Karachi"], ["Zainab Raza", "Islamabad"], ["Bilal Ahmed", "Faisalabad"], ["Mariam Saeed", "Multan"],
  ["Hassan Javed", "Sahiwal"], ["Iqra Aslam", "Lahore"], ["Ali Haider", "Rawalpindi"], ["Hira Shah", "Karachi"], ["Saad Mehmood", "Gujranwala"],
  ["Nimra Butt", "Lahore"], ["Daniyal Khan", "Peshawar"], ["Areeba Malik", "Islamabad"], ["Talha Iqbal", "Sialkot"], ["Sadia Rauf", "Faisalabad"],
  ["Hamid Siddiqui", "Karachi"], ["Rabia Anwar", "Multan"], ["Owais Qureshi", "Lahore"], ["Mehwish Ali", "Sahiwal"], ["Faizan Rehman", "Quetta"],
  ["Anam Fatima", "Hyderabad"], ["Shayan Gul", "Bahawalpur"],
];
// persona: [orders min, orders max, newest order (days ago) range, oldest allowed (days ago)]
const PERSONAS = {
  champion: [16, 22, [0, 4], 75], loyal: [7, 10, [1, 10], 75], promising: [1, 3, [0, 9], 30],
  lapsed: [3, 5, [42, 60], 78], occasional: [1, 3, [22, 55], 70],
};
const PERSONA_PLAN = ["champion", "champion", "champion", "loyal", "loyal", "loyal", "loyal", "promising", "promising", "promising", "promising", "promising",
  "lapsed", "lapsed", "lapsed", "lapsed", "occasional", "occasional", "occasional", "occasional", "occasional", "promising"];

const REVIEW_TEXT = {
  5: ["Beautiful fabric and the fit is perfect. Delivery was quick too.", "Bohat acha kapra hai aur stitching kamal ki hai. Dobara order karungi.", "Colour is exactly like the pictures and the quality feels premium.", "Paisa wasool! Size bilkul theek aaya aur packing achi thi.", "Soft, breathable and looks elegant. Got so many compliments."],
  4: ["Good quality for the price, the colour is lovely.", "Acha product hai, delivery thori late hui magar kapra mulayam hai.", "Nice fit and fabric. Packaging could be better.", "Rang bohat khoobsurat hai, size thora loose hai lekin theek hai."],
  3: ["It's okay, average quality for the price.", "Theek thak hai, kuch khas nahi.", "Fabric is fine but the colour is slightly different from the photo."],
  2: ["Colour is different from the picture and the fabric feels thin.", "Delivery bohat late hui aur packing kharab thi.", "Size chota aaya, fitting theek nahi."],
  1: ["Poor quality, the colour faded after the first wash. Waste of money.", "Kapra bohat ghatiya hai, bilkul pasand nahi aaya.", "Stitching came apart and support did not respond."],
};

function ensureDemoHistory() {
  if (!DEMO_HISTORY || localStorage.getItem(KEYS.demo)) return;
  const rnd = mulberry(20260);
  const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
  const users = read(KEYS.users, SEED_USERS);
  const orders = read(KEYS.orders, []);
  const products = read(KEYS.products, seedProducts);
  if (!products.length) return;

  let uid = users.reduce((m, u) => Math.max(m, u.id), 0);
  const demoUsers = DEMO_PEOPLE.map(([name, city], i) => {
    uid++;
    const created = new Date(); created.setDate(created.getDate() - (70 - i * 2));
    return {
      id: uid, name, email: `${name.toLowerCase().replace(/[^a-z]+/g, ".")}@example.com`, password: "demo123", role: "customer",
      phone: `03${10 + (i % 40)}-${1000000 + Math.floor(rnd() * 8999999)}`, address: `House ${10 + i}, Block ${String.fromCharCode(65 + (i % 8))}`, city,
      createdAt: created.toISOString(), demo: true, persona: PERSONA_PLAN[i],
    };
  });

  // popularity: a few best sellers, long tail for the rest
  const weights = products.map((_, i) => 1 / Math.pow(1 + ((i * 7) % products.length), 0.8));
  const wsum = weights.reduce((s, v) => s + v, 0);
  const pickProduct = () => {
    let r = rnd() * wsum;
    for (let i = 0; i < products.length; i++) { r -= weights[i]; if (r <= 0) return products[i]; }
    return products[0];
  };
  const dayFactor = (d) => { const g = d.getDay(); return g === 5 || g === 6 ? 1 : g === 1 ? 0.45 : 0.65; };
  const methods = ["cod", "cod", "cod", "jazzcash", "easypaisa", "card"];

  let num = orders.reduce((m, o) => Math.max(m, Number(String(o.id).split("-")[1]) || 0), 10000);
  const made = [];
  for (const u of demoUsers) {
    const [lo, hi, [newest, newestMax], oldest] = PERSONAS[u.persona];
    const count = lo + Math.floor(rnd() * (hi - lo + 1));
    const newestAgo = newest + Math.floor(rnd() * (newestMax - newest + 1));
    const ages = [newestAgo];
    let guard = 0;
    while (ages.length < count && guard++ < 400) {
      const age = newestAgo + Math.floor(rnd() * Math.max(1, oldest - newestAgo));
      const d = new Date(); d.setDate(d.getDate() - age);
      if (rnd() < dayFactor(d) && age <= oldest) ages.push(age);
    }
    for (const age of ages) {
      const lines = Array.from({ length: 1 + Math.floor(rnd() * 2.4) }, () => {
        const p = pickProduct();
        return { productId: p.id, name: p.name, image: p.image, size: pick(p.sizes), color: pick(p.colors), price: p.price, quantity: rnd() < 0.12 ? 2 : 1 };
      });
      const t = calcTotals(lines);
      const status = age > 12 ? (rnd() < 0.05 ? "cancelled" : "delivered") : age > 6 ? "shipped" : age > 2 ? "processing" : "pending";
      const method = pick(methods);
      num++;
      made.push({
        id: `WH-${num}`, userId: u.id, demo: true,
        customer: { name: u.name, email: u.email, phone: u.phone },
        shipping: { address: u.address, city: u.city, postal: "", notes: "" },
        items: lines, subtotal: t.subtotal, shippingFee: t.shipping, total: t.total,
        payment: { method, status: method === "cod" && status !== "delivered" ? "unpaid" : "paid" },
        status, createdAt: daysAgo(age, 9 + Math.floor(rnd() * 11)),
      });
    }
  }
  made.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  // renumber chronologically so order ids read naturally
  let n = orders.reduce((m, o) => Math.max(m, Number(String(o.id).split("-")[1]) || 0), 10000);
  made.forEach((o) => { n++; o.id = `WH-${n}`; });

  // reviews on delivered orders
  const reviews = read(KEYS.reviews, []);
  let rid = reviews.reduce((m, r) => Math.max(m, r.id), 0);
  const seen = new Set();
  for (const o of made.filter((x) => x.status === "delivered")) {
    if (rnd() > 0.85) continue;
    const line = o.items[0];
    const key = `${o.userId}-${line.productId}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const r = rnd();
    const rating = r < 0.46 ? 5 : r < 0.74 ? 4 : r < 0.86 ? 3 : r < 0.94 ? 2 : 1;
    const text = pick(REVIEW_TEXT[rating]);
    rid++;
    reviews.push({
      id: rid, productId: line.productId, userId: o.userId, userName: o.customer.name, rating, title: "", text,
      verified: true, createdAt: o.createdAt, sentiment: analyseReview({ text, rating }), demo: true,
    });
  }

  // a few best sellers are running low, so the admin stock-out forecast has something to show
  const units = {};
  made.filter((o) => o.status !== "cancelled").forEach((o) => o.items.forEach((i) => { units[i.productId] = (units[i.productId] || 0) + i.quantity; }));
  const top = Object.entries(units).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([id]) => Number(id));
  const daysCover = [5, 11, 17];
  const restocked = products.map((p) => {
    const k = top.indexOf(p.id);
    return k >= 0 && (p.stock ?? 25) === 25 ? { ...p, stock: Math.max(2, Math.round((units[p.id] / 75) * daysCover[k])) } : p;
  });
  write(KEYS.products, restocked);

  write(KEYS.users, [...users, ...demoUsers]);
  write(KEYS.orders, [...made, ...orders]);
  write(KEYS.reviews, reviews);
  localStorage.setItem(KEYS.demo, "1");
}

// must run after every const above is initialised
try { ensureDemoHistory(); } catch { /* storage blocked */ }

/* ---------- PRODUCTS ---------- */

export const getProducts = ({ onlyActive = false } = {}) => {
  const list = read(KEYS.products, seedProducts.map((p) => ({ stock: 25, status: "active", ...p })));
  return onlyActive ? list.filter((p) => p.status !== "draft") : list;
};
export const getProduct = (id) => getProducts().find((p) => p.id === Number(id));

export function saveProduct(data) {
  const list = getProducts();
  if (data.id) {
    write(KEYS.products, list.map((p) => (p.id === data.id ? { ...p, ...data } : p)));
    return data;
  }
  const id = list.reduce((m, p) => Math.max(m, p.id), 0) + 1;
  const created = { ...data, id };
  const ok = write(KEYS.products, [...list, created]);
  if (!ok) throw new Error("Storage full - use a smaller image.");
  return created;
}
export const deleteProduct = (id) => write(KEYS.products, getProducts().filter((p) => p.id !== id));

/* ---------- USERS / AUTH ---------- */

const publicUser = (u) => {
  if (!u) return null;
  const { password: _pw, ...rest } = u;
  return rest;
};
const getUsers = () => read(KEYS.users, SEED_USERS);

export function getSessionUser() {
  const id = read(KEYS.session, null);
  if (!id) return null;
  return publicUser(getUsers().find((u) => u.id === id));
}

export function loginUser(email, password) {
  const u = getUsers().find((x) => x.email.toLowerCase() === email.trim().toLowerCase());
  if (!u || u.password !== password) return { ok: false, message: "Email or password is incorrect." };
  write(KEYS.session, u.id);
  return { ok: true, user: publicUser(u) };
}

export function registerUser({ name, email, phone, password }) {
  const users = getUsers();
  if (users.some((u) => u.email.toLowerCase() === email.trim().toLowerCase())) {
    return { ok: false, message: "An account with this email already exists." };
  }
  const user = {
    id: users.reduce((m, u) => Math.max(m, u.id), 0) + 1,
    name: name.trim(), email: email.trim(), phone: phone.trim(), password,
    role: "customer", address: "", city: "", createdAt: new Date().toISOString(),
  };
  write(KEYS.users, [...users, user]);
  write(KEYS.session, user.id);
  return { ok: true, user: publicUser(user) };
}

export function updateUser(id, patch) {
  const users = getUsers().map((u) => (u.id === id ? { ...u, ...patch } : u));
  write(KEYS.users, users);
  return publicUser(users.find((u) => u.id === id));
}

export function changePassword(id, current, next) {
  const u = getUsers().find((x) => x.id === id);
  if (!u || u.password !== current) return { ok: false, message: "Current password is incorrect." };
  updateUser(id, { password: next });
  return { ok: true };
}

export const clearSession = () => localStorage.removeItem(KEYS.session);

/* ---------- ORDERS ---------- */

export const getOrders = () =>
  read(KEYS.orders, []).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
export const getOrder = (id) => getOrders().find((o) => o.id === id);
export const getUserOrders = (userId) => getOrders().filter((o) => o.userId === userId);

export function createOrder({ user, shipping, items, method }) {
  const orders = read(KEYS.orders, []);
  const num = orders.reduce((m, o) => Math.max(m, Number(o.id.split("-")[1])), 10000) + 1;
  const t = calcTotals(items);
  const order = {
    id: `WH-${num}`,
    userId: user.id,
    customer: { name: shipping.name, email: shipping.email, phone: shipping.phone },
    shipping: { address: shipping.address, city: shipping.city, postal: shipping.postal, notes: shipping.notes },
    items: items.map((i) => ({
      productId: i.id, name: i.name, image: i.image, size: i.size, color: i.color, price: i.price, quantity: i.quantity,
    })),
    subtotal: t.subtotal,
    shippingFee: t.shipping,
    total: t.total,
    payment: { method, status: method === "cod" ? "unpaid" : "paid" },
    status: "pending",
    createdAt: new Date().toISOString(),
  };
  write(KEYS.orders, [order, ...orders]);

  const products = getProducts().map((p) => {
    const line = order.items.filter((i) => i.productId === p.id).reduce((s, i) => s + i.quantity, 0);
    return line ? { ...p, stock: Math.max(0, (p.stock ?? 0) - line) } : p;
  });
  write(KEYS.products, products);
  return order;
}

export function updateOrderStatus(id, status) {
  const orders = read(KEYS.orders, []);
  const current = orders.find((o) => o.id === id);
  if (!current) return null;

  if (status === "cancelled" && current.status !== "cancelled") {
    const products = getProducts().map((p) => {
      const back = current.items.filter((i) => i.productId === p.id).reduce((s, i) => s + i.quantity, 0);
      return back ? { ...p, stock: (p.stock ?? 0) + back } : p;
    });
    write(KEYS.products, products);
  }
  const next = {
    ...current,
    status,
    payment: status === "delivered" ? { ...current.payment, status: "paid" } : current.payment,
  };
  write(KEYS.orders, orders.map((o) => (o.id === id ? next : o)));
  return next;
}

export function getCustomers() {
  const orders = getOrders().filter((o) => o.status !== "cancelled");
  return getUsers()
    .filter((u) => u.role === "customer")
    .map((u) => {
      const mine = orders.filter((o) => o.userId === u.id);
      return { ...publicUser(u), orderCount: mine.length, spent: mine.reduce((s, o) => s + o.total, 0) };
    });
}


/* ---------- REVIEWS ---------- */

export const getAllReviews = () => read(KEYS.reviews, []);
export const getReviews = (productId) =>
  getAllReviews().filter((r) => r.productId === Number(productId)).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

export function ratingSummary(productId) {
  const list = getReviews(productId);
  const dist = [0, 0, 0, 0, 0];
  list.forEach((r) => { dist[r.rating - 1]++; });
  return { count: list.length, avg: list.length ? list.reduce((s, r) => s + r.rating, 0) / list.length : 0, dist };
}

export function addReview({ productId, user, rating, title = "", text }) {
  const r = Number(rating);
  if (!user) return { ok: false, message: "Please sign in to write a review." };
  if (!(r >= 1 && r <= 5)) return { ok: false, message: "Choose a rating from 1 to 5 stars." };
  const body = String(text || "").trim();
  if (body.length < 8) return { ok: false, message: "Write at least a short sentence (8 characters)." };
  if (body.length > 800) return { ok: false, message: "Keep the review under 800 characters." };
  const all = getAllReviews();
  if (all.some((x) => x.productId === Number(productId) && x.userId === user.id)) {
    return { ok: false, message: "You have already reviewed this product." };
  }
  const verified = getOrders().some((o) => o.userId === user.id && o.status !== "cancelled" && o.items.some((i) => i.productId === Number(productId)));
  const review = {
    id: all.reduce((m, x) => Math.max(m, x.id), 0) + 1,
    productId: Number(productId), userId: user.id, userName: user.name, rating: r, title: title.trim(), text: body, verified,
    createdAt: new Date().toISOString(), sentiment: analyseReview({ text: `${title} ${body}`, rating: r }),
  };
  write(KEYS.reviews, [review, ...all]);
  return { ok: true, review };
}

export function deleteReview(id) {
  write(KEYS.reviews, getAllReviews().filter((r) => r.id !== id));
}

/* ---------- WISHLIST ---------- */

export const getWishlist = (owner) => read(wishKey(owner), []);
export const saveWishlist = (owner, ids) => write(wishKey(owner), ids);
export const clearWishlist = (owner) => localStorage.removeItem(wishKey(owner));
