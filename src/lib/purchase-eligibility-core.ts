import type { SellerStatus, UserRole } from "@/types";

/**
 * Pure purchase-eligibility rules, with no React or auth-client imports so they
 * can be reused and unit-tested on their own. The React hook that reads the
 * session lives in ./purchase-eligibility and re-exports everything here.
 *
 * Who is allowed to buy on Bechedaw:
 *  - Buyer accounts (role "user").
 *  - Approved sellers (role "seller" with sellerStatus "approved") -- the
 *    assignment lets a seller act as a buyer.
 * Administrators run the marketplace and never check out here.
 *
 * In this system an applicant keeps role "user" until an admin approves them
 * (approval sets role "seller" + "approved"; rejection returns them to role
 * "user"), so ordinary buying is never affected. The sellerStatus guard below
 * only matters for an explicit, not-yet-approved "seller" record.
 *
 * This is a usability guard, not a security control. The backend authenticates
 * every request, rejects a seller buying their own listing, and is the final
 * authority on who may purchase; call sites still report whatever it returns.
 */

/** The minimum a listing must expose for an ownership check. */
export type ListingOwnership = {
  sellerId?: string | null;
  seller?: { _id?: string | null } | null;
};

/** Why this *account* cannot purchase, ready for a toast; null when allowed. */
export function purchaseBlockReason({
  role,
  sellerStatus,
}: {
  role?: UserRole | string | null;
  sellerStatus?: SellerStatus | string | null;
}): string | null {
  if (role === "admin") {
    return "Admin accounts cannot purchase products. Please use a buyer account to make a purchase.";
  }

  // A seller may buy, but only once their application has been approved.
  if (role === "seller" && sellerStatus !== "approved") {
    return "Your seller account is awaiting approval, so you cannot purchase yet.";
  }

  return null;
}

/** The seller id a listing belongs to, however the backend attached it. */
export function listingSellerId(listing: ListingOwnership): string | null {
  return listing.sellerId ?? listing.seller?._id ?? null;
}

/** True when the signed-in person is the seller of this listing. */
export function isOwnListing(
  userId: string | null | undefined,
  listing: ListingOwnership
): boolean {
  const sellerId = listingSellerId(listing);

  return Boolean(userId && sellerId && userId === sellerId);
}

/**
 * Why buying *this* listing is blocked, ready for a toast; null when allowed.
 * A seller may buy on Bechedaw but not from their own shop -- the same rule the
 * backend enforces with "You cannot buy your own listing".
 */
export function ownListingReason(
  userId: string | null | undefined,
  listing: ListingOwnership
): string | null {
  return isOwnListing(userId, listing)
    ? "You cannot buy your own listing."
    : null;
}
