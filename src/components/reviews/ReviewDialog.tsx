"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "cn";
import { createReview } from "@/lib/api/reviews";
import { getErrorMessage } from "@/lib/api-client";
import { requireClientToken } from "@/lib/auth-client";

export default function ReviewDialog({
  open,
  onOpenChange,
  orderId,
  listingTitle,
  onSubmitted,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Reviews are tied to the order that proves the purchase. */
  orderId: string;
  listingTitle: string;
  onSubmitted?: () => void;
}) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit() {
    if (rating < 1) {
      toast.error("Please choose a rating from 1 to 5 stars.");
      return;
    }

    if (comment.trim().length < 10) {
      toast.error("Please write at least 10 characters.");
      return;
    }

    setSubmitting(true);

    try {
      const token = await requireClientToken();

      await createReview(
        { orderId, rating, comment: comment.trim() },
        token
      );

      toast.success("Thanks! Your review has been posted.");

      setRating(0);
      setComment("");
      onOpenChange(false);
      onSubmitted?.();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Write a review</DialogTitle>
          <DialogDescription className="line-clamp-2">
            How was {listingTitle}?
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Your rating</Label>

            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setRating(value)}
                  aria-label={`${value} star${value > 1 ? "s" : ""}`}
                  aria-pressed={rating === value}
                  className="rounded-md p-1 transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Star
                    className={cn(
                      "size-6",
                      value <= rating
                        ? "fill-accent text-accent"
                        : "text-muted-foreground/40"
                    )}
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="review-comment">Your review</Label>
            <Textarea
              id="review-comment"
              rows={4}
              value={comment}
              onChange={(event) => setComment(event.target.value)}
              placeholder="Tell other buyers what the item was like..."
              className="text-foreground"
            />
          </div>
        </div>

        <DialogFooter>
          <DialogClose render={<Button variant="outline" disabled={submitting} />}>
            Cancel
          </DialogClose>

          <Button onClick={handleSubmit} disabled={submitting}>
            {submitting ? "Posting..." : "Post Review"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
