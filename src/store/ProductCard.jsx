import { Link } from "react-router-dom";
import { useLang } from "./i18n.jsx";
import { useStore } from "./StoreProvider.jsx";
import Icon from "./Icons.jsx";

export const fallbackImg = (e) => { e.currentTarget.onerror = null; e.currentTarget.src = "https://placehold.co/600x450/e0e7ff/1e3a8a?text=ElectroStore"; };

export function stockInfo(product, t) {
  const out = product.stock === 0;
  const low = product.stock > 0 && product.stock <= 5;
  return { out, low, text: out ? t("out_of_stock") : low ? t("only_left", { n: product.stock }) : t("in_stock"), cls: out ? "out" : low ? "low" : "ok" };
}

export default function ProductCard({ product }) {
  const { t } = useLang();
  const { add } = useStore();
  const s = stockInfo(product, t);
  return (
    <article className="product-card">
      <Link to={"/products/" + product.id} className="pc-img">
        <img src={product.image} alt={product.name} loading="lazy" onError={fallbackImg} />
        <span className="pc-cat">{t("cat_" + product.category)}</span>
      </Link>
      <div className="pc-body">
        <h3><Link to={"/products/" + product.id}>{product.name}</Link></h3>
        <p className={"stock " + s.cls}>{s.text}</p>
        <div className="pc-foot">
          <span className="price">${product.price}</span>
          <button type="button" className="add-btn" disabled={s.out} onClick={() => add(product.id)} aria-label={t("btn_add")} title={t("btn_add")}>
            <Icon name="cart" size={18} />
          </button>
        </div>
      </div>
    </article>
  );
}
