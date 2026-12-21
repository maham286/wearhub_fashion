import { useState } from "react";
import { NavLink, Outlet, Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const NAV = [
  ["/admin", "Dashboard", "▦", true],
  ["/admin/products", "Products", "◇", false],
  ["/admin/orders", "Orders", "☰", false],
  ["/admin/customers", "Customers", "♙", false],
  ["/admin/insights", "Insights", "◔", false],
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  return (
    <div className="ad-shell">
      {open && <div className="ad-overlay" onClick={() => setOpen(false)} />}
      <aside className={`ad-side ${open ? "open" : ""}`}>
        <div className="ad-logo">WEARHUB<small>ADMIN</small></div>
        <nav>
          {NAV.map(([to, label, icon, end]) => (
            <NavLink key={to} to={to} end={end} onClick={() => setOpen(false)}>
              <i>{icon}</i>{label}
            </NavLink>
          ))}
        </nav>
        <div className="ad-side-foot">
          <Link to="/">↗ View storefront</Link>
          <button onClick={() => { logout(); navigate("/admin/login"); }}>Logout</button>
        </div>
      </aside>

      <div className="ad-main">
        <header className="ad-top">
          <button className="ad-burger" onClick={() => setOpen(true)} aria-label="Menu">☰</button>
          <span className="ad-muted">Signed in as</span>
          <b>{user?.name}</b>
        </header>
        <main className="ad-content"><Outlet /></main>
      </div>
    </div>
  );
}
