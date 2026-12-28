import type { Metadata } from "next";
import { Suspense } from "react";

import ListingsBrowser from "@/components/listings/ListingsBrowser";
import { ListingGridSkeleton } from "@/components/shared/Skeletons";

export const metadata: Metadata = {
  title: "Browse Listings | Bechedaw",
  description:
    "Search, filter and sort everything the Bechedaw community is selling right now.",
};

export default function ListingsPage() {
  return (
    <div className="bg-background text-foreground">
      <section className="border-b border-border bg-brand-warm py-10 dark:bg-card">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold text-foreground">
            Browse Listings
          </h1>

          <p className="mt-2 text-sm text-muted-foreground">
            Everything the community is selling, newest first.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* The browser reads the URL for its filters, so it streams in behind
            this boundary rather than blocking the page shell. */}
        <Suspense fallback={<ListingGridSkeleton />}>
          <ListingsBrowser />
        </Suspense>
      </section>
    </div>
  );
}
