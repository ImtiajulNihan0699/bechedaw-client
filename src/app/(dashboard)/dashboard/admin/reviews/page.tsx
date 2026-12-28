"use client";

import { useState } from "react";
import { Eye, EyeOff, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";

import ReviewCard from "@/components/reviews/ReviewCard";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import EmptyState from "@/components/shared/EmptyState";
import ErrorState from "@/components/shared/ErrorState";
import PageHeader from "@/components/shared/PageHeader";
import { Button } from "@/components/ui/button";
import { TableSkeleton } from "@/components/shared/Skeletons";
import {
  deleteReview,
  fetchAllReviews,
  moderateReview,
} from "@/lib/api/reviews";
import { getErrorMessage } from "@/lib/api-client";
import { requireClientToken } from "@/lib/auth-client";
import { contextForReview, loadReviewContexts } from "@/lib/review-context";
import { useAsyncData } from "@/lib/use-async-data";
import type { Review } from "@/types";

export default function AdminReviewsPage() {
  const { data, error, loading, reload } = useAsyncData(
    "admin-reviews",
    async () => {
      const token = await requireClientToken();
      const reviews = await fetchAllReviews(token);

      // An admin may read any listing, so product and seller names resolve
      // even for listings that are hidden from the public feed.
      const contexts = await loadReviewContexts(reviews, { token });

      return { reviews, contexts };
    }
  );

  const [pendingDelete, setPendingDelete] = useState<Review | null>(null);
  const [working, setWorking] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const reviews = data?.reviews ?? [];
  const contexts = data?.contexts ?? {};

  async function handleVisibility(review: Review) {
    const next = review.status === "hidden" ? "visible" : "hidden";

    setWorking(review._id);

    try {
      const token = await requireClientToken();

      await moderateReview(review._id, next, token);

      toast.success(
        next === "hidden" ? "Review hidden from buyers." : "Review restored."
      );

      reload();
    } catch (cause) {
      toast.error(getErrorMessage(cause));
    } finally {
      setWorking(null);
    }
  }

  async function handleDelete() {
    if (!pendingDelete) return;

    setDeleting(true);

    try {
      const token = await requireClientToken();

      await deleteReview(pendingDelete._id, token);

      toast.success("Review deleted.");
      setPendingDelete(null);
      reload();
    } catch (cause) {
      toast.error(getErrorMessage(cause));
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reviews"
        description="Moderate what buyers have written about listings."
        action={
          <Button variant="outline" onClick={reload} disabled={loading}>
            Refresh
          </Button>
        }
      />

      {loading ? (
        <TableSkeleton rows={4} columns={3} />
      ) : error ? (
        <ErrorState
          title="Reviews could not be loaded"
          message={error}
          onRetry={reload}
        />
      ) : reviews.length === 0 ? (
        <EmptyState
          icon={Star}
          title="No reviews yet"
          description="Reviews written by buyers will appear here for moderation."
        />
      ) : (
        <ul className="space-y-4">
          {reviews.map((review) => (
            <li key={review._id}>
              <ReviewCard
                review={review}
                context={contextForReview(review, contexts)}
                reviewerName={review.reviewer?.name ?? "Bechedaw buyer"}
                actions={
                  <>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={working === review._id}
                      onClick={() => handleVisibility(review)}
                    >
                      {review.status === "hidden" ? (
                        <>
                          <Eye className="size-3.5" />
                          Make Visible
                        </>
                      ) : (
                        <>
                          <EyeOff className="size-3.5" />
                          Hide Review
                        </>
                      )}
                    </Button>

                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => setPendingDelete(review)}
                    >
                      <Trash2 className="size-3.5" />
                      Delete
                    </Button>
                  </>
                }
              />
            </li>
          ))}
        </ul>
      )}

      <ConfirmDialog
        open={pendingDelete !== null}
        onOpenChange={(open) => {
          if (!open) setPendingDelete(null);
        }}
        title="Delete this review?"
        description="The review will be removed from Bechedaw permanently. Hiding it instead keeps a record."
        confirmLabel="Delete Review"
        destructive
        loading={deleting}
        onConfirm={handleDelete}
      />
    </div>
  );
}
