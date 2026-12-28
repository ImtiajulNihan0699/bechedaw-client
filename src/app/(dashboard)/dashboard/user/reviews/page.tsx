"use client";

import { Star } from "lucide-react";

import ReviewCard from "@/components/reviews/ReviewCard";
import ButtonLink from "@/components/shared/ButtonLink";
import EmptyState from "@/components/shared/EmptyState";
import ErrorState from "@/components/shared/ErrorState";
import PageHeader from "@/components/shared/PageHeader";
import { TableSkeleton } from "@/components/shared/Skeletons";
import { fetchMyReviews } from "@/lib/api/reviews";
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
            <ButtonLink href="/dashboard/user/orders">
              View Your Orders
            </ButtonLink>
          }
        />
      ) : (
        <ul className="space-y-4">
          {reviews.map((review) => (
            <li key={review._id}>
              <ReviewCard review={review} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
