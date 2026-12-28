import { apiRequest, toList } from "@/lib/api-client";
import type { Order, OrderItem } from "@/types";

const BASE = "/api/orders";

/** Orders belonging to the signed-in buyer. */
export async function fetchMyOrders(token: string): Promise<Order[]> {
  const payload = await apiRequest<unknown>(BASE, {
    token,
    query: { scope: "buyer" },
  });

  return toList<Order>(payload);
}

/** Orders containing listings owned by the signed-in seller. */
export async function fetchSellerOrders(token: string): Promise<Order[]> {
  const payload = await apiRequest<unknown>(BASE, {
    token,
    query: { scope: "seller" },
  });

  return toList<Order>(payload);
}

/** Every order, for administrators. */
export async function fetchAllOrders(token: string): Promise<Order[]> {
  const payload = await apiRequest<unknown>(BASE, {
    token,
    query: { scope: "all" },
  });

  return toList<Order>(payload);
}

export async function fetchOrder(id: string, token: string): Promise<Order> {
  const payload = await apiRequest<unknown>(`${BASE}/${id}`, { token });

  const record = payload as { data?: Order } | Order;

  return ((record as { data?: Order }).data ?? record) as Order;
}

export type CreateOrderInput = {
  items: Pick<OrderItem, "listingId" | "quantity">[];
  shippingAddress?: string;
};

export function createOrder(input: CreateOrderInput, token: string) {
  return apiRequest<Order>(BASE, { method: "POST", body: input, token });
}

export function updateOrderStatus(
  id: string,
  status: Order["status"],
  token: string
) {
  return apiRequest<Order>(`${BASE}/${id}`, {
    method: "PATCH",
    body: { status },
    token,
  });
}
