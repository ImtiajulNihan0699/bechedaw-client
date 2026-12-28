import { fetchListing } from "@/lib/api/listings";
import type { Review } from "@/types";

/**
 * The product and seller behind a review.
 *
 * A review document from the backend carries ids only -- orderId, listingId,
 * sellerId -- plus the reviewer, so the product name and the seller's name
 * have to be looked up from the listing record.
 *
 * Either field may be null: a listing that has been deleted, or one that is no
 * longer public to the person reading, cannot be read back. The UI says so
 * rather than inventing a name.
 */
export type ReviewContext = {
  listingTitle: string | null;
  sellerName: string | null;
};

export const UNKNOWN_CONTEXT: ReviewContext = {
  listingTitle: null,
  sellerName: null,
};

export type ReviewContextOptions = {
  /** Sent so owners and admins can read listings that are not public. */
  token?: string | null;
  /**
   * Product titles already known from elsewhere, keyed by listing id. A buyer's
   * own orders hold a snapshot of the title, which still works after the
   * listing has sold out or been withdrawn.
   */
  fallbackTitles?: Record<string, string>;
};

/**
 * Looks up the listing behind each review, once per distinct listing.
 *
 * Returns a map keyed by listing id. Lookups that fail are recorded as nulls
 * instead of failing the whole page: one withdrawn listing must not hide every
 * other review.
 */
export async function loadReviewContexts(
  reviews: Review[],
  options: ReviewContextOptions = {}
): Promise<Record<string, ReviewContext>> {
  const { token, fallbackTitles = {} } = options;

  const listingIds = [
    ...new Set(reviews.map((review) => review.listingId).filter(Boolean)),
  ];

  const entries = await Promise.all(
    listingIds.map(async (listingId): Promise<[string, ReviewContext]> => {
      const fallbackTitle = fallbackTitles[listingId] ?? null;

      try {
        const listing = await fetchListing(listingId, token);

        return [
          listingId,
          {
            listingTitle: listing.title ?? fallbackTitle,
            sellerName:
              listing.seller?.shopName ?? listing.seller?.name ?? null,
          },
        ];
      } catch {
        // Gone, or not visible to this account. Keep whatever we already knew.
        return [listingId, { listingTitle: fallbackTitle, sellerName: null }];
      }
    })
  );

  return Object.fromEntries(entries);
}

/** The context for one review, with the attached listing preferred when present. */
export function contextForReview(
  review: Review,
  contexts: Record<string, ReviewContext>
): ReviewContext {
  const resolved = contexts[review.listingId] ?? UNKNOWN_CONTEXT;

  return {
    listingTitle: review.listing?.title ?? resolved.listingTitle,
    sellerName: resolved.sellerName,
  };
}
