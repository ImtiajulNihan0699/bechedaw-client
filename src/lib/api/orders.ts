import { apiItems, apiRequest } from "@/lib/api-client";
import type { Order, OrderStatus, ShippingAddress } from "@/types";

const BASE = "/api/orders";

export type CreateOrderInput = {
  listingId: string;
  quantity: number;
  shippingAddress: ShippingAddress;
};

/**
 * Creates an order for a single listing. Any price sent here is ignored: the
 * backend computes unitPrice and totalAmount from the listing record.
 */
export function createOrder(input: CreateOrderInput, token: string) {
  return apiRequest<Order>(BASE, { method: "POST", body: input, token });
}

/** The signed-in buyer's own order history. */
export function fetchMyOrders(
  token: string,
  status?: OrderStatus
): Promise<Order[]> {
  return apiItems<Order>(`${BASE}/my`, {
    token,
    query: { status, limit: 100 },
  });
}

/** Orders placed against the signed-in seller's listings. */
export function fetchSellerOrders(token: string): Promise<Order[]> {
  return apiItems<Order>(`${BASE}/seller`, { token, query: { limit: 100 } });
}

/** Every order, for administrators. */
export function fetchAllOrders(token: string): Promise<Order[]> {
  return apiItems<Order>(`${BASE}/admin/all`, {
    token,
    query: { limit: 100 },
  });
}

export function fetchOrder(id: string, token: string): Promise<Order> {
  return apiRequest<Order>(`${BASE}/${id}`, { token });
}

export function updateOrderStatus(
  id: string,
  status: OrderStatus,
  token: string
) {
  return apiRequest<Order>(`${BASE}/${id}/status`, {
    method: "PATCH",
    body: { status },
    token,
  });
}
