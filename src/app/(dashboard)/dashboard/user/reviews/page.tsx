"use client";

import { Star } from "lucide-react";

import ReviewCard from "@/components/reviews/ReviewCard";
import ButtonLink from "@/components/shared/ButtonLink";
import EmptyState from "@/components/shared/EmptyState";
import ErrorState from "@/components/shared/ErrorState";
import PageHeader from "@/components/shared/PageHeader";
import { TableSkeleton } from "@/components/shared/Skeletons";
import { fetchMyOrders } from "@/lib/api/orders";
import { fetchMyReviews } from "@/lib/api/reviews";
import { requireClientToken } from "@/lib/auth-client";
import { contextForReview, loadReviewContexts } from "@/lib/review-context";
import { useAsyncData } from "@/lib/use-async-data";

export default function UserReviewsPage() {
  const { data, error, loading, reload } = useAsyncData(
    "my-reviews",
    async () => {
      const token = await requireClientToken();

      const [reviews, orders] = await Promise.all([
        fetchMyReviews(token),
        fetchMyOrders(token),
      ]);

      /**
       * An order keeps a snapshot of what was bought, so it still has the
       * product name after the listing has sold out or been withdrawn. That is
       * the common case here: a review only exists once an order completed.
       */
      const fallbackTitles: Record<string, string> = {};

      for (const order of orders) {
        if (order.listingId && order.listingTitle) {
          fallbackTitles[order.listingId] = order.listingTitle;
        }
      }

      const contexts = await loadReviewContexts(reviews, {
        token,
        fallbackTitles,
      });

      return { reviews, contexts };
    }
  );

  const reviews = data?.reviews ?? [];
  const contexts = data?.contexts ?? {};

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
              <ReviewCard
                review={review}
                context={contextForReview(review, contexts)}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
