import type { Metadata } from "next";

import CategoryGrid from "@/components/categories/CategoryGrid";

export const metadata: Metadata = {
  title: "Categories | Bechedaw",
  description: "Browse Bechedaw listings by category.",
};

export default function CategoriesPage() {
  return (
    <div className="bg-background text-foreground">
      <section className="border-b border-border bg-brand-warm py-10 dark:bg-card">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold text-foreground">Categories</h1>

          <p className="mt-2 text-sm text-muted-foreground">
            Find what you are looking for by browsing a category.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <CategoryGrid />
      </section>
    </div>
  );
}
