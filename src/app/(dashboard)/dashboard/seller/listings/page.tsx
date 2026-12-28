"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Package, PlusCircle, Trash2 } from "lucide-react";
import { toast } from "sonner";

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
import { deleteListing, fetchListings } from "@/lib/api/listings";
import { getErrorMessage } from "@/lib/api-client";
import { authClient, requireClientToken } from "@/lib/auth-client";
import { formatDate } from "@/lib/format";
import { useAsyncData } from "@/lib/use-async-data";
import type { Listing } from "@/types";

export default function SellerListingsPage() {
  const { data: session } = authClient.useSession();
  const sellerId = session?.user?.id;

  const { data, error, loading, reload } = useAsyncData(
    `seller-listings:${sellerId ?? ""}`,
    async () => {
      const token = await requireClientToken();

      return fetchListings({ sellerId, limit: 100 }, token);
    }
  );

  const [pendingDelete, setPendingDelete] = useState<Listing | null>(null);
  const [deleting, setDeleting] = useState(false);

  const listings = data?.items ?? [];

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
          <Button render={<Link href="/dashboard/seller/listings/create" />}>
            <PlusCircle className="size-4" />
            Create Listing
          </Button>
        }
      />

      {loading ? (
        <TableSkeleton rows={5} columns={5} />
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
            <Button render={<Link href="/dashboard/seller/listings/create" />}>
              <PlusCircle className="size-4" />
              Create Listing
            </Button>
          }
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Item</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Status</TableHead>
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

                  <TableCell>
                    <StatusBadge status={listing.status} />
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
