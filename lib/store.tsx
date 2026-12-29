"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";

export type OrderStatus = "Received" | "Washing" | "Ironing" | "Ready" | "Delivered";
export type PaymentStatus = "Paid" | "Unpaid" | "Partial";
export const STATUS_FLOW: OrderStatus[] = ["Received", "Washing", "Ironing", "Ready", "Delivered"];

export interface Customer { id: string; name: string; phone: string; address: string; joined: string; }
export interface Service { id: string; name: string; description: string; price: number; unit: string; turnaround: string; active: boolean; }
export interface OrderItem { serviceId: string; name: string; price: number; unit: string; qty: number; }
export interface Order {
  id: string; code: string; customerId: string; items: OrderItem[];
  subtotal: number; tax: number; total: number;
  status: OrderStatus; paymentStatus: PaymentStatus;
  createdAt: string; dueDate: string; deliveryType: "Pickup" | "Home Delivery"; notes: string;
}
export interface Payment { id: string; orderCode: string; customerName: string; amount: number; method: string; date: string; }
export interface Settings { businessName: string; currency: string; taxRate: number; phone: string; address: string; }
export interface AppState { customers: Customer[]; services: Service[]; orders: Order[]; payments: Payment[]; settings: Settings; }

const KEY = "freshfold-erp-v1";
export const uid = () => Math.random().toString(36).slice(2, 9);
const daysAgo = (n: number) => { const d = new Date(); d.setDate(d.getDate() - n); return d.toISOString(); };
const daysAhead = (n: number) => { const d = new Date(); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };

