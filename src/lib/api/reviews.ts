import { apiEnvelope, apiItems, apiRequest } from "@/lib/api-client";
import type { RatingSummary, Review, ReviewStatus } from "@/types";

const BASE = "/api/reviews";

/**
 * A review is tied to the order that proves the purchase, not to the listing
 * directly. The backend requires that order to be paid and completed.
 */
export type ReviewInput = {
  orderId: string;
  rating: number;
  comment: string;
};

export function createReview(input: ReviewInput, token: string) {
  return apiRequest<Review>(BASE, { method: "POST", body: input, token });
}

/** Public reviews for a listing; the summary rides along in the envelope. */
export async function fetchListingReviews(listingId: string): Promise<{
  reviews: Review[];
  summary: RatingSummary | null;
}> {
  const payload = await apiEnvelope<Review[]>(
    `${BASE}/listing/${listingId}`,
    { query: { limit: 50 } }
  );

  const extra = payload as { summary?: RatingSummary };

  return {
    reviews: Array.isArray(payload.data) ? payload.data : [],
    summary: extra.summary ?? null,
  };
}

export function fetchListingRatingSummary(listingId: string) {
  return apiRequest<RatingSummary>(`${BASE}/listing/${listingId}/summary`);
}

export function fetchSellerReviews(sellerId: string): Promise<Review[]> {
  return apiItems<Review>(`${BASE}/seller/${sellerId}`, {
    query: { limit: 50 },
  });
}

/** Public: the average rating across everything a seller has sold. */
export function fetchSellerRatingSummary(sellerId: string) {
  return apiRequest<RatingSummary>(`${BASE}/seller/${sellerId}/summary`);
}

export function fetchMyReviews(token: string): Promise<Review[]> {
  return apiItems<Review>(`${BASE}/my`, { token, query: { limit: 100 } });
}

export function fetchAllReviews(
  token: string,
  status?: ReviewStatus
): Promise<Review[]> {
  return apiItems<Review>(`${BASE}/admin/all`, {
    token,
    query: { status, limit: 100 },
  });
}

export function moderateReview(
  id: string,
  status: ReviewStatus,
  token: string
) {
  return apiRequest<Review>(`${BASE}/${id}/moderate`, {
    method: "PATCH",
    body: { status },
    token,
  });
}

export function deleteReview(id: string, token: string) {
  return apiRequest<null>(`${BASE}/${id}`, { method: "DELETE", token });
}

