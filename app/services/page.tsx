"use client";

import { useState } from "react";
import { useStore, type Service } from "@/lib/store";
import { Empty } from "@/components/ui";

const blank = { name: "", description: "", price: 0, unit: "per kg", turnaround: "24 hours", active: true };

export default function ServicesPage() {
  const { state, money, addService, updateService, deleteService } = useStore();
  const [editing, setEditing] = useState<Service | null>(null);
  const [form, setForm] = useState(blank);
  const [showForm, setShowForm] = useState(false);
  const [toast, setToast] = useState("");
  const showToast = (m: string) => { setToast(m); setTimeout(() => setToast(""), 2600); };

  const openAdd = () => { setEditing(null); setForm(blank); setShowForm(true); };
  const openEdit = (s: Service) => { setEditing(s); setForm({ name: s.name, description: s.description, price: s.price, unit: s.unit, turnaround: s.turnaround, active: s.active }); setShowForm(true); };
  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || form.price <= 0) return;
    if (editing) { updateService({ ...editing, ...form }); showToast("Service updated"); }
    else { addService(form); showToast("Service added"); }
    setShowForm(false);
  };

  return (
    <>
      <div className="page-head">
        <div><h1 className="page-title">Services &amp; Prices</h1><p className="page-sub">Manage your price list. Inactive services are hidden from new orders.</p></div>
        <button className="btn btn-primary" onClick={openAdd}>＋ Add Service</button>
      </div>

      <div className="grid three-col">
        {state.services.map((s) => (
          <div className="card card-pad" key={s.id} style={{ opacity: s.active ? 1 : 0.65 }}>
            <div className="flex-between">
              <div className="card-title">{s.name}</div>
              <input type="checkbox" className="switch" checked={s.active} onChange={(e) => { updateService({ ...s, active: e.target.checked }); showToast(`${s.name} ${e.target.checked ? "activated" : "deactivated"}`); }} aria-label="Toggle active" />
            </div>
            <p style={{ color: "var(--muted)", fontSize: 14, margin: "6px 0 14px", minHeight: 42 }}>{s.description}</p>
            <div className="flex-between">
              <div><span style={{ fontSize: 24, fontWeight: 800 }}>{money(s.price)}</span> <span style={{ color: "var(--muted)", fontSize: 13 }}>{s.unit}</span></div>
              <span className="badge b-ready">◷ {s.turnaround}</span>
            </div>
            <div className="row-actions mt">
              <button className="icon-btn" onClick={() => openEdit(s)}>Edit</button>
              <button className="icon-btn btn-danger" onClick={() => { if (confirm(`Delete service ${s.name}?`)) { deleteService(s.id); showToast("Service deleted"); } }}>Delete</button>
              {!s.active && <span className="badge b-unpaid">Inactive</span>}
            </div>
          </div>
        ))}
      </div>
      {state.services.length === 0 && <div className="card mt"><Empty title="No services yet" text="Add your first laundry service." /></div>}

      {showForm && (
        <div className="modal-back" onClick={() => setShowForm(false)}>
          <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={save}>
            <div className="modal-head"><div className="card-title">{editing ? "Edit Service" : "Add Service"}</div><button type="button" className="icon-btn" onClick={() => setShowForm(false)}>✕</button></div>
            <div className="form-grid">
              <div className="field"><label>Service name *</label><input className="input" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Wash & Fold" /></div>
              <div className="field"><label>Price ({state.settings.currency}) *</label><input className="input" type="number" min={1} required value={form.price || ""} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} placeholder="450" /></div>
              <div className="field"><label>Unit</label>
                <select className="input" value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })}>
                  <option>per kg</option><option>per piece</option><option>per pair</option><option>per set</option><option>per item</option>
                </select></div>
              <div className="field"><label>Turnaround</label><input className="input" value={form.turnaround} onChange={(e) => setForm({ ...form, turnaround: e.target.value })} placeholder="24 hours" /></div>
              <div className="field" style={{ gridColumn: "1 / -1" }}><label>Description</label><textarea className="input" rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="What does this service include?" /></div>
            </div>
            <button className="btn btn-primary mt" style={{ width: "100%", justifyContent: "center", padding: 12 }}>{editing ? "Save Changes" : "Add Service"}</button>
          </form>
        </div>
      )}
      {toast && <div className="toast">✓ {toast}</div>}
    </>
  );
}
