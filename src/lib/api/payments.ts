import { apiItems, apiRequest } from "@/lib/api-client";
import type { Order, Payment } from "@/types";

const BASE = "/api/payments";

export type CheckoutSession = {
  sessionId: string;
  url: string;
  orderId: string;
  amount: number;
  currency: string;
};

/**
 * Asks the backend to create a Stripe Checkout Session for an order that
 * already exists. The backend owns the amount; the frontend only names the
 * order and follows the URL it gets back.
 */
export function createCheckoutSession(orderId: string, token: string) {
  return apiRequest<CheckoutSession>(`${BASE}/checkout-session`, {
    method: "POST",
    body: { orderId },
    token,
  });
}

/**
 * Confirms a completed checkout. The backend asks Stripe what really happened
 * and returns the authoritative result -- it answers 402 when the payment did
 * not go through, so the frontend never decides this from a URL parameter.
 */
export function verifyCheckoutSession(sessionId: string, token: string) {
  return apiRequest<{ order: Order; payment: Payment }>(`${BASE}/verify`, {
    method: "POST",
    body: { sessionId },
    token,
  });
}

export function fetchMyPayments(token: string): Promise<Payment[]> {
  return apiItems<Payment>(`${BASE}/my`, { token, query: { limit: 100 } });
}

export function fetchAllPayments(token: string): Promise<Payment[]> {
  return apiItems<Payment>(`${BASE}/admin/all`, {
    token,
    query: { limit: 100 },
  });
}
