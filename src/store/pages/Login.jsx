import { useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { Field } from "../ui.jsx";
import { useForm } from "../useForm.js";
import { validate } from "../../shared/validation.js";
import { api } from "../../shared/api.js";
import { homeFor, useAuth } from "../../shared/auth.jsx";
import { useToast } from "../../shared/toast.jsx";
import { useLang } from "../i18n.jsx";
import Icon from "../Icons.jsx";
import "../style.css";

// The one and only sign-in page. Customers and staff use the same form;
// the server answers with the user's role and we send them to the right place.
export default function Login() {
  const { t, lang, toggle } = useLang();
  const { user, setUser } = useAuth();
  const toast = useToast();
  const location = useLocation();
  const from = location.state && location.state.from;
  const [tab, setTab] = useState("login");
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);
  const login = useForm({ email: "", login_password: "" });
  const register = useForm({ full_name: "", email: "", phone: "", password: "" });

  if (user) return <Navigate to={homeFor(user, from)} replace />;

  const submit = (form, fields, action, welcomeKey, toBody) => async (e) => {
    e.preventDefault();
    setFormError("");
    const keys = validate(form.values, fields);
    if (Object.keys(keys).length) return form.setErrors(keys);
    form.setErrors({});
    setBusy(true);
    const data = await api("auth.php", { action, ...toBody(form.values) });
    setBusy(false);
    if (!data.ok) {
      form.setErrors(data.fields || {});
      return setFormError(data.code === "network" ? t("e_network") : data.error);
    }
    toast(t(welcomeKey));
    setUser(data.user); // the <Navigate> above then moves them to /admin or back to the store
  };

  const err = (form, n) => form.errors[n] && (form.errors[n].startsWith("e_") ? t(form.errors[n]) : form.errors[n]);
  const switchTab = (name) => { setTab(name); setFormError(""); };
  const isLogin = tab === "login";

  return (
    <div className="store auth-page">
      <aside className="auth-side">
        <Link to="/" className="logo light"><span className="logo-mark"><Icon name="bolt" size={18} /></span>ElectroStore</Link>
        <div>
          <h2>{t("side_title")}</h2>
          <p>{t("side_text")}</p>
          <ul>{["side_1", "side_2", "side_3"].map((k) => <li key={k}><Icon name="check" size={18} />{t(k)}</li>)}</ul>
        </div>
        <span className="auth-glow" />
      </aside>

      <main className="auth-main">
        <div className="auth-top">
          <Link to="/" className="back-link"><Icon name="arrow" size={16} className="flip-back" />{t("back_store")}</Link>
          <button type="button" className="chip-btn dark" onClick={toggle}>{lang === "ar" ? "EN" : "عربي"}</button>
        </div>

        <div className="auth-card">
          <h1>{isLogin ? t("login_title") : t("reg_title")}</h1>
          <p className="auth-sub">{isLogin ? t("login_sub") : t("reg_sub")}</p>

          <div className="tabs">
            <button type="button" className={"tab" + (isLogin ? " active" : "")} onClick={() => switchTab("login")}>{t("tab_login")}</button>
            <button type="button" className={"tab" + (!isLogin ? " active" : "")} onClick={() => switchTab("register")}>{t("tab_register")}</button>
          </div>

          {isLogin ? (
            <form noValidate onSubmit={submit(login, ["email", "login_password"], "login", "welcome_back", (v) => ({ email: v.email, password: v.login_password }))}>
              {from === "/checkout" && <p className="hint-box">{t("e_login_first")}</p>}
              <Field label={t("f_email")} type="email" autoComplete="username" error={err(login, "email")} {...login.bind("email")} />
              <Field label={t("f_password")} type="password" autoComplete="current-password" error={err(login, "login_password")} {...login.bind("login_password")} />
              {formError && <p className="form-error">{formError}</p>}
              <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={busy}>{t("btn_login")}</button>
            </form>
          ) : (
            <form noValidate onSubmit={submit(register, ["full_name", "email", "phone", "password"], "register", "account_created", (v) => v)}>
              <Field label={t("f_fullname")} type="text" autoComplete="name" error={err(register, "full_name")} {...register.bind("full_name")} />
              <Field label={t("f_email")} type="email" autoComplete="email" error={err(register, "email")} {...register.bind("email")} />
              <Field label={t("f_phone")} type="tel" placeholder="01012345678" autoComplete="tel" error={err(register, "phone")} {...register.bind("phone")} />
              <Field label={t("f_password")} type="password" autoComplete="new-password" hint={t("pw_hint")} error={err(register, "password")} {...register.bind("password")} />
              {formError && <p className="form-error">{formError}</p>}
              <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={busy}>{t("btn_register")}</button>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}
