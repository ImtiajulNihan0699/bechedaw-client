import type { Listing } from "@/types";

/**
 * Whether a listing can be bought right now.
 *
 * Two separate backend fields decide this and they must not be confused:
 *
 *   moderationStatus  pending | approved | rejected  - an admin's decision
 *   status            active  | inactive  | sold      - the seller's shelf
 *   quantity                                          - stock left
 *
 * Only an approved listing is ever shown publicly. An approved listing that
 * has run out of stock is still shown, marked as sold out, because the seller
 * can restock it at any time.
 */
export type Availability = "available" | "sold_out" | "unavailable";

export type AvailabilityInput = Pick<Listing, "quantity"> &
  Partial<Pick<Listing, "status" | "moderationStatus" | "availability">>;

export function listingAvailability(listing: AvailabilityInput): Availability {
  // Never public, so there is nothing to buy and nothing to restock.
  if (listing.moderationStatus && listing.moderationStatus !== "approved") {
    return "unavailable";
  }

  // The seller has paused it.
  if (listing.status === "inactive") return "unavailable";

  /**
   * Out of stock, which is a question of quantity alone. The backend derives
   * `availability` the same way and gates a purchase on quantity, not on the
   * "sold" status, so reading the status here would disable a Buy button the
   * server would have accepted. The quantity check is the fallback for a
   * listing that arrives without the derived field.
   */
  if (listing.availability === "sold_out" || (listing.quantity ?? 0) <= 0) {
    return "sold_out";
  }

  return "available";
}

/** True when a buyer may start a purchase for this listing. */
export function isPurchasable(listing: AvailabilityInput): boolean {
  return listingAvailability(listing) === "available";
}

/** Short wording for a disabled purchase button. */
export function availabilityLabel(availability: Availability): string {
  if (availability === "sold_out") return "Sold Out";
  if (availability === "unavailable") return "Not Available";

  return "Available";
}
