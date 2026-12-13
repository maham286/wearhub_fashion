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
};

export default ManageOrdersPage;