import { Suspense } from "react";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";

import ListingsBrowser from "@/components/listings/ListingsBrowser";
import { ListingGridSkeleton } from "@/components/shared/Skeletons";

/**
 * Reading `params` is a request-time read, so it happens inside the boundary
 * below rather than at the top of the page. That keeps the heading and the
 * back link in the static shell.
 */
async function CategoryListings({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <ListingsBrowser lockedCategoryId={id} />;
}

export default function CategoryListingsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <div className="bg-background text-foreground">
      <section className="border-b border-border bg-brand-warm py-10 dark:bg-card">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Link
            href="/categories"
            className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
          >
            <ChevronLeft className="size-4" />
            All categories
          </Link>

          <h1 className="mt-3 text-3xl font-bold text-foreground">
            Listings in this category
          </h1>

          <p className="mt-2 text-sm text-muted-foreground">
            Search and sort within this category.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Suspense fallback={<ListingGridSkeleton />}>
          <CategoryListings params={params} />
        </Suspense>
      </section>
    </div>
  );
}
