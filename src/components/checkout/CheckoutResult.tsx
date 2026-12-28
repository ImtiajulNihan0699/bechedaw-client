"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Loader2, XCircle } from "lucide-react";

import ErrorState from "@/components/shared/ErrorState";
import StatusBadge from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatPrice } from "@/components/shared/Price";
import { useCart } from "@/components/cart/useCart";
import { verifyCheckoutSession } from "@/lib/api/payments";
import { requireClientToken } from "@/lib/auth-client";
import { shortId } from "@/lib/format";
import { useAsyncData } from "@/lib/use-async-data";

/**
 * Stripe sends the buyer back here with a session id. That id proves nothing on
 * its own, so the backend is asked what actually happened and only its answer
 * is shown. Nothing is called successful because of a URL parameter.
 */
export default function CheckoutResult() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");

  const { clear } = useCart();

  const { data, error, loading, reload } = useAsyncData(
    `verify:${sessionId ?? "none"}`,
    async () => {
      if (!sessionId) {
        throw new Error(
          "No Stripe session was provided, so this payment cannot be confirmed."
        );
      }

      return verifyCheckoutSession(sessionId, await requireClientToken());
    }
  );

  const succeeded = data?.status === "succeeded";

  // The cart is only emptied once the backend confirms the payment. Both
  // dependencies are stable, so this runs once per confirmed checkout.
  useEffect(() => {
    if (succeeded) clear();
  }, [succeeded, clear]);

  if (loading) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
          <Loader2 className="size-7 animate-spin text-primary" />

          <h1 className="text-lg font-semibold text-foreground">
            Confirming your payment
          </h1>

          <p className="max-w-sm text-sm text-muted-foreground">
            We are checking with the Bechedaw server before confirming
            anything. This only takes a moment.
          </p>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <div className="space-y-4">
        <ErrorState
          title="We could not confirm this payment"
          message={error}
          onRetry={reload}
        />

        <p className="text-center text-sm text-muted-foreground">
          If money left your account, do not pay again --{" "}
          <Link
            href="/contact"
            className="font-medium text-primary hover:underline"
          >
            contact support
          </Link>{" "}
          and we will sort it out.
        </p>
      </div>
    );
  }

  if (!succeeded) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
          <div className="flex size-14 items-center justify-center rounded-full bg-destructive/10 dark:bg-destructive/20">
            <XCircle className="size-7 text-destructive" />
          </div>

          <h1 className="text-lg font-semibold text-foreground">
            This payment did not complete
          </h1>

          <StatusBadge status={data?.status ?? "failed"} />

          <p className="max-w-sm text-sm text-muted-foreground">
            {data?.message ??
              "Stripe reported that the payment was not successful. Your cart has been kept so you can try again."}
          </p>

          <div className="mt-2 flex flex-col gap-3 sm:flex-row">
            <Button render={<Link href="/checkout" />}>Back to Cart</Button>

            <Button variant="outline" render={<Link href="/contact" />}>
              Contact Support
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
        <div className="flex size-14 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-500/20">
          <CheckCircle2 className="size-7 text-emerald-600 dark:text-emerald-400" />
        </div>

        <h1 className="text-2xl font-bold text-foreground">
          Payment confirmed
        </h1>

        <p className="max-w-sm text-sm text-muted-foreground">
          Thank you. The Bechedaw server has confirmed your payment with
          Stripe and your order is on its way.
        </p>

        <dl className="mt-2 w-full max-w-xs space-y-2 rounded-lg bg-muted p-4 text-sm">
          {data?.order?._id ? (
            <div className="flex items-center justify-between">
              <dt className="text-muted-foreground">Order</dt>
              <dd className="font-mono text-xs text-foreground">
                {shortId(data.order._id)}
              </dd>
            </div>
          ) : null}

          {typeof data?.amount === "number" ? (
            <div className="flex items-center justify-between">
              <dt className="text-muted-foreground">Paid</dt>
              <dd className="font-semibold text-foreground">
                {formatPrice(data.amount)}
              </dd>
            </div>
          ) : null}

          {data?.order?.status ? (
            <div className="flex items-center justify-between">
              <dt className="text-muted-foreground">Status</dt>
              <dd>
                <StatusBadge status={data.order.status} />
              </dd>
            </div>
          ) : null}
        </dl>

        <div className="mt-2 flex flex-col gap-3 sm:flex-row">
          <Button
            render={
              <Link
                href={
                  data?.order?._id
                    ? `/dashboard/user/orders/${data.order._id}`
                    : "/dashboard/user/orders"
                }
              />
            }
          >
            View Your Order
          </Button>

          <Button variant="outline" render={<Link href="/listings" />}>
            Keep Shopping
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
