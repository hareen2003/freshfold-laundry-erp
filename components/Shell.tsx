"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { useStore } from "@/lib/store";

const NAV = [
  { href: "/", label: "Dashboard", icon: "▦" },
  { href: "/orders", label: "Orders", icon: "▤" },
  { href: "/orders/new", label: "New Order", icon: "＋" },
  { href: "/customers", label: "Customers", icon: "◉" },
  { href: "/services", label: "Services & Prices", icon: "✦" },
  { href: "/payments", label: "Payments", icon: "▣" },
  { href: "/delivery", label: "Delivery", icon: "➤" },
  { href: "/reports", label: "Reports", icon: "◔" },
  { href: "/settings", label: "Settings", icon: "⚙" },
];

export default function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { state } = useStore();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const active = (href: string) => (href === "/" ? pathname === "/" : pathname === href || (href === "/orders" && pathname.startsWith("/orders") && pathname !== "/orders/new"));

  return (
    <div className="shell">
      <aside className={`sidebar ${open ? "open" : ""}`}>
        <div className="brand">
          <div className="brand-mark">F</div>
          <div>
            <div className="brand-name">FreshFold</div>
            <div className="brand-sub">Laundry ERP</div>
          </div>
        </div>
        <nav className="nav">
          <div className="nav-heading">Main Menu</div>
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className={`nav-link ${active(n.href) ? "active" : ""}`} onClick={() => setOpen(false)}>
              <span className="nav-icon">{n.icon}</span>{n.label}
              {n.href === "/orders" && <span className="nav-badge">{state.orders.filter((o) => o.status !== "Delivered").length}</span>}
              {n.href === "/delivery" && <span className="nav-badge amber">{state.orders.filter((o) => o.status === "Ready").length}</span>}
            </Link>
          ))}
        </nav>
        <div className="sidebar-foot">
          <div className="side-card">
            <div className="side-card-title">{state.settings.businessName}</div>
            <div className="side-card-text">{state.settings.address}<br />{state.settings.phone}</div>
          </div>
          <div className="side-user">
            <div className="avatar">SS</div>
            <div><div className="side-user-name">Sethumi Senethma</div><div className="side-user-role">Administrator</div></div>
          </div>
        </div>
      </aside>
      {open && <div className="scrim" onClick={() => setOpen(false)} />}
      <div className="main">
        <header className="topbar">
          <button className="icon-btn menu-btn" onClick={() => setOpen(true)} aria-label="Open menu">☰</button>
          <form className="search" onSubmit={(e) => { e.preventDefault(); router.push(`/orders?q=${encodeURIComponent(query)}`); }}>
            <span>⌕</span>
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search orders, customers…" />
          </form>
          <div className="top-actions">
            <span className="top-date">{new Date().toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" })}</span>
            <Link href="/orders/new" className="btn btn-primary">＋ New Order</Link>
          </div>
        </header>
        <main className="content">{children}</main>
        <footer className="footer">FreshFold Laundry Management System · Data is saved in your browser (localStorage)</footer>
      </div>
    </div>
  );
}
