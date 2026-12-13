import { Link, useParams } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { PAYMENT_METHODS, getOrder, money } from "../../data/store";

export default function OrderSuccessPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const order = getOrder(id);

  if (!order || order.userId !== user?.id) {
    return (
      <div className="pg-center">
        <div className="pg-card pg-narrow pg-empty">
          <h1>Order not found</h1>
          <Link to="/account" className="pg-btn">MY ORDERS</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="pg-center">
      <div className="pg-card pg-narrow pg-empty">
        <div className="pg-tick">✓</div>
        <p className="pg-eyebrow">THANK YOU</p>
        <h1>Order placed successfully</h1>
        <p className="pg-sub">
          Your order <b>#{order.id}</b> has been received. We will contact you on {order.customer.phone} to confirm it.
        </p>

        <div className="pg-sumbox">
          <div className="pg-sum-row"><span>Total</span><b>{money(order.total)}</b></div>
          <div className="pg-sum-row"><span>Payment</span><b>{PAYMENT_METHODS[order.payment.method]}</b></div>
          <div className="pg-sum-row"><span>Deliver to</span><b>{order.shipping.address}, {order.shipping.city}</b></div>
        </div>

        <div className="pg-actions">
          <Link to="/account" className="pg-btn">VIEW MY ORDERS</Link>
          <Link to="/shop" className="pg-btn pg-btn-ghost">CONTINUE SHOPPING</Link>
        </div>
      </div>
    </div>
  );
}
