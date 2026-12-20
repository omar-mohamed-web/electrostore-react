import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useLang } from "../i18n.jsx";
import { useStore } from "../StoreProvider.jsx";
import ProductCard, { fallbackImg, stockInfo } from "../ProductCard.jsx";
import { EmptyState } from "../ui.jsx";
import Icon from "../Icons.jsx";

export default function ProductDetail() {
  const { id } = useParams();
  const { t } = useLang();
  const navigate = useNavigate();
  const { products, loaded, add, changeQuantity } = useStore();
  const [qty, setQty] = useState(1);

  const product = products.find((p) => p.id === Number(id));
  if (!loaded) return <div className="boot-loader"><div className="spinner" /></div>;
  if (!product) return <div className="container section"><EmptyState icon="package" title={t("prod_missing")} to="/products" btn={t("back_products")} /></div>;

  const s = stockInfo(product, t);
  const related = products.filter((p) => p.category === product.category && p.id !== product.id && p.stock > 0).slice(0, 4);
  const buyNow = () => { if (changeQuantity(product.id, qty)) navigate("/checkout"); };

  return (
    <div className="container section-tight">
      <Link to="/products" className="back-link"><Icon name="arrow" size={16} className="flip-back" />{t("back_products")}</Link>

      <div className="detail">
        <div className="detail-img"><img src={product.image} alt={product.name} onError={fallbackImg} /></div>
        <div className="detail-info">
          <span className="pc-cat static">{t("cat_" + product.category)}</span>
          <h1>{product.name}</h1>
          <p className="detail-price">${product.price}</p>
          <p className={"stock " + s.cls}>{s.text}</p>

          <ul className="detail-features">
            {["d_f1", "d_f2", "d_f3"].map((k) => <li key={k}><Icon name="check" size={16} />{t(k)}</li>)}
          </ul>

          {!s.out && (
            <div className="detail-buy">
              <div className="qty">
                <button type="button" onClick={() => setQty(Math.max(1, qty - 1))} aria-label="-">&minus;</button>
                <span>{qty}</span>
                <button type="button" onClick={() => setQty(Math.min(product.stock, qty + 1))} aria-label="+">+</button>
              </div>
              <button type="button" className="btn btn-primary btn-lg" onClick={() => add(product.id, qty)}><Icon name="cart" size={18} />{t("btn_add")}</button>
              <button type="button" className="btn btn-accent btn-lg" onClick={buyNow}>{t("buy_now")}</button>
            </div>
          )}
        </div>
      </div>

      {related.length > 0 && (
        <section className="related">
          <h2>{t("related")}</h2>
          <div className="product-grid">{related.map((p) => <ProductCard key={p.id} product={p} />)}</div>
        </section>
      )}
    </div>
  );
}