export function seedState(): AppState {
  const services: Service[] = [
    { id: "s1", name: "Wash & Fold", description: "Everyday laundry washed, dried and neatly folded", price: 450, unit: "per kg", turnaround: "24 hours", active: true },
    { id: "s2", name: "Wash & Iron", description: "Washed and professionally pressed, ready to wear", price: 650, unit: "per kg", turnaround: "24–48 hours", active: true },
    { id: "s3", name: "Dry Cleaning", description: "Gentle solvent cleaning for suits, sarees and delicate fabrics", price: 1200, unit: "per piece", turnaround: "48 hours", active: true },
    { id: "s4", name: "Ironing Only", description: "Steam ironing for shirts, trousers and uniforms", price: 150, unit: "per piece", turnaround: "Same day", active: true },
    { id: "s5", name: "Express Service", description: "Priority 6-hour turnaround for urgent orders", price: 900, unit: "per kg", turnaround: "6 hours", active: true },
    { id: "s6", name: "Bedding & Curtains", description: "Blankets, bed sheets, duvets and curtain cleaning", price: 1800, unit: "per set", turnaround: "48–72 hours", active: true },
    { id: "s7", name: "Shoe Cleaning", description: "Deep cleaning and deodorising for shoes and sneakers", price: 800, unit: "per pair", turnaround: "48 hours", active: false },
  ];
  const customers: Customer[] = [
    { id: "c1", name: "Nimal Perera", phone: "077 123 4567", address: "42 Galle Road, Bambalapitiya, Colombo 04", joined: daysAgo(210) },
    { id: "c2", name: "Sanduni Fernando", phone: "071 987 6543", address: "18 Temple Road, Nugegoda", joined: daysAgo(180) },
    { id: "c3", name: "Kasun Bandara", phone: "076 555 2211", address: "7 Station Road, Dehiwala", joined: daysAgo(150) },
    { id: "c4", name: "Tharushi Wickramasinghe", phone: "078 334 8890", address: "95 High Level Road, Maharagama", joined: daysAgo(132) },
    { id: "c5", name: "Mohamed Rizwan", phone: "077 678 1234", address: "23 Main Street, Wellawatte, Colombo 06", joined: daysAgo(118) },
    { id: "c6", name: "Dilini Jayasuriya", phone: "070 246 8135", address: "11 Lake Road, Boralesgamuwa", joined: daysAgo(96) },
    { id: "c7", name: "Chamath Silva", phone: "072 909 3344", address: "56 Kandy Road, Kiribathgoda", joined: daysAgo(74) },
    { id: "c8", name: "Ayesha Rahman", phone: "075 111 6677", address: "3 Marine Drive, Colpetty, Colombo 03", joined: daysAgo(58) },
    { id: "c9", name: "Ruwan Dissanayake", phone: "071 456 7788", address: "88 Negombo Road, Wattala", joined: daysAgo(41) },
    { id: "c10", name: "Hashini Gunawardena", phone: "077 802 4455", address: "14 Flower Road, Colombo 07", joined: daysAgo(22) },
  ];
  const mk = (n: number, cust: string, items: [string, number][], status: OrderStatus, pay: PaymentStatus, created: number, due: number, type: "Pickup" | "Home Delivery", notes = ""): Order => {
    const its: OrderItem[] = items.map(([sid, qty]) => { const s = services.find((x) => x.id === sid)!; return { serviceId: sid, name: s.name, price: s.price, unit: s.unit, qty }; });
    const subtotal = its.reduce((a, i) => a + i.price * i.qty, 0);
    return { id: "o" + n, code: "FF-" + (1040 + n), customerId: cust, items: its, subtotal, tax: 0, total: subtotal, status, paymentStatus: pay, createdAt: daysAgo(created), dueDate: daysAhead(due), deliveryType: type, notes };
  };
  const orders: Order[] = [
    mk(1, "c1", [["s2", 4], ["s4", 6]], "Washing", "Paid", 0, 1, "Pickup"),
    mk(2, "c2", [["s1", 5]], "Received", "Unpaid", 0, 1, "Home Delivery"),
    mk(3, "c8", [["s3", 2], ["s5", 2]], "Ironing", "Paid", 0, 0, "Pickup", "Handle saree with care"),
    mk(4, "c4", [["s1", 7], ["s6", 1]], "Ready", "Paid", 1, 0, "Home Delivery"),
    mk(5, "c5", [["s2", 6]], "Ready", "Unpaid", 1, 0, "Pickup"),
    mk(6, "c3", [["s4", 12]], "Washing", "Paid", 1, 1, "Pickup"),
    mk(7, "c6", [["s1", 4], ["s4", 4]], "Ironing", "Partial", 2, 0, "Home Delivery"),
    mk(8, "c7", [["s5", 3]], "Delivered", "Paid", 2, -1, "Pickup"),
    mk(9, "c9", [["s2", 5], ["s3", 1]], "Delivered", "Paid", 3, -2, "Home Delivery"),
    mk(10, "c10", [["s1", 6]], "Delivered", "Paid", 3, -2, "Pickup"),
    mk(11, "c2", [["s2", 4], ["s6", 1]], "Delivered", "Paid", 4, -3, "Home Delivery"),
    mk(12, "c1", [["s1", 8]], "Delivered", "Paid", 5, -4, "Pickup"),
    mk(13, "c8", [["s3", 3]], "Delivered", "Paid", 5, -3, "Pickup"),
    mk(14, "c4", [["s2", 5]], "Delivered", "Paid", 6, -5, "Home Delivery"),
    mk(15, "c5", [["s1", 5], ["s4", 8]], "Delivered", "Paid", 6, -5, "Pickup"),
    mk(16, "c3", [["s5", 2], ["s2", 3]], "Delivered", "Paid", 8, -7, "Pickup"),
    mk(17, "c6", [["s6", 2]], "Delivered", "Paid", 10, -8, "Home Delivery"),
    mk(18, "c7", [["s1", 6], ["s4", 5]], "Delivered", "Paid", 12, -11, "Pickup"),
    mk(19, "c9", [["s2", 7]], "Delivered", "Paid", 15, -14, "Home Delivery"),
    mk(20, "c10", [["s3", 2], ["s4", 4]], "Delivered", "Paid", 18, -16, "Pickup"),
  ];
  const methods = ["Cash", "Card", "Bank Transfer", "Cash", "Card"];
  const payments: Payment[] = orders.filter((o) => o.paymentStatus === "Paid").map((o, i) => ({
    id: "p" + (i + 1), orderCode: o.code,
    customerName: customers.find((c) => c.id === o.customerId)?.name ?? "—",
    amount: o.total, method: methods[i % methods.length], date: o.createdAt,
  }));
  return { customers, services, orders, payments, settings: { businessName: "FreshFold Laundry", currency: "LKR", taxRate: 0, phone: "011 234 5678", address: "128 Galle Road, Colombo 04" } };
}

