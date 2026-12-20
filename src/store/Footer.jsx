import { Link } from "react-router-dom";
import { useLang } from "./i18n.jsx";
import Icon from "./Icons.jsx";

export default function Footer() {
  const { t } = useLang();
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div>
          <Link to="/" className="logo light"><span className="logo-mark"><Icon name="bolt" size={18} /></span>ElectroStore</Link>
          <p className="footer-text">{t("footer_text")}</p>
        </div>
        <div>
          <h4>{t("footer_shop")}</h4>
          <Link to="/products">{t("nav_products")}</Link>
          <Link to="/cart">{t("nav_cart")}</Link>
          <Link to="/orders">{t("nav_orders")}</Link>
        </div>
        <div>
          <h4>{t("footer_help")}</h4>
          <Link to="/about">{t("nav_about")}</Link>
          <Link to="/contact">{t("nav_contact")}</Link>
          <Link to="/login">{t("staff_link")}</Link>
        </div>
        <div>
          <h4>{t("nav_contact")}</h4>
          <p>support@electrostore.com</p>
          <p>01000000000</p>
          <p>{t("egypt")}</p>
        </div>
      </div>
      <div className="container copyright">&#169; 2026 ElectroStore. {t("rights")}</div>
    </footer>
  );
}
