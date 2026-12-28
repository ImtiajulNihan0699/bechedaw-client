"use client";

import { MessageSquare } from "lucide-react";

import EmptyState from "@/components/shared/EmptyState";
import ErrorState from "@/components/shared/ErrorState";
import StarRating from "@/components/shared/StarRating";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchListingReviews } from "@/lib/api/reviews";
import { useAsyncData } from "@/lib/use-async-data";
import { formatDate } from "@/lib/format";

export default function ListingReviews({ listingId }: { listingId: string }) {
  const { data, error, loading, reload } = useAsyncData(
    `reviews:${listingId}`,
    () => fetchListingReviews(listingId)
  );

  if (loading) {
    return (
      <div className="space-y-4">
        {[0, 1].map((index) => (
          <div
            key={index}
            className="space-y-2 rounded-xl border border-border bg-card p-4"
          >
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-3 w-2/3" />
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <ErrorState
        title="Reviews could not be loaded"
        message={error}
        onRetry={reload}
      />
    );
  }

  const reviews = data ?? [];

  if (reviews.length === 0) {
    return (
      <EmptyState
        icon={MessageSquare}
        title="No reviews yet"
        description="Once someone buys this item they can leave the first review."
      />
    );
  }

  return (
    <ul className="space-y-4">
      {reviews.map((review) => (
        <li
          key={review._id}
          className="rounded-xl border border-border bg-card p-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-semibold text-foreground">
              {review.authorName ?? "Bechedaw buyer"}
            </p>

            <span className="text-xs text-muted-foreground">
              {formatDate(review.createdAt)}
            </span>
          </div>

          <StarRating rating={review.rating} className="mt-1.5" />

          <p className="mt-2 text-sm text-muted-foreground">
            {review.comment}
          </p>
        </li>
      ))}
    </ul>
  );
}
