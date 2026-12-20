import { useLang } from "./i18n.jsx";

const FLOW = ["Pending", "Processing", "Shipped", "Delivered"];

export default function OrderCard({ order }) {
  const { lang, t } = useLang();
  const step = FLOW.indexOf(order.status);
  const payment =
    (order.payment_method === "Card" ? t("card") + (order.card_last4 ? " ****" + order.card_last4 : "") : t("cod")) +
    " - " + (order.payment_status === "Paid" ? t("paid") : t("unpaid"));
  const date = new Date(order.created_at.replace(" ", "T")).toLocaleString(lang === "ar" ? "ar-EG" : "en-GB");

  return (
    <article className="order-card">
      <div className="order-head">
        <div>
          <strong>{t("order")} #{order.id}</strong>
          <p className="order-meta">{date} &middot; {payment}</p>
        </div>
        <span className={"badge status-" + order.status}>{t("status_" + order.status)}</span>
      </div>
      <ol className="track">
        {FLOW.map((s, i) => (
          <li key={s} className={(i <= step ? "done" : "") + (i === step ? " current" : "")}><span></span>{t("status_" + s)}</li>
        ))}
      </ol>
      <ul className="order-items">
        {order.items.map((i) => (
          <li key={i.product_id}><span>{i.name} &#215; {i.quantity}</span><span>${i.price * i.quantity}</span></li>
        ))}
      </ul>
      <p className="order-total">{t("total")} ${order.total}</p>
    </article>
  );
}
