import { useState } from "react";
import { api } from "../shared/api.js";
import { CATEGORIES, RULES } from "./helpers.js";

// Price / stock / category cell: edits locally and saves when the field loses focus or changes.
function CellInput({ product, field, onSave, ...rest }) {
  const [value, setValue] = useState(String(product[field]));
  const [bad, setBad] = useState(false);
  const save = (v) => {
    if (v === String(product[field])) return;
    const msg = RULES[field] ? RULES[field](v) : "";
    setBad(Boolean(msg));
    if (msg) return onSave(null, msg);
    onSave({ id: product.id, [field]: v.trim() });
  };
  return (
    <input className={"cell-input" + (bad ? " invalid" : "") + (field === "stock" ? (product.stock === 0 ? " zero" : product.stock <= 5 ? " low" : "") : "")}
      value={value} onChange={(e) => setValue(e.target.value)} onBlur={(e) => save(e.target.value)} {...rest} />
  );
}

export default function Catalog({ products, onEdit, onAdd, refresh, toast }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("all");
  const [show, setShow] = useState("active");

  const list = products.filter(
    (p) => p.name.toLowerCase().includes(q.toLowerCase().trim()) && (cat === "all" || p.category === cat) && (show === "all" || (show === "archived") === Boolean(p.archived))
  );

  async function update(body, errMsg) {
    if (!body) return toast(errMsg, true);
    const data = await api("products.php", { action: "update", ...body });
    toast(data.ok ? "Saved" : data.error, !data.ok);
    refresh();
  }
  async function archive(p, action) {
    const data = await api("products.php", { action, id: p.id });
    toast(data.ok ? (action === "archive" ? "Product archived" : "Product restored") : data.error, !data.ok);
    refresh();
  }

  return (
    <section className="view">
      <div className="view-head">
        <h1>Catalog</h1>
        <button type="button" className="btn primary" onClick={onAdd}>+ Add product</button>
      </div>
      <div className="toolbar">
        <input type="text" placeholder="Search products..." value={q} onChange={(e) => setQ(e.target.value)} />
        <select value={cat} onChange={(e) => setCat(e.target.value)}>
          <option value="all">All categories</option>
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select value={show} onChange={(e) => setShow(e.target.value)}>
          <option value="active">Active products</option>
          <option value="archived">Archived</option>
          <option value="all">All</option>
        </select>
      </div>
      <p className="hint">Change a price, stock or category right in the table; it saves as soon as you leave the field.</p>
      <div className="panel flush">
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th></th><th>Product</th><th>Category</th><th>Price ($)</th><th>Stock</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {list.map((p) => (
                <tr key={p.id + "-" + p.price + "-" + p.stock + "-" + p.category} className={p.archived ? "archived" : ""}>
                  <td><img className="thumb" src={p.image} alt="" onError={(e) => (e.currentTarget.style.visibility = "hidden")} /></td>
                  <td><strong>{p.name}</strong></td>
                  <td>
                    <select className="cell-input" defaultValue={p.category} onChange={(e) => update({ id: p.id, category: e.target.value })}>
                      {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                    </select>
                  </td>
                  <td><CellInput product={p} field="price" inputMode="decimal" onSave={update} /></td>
                  <td><CellInput product={p} field="stock" inputMode="numeric" onSave={update} /></td>
                  <td><span className={"badge " + (p.archived ? "s-Archived" : "s-Active")}>{p.archived ? "Archived" : "Active"}</span></td>
                  <td>
                    <div className="actions">
                      <button type="button" className="btn small light" onClick={() => onEdit(p)}>Edit</button>
                      {p.archived
                        ? <button type="button" className="btn small ok" onClick={() => archive(p, "restore")}>Restore</button>
                        : <button type="button" className="btn small warn" onClick={() => archive(p, "archive")}>Archive</button>}
                    </div>
                  </td>
                </tr>
              ))}
              {list.length === 0 && <tr><td colSpan="7" className="empty">No products match.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
