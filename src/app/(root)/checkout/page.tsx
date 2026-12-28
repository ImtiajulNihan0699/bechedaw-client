import type { Metadata } from "next";

import CartView from "@/components/checkout/CartView";

export const metadata: Metadata = {
  title: "Your Cart | Bechedaw",
};

export default function CheckoutPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="mb-6 text-3xl font-bold text-foreground">Your Cart</h1>

      <CartView />
    </div>
  );
}
