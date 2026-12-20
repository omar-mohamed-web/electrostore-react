import { createContext, useContext, useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { api } from "./api.js";

// One login for everybody: the server session knows if the user is a "customer" or "staff".
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    api("auth.php?action=me").then((d) => {
      if (d.ok && d.user) setUser(d.user);
      setReady(true);
    });
  }, []);

  const logout = async () => {
    await api("auth.php", { action: "logout" });
    setUser(null);
  };

  return <AuthContext.Provider value={{ user, setUser, ready, logout }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);

// Where a user lands after signing in: staff -> dashboard, customers -> where they came from (or home).
export const homeFor = (user, from) => (user.role === "staff" ? "/admin" : from || "/");

// Wrap a page that needs a login (and optionally a role).
export function RequireAuth({ role, children }) {
  const { user, ready } = useAuth();
  const location = useLocation();
  if (!ready) return <div className="boot-loader"><div className="spinner" /></div>;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (role && user.role !== role) return <Navigate to="/" replace />;
  return children;
}
