"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ShoppingCart } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { useCart } from "@/components/cart/useCart";
import type { Listing } from "@/types";

export default function AddToCartButton({
  listing,
  className,
}: {
  listing: Listing;
  className?: string;
}) {
  const { addItem, items } = useCart();
  const router = useRouter();
  const [added, setAdded] = useState(false);

  const alreadyInCart = items.some(
    (item) => item.listingId === listing._id
  );

  if (listing.status && listing.status !== "available") {
    return (
      <Button disabled className={className}>
        Not available
      </Button>
    );
  }

  function handleAdd() {
    addItem(listing);
    setAdded(true);
    toast.success("Added to your cart.", {
      action: {
        label: "View cart",
        onClick: () => router.push("/checkout"),
      },
    });
  }

  return (
    <Button
      onClick={handleAdd}
      className={className}
      disabled={added || alreadyInCart}
    >
      <ShoppingCart className="size-4" />
      {added || alreadyInCart ? "In your cart" : "Add to Cart"}
    </Button>
  );
}
