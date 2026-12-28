"use client";

import Image from "next/image";
import { useState } from "react";
import { ImagePlus, Loader2, X } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

/**
 * Uploads through the existing /api/upload proxy, which checks the file
 * signature, caps the size at 5MB and rate limits per IP before handing the
 * image to ImgBB. The URLs it returns are what get stored on a listing.
 */
async function uploadImage(file: File): Promise<string> {
  const data = new FormData();
  data.append("image", file);

  const response = await fetch("/api/upload", {
    method: "POST",
    body: data,
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Image upload failed.");
  }

  return result.imageUrl as string;
}

export default function ImageUploadField({
  value,
  onChange,
  max = 4,
  label = "Photos",
  description = "JPEG, PNG, GIF or WEBP. Up to 5MB each.",
}: {
  value: string[];
  onChange: (images: string[]) => void;
  max?: number;
  label?: string;
  description?: string;
}) {
  const [uploading, setUploading] = useState(false);

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;

    const room = max - value.length;

    if (room <= 0) {
      toast.error(`You can upload at most ${max} photos.`);
      return;
    }

    const chosen = Array.from(files).slice(0, room);

    setUploading(true);

    const uploaded: string[] = [];

    try {
      for (const file of chosen) {
        uploaded.push(await uploadImage(file));
      }

      onChange([...value, ...uploaded]);
      toast.success(
        uploaded.length === 1
          ? "Photo uploaded."
          : `${uploaded.length} photos uploaded.`
      );
    } catch (error) {
      // Keep whatever succeeded before the failure so the work is not lost.
      if (uploaded.length > 0) onChange([...value, ...uploaded]);

      toast.error(
        error instanceof Error ? error.message : "Image upload failed."
      );
    } finally {
      setUploading(false);
    }
  }

  function removeAt(index: number) {
    onChange(value.filter((_, position) => position !== index));
  }

  return (
    <div className="space-y-2">
      <Label htmlFor="listing-images">{label}</Label>

      <div className="flex items-center gap-3">
        <ImagePlus className="size-5 shrink-0 text-muted-foreground" />

        <Input
          id="listing-images"
          type="file"
          multiple
          accept="image/jpeg,image/png,image/gif,image/webp"
          disabled={uploading || value.length >= max}
          onChange={(event) => {
            void handleFiles(event.target.files);
            event.target.value = "";
          }}
          className="text-foreground file:mr-3 file:cursor-pointer file:rounded-md file:border-0 file:bg-secondary file:px-2 file:py-1 file:text-secondary-foreground"
        />
      </div>

      <p className="text-xs text-muted-foreground">
        {description} {value.length}/{max} added.
      </p>

      {uploading ? (
        <p className="flex items-center gap-2 text-xs text-muted-foreground">
          <Loader2 className="size-3.5 animate-spin" />
          Uploading...
        </p>
      ) : null}

      {value.length > 0 ? (
        <ul className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {value.map((url, index) => (
            <li
              key={url}
              className="relative overflow-hidden rounded-lg border border-border bg-muted"
            >
              <div className="relative aspect-square w-full">
                <Image
                  src={url}
                  alt={`Photo ${index + 1}`}
                  fill
                  sizes="150px"
                  className="object-cover"
                />
              </div>

              <Button
                type="button"
                variant="destructive"
                size="icon-xs"
                aria-label={`Remove photo ${index + 1}`}
                onClick={() => removeAt(index)}
                className="absolute right-1 top-1 bg-background/90 backdrop-blur-sm"
              >
                <X className="size-3" />
              </Button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
