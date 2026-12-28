import type { Metadata } from "next";
import Link from "next/link";
import { ShoppingCart } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Checkout cancelled | Bechedaw",
};

export default function CheckoutCancelPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-14 sm:px-6 lg:px-8">
      <Card>
        <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
          <div className="flex size-14 items-center justify-center rounded-full bg-muted">
            <ShoppingCart className="size-7 text-muted-foreground" />
          </div>

          <h1 className="text-2xl font-bold text-foreground">
            Checkout cancelled
          </h1>

          <p className="max-w-sm text-sm text-muted-foreground">
            You stopped before paying, so nothing has been charged. Everything
            is still in your cart whenever you want to finish.
          </p>

          <div className="mt-2 flex flex-col gap-3 sm:flex-row">
            <Button render={<Link href="/checkout" />}>Back to Cart</Button>

            <Button variant="outline" render={<Link href="/listings" />}>
              Keep Browsing
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
