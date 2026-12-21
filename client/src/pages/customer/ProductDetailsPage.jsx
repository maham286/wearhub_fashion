import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import { getProducts, getProduct } from "../../data/store";
import { useCart } from "../../context/CartContext";
import ProductCard from "../../components/common/ProductCard";
import WishlistButton from "../../components/studio/WishlistButton";
import CompleteTheLook from "../../components/studio/CompleteTheLook";
import ReviewsSection, { Stars } from "../../components/studio/ReviewsSection";
import { ratingSummary } from "../../data/store";

function ProductDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const product = getProduct(id);
  const products = getProducts({ onlyActive: true });

  const [notice, setNotice] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState("");

  if (!product) {
    return (
      <div className="empty-products">
        <h2>Product Not Found</h2>
        <Link to="/shop" className="outline-btn">BACK TO SHOP</Link>
      </div>
    );
  }

  const recommendations = products
    .filter((item) => item.id !== product.id && (item.category === product.category || item.isNew))
    .slice(0, 4);

  const soldOut = (product.stock ?? 1) <= 0;
  const rating = ratingSummary(product.id);

    const handleAddToBag = (goToBag = false) => {

    if (!selectedSize) {
      setNotice("Please select a size first.");
      return;
    }

    if (!selectedColor) {
      setNotice("Please select a color first.");
      return;
    }

    addToCart(product, selectedSize, selectedColor, 1);

    if (goToBag) {
      navigate("/cart");
    } else {
      setNotice("added");
    }
  };

  return (
    <div className="product-details-page">
      <div className="breadcrumb">
        <Link to="/">Home</Link> /
        <Link to="/shop"> Shop </Link> /
        <span> {product.name}</span>
      </div>

      {/* PRODUCT DETAILS */}
      <section className="product-detail-container">
        <div className="detail-image">
          <img src={product.image} alt={product.name} />
        </div>

        <div className="detail-information">
          <p className="detail-category">
            {product.category} / {product.type}
          </p>

          <div className="st-title-row">
            <h1>{product.name}</h1>
            <WishlistButton productId={product.id} />
          </div>
          {rating.count > 0 && (
            <a href="#reviews" className="st-rating-link"><Stars value={rating.avg} /> <span>{rating.avg.toFixed(1)} ({rating.count})</span></a>
          )}

          <div className="detail-price">
            Rs. {product.price.toLocaleString("en-PK")}

            {product.oldPrice > 0 && (
              <del>
                Rs. {product.oldPrice.toLocaleString("en-PK")}
              </del>
            )}
          </div>

          <p className="detail-description">
            {product.description}
          </p>

          <div className="detail-option">
            <h4>SELECT SIZE</h4>
            <div className="option-list">
              {product.sizes.map((size) => (
                <button
                  key={size}
                  type="button"
                  className={selectedSize === size ? "option-active" : ""}
                  onClick={() => { setSelectedSize(size); setNotice(""); }}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          <div className="detail-option">
            <h4>SELECT COLOR</h4>
            <div className="option-list">
              {product.colors.map((color) => (
                <button
                  key={color}
                  type="button"
                  className={selectedColor === color ? "option-active" : ""}
                  onClick={() => { setSelectedColor(color); setNotice(""); }}
                >
                  {color}
                </button>
              ))}
            </div>
          </div>

          {/* FIT PREVIEW */}
          <div className="try-on-box">
            <div>
              <span className="try-icon">✧</span>
              <h3>FIND YOUR FIT</h3>
              <p>
                See this {selectedColor ? selectedColor.toLowerCase() : "piece"} on a figure built from your own
                measurements, and get a size recommendation.
              </p>
            </div>

            <Link
              className="try-on-btn"
              to={`/studio/size?product=${product.id}${selectedColor ? `&colour=${encodeURIComponent(selectedColor)}` : ""}`}
            >
              PREVIEW MY FIT
            </Link>
          </div>

          {notice === "added" ? (
            <p className="pg-notice pg-notice-ok">
              ✓ Added to your bag. <Link to="/cart">View bag</Link>
            </p>
          ) : (
            notice && <p className="pg-notice pg-notice-err">{notice}</p>
          )}

          {soldOut ? (
            <button className="add-cart-btn" disabled style={{ opacity: 0.5 }}>
              SOLD OUT
            </button>
          ) : (
            <>
              <button
                className="add-cart-btn"
                onClick={() => handleAddToBag(false)}
              >
                ADD TO BAG — Rs. {product.price.toLocaleString("en-PK")}
              </button>
              <button
                className="pg-buy-now"
                onClick={() => handleAddToBag(true)}
              >
                BUY NOW
              </button>
            </>
          )}

          <div className="product-extra-info">
            <p>✧ Premium Quality</p>
            <p>✧ Secure Shopping</p>
            <p>✧ Customer Support</p>
          </div>
        </div>
      </section>

      {/* PRODUCT DESCRIPTION */}
      <section className="description-section">
        <h2>PRODUCT DESCRIPTION</h2>
        <p>{product.description}</p>
        <p>
          Category: {product.category}
          <br />
          Collection: {product.type}
        </p>
      </section>

      <CompleteTheLook product={product} colour={selectedColor || product.colors[0]} />

      <ReviewsSection product={product} />

      {/* YOU MAY ALSO LIKE */}
      <section className="section recommendation-section">
        <div className="section-heading">
          <p>CURATED FOR YOU</p>
          <h2>YOU MAY ALSO LIKE</h2>
          <span>
            Discover more styles you might love.
          </span>
        </div>

        <div className="product-grid">
          {recommendations.length > 0 ? (
            recommendations.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))
          ) : (
            <p>No recommendations available right now.</p>
          )}
        </div>
      </section>
    </div>
  );
}

export default ProductDetailsPage;