# FreshFold — Laundry Management System (ERP)

![FreshFold dashboard preview](preview.png)

A complete, professional laundry business management system built with **Next.js, React and TypeScript**. FreshFold helps a laundry shop run its daily operations — orders, customers, services and prices, payments, deliveries and reports — from one clean dashboard.

## Features

- **Dashboard** — today's orders, revenue, ready-for-pickup count, weekly revenue chart, order-status breakdown, alerts for overdue and unpaid orders, and recent orders.
- **Orders** — searchable, filterable order list with a full status workflow: `Received → Washing → Ironing → Ready → Delivered`. Advance orders with one click, view full order details with a progress tracker, or delete orders.
- **New Order** — create orders for existing or brand-new customers, add services with quantities, automatic bill calculation (with optional tax), promised date, pickup/home-delivery and payment status.
- **Customers** — add, edit, delete and search customers; see each customer's order count and total spent.
- **Services & Prices** — manage the price list (wash & fold, dry cleaning, express, etc.), edit prices and units, and switch services on/off.
- **Payments** — outstanding balances with one-click "Mark Paid", payment methods (cash/card/bank transfer), and a full payment history.
- **Delivery** — separate lists for home deliveries and counter pickups, with customer address and phone for the rider; mark orders delivered.
- **Reports** — revenue by service, orders by status, top customers, and a 6-month summary table.
- **Settings** — business name, address, phone, currency and tax rate; reset back to demo data anytime.

All data is saved in the browser with **localStorage**, so changes stay after refreshing or closing the tab. The app ships with realistic Sri Lankan sample data (customers, LKR prices, orders) so it looks alive from the first run.

## Pages

| Route | Page |
|---|---|
| `/` | Dashboard |
| `/orders` | Orders list with status workflow |
| `/orders/new` | Create a new order |
| `/customers` | Customer management |
| `/services` | Services & price list |
| `/payments` | Payments & outstanding balances |
| `/delivery` | Delivery & pickup lists |
| `/reports` | Business reports |
| `/settings` | Business settings |

## How to Run Locally

You need [Node.js](https://nodejs.org) installed. Then:

```bash
# 1. Open the project folder in VS Code (or a terminal)
cd freshfold-laundry-erp

# 2. Install dependencies (only needed the first time)
npm install

# 3. Start the development server
npm run dev
```

Then open **http://localhost:3000** in your browser.

To build for production:

```bash
npm run build
npm start
```

## Tech Stack

- **Next.js 15** (App Router) — routing and framework
- **React 19** — user interface
- **TypeScript** — type-safe code
- **CSS** — custom design system (deep teal/navy sidebar, teal + amber accents), no UI library
- **localStorage** — client-side data persistence with seed data

## Project Structure

```
freshfold-laundry-erp/
├── app/
│   ├── layout.tsx          # App shell (sidebar + header)
│   ├── globals.css         # Design system
│   ├── page.tsx            # Dashboard
│   ├── orders/             # Orders list + new order form
│   ├── customers/          # Customer management
│   ├── services/           # Services & prices
│   ├── payments/           # Payments
│   ├── delivery/           # Delivery lists
│   ├── reports/            # Reports
│   └── settings/           # Settings
├── components/
│   ├── Shell.tsx           # Sidebar + top header
│   └── ui.tsx              # Status/payment badges
├── lib/
│   └── store.tsx           # Data store, seed data, localStorage
└── public/
```

## License

MIT License — free to use, copy and modify. See [LICENSE](LICENSE).

---

Built by **Sethumi Senethma**.
