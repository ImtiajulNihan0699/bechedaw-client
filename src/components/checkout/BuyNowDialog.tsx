"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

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
import { formatPrice } from "@/components/shared/Price";
import { createOrder } from "@/lib/api/orders";
import { createCheckoutSession } from "@/lib/api/payments";
import { getErrorMessage } from "@/lib/api-client";
import { requireClientToken } from "@/lib/auth-client";
import {
  ownListingReason,
  usePurchaseEligibility,
} from "@/lib/purchase-eligibility";

export type BuyTarget = {
  listingId: string;
  title: string;
  price: number;
  maxQuantity: number;
  /** The listing's seller, so a seller cannot check out their own item. */
  sellerId?: string | null;
};

/**
 * Collects the delivery details, creates the order, then asks the backend for
 * a Stripe Checkout Session and follows the URL it returns.
 *
 * The backend recalculates the amount from the listing record, so the figure
 * shown here is only an estimate for the buyer's benefit.
 */
function BuyForm({
  target,
  onDone,
}: {
  target: BuyTarget;
  onDone: () => void;
}) {
  const { canPurchase, blockReason, loading, signedOut, userId } =
    usePurchaseEligibility();
  const router = useRouter();

  const ownReason = ownListingReason(userId, { sellerId: target.sellerId });

  const [quantity, setQuantity] = useState(1);
  const [working, setWorking] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    // Checked here too, so no order is created if the dialog is reached by
    // any other route than the buttons that already guard it -- or if the
    // session ended while the dialog was open.
    if (signedOut) {
      toast.error("Sign in required", {
        description:
          "Please sign in to your account before purchasing this item.",
      });
      router.push(`/signin?callbackURL=/listings/${target.listingId}`);
      return;
    }

    // A seller cannot buy their own listing (the backend enforces this too).
    if (ownReason) {
      toast.error(ownReason);
      return;
    }

    if (!canPurchase) {
      toast.error(blockReason ?? "Only buyer accounts can purchase products.");
      return;
    }

    const data = new FormData(event.currentTarget);

    const shippingAddress = {
      fullName: data.get("fullName")?.toString().trim() ?? "",
      phone: data.get("phone")?.toString().trim() ?? "",
      addressLine: data.get("addressLine")?.toString().trim() ?? "",
      city: data.get("city")?.toString().trim() ?? "",
      postalCode: data.get("postalCode")?.toString().trim() ?? "",
      note: data.get("note")?.toString().trim() ?? "",
    };

    if (shippingAddress.fullName.length < 2) {
      toast.error("Please enter the recipient's full name.");
      return;
    }

    if (shippingAddress.phone.length < 6) {
      toast.error("Please enter a contact phone number.");
      return;
    }

    if (shippingAddress.addressLine.length < 5) {
      toast.error("Please enter a street address of at least 5 characters.");
      return;
    }

    if (shippingAddress.city.length < 2) {
      toast.error("Please enter a city.");
      return;
    }

    if (quantity < 1 || quantity > target.maxQuantity) {
      toast.error(`Choose a quantity between 1 and ${target.maxQuantity}.`);
      return;
    }

    setWorking(true);

    try {
      const token = await requireClientToken();

      const order = await createOrder(
        { listingId: target.listingId, quantity, shippingAddress },
        token
      );

      const session = await createCheckoutSession(order._id, token);

      if (!session?.url) {
        throw new Error(
          "The server did not return a Stripe Checkout URL for this order."
        );
      }

      // Hand the browser to Stripe's hosted page.
      window.location.assign(session.url);
    } catch (error) {
      toast.error(getErrorMessage(error));
      setWorking(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="buy-quantity">Quantity</Label>
        <Input
          id="buy-quantity"
          type="number"
          min={1}
          max={target.maxQuantity}
          value={quantity}
          onChange={(event) => setQuantity(Number(event.target.value))}
          className="text-foreground"
          required
        />
        <p className="text-xs text-muted-foreground">
          {target.maxQuantity} available.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="buy-name">Full Name</Label>
          <Input
            id="buy-name"
            name="fullName"
            placeholder="Who is receiving this?"
            className="text-foreground"
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="buy-phone">Phone</Label>
          <Input
            id="buy-phone"
            name="phone"
            type="tel"
            placeholder="01XXXXXXXXX"
            className="text-foreground"
            required
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="buy-address">Address</Label>
        <Input
          id="buy-address"
          name="addressLine"
          placeholder="House, road, area"
          className="text-foreground"
          required
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="buy-city">City</Label>
          <Input
            id="buy-city"
            name="city"
            placeholder="Dhaka"
            className="text-foreground"
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="buy-postal">Postal Code</Label>
          <Input
            id="buy-postal"
            name="postalCode"
            placeholder="Optional"
            className="text-foreground"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="buy-note">Delivery Note</Label>
        <Textarea
          id="buy-note"
          name="note"
          rows={2}
          placeholder="Anything the seller should know (optional)"
          className="text-foreground"
        />
      </div>

      <div className="rounded-lg bg-muted p-3 text-sm">
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground">Estimated total</span>
          <span className="font-semibold text-foreground">
            {formatPrice(target.price * quantity)}
          </span>
        </div>

        <p className="mt-1 text-xs text-muted-foreground">
          Stripe will show the exact amount, calculated by the Bechedaw server
          from the current listing price.
        </p>
      </div>

      <DialogFooter>
        <DialogClose
          render={<Button variant="outline" disabled={working} />}
          onClick={onDone}
        >
          Cancel
        </DialogClose>

        <Button
          type="submit"
          disabled={working || loading || !canPurchase || Boolean(ownReason)}
        >
          {working ? "Taking you to Stripe..." : "Continue to Payment"}
        </Button>
      </DialogFooter>
    </form>
  );
}

export default function BuyNowDialog({
  target,
  onOpenChange,
}: {
  /** Null closes the dialog. */
  target: BuyTarget | null;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={target !== null} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Complete your purchase</DialogTitle>
          <DialogDescription className="line-clamp-2">
            {target?.title}
          </DialogDescription>
        </DialogHeader>

        {target ? (
          <BuyForm
            key={target.listingId}
            target={target}
            onDone={() => onOpenChange(false)}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
