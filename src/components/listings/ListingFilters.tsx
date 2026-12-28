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

export const SORT_OPTIONS: { value: NonNullable<ListingQuery["sort"]>; label: string }[] =
  [
    { value: "newest", label: "Newest first" },
    { value: "oldest", label: "Oldest first" },
    { value: "price_asc", label: "Price: low to high" },
    { value: "price_desc", label: "Price: high to low" },
  ];

export type FilterDraft = {
  search: string;
  categoryId: string;
  minPrice: string;
  maxPrice: string;
  sort: NonNullable<ListingQuery["sort"]>;
};

export default function ListingFilters({
  draft,
  categories,
  categoriesLoading,
  onChange,
  onApply,
  onReset,
  resultLabel,
}: {
  draft: FilterDraft;
  categories: Category[];
  categoriesLoading: boolean;
  onChange: (next: Partial<FilterDraft>) => void;
  onApply: () => void;
  onReset: () => void;
  resultLabel?: string;
}) {
  const hasFilters =
    draft.search !== "" ||
    draft.categoryId !== "" ||
    draft.minPrice !== "" ||
    draft.maxPrice !== "";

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

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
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

        <div className="space-y-2">
          <Label htmlFor="listing-category">Category</Label>
          <Select
            value={draft.categoryId === "" ? "all" : draft.categoryId}
            onValueChange={(value) =>
              onChange({ categoryId: value === "all" ? "" : String(value) })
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

      <div className="mt-4 flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="w-full space-y-2 sm:max-w-56">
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

        <div className="flex items-center gap-2">
          {resultLabel ? (
            <span className="mr-1 hidden text-sm text-muted-foreground sm:inline">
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
