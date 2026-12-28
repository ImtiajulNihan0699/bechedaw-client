import { apiRequest, toList } from "@/lib/api-client";
import type { Review } from "@/types";

const BASE = "/api/reviews";

export async function fetchListingReviews(
  listingId: string
): Promise<Review[]> {
  const payload = await apiRequest<unknown>(BASE, { query: { listingId } });

  return toList<Review>(payload);
}

export async function fetchMyReviews(token: string): Promise<Review[]> {
  const payload = await apiRequest<unknown>(BASE, {
    token,
    query: { scope: "mine" },
  });

  return toList<Review>(payload);
}

export async function fetchAllReviews(token: string): Promise<Review[]> {
  const payload = await apiRequest<unknown>(BASE, {
    token,
    query: { scope: "all" },
  });

  return toList<Review>(payload);
}

export type ReviewInput = {
  listingId: string;
  rating: number;
  comment: string;
};

export function createReview(input: ReviewInput, token: string) {
  return apiRequest<Review>(BASE, { method: "POST", body: input, token });
}

export function updateReviewStatus(
  id: string,
  status: "visible" | "hidden",
  token: string
) {
  return apiRequest<Review>(`${BASE}/${id}`, {
    method: "PATCH",
    body: { status },
    token,
  });
}

export function deleteReview(id: string, token: string) {
  return apiRequest<void>(`${BASE}/${id}`, { method: "DELETE", token });
}
