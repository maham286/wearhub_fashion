
import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";

import { getProducts } from "../../data/store";
import ProductCard from "../../components/common/ProductCard";

function ShopPage() {

  const [searchParams, setSearchParams] = useSearchParams();

  const products = useMemo(() => getProducts({ onlyActive: true }), []);

  const selectedCategory = searchParams.get("category") || "All";
  const selectedType = searchParams.get("type") || "All";

  const filteredProducts = useMemo(() => {
    return products.filter(product => {

      const categoryMatch =
        selectedCategory === "All" ||
        product.category === selectedCategory;

      const typeMatch =
        selectedType === "All" ||
        product.type === selectedType;

      return categoryMatch && typeMatch;
    });
  }, [products, selectedCategory, selectedType]);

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

            <select
              value={selectedCategory}
              onChange={(e) => {
                const value = e.target.value;
                setSearchParams(prev => {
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
                setSearchParams(prev => {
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

        {filteredProducts.length > 0 ? (
          <div className="product-grid">
            {filteredProducts.map(product => (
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
