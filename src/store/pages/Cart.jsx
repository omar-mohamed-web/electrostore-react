import { Link, useNavigate } from "react-router-dom";
import { useLang } from "../i18n.jsx";
import { useStore } from "../StoreProvider.jsx";
import { fallbackImg } from "../ProductCard.jsx";
import { PageHead, EmptyState } from "../ui.jsx";
import Icon from "../Icons.jsx";

export default function Cart() {
  const { t } = useLang();
  const navigate = useNavigate();
  const { lines, total, count, changeQuantity, remove, clear } = useStore();

  return (
    <>
      <PageHead sub={t("cart_sub")} title={t("cart_title")} text={lines.length ? t("cart_items", { n: count }) : ""} />
      <div className="container section-tight">
        {lines.length === 0 ? (
          <EmptyState icon="cart" title={t("cart_empty")} text={t("cart_empty_text")} to="/products" btn={t("btn_start")} />
        ) : (
          <div className="cart-layout">
            <div className="cart-list">
              {lines.map(({ product, quantity }) => (
                <div className="cart-item" key={product.id}>
                  <Link to={"/products/" + product.id} className="ci-img"><img src={product.image} alt={product.name} onError={fallbackImg} /></Link>
                  <div className="ci-info">
                    <h3><Link to={"/products/" + product.id}>{product.name}</Link></h3>
                    <p>${product.price} {t("each")}</p>
                  </div>
                  <div className="qty small">
                    <button type="button" onClick={() => changeQuantity(product.id, -1)} aria-label="-">&minus;</button>
                    <span>{quantity}</span>
                    <button type="button" onClick={() => changeQuantity(product.id, 1)} aria-label="+">+</button>
                  </div>
                  <strong className="ci-total">${product.price * quantity}</strong>
                  <button type="button" className="icon-btn danger" onClick={() => remove(product.id)} aria-label={t("btn_remove")} title={t("btn_remove")}><Icon name="trash" size={18} /></button>
                </div>
              ))}
              <button type="button" className="link-btn" onClick={clear}>{t("btn_clear")}</button>
            </div>

            <aside className="summary-card">
              <h3>{t("summary")}</h3>
              <div className="sum-row"><span>{t("subtotal")}</span><span>${total}</span></div>
              <div className="sum-row"><span>{t("shipping")}</span><span className="free">{t("free")}</span></div>
              <div className="sum-row total"><span>{t("total")}</span><span>${total}</span></div>
              <button type="button" className="btn btn-primary btn-block btn-lg" onClick={() => navigate("/checkout")}>{t("btn_checkout")}</button>
              <Link to="/products" className="btn btn-light btn-block">{t("continue_shop")}</Link>
            </aside>
          </div>
        )}
      </div>
    </>
  );
}
