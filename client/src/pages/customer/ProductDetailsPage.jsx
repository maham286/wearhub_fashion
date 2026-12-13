<<<<<<< HEAD
import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api, { SERVER_BASE_URL } from "../../api/axios";
import { useCart } from "../../context/CartContext";
import {
  products as fallbackProducts,
  getProductById as getFallbackProductById,
} from "../../data/catalogData";
=======

import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import { getProducts, getProduct } from "../../data/store";
import { useCart } from "../../context/CartContext";

>>>>>>> de304b0a314b2a2ca17ba68a48b90e166df010dd
import ProductCard from "../../components/common/ProductCard";

const resolveImageUrl = (img) => {
  if (!img) return "/images/placeholder-product.png";
  if (img.startsWith("http://") || img.startsWith("https://") || img.startsWith("/")) {
    return img;
  }
  return `${SERVER_BASE_URL}/${img.replace(/^\/+/, "")}`;
};

const normalizeProduct = (raw) => {
  if (!raw) return null;

  const variants = Array.isArray(raw.variants) ? raw.variants : [];
  const images = Array.isArray(raw.images) ? raw.images : [];
  const primaryImg =
    images.find((im) => im.is_primary)?.image_path ||
    images[0]?.image_path ||
    raw.image_url ||
    raw.image ||
    "";

  const sizes =
    Array.isArray(raw.sizes) && raw.sizes.length > 0
      ? raw.sizes
      : [...new Set(variants.map((v) => v.size).filter(Boolean))];

  const colors =
    Array.isArray(raw.colors) && raw.colors.length > 0
      ? raw.colors
      : [...new Set(variants.map((v) => v.color).filter(Boolean))];

  return {
    ...raw,
    id: raw.id,
    name: raw.name || raw.title || "Product",
    title: raw.title || raw.name || "Product",
    category: raw.category || raw.category_name || "General",
    type: raw.type || raw.slug || raw.category || "Collection",
    price: Number(raw.price || 0),
    oldPrice: Number(raw.oldPrice ?? raw.old_price ?? 0),
    description: raw.description || "",
    image: resolveImageUrl(primaryImg),
    image_url: resolveImageUrl(primaryImg),
    sizes: sizes.length > 0 ? sizes : ["S", "M", "L", "XL"],
    colors: colors.length > 0 ? colors : ["Default"],
    variants,
    isNew: Boolean(raw.isNew ?? raw.is_new),
  };
};

function ProductDetailsPage() {
  const { id } = useParams();
  const { addToCart } = useCart();

<<<<<<< HEAD
  const [product, setProduct] = useState(null);
  const [allProducts, setAllProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
=======
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const product = getProduct(id);
  const products = getProducts({ onlyActive: true });
  const [notice, setNotice] = useState("");
>>>>>>> de304b0a314b2a2ca17ba68a48b90e166df010dd

  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setNotFound(false);
    setSelectedSize("");
    setSelectedColor("");

    Promise.all([
      api.get(`/products/item.php?id=${encodeURIComponent(id)}`),
      api.get("/products/index.php").catch(() => ({ data: [] })),
    ])
      .then(([itemRes, listRes]) => {
        if (!active) return;
        const rawItem = itemRes.data?.product || itemRes.data;
        const normalized = normalizeProduct(rawItem);

        if (!normalized || !normalized.id) {
          setNotFound(true);
          setProduct(null);
        } else {
          setProduct(normalized);
        }

        const list = Array.isArray(listRes.data)
          ? listRes.data
          : listRes.data?.products || [];
        setAllProducts(list.map(normalizeProduct).filter(Boolean));
      })
      .catch(() => {
        if (!active) return;
        const fbItem = getFallbackProductById ? getFallbackProductById(id) : null;
        if (fbItem) {
          setProduct(normalizeProduct(fbItem));
          setAllProducts((fallbackProducts || []).map(normalizeProduct).filter(Boolean));
        } else {
          setNotFound(true);
          setProduct(null);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  const recommendations = useMemo(() => {
    if (!product) return [];
    const source = allProducts.length > 0 ? allProducts : (fallbackProducts || []).map(normalizeProduct);
    return source
      .filter(
        (item) =>
          item &&
          String(item.id) !== String(product.id) &&
          (item.category === product.category || item.isNew)
      )
      .slice(0, 4);
  }, [product, allProducts]);

  if (loading) {
    return (
      <div className="empty-products">
        <h2>Loading product...</h2>
      </div>
    );
  }

  if (notFound || !product) {
    return (
      <div className="empty-products">
        <h2>Product Not Found</h2>
        <Link to="/shop" className="outline-btn">
          BACK TO SHOP
        </Link>
      </div>
    );
  }

<<<<<<< HEAD
  const handleAddToBag = () => {
=======
  const recommendations = products.filter(
    item =>
      item.id !== product.id &&
      (item.category === product.category || item.isNew)
  ).slice(0, 4);

  const soldOut = (product.stock ?? 1) <= 0;

  const handleAddToBag = (goToBag = false) => {

>>>>>>> de304b0a314b2a2ca17ba68a48b90e166df010dd
    if (!selectedSize) {
      setNotice("Please select a size first.");
      return;
    }

    if (!selectedColor) {
      setNotice("Please select a color first.");
      return;
    }

<<<<<<< HEAD
    const matchedVariant =
      product.variants?.find(
        (v) => v.size === selectedSize && v.color === selectedColor
      ) ||
      product.variants?.find((v) => v.size === selectedSize) || {
        id: `${product.id}-${selectedSize}-${selectedColor}`,
        size: selectedSize,
        color: selectedColor,
        stock: Number(product.stock ?? 10),
      };

    addToCart(product, matchedVariant, 1);
    alert(`${product.name} (${selectedSize}, ${selectedColor}) added to your bag!`);
=======
    addToCart(product, selectedSize, selectedColor, 1);

    if (goToBag) {
      navigate("/cart");
    } else {
      setNotice("added");
    }
>>>>>>> de304b0a314b2a2ca17ba68a48b90e166df010dd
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

          <h1>{product.name}</h1>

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

          {/* TRY ON YOURSELF */}
          <div className="try-on-box">
            <div>
              <span className="try-icon">✧</span>
              <h3>TRY ON YOURSELF</h3>
              <p>
                See how this outfit looks on you
                with our upcoming virtual try-on experience.
              </p>
            </div>

            <button
              type="button"
              className="try-on-btn"
              disabled
              title="Virtual Try-On coming soon"
            >
              TRY IT ON · COMING SOON
            </button>
          </div>

<<<<<<< HEAD
          <button
            type="button"
            className="add-cart-btn"
            onClick={handleAddToBag}
          >
            ADD TO BAG — Rs. {product.price.toLocaleString("en-PK")}
          </button>
=======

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
>>>>>>> de304b0a314b2a2ca17ba68a48b90e166df010dd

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