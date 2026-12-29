"use client";

import Link from "next/link";
import { useStore, fmtDate, isToday, STATUS_FLOW } from "@/lib/store";
import { StatusBadge, PayBadge } from "@/components/ui";

export default function Dashboard() {
  const { state, money, customerName } = useStore();
  const orders = state.orders;
  const todayOrders = orders.filter((o) => isToday(o.createdAt));
  const todayRevenue = state.payments.filter((p) => isToday(p.date)).reduce((a, p) => a + p.amount, 0);
  const ready = orders.filter((o) => o.status === "Ready");
  const pending = orders.filter((o) => o.status !== "Delivered" && o.status !== "Ready");
  const unpaid = orders.filter((o) => o.paymentStatus !== "Paid" && o.status !== "Delivered");
  const overdue = orders.filter((o) => o.status !== "Delivered" && new Date(o.dueDate) < new Date(new Date().toDateString()));

  const week = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (6 - i));
    const rev = state.payments.filter((p) => new Date(p.date).toDateString() === d.toDateString()).reduce((a, p) => a + p.amount, 0);
    return { day: d.toLocaleDateString("en-GB", { weekday: "short" }), rev, today: i === 6 };
  });
  const maxRev = Math.max(...week.map((w) => w.rev), 1);
  const recent = [...orders].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)).slice(0, 6);

  return (
    <>
      <div className="page-head">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-sub">Welcome back — here is what is happening at {state.settings.businessName} today.</p>
        </div>
        <Link href="/orders/new" className="btn btn-primary">＋ Create New Order</Link>
      </div>

      <div className="grid kpi-grid">
        <div className="card kpi"><div className="kpi-icon">▤</div><div className="kpi-label">Today&apos;s Orders</div><div className="kpi-value">{todayOrders.length}</div><div className="kpi-note"><b>{pending.length}</b> orders in progress</div></div>
        <div className="card kpi amber"><div className="kpi-icon">▣</div><div className="kpi-label">Revenue Today</div><div className="kpi-value">{money(todayRevenue)}</div><div className="kpi-note">Collected payments</div></div>
        <div className="card kpi blue"><div className="kpi-icon">➤</div><div className="kpi-label">Ready for Pickup / Delivery</div><div className="kpi-value">{ready.length}</div><div className="kpi-note">{ready.filter((o) => o.deliveryType === "Home Delivery").length} home deliveries waiting</div></div>
        <div className="card kpi violet"><div className="kpi-icon">◉</div><div className="kpi-label">Total Customers</div><div className="kpi-value">{state.customers.length}</div><div className="kpi-note"><b>{orders.length}</b> orders all time</div></div>
      </div>

      <div className="grid two-col mt">
        <div className="card card-pad">
          <div className="flex-between"><div><div className="card-title">Weekly Revenue</div><div className="card-sub">Collected payments, last 7 days</div></div><span className="badge b-ready">{money(week.reduce((a, w) => a + w.rev, 0))} this week</span></div>
          <div className="bars">
            {week.map((w, i) => (
              <div className="bar-col" key={i}>
                <div className="bar-val">{w.rev ? (w.rev / 1000).toFixed(1) + "k" : "0"}</div>
                <div className={`bar ${w.today ? "today" : ""}`} style={{ height: `${Math.max((w.rev / maxRev) * 72, 3)}%` }} />
                <div className="bar-day">{w.day}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="card card-pad">
          <div className="card-title">Order Status</div>
          <div className="card-sub mb">Where every order is right now</div>
          {STATUS_FLOW.map((s, i) => {
            const count = orders.filter((o) => o.status === s).length;
            const pct = orders.length ? (count / orders.length) * 100 : 0;
            return (
              <div className="hbar-row" key={s} style={{ gridTemplateColumns: "92px 1fr 30px" }}>
                <span style={{ fontWeight: 700 }}>{s}</span>
                <div className="hbar-track"><div className={`hbar-fill ${["blue", "violet", "amber", "", ""][i]}`} style={{ width: `${pct}%` }} /></div>
                <span className="money">{count}</span>
              </div>
            );
          })}
          <div className="mt">
            {overdue.length > 0 && <div className="alert red"><span>⚠</span><div><b>{overdue.length} overdue order{overdue.length > 1 ? "s" : ""}</b>Past the promised date — prioritise these first.</div></div>}
            {unpaid.length > 0 && <div className="alert"><span>▣</span><div><b>{unpaid.length} unpaid order{unpaid.length > 1 ? "s" : ""}</b>{money(unpaid.reduce((a, o) => a + o.total, 0))} still to collect.</div></div>}
            {ready.length > 0 && <div className="alert teal"><span>✓</span><div><b>{ready.length} order{ready.length > 1 ? "s" : ""} ready</b>Customers can collect, or send out for delivery.</div></div>}
            {overdue.length === 0 && unpaid.length === 0 && ready.length === 0 && <div className="alert teal"><span>✓</span><div><b>All clear</b>No alerts right now. Great work!</div></div>}
          </div>
        </div>
      </div>

      <div className="card mt">
        <div className="card-pad flex-between" style={{ paddingBottom: 6 }}>
          <div><div className="card-title">Recent Orders</div><div className="card-sub">Latest orders received at the counter</div></div>
          <Link href="/orders" className="btn btn-sm">View all orders →</Link>
        </div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Order</th><th>Customer</th><th>Items</th><th>Due Date</th><th>Status</th><th>Payment</th><th style={{ textAlign: "right" }}>Total</th></tr></thead>
            <tbody>
              {recent.map((o) => (
                <tr key={o.id}>
                  <td><div className="cell-main">{o.code}</div><div className="cell-sub">{fmtDate(o.createdAt)}</div></td>
                  <td className="cell-main">{customerName(o.customerId)}</td>
                  <td>{o.items.map((i) => `${i.name} × ${i.qty}`).join(", ")}</td>
                  <td>{fmtDate(o.dueDate)}</td>
                  <td><StatusBadge status={o.status} /></td>
                  <td><PayBadge status={o.paymentStatus} /></td>
                  <td className="money" style={{ textAlign: "right" }}>{money(o.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
