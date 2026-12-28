import { apiRequest, toList } from "@/lib/api-client";
import type { SellerApplication } from "@/types";

const BASE = "/api/seller-applications";

export type SellerApplicationInput = {
  shopName: string;
  phone: string;
  address: string;
  description: string;
};

export function submitSellerApplication(
  input: SellerApplicationInput,
  token: string
) {
  return apiRequest<SellerApplication>(BASE, {
    method: "POST",
    body: input,
    token,
  });
}

/** The signed-in user's own application, or null when they never applied. */
export async function fetchMyApplication(
  token: string
): Promise<SellerApplication | null> {
  const payload = await apiRequest<unknown>(BASE, {
    token,
    query: { scope: "mine" },
  });

  const items = toList<SellerApplication>(payload);

  if (items.length > 0) return items[0];

  const record = payload as { data?: SellerApplication } | null;

  return record?.data ?? null;
}

export async function fetchAllApplications(
  token: string
): Promise<SellerApplication[]> {
  const payload = await apiRequest<unknown>(BASE, { token });

  return toList<SellerApplication>(payload);
}

export function decideApplication(
  id: string,
  status: "approved" | "rejected",
  token: string
) {
  return apiRequest<SellerApplication>(`${BASE}/${id}`, {
    method: "PATCH",
    body: { status },
    token,
  });
}
