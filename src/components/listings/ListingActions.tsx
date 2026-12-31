"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ShoppingCart } from "lucide-react";
import { toast } from "sonner";

import BuyNowDialog, {
  type BuyTarget,
} from "@/components/checkout/BuyNowDialog";
import { Button } from "@/components/ui/button";
import { useCart } from "@/components/cart/useCart";
import {
  availabilityLabel,
  listingAvailability,
} from "@/lib/listing-availability";
import {
  ownListingReason,
  usePurchaseEligibility,
} from "@/lib/purchase-eligibility";
import type { Listing } from "@/types";

/** Buy now and save-for-later actions for a listing. */
export default function ListingActions({ listing }: { listing: Listing }) {
  const { addItem, items } = useCart();
  const router = useRouter();
  const [buying, setBuying] = useState<BuyTarget | null>(null);

  const { canPurchase, blockReason, loading, signedOut, userId } =
    usePurchaseEligibility();

  const ownReason = ownListingReason(userId, listing);

  const inCart = items.some((item) => item.listingId === listing._id);

  const availability = listingAvailability(listing);

  if (availability !== "available") {
    return (
      <div className="flex flex-col gap-2">
        <Button disabled className="w-full">
          {availabilityLabel(availability)}
        </Button>

        <p className="text-xs text-muted-foreground">
          {availability === "sold_out"
            ? "This item is out of stock. The seller may restock it."
            : "This item is not currently for sale."}
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-2">
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button
            className="flex-1"
            disabled={loading}
            onClick={() => {
              // A signed-out visitor is sent to sign in before anything is
              // created. The toast rides along because the Toaster lives in
              // the root layout, which survives this client navigation.
              if (signedOut) {
                toast.error("Sign in required", {
                  description:
                    "Please sign in to your account before purchasing this item.",
                });
                router.push(
                  `/signin?callbackURL=/listings/${listing._id}`
                );
                return;
              }

              // A seller cannot buy their own listing (backend enforces too).
              if (ownReason) {
                toast.error(ownReason);
                return;
              }

              // Admins (and any unapproved seller) do not check out.
              if (!canPurchase) {
                toast.error(blockReason ?? "You cannot purchase this item.");
                return;
              }

              setBuying({
                listingId: listing._id,
                title: listing.title,
                price: listing.price,
                maxQuantity: listing.quantity,
                sellerId: listing.sellerId ?? listing.seller?._id ?? null,
              });
            }}
          >
            Buy Now
          </Button>

          <Button
            variant="outline"
            className="flex-1"
            disabled={inCart}
            onClick={() => {
              addItem(listing);
              toast.success("Saved to your cart.", {
                action: {
                  label: "View cart",
                  onClick: () => router.push("/checkout"),
                },
              });
            }}
          >
            <ShoppingCart className="size-4" />
            {inCart ? "In your cart" : "Save for Later"}
          </Button>
        </div>

        {ownReason ?? blockReason ? (
          <p className="text-xs text-muted-foreground">
            {ownReason ?? blockReason}
          </p>
        ) : null}
      </div>

      <BuyNowDialog
        target={buying}
        onOpenChange={(open) => {
          if (!open) setBuying(null);
        }}
      />
    </>
  );
}
