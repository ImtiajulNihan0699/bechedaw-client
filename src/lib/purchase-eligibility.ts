"use client";

import { authClient } from "@/lib/auth-client";
import type { UserRole } from "@/types";

/**
 * Who is allowed to buy on Bechedaw.
 *
 * Only buyer accounts (role "user") place orders. Administrators run the
 * marketplace and sellers run shops on it, so neither checks out here.
 *
 * This is a usability guard, not a security control: the backend decides what
 * an account may actually do. Every call site still reports whatever the
 * server says if a request gets through.
 */
export function purchaseBlockReason(
  role: UserRole | string | null | undefined
): string | null {
  if (role === "admin") {
    return "Administrator accounts cannot buy on Bechedaw. Sign in with a buyer account to make a purchase.";
  }

  if (role === "seller") {
    return "Seller accounts cannot buy on Bechedaw. Only buyer accounts can purchase products.";
  }

  return null;
}

export type PurchaseEligibility = {
  /** False while the session is still loading, or for admins and sellers. */
  canPurchase: boolean;
  /** Why buying is blocked, ready to show in a toast. Null when it is allowed. */
  blockReason: string | null;
  /** True until the session has been read, so buttons are not judged too early. */
  loading: boolean;
  /** Nobody is signed in: the existing sign-in flow handles these visitors. */
  signedOut: boolean;
};

/**
 * Reads the signed-in account and says whether it may purchase.
 *
 * Signed-out visitors are reported as eligible so the existing authentication
 * flow keeps working: they are asked to sign in when their token is needed,
 * exactly as before.
 */
export function usePurchaseEligibility(): PurchaseEligibility {
  const { data: session, isPending } = authClient.useSession();

  const role = session?.user?.role;
  const blockReason = isPending ? null : purchaseBlockReason(role);

  return {
    canPurchase: !isPending && blockReason === null,
    blockReason,
    loading: isPending,
    signedOut: !isPending && !session?.user,
  };
}
