import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import OrderTracker from "../../components/common/OrderTracker";
import { PAYMENT_METHODS, getUserOrders, money, updateOrderStatus } from "../../data/store";

const fmtDate = (d) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

export default function AccountPage() {
  const { user, logout, updateProfile, updatePassword } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState("orders");
  const [orders, setOrders] = useState(() => getUserOrders(user.id));
  const [open, setOpen] = useState(null);

  const [profile, setProfile] = useState({ name: user.name, phone: user.phone || "", address: user.address || "", city: user.city || "" });
  const [pw, setPw] = useState({ current: "", next: "" });
  const [msg, setMsg] = useState(null);

  const cancel = (id) => {
    if (!window.confirm("Cancel this order?")) return;
    updateOrderStatus(id, "cancelled");
    setOrders(getUserOrders(user.id));
  };

  const saveProfile = (e) => {
    e.preventDefault();
    if (profile.name.trim().length < 3) return setMsg({ err: true, text: "Please enter your name." });
    updateProfile(profile);
    setMsg({ text: "Profile updated." });
  };

  const savePw = (e) => {
    e.preventDefault();
    if (pw.next.length < 6) return setMsg({ err: true, text: "New password must be at least 6 characters." });
    const res = updatePassword(pw.current, pw.next);
    if (!res.ok) return setMsg({ err: true, text: res.message });
    setPw({ current: "", next: "" });
    setMsg({ text: "Password changed." });
  };

  return (
    <div className="pg-wrap">
      <div className="pg-head">
        <p className="pg-eyebrow">MY ACCOUNT</p>
        <h1>Hello, {user.name.split(" ")[0]}</h1>
      </div>

      <div className="pg-tabs">
        {[["orders", "My Orders"], ["profile", "Profile"], ["security", "Password"]].map(([k, l]) => (
          <button key={k} className={tab === k ? "on" : ""} onClick={() => { setTab(k); setMsg(null); }}>{l}</button>
        ))}
        <button className="pg-tab-out" onClick={() => { logout(); navigate("/"); }}>Logout</button>
      </div>

      {tab === "orders" && (
        orders.length === 0 ? (
          <div className="pg-card pg-empty">
            <h3>No orders yet</h3>
            <p className="pg-sub">When you place an order it will show up here.</p>
            <Link to="/shop" className="pg-btn">START SHOPPING</Link>
          </div>
        ) : (
          <div className="pg-stack">
            {orders.map((o) => (
              <div className="pg-card pg-order" key={o.id}>
                <div className="pg-order-top" onClick={() => setOpen(open === o.id ? null : o.id)}>
                  <div><b>#{o.id}</b><small>{fmtDate(o.createdAt)}</small></div>
                  <span className={`pg-badge st-${o.status}`}>{o.status}</span>
                  <b>{money(o.total)}</b>
                  <span className="pg-chev">{open === o.id ? "−" : "+"}</span>
                </div>
                {open === o.id && (
                  <div className="pg-order-body">
                    <OrderTracker status={o.status} />
                    {o.items.map((i, idx) => (
                      <div className="pg-mini" key={idx}>
                        <div className="pg-thumb"><img src={i.image} alt={i.name} /><b>{i.quantity}</b></div>
                        <div><p>{i.name}</p><small>{i.size} · {i.color}</small></div>
                        <span>{money(i.price * i.quantity)}</span>
                      </div>
                    ))}
                    <p className="pg-meta">
                      Payment: {PAYMENT_METHODS[o.payment.method]} ({o.payment.status}) · Delivery: {o.shipping.address}, {o.shipping.city}
                    </p>
                    {o.status === "pending" && (
                      <button className="pg-link-btn" onClick={() => cancel(o.id)}>Cancel this order</button>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )
      )}

      {tab === "profile" && (
        <form className="pg-card pg-narrow" onSubmit={saveProfile}>
          <h3>Profile details</h3>
          {msg && <div className={`pg-notice ${msg.err ? "pg-notice-err" : "pg-notice-ok"}`}>{msg.text}</div>}
          <label className="pg-field"><span>EMAIL</span><input value={user.email} disabled /></label>
          <label className="pg-field"><span>FULL NAME</span><input value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} /></label>
          <label className="pg-field"><span>PHONE</span><input value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} /></label>
          <label className="pg-field"><span>ADDRESS</span><input value={profile.address} onChange={(e) => setProfile({ ...profile, address: e.target.value })} /></label>
          <label className="pg-field"><span>CITY</span><input value={profile.city} onChange={(e) => setProfile({ ...profile, city: e.target.value })} /></label>
          <button className="pg-btn">SAVE CHANGES</button>
        </form>
      )}

      {tab === "security" && (
        <form className="pg-card pg-narrow" onSubmit={savePw}>
          <h3>Change password</h3>
          {msg && <div className={`pg-notice ${msg.err ? "pg-notice-err" : "pg-notice-ok"}`}>{msg.text}</div>}
          <label className="pg-field"><span>CURRENT PASSWORD</span><input type="password" value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} /></label>
          <label className="pg-field"><span>NEW PASSWORD</span><input type="password" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} /></label>
          <button className="pg-btn">UPDATE PASSWORD</button>
        </form>
      )}
    </div>
  );
}
