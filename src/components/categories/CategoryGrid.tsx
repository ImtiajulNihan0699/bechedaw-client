"use client";

import Link from "next/link";
import { Tag } from "lucide-react";

import CategoryIcon from "@/components/shared/CategoryIcon";
import EmptyState from "@/components/shared/EmptyState";
import ErrorState from "@/components/shared/ErrorState";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchCategories } from "@/lib/api/categories";
import { useAsyncData } from "@/lib/use-async-data";

export default function CategoryGrid() {
  const { data, error, loading, reload } = useAsyncData(
    "categories",
    fetchCategories
  );

  if (loading) {
    return (
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, index) => (
          <Skeleton key={index} className="h-32 rounded-xl" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <ErrorState
        title="Categories could not be loaded"
        message={error}
        onRetry={reload}
      />
    );
  }

  const categories = data ?? [];

  if (categories.length === 0) {
    return (
      <EmptyState
        icon={Tag}
        title="No categories yet"
        description="Categories will appear here once an administrator adds them."
      />
    );
  }

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
      {categories.map((category) => (
        <Link key={category._id} href={`/categories/${category._id}`}>
          <Card className="group h-full overflow-hidden p-0 transition-shadow hover:shadow-md">
            <div className="flex aspect-video w-full items-center justify-center bg-primary/10 text-primary dark:bg-primary/20">
              <CategoryIcon
                icon={category.icon}
                className="size-8 transition-transform duration-300 group-hover:scale-110"
              />
            </div>

            <CardContent className="p-4">
              <h3 className="truncate text-sm font-semibold text-foreground transition-colors group-hover:text-primary">
                {category.name}
              </h3>

              {category.description ? (
                <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">
                  {category.description}
                </p>
              ) : null}
            </CardContent>
          </Card>
        </Link>
      ))}
    </div>
  );
}
