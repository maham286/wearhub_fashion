<<<<<<< HEAD
import React, { useEffect, useRef, useState } from "react";

const API_BASE = "http://localhost/wearhub_fashion/server-php/api";
const ORDER_STATUSES = ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"];

const ManageOrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [alertMsg, setAlertMsg] = useState("");
  const knownIdsRef = useRef(new Set());
  const firstLoadRef = useRef(true);

  const fetchOrders = async (showNewAlert = true) => {
    try {
      const token = localStorage.getItem("wearhub_token");
      const res = await fetch(`${API_BASE}/orders/index.php`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to load orders");

      if (!firstLoadRef.current && showNewAlert) {
        const newlyArrived = data.filter((o) => !knownIdsRef.current.has(o.id));
        if (newlyArrived.length > 0) {
          setAlertMsg(
            `Naya order aaya ha: ${newlyArrived.map((o) => o.order_number).join(", ")}`
          );
        }
      }

      knownIdsRef.current = new Set(data.map((o) => o.id));
      firstLoadRef.current = false;
      setOrders(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders(false);
    // Har 10 seconds baad naye orders check karega
    const interval = setInterval(() => fetchOrders(true), 10000);
    return () => clearInterval(interval);
  }, []);

  const handleStatusChange = async (orderId, status) => {
    const token = localStorage.getItem("wearhub_token");
    const res = await fetch(`${API_BASE}/orders/status.php?id=${orderId}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
    }
  };

  if (loading) return <p className="text-sm text-gray-500">Loading orders...</p>;

  return (
    <div className="space-y-4">
      {alertMsg && (
        <div className="bg-amber-100 border border-amber-300 text-amber-900 px-4 py-3 rounded-lg flex items-center justify-between text-sm">
          <span>🔔 {alertMsg}</span>
          <button
            type="button"
            onClick={() => setAlertMsg("")}
            className="text-xs underline ml-4"
          >
            Dismiss
          </button>
=======
import { useMemo, useState } from "react";
import { ORDER_STATUSES, PAYMENT_METHODS, getOrders, money, updateOrderStatus } from "../../data/store";

const fmt = (d) => new Date(d).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

export default function ManageOrdersPage() {
  const [orders, setOrders] = useState(() => getOrders());
  const [tab, setTab] = useState("all");
  const [q, setQ] = useState("");
  const [openId, setOpenId] = useState(null);

  const shown = useMemo(() => {
    const s = q.toLowerCase();
    return orders.filter(
      (o) =>
        (tab === "all" || o.status === tab) &&
        (!s || o.id.toLowerCase().includes(s) || o.customer.name.toLowerCase().includes(s) || o.customer.phone.includes(s))
    );
  }, [orders, tab, q]);

  const current = orders.find((o) => o.id === openId);

  const change = (id, status) => {
    updateOrderStatus(id, status);
    setOrders(getOrders());
  };

  return (
    <div>
      <div className="ad-title"><h1>Orders</h1><p className="ad-muted">{orders.length} total orders</p></div>

      <div className="ad-tabs">
        {["all", ...ORDER_STATUSES].map((s) => (
          <button key={s} className={tab === s ? "on" : ""} onClick={() => setTab(s)}>
            {s} <small>{s === "all" ? orders.length : orders.filter((o) => o.status === s).length}</small>
          </button>
        ))}
      </div>

      <div className="ad-filters"><input placeholder="Search by order #, name or phone..." value={q} onChange={(e) => setQ(e.target.value)} /></div>

      <div className="ad-card ad-scroll">
        <table className="ad-table ad-click">
          <thead><tr><th>Order</th><th>Customer</th><th>Date</th><th>Payment</th><th>Total</th><th>Status</th></tr></thead>
          <tbody>
            {shown.map((o) => (
              <tr key={o.id} onClick={() => setOpenId(o.id)}>
                <td><b>#{o.id}</b></td>
                <td>{o.customer.name}<small>{o.shipping.city}</small></td>
                <td>{fmt(o.createdAt)}</td>
                <td>{PAYMENT_METHODS[o.payment.method]}<small>{o.payment.status}</small></td>
                <td>{money(o.total)}</td>
                <td><span className={`ad-badge st-${o.status}`}>{o.status}</span></td>
              </tr>
            ))}
            {shown.length === 0 && <tr><td colSpan={6} className="ad-empty">No orders found.</td></tr>}
          </tbody>
        </table>
      </div>

      {current && (
        <div className="ad-modal" onMouseDown={(e) => e.target === e.currentTarget && setOpenId(null)}>
          <div className="ad-dialog">
            <div className="ad-card-head"><h3>Order #{current.id}</h3><button className="ad-x" onClick={() => setOpenId(null)}>✕</button></div>

            <div className="ad-row-between">
              <span className="ad-muted">{fmt(current.createdAt)}</span>
              <select value={current.status} onChange={(e) => change(current.id, e.target.value)}>
                {ORDER_STATUSES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>

            <div className="ad-info">
              <div><small>CUSTOMER</small><p>{current.customer.name}<br />{current.customer.phone}<br />{current.customer.email}</p></div>
              <div><small>DELIVERY</small><p>{current.shipping.address}<br />{current.shipping.city} {current.shipping.postal}</p>{current.shipping.notes && <p className="ad-muted">Note: {current.shipping.notes}</p>}</div>
              <div><small>PAYMENT</small><p>{PAYMENT_METHODS[current.payment.method]}<br /><span className={`ad-badge ${current.payment.status === "paid" ? "st-delivered" : "st-pending"}`}>{current.payment.status}</span></p></div>
            </div>

            <table className="ad-table">
              <tbody>
                {current.items.map((i, idx) => (
                  <tr key={idx}>
                    <td><div className="ad-prod"><div className="ad-img"><img src={i.image} alt="" /></div><div><b>{i.name}</b><small>{i.size} · {i.color}</small></div></div></td>
                    <td>×{i.quantity}</td>
                    <td className="r">{money(i.price * i.quantity)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="ad-totals">
              <span>Subtotal</span><b>{money(current.subtotal)}</b>
              <span>Delivery</span><b>{current.shippingFee ? money(current.shippingFee) : "FREE"}</b>
              <span>Total</span><b>{money(current.total)}</b>
            </div>
          </div>
>>>>>>> de304b0a314b2a2ca17ba68a48b90e166df010dd
        </div>
      )}

      <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
        <div className="p-4 border-b flex items-center justify-between">
          <h3 className="font-semibold text-base">Live Orders ({orders.length})</h3>
          <button
            type="button"
            onClick={() => fetchOrders(false)}
            className="text-xs px-3 py-1.5 rounded-lg border hover:bg-gray-50"
          >
            ↻ Refresh Now
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 text-gray-600 text-xs uppercase">
              <tr>
                <th className="px-4 py-3">Order #</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Items</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {orders.map((order) => (
                <tr key={order.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium">{order.order_number}</td>
                  <td className="px-4 py-3">
                    <div className="font-medium">{order.customer_name}</div>
                    <div className="text-xs text-gray-500">{order.phone}</div>
                    <div className="text-xs text-gray-400">{order.shipping_address}</div>
                  </td>
                  <td className="px-4 py-3 text-gray-700">
                    {(order.items || []).map((it) => (
                      <div key={it.id} className="text-xs">
                        {it.product_name} ({it.size}, {it.color}) × {it.qty}
                      </div>
                    ))}
                  </td>
                  <td className="px-4 py-3 font-semibold">
                    PKR {Number(order.total_amount).toLocaleString()}
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={order.status}
                      onChange={(e) => handleStatusChange(order.id, e.target.value)}
                      className="border rounded-lg px-2.5 py-1.5 text-xs font-medium bg-white"
                    >
                      {ORDER_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
<<<<<<< HEAD
};

export default ManageOrdersPage;
=======
}
>>>>>>> de304b0a314b2a2ca17ba68a48b90e166df010dd
