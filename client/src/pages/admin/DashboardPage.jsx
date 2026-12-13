import { useEffect, useState } from "react";
import api from "../../api/axios";

export default function DashboardPage() {
  const [stats, setStats] = useState({
    total_orders: 0,
    total_revenue: 0,
    low_stock_count: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/admin/stats")
      .then(({ data }) => {
        if (data?.stats) {
          setStats(data.stats);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p>Loading dashboard...</p>;

  return (
    <div>
      <h2>Admin Dashboard</h2>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "16px", marginTop: "16px" }}>
        <div style={{ border: "1px solid #e5e7eb", borderRadius: "8px", padding: "16px" }}>
          <p style={{ margin: 0, color: "#4b5563" }}>Total Orders</p>
          <h3 style={{ margin: "6px 0 0" }}>{stats.total_orders}</h3>
        </div>
        <div style={{ border: "1px solid #e5e7eb", borderRadius: "8px", padding: "16px" }}>
          <p style={{ margin: 0, color: "#4b5563" }}>Revenue</p>
          <h3 style={{ margin: "6px 0 0" }}>Rs. {stats.total_revenue}</h3>
        </div>
        <div style={{ border: "1px solid #e5e7eb", borderRadius: "8px", padding: "16px" }}>
          <p style={{ margin: 0, color: "#4b5563" }}>Low Stock Variants</p>
          <h3 style={{ margin: "6px 0 0" }}>{stats.low_stock_count}</h3>
        </div>
      </div>
    </div>
  );
}