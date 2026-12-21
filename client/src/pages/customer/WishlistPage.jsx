import { Link } from "react-router-dom";
import { getProducts } from "../../data/store";
import { useWishlist } from "../../context/WishlistContext";
import ProductCard from "../../components/common/ProductCard";

export default function WishlistPage() {
  const { ids } = useWishlist();
  const items = getProducts({ onlyActive: true }).filter((p) => ids.includes(p.id));
  return (
    <div className="pg-wrap">
      <div className="pg-head"><h1>Wishlist <small>({items.length})</small></h1></div>
      {items.length === 0 ? (
        <div className="pg-card pg-empty">
          <h3>Nothing saved yet</h3>
          <p className="pg-sub">Tap the heart on any product to keep it here.</p>
          <Link to="/shop" className="pg-btn" style={{ display: "inline-block", width: "auto", padding: "14px 28px" }}>Browse the collection</Link>
        </div>
      ) : (
        <div className="product-grid">{items.map((p) => <ProductCard key={p.id} product={p} />)}</div>
      )}
    </div>
  );
}
