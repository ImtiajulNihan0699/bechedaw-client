import { apiRequest, toList } from "@/lib/api-client";
import type { Order, Payment } from "@/types";

const BASE = "/api/payments";

/**
 * Asks the backend to create a Stripe Checkout Session.
 *
 * The backend owns the amount; the frontend only names the listings. The
 * response carries the Stripe-hosted URL the buyer is redirected to.
 */
export function createCheckoutSession(
  input: {
    items: { listingId: string; quantity: number }[];
    successUrl: string;
    cancelUrl: string;
  },
  token: string
) {
  return apiRequest<{ url: string; sessionId?: string }>(
    `${BASE}/create-checkout-session`,
    { method: "POST", body: input, token }
  );
}

/**
 * Confirms a completed checkout. The backend asks Stripe what really happened
 * and returns the authoritative result -- the frontend never decides this from
 * a URL parameter.
 */
export function verifyCheckoutSession(sessionId: string, token: string) {
  return apiRequest<{
    status: Payment["status"];
    order?: Order;
    amount?: number;
    message?: string;
  }>(`${BASE}/verify`, {
    method: "POST",
    body: { sessionId },
    token,
  });
}

export async function fetchPayments(token: string): Promise<Payment[]> {
  const payload = await apiRequest<unknown>(BASE, { token });

  return toList<Payment>(payload);
}
