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
import { buildListingUpdate } from "@/lib/listing-update";
import { useAsyncData } from "@/lib/use-async-data";
import type { Listing, ListingCondition } from "@/types";

/** The conditions the backend accepts. */
const CONDITIONS: { value: ListingCondition; label: string }[] = [
  { value: "new", label: "New" },
  { value: "like_new", label: "Like new" },
  { value: "used", label: "Used" },
  { value: "refurbished", label: "Refurbished" },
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
  const [categoryId, setCategoryId] = useState(
    listing?.categoryId ?? listing?.category?._id ?? ""
  );
  const [condition, setCondition] = useState<ListingCondition>(
    listing?.condition ?? "used"
  );
  const [location, setLocation] = useState(listing?.location ?? "");
  const [quantity, setQuantity] = useState(
    listing?.quantity != null ? String(listing.quantity) : "1"
  );
  const [images, setImages] = useState<string[]>(listing?.images ?? []);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const priceValue = Number(price);
    const quantityValue = Number(quantity);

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

    const minimumQuantity = isEdit ? 0 : 1;

    if (!Number.isInteger(quantityValue) || quantityValue < minimumQuantity) {
      toast.error(
        isEdit
          ? "Enter how many you have -- zero or more."
          : "Enter how many you have -- at least one."
      );
      return;
    }

    if (!categoryId) {
      toast.error("Choose a category for this listing.");
      return;
    }

    if (location.trim().length < 2) {
      toast.error("Tell buyers where the item is.");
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
        quantity: quantityValue,
        images,
        categoryId,
        condition,
        location: location.trim(),
      };

      if (isEdit && listing) {
        const update = buildListingUpdate(payload, listing);

        if (Object.keys(update).length === 0) {
          toast.error("Nothing has changed yet.");
          setSaving(false);
          return;
        }

        await updateListing(listing._id, update, token);

        const restocked = listing.status === "sold" && quantityValue > 0;

        if (restocked) {
          toast.success(
            "Listing updated and back on sale. Buyers can see it again straight away."
          );
        } else if (
          update.title !== undefined ||
          update.description !== undefined ||
          update.images !== undefined
        ) {
          toast.success(
            "Listing updated. Changes to the title, description or photos go back to an administrator for review."
          );
        } else {
          toast.success("Listing updated.");
        }
      } else {
        await createListing(payload, token);
        toast.success(
          "Listing submitted. It goes live once an administrator approves it."
        );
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
              <Label htmlFor="listing-quantity">Quantity</Label>
              <Input
                id="listing-quantity"
                type="number"
                min={isEdit ? 0 : 1}
                step={1}
                inputMode="numeric"
                value={quantity}
                onChange={(event) => setQuantity(event.target.value)}
                className="text-foreground"
                required
              />

              {isEdit ? (
                <p className="text-xs text-muted-foreground">
                  {listing?.status === "sold"
                    ? "This listing is sold out. Raising the quantity puts it back on sale straight away -- no new approval needed."
                    : "Set this to zero to show the listing as sold out without removing it."}
                </p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="listing-condition">Condition</Label>
              <Select
                value={condition}
                onValueChange={(value) =>
                  setCondition(value as ListingCondition)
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
                required
              />
            </div>
          </div>

          <ImageUploadField value={images} onChange={setImages} max={4} />

          <p className="rounded-lg bg-muted p-3 text-xs text-muted-foreground">
            Every listing is reviewed by an administrator before buyers can see
            it. You can switch it between available and paused from your
            listings page once it is approved.
          </p>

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
