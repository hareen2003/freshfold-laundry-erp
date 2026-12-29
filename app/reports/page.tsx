"use client";

import { useStore, STATUS_FLOW } from "@/lib/store";

export default function ReportsPage() {
  const { state, money } = useStore();
  const orders = state.orders;

  const byService = state.services.map((s) => {
    let qty = 0, revenue = 0;
    orders.forEach((o) => o.items.forEach((i) => { if (i.serviceId === s.id) { qty += i.qty; revenue += i.price * i.qty; } }));
    return { name: s.name, qty, revenue };
  }).sort((a, b) => b.revenue - a.revenue);
  const maxServiceRev = Math.max(...byService.map((s) => s.revenue), 1);

  const topCustomers = state.customers.map((c) => {
    const os = orders.filter((o) => o.customerId === c.id);
    return { name: c.name, count: os.length, spent: os.reduce((a, o) => a + o.total, 0) };
  }).filter((c) => c.count > 0).sort((a, b) => b.spent - a.spent).slice(0, 5);
  const maxCust = Math.max(...topCustomers.map((c) => c.spent), 1);

  const months = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(); d.setMonth(d.getMonth() - (5 - i));
    const inMonth = orders.filter((o) => { const od = new Date(o.createdAt); return od.getMonth() === d.getMonth() && od.getFullYear() === d.getFullYear(); });
    return { label: d.toLocaleDateString("en-GB", { month: "long", year: "numeric" }), count: inMonth.length, revenue: inMonth.reduce((a, o) => a + o.total, 0) };
  });
  const totalRevenue = orders.reduce((a, o) => a + o.total, 0);
  const avgOrder = orders.length ? Math.round(totalRevenue / orders.length) : 0;
  const colors = ["blue", "violet", "amber", "", ""];

  return (
    <>
      <div className="page-head">
        <div><h1 className="page-title">Reports</h1><p className="page-sub">Business performance at a glance.</p></div>
      </div>
      <div className="grid kpi-grid">
        <div className="card kpi"><div className="kpi-icon">▣</div><div className="kpi-label">Total Order Value</div><div className="kpi-value">{money(totalRevenue)}</div><div className="kpi-note">All orders, all time</div></div>
        <div className="card kpi amber"><div className="kpi-icon">▤</div><div className="kpi-label">Total Orders</div><div className="kpi-value">{orders.length}</div><div className="kpi-note">{orders.filter((o) => o.status === "Delivered").length} delivered</div></div>
        <div className="card kpi blue"><div className="kpi-icon">◔</div><div className="kpi-label">Average Order</div><div className="kpi-value">{money(avgOrder)}</div><div className="kpi-note">Per order value</div></div>
        <div className="card kpi violet"><div className="kpi-icon">◉</div><div className="kpi-label">Active Customers</div><div className="kpi-value">{topCustomers.length ? state.customers.filter((c) => orders.some((o) => o.customerId === c.id)).length : 0}</div><div className="kpi-note">of {state.customers.length} registered</div></div>
      </div>

      <div className="grid two-col mt">
        <div className="card card-pad">
          <div className="card-title">Revenue by Service</div>
          <div className="card-sub mb">Which services earn the most</div>
          {byService.map((s) => (
            <div className="hbar-row" key={s.name}>
              <span style={{ fontWeight: 700 }}>{s.name}</span>
              <div className="hbar-track"><div className="hbar-fill" style={{ width: `${(s.revenue / maxServiceRev) * 100}%` }} /></div>
              <span className="money" style={{ textAlign: "right" }}>{money(s.revenue)}</span>
            </div>
          ))}
        </div>
        <div className="card card-pad">
          <div className="card-title">Orders by Status</div>
          <div className="card-sub mb">Current workflow distribution</div>
          {STATUS_FLOW.map((s, i) => {
            const count = orders.filter((o) => o.status === s).length;
            return (
              <div className="hbar-row" key={s} style={{ gridTemplateColumns: "92px 1fr 30px" }}>
                <span style={{ fontWeight: 700 }}>{s}</span>
                <div className="hbar-track"><div className={`hbar-fill ${colors[i]}`} style={{ width: `${orders.length ? (count / orders.length) * 100 : 0}%` }} /></div>
                <span className="money">{count}</span>
              </div>
            );
          })}
          <div className="card-title mt" style={{ marginBottom: 4 }}>Top Customers</div>
          {topCustomers.map((c) => (
            <div className="hbar-row" key={c.name}>
              <span style={{ fontWeight: 700 }}>{c.name}<div className="cell-sub">{c.count} orders</div></span>
              <div className="hbar-track"><div className="hbar-fill amber" style={{ width: `${(c.spent / maxCust) * 100}%` }} /></div>
              <span className="money" style={{ textAlign: "right" }}>{money(c.spent)}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="card mt">
        <div className="card-pad" style={{ paddingBottom: 6 }}><div className="card-title">Monthly Summary</div><div className="card-sub">Orders and revenue for the last 6 months</div></div>
        <div className="table-wrap"><table>
          <thead><tr><th>Month</th><th>Orders</th><th style={{ textAlign: "right" }}>Revenue</th><th style={{ textAlign: "right" }}>Average Order</th></tr></thead>
          <tbody>{months.map((m) => (
            <tr key={m.label}><td className="cell-main">{m.label}</td><td>{m.count}</td>
              <td className="money" style={{ textAlign: "right" }}>{money(m.revenue)}</td>
              <td style={{ textAlign: "right" }}>{m.count ? money(Math.round(m.revenue / m.count)) : "—"}</td></tr>))}
          </tbody>
        </table></div>
      </div>
    </>
  );
}
