"use client";

import { Star } from "lucide-react";

import ReviewCard from "@/components/reviews/ReviewCard";
import ButtonLink from "@/components/shared/ButtonLink";
import EmptyState from "@/components/shared/EmptyState";
import ErrorState from "@/components/shared/ErrorState";
import PageHeader from "@/components/shared/PageHeader";
import StarRating from "@/components/shared/StarRating";
import { Card, CardContent } from "@/components/ui/card";
import { TableSkeleton } from "@/components/shared/Skeletons";
import { fetchSellerRatingSummary, fetchSellerReviews } from "@/lib/api/reviews";
import { fetchMyProfile } from "@/lib/api/users";
import { requireClientToken } from "@/lib/auth-client";
import { contextForReview, loadReviewContexts } from "@/lib/review-context";
import { useAsyncData } from "@/lib/use-async-data";

export default function SellerReviewsPage() {
  const { data, error, loading, reload } = useAsyncData(
    "seller-reviews",
    async () => {
      const token = await requireClientToken();

      // The seller's own id comes from their profile record.
      const profile = await fetchMyProfile(token);

      const [reviews, summary] = await Promise.all([
        fetchSellerReviews(profile._id),
        fetchSellerRatingSummary(profile._id),
      ]);

      // The seller owns these listings, so they resolve even when sold out.
      const contexts = await loadReviewContexts(reviews, { token });

      return { reviews, summary, contexts };
    }
  );

  const reviews = data?.reviews ?? [];
  const contexts = data?.contexts ?? {};
  const summary = data?.summary ?? null;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Your Reviews"
        description="What buyers have written about the items you sold."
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
          title="No reviews yet"
          description="Buyers can review an item once their order is paid and completed."
          action={
            <ButtonLink href="/dashboard/seller/listings">
              View Your Listings
            </ButtonLink>
          }
        />
      ) : (
        <>
          {summary && summary.totalReviews > 0 ? (
            <Card>
              <CardContent className="flex flex-wrap items-center gap-3">
                <p className="text-2xl font-bold text-foreground">
                  {summary.averageRating.toFixed(1)}
                </p>

                <div>
                  <StarRating rating={summary.averageRating} />
                  <p className="mt-1 text-xs text-muted-foreground">
                    {summary.totalReviews}{" "}
                    {summary.totalReviews === 1 ? "review" : "reviews"} across
                    your listings
                  </p>
                </div>
              </CardContent>
            </Card>
          ) : null}

          <ul className="space-y-4">
            {reviews.map((review) => (
              <li key={review._id}>
                <ReviewCard
                  review={review}
                  context={contextForReview(review, contexts)}
                  reviewerName={review.reviewer?.name ?? "Bechedaw buyer"}
                />
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
