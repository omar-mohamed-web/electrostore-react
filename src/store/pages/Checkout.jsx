import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { Field } from "../ui.jsx";
import { PageHead } from "../ui.jsx";
import { useForm } from "../useForm.js";
import { validate } from "../../shared/validation.js";
import { api } from "../../shared/api.js";
import { useAuth } from "../../shared/auth.jsx";
import { useLang } from "../i18n.jsx";
import { useStore } from "../StoreProvider.jsx";
import Icon from "../Icons.jsx";

const SHIPPING = ["ship_name", "ship_phone", "ship_address"];
const CARD = ["card_name", "card_number", "card_expiry", "card_cvv"];

export default function Checkout() {
  const { t } = useLang();
  const { user } = useAuth();
  const { lines, total, orderPlaced } = useStore();
  const [stage, setStage] = useState("form"); // form | processing | done
  const [method, setMethod] = useState("COD");
  const [formError, setFormError] = useState("");
  const [orderId, setOrderId] = useState(null);
  const [busy, setBusy] = useState(false);
  const form = useForm({
    ship_name: user.full_name, ship_phone: user.phone || "", ship_address: "",
    card_name: "", card_number: "", card_expiry: "", card_cvv: "",
  });

  const err = (n) => form.errors[n] && (form.errors[n].startsWith("e_") ? t(form.errors[n]) : form.errors[n]);

  // Format card number (groups of 4) and expiry (adds the slash) while typing.
  const cardNumber = { ...form.bind("card_number"), onChange: (e) => form.set("card_number", e.target.value.replace(/\D/g, "").slice(0, 19).replace(/(.{4})/g, "$1 ").trim()) };
  const expiry = {
    ...form.bind("card_expiry"),
    onChange: (e) => {
      let v = e.target.value.replace(/\D/g, "").slice(0, 4);
      if (v.length > 2) v = v.slice(0, 2) + "/" + v.slice(2);
      form.set("card_expiry", v);
    },
  };

  async function submit(e) {
    e.preventDefault();
    setFormError("");
    const keys = validate(form.values, method === "Card" ? [...SHIPPING, ...CARD] : SHIPPING);
    if (Object.keys(keys).length) { form.setErrors(keys); return setFormError(t("e_fix")); }
    form.setErrors({});
    const v = form.values;
    const body = {
      action: "place", payment_method: method,
      ship_name: v.ship_name, ship_phone: v.ship_phone, ship_address: v.ship_address,
      items: lines.map((l) => ({ id: l.product.id, quantity: l.quantity })),
    };
    if (method === "Card") Object.assign(body, { card_name: v.card_name, card_number: v.card_number, card_expiry: v.card_expiry, card_cvv: v.card_cvv });

    setBusy(true);
    if (method === "Card") setStage("processing");
    const started = Date.now();
    const data = await api("orders.php", body);
    if (method === "Card") await new Promise((r) => setTimeout(r, Math.max(0, 1400 - (Date.now() - started))));
    setBusy(false);

    if (!data.ok) {
      setStage("form");
      form.setErrors(data.fields || {});
      setFormError(data.code === "network" ? t("e_network") : data.error);
      if (/stock|available/i.test(data.error || "")) orderPlaced(true); // refresh stock only
      return;
    }
    form.reset(); // card details are wiped from memory
    setOrderId(data.order_id);
    setStage("done");
    orderPlaced(false);
  }

  if (stage === "done") {
    return (
      <div className="container section">
        <div className="done-card">
          <div className="check"><Icon name="check" size={36} /></div>
          <h2>{t("co_done")}</h2>
          <p>{t("co_number")} <strong>#{orderId}</strong></p>
          <div className="done-actions">
            <Link to="/orders" className="btn btn-primary">{t("btn_view_orders")}</Link>
            <Link to="/products" className="btn btn-light">{t("continue_shop")}</Link>
          </div>
        </div>
      </div>
    );
  }
  if (lines.length === 0) return <Navigate to="/cart" replace />;

  return (
    <>
      <PageHead title={t("co_title")} />
      <div className="container section-tight">
        <Link to="/cart" className="back-link"><Icon name="arrow" size={16} className="flip-back" />{t("co_back")}</Link>

        {stage === "processing" ? (
          <div className="done-card"><div className="spinner" /><p>{t("co_processing")}</p></div>
        ) : (
          <form noValidate onSubmit={submit} className="checkout-layout">
            <div className="checkout-main">
              <div className="panel">
                <h3>{t("co_shipping")}</h3>
                <Field label={t("f_receiver")} type="text" error={err("ship_name")} {...form.bind("ship_name")} />
                <Field label={t("f_phone")} type="tel" placeholder="01012345678" error={err("ship_phone")} {...form.bind("ship_phone")} />
                <Field label={t("f_address")} textarea rows={3} error={err("ship_address")} {...form.bind("ship_address")} />
              </div>

              <div className="panel">
                <h3>{t("co_payment")}</h3>
                <div className="pay-options">
                  <label className={"pay-option" + (method === "COD" ? " active" : "")}>
                    <input type="radio" name="payment_method" checked={method === "COD"} onChange={() => setMethod("COD")} />
                    <Icon name="truck" size={20} /><span>{t("pay_cod")}</span>
                  </label>
                  <label className={"pay-option" + (method === "Card" ? " active" : "")}>
                    <input type="radio" name="payment_method" checked={method === "Card"} onChange={() => setMethod("Card")} />
                    <Icon name="card" size={20} /><span>{t("pay_card")}</span>
                  </label>
                </div>

                {method === "Card" && (
                  <div className="card-fields">
                    <p className="hint-box">{t("card_demo")}</p>
                    <Field label={t("f_cardname")} type="text" autoComplete="cc-name" error={err("card_name")} {...form.bind("card_name")} />
                    <Field label={t("f_cardnum")} type="text" inputMode="numeric" placeholder="4242 4242 4242 4242" autoComplete="cc-number" error={err("card_number")} {...cardNumber} />
                    <div className="row">
                      <Field label={t("f_expiry")} type="text" placeholder="MM/YY" autoComplete="cc-exp" error={err("card_expiry")} {...expiry} />
                      <Field label="CVV" type="password" inputMode="numeric" autoComplete="cc-csc" error={err("card_cvv")} {...form.bind("card_cvv")} />
                    </div>
                  </div>
                )}
              </div>
            </div>

            <aside className="summary-card">
              <h3>{t("summary")}</h3>
              <ul className="sum-items">
                {lines.map(({ product, quantity }) => (
                  <li key={product.id}><span>{product.name} &#215; {quantity}</span><span>${product.price * quantity}</span></li>
                ))}
              </ul>
              <div className="sum-row"><span>{t("shipping")}</span><span className="free">{t("free")}</span></div>
              <div className="sum-row total"><span>{t("total")}</span><span>${total}</span></div>
              {formError && <p className="form-error">{formError}</p>}
              <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={busy}>{t("btn_place")}</button>
            </aside>
          </form>
        )}
      </div>
    </>
  );
}
