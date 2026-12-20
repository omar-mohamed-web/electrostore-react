import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import StoreProvider from "./StoreProvider.jsx";
import Header from "./Header.jsx";
import Footer from "./Footer.jsx";
import AgeGate from "./AgeGate.jsx";
import { useToast } from "../shared/toast.jsx";
import "./style.css";

export default function StoreLayout() {
  const toast = useToast();
  const { pathname } = useLocation();
  const [ageOk, setAgeOk] = useState(() => {
    try { return sessionStorage.getItem("electroAgeOk") === "1"; } catch (e) { return false; }
  });

  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);

  if (!ageOk) return <div className="store"><AgeGate onPass={() => { setAgeOk(true); toast("Welcome to ElectroStore!"); }} /></div>;

  return (
    <StoreProvider>
      <div className="store">
        <Header />
        <main><Outlet /></main>
        <Footer />
      </div>
    </StoreProvider>
  );
}
