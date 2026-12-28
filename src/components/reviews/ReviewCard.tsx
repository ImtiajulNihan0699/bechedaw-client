import Link from "next/link";

import StarRating from "@/components/shared/StarRating";
import StatusBadge from "@/components/shared/StatusBadge";
import { Card, CardContent } from "@/components/ui/card";
import { formatDate } from "@/lib/format";
import type { ReviewContext } from "@/lib/review-context";
import type { Review } from "@/types";

/**
 * One review, shown the same way everywhere.
 *
 * The product name and the seller's name are not part of a review document, so
 * they arrive separately in `context`. Either may be missing -- a withdrawn or
 * deleted listing cannot be read back -- and that is said plainly rather than
 * left blank or guessed at.
 */
export default function ReviewCard({
  review,
  context,
  reviewerName,
  actions,
}: {
  review: Review;
  context: ReviewContext;
  /** Shown on the admin and seller views; omitted on a buyer's own reviews. */
  reviewerName?: string | null;
  /** Moderation controls, rendered under a divider. */
  actions?: React.ReactNode;
}) {
  const title = context.listingTitle;

  return (
    <Card>
      <CardContent className="space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 space-y-0.5">
            {review.listingId ? (
              <Link
                href={`/listings/${review.listingId}`}
                className="block text-sm font-semibold text-foreground hover:text-primary hover:underline"
              >
                {title ?? "View listing"}
              </Link>
            ) : (
              <p className="text-sm font-semibold text-foreground">
                {title ?? "Listing no longer available"}
              </p>
            )}

            <p className="text-xs text-muted-foreground">
              {context.sellerName
                ? `Sold by ${context.sellerName}`
                : "Seller information unavailable"}
            </p>

            {reviewerName ? (
              <p className="text-xs text-muted-foreground">
                Reviewed by {reviewerName}
              </p>
            ) : null}
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {review.status ? <StatusBadge status={review.status} /> : null}

            <span className="text-xs text-muted-foreground">
              {formatDate(review.createdAt)}
            </span>
          </div>
        </div>

        <StarRating rating={review.rating} />

        <p className="text-sm text-muted-foreground">{review.comment}</p>

        {actions ? (
          <div className="flex flex-wrap items-center gap-2 border-t border-border pt-3">
            {actions}
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
