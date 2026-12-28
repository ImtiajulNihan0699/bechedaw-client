import Image from "next/image";
import Link from "next/link";
import { MapPin } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import StarRating from "@/components/shared/StarRating";
import StatusBadge from "@/components/shared/StatusBadge";
import { formatPrice } from "@/components/shared/Price";
import { listingAvailability } from "@/lib/listing-availability";
import type { Listing, RatingSummary } from "@/types";

export default function ListingCard({
  listing,
  summary,
}: {
  listing: Listing;
  /** Undefined while ratings are still loading, so nothing is claimed early. */
  summary?: RatingSummary | null;
}) {
  const image = listing.images?.[0];
  const availability = listingAvailability(listing);

  return (
    <Card className="group overflow-hidden p-0 transition-shadow hover:shadow-md">
      <Link href={`/listings/${listing._id}`} className="block">
        <div className="relative aspect-4/3 w-full overflow-hidden bg-muted">
          {image ? (
            <Image
              src={image}
              alt={listing.title}
              fill
              sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
              className="object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
              No photo
            </div>
          )}

          {/* Sold-out items stay in the results, clearly marked. */}
          {availability !== "available" ? (
            <div className="absolute left-2 top-2">
              <StatusBadge status={availability} />
            </div>
          ) : null}
        </div>
      </Link>

      <CardContent className="space-y-2 p-4">
        <Link href={`/listings/${listing._id}`}>
          <h3 className="line-clamp-2 text-sm font-semibold text-foreground transition-colors group-hover:text-primary">
            {listing.title}
          </h3>
        </Link>

        <p className="text-lg font-bold text-primary">
          {formatPrice(listing.price)}
        </p>

        {summary ? (
          summary.totalReviews > 0 ? (
            <Link
              href={`/listings/${listing._id}#reviews`}
              className="flex items-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-primary"
            >
              <StarRating
                rating={summary.averageRating}
                size="sm"
                className="gap-0"
              />
              <span className="font-medium text-foreground">
                {summary.averageRating.toFixed(1)}
              </span>
              <span>
                ({summary.totalReviews}{" "}
                {summary.totalReviews === 1 ? "review" : "reviews"})
              </span>
            </Link>
          ) : (
            <p className="text-xs text-muted-foreground">No reviews yet</p>
          )
        ) : null}

        <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
          <span className="truncate">
            {listing.category?.name ?? "Uncategorised"}
          </span>

          {listing.location ? (
            <span className="flex shrink-0 items-center gap-1">
              <MapPin className="size-3" />
              <span className="truncate">{listing.location}</span>
            </span>
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
}
