"use client";

import { useEffect, useState } from "react";
import { useStore, type Settings } from "@/lib/store";

export default function SettingsPage() {
  const { state, saveSettings, resetData } = useStore();
  const [form, setForm] = useState<Settings>(state.settings);
  const [toast, setToast] = useState("");
  useEffect(() => { setForm(state.settings); }, [state.settings.businessName]);

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    saveSettings(form);
    setToast("Settings saved");
    setTimeout(() => setToast(""), 2600);
  };

  return (
    <>
      <div className="page-head">
        <div><h1 className="page-title">Settings</h1><p className="page-sub">Business profile and system preferences.</p></div>
      </div>
      <div className="grid two-col">
        <form className="card card-pad" onSubmit={save}>
          <div className="card-title mb">Business Profile</div>
          <div className="form-grid">
            <div className="field"><label>Business name</label><input className="input" value={form.businessName} onChange={(e) => setForm({ ...form, businessName: e.target.value })} /></div>
            <div className="field"><label>Phone</label><input className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
            <div className="field" style={{ gridColumn: "1 / -1" }}><label>Address</label><input className="input" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></div>
            <div className="field"><label>Currency</label>
              <select className="input" value={form.currency} onChange={(e) => setForm({ ...form, currency: e.target.value })}>
                <option>LKR</option><option>USD</option><option>EUR</option><option>GBP</option><option>INR</option>
              </select></div>
            <div className="field"><label>Tax rate (%) <span className="hint">added to new orders</span></label>
              <input className="input" type="number" min={0} max={100} step="0.5" value={form.taxRate} onChange={(e) => setForm({ ...form, taxRate: Number(e.target.value) || 0 })} /></div>
          </div>
          <button className="btn btn-primary mt" style={{ padding: "11px 22px" }}>Save Settings ✓</button>
        </form>

        <div style={{ display: "grid", gap: 18, alignContent: "start" }}>
          <div className="card card-pad">
            <div className="card-title mb">System Summary</div>
            <div className="summary-row"><span>Customers</span><b>{state.customers.length}</b></div>
            <div className="summary-row"><span>Services</span><b>{state.services.length}</b></div>
            <div className="summary-row"><span>Orders</span><b>{state.orders.length}</b></div>
            <div className="summary-row"><span>Payments recorded</span><b>{state.payments.length}</b></div>
            <p style={{ color: "var(--muted)", fontSize: 13.5, marginTop: 10 }}>All data is stored safely in your browser using localStorage — it stays even after you close the tab.</p>
          </div>
          <div className="card card-pad">
            <div className="card-title mb">Demo Data</div>
            <p style={{ color: "var(--muted)", fontSize: 14, marginBottom: 14 }}>Restore the original sample customers, services and orders. This replaces your current data.</p>
            <button className="btn btn-amber" onClick={() => { if (confirm("Reset all data back to the demo sample?")) { resetData(); setToast("Demo data restored"); setTimeout(() => setToast(""), 2600); } }}>↺ Reset Demo Data</button>
          </div>
        </div>
      </div>
      {toast && <div className="toast">✓ {toast}</div>}
    </>
  );
}
