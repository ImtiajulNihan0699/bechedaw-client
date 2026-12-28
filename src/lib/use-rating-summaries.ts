"use client";

import { fetchRatingSummaries } from "@/lib/api/reviews";
import { useAsyncData } from "@/lib/use-async-data";
import type { Listing, RatingSummary } from "@/types";

/**
 * Review ratings for a grid of listing cards, keyed by listing id.
 *
 * A listing that already carries `reviewSummary` from the backend is used as
 * it is; only the rest are fetched, in one parallel batch per page of results.
 *
 * While the summaries are still loading the map is empty, so a card shows no
 * rating line at all rather than claiming "no reviews yet" and then changing
 * its mind.
 */
export function useRatingSummaries(
  listings: Listing[]
): Record<string, RatingSummary> {
  const attached: Record<string, RatingSummary> = {};
  const missing: string[] = [];

  for (const listing of listings) {
    if (listing.reviewSummary) attached[listing._id] = listing.reviewSummary;
    else missing.push(listing._id);
  }

  // Sorted so the same page of listings always produces the same request key.
  const key = [...missing].sort().join(",");

  const { data } = useAsyncData(`rating-summaries:${key}`, () =>
    fetchRatingSummaries(missing)
  );

  return { ...data, ...attached };
}
