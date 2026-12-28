"use client";

import { useState } from "react";
import { toast } from "sonner";

import ImageUploadField from "@/components/shared/ImageUploadField";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createCategory, updateCategory } from "@/lib/api/categories";
import { getErrorMessage } from "@/lib/api-client";
import { requireClientToken } from "@/lib/auth-client";
import type { Category } from "@/types";

function CategoryFields({
  category,
  onOpenChange,
  onSaved,
}: {
  category: Category | null;
  onOpenChange: (open: boolean) => void;
  onSaved: () => void;
}) {
  const [name, setName] = useState(category?.name ?? "");
  const [description, setDescription] = useState(category?.description ?? "");
  const [images, setImages] = useState<string[]>(
    category?.image ? [category.image] : []
  );
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (name.trim().length < 2) {
      toast.error("Give the category a name of at least 2 characters.");
      return;
    }

    setSaving(true);

    try {
      const token = await requireClientToken();

      const payload = {
        name: name.trim(),
        description: description.trim() || undefined,
        image: images[0],
      };

      if (category) {
        await updateCategory(category._id, payload, token);
        toast.success("Category updated.");
      } else {
        await createCategory(payload, token);
        toast.success("Category added.");
      }

      onOpenChange(false);
      onSaved();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="category-name">Name</Label>
        <Input
          id="category-name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="e.g. Electronics"
          className="text-foreground"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="category-description">Description</Label>
        <Textarea
          id="category-description"
          rows={3}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="What belongs in this category?"
          className="text-foreground"
        />
      </div>

      <ImageUploadField
        value={images}
        onChange={setImages}
        max={1}
        label="Cover Image"
        description="One photo shown on the categories page."
      />

      <DialogFooter>
        <DialogClose render={<Button variant="outline" disabled={saving} />}>
          Cancel
        </DialogClose>

        <Button type="submit" disabled={saving}>
          {saving ? "Saving..." : category ? "Save Changes" : "Add Category"}
        </Button>
      </DialogFooter>
    </form>
  );
}

export default function CategoryDialog({
  open,
  category,
  onOpenChange,
  onSaved,
}: {
  open: boolean;
  category: Category | null;
  onOpenChange: (open: boolean) => void;
  onSaved: () => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {category ? "Edit category" : "Add a category"}
          </DialogTitle>

          <DialogDescription>
            Categories are how buyers narrow down what they are looking for.
          </DialogDescription>
        </DialogHeader>

        {open ? (
          <CategoryFields
            // Remount so the fields reset between opening create and edit.
            key={category?._id ?? "new"}
            category={category}
            onOpenChange={onOpenChange}
            onSaved={onSaved}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
