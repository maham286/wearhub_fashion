import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import { FREE_SHIPPING_OVER, money } from "../../data/store";

export default function CartPage() {
  const { items, updateQuantity, removeFromCart, totals } = useCart();
  const navigate = useNavigate();

  if (items.length === 0) {
    return (
      <div className="pg-center">
        <div className="pg-card pg-narrow pg-empty">
          <p className="pg-eyebrow">YOUR BAG</p>
          <h1>Your bag is empty</h1>
          <p className="pg-sub">Looks like you haven't added anything yet.</p>
          <Link to="/shop" className="pg-btn">CONTINUE SHOPPING</Link>
        </div>
      </div>
    );
  }

  const remaining = FREE_SHIPPING_OVER - totals.subtotal;

  return (
    <div className="pg-wrap">
      <div className="pg-head">
        <p className="pg-eyebrow">SHOPPING BAG</p>
        <h1>Your Bag <small>({totals.count} items)</small></h1>
      </div>

      <div className="pg-grid-2">
        <div className="pg-card">
          {items.map((item) => (
            <div className="pg-line" key={item.key}>
              <Link to={`/product/${item.id}`} className="pg-thumb">
                <img src={item.image} alt={item.name} />
              </Link>
              <div className="pg-line-info">
                <Link to={`/product/${item.id}`} className="pg-line-name">{item.name}</Link>
                <p>Size: {item.size} &nbsp;·&nbsp; Color: {item.color}</p>
                <p className="pg-line-price">{money(item.price)}</p>
                <div className="pg-qty">
                  <button onClick={() => updateQuantity(item.key, item.quantity - 1)} aria-label="Decrease">−</button>
                  <span>{item.quantity}</span>
                  <button onClick={() => updateQuantity(item.key, item.quantity + 1)} aria-label="Increase">+</button>
                </div>
              </div>
              <div className="pg-line-end">
                <b>{money(item.price * item.quantity)}</b>
                <button className="pg-link-btn" onClick={() => removeFromCart(item.key)}>Remove</button>
              </div>
            </div>
          ))}
        </div>

        <aside className="pg-card pg-summary">
          <h3>Order Summary</h3>
          {remaining > 0 ? (
            <p className="pg-ship-hint">Add {money(remaining)} more for <b>free delivery</b>.</p>
          ) : (
            <p className="pg-ship-hint pg-ok">✓ You get free delivery!</p>
          )}
          <div className="pg-sum-row"><span>Subtotal</span><b>{money(totals.subtotal)}</b></div>
          <div className="pg-sum-row"><span>Delivery</span><b>{totals.shipping ? money(totals.shipping) : "FREE"}</b></div>
          <div className="pg-sum-row pg-sum-total"><span>Total</span><b>{money(totals.total)}</b></div>
          <button className="pg-btn" onClick={() => navigate("/checkout")}>PROCEED TO CHECKOUT</button>
          <Link to="/shop" className="pg-switch" style={{ textAlign: "center", display: "block" }}>Continue shopping</Link>
        </aside>
      </div>
    </div>
  );
}
