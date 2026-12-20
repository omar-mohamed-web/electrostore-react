import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api } from "../shared/api.js";
import { useAuth } from "../shared/auth.jsx";
import { useToast } from "../shared/toast.jsx";
import { useLang } from "./i18n.jsx";

// Products, cart and the signed-in customer's orders, shared by every storefront page.
const StoreContext = createContext(null);
export const useStore = () => useContext(StoreContext);

function loadCart() {
  try {
    const parsed = JSON.parse(localStorage.getItem("electroCart") || "[]");
    if (!Array.isArray(parsed)) return [];
    return parsed.map((i) => ({ id: Number(i.id), quantity: Number(i.quantity) })).filter((i) => i.id > 0 && i.quantity > 0);
  } catch (e) {
    return [];
  }
}

export default function StoreProvider({ children }) {
  const { t } = useLang();
  const toast = useToast();
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [productError, setProductError] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [cart, setCart] = useState(loadCart); // [{id, quantity}] kept in localStorage
  const [orders, setOrders] = useState([]);

  const loadProducts = useCallback(async () => {
    const data = await api("products.php");
    if (data.ok) { setProducts(data.products); setProductError(""); }
    else setProductError(data.error);
    setLoaded(true);
  }, []);

  const loadOrders = useCallback(async () => {
    const data = await api("orders.php");
    if (data.ok) setOrders(data.orders);
  }, []);

  useEffect(() => { loadProducts(); }, [loadProducts]);
  useEffect(() => { if (user) loadOrders(); else setOrders([]); }, [user, loadOrders]);

  // Cart lines = cart entries joined with live product data. Archived / out-of-stock items drop out.
  const lines = useMemo(
    () => cart.map((i) => ({ product: products.find((p) => p.id === i.id), quantity: i.quantity })).filter((l) => l.product && l.product.stock > 0),
    [cart, products]
  );
  const total = lines.reduce((s, l) => s + l.product.price * l.quantity, 0);
  const count = lines.reduce((s, l) => s + l.quantity, 0);

  useEffect(() => {
    if (products.length === 0) return;
    setCart((c) => {
      const fixed = c
        .map((i) => { const p = products.find((x) => x.id === i.id); return p && p.stock > 0 ? { ...i, quantity: Math.min(i.quantity, p.stock) } : null; })
        .filter(Boolean);
      return JSON.stringify(fixed) === JSON.stringify(c) ? c : fixed;
    });
  }, [products]);
  useEffect(() => {
    try { localStorage.setItem("electroCart", JSON.stringify(cart)); } catch (e) { /* storage unavailable */ }
  }, [cart]);

  // Returns true when applied (false when it would exceed the stock).
  function changeQuantity(id, amount) {
    const product = products.find((p) => p.id === id);
    if (!product) return false;
    const item = cart.find((i) => i.id === id);
    const current = item ? item.quantity : 0;
    if (current + amount > product.stock) { toast(t("max_stock"), true); return false; }
    if (!item) setCart([...cart, { id, quantity: amount }]);
    else if (current + amount <= 0) setCart(cart.filter((i) => i.id !== id));
    else setCart(cart.map((i) => (i.id === id ? { ...i, quantity: i.quantity + amount } : i)));
    return true;
  }
  const add = (id, qty = 1) => { if (changeQuantity(id, qty)) toast(t("added")); };
  const remove = (id) => setCart(cart.filter((i) => i.id !== id));
  const clear = () => setCart([]);

  // Called by checkout after the server answered.
  function orderPlaced(stockOnly) {
    loadProducts();
    if (stockOnly) return;
    setCart([]);
    loadOrders();
  }

  const value = { products, productError, loaded, lines, total, count, orders, changeQuantity, add, remove, clear, orderPlaced };
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}
