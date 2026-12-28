"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import ImageUploadField from "@/components/shared/ImageUploadField";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { fetchCategories } from "@/lib/api/categories";
import {
  createListing,
  updateListing,
  type ListingInput,
} from "@/lib/api/listings";
import { getErrorMessage } from "@/lib/api-client";
import { requireClientToken } from "@/lib/auth-client";
import { useAsyncData } from "@/lib/use-async-data";
import type { Listing } from "@/types";

const CONDITIONS = [
  { value: "new", label: "New" },
  { value: "like_new", label: "Like new" },
  { value: "good", label: "Good" },
  { value: "fair", label: "Fair" },
  { value: "used", label: "Used" },
];

const STATUSES = [
  { value: "available", label: "Available" },
  { value: "sold", label: "Sold" },
  { value: "removed", label: "Removed" },
];

export default function ListingForm({ listing }: { listing?: Listing }) {
  const router = useRouter();
  const isEdit = Boolean(listing);

  const categories = useAsyncData("categories", fetchCategories);

  const [title, setTitle] = useState(listing?.title ?? "");
  const [description, setDescription] = useState(listing?.description ?? "");
  const [price, setPrice] = useState(
    listing?.price != null ? String(listing.price) : ""
  );
  const [categoryId, setCategoryId] = useState(listing?.categoryId ?? "");
  const [condition, setCondition] = useState(listing?.condition ?? "good");
  const [location, setLocation] = useState(listing?.location ?? "");
  const [status, setStatus] = useState(listing?.status ?? "available");
  const [images, setImages] = useState<string[]>(listing?.images ?? []);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const priceValue = Number(price);

    if (title.trim().length < 5) {
      toast.error("Give the listing a title of at least 5 characters.");
      return;
    }

    if (description.trim().length < 20) {
      toast.error("Please describe the item in at least 20 characters.");
      return;
    }

    if (!Number.isFinite(priceValue) || priceValue <= 0) {
      toast.error("Enter a price greater than zero.");
      return;
    }

    if (!categoryId) {
      toast.error("Choose a category for this listing.");
      return;
    }

    if (images.length === 0) {
      toast.error("Add at least one photo so buyers can see the item.");
      return;
    }

    setSaving(true);

    try {
      const token = await requireClientToken();

      const payload: ListingInput = {
        title: title.trim(),
        description: description.trim(),
        price: priceValue,
        images,
        categoryId,
        condition,
        location: location.trim() || undefined,
        status,
      };

      if (isEdit && listing) {
        await updateListing(listing._id, payload, token);
        toast.success("Listing updated.");
      } else {
        await createListing(payload, token);
        toast.success("Listing published.");
      }

      router.push("/dashboard/seller/listings");
      router.refresh();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">
          {isEdit ? "Edit listing" : "Listing details"}
        </CardTitle>

        <CardDescription>
          Clear photos and an honest description sell faster.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="listing-title">Title</Label>
            <Input
              id="listing-title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="e.g. iPhone 13 128GB, excellent condition"
              className="text-foreground"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="listing-description">Description</Label>
            <Textarea
              id="listing-description"
              rows={6}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Describe the item, how long you used it and anything a buyer should know..."
              className="text-foreground"
              required
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="listing-price">Price (BDT)</Label>
              <Input
                id="listing-price"
                type="number"
                min={1}
                step={1}
                inputMode="numeric"
                value={price}
                onChange={(event) => setPrice(event.target.value)}
                placeholder="0"
                className="text-foreground"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="listing-form-category">Category</Label>
              <Select
                value={categoryId}
                onValueChange={(value) => setCategoryId(String(value))}
              >
                <SelectTrigger id="listing-form-category" className="w-full">
                  <SelectValue
                    placeholder={
                      categories.loading
                        ? "Loading categories..."
                        : "Choose a category"
                    }
                  />
                </SelectTrigger>
                <SelectContent>
                  {(categories.data ?? []).map((category) => (
                    <SelectItem key={category._id} value={category._id}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {categories.error ? (
                <p className="text-xs text-destructive">
                  Categories could not be loaded: {categories.error}
                </p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="listing-condition">Condition</Label>
              <Select
                value={condition}
                onValueChange={(value) =>
                  setCondition(value as typeof condition)
                }
              >
                <SelectTrigger id="listing-condition" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CONDITIONS.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="listing-location">Location</Label>
              <Input
                id="listing-location"
                value={location}
                onChange={(event) => setLocation(event.target.value)}
                placeholder="e.g. Dhanmondi, Dhaka"
                className="text-foreground"
              />
            </div>
          </div>

          {isEdit ? (
            <div className="space-y-2 sm:max-w-56">
              <Label htmlFor="listing-status">Status</Label>
              <Select
                value={status}
                onValueChange={(value) => setStatus(value as typeof status)}
              >
                <SelectTrigger id="listing-status" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {STATUSES.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          ) : null}

          <ImageUploadField value={images} onChange={setImages} max={4} />

          <div className="flex flex-col gap-3 border-t border-border pt-5 sm:flex-row">
            <Button type="submit" disabled={saving}>
              {saving
                ? "Saving..."
                : isEdit
                  ? "Save Changes"
                  : "Publish Listing"}
            </Button>

            <Button
              type="button"
              variant="outline"
              disabled={saving}
              onClick={() => router.push("/dashboard/seller/listings")}
            >
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
