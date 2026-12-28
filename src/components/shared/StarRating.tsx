import { Star } from "lucide-react";

import { cn } from "cn";

export default function StarRating({
  rating,
  className,
}: {
  rating: number;
  className?: string;
}) {
  const rounded = Math.round(rating);

  return (
    <span
      className={cn("inline-flex items-center gap-0.5", className)}
      aria-label={`${rating} out of 5 stars`}
    >
      {Array.from({ length: 5 }).map((_, index) => (
        <Star
          key={index}
          aria-hidden
          className={cn(
            "size-4",
            index < rounded
              ? "fill-accent text-accent"
              : "text-muted-foreground/40"
          )}
        />
      ))}
    </span>
  );
}
