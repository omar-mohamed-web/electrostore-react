import { HashRouter, Route, Routes } from "react-router-dom";
import { LangProvider } from "./store/i18n.jsx";
import { AuthProvider, RequireAuth } from "./shared/auth.jsx";
import { ToastProvider } from "./shared/toast.jsx";
import StoreLayout from "./store/StoreLayout.jsx";
import Home from "./store/pages/Home.jsx";
import Products from "./store/pages/Products.jsx";
import ProductDetail from "./store/pages/ProductDetail.jsx";
import Cart from "./store/pages/Cart.jsx";
import Checkout from "./store/pages/Checkout.jsx";
import Orders from "./store/pages/Orders.jsx";
import Account from "./store/pages/Account.jsx";
import About from "./store/pages/About.jsx";
import Contact from "./store/pages/Contact.jsx";
import NotFound from "./store/pages/NotFound.jsx";
import Login from "./store/pages/Login.jsx";
import AdminLayout, { AdminCatalog, AdminOrders, AdminOverview } from "./admin/AdminLayout.jsx";

// Hash routing (/#/products) works on a plain XAMPP folder with no server rewrite rules.
export default function App() {
  return (
    <LangProvider>
      <ToastProvider>
        <AuthProvider>
          <HashRouter>
            <Routes>
              <Route path="/login" element={<Login />} />

              <Route path="/admin" element={<RequireAuth role="staff"><AdminLayout /></RequireAuth>}>
                <Route index element={<AdminOverview />} />
                <Route path="catalog" element={<AdminCatalog />} />
                <Route path="orders" element={<AdminOrders />} />
              </Route>

              <Route element={<StoreLayout />}>
                <Route index element={<Home />} />
                <Route path="products" element={<Products />} />
                <Route path="products/:id" element={<ProductDetail />} />
                <Route path="cart" element={<Cart />} />
                <Route path="checkout" element={<RequireAuth><Checkout /></RequireAuth>} />
                <Route path="orders" element={<RequireAuth><Orders /></RequireAuth>} />
                <Route path="account" element={<RequireAuth><Account /></RequireAuth>} />
                <Route path="about" element={<About />} />
                <Route path="contact" element={<Contact />} />
                <Route path="*" element={<NotFound />} />
              </Route>
            </Routes>
          </HashRouter>
        </AuthProvider>
      </ToastProvider>
    </LangProvider>
  );
}
