"use client";

import Link from "next/link";
import {
  ClipboardList,
  Package,
  PlusCircle,
  Wallet,
} from "lucide-react";

import ErrorState from "@/components/shared/ErrorState";
import OrdersTable from "@/components/orders/OrdersTable";
import PageHeader from "@/components/shared/PageHeader";
import StatCard from "@/components/shared/StatCard";
import { Button } from "@/components/ui/button";
import { StatCardSkeleton, TableSkeleton } from "@/components/shared/Skeletons";
import { formatPrice } from "@/components/shared/Price";
import { fetchMyListings } from "@/lib/api/listings";
import { fetchSellerOrders } from "@/lib/api/orders";
import { requireClientToken } from "@/lib/auth-client";
import { useAsyncData } from "@/lib/use-async-data";

export default function SellerDashboardPage() {
  const listings = useAsyncData("seller-overview-listings", async () =>
    fetchMyListings(await requireClientToken())
  );

  const orders = useAsyncData("seller-overview-orders", async () =>
    fetchSellerOrders(await requireClientToken())
  );

  const loading = listings.loading || orders.loading;

  const allListings = listings.data?.items ?? [];
  const allOrders = orders.data ?? [];

  // Only approved listings are visible to buyers.
  const liveListings = allListings.filter(
    (listing) =>
      listing.status === "active" && listing.moderationStatus === "approved"
  ).length;

  const awaitingReview = allListings.filter(
    (listing) => listing.moderationStatus === "pending"
  ).length;

  // Only orders the server has confirmed as paid count as earnings.
  const earnings = allOrders
    .filter((order) => order.paymentStatus === "paid")
    .reduce((total, order) => total + (order.totalAmount ?? 0), 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Seller dashboard`}
        description="How your shop is doing on Bechedaw."
        action={
          <Button render={<Link href="/dashboard/seller/listings/create" />}>
            <PlusCircle className="size-4" />
            Create Listing
          </Button>
        }
      />

      {loading ? (
        <StatCardSkeleton />
      ) : listings.error && orders.error ? (
        <ErrorState
          title="Your dashboard could not be loaded"
          message={listings.error}
          onRetry={() => {
            listings.reload();
            orders.reload();
          }}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="Total listings"
            value={allListings.length}
            icon={Package}
          />
          <StatCard
            label="Live now"
            value={liveListings}
            icon={Package}
            hint="Approved and available"
          />
          <StatCard
            label="Orders received"
            value={allOrders.length}
            icon={ClipboardList}
          />
          <StatCard
            label="Paid earnings"
            value={formatPrice(earnings)}
            icon={Wallet}
          />
        </div>
      )}

      {!loading && awaitingReview > 0 ? (
        <p className="rounded-xl border border-border bg-amber-50 p-3 text-sm text-amber-900 dark:bg-amber-500/10 dark:text-amber-200">
          {awaitingReview} of your{" "}
          {awaitingReview === 1 ? "listings is" : "listings are"} waiting for an
          administrator to approve. Buyers cannot see them yet.
        </p>
      ) : null}

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-foreground">
            Recent sales
          </h3>

          {allOrders.length > 0 ? (
            <Link
              href="/dashboard/seller/sales"
              className="text-sm font-medium text-primary hover:underline"
            >
              View all
            </Link>
          ) : null}
        </div>

        {orders.loading ? (
          <TableSkeleton rows={3} columns={6} />
        ) : orders.error ? (
          <ErrorState
            title="Sales could not be loaded"
            message={orders.error}
            onRetry={orders.reload}
          />
        ) : allOrders.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-card p-8 text-center">
            <p className="text-sm text-muted-foreground">
              No sales yet. Add a listing and share it with the community.
            </p>

            <Button
              className="mt-4"
              render={<Link href="/dashboard/seller/listings/create" />}
            >
              <PlusCircle className="size-4" />
              Create Listing
            </Button>
          </div>
        ) : (
          <OrdersTable orders={allOrders.slice(0, 5)} showBuyer />
        )}
      </section>
    </div>
  );
}
