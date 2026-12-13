<<<<<<< HEAD
import React from "react";

const SAMPLE_ORDERS = [
  { id: "ORD-1042", customer: "Ayesha Khan", total: 6490, status: "Pending", date: "2026-12-13" },
  { id: "ORD-1041", customer: "Bilal Ahmed", total: 4200, status: "Shipped", date: "2026-12-12" },
  { id: "ORD-1040", customer: "Zainab Raza", total: 8950, status: "Delivered", date: "2026-12-11" },
];

const statusBadge = (status) => {
  const map = {
    Pending: "bg-yellow-100 text-yellow-800",
    Processing: "bg-blue-100 text-blue-800",
    Shipped: "bg-purple-100 text-purple-800",
    Delivered: "bg-green-100 text-green-800",
    Cancelled: "bg-red-100 text-red-800",
  };
  return map[status] || "bg-gray-100 text-gray-800";
};

const DashboardPage = ({
  totalRevenue = 148500,
  totalOrders = 38,
  totalProducts = 24,
  lowStockCount = 3,
  recentOrders = SAMPLE_ORDERS,
}) => {
  const stats = [
    { title: "Total Revenue", value: `PKR ${totalRevenue.toLocaleString()}` },
    { title: "Total Orders", value: totalOrders },
    { title: "Active Products", value: totalProducts },
    { title: "Low Stock Items", value: lowStockCount },
  ];

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((card) => (
          <div key={card.title} className="bg-white p-5 rounded-xl border shadow-sm">
            <p className="text-xs font-medium text-gray-500 uppercase">{card.title}</p>
            <p className="text-2xl font-bold mt-2">{card.value}</p>
          </div>
        ))}
      </div>

      {/* Recent Orders */}
      <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b flex items-center justify-between">
          <h3 className="font-semibold text-base">Recent Orders</h3>
          <span className="text-xs text-gray-500">Latest activity</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 text-gray-600 text-xs uppercase">
              <tr>
                <th className="px-6 py-3">Order ID</th>
                <th className="px-6 py-3">Customer</th>
                <th className="px-6 py-3">Date</th>
                <th className="px-6 py-3">Total</th>
                <th className="px-6 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {recentOrders.map((order) => (
                <tr key={order.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 font-medium">{order.id}</td>
                  <td className="px-6 py-4">{order.customer}</td>
                  <td className="px-6 py-4 text-gray-500">{order.date}</td>
                  <td className="px-6 py-4 font-medium">PKR {order.total.toLocaleString()}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${statusBadge(order.status)}`}>
                      {order.status}
                    </span>
                  </td>
=======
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
>>>>>>> de304b0a314b2a2ca17ba68a48b90e166df010dd
                </tr>
              ))}
            </tbody>
          </table>
<<<<<<< HEAD
=======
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
>>>>>>> de304b0a314b2a2ca17ba68a48b90e166df010dd
        </div>
      </div>
    </div>
  );
<<<<<<< HEAD
};

export default DashboardPage;
=======
}
>>>>>>> de304b0a314b2a2ca17ba68a48b90e166df010dd
