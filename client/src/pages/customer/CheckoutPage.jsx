import { useRef, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";
import { PAYMENT_METHODS, createOrder, money } from "../../data/store";

const CITIES = ["Gujranwala", "Lahore", "Islamabad", "Rawalpindi", "Karachi", "Faisalabad", "Multan", "Peshawar", "Sialkot", "Other"];

export default function CheckoutPage() {
  const { user, updateProfile } = useAuth();
  const { items, totals, clearCart } = useCart();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: user.name || "", email: user.email || "", phone: user.phone || "",
    address: user.address || "", city: user.city || "Gujranwala", postal: "", notes: "",
  });
  const [method, setMethod] = useState("cod");
  const [card, setCard] = useState({ number: "", expiry: "", cvc: "" });
  const [saveInfo, setSaveInfo] = useState(true);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const placed = useRef(false);

  // once the order is placed the cart is empty on purpose, so do not bounce back to /cart
  if (items.length === 0 && !placed.current) return <Navigate to="/cart" replace />;

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const validate = () => {
    const er = {};
    if (form.name.trim().length < 3) er.name = "Enter your full name";
    if (!/^\S+@\S+\.\S+$/.test(form.email)) er.email = "Enter a valid email";
    if (!/^(03\d{2}-?\d{7}|\+923\d{9})$/.test(form.phone.trim())) er.phone = "Use format 0300-1234567";
    if (form.address.trim().length < 8) er.address = "Enter your complete address";
    if (method === "card") {
      if (card.number.replace(/\s/g, "").length < 16) er.card = "Enter a valid 16-digit card number";
      else if (!/^\d{2}\/\d{2}$/.test(card.expiry)) er.card = "Expiry must be MM/YY";
      else if (card.cvc.length < 3) er.card = "Enter CVC";
    }
    setErrors(er);
    return Object.keys(er).length === 0;
  };

  const placeOrder = (e) => {
    e.preventDefault();
    if (!validate()) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    setBusy(true);
    placed.current = true;
    const order = createOrder({ user, shipping: form, items, method });
    if (saveInfo) updateProfile({ phone: form.phone, address: form.address, city: form.city });
    clearCart();
    navigate(`/order-success/${order.id}`, { replace: true });
  };

  const Err = ({ k }) => (errors[k] ? <em className="pg-err">{errors[k]}</em> : null);

  return (
    <div className="pg-wrap">
      <div className="pg-head">
        <p className="pg-eyebrow">SECURE CHECKOUT</p>
        <h1>Checkout</h1>
      </div>

      <form className="pg-grid-2" onSubmit={placeOrder} noValidate>
        <div className="pg-stack">
          <section className="pg-card">
            <h3><i>1</i> Delivery Details</h3>
            <div className="pg-two">
              <label className="pg-field"><span>FULL NAME</span><input value={form.name} onChange={set("name")} /><Err k="name" /></label>
              <label className="pg-field"><span>PHONE</span><input value={form.phone} onChange={set("phone")} placeholder="0300-1234567" /><Err k="phone" /></label>
            </div>
            <label className="pg-field"><span>EMAIL</span><input type="email" value={form.email} onChange={set("email")} /><Err k="email" /></label>
            <label className="pg-field"><span>COMPLETE ADDRESS</span><input value={form.address} onChange={set("address")} placeholder="House #, street, area" /><Err k="address" /></label>
            <div className="pg-two">
              <label className="pg-field">
                <span>CITY</span>
                <select value={form.city} onChange={set("city")}>
                  {CITIES.map((c) => <option key={c}>{c}</option>)}
                </select>
              </label>
              <label className="pg-field"><span>POSTAL CODE (OPTIONAL)</span><input value={form.postal} onChange={set("postal")} placeholder="52250" /></label>
            </div>
            <label className="pg-field"><span>ORDER NOTES (OPTIONAL)</span><textarea rows={2} value={form.notes} onChange={set("notes")} placeholder="Delivery instructions..." /></label>
            <label className="pg-check"><input type="checkbox" checked={saveInfo} onChange={(e) => setSaveInfo(e.target.checked)} /> Save these details for next time</label>
          </section>

          <section className="pg-card">
            <h3><i>2</i> Payment Method</h3>
            <div className="pg-pay">
              {Object.entries(PAYMENT_METHODS).map(([key, label]) => (
                <label key={key} className={method === key ? "pg-pay-on" : ""}>
                  <input type="radio" name="pay" checked={method === key} onChange={() => setMethod(key)} />
                  <span>{label}</span>
                </label>
              ))}
            </div>

            {method === "cod" && <p className="pg-hint">Pay in cash when your order arrives at your doorstep.</p>}
            {(method === "jazzcash" || method === "easypaisa") && (
              <p className="pg-hint">Send the amount to <b>0300-0000000</b> (WearHub) and keep the receipt. Our team will confirm your payment.</p>
            )}
            {method === "card" && (
              <div className="pg-card-box">
                <label className="pg-field"><span>CARD NUMBER</span>
                  <input inputMode="numeric" maxLength={19} placeholder="1234 5678 9012 3456" value={card.number}
                    onChange={(e) => setCard({ ...card, number: e.target.value.replace(/\D/g, "").replace(/(.{4})/g, "$1 ").trim() })} />
                </label>
                <div className="pg-two">
                  <label className="pg-field"><span>EXPIRY</span><input placeholder="MM/YY" maxLength={5} value={card.expiry}
                    onChange={(e) => setCard({ ...card, expiry: e.target.value.replace(/^(\d{2})(\d)/, "$1/$2") })} /></label>
                  <label className="pg-field"><span>CVC</span><input inputMode="numeric" maxLength={4} placeholder="123" value={card.cvc}
                    onChange={(e) => setCard({ ...card, cvc: e.target.value.replace(/\D/g, "") })} /></label>
                </div>
                <Err k="card" />
                <p className="pg-demo">Demo only: card details are not stored or charged.</p>
              </div>
            )}
          </section>
        </div>

        <aside className="pg-card pg-summary">
          <h3>Your Order</h3>
          {items.map((i) => (
            <div className="pg-mini" key={i.key}>
              <div className="pg-thumb"><img src={i.image} alt={i.name} /><b>{i.quantity}</b></div>
              <div><p>{i.name}</p><small>{i.size} · {i.color}</small></div>
              <span>{money(i.price * i.quantity)}</span>
            </div>
          ))}
          <div className="pg-sum-row"><span>Subtotal</span><b>{money(totals.subtotal)}</b></div>
          <div className="pg-sum-row"><span>Delivery</span><b>{totals.shipping ? money(totals.shipping) : "FREE"}</b></div>
          <div className="pg-sum-row pg-sum-total"><span>Total</span><b>{money(totals.total)}</b></div>
          <button className="pg-btn" disabled={busy}>{busy ? "PLACING ORDER..." : "PLACE ORDER"}</button>
          <Link to="/cart" className="pg-switch" style={{ textAlign: "center", display: "block" }}>← Back to bag</Link>
        </aside>
      </form>
    </div>
  );
}
