"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useStore, type OrderItem, type PaymentStatus } from "@/lib/store";

export default function NewOrderPage() {
  const { state, money, addOrder, addCustomer } = useStore();
  const router = useRouter();
  const [customerId, setCustomerId] = useState(state.customers[0]?.id ?? "");
  const [newCust, setNewCust] = useState(false);
  const [custName, setCustName] = useState(""); const [custPhone, setCustPhone] = useState(""); const [custAddress, setCustAddress] = useState("");
  const [qty, setQty] = useState<Record<string, number>>({});
  const [dueDate, setDueDate] = useState(() => { const d = new Date(); d.setDate(d.getDate() + 1); return d.toISOString().slice(0, 10); });
  const [deliveryType, setDeliveryType] = useState<"Pickup" | "Home Delivery">("Pickup");
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>("Unpaid");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");

  const activeServices = state.services.filter((s) => s.active);
  const items: OrderItem[] = useMemo(() => activeServices
    .filter((s) => (qty[s.id] ?? 0) > 0)
    .map((s) => ({ serviceId: s.id, name: s.name, price: s.price, unit: s.unit, qty: qty[s.id] })),
  [qty, state.services]);
  const subtotal = items.reduce((a, i) => a + i.price * i.qty, 0);
  const tax = Math.round(subtotal * state.settings.taxRate / 100);
  const total = subtotal + tax;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) { setError("Please add at least one service with a quantity."); return; }
    let cid = customerId;
    if (newCust) {
      if (!custName.trim() || !custPhone.trim()) { setError("Please enter the new customer's name and phone number."); return; }
      cid = addCustomer({ name: custName.trim(), phone: custPhone.trim(), address: custAddress.trim() }).id;
    }
    if (!cid) { setError("Please select a customer."); return; }
    addOrder({ customerId: cid, items, subtotal, tax, total, status: "Received", paymentStatus, dueDate, deliveryType, notes });
    router.push("/orders");
  };

  return (
    <>
      <div className="page-head">
        <div><h1 className="page-title">New Order</h1><p className="page-sub">Create a laundry order at the counter.</p></div>
      </div>
      <form onSubmit={submit}>
        <div className="grid two-col">
          <div style={{ display: "grid", gap: 18, alignContent: "start" }}>
            <div className="card card-pad">
              <div className="card-title mb">Customer</div>
              <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
                <button type="button" className={`chip ${!newCust ? "active" : ""}`} onClick={() => setNewCust(false)}>Existing customer</button>
                <button type="button" className={`chip ${newCust ? "active" : ""}`} onClick={() => setNewCust(true)}>＋ New customer</button>
              </div>
              {!newCust ? (
                <div className="field"><label>Select customer</label>
                  <select className="input" value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
                    {state.customers.map((c) => <option key={c.id} value={c.id}>{c.name} — {c.phone}</option>)}
                  </select>
                </div>
              ) : (
                <div className="form-grid">
                  <div className="field"><label>Full name *</label><input className="input" value={custName} onChange={(e) => setCustName(e.target.value)} placeholder="e.g. Nimal Perera" /></div>
                  <div className="field"><label>Phone *</label><input className="input" value={custPhone} onChange={(e) => setCustPhone(e.target.value)} placeholder="077 123 4567" /></div>
                  <div className="field" style={{ gridColumn: "1 / -1" }}><label>Address</label><input className="input" value={custAddress} onChange={(e) => setCustAddress(e.target.value)} placeholder="Street, city" /></div>
                </div>
              )}
            </div>

            <div className="card">
              <div className="card-pad" style={{ paddingBottom: 6 }}><div className="card-title">Services</div><div className="card-sub">Set the quantity for each service in this order</div></div>
              <div className="table-wrap"><table>
                <thead><tr><th>Service</th><th>Price</th><th>Quantity</th><th style={{ textAlign: "right" }}>Amount</th></tr></thead>
                <tbody>
                  {activeServices.map((s) => (
                    <tr key={s.id}>
                      <td><div className="cell-main">{s.name}</div><div className="cell-sub">{s.turnaround}</div></td>
                      <td>{money(s.price)}<div className="cell-sub">{s.unit}</div></td>
                      <td><div className="qty">
                        <button type="button" onClick={() => setQty((q) => ({ ...q, [s.id]: Math.max((q[s.id] ?? 0) - 1, 0) }))}>−</button>
                        <input type="number" min={0} step="0.5" value={qty[s.id] ?? 0} onChange={(e) => setQty((q) => ({ ...q, [s.id]: Math.max(Number(e.target.value) || 0, 0) }))} />
                        <button type="button" onClick={() => setQty((q) => ({ ...q, [s.id]: (q[s.id] ?? 0) + 1 }))}>＋</button>
                      </div></td>
                      <td className="money" style={{ textAlign: "right" }}>{money(s.price * (qty[s.id] ?? 0))}</td>
                    </tr>
                  ))}
                </tbody>
              </table></div>
            </div>
          </div>

          <div style={{ display: "grid", gap: 18, alignContent: "start" }}>
            <div className="card card-pad">
              <div className="card-title mb">Order Details</div>
              <div style={{ display: "grid", gap: 14 }}>
                <div className="field"><label>Promised date</label><input type="date" className="input" value={dueDate} onChange={(e) => setDueDate(e.target.value)} /></div>
                <div className="field"><label>Collection type</label>
                  <select className="input" value={deliveryType} onChange={(e) => setDeliveryType(e.target.value as "Pickup" | "Home Delivery")}>
                    <option>Pickup</option><option>Home Delivery</option>
                  </select></div>
                <div className="field"><label>Payment</label>
                  <select className="input" value={paymentStatus} onChange={(e) => setPaymentStatus(e.target.value as PaymentStatus)}>
                    <option>Unpaid</option><option>Paid</option><option>Partial</option>
                  </select></div>
                <div className="field"><label>Notes <span className="hint">(optional)</span></label><textarea className="input" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="e.g. Handle saree with care, separate whites…" /></div>
              </div>
            </div>
            <div className="card card-pad">
              <div className="card-title mb">Bill Summary</div>
              {items.length === 0 ? <p style={{ color: "var(--muted)" }}>No services added yet.</p> :
                items.map((i) => <div className="summary-row" key={i.serviceId}><span>{i.name} × {i.qty}</span><span>{money(i.price * i.qty)}</span></div>)}
              <div className="summary-row"><span>Subtotal</span><span>{money(subtotal)}</span></div>
              {state.settings.taxRate > 0 && <div className="summary-row"><span>Tax ({state.settings.taxRate}%)</span><span>{money(tax)}</span></div>}
              <div className="summary-row total"><span>Total</span><span>{money(total)}</span></div>
              {error && <div className="alert red mt"><span>⚠</span><div>{error}</div></div>}
              <button className="btn btn-primary" style={{ width: "100%", justifyContent: "center", marginTop: 16, padding: 13 }} type="submit">Create Order ✓</button>
            </div>
          </div>
        </div>
      </form>
    </>
  );
}
