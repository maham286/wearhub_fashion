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
        </div>
      )}
    </div>
  );
}
