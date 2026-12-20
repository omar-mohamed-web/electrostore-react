import { Link, useNavigate } from "react-router-dom";
import { useLang } from "../i18n.jsx";
import { useAuth } from "../../shared/auth.jsx";
import { useToast } from "../../shared/toast.jsx";
import { useStore } from "../StoreProvider.jsx";
import { PageHead } from "../ui.jsx";
import Icon from "../Icons.jsx";

export default function Account() {
  const { t } = useLang();
  const { user, logout } = useAuth();
  const { orders } = useStore();
  const toast = useToast();
  const navigate = useNavigate();
  const rows = [["acc_name", user.full_name], ["acc_email", user.email], ["acc_phone", user.phone || "-"], ["acc_role", t("role_" + user.role)]];

  return (
    <>
      <PageHead sub={t("acc_sub")} title={t("acc_title")} />
      <div className="container section-tight narrow">
        <div className="panel profile">
          <div className="profile-top">
            <span className="avatar big">{user.full_name.charAt(0).toUpperCase()}</span>
            <div><h3>{user.full_name}</h3><p>{user.email}</p></div>
          </div>
          <dl className="profile-list">
            {rows.map(([k, v]) => <div key={k}><dt>{t(k)}</dt><dd>{v}</dd></div>)}
            <div><dt>{t("acc_orders")}</dt><dd>{orders.length}</dd></div>
          </dl>
          <div className="profile-actions">
            <Link to="/orders" className="btn btn-primary"><Icon name="package" size={18} />{t("acc_go_orders")}</Link>
            {user.role === "staff" && <Link to="/admin" className="btn btn-accent"><Icon name="grid" size={18} />{t("nav_dashboard")}</Link>}
            <button type="button" className="btn btn-light" onClick={async () => { await logout(); toast(t("logged_out")); navigate("/"); }}><Icon name="logout" size={18} />{t("btn_logout")}</button>
          </div>
        </div>
      </div>
    </>
  );
}
