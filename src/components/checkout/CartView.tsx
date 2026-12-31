"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Minus, Plus, ShoppingCart, Trash2 } from "lucide-react";
import { toast } from "sonner";

import BuyNowDialog, {
  type BuyTarget,
} from "@/components/checkout/BuyNowDialog";
import ButtonLink from "@/components/shared/ButtonLink";
import EmptyState from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPrice } from "@/components/shared/Price";
import { useCart } from "@/components/cart/useCart";
import {
  ownListingReason,
  usePurchaseEligibility,
} from "@/lib/purchase-eligibility";

/**
 * The saved-items list.
 *
 * The Bechedaw server creates one order per listing, so there is no combined
 * checkout: each saved item is bought on its own through the same dialog.
 */
export default function CartView() {
  const { items, ready, subtotal, setQuantity, removeItem } = useCart();
  const router = useRouter();

  const { canPurchase, blockReason, loading, signedOut, userId } =
    usePurchaseEligibility();

  const [buying, setBuying] = useState<BuyTarget | null>(null);

  if (!ready) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-24 w-full rounded-xl" />
        <Skeleton className="h-24 w-full rounded-xl" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <EmptyState
        icon={ShoppingCart}
        title="You have not saved anything yet"
        description="Browse the marketplace and save the items you would like to buy."
        action={
          <ButtonLink href="/listings">Browse Listings</ButtonLink>
        }
      />
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <ul className="space-y-4">
            {items.map((item) => (
              <li key={item.listingId}>
                <Card>
                  <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center">
                    <div className="relative size-20 shrink-0 overflow-hidden rounded-lg bg-muted">
                      {item.image ? (
                        <Image
                          src={item.image}
                          alt={item.title}
                          fill
                          sizes="80px"
                          className="object-cover"
                        />
                      ) : null}
                    </div>

                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/listings/${item.listingId}`}
                        className="line-clamp-2 text-sm font-semibold text-foreground hover:text-primary hover:underline"
                      >
                        {item.title}
                      </Link>

                      <p className="mt-1 text-sm text-muted-foreground">
                        {formatPrice(item.price)} each
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="icon-sm"
                        aria-label={`Reduce quantity of ${item.title}`}
                        onClick={() =>
                          setQuantity(item.listingId, item.quantity - 1)
                        }
                      >
                        <Minus className="size-3.5" />
                      </Button>

                      <span
                        aria-live="polite"
                        className="w-8 text-center text-sm font-semibold text-foreground"
                      >
                        {item.quantity}
                      </span>

                      <Button
                        variant="outline"
                        size="icon-sm"
                        aria-label={`Increase quantity of ${item.title}`}
                        disabled={item.quantity >= item.available}
                        onClick={() =>
                          setQuantity(item.listingId, item.quantity + 1)
                        }
                      >
                        <Plus className="size-3.5" />
                      </Button>

                      <Button
                        variant="destructive"
                        size="icon-sm"
                        aria-label={`Remove ${item.title}`}
                        onClick={() => removeItem(item.listingId)}
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    </div>

                    <Button
                      className="sm:w-28"
                      disabled={loading}
                      onClick={() => {
                        // Signed-out visitors sign in first; nothing is
                        // created. The toast survives the client navigation
                        // because the Toaster lives in the root layout.
                        if (signedOut) {
                          toast.error("Sign in required", {
                            description:
                              "Please sign in to your account before purchasing this item.",
                          });
                          router.push("/signin?callbackURL=/checkout");
                          return;
                        }

                        // A seller cannot buy their own listing.
                        const ownReason = ownListingReason(userId, {
                          sellerId: item.sellerId,
                        });

                        if (ownReason) {
                          toast.error(ownReason);
                          return;
                        }

                        // Admins (and any unapproved seller) do not check out.
                        if (!canPurchase) {
                          toast.error(
                            blockReason ?? "You cannot purchase this item."
                          );
                          return;
                        }

                        setBuying({
                          listingId: item.listingId,
                          title: item.title,
                          price: item.price,
                          maxQuantity: Math.max(item.available, item.quantity),
                          sellerId: item.sellerId,
                        });
                      }}
                    >
                      Buy
                    </Button>
                  </CardContent>
                </Card>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-1">
          <Card className="lg:sticky lg:top-24">
            <CardContent className="space-y-4">
              <h2 className="text-base font-semibold text-foreground">
                Saved items
              </h2>

              <dl className="space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <dt className="text-muted-foreground">
                    Items ({items.length})
                  </dt>
                  <dd className="font-medium text-foreground">
                    {formatPrice(subtotal)}
                  </dd>
                </div>
              </dl>

              {blockReason ? (
                <p className="rounded-lg bg-amber-100 p-3 text-xs text-amber-900 dark:bg-amber-500/15 dark:text-amber-200">
                  {blockReason}
                </p>
              ) : (
                <p className="rounded-lg bg-muted p-3 text-xs text-muted-foreground">
                  Bechedaw places one order per item, so you pay for each saved
                  item separately. Use the Buy button beside an item to enter
                  delivery details and continue to Stripe.
                </p>
              )}

              <ButtonLink
                variant="outline"
                className="w-full"
                href="/listings"
              >
                Continue Shopping
              </ButtonLink>

              <ButtonLink
                variant="ghost"
                className="w-full"
                href="/dashboard/user/orders"
              >
                View Your Orders
              </ButtonLink>
            </CardContent>
          </Card>
        </div>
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
