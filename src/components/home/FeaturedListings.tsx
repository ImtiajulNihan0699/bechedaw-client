"use client";

import Link from "next/link";
import { ArrowRight, PackageOpen } from "lucide-react";

import ButtonLink from "@/components/shared/ButtonLink";
import ErrorState from "@/components/shared/ErrorState";
import ListingCard from "@/components/shared/ListingCard";
import { ListingCardSkeleton } from "@/components/shared/Skeletons";
import { fetchFeaturedListings } from "@/lib/api/listings";
import { useAsyncData } from "@/lib/use-async-data";
import { useRatingSummaries } from "@/lib/use-rating-summaries";

export default function FeaturedListings() {
  const { data, error, loading, reload } = useAsyncData(
    "featured-listings",
    () => fetchFeaturedListings(4)
  );

  const listings = data ?? [];
  const summaries = useRatingSummaries(listings);

  return (
    <section className="bg-background py-20 text-foreground sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-primary">
              Discover great deals
            </p>

            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
              Featured Listings
            </h2>

            <p className="mt-3 max-w-xl text-muted-foreground">
              Explore interesting finds from our community marketplace.
            </p>
          </div>

          <Link
            href="/listings"
            className="inline-flex items-center gap-2 font-semibold text-primary transition-colors hover:text-foreground focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            View all listings
            <ArrowRight className="size-4" />
          </Link>
        </div>

        <div className="mt-10">
          {loading ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, index) => (
                <ListingCardSkeleton key={index} />
              ))}
            </div>
          ) : error ? (
            <ErrorState
              title="Listings could not be loaded"
              message={error}
              onRetry={reload}
            />
          ) : listings.length === 0 ? (
            <div className="flex flex-col items-center rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center">
              <div className="mb-4 flex size-12 items-center justify-center rounded-full bg-muted">
                <PackageOpen className="size-6 text-muted-foreground" />
              </div>

              <h3 className="text-base font-semibold text-foreground">
                Nothing listed yet
              </h3>

              <p className="mt-1 max-w-md text-sm text-muted-foreground">
                Be the first to sell something on Bechedaw, or check back soon
                as the community adds items.
              </p>

              <ButtonLink
                className="mt-5"
                href="/dashboard/user/become-seller"
              >
                Become a Seller
              </ButtonLink>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {listings.map((listing) => (
                <ListingCard
                  key={listing._id}
                  listing={listing}
                  summary={summaries[listing._id]}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
