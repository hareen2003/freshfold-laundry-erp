"use client";
import type { OrderStatus, PaymentStatus } from "@/lib/store";

export const StatusBadge = ({ status }: { status: OrderStatus }) => (
  <span className={`badge b-${status.toLowerCase()}`}>{status}</span>
);
export const PayBadge = ({ status }: { status: PaymentStatus }) => (
  <span className={`badge b-${status.toLowerCase()}`}>{status}</span>
);
export const Empty = ({ title, text }: { title: string; text: string }) => (
  <div className="empty"><b>{title}</b>{text}</div>
);
