"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { ShoppingCart } from "lucide-react";
import { toast } from "sonner";

import ButtonLink from "@/components/shared/ButtonLink";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { createCheckoutSession } from "@/lib/api/payments";
import { getErrorMessage } from "@/lib/api-client";
import { requireClientToken } from "@/lib/auth-client";
import { shortId } from "@/lib/format";

/**
 * Stripe sends buyers here when they back out, with the order id it was given.
 * The order still exists and is unpaid, so a fresh Checkout Session can be
 * started for it. Nothing is charged or changed until Stripe says so.
 */
export default function RetryPayment() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId");

  const [working, setWorking] = useState(false);

  async function handleRetry() {
    if (!orderId) return;

    setWorking(true);

    try {
      const token = await requireClientToken();
      const session = await createCheckoutSession(orderId, token);

      if (!session?.url) {
        throw new Error(
          "The server did not return a Stripe Checkout URL for this order."
        );
      }

      window.location.assign(session.url);
    } catch (error) {
      toast.error(getErrorMessage(error));
      setWorking(false);
    }
  }

  return (
    <Card>
      <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
        <div className="flex size-14 items-center justify-center rounded-full bg-muted">
          <ShoppingCart className="size-7 text-muted-foreground" />
        </div>

        <h1 className="text-2xl font-bold text-foreground">
          Payment cancelled
        </h1>

        <p className="max-w-sm text-sm text-muted-foreground">
          You stopped before paying, so nothing has been charged. Your order is
          still waiting
          {orderId ? ` (${shortId(orderId)})` : ""} and you can pay for it
          whenever you are ready.
        </p>

        <div className="mt-2 flex flex-col gap-3 sm:flex-row">
          {orderId ? (
            <Button onClick={handleRetry} disabled={working}>
              {working ? "Taking you to Stripe..." : "Try Paying Again"}
            </Button>
          ) : null}

          <ButtonLink
            variant="outline"
            href="/dashboard/user/orders"
          >
            View Your Orders
          </ButtonLink>

          <ButtonLink variant="ghost" href="/listings">
            Keep Browsing
          </ButtonLink>
        </div>
      </CardContent>
    </Card>
  );
}