interface Store {
  state: AppState; ready: boolean;
  addCustomer: (c: Omit<Customer, "id" | "joined">) => Customer;
  updateCustomer: (c: Customer) => void; deleteCustomer: (id: string) => void;
  addService: (s: Omit<Service, "id">) => void; updateService: (s: Service) => void; deleteService: (id: string) => void;
  addOrder: (o: Omit<Order, "id" | "code" | "createdAt">) => Order;
  setOrderStatus: (id: string, status: OrderStatus) => void;
  advanceOrder: (id: string) => void; deleteOrder: (id: string) => void;
  setPaymentStatus: (id: string, ps: PaymentStatus, method?: string) => void;
  saveSettings: (s: Settings) => void; resetData: () => void;
  customerName: (id: string) => string; money: (n: number) => string;
}

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(() => seedState());
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setState(JSON.parse(raw) as AppState);
    } catch { /* keep seed */ }
    setReady(true);
  }, []);

  useEffect(() => { if (ready) localStorage.setItem(KEY, JSON.stringify(state)); }, [state, ready]);

  const store = useMemo<Store>(() => ({
    state, ready,
    addCustomer: (c) => { const nc = { ...c, id: uid(), joined: new Date().toISOString() }; setState((s) => ({ ...s, customers: [nc, ...s.customers] })); return nc; },
    updateCustomer: (c) => setState((s) => ({ ...s, customers: s.customers.map((x) => (x.id === c.id ? c : x)) })),
    deleteCustomer: (id) => setState((s) => ({ ...s, customers: s.customers.filter((x) => x.id !== id) })),
    addService: (sv) => setState((s) => ({ ...s, services: [...s.services, { ...sv, id: uid() }] })),
    updateService: (sv) => setState((s) => ({ ...s, services: s.services.map((x) => (x.id === sv.id ? sv : x)) })),
    deleteService: (id) => setState((s) => ({ ...s, services: s.services.filter((x) => x.id !== id) })),
    addOrder: (o) => {
      const code = "FF-" + (1041 + state.orders.length + Math.floor(Math.random() * 20));
      const no: Order = { ...o, id: uid(), code, createdAt: new Date().toISOString() };
      setState((s) => ({
        ...s, orders: [no, ...s.orders],
        payments: no.paymentStatus === "Paid" ? [{ id: uid(), orderCode: code, customerName: s.customers.find((c) => c.id === no.customerId)?.name ?? "—", amount: no.total, method: "Cash", date: no.createdAt }, ...s.payments] : s.payments,
      }));
      return no;
    },
    setOrderStatus: (id, status) => setState((s) => ({ ...s, orders: s.orders.map((o) => (o.id === id ? { ...o, status } : o)) })),
    advanceOrder: (id) => setState((s) => ({ ...s, orders: s.orders.map((o) => { if (o.id !== id) return o; const i = STATUS_FLOW.indexOf(o.status); return { ...o, status: STATUS_FLOW[Math.min(i + 1, STATUS_FLOW.length - 1)] }; }) })),
    deleteOrder: (id) => setState((s) => ({ ...s, orders: s.orders.filter((o) => o.id !== id) })),
    setPaymentStatus: (id, ps, method = "Cash") => setState((s) => {
      const order = s.orders.find((o) => o.id === id);
      const payments = ps === "Paid" && order && order.paymentStatus !== "Paid"
        ? [{ id: uid(), orderCode: order.code, customerName: s.customers.find((c) => c.id === order.customerId)?.name ?? "—", amount: order.total, method, date: new Date().toISOString() }, ...s.payments]
        : s.payments;
      return { ...s, payments, orders: s.orders.map((o) => (o.id === id ? { ...o, paymentStatus: ps } : o)) };
    }),
    saveSettings: (settings) => setState((s) => ({ ...s, settings })),
    resetData: () => setState(seedState()),
    customerName: (id) => state.customers.find((c) => c.id === id)?.name ?? "Unknown",
    money: (n) => `${state.settings.currency} ${n.toLocaleString("en-LK", { maximumFractionDigits: 0 })}`,
  }), [state, ready]);

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export function useStore() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}

export const fmtDate = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
export const isToday = (iso: string) => new Date(iso).toDateString() === new Date().toDateString();
