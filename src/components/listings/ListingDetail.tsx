"use client";

import Image from "next/image";
import Link from "next/link";
import { CalendarDays, MapPin, Tag, User } from "lucide-react";

import ListingActions from "@/components/listings/ListingActions";
import ButtonLink from "@/components/shared/ButtonLink";
import ErrorState from "@/components/shared/ErrorState";
import ListingGallery from "@/components/listings/ListingGallery";
import ListingReviews from "@/components/reviews/ListingReviews";
import StatusBadge from "@/components/shared/StatusBadge";
import { formatPrice } from "@/components/shared/Price";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchListing } from "@/lib/api/listings";
import { listingAvailability } from "@/lib/listing-availability";
import { formatCondition, formatDate } from "@/lib/format";
import { useAsyncData } from "@/lib/use-async-data";

function DetailSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
      <Skeleton className="aspect-4/3 w-full rounded-xl" />

      <div className="space-y-4">
        <Skeleton className="h-8 w-3/4" />
        <Skeleton className="h-10 w-40" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="h-10 w-48" />
      </div>
    </div>
  );
}

export default function ListingDetail({ id }: { id: string }) {
  const { data, error, loading, reload } = useAsyncData(`listing:${id}`, () =>
    fetchListing(id)
  );

  if (loading) return <DetailSkeleton />;

  if (error || !data) {
    return (
      <ErrorState
        title="This listing could not be loaded"
        message={
          error ?? "We could not find this listing. It may have been removed."
        }
        onRetry={reload}
      />
    );
  }

  const listing = data;

  // Stock and moderation together, so a sold-out item never reads "Available".
  const availability = listingAvailability(listing);

  return (
    <div className="space-y-12">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        <ListingGallery
          images={listing.images ?? []}
          title={listing.title}
        />

        <div className="space-y-5">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={availability} />

              {listing.category ? (
                <Link
                  href={`/listings?category=${listing.category._id}`}
                  className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                >
                  <Tag className="size-3" />
                  {listing.category.name}
                </Link>
              ) : null}
            </div>

            <h1 className="text-2xl font-bold text-foreground sm:text-3xl">
              {listing.title}
            </h1>

            <p className="text-3xl font-bold text-primary">
              {formatPrice(listing.price)}
            </p>
          </div>

          <dl className="grid grid-cols-2 gap-3 rounded-xl border border-border bg-card p-4 text-sm">
            <div>
              <dt className="text-xs text-muted-foreground">Condition</dt>
              <dd className="font-medium text-foreground">
                {formatCondition(listing.condition)}
              </dd>
            </div>

            <div>
              <dt className="text-xs text-muted-foreground">Listed</dt>
              <dd className="flex items-center gap-1 font-medium text-foreground">
                <CalendarDays className="size-3.5 text-muted-foreground" />
                {formatDate(listing.createdAt)}
              </dd>
            </div>

            <div>
              <dt className="text-xs text-muted-foreground">Available</dt>
              <dd className="font-medium text-foreground">
                {listing.quantity > 0
                  ? `${listing.quantity} in stock`
                  : "Out of stock"}
              </dd>
            </div>

            {listing.location ? (
              <div className="col-span-2">
                <dt className="text-xs text-muted-foreground">Location</dt>
                <dd className="flex items-center gap-1 font-medium text-foreground">
                  <MapPin className="size-3.5 text-muted-foreground" />
                  {listing.location}
                </dd>
              </div>
            ) : null}
          </dl>

          <div className="space-y-2">
            <h2 className="text-sm font-semibold text-foreground">
              Description
            </h2>

            <p className="text-sm whitespace-pre-line text-muted-foreground">
              {listing.description}
            </p>
          </div>

          <Card>
            <CardContent className="flex items-center gap-3">
              {listing.seller?.image ? (
                <Image
                  src={listing.seller.image}
                  alt={listing.seller.name ?? "Seller"}
                  width={44}
                  height={44}
                  className="size-11 rounded-full object-cover"
                />
              ) : (
                <div className="flex size-11 items-center justify-center rounded-full bg-primary/10 text-primary dark:bg-primary/20">
                  <User className="size-5" />
                </div>
              )}

              <div className="min-w-0">
                <p className="text-xs text-muted-foreground">Sold by</p>
                <p className="truncate text-sm font-semibold text-foreground">
                  {listing.seller?.shopName ??
                    listing.seller?.name ??
                    "A Bechedaw seller"}
                </p>
              </div>
            </CardContent>
          </Card>

          <ListingActions listing={listing} />

          <ButtonLink
            variant="ghost"
            className="w-full"
            href="/contact"
          >
            Contact Support
          </ButtonLink>
        </div>
      </div>

      <section id="reviews" className="scroll-mt-24 space-y-4">
        <h2 className="text-xl font-bold text-foreground">Reviews</h2>
        <ListingReviews listingId={listing._id} />
      </section>
    </div>
  );
}
