"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Package, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";

import ConfirmDialog from "@/components/shared/ConfirmDialog";
import EmptyState from "@/components/shared/EmptyState";
import ErrorState from "@/components/shared/ErrorState";
import PageHeader from "@/components/shared/PageHeader";
import StatusBadge from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
  fetchListings,
  updateListing,
} from "@/lib/api/listings";
import { getErrorMessage } from "@/lib/api-client";
import { requireClientToken } from "@/lib/auth-client";
import { formatDate } from "@/lib/format";
import { useAsyncData } from "@/lib/use-async-data";
import type { Listing, ListingStatus } from "@/types";

const MODERATION_STATUSES: { value: ListingStatus; label: string }[] = [
  { value: "available", label: "Available" },
  { value: "sold", label: "Sold" },
  { value: "removed", label: "Removed" },
];

export default function AdminListingsPage() {
  const { data, error, loading, reload } = useAsyncData(
    "admin-listings",
    async () => fetchListings({ limit: 100 }, await requireClientToken())
  );

  const [search, setSearch] = useState("");
  const [pendingDelete, setPendingDelete] = useState<Listing | null>(null);
  const [working, setWorking] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const listings = (data?.items ?? []).filter((listing) => {
    const term = search.trim().toLowerCase();

    if (!term) return true;

    return (
      listing.title?.toLowerCase().includes(term) ||
      listing.sellerName?.toLowerCase().includes(term)
    );
  });

  async function handleStatus(listing: Listing, status: ListingStatus) {
    setWorking(listing._id);

    try {
      const token = await requireClientToken();

      await updateListing(listing._id, { status }, token);

      toast.success(`"${listing.title}" marked as ${status}.`);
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
        title="Listings"
        description="Moderate everything listed on Bechedaw."
        action={
          <Button variant="outline" onClick={reload} disabled={loading}>
            Refresh
          </Button>
        }
      />

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-3 size-4 text-muted-foreground" />
        <Input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search by title or seller"
          aria-label="Search listings"
          className="pl-10 text-foreground"
        />
      </div>

      {loading ? (
        <TableSkeleton rows={6} columns={6} />
      ) : error ? (
        <ErrorState
          title="Listings could not be loaded"
          message={error}
          onRetry={reload}
        />
      ) : listings.length === 0 ? (
        <EmptyState
          icon={Package}
          title={search ? "No listings match that search" : "No listings yet"}
          description={
            search
              ? "Try a different title or seller name."
              : "Listings created by sellers will appear here."
          }
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Item</TableHead>
                <TableHead>Seller</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Listed</TableHead>
                <TableHead>Status</TableHead>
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
                        className="line-clamp-2 max-w-48 text-sm font-medium text-foreground hover:text-primary hover:underline"
                      >
                        {listing.title}
                      </Link>
                    </div>
                  </TableCell>

                  <TableCell className="text-sm text-muted-foreground">
                    {listing.sellerName ?? "—"}
                  </TableCell>

                  <TableCell className="font-semibold whitespace-nowrap text-foreground">
                    {formatPrice(listing.price)}
                  </TableCell>

                  <TableCell className="whitespace-nowrap text-muted-foreground">
                    {formatDate(listing.createdAt)}
                  </TableCell>

                  <TableCell>
                    <StatusBadge status={listing.status} />
                  </TableCell>

                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Select
                        value={listing.status}
                        onValueChange={(value) =>
                          handleStatus(listing, value as ListingStatus)
                        }
                      >
                        <SelectTrigger
                          className="h-8 w-32"
                          aria-label={`Change status of ${listing.title}`}
                          disabled={working === listing._id}
                        >
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {MODERATION_STATUSES.map((item) => (
                            <SelectItem key={item.value} value={item.value}>
                              {item.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>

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
            ? `"${pendingDelete.title}" will be removed from Bechedaw permanently.`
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
