"use client";

import { useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { PackageOpen } from "lucide-react";

import ListingCard from "@/components/shared/ListingCard";
import ListingFilters, {
  type FilterDraft,
} from "@/components/listings/ListingFilters";
import Pagination from "@/components/shared/Pagination";
import EmptyState from "@/components/shared/EmptyState";
import ErrorState from "@/components/shared/ErrorState";
import { ListingGridSkeleton } from "@/components/shared/Skeletons";
import { fetchCategories } from "@/lib/api/categories";
import { fetchListings } from "@/lib/api/listings";
import { useAsyncData } from "@/lib/use-async-data";
import { useRatingSummaries } from "@/lib/use-rating-summaries";
import type { ListingCondition, ListingQuery } from "@/types";

const PAGE_SIZE = 12;

const SORTS = ["oldest", "price_asc", "price_desc", "title_asc"];

function readDraft(params: URLSearchParams): FilterDraft {
  const sort = params.get("sort");

  return {
    search: params.get("search") ?? "",
    category: params.get("category") ?? "",
    minPrice: params.get("minPrice") ?? "",
    maxPrice: params.get("maxPrice") ?? "",
    condition: params.get("condition") ?? "",
    location: params.get("location") ?? "",
    sort:
      sort && SORTS.includes(sort)
        ? (sort as FilterDraft["sort"])
        : "newest",
  };
}

function toNumber(value: string): number | undefined {
  if (value.trim() === "") return undefined;

  const parsed = Number(value);

  return Number.isFinite(parsed) && parsed >= 0 ? parsed : undefined;
}

export default function ListingsBrowser({
  lockedCategoryId,
}: {
  /** Set on a category page, where the category is fixed. */
  lockedCategoryId?: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const page = Math.max(1, Number(searchParams.get("page") ?? 1) || 1);
  const applied = readDraft(searchParams);
  const category = lockedCategoryId ?? applied.category;

  const [draft, setDraft] = useState<FilterDraft>(applied);

  const query: ListingQuery = {
    search: applied.search || undefined,
    category: category || undefined,
    minPrice: toNumber(applied.minPrice),
    maxPrice: toNumber(applied.maxPrice),
    condition: (applied.condition || undefined) as
      | ListingCondition
      | undefined,
    location: applied.location || undefined,
    sort: applied.sort,
    page,
    limit: PAGE_SIZE,
  };

  const listingsState = useAsyncData(JSON.stringify(query), () =>
    fetchListings(query)
  );

  // A category list failure must not hide the listings themselves.
  const categoriesState = useAsyncData("categories", () => fetchCategories());

  const listings = listingsState.data?.items ?? [];
  const total = listingsState.data?.pagination.total ?? 0;

  // One batch of review summaries for the cards currently on screen.
  const summaries = useRatingSummaries(listings);

  /** Filters live in the URL so a filtered view can be shared or reloaded. */
  function pushParams(next: Partial<FilterDraft & { page: number }>) {
    const params = new URLSearchParams(searchParams.toString());
    const merged = { ...draft, ...next };

    const entries: [string, string][] = [
      ["search", merged.search],
      ["minPrice", merged.minPrice],
      ["maxPrice", merged.maxPrice],
      ["condition", merged.condition],
      ["location", merged.location],
      ["sort", merged.sort === "newest" ? "" : merged.sort],
    ];

    if (!lockedCategoryId) entries.push(["category", merged.category]);

    for (const [key, value] of entries) {
      if (value) params.set(key, value);
      else params.delete(key);
    }

    const nextPage = next.page ?? 1;

    if (nextPage > 1) params.set("page", String(nextPage));
    else params.delete("page");

    const queryString = params.toString();

    router.push(queryString ? `${pathname}?${queryString}` : pathname, {
      scroll: true,
    });
  }

  function handleReset() {
    setDraft({
      search: "",
      category: lockedCategoryId ?? "",
      minPrice: "",
      maxPrice: "",
      condition: "",
      location: "",
      sort: "newest",
    });

    router.push(pathname, { scroll: true });
  }

  const resultLabel = listingsState.loading
    ? "Loading..."
    : `${total} ${total === 1 ? "listing" : "listings"}`;

  return (
    <div className="space-y-6">
      <ListingFilters
        draft={draft}
        categories={categoriesState.data ?? []}
        categoriesLoading={categoriesState.loading}
        hideCategory={Boolean(lockedCategoryId)}
        onChange={(next) => setDraft((current) => ({ ...current, ...next }))}
        onApply={() => pushParams({ page: 1 })}
        onReset={handleReset}
        resultLabel={resultLabel}
      />

      {listingsState.loading ? (
        <ListingGridSkeleton count={PAGE_SIZE} />
      ) : listingsState.error ? (
        <ErrorState
          title="Listings could not be loaded"
          message={listingsState.error}
          onRetry={listingsState.reload}
        />
      ) : listings.length === 0 ? (
        <EmptyState
          icon={PackageOpen}
          title="No listings match your filters"
          description="Try a different search term, widen the price range, or clear the filters to see everything available."
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {listings.map((listing) => (
              <ListingCard
                key={listing._id}
                listing={listing}
                summary={summaries[listing._id]}
              />
            ))}
          </div>

          <Pagination
            page={page}
            total={total}
            limit={PAGE_SIZE}
            onPageChange={(nextPage) => pushParams({ page: nextPage })}
          />
        </>
      )}
    </div>
  );
}
