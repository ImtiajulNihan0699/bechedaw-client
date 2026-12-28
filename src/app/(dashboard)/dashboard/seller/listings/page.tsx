"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Package, PlusCircle, Play, Pause, Trash2 } from "lucide-react";
import { toast } from "sonner";

import ButtonLink from "@/components/shared/ButtonLink";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import EmptyState from "@/components/shared/EmptyState";
import ErrorState from "@/components/shared/ErrorState";
import PageHeader from "@/components/shared/PageHeader";
import StatusBadge from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { TableSkeleton } from "@/components/shared/Skeletons";
import { formatPrice } from "@/components/shared/Price";
import {
  deleteListing,
  fetchMyListings,
  updateListingStatus,
} from "@/lib/api/listings";
import { getErrorMessage } from "@/lib/api-client";
import { requireClientToken } from "@/lib/auth-client";
import { formatDate } from "@/lib/format";
import { useAsyncData } from "@/lib/use-async-data";
import type { Listing } from "@/types";

export default function SellerListingsPage() {
  const { data, error, loading, reload } = useAsyncData(
    "seller-listings",
    async () => fetchMyListings(await requireClientToken())
  );

  const [pendingDelete, setPendingDelete] = useState<Listing | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [working, setWorking] = useState<string | null>(null);

  const listings = data?.items ?? [];

  /** Pauses or resumes a listing; moderation is the administrator's call. */
  async function handleAvailability(listing: Listing) {
    const next = listing.status === "active" ? "inactive" : "active";

    setWorking(listing._id);

    try {
      const token = await requireClientToken();

      await updateListingStatus(listing._id, next, token);

      toast.success(
        next === "active"
          ? `"${listing.title}" is available again.`
          : `"${listing.title}" is paused.`
      );

      reload();
    } catch (cause) {
      toast.error(getErrorMessage(cause));
    } finally {
      setWorking(null);
    }
  }

  async function handleDelete() {
    if (!pendingDelete) return;

    setDeleting(true);

    try {
      const token = await requireClientToken();

      await deleteListing(pendingDelete._id, token);

      toast.success("Listing deleted.");
      setPendingDelete(null);
      reload();
    } catch (cause) {
      toast.error(getErrorMessage(cause));
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Your Listings"
        description="Everything you have put up for sale."
        action={
          <ButtonLink href="/dashboard/seller/listings/create">
            <PlusCircle className="size-4" />
            Create Listing
          </ButtonLink>
        }
      />

      {loading ? (
        <TableSkeleton rows={5} columns={7} />
      ) : error ? (
        <ErrorState
          title="Your listings could not be loaded"
          message={error}
          onRetry={reload}
        />
      ) : listings.length === 0 ? (
        <EmptyState
          icon={Package}
          title="You have no listings yet"
          description="Create your first listing and it will appear here."
          action={
            <ButtonLink href="/dashboard/seller/listings/create">
              <PlusCircle className="size-4" />
              Create Listing
            </ButtonLink>
          }
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Item</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Stock</TableHead>
                <TableHead>Availability</TableHead>
                <TableHead>Review</TableHead>
                <TableHead>Listed</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {listings.map((listing) => (
                <TableRow key={listing._id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="relative size-10 shrink-0 overflow-hidden rounded-md bg-muted">
                        {listing.images?.[0] ? (
                          <Image
                            src={listing.images[0]}
                            alt=""
                            fill
                            sizes="40px"
                            className="object-cover"
                          />
                        ) : null}
                      </div>

                      <Link
                        href={`/listings/${listing._id}`}
                        className="line-clamp-2 max-w-56 text-sm font-medium text-foreground hover:text-primary hover:underline"
                      >
                        {listing.title}
                      </Link>
                    </div>
                  </TableCell>

                  <TableCell className="font-semibold whitespace-nowrap text-foreground">
                    {formatPrice(listing.price)}
                  </TableCell>

                  <TableCell className="text-muted-foreground">
                    {listing.quantity}
                  </TableCell>

                  <TableCell>
                    <StatusBadge status={listing.status} />
                  </TableCell>

                  <TableCell>
                    <StatusBadge status={listing.moderationStatus} />
                  </TableCell>

                  <TableCell className="whitespace-nowrap text-muted-foreground">
                    {formatDate(listing.createdAt)}
                  </TableCell>

                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        href={`/dashboard/seller/listings/${listing._id}/edit`}
                        prefetch
                        className="text-sm font-medium text-primary hover:underline"
                      >
                        Edit
                      </Link>

                      <Button
                        variant="outline"
                        size="icon-sm"
                        disabled={
                          working === listing._id || listing.status === "sold"
                        }
                        aria-label={
                          listing.status === "active"
                            ? `Pause ${listing.title}`
                            : `Make ${listing.title} available`
                        }
                        onClick={() => handleAvailability(listing)}
                      >
                        {listing.status === "active" ? (
                          <Pause className="size-3.5" />
                        ) : (
                          <Play className="size-3.5" />
                        )}
                      </Button>

                      <Button
                        variant="destructive"
                        size="icon-sm"
                        aria-label={`Delete ${listing.title}`}
                        onClick={() => setPendingDelete(listing)}
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <ConfirmDialog
        open={pendingDelete !== null}
        onOpenChange={(open) => {
          if (!open) setPendingDelete(null);
        }}
        title="Delete this listing?"
        description={
          pendingDelete
            ? `"${pendingDelete.title}" will be removed from Bechedaw. This cannot be undone.`
            : undefined
        }
        confirmLabel="Delete Listing"
        destructive
        loading={deleting}
        onConfirm={handleDelete}
      />
    </div>
  );
}
