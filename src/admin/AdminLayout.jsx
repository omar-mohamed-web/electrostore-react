import { useCallback, useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate, useOutletContext } from "react-router-dom";
import { api } from "../shared/api.js";
import { useAuth } from "../shared/auth.jsx";
import { useToast } from "../shared/toast.jsx";
import { StatCards, StatusChart, RecentOrders } from "./Overview.jsx";
import Catalog from "./Catalog.jsx";
import ProductModal from "./ProductModal.jsx";
import OrdersTable from "./OrdersTable.jsx";
import "./admin.css";

// Staff dashboard shell. It only renders for signed-in staff (see <RequireAuth role="staff"> in App.jsx).
export default function AdminLayout() {
  const { user, setUser, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [stats, setStats] = useState(null);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [modal, setModal] = useState(null); // null | {product: obj|null}

  const refresh = useCallback(async () => {
    const [s, p, o] = await Promise.all([api("stats.php"), api("products.php?all=1"), api("orders.php?all=1")]);
    if (s.error === "Please log in first." || s.error === "Staff access only.") return setUser(null); // session expired
    if (s.ok) setStats(s);
    if (p.ok) setProducts(p.products);
    if (o.ok) setOrders(o.orders);
  }, [setUser]);

  useEffect(() => { refresh(); }, [pathname, refresh]);

  async function doLogout() {
    await logout();
    navigate("/login");
  }

  const pending = stats ? stats.by_status.Pending : 0;
  const nav = ({ isActive }) => "nav-btn" + (isActive ? " active" : "");

  return (
    <div className="admin-root" dir="ltr" lang="en">
      <div className="app">
        <aside className="sidebar">
          <div className="brand">ElectroStore <span>Staff</span></div>
          <nav className="side-nav">
            <NavLink to="/admin" end className={nav}>Overview</NavLink>
            <NavLink to="/admin/catalog" className={nav}>Catalog</NavLink>
            <NavLink to="/admin/orders" className={nav}>Orders {pending > 0 && <span className="pill">{pending}</span>}</NavLink>
          </nav>
          <div className="side-foot">
            <p className="muted">{user.full_name} ({user.email})</p>
            <Link to="/" className="link">View store</Link>
            <button type="button" className="btn ghost" onClick={doLogout}>Log out</button>
          </div>
        </aside>

        <main className="content">
          <Outlet context={{ stats, products, orders, refresh, toast, setModal }} />
        </main>
      </div>

      {modal && (
        <ProductModal product={modal.product} onClose={() => setModal(null)} onSaved={(msg) => { setModal(null); toast(msg); refresh(); }} />
      )}
    </div>
  );
}

export function AdminOverview() {
  const { stats, orders } = useOutletContext();
  if (!stats) return null;
  return (
    <section className="view">
      <h1>Overview</h1>
      <StatCards stats={stats} />
      <div className="panel"><h2>Orders by status</h2><StatusChart byStatus={stats.by_status} /></div>
      <div className="panel"><h2>Latest orders</h2><RecentOrders orders={orders} /></div>
    </section>
  );
}

export function AdminCatalog() {
  const { products, refresh, toast, setModal } = useOutletContext();
  return <Catalog products={products} onAdd={() => setModal({ product: null })} onEdit={(p) => setModal({ product: p })} refresh={refresh} toast={toast} />;
}

export function AdminOrders() {
  const { orders, refresh, toast } = useOutletContext();
  return <OrdersTable orders={orders} refresh={refresh} toast={toast} />;
}
