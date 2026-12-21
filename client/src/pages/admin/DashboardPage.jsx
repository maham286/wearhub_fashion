import { useMemo } from "react";
import { Link } from "react-router-dom";
import { getCustomers, getOrders, getProducts, money } from "../../data/store";

const LOW = 5;

export default function DashboardPage() {
  const { orders, products, customers } = useMemo(
    () => ({ orders: getOrders(), products: getProducts(), customers: getCustomers() }),
    []
  );

  const valid = orders.filter((o) => o.status !== "cancelled");
  const revenue = valid.reduce((s, o) => s + o.total, 0);
  const pending = orders.filter((o) => o.status === "pending").length;
  const low = products.filter((p) => (p.stock ?? 0) <= LOW).sort((a, b) => a.stock - b.stock);

  const days = useMemo(() => {
    const out = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toDateString();
      const total = valid.filter((o) => new Date(o.createdAt).toDateString() === key).reduce((s, o) => s + o.total, 0);
      out.push({ label: d.toLocaleDateString("en-GB", { weekday: "short" }), total });
    }
    return out;
  }, [valid]);
  const max = Math.max(...days.map((d) => d.total), 1);

  const byStatus = ["pending", "processing", "shipped", "delivered", "cancelled"].map((s) => ({
    s, n: orders.filter((o) => o.status === s).length,
  }));

  const stats = [
    ["Total Revenue", money(revenue), "excl. cancelled"],
    ["Orders", orders.length, `${pending} pending`],
    ["Customers", customers.length, "registered"],
    ["Low Stock", low.length, `≤ ${LOW} units`],
  ];

  return (
    <div>
      <div className="ad-title"><h1>Dashboard</h1><p className="ad-muted">Overview of your store</p></div>

      <div className="ad-stats">
        {stats.map(([l, v, sub]) => (
          <div className="ad-card ad-stat" key={l}><span>{l}</span><b>{v}</b><small>{sub}</small></div>
        ))}
      </div>

      <div className="ad-two">
        <div className="ad-card">
          <h3>Revenue — last 7 days</h3>
          <div className="ad-bars">
            {days.map((d) => (
              <div key={d.label} title={money(d.total)}>
                <div className="ad-bar"><i style={{ height: `${(d.total / max) * 100}%` }} /></div>
                <small>{d.label}</small>
              </div>
            ))}
          </div>
        </div>

        <div className="ad-card">
          <h3>Orders by status</h3>
          {byStatus.map(({ s, n }) => (
            <div className="ad-row" key={s}>
              <span className={`ad-badge st-${s}`}>{s}</span>
              <div className="ad-meter"><i style={{ width: `${orders.length ? (n / orders.length) * 100 : 0}%` }} /></div>
              <b>{n}</b>
            </div>
          ))}
        </div>
      </div>

      <div className="ad-two">
        <div className="ad-card">
          <div className="ad-card-head"><h3>Recent orders</h3><Link to="/admin/orders">View all</Link></div>
          <table className="ad-table">
            <tbody>
              {orders.slice(0, 6).map((o) => (
                <tr key={o.id}>
                  <td><b>#{o.id}</b><small>{o.customer.name}</small></td>
                  <td><span className={`ad-badge st-${o.status}`}>{o.status}</span></td>
                  <td className="r">{money(o.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="ad-card">
          <div className="ad-card-head"><h3>Low stock</h3><Link to="/admin/products">Manage</Link></div>
          {low.length === 0 ? <p className="ad-muted">All products are well stocked.</p> : (
            <table className="ad-table">
              <tbody>
                {low.slice(0, 6).map((p) => (
                  <tr key={p.id}>
                    <td><b>{p.name}</b><small>{p.category}</small></td>
                    <td className="r"><span className={`ad-badge ${p.stock === 0 ? "st-cancelled" : "st-pending"}`}>{p.stock === 0 ? "out of stock" : `${p.stock} left`}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
