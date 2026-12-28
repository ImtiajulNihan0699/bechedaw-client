import type { OrderStatus } from "@/types";

/**
 * The status changes the backend allows, copied from its transition tables so
 * the UI only offers moves that will be accepted. The server checks them again
 * and has the final say.
 */
const SELLER_NEXT: Partial<Record<OrderStatus, OrderStatus[]>> = {
  paid: ["processing", "cancelled"],
  processing: ["shipped", "cancelled"],
  shipped: ["completed"],
};

const BUYER_NEXT: Partial<Record<OrderStatus, OrderStatus[]>> = {
  pending_payment: ["cancelled"],
  shipped: ["completed"],
};

const LABELS: Record<OrderStatus, string> = {
  pending_payment: "Awaiting Payment",
  paid: "Paid",
  processing: "Processing",
  shipped: "Shipped",
  completed: "Completed",
  cancelled: "Cancelled",
};

export function orderStatusLabel(status: OrderStatus) {
  return LABELS[status] ?? status;
}

export function sellerNextStatuses(status: OrderStatus): OrderStatus[] {
  return SELLER_NEXT[status] ?? [];
}

export function buyerNextStatuses(status: OrderStatus): OrderStatus[] {
  return BUYER_NEXT[status] ?? [];
}
