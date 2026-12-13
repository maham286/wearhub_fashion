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

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value });

  return (
    <div>
      <div className="ad-title ad-between">
        <div><h1>Products</h1><p className="ad-muted">{products.length} items in catalog</p></div>
        <button className="ad-btn ad-btn-primary" onClick={() => { setError(""); setForm(EMPTY); }}>+ Add product</button>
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
}
