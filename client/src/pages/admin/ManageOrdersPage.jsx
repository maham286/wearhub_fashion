import { useEffect, useState } from "react";
import api from "../../api/axios";

const STATUSES = ["pending", "processing", "shipped", "delivered", "cancelled"];

export default function ManageOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = () => {
    setLoading(true);
    api
      .get("/orders")
      .then(({ data }) => setOrders(data?.orders || []))
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleStatusChange = async (orderId, nextStatus) => {
    try {
      await api.patch(`/orders/${orderId}/status`, { order_status: nextStatus });
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, order_status: nextStatus } : o))
      );
    } catch {
      fetchOrders();
    }
  };

  if (loading) return <p>Loading orders...</p>;

  return (
    <div>
      <h2>Manage Orders</h2>

      {orders.length === 0 ? (
        <p>No orders yet.</p>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "12px", marginTop: "14px" }}>
          {orders.map((order) => (
            <div
              key={order.id}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                border: "1px solid #e5e7eb",
                padding: "14px",
                borderRadius: "8px",
                flexWrap: "wrap",
                gap: "12px",
              }}
            >
              <div>
                <strong>Order #{order.id}</strong> — Rs. {order.total_amount}
                <p style={{ margin: "4px 0 0", color: "#4b5563" }}>
                  City: {order.city} | Phone: {order.phone}
                </p>
              </div>

              <select
                value={order.order_status}
                onChange={(e) => handleStatusChange(order.id, e.target.value)}
              >
                {STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}