import { FLOW, STATUS_COLORS, money } from "./helpers.js";

export function StatCards({ stats }) {
  const cards = [
    ["Total sales", money(stats.revenue), ""],
    ["Orders", stats.orders, ""],
    ["Customers", stats.customers, ""],
    ["Active products", stats.products, ""],
    ["Low stock (5 or less)", stats.low_stock, stats.low_stock > 0 ? "warn" : ""],
  ];
  return (
    <div className="stat-grid">
      {cards.map(([label, value, cls]) => (
        <div className={"stat " + cls} key={label}>
          <div className="label">{label}</div>
          <div className="value">{value}</div>
        </div>
      ))}
    </div>
  );
}

// Orders-by-status bar chart drawn as SVG, with the count printed above every bar.
export function StatusChart({ byStatus }) {
  const W = 640, H = 260, padL = 40, padB = 40, padT = 24, padR = 10;
  const max = Math.max(4, ...FLOW.map((s) => byStatus[s]));
  const niceMax = Math.ceil(max / 4) * 4;
  const plotH = H - padT - padB;
  const slot = (W - padL - padR) / FLOW.length;
  const barW = Math.min(90, slot * 0.55);

  return (
    <div className="chart">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Orders by status">
        {[0, 1, 2, 3, 4].map((i) => {
          const v = (niceMax / 4) * i;
          const y = padT + plotH - (v / niceMax) * plotH;
          return (
            <g key={i}>
              <line x1={padL} x2={W - padR} y1={y} y2={y} stroke="#e2e8f0" />
              <text x={padL - 8} y={y + 4} textAnchor="end" fontSize="11" fill="#64748b">{v}</text>
            </g>
          );
        })}
        {FLOW.map((s, i) => {
          const v = byStatus[s];
          const h = (v / niceMax) * plotH;
          const x = padL + slot * i + (slot - barW) / 2;
          const y = padT + plotH - h;
          return (
            <g key={s}>
              <rect x={x} y={y} width={barW} height={h} rx="6" fill={STATUS_COLORS[s]}><title>{s}: {v}</title></rect>
              <text x={x + barW / 2} y={y - 7} textAnchor="middle" fontSize="14" fontWeight="bold" fill="#172554">{v}</text>
              <text x={x + barW / 2} y={H - 14} textAnchor="middle" fontSize="13" fill="#334155">{s}</text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export function RecentOrders({ orders }) {
  return (
    <div className="table-wrap">
      <table className="table">
        <thead><tr><th>Order</th><th>Customer</th><th>Total</th><th>Status</th></tr></thead>
        <tbody>
          {orders.slice(0, 5).map((o) => (
            <tr key={o.id}>
              <td>#{o.id}</td><td>{o.customer}</td><td>{money(o.total)}</td>
              <td><span className={"badge s-" + o.status}>{o.status}</span></td>
            </tr>
          ))}
          {orders.length === 0 && <tr><td colSpan="4" className="empty">No orders yet.</td></tr>}
        </tbody>
      </table>
    </div>
  );
}
