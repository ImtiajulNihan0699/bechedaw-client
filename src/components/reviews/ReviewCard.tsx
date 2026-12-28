import Link from "next/link";

import StarRating from "@/components/shared/StarRating";
import StatusBadge from "@/components/shared/StatusBadge";
import { Card, CardContent } from "@/components/ui/card";
import { formatDate } from "@/lib/format";
import type { Review } from "@/types";

/**
 * One review, shown the same way everywhere.
 *
 * The backend attaches the product reviewed, who sold it and who wrote it to
 * every review it lists. Any of the three is null when that record has been
 * deleted, and that is said plainly rather than left blank or guessed at.
 */
export default function ReviewCard({
  review,
  showReviewer = false,
  actions,
}: {
  review: Review;
  /** On the admin and seller views; a buyer already knows who wrote it. */
  showReviewer?: boolean;
  /** Moderation controls, rendered under a divider. */
  actions?: React.ReactNode;
}) {
  const title = review.listing?.title ?? null;
  const sellerName = review.seller?.shopName || review.seller?.name || null;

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
              {sellerName
                ? `Sold by ${sellerName}`
                : "Seller information unavailable"}
            </p>

            {showReviewer ? (
              <p className="text-xs text-muted-foreground">
                Reviewed by {review.reviewer?.name ?? "a Bechedaw buyer"}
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
