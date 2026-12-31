"use client";

import { authClient } from "@/lib/auth-client";
import {
  isOwnListing,
  listingSellerId,
  ownListingReason,
  purchaseBlockReason,
  type ListingOwnership,
} from "@/lib/purchase-eligibility-core";

// Re-export the pure rules so existing call sites keep importing from here.
export {
  isOwnListing,
  listingSellerId,
  ownListingReason,
  purchaseBlockReason,
  type ListingOwnership,
};

export type PurchaseEligibility = {
  /** False while the session loads, or for admins and unapproved sellers. */
  canPurchase: boolean;
  /** Why buying is blocked for this account, ready to show in a toast. */
  blockReason: string | null;
  /** True until the session has been read, so buttons are not judged too early. */
  loading: boolean;
  /** Nobody is signed in: the existing sign-in flow handles these visitors. */
  signedOut: boolean;
  /** The signed-in account id, for per-listing ownership checks. */
  userId: string | null;
};

/**
 * Reads the signed-in account and says whether it may purchase.
 *
 * This covers the account only. The per-listing rule that a seller cannot buy
 * their own listing is applied at the call site with ownListingReason, which
 * needs the listing.
 *
 * Signed-out visitors are reported as eligible at the account level so the
 * existing authentication flow keeps working; call sites redirect them to sign
 * in using `signedOut` before any purchase.
 */
export function usePurchaseEligibility(): PurchaseEligibility {
  const { data: session, isPending } = authClient.useSession();

  const user = session?.user;
  const role = user?.role;
  const sellerStatus = (user as { sellerStatus?: string | null } | undefined)
    ?.sellerStatus;

  const blockReason = isPending
    ? null
    : purchaseBlockReason({ role, sellerStatus });

  return {
    canPurchase: !isPending && blockReason === null,
    blockReason,
    loading: isPending,
    signedOut: !isPending && !user,
    userId: user?.id ?? null,
  };
}
