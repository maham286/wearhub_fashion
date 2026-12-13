// WEARHUB - local data store (localStorage).
// Backend (PHP API) zip mein nahi tha, is liye sab kuch browser mein chalta hai.
// Baad mein is file ke functions ko API calls se replace kar sakte hain.
import { products as seedProducts } from "./catalogData";

const KEYS = {
  users: "wh_users",
  orders: "wh_orders",
  products: "wh_products",
  session: "wh_session",
};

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
  { id: 1, name: "WearHub Admin", email: "admin@wearhub.com", password: "admin123", role: "admin", phone: "", address: "", city: "", createdAt: daysAgo(60) },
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
