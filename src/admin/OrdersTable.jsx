import { useState } from "react";
import { api } from "../shared/api.js";
import { FLOW, money } from "./helpers.js";

export default function OrdersTable({ orders, refresh, toast }) {
  const [filter, setFilter] = useState("all");
  const [busyId, setBusyId] = useState(null);
  const list = orders.filter((o) => filter === "all" || o.status === filter);

  async function advance(o, next) {
    setBusyId(o.id);
    const data = await api("orders.php", { action: "status", id: o.id, status: next });
    setBusyId(null);
    toast(data.ok ? `Order #${o.id} is now ${next}` : data.error, !data.ok);
    refresh();
  }

  return (
    <section className="view">
      <h1>Orders</h1>
      <div className="toolbar">
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="all">All statuses</option>
          {FLOW.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>
      <div className="panel flush">
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Order</th><th>Customer</th><th>Placed</th><th>Total</th><th>Payment</th><th>Status</th><th>Next step</th></tr></thead>
            <tbody>
              {list.map((o) => {
                const next = FLOW[FLOW.indexOf(o.status) + 1];
                return (
                  <OrderRows key={o.id} o={o} next={next} busy={busyId === o.id} onAdvance={() => advance(o, next)} />
                );
              })}
              {list.length === 0 && <tr><td colSpan="7" className="empty">No orders found.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

function OrderRows({ o, next, busy, onAdvance }) {
  const pay = o.payment_method === "Card" ? `Card ${o.card_brand || ""} ****${o.card_last4 || ""}` : "Cash on Delivery";
  return (
    <>
      <tr>
        <td><strong>#{o.id}</strong></td>
        <td>{o.customer}<br /><span className="muted">{o.customer_email}</span></td>
        <td>{o.created_at.slice(0, 16)}</td>
        <td>{money(o.total)}</td>
        <td>{pay}<br /><span className="muted">{o.payment_status}</span></td>
        <td><span className={"badge s-" + o.status}>{o.status}</span></td>
        <td>
          {next
            ? <button type="button" className="btn small primary" disabled={busy} onClick={onAdvance}>Mark {next} &#8594;</button>
            : <span className="muted">Completed</span>}
        </td>
      </tr>
      <tr className="detail">
        <td colSpan="7">
          <strong>Deliver to:</strong> {o.ship_name}, {o.ship_phone}, {o.ship_address}
          <ul>{o.items.map((i) => <li key={i.product_id}>{i.name} &#215; {i.quantity} &mdash; {money(i.price * i.quantity)}</li>)}</ul>
        </td>
      </tr>
    </>
  );
}
