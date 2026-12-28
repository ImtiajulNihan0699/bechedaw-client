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
import type { Listing } from "@/types";

/** Buy now and save-for-later actions for a listing. */
export default function ListingActions({ listing }: { listing: Listing }) {
  const { addItem, items } = useCart();
  const router = useRouter();
  const [buying, setBuying] = useState<BuyTarget | null>(null);

  const inCart = items.some((item) => item.listingId === listing._id);

  const unavailable =
    listing.status !== "active" ||
    listing.moderationStatus !== "approved" ||
    listing.quantity < 1;

  if (unavailable) {
    return (
      <div className="flex flex-col gap-2">
        <Button disabled className="w-full">
          {listing.status === "sold" ? "Sold" : "Not available"}
        </Button>

        <p className="text-xs text-muted-foreground">
          This item is not currently for sale.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Button
          className="flex-1"
          onClick={() =>
            setBuying({
              listingId: listing._id,
              title: listing.title,
              price: listing.price,
              maxQuantity: listing.quantity,
            })
          }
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

      <BuyNowDialog
        target={buying}
        onOpenChange={(open) => {
          if (!open) setBuying(null);
        }}
      />
    </>
  );
}
