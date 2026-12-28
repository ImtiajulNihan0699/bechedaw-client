"use client";

import ErrorState from "@/components/shared/ErrorState";
import ListingForm from "@/components/listings/ListingForm";
import PageHeader from "@/components/shared/PageHeader";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchListing } from "@/lib/api/listings";
import { requireClientToken } from "@/lib/auth-client";
import { useAsyncData } from "@/lib/use-async-data";

export default function EditListingView({ id }: { id: string }) {
  const { data, error, loading, reload } = useAsyncData(
    `seller-listing:${id}`,
    async () => fetchListing(id, await requireClientToken())
  );

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader
        title="Edit Listing"
        description="Update the details buyers see, or change its status."
      />

      {loading ? (
        <div className="space-y-4">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      ) : error || !data ? (
        <ErrorState
          title="This listing could not be loaded"
          message={error ?? "We could not find this listing."}
          onRetry={reload}
        />
      ) : (
        <ListingForm listing={data} />
      )}
    </div>
  );
}
