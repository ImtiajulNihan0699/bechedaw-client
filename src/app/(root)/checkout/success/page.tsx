import { Suspense } from "react";

import CheckoutResult from "@/components/checkout/CheckoutResult";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function CheckoutSuccessPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-14 sm:px-6 lg:px-8">
      {/* The session id comes from the URL, so the result streams in here. */}
      <Suspense
        fallback={
          <Card>
            <CardContent className="space-y-4 py-12">
              <Skeleton className="mx-auto size-14 rounded-full" />
              <Skeleton className="mx-auto h-6 w-56" />
              <Skeleton className="mx-auto h-4 w-72" />
            </CardContent>
          </Card>
        }
      >
        <CheckoutResult />
      </Suspense>
    </div>
  );
}
