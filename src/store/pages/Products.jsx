import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { useLang } from "../i18n.jsx";
import { useStore } from "../StoreProvider.jsx";
import ProductCard from "../ProductCard.jsx";
import { PageHead, EmptyState } from "../ui.jsx";
import Icon from "../Icons.jsx";

const CATEGORIES = ["Phones", "Laptops", "Accessories", "Wearables"];

export default function Products() {
  const { t } = useLang();
  const { products, productError, loaded } = useStore();
  const [params, setParams] = useSearchParams();
  const search = params.get("q") || "";
  const category = params.get("cat") || "all";
  const sort = params.get("sort") || "default";

  // Filters live in the URL, so a filtered list can be shared or bookmarked.
  const set = (key, value, empty) => {
    const next = new URLSearchParams(params);
    if (!value || value === empty) next.delete(key); else next.set(key, value);
    setParams(next, { replace: true });
  };

  const visible = useMemo(() => {
    const q = search.toLowerCase().trim();
    const list = products.filter((p) => p.name.toLowerCase().includes(q) && (category === "all" || p.category === category));
    if (sort === "low-high") list.sort((a, b) => a.price - b.price);
    else if (sort === "high-low") list.sort((a, b) => b.price - a.price);
    else if (sort === "name") list.sort((a, b) => a.name.localeCompare(b.name));
    return list;
  }, [products, search, category, sort]);

  const filtered = search || category !== "all" || sort !== "default";

  return (
    <>
      <PageHead sub={t("prod_sub")} title={t("prod_title")} text={t("prod_text")} />
      <div className="container section-tight">
        <div className="toolbar">
          <div className="search-box">
            <Icon name="search" size={18} />
            <input type="text" value={search} onChange={(e) => set("q", e.target.value, "")} placeholder={t("search_ph")} />
          </div>
          <select value={sort} onChange={(e) => set("sort", e.target.value, "default")}>
            <option value="default">{t("sort_default")}</option>
            <option value="low-high">{t("sort_low")}</option>
            <option value="high-low">{t("sort_high")}</option>
            <option value="name">{t("sort_name")}</option>
          </select>
        </div>

        <div className="chips">
          {["all", ...CATEGORIES].map((c) => (
            <button type="button" key={c} className={"chip" + (category === c ? " active" : "")} onClick={() => set("cat", c, "all")}>
              {t("cat_" + c)}
            </button>
          ))}
          <span className="result-count">{t("prod_found", { n: visible.length })}</span>
          {filtered && <button type="button" className="link-btn" onClick={() => setParams({}, { replace: true })}>{t("clear_filters")}</button>}
        </div>

        {productError && <p className="notice-error">{productError}</p>}
        {!productError && !loaded && <div className="boot-loader"><div className="spinner" /></div>}
        {!productError && loaded && visible.length === 0 && <EmptyState icon="search" title={t("no_products")} />}
        <div className="product-grid">
          {visible.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </div>
    </>
  );
}
