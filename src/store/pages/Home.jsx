import { Link } from "react-router-dom";
import { useLang } from "../i18n.jsx";
import { useStore } from "../StoreProvider.jsx";
import ProductCard, { fallbackImg } from "../ProductCard.jsx";
import Icon, { CATEGORY_ICON } from "../Icons.jsx";

const CATEGORIES = ["Phones", "Laptops", "Accessories", "Wearables"];

export default function Home() {
  const { t } = useLang();
  const { products } = useStore();
  const inStock = products.filter((p) => p.stock > 0);
  const featured = inStock.slice(0, 4);
  const showcase = inStock.slice(0, 3);
  const counts = Object.fromEntries(CATEGORIES.map((c) => [c, products.filter((p) => p.category === c).length]));

  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <span className="hero-badge"><Icon name="bolt" size={14} />{t("hero_badge")}</span>
            <h1>{t("hero_title")} <span className="accent">{t("hero_title_accent")}</span></h1>
            <p>{t("hero_text")}</p>
            <div className="hero-cta">
              <Link to="/products" className="btn btn-accent btn-lg">{t("hero_btn")}<Icon name="arrow" size={18} className="flip-rtl" /></Link>
              <Link to="/about" className="btn btn-ghost-light btn-lg">{t("hero_btn2")}</Link>
            </div>
            <div className="hero-stats">
              {["a", "b", "c"].map((k) => (
                <div key={k}><strong>{t("hs_" + k + "_v")}</strong><span>{t("hs_" + k + "_l")}</span></div>
              ))}
            </div>
          </div>

          {showcase.length > 0 && (
            <div className="hero-visual" aria-hidden="true">
              {showcase.map((p, i) => (
                <Link to={"/products/" + p.id} key={p.id} className={"hero-card hc-" + i} tabIndex={-1}>
                  <img src={p.image} alt="" onError={fallbackImg} />
                  <div><strong>{p.name}</strong><span>${p.price}</span></div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head center">
            <p className="eyebrow">{t("home_cat_sub")}</p>
            <h2>{t("home_cat_title")}</h2>
          </div>
          <div className="cat-grid">
            {CATEGORIES.map((c) => (
              <Link to={"/products?cat=" + c} className="cat-tile" key={c}>
                <span className="cat-icon"><Icon name={CATEGORY_ICON[c]} size={28} /></span>
                <h3>{t("cat_" + c)}</h3>
                <p>{t("prod_found", { n: counts[c] })}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section tint">
        <div className="container">
          <div className="section-head split">
            <div>
              <p className="eyebrow">{t("home_feat_sub")}</p>
              <h2>{t("home_feat_title")}</h2>
            </div>
            <Link to="/products" className="link-arrow">{t("view_all")}<Icon name="arrow" size={16} className="flip-rtl" /></Link>
          </div>
          <div className="product-grid">
            {featured.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head center">
            <p className="eyebrow">{t("why_sub")}</p>
            <h2>{t("why_title")}</h2>
          </div>
          <div className="feature-grid">
            {[["truck", "w1"], ["card", "w2"], ["shield", "w3"], ["headset", "w4"]].map(([icon, k]) => (
              <div className="feature" key={k}>
                <span className="feature-icon"><Icon name={icon} size={24} /></span>
                <h3>{t(k + "_t")}</h3>
                <p>{t(k + "_d")}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container">
        <div className="cta-banner">
          <div>
            <h2>{t("cta_title")}</h2>
            <p>{t("cta_text")}</p>
          </div>
          <div className="cta-actions">
            <Link to="/login" className="btn btn-accent btn-lg">{t("cta_btn")}</Link>
            <Link to="/products" className="btn btn-ghost-light btn-lg">{t("cta_btn2")}</Link>
          </div>
        </div>
      </section>
    </>
  );
}
