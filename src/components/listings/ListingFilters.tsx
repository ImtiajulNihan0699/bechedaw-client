"use client";

import { Search, SlidersHorizontal, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Category, ListingQuery } from "@/types";

export const SORT_OPTIONS: {
  value: NonNullable<ListingQuery["sort"]>;
  label: string;
}[] = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
  { value: "title_asc", label: "Title: A to Z" },
];

export const CONDITION_OPTIONS: {
  value: NonNullable<ListingQuery["condition"]>;
  label: string;
}[] = [
  { value: "new", label: "New" },
  { value: "like_new", label: "Like new" },
  { value: "used", label: "Used" },
  { value: "refurbished", label: "Refurbished" },
];

export type FilterDraft = {
  search: string;
  category: string;
  minPrice: string;
  maxPrice: string;
  condition: string;
  location: string;
  sort: NonNullable<ListingQuery["sort"]>;
};

export default function ListingFilters({
  draft,
  categories,
  categoriesLoading,
  hideCategory = false,
  onChange,
  onApply,
  onReset,
  resultLabel,
}: {
  draft: FilterDraft;
  categories: Category[];
  categoriesLoading: boolean;
  hideCategory?: boolean;
  onChange: (next: Partial<FilterDraft>) => void;
  onApply: () => void;
  onReset: () => void;
  resultLabel?: string;
}) {
  const hasFilters =
    draft.search !== "" ||
    draft.category !== "" ||
    draft.minPrice !== "" ||
    draft.maxPrice !== "" ||
    draft.condition !== "" ||
    draft.location !== "";

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onApply();
      }}
      className="rounded-xl border border-border bg-card p-4 sm:p-5"
    >
      <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
        <SlidersHorizontal className="size-4" />
        Filter listings
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-6">
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="listing-search">Search</Label>
          <div className="relative">
            <Search className="absolute left-3 top-3 size-4 text-muted-foreground" />
            <Input
              id="listing-search"
              value={draft.search}
              onChange={(event) => onChange({ search: event.target.value })}
              placeholder="Search by title or description"
              className="pl-10 text-foreground"
            />
          </div>
        </div>

        {hideCategory ? null : (
          <div className="space-y-2">
            <Label htmlFor="listing-category">Category</Label>
            <Select
              value={draft.category === "" ? "all" : draft.category}
              onValueChange={(value) =>
                onChange({ category: value === "all" ? "" : String(value) })
              }
            >
              <SelectTrigger id="listing-category" className="w-full">
                <SelectValue
                  placeholder={
                    categoriesLoading ? "Loading..." : "All categories"
                  }
                />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All categories</SelectItem>
                {categories.map((category) => (
                  <SelectItem key={category._id} value={category._id}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        <div className="space-y-2">
          <Label htmlFor="listing-condition">Condition</Label>
          <Select
            value={draft.condition === "" ? "any" : draft.condition}
            onValueChange={(value) =>
              onChange({ condition: value === "any" ? "" : String(value) })
            }
          >
            <SelectTrigger id="listing-condition" className="w-full">
              <SelectValue placeholder="Any condition" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="any">Any condition</SelectItem>
              {CONDITION_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="listing-min-price">Min price</Label>
          <Input
            id="listing-min-price"
            type="number"
            min={0}
            inputMode="numeric"
            value={draft.minPrice}
            onChange={(event) => onChange({ minPrice: event.target.value })}
            placeholder="0"
            className="text-foreground"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="listing-max-price">Max price</Label>
          <Input
            id="listing-max-price"
            type="number"
            min={0}
            inputMode="numeric"
            value={draft.maxPrice}
            onChange={(event) => onChange({ maxPrice: event.target.value })}
            placeholder="Any"
            className="text-foreground"
          />
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 border-t border-border pt-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-2">
          <Label htmlFor="listing-location">Location</Label>
          <Input
            id="listing-location"
            value={draft.location}
            onChange={(event) => onChange({ location: event.target.value })}
            placeholder="e.g. Dhaka"
            className="text-foreground"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="listing-sort">Sort by</Label>
          <Select
            value={draft.sort}
            onValueChange={(value) =>
              onChange({ sort: value as FilterDraft["sort"] })
            }
          >
            <SelectTrigger id="listing-sort" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {SORT_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-end gap-2 sm:col-span-2 sm:justify-end">
          {resultLabel ? (
            <span className="mr-1 hidden self-center text-sm text-muted-foreground sm:inline">
              {resultLabel}
            </span>
          ) : null}

          {hasFilters ? (
            <Button type="button" variant="ghost" onClick={onReset}>
              <X className="size-4" />
              Clear
            </Button>
          ) : null}

          <Button type="submit">Apply Filters</Button>
        </div>
      </div>
    </form>
  );
}
