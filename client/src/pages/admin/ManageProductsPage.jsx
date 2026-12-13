<<<<<<< HEAD
import React, { useState } from "react";

const INITIAL_PRODUCTS = [
  {
    id: 1,
    name: "Oversized Heavyweight Hoodie",
    category: "Men",
    price: 3990,
    stock: 15,
    sizes: ["S", "M", "L", "XL"],
    image: "",
  },
  {
    id: 2,
    name: "Relaxed Linen Co-ord Set",
    category: "Women",
    price: 4990,
    stock: 4,
    sizes: ["S", "M", "L"],
    image: "",
  },
];

const EMPTY_FORM = {
  name: "",
  category: "Men",
  price: "",
  stock: "",
  sizes: ["M", "L"],
  image: "",
};

const ALL_SIZES = ["XS", "S", "M", "L", "XL", "XXL"];

const ManageProductsPage = () => {
  const [products, setProducts] = useState(INITIAL_PRODUCTS);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);

  const toggleSize = (size) => {
    setForm((prev) => ({
      ...prev,
      sizes: prev.sizes.includes(size)
        ? prev.sizes.filter((s) => s !== size)
        : [...prev.sizes, size],
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.price) return;

    const payload = {
      name: form.name.trim(),
      category: form.category,
      price: Number(form.price),
      stock: Number(form.stock || 0),
      sizes: form.sizes,
      image: form.image.trim(),
    };

    if (editingId !== null) {
      setProducts((prev) =>
        prev.map((item) => (item.id === editingId ? { ...item, ...payload } : item))
      );
      setEditingId(null);
    } else {
      setProducts((prev) => [{ id: Date.now(), ...payload }, ...prev]);
    }

    setForm(EMPTY_FORM);
  };

  const handleEdit = (product) => {
    setEditingId(product.id);
    setForm({
      name: product.name,
      category: product.category,
      price: String(product.price),
      stock: String(product.stock),
      sizes: product.sizes || ["M", "L"],
      image: product.image || "",
    });
  };

  const handleDelete = (id) => {
    setProducts((prev) => prev.filter((item) => item.id !== id));
    if (editingId === id) {
      setEditingId(null);
      setForm(EMPTY_FORM);
    }
  };

  const filteredProducts = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.category.toLowerCase().includes(search.toLowerCase())
  );
=======
import { useMemo, useState } from "react";
import { deleteProduct, getProducts, money, saveProduct } from "../../data/store";

const EMPTY = {
  name: "", category: "Women", type: "Ready to Wear", price: "", oldPrice: "",
  description: "", sizes: "S, M, L, XL", colors: "", stock: 20, status: "active", isNew: false, image: "",
};
const list = (s) => s.split(",").map((x) => x.trim()).filter(Boolean);

export default function ManageProductsPage() {
  const [products, setProducts] = useState(() => getProducts());
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("All");
  const [form, setForm] = useState(null);
  const [error, setError] = useState("");

  const shown = useMemo(
    () => products.filter((p) => (cat === "All" || p.category === cat) && p.name.toLowerCase().includes(q.toLowerCase())),
    [products, q, cat]
  );
  const refresh = () => setProducts(getProducts());

  const edit = (p) =>
    setForm({ ...p, sizes: p.sizes.join(", "), colors: p.colors.join(", "), oldPrice: p.oldPrice || "" });

  const onImage = (e) => {
    const f = e.target.files[0];
    if (!f) return;
    if (f.size > 500000) return setError("Image must be under 500 KB (demo storage).");
    const r = new FileReader();
    r.onload = () => { setForm((s) => ({ ...s, image: r.result })); setError(""); };
    r.readAsDataURL(f);
  };

  const submit = (e) => {
    e.preventDefault();
    setError("");
    const price = Number(form.price);
    if (!form.name.trim()) return setError("Product name is required.");
    if (!price || price <= 0) return setError("Enter a valid price.");
    if (list(form.sizes).length === 0 || list(form.colors).length === 0) return setError("Add at least one size and one color.");
    try {
      saveProduct({
        ...form,
        name: form.name.trim(),
        price,
        oldPrice: Number(form.oldPrice) || 0,
        stock: Math.max(0, Number(form.stock) || 0),
        sizes: list(form.sizes),
        colors: list(form.colors),
      });
      setForm(null);
      refresh();
    } catch (err) {
      setError(err.message);
    }
  };

  const remove = (p) => {
    if (!window.confirm(`Delete "${p.name}"?`)) return;
    deleteProduct(p.id);
    refresh();
  };
>>>>>>> de304b0a314b2a2ca17ba68a48b90e166df010dd

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value });

  return (
<<<<<<< HEAD
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Add / Edit Form */}
      <form onSubmit={handleSubmit} className="bg-white p-5 rounded-xl border shadow-sm space-y-4 h-fit">
        <h3 className="font-semibold text-base">
          {editingId !== null ? "Edit Product" : "Add New Product"}
        </h3>

        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Product Name</label>
          <input
            type="text"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="e.g. Cargo Parachute Pants"
            className="w-full border rounded-lg px-3 py-2 text-sm"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Category</label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full border rounded-lg px-3 py-2 text-sm bg-white"
            >
              <option value="Men">Men</option>
              <option value="Women">Women</option>
              <option value="Kids">Kids</option>
              <option value="Accessories">Accessories</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Price (PKR)</label>
            <input
              type="number"
              min="0"
              required
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              placeholder="2990"
              className="w-full border rounded-lg px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Stock Quantity</label>
          <input
            type="number"
            min="0"
            value={form.stock}
            onChange={(e) => setForm({ ...form, stock: e.target.value })}
            placeholder="10"
            className="w-full border rounded-lg px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Available Sizes</label>
          <div className="flex flex-wrap gap-2">
            {ALL_SIZES.map((sz) => {
              const active = form.sizes.includes(sz);
              return (
                <button
                  key={sz}
                  type="button"
                  onClick={() => toggleSize(sz)}
                  className={`px-2.5 py-1 rounded text-xs font-medium border ${
                    active ? "bg-zinc-900 text-white border-zinc-900" : "bg-gray-50 text-gray-700"
                  }`}
                >
                  {sz}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Image URL</label>
          <input
            type="text"
            value={form.image}
            onChange={(e) => setForm({ ...form, image: e.target.value })}
            placeholder="https://..."
            className="w-full border rounded-lg px-3 py-2 text-sm"
          />
        </div>

        <div className="flex gap-2 pt-2">
          <button
            type="submit"
            className="flex-1 bg-zinc-900 text-white py-2 rounded-lg text-sm font-medium hover:bg-zinc-800"
          >
            {editingId !== null ? "Update Product" : "Add Product"}
          </button>
          {editingId !== null && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm(EMPTY_FORM);
              }}
              className="px-3 py-2 rounded-lg text-sm border bg-gray-50"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      {/* Products Table */}
      <div className="lg:col-span-2 bg-white rounded-xl border shadow-sm overflow-hidden">
        <div className="p-4 border-b flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h3 className="font-semibold text-base">Products ({filteredProducts.length})</h3>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or category..."
            className="border rounded-lg px-3 py-1.5 text-sm w-full sm:w-64"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 text-gray-600 text-xs uppercase">
              <tr>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Sizes</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Stock</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filteredProducts.map((product) => (
                <tr key={product.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium">{product.name}</td>
                  <td className="px-4 py-3 text-gray-600">{product.category}</td>
                  <td className="px-4 py-3 text-xs text-gray-500">
                    {(product.sizes || []).join(", ")}
                  </td>
                  <td className="px-4 py-3 font-medium">PKR {product.price.toLocaleString()}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2 py-0.5 rounded text-xs font-medium ${
                        product.stock <= 5 ? "bg-red-100 text-red-700" : "bg-green-100 text-green-700"
                      }`}
                    >
                      {product.stock} left
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right space-x-2">
                    <button
                      type="button"
                      onClick={() => handleEdit(product)}
                      className="text-blue-600 hover:underline text-xs font-medium"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(product.id)}
                      className="text-red-600 hover:underline text-xs font-medium"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
              {filteredProducts.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-gray-500">
                    Koi product nahi mila.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
=======
    <div>
      <div className="ad-title ad-between">
        <div><h1>Products</h1><p className="ad-muted">{products.length} items in catalog</p></div>
        <button className="ad-btn ad-btn-primary" onClick={() => { setError(""); setForm(EMPTY); }}>+ Add product</button>
>>>>>>> de304b0a314b2a2ca17ba68a48b90e166df010dd
      </div>

      <div className="ad-filters">
        <input placeholder="Search products..." value={q} onChange={(e) => setQ(e.target.value)} />
        <select value={cat} onChange={(e) => setCat(e.target.value)}>
          {["All", "Women", "Men", "Kids"].map((c) => <option key={c}>{c}</option>)}
        </select>
      </div>

      <div className="ad-card ad-scroll">
        <table className="ad-table">
          <thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {shown.map((p) => (
              <tr key={p.id}>
                <td>
                  <div className="ad-prod">
                    <div className="ad-img">{p.image ? <img src={p.image} alt="" /> : "◇"}</div>
                    <div><b>{p.name}</b><small>{p.type}</small></div>
                  </div>
                </td>
                <td>{p.category}</td>
                <td>{money(p.price)}{p.oldPrice > 0 && <small><del>{money(p.oldPrice)}</del></small>}</td>
                <td><span className={`ad-badge ${p.stock === 0 ? "st-cancelled" : p.stock <= 5 ? "st-pending" : "st-delivered"}`}>{p.stock}</span></td>
                <td><span className={`ad-badge ${p.status === "draft" ? "st-cancelled" : "st-delivered"}`}>{p.status === "draft" ? "hidden" : "live"}</span></td>
                <td className="r">
                  <button className="ad-link" onClick={() => edit(p)}>Edit</button>
                  <button className="ad-link ad-danger" onClick={() => remove(p)}>Delete</button>
                </td>
              </tr>
            ))}
            {shown.length === 0 && <tr><td colSpan={6} className="ad-empty">No products found.</td></tr>}
          </tbody>
        </table>
      </div>

      {form && (
        <div className="ad-modal" onMouseDown={(e) => e.target === e.currentTarget && setForm(null)}>
          <form className="ad-dialog" onSubmit={submit}>
            <div className="ad-card-head"><h3>{form.id ? "Edit product" : "Add product"}</h3><button type="button" className="ad-x" onClick={() => setForm(null)}>✕</button></div>
            {error && <div className="ad-alert">{error}</div>}

            <label>NAME<input value={form.name} onChange={set("name")} /></label>
            <div className="ad-grid3">
              <label>CATEGORY<select value={form.category} onChange={set("category")}>{["Women", "Men", "Kids"].map((c) => <option key={c}>{c}</option>)}</select></label>
              <label>TYPE<select value={form.type} onChange={set("type")}>{["Ready to Wear", "Unstitched"].map((c) => <option key={c}>{c}</option>)}</select></label>
              <label>STOCK<input type="number" min={0} value={form.stock} onChange={set("stock")} /></label>
            </div>
            <div className="ad-grid3">
              <label>PRICE (RS.)<input type="number" min={0} value={form.price} onChange={set("price")} /></label>
              <label>OLD PRICE (OPTIONAL)<input type="number" min={0} value={form.oldPrice} onChange={set("oldPrice")} /></label>
              <label>VISIBILITY<select value={form.status} onChange={set("status")}><option value="active">Live</option><option value="draft">Hidden</option></select></label>
            </div>
            <label>SIZES (comma separated)<input value={form.sizes} onChange={set("sizes")} placeholder="S, M, L, XL" /></label>
            <label>COLORS (comma separated)<input value={form.colors} onChange={set("colors")} placeholder="Black, White" /></label>
            <label>DESCRIPTION<textarea rows={3} value={form.description} onChange={set("description")} /></label>
            <label>IMAGE<input type="file" accept="image/*" onChange={onImage} /></label>
            {form.image && <div className="ad-img ad-img-lg"><img src={form.image} alt="" /></div>}
            <label className="ad-check"><input type="checkbox" checked={form.isNew} onChange={set("isNew")} /> Show as "New Arrival"</label>

            <div className="ad-actions">
              <button type="button" className="ad-btn" onClick={() => setForm(null)}>Cancel</button>
              <button className="ad-btn ad-btn-primary">{form.id ? "Save changes" : "Create product"}</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
<<<<<<< HEAD
};

export default ManageProductsPage;
=======
}
>>>>>>> de304b0a314b2a2ca17ba68a48b90e166df010dd
