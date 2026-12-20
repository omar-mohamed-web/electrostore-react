import { useState } from "react";
import { api } from "../shared/api.js";
import { CATEGORIES, RULES } from "./helpers.js";

// Add (product = null) or edit a product. Validates on the client, then the server validates again.
export default function ProductModal({ product, onClose, onSaved }) {
  const [v, setV] = useState({
    name: product?.name ?? "", category: product?.category ?? CATEGORIES[0],
    price: product ? String(product.price) : "", stock: product ? String(product.stock) : "", image: product?.image ?? "",
  });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const set = (k) => (e) => { setV({ ...v, [k]: e.target.value }); setErrors({ ...errors, [k]: "" }); };

  async function submit(e) {
    e.preventDefault();
    const found = {};
    ["name", "price", "stock", "image"].forEach((k) => { const m = RULES[k](v[k]); if (m) found[k] = m; });
    setErrors(found);
    if (Object.keys(found).length) return;
    const body = { action: product ? "update" : "create", ...v, price: v.price.trim(), stock: v.stock.trim() };
    if (product) body.id = product.id;
    const data = await api("products.php", body);
    if (!data.ok) { setErrors(data.fields || {}); return setFormError(data.error); }
    onSaved(product ? "Product updated" : "Product added");
  }

  const field = (k, label, props = {}) => (
    <div className="field">
      <label htmlFor={"p-" + k}>{label}</label>
      <input id={"p-" + k} className={errors[k] ? "invalid" : ""} value={v[k]} onChange={set(k)} {...props} />
      <small className="error">{errors[k]}</small>
    </div>
  );

  return (
    <div className="modal" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form className="modal-box" onSubmit={submit} noValidate>
        <button type="button" className="modal-close" onClick={onClose} aria-label="Close">&#215;</button>
        <h2>{product ? "Edit product" : "Add product"}</h2>
        {field("name", "Name", { autoFocus: true })}
        <div className="field">
          <label htmlFor="p-category">Category</label>
          <select id="p-category" value={v.category} onChange={set("category")}>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div className="two">
          {field("price", "Price ($)", { inputMode: "decimal" })}
          {field("stock", "Stock", { inputMode: "numeric" })}
        </div>
        {field("image", "Image link (optional)", { placeholder: "https://..." })}
        <p className="form-error">{formError}</p>
        <button type="submit" className="btn primary wide">Save product</button>
      </form>
    </div>
  );
}
