"use client";

import { useState } from "react";
import { useStore, fmtDate, isToday } from "@/lib/store";
import { PayBadge, Empty } from "@/components/ui";

export default function PaymentsPage() {
  const { state, money, customerName, setPaymentStatus } = useStore();
  const [method, setMethod] = useState("Cash");
  const [toast, setToast] = useState("");
  const showToast = (m: string) => { setToast(m); setTimeout(() => setToast(""), 2600); };

  const collectedToday = state.payments.filter((p) => isToday(p.date)).reduce((a, p) => a + p.amount, 0);
  const collectedTotal = state.payments.reduce((a, p) => a + p.amount, 0);
  const outstanding = state.orders.filter((o) => o.paymentStatus !== "Paid");
  const outstandingTotal = outstanding.reduce((a, o) => a + o.total, 0);
  const payments = [...state.payments].sort((a, b) => +new Date(b.date) - +new Date(a.date));

  return (
    <>
      <div className="page-head">
        <div><h1 className="page-title">Payments</h1><p className="page-sub">Collect payments and track outstanding balances.</p></div>
        <div className="field" style={{ minWidth: 180 }}><label>Payment method</label>
          <select className="input" value={method} onChange={(e) => setMethod(e.target.value)}>
            <option>Cash</option><option>Card</option><option>Bank Transfer</option>
          </select></div>
      </div>

      <div className="grid kpi-grid" style={{ gridTemplateColumns: "repeat(3,1fr)" }}>
        <div className="card kpi"><div className="kpi-icon">▣</div><div className="kpi-label">Collected Today</div><div className="kpi-value">{money(collectedToday)}</div><div className="kpi-note">{state.payments.filter((p) => isToday(p.date)).length} payments today</div></div>
        <div className="card kpi amber"><div className="kpi-icon">◔</div><div className="kpi-label">Outstanding</div><div className="kpi-value">{money(outstandingTotal)}</div><div className="kpi-note">{outstanding.length} orders not fully paid</div></div>
        <div className="card kpi blue"><div className="kpi-icon">✓</div><div className="kpi-label">Total Collected</div><div className="kpi-value">{money(collectedTotal)}</div><div className="kpi-note">{state.payments.length} payments recorded</div></div>
      </div>

      <div className="card mt">
        <div className="card-pad" style={{ paddingBottom: 6 }}><div className="card-title">Outstanding Orders</div><div className="card-sub">Mark an order as paid when the customer settles the bill</div></div>
        {outstanding.length === 0 ? <Empty title="All paid up 🎉" text="There are no outstanding payments." /> : (
          <div className="table-wrap"><table>
            <thead><tr><th>Order</th><th>Customer</th><th>Date</th><th>Status</th><th style={{ textAlign: "right" }}>Amount Due</th><th>Action</th></tr></thead>
            <tbody>{outstanding.map((o) => (
              <tr key={o.id}>
                <td className="cell-main">{o.code}</td><td>{customerName(o.customerId)}</td><td>{fmtDate(o.createdAt)}</td>
                <td><PayBadge status={o.paymentStatus} /></td>
                <td className="money" style={{ textAlign: "right" }}>{money(o.total)}</td>
                <td><button className="btn btn-sm btn-primary" onClick={() => { setPaymentStatus(o.id, "Paid", method); showToast(`${o.code} marked as paid (${method})`); }}>Mark Paid ✓</button></td>
              </tr>))}
            </tbody>
          </table></div>
        )}
      </div>

      <div className="card mt">
        <div className="card-pad" style={{ paddingBottom: 6 }}><div className="card-title">Payment History</div><div className="card-sub">Every payment recorded in the system</div></div>
        {payments.length === 0 ? <Empty title="No payments yet" text="Payments will appear here once collected." /> : (
          <div className="table-wrap"><table>
            <thead><tr><th>Order</th><th>Customer</th><th>Method</th><th>Date</th><th style={{ textAlign: "right" }}>Amount</th></tr></thead>
            <tbody>{payments.map((p) => (
              <tr key={p.id}><td className="cell-main">{p.orderCode}</td><td>{p.customerName}</td>
                <td><span className="badge b-grey">{p.method}</span></td><td>{fmtDate(p.date)}</td>
                <td className="money" style={{ textAlign: "right" }}>{money(p.amount)}</td></tr>))}
            </tbody>
          </table></div>
        )}
      </div>
      {toast && <div className="toast">✓ {toast}</div>}
    </>
  );
}
