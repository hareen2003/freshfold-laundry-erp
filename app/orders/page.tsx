"use client";

import Link from "next/link";
import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useStore, fmtDate, STATUS_FLOW, type Order, type OrderStatus } from "@/lib/store";
import { StatusBadge, PayBadge, Empty } from "@/components/ui";

function OrdersInner() {
  const { state, money, customerName, advanceOrder, setOrderStatus, deleteOrder } = useStore();
  const params = useSearchParams();
  const [query, setQuery] = useState(params.get("q") ?? "");
  const [filter, setFilter] = useState<"All" | OrderStatus>("All");
  const [selected, setSelected] = useState<Order | null>(null);
  const [toast, setToast] = useState("");

  const list = useMemo(() => state.orders
    .filter((o) => filter === "All" || o.status === filter)
    .filter((o) => (o.code + customerName(o.customerId)).toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)),
  [state.orders, filter, query, customerName]);

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(""), 2600); };
  const sel = selected ? state.orders.find((o) => o.id === selected.id) ?? null : null;

  return (
    <>
      <div className="page-head">
        <div><h1 className="page-title">Orders</h1><p className="page-sub">Track every laundry order from received to delivered.</p></div>
        <Link href="/orders/new" className="btn btn-primary">＋ New Order</Link>
      </div>

      <div className="toolbar">
        <div className="search"><span>⌕</span><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by order no. or customer…" /></div>
        {(["All", ...STATUS_FLOW] as const).map((s) => (
          <button key={s} className={`chip ${filter === s ? "active" : ""}`} onClick={() => setFilter(s)}>
            {s}{s !== "All" ? ` (${state.orders.filter((o) => o.status === s).length})` : ""}
          </button>
        ))}
      </div>

      <div className="card">
        {list.length === 0 ? <Empty title="No orders found" text="Try a different search or status filter." /> : (
          <div className="table-wrap"><table>
            <thead><tr><th>Order</th><th>Customer</th><th>Services</th><th>Due</th><th>Type</th><th>Status</th><th>Payment</th><th style={{ textAlign: "right" }}>Total</th><th>Actions</th></tr></thead>
            <tbody>
              {list.map((o) => (
                <tr key={o.id}>
                  <td><div className="cell-main">{o.code}</div><div className="cell-sub">{fmtDate(o.createdAt)}</div></td>
                  <td><div className="cell-main">{customerName(o.customerId)}</div><div className="cell-sub">{state.customers.find((c) => c.id === o.customerId)?.phone}</div></td>
                  <td>{o.items.map((i) => `${i.name} × ${i.qty}`).join(", ")}</td>
                  <td>{fmtDate(o.dueDate)}</td>
                  <td><span className="badge b-grey">{o.deliveryType}</span></td>
                  <td><StatusBadge status={o.status} /></td>
                  <td><PayBadge status={o.paymentStatus} /></td>
                  <td className="money" style={{ textAlign: "right" }}>{money(o.total)}</td>
                  <td><div className="row-actions">
                    {o.status !== "Delivered" && <button className="btn btn-sm btn-primary" onClick={() => { advanceOrder(o.id); showToast(`${o.code} moved to next stage`); }}>Advance →</button>}
                    <button className="icon-btn" onClick={() => setSelected(o)}>View</button>
                    <button className="icon-btn btn-danger" onClick={() => { if (confirm(`Delete order ${o.code}?`)) { deleteOrder(o.id); showToast(`${o.code} deleted`); } }}>Delete</button>
                  </div></td>
                </tr>
              ))}
            </tbody>
          </table></div>
        )}
      </div>

      {sel && (
        <div className="modal-back" onClick={() => setSelected(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <div><div className="card-title">Order {sel.code}</div><div className="card-sub">{customerName(sel.customerId)} · {fmtDate(sel.createdAt)} · {sel.deliveryType}</div></div>
              <button className="icon-btn" onClick={() => setSelected(null)}>✕</button>
            </div>
            <div className="progress-steps">
              {STATUS_FLOW.map((s, i) => <div key={s} className={`step ${i <= STATUS_FLOW.indexOf(sel.status) ? "done" : ""}`}>{s}</div>)}
            </div>
            <table><tbody>
              {sel.items.map((i, idx) => <tr key={idx}><td>{i.name}<div className="cell-sub">{money(i.price)} {i.unit} × {i.qty}</div></td><td className="money" style={{ textAlign: "right" }}>{money(i.price * i.qty)}</td></tr>)}
              {sel.tax > 0 && <tr><td>Tax</td><td className="money" style={{ textAlign: "right" }}>{money(sel.tax)}</td></tr>}
              <tr><td className="cell-main">Total</td><td className="money" style={{ textAlign: "right", fontSize: 17 }}>{money(sel.total)}</td></tr>
            </tbody></table>
            {sel.notes && <p className="mt" style={{ color: "var(--muted)" }}>Note: {sel.notes}</p>}
            <div className="flex-between mt">
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}><StatusBadge status={sel.status} /><PayBadge status={sel.paymentStatus} /><span className="cell-sub">Due {fmtDate(sel.dueDate)}</span></div>
              {sel.status !== "Delivered"
                ? <button className="btn btn-primary" onClick={() => { advanceOrder(sel.id); showToast(`${sel.code} advanced`); }}>Move to {STATUS_FLOW[STATUS_FLOW.indexOf(sel.status) + 1]} →</button>
                : <button className="btn" onClick={() => setOrderStatus(sel.id, "Ready")}>Reopen order</button>}
            </div>
          </div>
        </div>
      )}
      {toast && <div className="toast">✓ {toast}</div>}
    </>
  );
}

export default function OrdersPage() {
  return <Suspense><OrdersInner /></Suspense>;
}
