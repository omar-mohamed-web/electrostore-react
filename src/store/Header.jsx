import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useLang } from "./i18n.jsx";
import { useAuth } from "../shared/auth.jsx";
import { useStore } from "./StoreProvider.jsx";
import { useToast } from "../shared/toast.jsx";
import Icon from "./Icons.jsx";

export default function Header() {
  const { lang, t, toggle } = useLang();
  const { user, logout } = useAuth();
  const { count } = useStore();
  const toast = useToast();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [menu, setMenu] = useState(false);
  const [drop, setDrop] = useState(false);
  const dropRef = useRef();

  useEffect(() => { setMenu(false); setDrop(false); }, [pathname]);
  useEffect(() => {
    const close = (e) => { if (dropRef.current && !dropRef.current.contains(e.target)) setDrop(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  async function doLogout() {
    await logout();
    toast(t("logged_out"));
    navigate("/");
  }

  const link = ({ isActive }) => (isActive ? "active" : "");
  const first = user ? user.full_name.split(" ")[0] : "";

  return (
    <header className="site-header">
      <div className="container header-row">
        <Link to="/" className="logo"><span className="logo-mark"><Icon name="bolt" size={18} /></span>ElectroStore</Link>

        <nav className={"main-nav" + (menu ? " open" : "")}>
          <NavLink to="/" end className={link}>{t("nav_home")}</NavLink>
          <NavLink to="/products" className={link}>{t("nav_products")}</NavLink>
          <NavLink to="/about" className={link}>{t("nav_about")}</NavLink>
          <NavLink to="/contact" className={link}>{t("nav_contact")}</NavLink>
        </nav>

        <div className="header-actions">
          <button type="button" className="chip-btn" onClick={toggle}>{lang === "ar" ? "EN" : "عربي"}</button>
          <Link to="/cart" className="icon-btn" aria-label={t("nav_cart")}>
            <Icon name="cart" />
            {count > 0 && <span className="badge-count">{count}</span>}
          </Link>

          {user ? (
            <div className="user-menu" ref={dropRef}>
              <button type="button" className="user-btn" onClick={() => setDrop(!drop)}>
                <span className="avatar">{first.charAt(0).toUpperCase()}</span>
                <span className="user-first">{first}</span>
                <Icon name="down" size={14} />
              </button>
              {drop && (
                <div className="dropdown">
                  <p className="dropdown-name">{user.full_name}<small>{user.email}</small></p>
                  {user.role === "staff" && <Link to="/admin"><Icon name="grid" size={16} />{t("nav_dashboard")}</Link>}
                  <Link to="/account"><Icon name="user" size={16} />{t("nav_account")}</Link>
                  <Link to="/orders"><Icon name="package" size={16} />{t("nav_orders")}</Link>
                  <button type="button" onClick={doLogout}><Icon name="logout" size={16} />{t("btn_logout")}</button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" className="btn btn-primary btn-sm">{t("btn_login")}</Link>
          )}

          <button type="button" className="icon-btn menu-toggle" onClick={() => setMenu(!menu)} aria-label={t("menu")}>
            <Icon name={menu ? "x" : "menu"} />
          </button>
        </div>
      </div>
    </header>
  );
}
