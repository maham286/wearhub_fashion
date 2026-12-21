import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";

import { getProducts } from "../../data/store";
import ProductCard from "../../components/common/ProductCard";

const SORTS = {
  featured: "Featured",
  "price-asc": "Price: Low to High",
  "price-desc": "Price: High to Low",
  newest: "Newest first",
};

function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const products = useMemo(() => getProducts({ onlyActive: true }), []);

  const selectedCategory = searchParams.get("category") || "All";
  const selectedType = searchParams.get("type") || "All";
  const tagFilter = searchParams.get("tag") || "";
  const saleFilter = searchParams.get("sale") || "";
  const query = (searchParams.get("q") || "").trim().toLowerCase();
  const sort = searchParams.get("sort") || "featured";

  const setParam = (key, value, emptyValue = "All") =>
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (!value || value === emptyValue) next.delete(key);
      else next.set(key, value);
      return next;
    });

  const filteredProducts = useMemo(() => {
    const list = products.filter((p) => {
      const categoryMatch = selectedCategory === "All" || p.category.toLowerCase() === selectedCategory.toLowerCase();
      const typeMatch = selectedType === "All" || p.type.toLowerCase() === selectedType.toLowerCase();
      const tagMatch = !tagFilter || (tagFilter === "new" && p.isNew);
      const saleMatch = !saleFilter || p.oldPrice > p.price;
      const queryMatch =
        !query || `${p.name} ${p.category} ${p.type} ${(p.colors || []).join(" ")} ${p.description}`.toLowerCase().includes(query);
      return categoryMatch && typeMatch && tagMatch && saleMatch && queryMatch;
    });
    if (sort === "price-asc") list.sort((a, b) => a.price - b.price);
    if (sort === "price-desc") list.sort((a, b) => b.price - a.price);
    if (sort === "newest") list.sort((a, b) => b.id - a.id);
    return list;
  }, [products, selectedCategory, selectedType, tagFilter, saleFilter, query, sort]);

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
            <p>{filteredProducts.length} Products</p>
          </div>

          <div className="filter-controls">
            <input
              type="search"
              className="shop-search"
              placeholder="Search products…"
              value={searchParams.get("q") || ""}
              onChange={(e) => setParam("q", e.target.value, "")}
              aria-label="Search products"
            />

            <select value={selectedCategory} onChange={(e) => setParam("category", e.target.value)}>
              <option value="All">All Categories</option>
              <option value="Women">Women</option>
              <option value="Men">Men</option>
              <option value="Kids">Kids</option>
              <option value="Accessories">Accessories</option>
            </select>

            <select value={selectedType} onChange={(e) => setParam("type", e.target.value)}>
              <option value="All">All Types</option>
              <option value="Unstitched">Unstitched</option>
              <option value="Ready to Wear">Ready to Wear</option>
            </select>

            <select value={sort} onChange={(e) => setParam("sort", e.target.value, "featured")}>
              {Object.entries(SORTS).map(([k, label]) => (
                <option key={k} value={k}>{label}</option>
              ))}
            </select>
          </div>
        </div>

        {filteredProducts.length > 0 ? (
          <div className="product-grid">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="empty-products">
            <h3>No products found</h3>
            <p>Try another search or clear a filter.</p>
          </div>
        )}
      </section>
    </div>
  );
}

export default ShopPage;
