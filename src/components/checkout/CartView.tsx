"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Minus, Plus, ShoppingCart, Trash2 } from "lucide-react";
import { toast } from "sonner";

import EmptyState from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { formatPrice } from "@/components/shared/Price";
import { useCart } from "@/components/cart/useCart";
import { createCheckoutSession } from "@/lib/api/payments";
import { getErrorMessage } from "@/lib/api-client";
import { requireClientToken } from "@/lib/auth-client";

export default function CartView() {
  const { items, ready, subtotal, setQuantity, removeItem } = useCart();

  const [address, setAddress] = useState("");
  const [redirecting, setRedirecting] = useState(false);

  async function handleCheckout() {
    if (items.length === 0) return;

    if (address.trim().length < 10) {
      toast.error("Please enter a delivery address of at least 10 characters.");
      return;
    }

    setRedirecting(true);

    try {
      const token = await requireClientToken();

      const origin = window.location.origin;

      // The backend creates the Stripe Checkout Session and decides the real
      // amount. The frontend only names the listings and where to come back.
      const session = await createCheckoutSession(
        {
          items: items.map((item) => ({
            listingId: item.listingId,
            quantity: item.quantity,
          })),
          successUrl: `${origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
          cancelUrl: `${origin}/checkout/cancel`,
        },
        token
      );

      if (!session?.url) {
        throw new Error(
          "The server did not return a Stripe Checkout URL."
        );
      }

      // Hand the browser to Stripe's hosted page.
      window.location.href = session.url;
    } catch (error) {
      toast.error(getErrorMessage(error));
      setRedirecting(false);
    }
  }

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
        title="Your cart is empty"
        description="Browse the marketplace and add something you would like to buy."
        action={<Button render={<Link href="/listings" />}>Browse Listings</Button>}
      />
    );
  }

  return (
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
                      onClick={() =>
                        setQuantity(item.listingId, item.quantity + 1)
                      }
                    >
                      <Plus className="size-3.5" />
                    </Button>

                    <Button
                      variant="destructive"
                      size="icon-sm"
                      aria-label={`Remove ${item.title} from cart`}
                      onClick={() => removeItem(item.listingId)}
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>

        <div className="space-y-2">
          <Label htmlFor="checkout-address">Delivery Address</Label>
          <Textarea
            id="checkout-address"
            rows={3}
            value={address}
            onChange={(event) => setAddress(event.target.value)}
            placeholder="House, road, area, city"
            className="text-foreground"
            required
          />
        </div>
      </div>

      <div className="lg:col-span-1">
        <Card className="lg:sticky lg:top-24">
          <CardContent className="space-y-4">
            <h2 className="text-base font-semibold text-foreground">
              Order summary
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

            <p className="rounded-lg bg-muted p-3 text-xs text-muted-foreground">
              This is an estimate. Stripe will show the exact amount, which the
              Bechedaw server calculates from the current listing prices.
            </p>

            <Button
              className="w-full"
              onClick={handleCheckout}
              disabled={redirecting}
            >
              {redirecting ? "Taking you to Stripe..." : "Proceed to Payment"}
            </Button>

            <Button
              variant="outline"
              className="w-full"
              render={<Link href="/listings" />}
            >
              Continue Shopping
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
