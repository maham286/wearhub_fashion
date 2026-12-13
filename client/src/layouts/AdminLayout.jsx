import { Link, NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function AdminLayout() {
  const { user, logout } = useAuth();

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <aside
        style={{
          width: "220px",
          padding: "20px",
          borderRight: "1px solid #e5e7eb",
          display: "flex",
          flexDirection: "column",
          gap: "12px",
        }}
      >
        <h3 style={{ margin: "0 0 8px" }}>WearHub Admin</h3>
        <NavLink to="/admin" end>Dashboard</NavLink>
        <NavLink to="/admin/products">Products & Sizes</NavLink>
        <NavLink to="/admin/orders">Orders</NavLink>
        <Link to="/" style={{ marginTop: "12px" }}>View Storefront</Link>
        <button type="button" onClick={logout} style={{ marginTop: "auto" }}>
          Logout ({user?.name})
        </button>
      </aside>

      <main style={{ flex: 1, padding: "24px" }}>
        <Outlet />
      </main>
    </div>
  );
}