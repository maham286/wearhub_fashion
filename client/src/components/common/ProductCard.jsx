
import { Link } from "react-router-dom";
import WishlistButton from "../studio/WishlistButton";

function ProductCard({ product }) {

  return (
    <div className="product-card">

      <div className="product-image">
        <Link to={`/product/${product.id}`}>
          <img src={product.image} alt={product.name} />
        </Link>

        {(product.stock ?? 1) <= 0 && (
          <span className="new-label" style={{ background: "#b91c1c", color: "#fff" }}>SOLD OUT</span>
        )}

        {product.isNew && (product.stock ?? 1) > 0 && (
          <span className="new-label">NEW ARRIVAL</span>
        )}

        <WishlistButton productId={product.id} className="card-heart" />

        <Link
          to={`/product/${product.id}`}
          className="quick-view"
        >
          VIEW PRODUCT
        </Link>
      </div>

      <div className="product-info">
        <p className="product-category">{product.category}</p>

        <Link
          to={`/product/${product.id}`}
          className="product-name"
        >
          {product.name}
        </Link>

        <div className="product-price">
          <span>Rs. {product.price.toLocaleString("en-PK")}</span>

          {product.oldPrice > 0 && (
            <del>
              Rs. {product.oldPrice.toLocaleString("en-PK")}
            </del>
          )}
        </div>
      </div>

    </div>
  );
}

export default ProductCard;
