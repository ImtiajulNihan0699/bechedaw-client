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
import { formatPrice } from "@/components/shared/Price";
import { fetchOrder } from "@/lib/api/orders";
import { formatDateTime, shortId } from "@/lib/format";
import { requireClientToken } from "@/lib/auth-client";
import { useAsyncData } from "@/lib/use-async-data";
import type { OrderItem } from "@/types";

export default function OrderDetail({ id }: { id: string }) {
  const { data, error, loading, reload } = useAsyncData(
    `order:${id}`,
    async () => fetchOrder(id, await requireClientToken())
  );

  const [reviewing, setReviewing] = useState<OrderItem | null>(null);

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
  const canReview = order.status === "completed" || order.status === "paid";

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
            <p className="flex items-center gap-1 text-sm font-medium text-foreground">
              <MapPin className="size-3.5 shrink-0 text-muted-foreground" />
              <span className="truncate">
                {order.shippingAddress ?? "Not provided"}
              </span>
            </p>
          </div>
        </CardContent>
      </Card>

      <section className="space-y-3">
        <h3 className="text-lg font-semibold text-foreground">Items</h3>

        <ul className="space-y-3">
          {(order.items ?? []).map((item) => (
            <li
              key={item.listingId}
              className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4 sm:flex-row sm:items-center"
            >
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
                  className="text-sm font-semibold text-foreground hover:text-primary hover:underline"
                >
                  {item.title}
                </Link>

                <p className="mt-1 text-sm text-muted-foreground">
                  {formatPrice(item.price)} x {item.quantity}
                </p>
              </div>

              {canReview ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setReviewing(item)}
                >
                  <Star className="size-3.5" />
                  Review
                </Button>
              ) : null}
            </li>
          ))}
        </ul>
      </section>

      {reviewing ? (
        <ReviewDialog
          open
          onOpenChange={(open) => {
            if (!open) setReviewing(null);
          }}
          listingId={reviewing.listingId}
          listingTitle={reviewing.title}
        />
      ) : null}
    </div>
  );
}
