"use client";

import { useStore, fmtDate } from "@/lib/store";
import { StatusBadge, PayBadge, Empty } from "@/components/ui";

export default function DeliveryPage() {
  const { state, money, customerName, setOrderStatus } = useStore();
  const ready = state.orders.filter((o) => o.status === "Ready");
  const homeDelivery = ready.filter((o) => o.deliveryType === "Home Delivery");
  const pickup = ready.filter((o) => o.deliveryType === "Pickup");
  const deliveredToday = state.orders.filter((o) => o.status === "Delivered" && new Date(o.dueDate).toDateString() >= new Date().toDateString());
  const cust = (id: string) => state.customers.find((c) => c.id === id);

  const Section = ({ title, sub, list }: { title: string; sub: string; list: typeof ready }) => (
    <div className="card mt">
      <div className="card-pad" style={{ paddingBottom: 6 }}><div className="card-title">{title} <span className="badge b-ready">{list.length}</span></div><div className="card-sub">{sub}</div></div>
      {list.length === 0 ? <Empty title="Nothing here" text="No orders in this list right now." /> : (
        <div className="table-wrap"><table>
          <thead><tr><th>Order</th><th>Customer</th><th>Address / Phone</th><th>Items</th><th>Payment</th><th style={{ textAlign: "right" }}>Total</th><th>Action</th></tr></thead>
          <tbody>{list.map((o) => (
            <tr key={o.id}>
              <td><div className="cell-main">{o.code}</div><div className="cell-sub">Due {fmtDate(o.dueDate)}</div></td>
              <td className="cell-main">{customerName(o.customerId)}</td>
              <td>{cust(o.customerId)?.address}<div className="cell-sub">{cust(o.customerId)?.phone}</div></td>
              <td>{o.items.map((i) => `${i.name} × ${i.qty}`).join(", ")}</td>
              <td><PayBadge status={o.paymentStatus} /></td>
              <td className="money" style={{ textAlign: "right" }}>{money(o.total)}</td>
              <td><button className="btn btn-sm btn-primary" onClick={() => setOrderStatus(o.id, "Delivered")}>Mark Delivered ✓</button></td>
            </tr>))}
          </tbody>
        </table></div>
      )}
    </div>
  );

  return (
    <>
      <div className="page-head">
        <div><h1 className="page-title">Delivery</h1><p className="page-sub">Orders that are ready to go out or be collected.</p></div>
      </div>
      <div className="grid kpi-grid" style={{ gridTemplateColumns: "repeat(3,1fr)" }}>
        <div className="card kpi"><div className="kpi-icon">➤</div><div className="kpi-label">Home Deliveries Ready</div><div className="kpi-value">{homeDelivery.length}</div><div className="kpi-note">Waiting for the delivery rider</div></div>
        <div className="card kpi amber"><div className="kpi-icon">▤</div><div className="kpi-label">Ready for Pickup</div><div className="kpi-value">{pickup.length}</div><div className="kpi-note">Waiting at the counter</div></div>
        <div className="card kpi blue"><div className="kpi-icon">✓</div><div className="kpi-label">Delivered Orders</div><div className="kpi-value">{state.orders.filter((o) => o.status === "Delivered").length}</div><div className="kpi-note">Completed all time</div></div>
      </div>
      <Section title="Out for Home Delivery" sub="Send these out with the rider" list={homeDelivery} />
      <Section title="Ready for Customer Pickup" sub="Hand over at the counter when the customer arrives" list={pickup} />
      <div className="card mt card-pad">
        <div className="card-title mb">Recently Delivered</div>
        {state.orders.filter((o) => o.status === "Delivered").slice(0, 5).map((o) => (
          <div className="summary-row" key={o.id}><span><b>{o.code}</b> · {customerName(o.customerId)}</span><span style={{ display: "flex", gap: 8, alignItems: "center" }}><StatusBadge status={o.status} /><b>{money(o.total)}</b></span></div>
        ))}
        {deliveredToday.length === 0 && state.orders.filter((o) => o.status === "Delivered").length === 0 && <p style={{ color: "var(--muted)" }}>No deliveries completed yet.</p>}
      </div>
    </>
  );
}
