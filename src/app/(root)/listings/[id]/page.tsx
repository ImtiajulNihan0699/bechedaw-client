import { Suspense } from "react";

import ListingDetail from "@/components/listings/ListingDetail";
import { Skeleton } from "@/components/ui/skeleton";

function DetailFallback() {
  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
      <Skeleton className="aspect-4/3 w-full rounded-xl" />

      <div className="space-y-4">
        <Skeleton className="h-8 w-3/4" />
        <Skeleton className="h-10 w-40" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-2/3" />
      </div>
    </div>
  );
}

/** `params` is read inside the boundary, not at the top of the page. */
async function Detail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  return <ListingDetail id={id} />;
}

export default function ListingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <Suspense fallback={<DetailFallback />}>
        <Detail params={params} />
      </Suspense>
    </div>
  );
}
