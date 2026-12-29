"use client";

import { useMemo, useState } from "react";
import { useStore, fmtDate, type Customer } from "@/lib/store";
import { Empty } from "@/components/ui";

export default function CustomersPage() {
  const { state, money, addCustomer, updateCustomer, deleteCustomer } = useStore();
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<Customer | null>(null);
  const [form, setForm] = useState({ name: "", phone: "", address: "" });
  const [showForm, setShowForm] = useState(false);
  const [toast, setToast] = useState("");

  const stats = (id: string) => {
    const os = state.orders.filter((o) => o.customerId === id);
    return { count: os.length, spent: os.filter((o) => o.paymentStatus === "Paid").reduce((a, o) => a + o.total, 0) };
  };
  const list = useMemo(() => state.customers.filter((c) => (c.name + c.phone + c.address).toLowerCase().includes(query.toLowerCase())), [state.customers, query]);
  const showToast = (m: string) => { setToast(m); setTimeout(() => setToast(""), 2600); };

  const openAdd = () => { setEditing(null); setForm({ name: "", phone: "", address: "" }); setShowForm(true); };
  const openEdit = (c: Customer) => { setEditing(c); setForm({ name: c.name, phone: c.phone, address: c.address }); setShowForm(true); };
  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.phone.trim()) return;
    if (editing) { updateCustomer({ ...editing, ...form }); showToast("Customer updated"); }
    else { addCustomer(form); showToast("Customer added"); }
    setShowForm(false);
  };

  return (
    <>
      <div className="page-head">
        <div><h1 className="page-title">Customers</h1><p className="page-sub">{state.customers.length} registered customers</p></div>
        <button className="btn btn-primary" onClick={openAdd}>＋ Add Customer</button>
      </div>
      <div className="toolbar"><div className="search"><span>⌕</span><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search name, phone or address…" /></div></div>

      <div className="card">
        {list.length === 0 ? <Empty title="No customers found" text="Try another search, or add a new customer." /> : (
          <div className="table-wrap"><table>
            <thead><tr><th>Customer</th><th>Phone</th><th>Address</th><th>Orders</th><th>Total Spent</th><th>Customer Since</th><th>Actions</th></tr></thead>
            <tbody>
              {list.map((c) => { const s = stats(c.id); return (
                <tr key={c.id}>
                  <td><div style={{ display: "flex", gap: 10, alignItems: "center" }}><div className="avatar" style={{ width: 34, height: 34, fontSize: 12 }}>{c.name.split(" ").map((w) => w[0]).slice(0, 2).join("")}</div><span className="cell-main">{c.name}</span></div></td>
                  <td>{c.phone}</td><td style={{ maxWidth: 260 }}>{c.address}</td>
                  <td><span className="badge b-grey">{s.count} orders</span></td>
                  <td className="money">{money(s.spent)}</td>
                  <td>{fmtDate(c.joined)}</td>
                  <td><div className="row-actions">
                    <button className="icon-btn" onClick={() => openEdit(c)}>Edit</button>
                    <button className="icon-btn btn-danger" onClick={() => { if (confirm(`Delete customer ${c.name}?`)) { deleteCustomer(c.id); showToast("Customer deleted"); } }}>Delete</button>
                  </div></td>
                </tr> ); })}
            </tbody>
          </table></div>
        )}
      </div>

      {showForm && (
        <div className="modal-back" onClick={() => setShowForm(false)}>
          <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={save}>
            <div className="modal-head"><div className="card-title">{editing ? "Edit Customer" : "Add Customer"}</div><button type="button" className="icon-btn" onClick={() => setShowForm(false)}>✕</button></div>
            <div style={{ display: "grid", gap: 14 }}>
              <div className="field"><label>Full name *</label><input className="input" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Sanduni Fernando" /></div>
              <div className="field"><label>Phone *</label><input className="input" required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="077 123 4567" /></div>
              <div className="field"><label>Address</label><input className="input" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="Street, city" /></div>
              <button className="btn btn-primary" style={{ justifyContent: "center", padding: 12 }}>{editing ? "Save Changes" : "Add Customer"}</button>
            </div>
          </form>
        </div>
      )}
      {toast && <div className="toast">✓ {toast}</div>}
    </>
  );
}
