import { useEffect, useState } from "react";
import api from "../../api/axios";

export default function ManageProductsPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [title, setTitle] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [price, setPrice] = useState("");
  const [discountPrice, setDiscountPrice] = useState("");
  const [description, setDescription] = useState("");
  const [variants, setVariants] = useState([
    { size: "S", color: "Black", stock: 5 },
    { size: "M", color: "Black", stock: 8 },
    { size: "L", color: "Black", stock: 5 },
  ]);
  const [message, setMessage] = useState("");

  const loadData = async () => {
    try {
      const [prodRes, catRes] = await Promise.all([
        api.get("/products"),
        api.get("/categories"),
      ]);
      setProducts(prodRes.data?.products || []);
      const cats = catRes.data?.categories || [];
      setCategories(cats);
      if (cats.length > 0 && !categoryId) {
        setCategoryId(cats[0].id);
      }
    } catch {
      setProducts([]);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleVariantChange = (index, field, value) => {
    setVariants((prev) =>
      prev.map((v, i) =>
        i === index
          ? { ...v, [field]: field === "stock" ? Math.max(0, Number(value)) : value }
          : v
      )
    );
  };

  const addVariantRow = () => {
    setVariants((prev) => [...prev, { size: "XL", color: "Black", stock: 3 }]);
  };

  const handleCreateProduct = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      await api.post("/products", {
        title,
        category_id: Number(categoryId),
        price: Number(price),
        discount_price: discountPrice ? Number(discountPrice) : null,
        description,
        variants,
      });

      setTitle("");
      setPrice("");
      setDiscountPrice("");
      setDescription("");
      setMessage("Product created.");
      loadData();
    } catch (err) {
      setMessage(err.response?.data?.message || "Failed to create product.");
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/products/${id}`);
      loadData();
    } catch {
      setMessage("Failed to delete product.");
    }
  };

  return (
    <div>
      <h2>Manage Products & Variants</h2>

      <form
        onSubmit={handleCreateProduct}
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "10px",
          maxWidth: "560px",
          border: "1px solid #e5e7eb",
          padding: "16px",
          borderRadius: "8px",
          marginBottom: "24px",
        }}
      >
        <h4 style={{ margin: 0 }}>Add New Clothing Item</h4>

        <input
          type="text"
          placeholder="Product Title (e.g. Linen Shirt)"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />

        <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} required>
          <option value="">Select Category</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        <div style={{ display: "flex", gap: "10px" }}>
          <input
            type="number"
            placeholder="Price (Rs.)"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            required
          />
          <input
            type="number"
            placeholder="Discount Price (optional)"
            value={discountPrice}
            onChange={(e) => setDiscountPrice(e.target.value)}
          />
        </div>

        <textarea
          placeholder="Description"
          rows={2}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        <strong>Size, Color & Stock Variants</strong>
        {variants.map((v, idx) => (
          <div key={idx} style={{ display: "flex", gap: "8px" }}>
            <input
              type="text"
              placeholder="Size (S/M/L/XL)"
              value={v.size}
              onChange={(e) => handleVariantChange(idx, "size", e.target.value)}
              style={{ width: "90px" }}
              required
            />
            <input
              type="text"
              placeholder="Color"
              value={v.color}
              onChange={(e) => handleVariantChange(idx, "color", e.target.value)}
              style={{ flex: 1 }}
              required
            />
            <input
              type="number"
              min={0}
              placeholder="Stock"
              value={v.stock}
              onChange={(e) => handleVariantChange(idx, "stock", e.target.value)}
              style={{ width: "90px" }}
              required
            />
          </div>
        ))}

        <div style={{ display: "flex", gap: "10px" }}>
          <button type="button" onClick={addVariantRow}>
            + Add Variant
          </button>
          <button type="submit">Save Product</button>
        </div>

        {message && <p style={{ margin: 0 }}>{message}</p>}
      </form>

      <h3>Existing Products ({products.length})</h3>
      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        {products.map((p) => (
          <div
            key={p.id}
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              border: "1px solid #e5e7eb",
              padding: "12px",
              borderRadius: "8px",
            }}
          >
            <div>
              <strong>{p.title}</strong> — Rs. {p.discount_price ?? p.price}
            </div>
            <button type="button" onClick={() => handleDelete(p.id)}>
              Delete
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}