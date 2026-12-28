"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Store } from "lucide-react";
import { toast } from "sonner";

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
import { Textarea } from "@/components/ui/textarea";
import { requireClientToken } from "@/lib/auth-client";
import { submitSellerApplication } from "@/lib/api/seller-applications";
import { getErrorMessage } from "@/lib/api-client";

export default function SellerApplicationForm({
  onSubmitted,
}: {
  onSubmitted?: () => void;
}) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const data = new FormData(event.currentTarget);

    const shopName = data.get("shopName")?.toString().trim() ?? "";
    const phone = data.get("phone")?.toString().trim() ?? "";
    const address = data.get("address")?.toString().trim() ?? "";
    const description = data.get("description")?.toString().trim() ?? "";

    if (!shopName || !phone || !address || !description) {
      toast.error("Please fill in every field.");
      return;
    }

    if (shopName.length < 3) {
      toast.error("Shop name must be at least 3 characters.");
      return;
    }

    if (!/^[0-9+\-\s()]{7,20}$/.test(phone)) {
      toast.error("Please enter a valid phone number.");
      return;
    }

    if (description.length < 30) {
      toast.error(
        "Tell us a little more -- at least 30 characters about what you sell."
      );
      return;
    }

    setSubmitting(true);

    try {
      const token = await requireClientToken();

      await submitSellerApplication(
        { shopName, phone, address, description },
        token
      );

      toast.success("Application submitted. We will review it shortly.");

      onSubmitted?.();
      router.refresh();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex size-11 items-center justify-center rounded-lg bg-primary/10 text-primary dark:bg-primary/20">
          <Store className="size-5" />
        </div>

        <CardTitle className="text-lg">Apply to become a seller</CardTitle>

        <CardDescription>
          Tell us about your shop. An administrator reviews every application
          before selling is unlocked.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="shopName">Shop Name</Label>
              <Input
                id="shopName"
                name="shopName"
                placeholder="e.g. Nihan's Electronics"
                className="text-foreground"
                minLength={3}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Contact Phone</Label>
              <Input
                id="phone"
                name="phone"
                type="tel"
                placeholder="01XXXXXXXXX"
                className="text-foreground"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="address">Pickup Address</Label>
            <Input
              id="address"
              name="address"
              placeholder="Street, area, city"
              className="text-foreground"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">What will you sell?</Label>
            <Textarea
              id="description"
              name="description"
              rows={5}
              placeholder="Describe the kinds of items you plan to list on Bechedaw..."
              className="text-foreground"
              minLength={30}
              required
            />
            <p className="text-xs text-muted-foreground">
              At least 30 characters.
            </p>
          </div>

          <Button type="submit" disabled={submitting} className="w-full">
            {submitting ? "Submitting..." : "Submit Application"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
