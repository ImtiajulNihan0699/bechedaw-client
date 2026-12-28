"use client";

import Link from "next/link";

import CategoryIcon from "@/components/shared/CategoryIcon";
import ErrorState from "@/components/shared/ErrorState";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchCategories } from "@/lib/api/categories";
import { useAsyncData } from "@/lib/use-async-data";

/** Cycled over the real categories so the grid keeps its colourful look. */
const TILE_COLORS = [
  "bg-sky-50 text-sky-600 dark:bg-sky-950/40 dark:text-sky-300",
  "bg-orange-50 text-orange-600 dark:bg-orange-950/40 dark:text-orange-300",
  "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-300",
  "bg-violet-50 text-violet-600 dark:bg-violet-950/40 dark:text-violet-300",
  "bg-pink-50 text-pink-600 dark:bg-pink-950/40 dark:text-pink-300",
  "bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-300",
];

export default function PopularCategories() {
  const { data, error, loading, reload } = useAsyncData(
    "home-categories",
    fetchCategories
  );

  const categories = (data ?? []).slice(0, 6);

  return (
    <section className="bg-brand-warm/50 py-20 text-foreground dark:bg-background sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="text-sm font-bold uppercase tracking-widest text-primary">
            Explore the marketplace
          </p>

          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            Browse Popular Categories
          </h2>

          <p className="mx-auto mt-3 max-w-xl text-muted-foreground">
            Find exactly what you are looking for across our popular
            categories.
          </p>
        </div>

        <div className="mt-12">
          {loading ? (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
              {Array.from({ length: 6 }).map((_, index) => (
                <Skeleton key={index} className="h-40 rounded-2xl" />
              ))}
            </div>
          ) : error ? (
            <ErrorState
              title="Categories could not be loaded"
              message={error}
              onRetry={reload}
            />
          ) : categories.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center text-sm text-muted-foreground">
              Categories will appear here once an administrator adds them.
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
              {categories.map((category, index) => (
                <Link
                  key={category._id}
                  href={`/categories/${category._id}`}
                  className="group flex flex-col items-center rounded-2xl border border-border bg-card p-6 text-center text-card-foreground transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background dark:hover:shadow-black/20"
                >
                  <div
                    className={`flex size-16 items-center justify-center rounded-2xl transition-transform group-hover:scale-110 ${
                      TILE_COLORS[index % TILE_COLORS.length]
                    }`}
                  >
                    <CategoryIcon icon={category.icon} className="size-8" />
                  </div>

                  <h3 className="mt-4 text-sm font-bold text-card-foreground">
                    {category.name}
                  </h3>

                  <span className="mt-2 text-xs font-medium text-primary">
                    Explore
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
