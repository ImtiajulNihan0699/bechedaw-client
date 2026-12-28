"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ChevronLeft, MapPin, Star } from "lucide-react";

import ErrorState from "@/components/shared/ErrorState";
import PageHeader from "@/components/shared/PageHeader";
import ReviewDialog from "@/components/reviews/ReviewDialog";
import StatusBadge from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { formatPrice } from "@/components/shared/Price";
import { fetchOrder } from "@/lib/api/orders";
import { createCheckoutSession } from "@/lib/api/payments";
import { getErrorMessage } from "@/lib/api-client";
import { formatDateTime, shortId } from "@/lib/format";
import { requireClientToken } from "@/lib/auth-client";
import { useAsyncData } from "@/lib/use-async-data";

/** One order covers exactly one listing, as the Bechedaw server models it. */
export default function OrderDetail({ id }: { id: string }) {
  const { data, error, loading, reload } = useAsyncData(
    `order:${id}`,
    async () => fetchOrder(id, await requireClientToken())
  );

  const [reviewing, setReviewing] = useState(false);
  const [paying, setPaying] = useState(false);

  /** Starts a fresh Stripe Checkout Session for an order still unpaid. */
  async function handlePay(orderId: string) {
    setPaying(true);

    try {
      const token = await requireClientToken();
      const session = await createCheckoutSession(orderId, token);

      if (!session?.url) {
        throw new Error(
          "The server did not return a Stripe Checkout URL for this order."
        );
      }

      window.location.assign(session.url);
    } catch (cause) {
      toast.error(getErrorMessage(cause));
      setPaying(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-28 w-full rounded-xl" />
        <Skeleton className="h-40 w-full rounded-xl" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <ErrorState
        title="This order could not be loaded"
        message={error ?? "We could not find this order."}
        onRetry={reload}
      />
    );
  }

  const order = data;
  const address = order.shippingAddress;

  // The backend only accepts a review for an order that is paid and completed.
  const canReview =
    order.status === "completed" && order.paymentStatus === "paid";

  return (
    <div className="space-y-6">
      <Link
        href="/dashboard/user/orders"
        className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
      >
        <ChevronLeft className="size-4" />
        Back to orders
      </Link>

      <PageHeader
        title={`Order ${shortId(order._id)}`}
        description={`Placed ${formatDateTime(order.createdAt)}`}
        action={<StatusBadge status={order.status} />}
      />

      <Card>
        <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <p className="text-xs text-muted-foreground">Order total</p>
            <p className="text-lg font-bold text-foreground">
              {formatPrice(order.totalAmount)}
            </p>
          </div>

          <div>
            <p className="text-xs text-muted-foreground">Payment</p>
            <StatusBadge status={order.paymentStatus ?? "unpaid"} />
          </div>

          <div className="min-w-0">
            <p className="text-xs text-muted-foreground">Shipping to</p>
            <p className="flex items-start gap-1 text-sm font-medium text-foreground">
              <MapPin className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" />
              <span>
                {address
                  ? [
                      address.fullName,
                      address.addressLine,
                      address.city,
                      address.postalCode,
                    ]
                      .filter(Boolean)
                      .join(", ")
                  : "Not provided"}
              </span>
            </p>
          </div>
        </CardContent>
      </Card>

      {order.status === "pending_payment" ? (
        <Card>
          <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted-foreground">
              This order has not been paid yet. Nothing is reserved until the
              payment goes through.
            </p>

            <Button disabled={paying} onClick={() => handlePay(order._id)}>
              {paying ? "Taking you to Stripe..." : "Pay Now"}
            </Button>
          </CardContent>
        </Card>
      ) : null}

      {address?.note ? (
        <Card>
          <CardContent>
            <p className="text-xs text-muted-foreground">Delivery note</p>
            <p className="mt-1 text-sm whitespace-pre-line text-foreground">
              {address.note}
            </p>
          </CardContent>
        </Card>
      ) : null}

      <section className="space-y-3">
        <h3 className="text-lg font-semibold text-foreground">Item</h3>

        <div className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4 sm:flex-row sm:items-center">
          <div className="relative size-20 shrink-0 overflow-hidden rounded-lg bg-muted">
            {order.listingImage ? (
              <Image
                src={order.listingImage}
                alt={order.listingTitle}
                fill
                sizes="80px"
                className="object-cover"
              />
            ) : null}
          </div>

          <div className="min-w-0 flex-1">
            <Link
              href={`/listings/${order.listingId}`}
              className="text-sm font-semibold text-foreground hover:text-primary hover:underline"
            >
              {order.listingTitle}
            </Link>

            <p className="mt-1 text-sm text-muted-foreground">
              {formatPrice(order.unitPrice)} x {order.quantity}
            </p>
          </div>

          {canReview ? (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setReviewing(true)}
            >
              <Star className="size-3.5" />
              Review
            </Button>
          ) : null}
        </div>

        {!canReview ? (
          <p className="text-xs text-muted-foreground">
            You can review this item once the order is paid and marked
            completed.
          </p>
        ) : null}
      </section>

      <ReviewDialog
        open={reviewing}
        onOpenChange={setReviewing}
        orderId={order._id}
        listingTitle={order.listingTitle}
        onSubmitted={reload}
      />
    </div>
  );
}
