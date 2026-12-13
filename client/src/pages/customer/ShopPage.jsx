import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
<<<<<<< HEAD
import api, { SERVER_BASE_URL } from "../../api/axios";
import { products as fallbackProducts } from "../../data/catalogData";
=======

import { getProducts } from "../../data/store";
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

  const images = Array.isArray(raw.images) ? raw.images : [];
  const primaryImg =
    images.find((im) => im.is_primary)?.image_path ||
    images[0]?.image_path ||
    raw.image_url ||
    raw.image ||
    "";

  const price = Number(raw.price || 0);
  const oldPrice = Number(raw.oldPrice ?? raw.old_price ?? 0);

  return {
    ...raw,
    id: raw.id,
    name: raw.name || raw.title || "Product",
    title: raw.title || raw.name || "Product",
    category: raw.category || raw.category_name || "General",
    type: raw.type || raw.collection_type || "Ready to Wear",
    price,
    oldPrice,
    image: resolveImageUrl(primaryImg),
    image_url: resolveImageUrl(primaryImg),
    isNew: Boolean(raw.isNew ?? raw.is_new),
    onSale: Boolean(raw.onSale ?? raw.on_sale ?? (oldPrice > price)),
  };
};

function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const products = useMemo(() => getProducts({ onlyActive: true }), []);

  const selectedCategory = searchParams.get("category") || "All";
  const selectedType = searchParams.get("type") || "All";
  const tagFilter = searchParams.get("tag") || "";
  const saleFilter = searchParams.get("sale") || "";

  const [allProducts, setAllProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);

    const params = new URLSearchParams();
    if (selectedCategory !== "All") params.set("category", selectedCategory);
    if (selectedType !== "All") params.set("type", selectedType);

    const queryString = params.toString();
    const endpoint = queryString ? `/products/index.php?${queryString}` : "/products/index.php";

    api
      .get(endpoint)
      .then(({ data }) => {
        if (!active) return;
        const list = Array.isArray(data) ? data : data?.products || [];
        setAllProducts(list.map(normalizeProduct).filter(Boolean));
      })
      .catch(() => {
        if (!active) return;
        setAllProducts((fallbackProducts || []).map(normalizeProduct).filter(Boolean));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [selectedCategory, selectedType]);

  const filteredProducts = useMemo(() => {
    return allProducts.filter((product) => {
      const categoryMatch =
        selectedCategory === "All" ||
        String(product.category).toLowerCase() === selectedCategory.toLowerCase();

      const typeMatch =
        selectedType === "All" ||
        String(product.type).toLowerCase() === selectedType.toLowerCase();

      const tagMatch =
        !tagFilter ||
        (tagFilter === "new" && product.isNew) ||
        String(product.tag || "").toLowerCase() === tagFilter.toLowerCase();

      const saleMatch = !saleFilter || product.onSale;

      return categoryMatch && typeMatch && tagMatch && saleMatch;
    });
<<<<<<< HEAD
  }, [allProducts, selectedCategory, selectedType, tagFilter, saleFilter]);
=======
  }, [products, selectedCategory, selectedType]);
>>>>>>> de304b0a314b2a2ca17ba68a48b90e166df010dd

  return (
    <div className="shop-page">
      <div className="shop-banner">
        <p>DISCOVER YOUR STYLE</p>
        <h1>OUR COLLECTION</h1>
        <span>Explore fashion made for every occasion.</span>
      </div>

      <section className="section">
        <div className="shop-toolbar">
          <div>
            <h2>SHOP ALL</h2>
            <p>{loading ? "Loading..." : `${filteredProducts.length} Products`}</p>
          </div>

          <div className="filter-controls">
            <select
              value={selectedCategory}
              onChange={(e) => {
                const value = e.target.value;
                setSearchParams((prev) => {
                  const next = new URLSearchParams(prev);
                  if (value === "All") next.delete("category");
                  else next.set("category", value);
                  return next;
                });
              }}
            >
              <option value="All">All Categories</option>
              <option value="Women">Women</option>
              <option value="Men">Men</option>
              <option value="Kids">Kids</option>
            </select>

            <select
              value={selectedType}
              onChange={(e) => {
                const value = e.target.value;
                setSearchParams((prev) => {
                  const next = new URLSearchParams(prev);
                  if (value === "All") next.delete("type");
                  else next.set("type", value);
                  return next;
                });
              }}
            >
              <option value="All">All Types</option>
              <option value="Unstitched">Unstitched</option>
              <option value="Ready to Wear">Ready to Wear</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="empty-products">
            <p>Loading products...</p>
          </div>
        ) : filteredProducts.length > 0 ? (
          <div className="product-grid">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="empty-products">
            <h3>No products found</h3>
            <p>Try selecting another category.</p>
          </div>
        )}
      </section>
    </div>
  );
}

export default ShopPage;