"use client";

import Link from "next/link";
import { Star } from "lucide-react";

import EmptyState from "@/components/shared/EmptyState";
import ErrorState from "@/components/shared/ErrorState";
import PageHeader from "@/components/shared/PageHeader";
import StarRating from "@/components/shared/StarRating";
import StatusBadge from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { TableSkeleton } from "@/components/shared/Skeletons";
import { fetchMyReviews } from "@/lib/api/reviews";
import { formatDate } from "@/lib/format";
import { requireClientToken } from "@/lib/auth-client";
import { useAsyncData } from "@/lib/use-async-data";

export default function UserReviewsPage() {
  const { data, error, loading, reload } = useAsyncData(
    "my-reviews",
    async () => fetchMyReviews(await requireClientToken())
  );

  const reviews = data ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Your Reviews"
        description="Reviews you have written for items you bought."
      />

      {loading ? (
        <TableSkeleton rows={3} columns={3} />
      ) : error ? (
        <ErrorState
          title="Your reviews could not be loaded"
          message={error}
          onRetry={reload}
        />
      ) : reviews.length === 0 ? (
        <EmptyState
          icon={Star}
          title="You have not written any reviews"
          description="After an order is complete you can review what you bought from the order page."
          action={
            <Button render={<Link href="/dashboard/user/orders" />}>
              View Your Orders
            </Button>
          }
        />
      ) : (
        <ul className="space-y-4">
          {reviews.map((review) => (
            <li key={review._id}>
              <Card>
                <CardContent className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    {review.listingId ? (
                      <Link
                        href={`/listings/${review.listingId}`}
                        className="text-sm font-semibold text-foreground hover:text-primary hover:underline"
                      >
                        {review.listing?.title ?? "View listing"}
                      </Link>
                    ) : (
                      <span className="text-sm font-semibold text-foreground">
                        {review.listing?.title ?? "Listing"}
                      </span>
                    )}

                    <div className="flex items-center gap-2">
                      {review.status ? (
                        <StatusBadge status={review.status} />
                      ) : null}

                      <span className="text-xs text-muted-foreground">
                        {formatDate(review.createdAt)}
                      </span>
                    </div>
                  </div>

                  <StarRating rating={review.rating} />

                  <p className="text-sm text-muted-foreground">
                    {review.comment}
                  </p>
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
