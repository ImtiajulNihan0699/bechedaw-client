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
import { fetchListings } from "@/lib/api/listings";
import { fetchSellerOrders } from "@/lib/api/orders";
import { authClient, requireClientToken } from "@/lib/auth-client";
import { useAsyncData } from "@/lib/use-async-data";

export default function SellerDashboardPage() {
  const { data: session } = authClient.useSession();
  const sellerId = session?.user?.id;

  const listings = useAsyncData(
    `seller-overview-listings:${sellerId ?? ""}`,
    async () =>
      fetchListings({ sellerId, limit: 100 }, await requireClientToken())
  );

  const orders = useAsyncData("seller-overview-orders", async () =>
    fetchSellerOrders(await requireClientToken())
  );

  const loading = listings.loading || orders.loading;

  const allListings = listings.data?.items ?? [];
  const allOrders = orders.data ?? [];

  const activeListings = allListings.filter(
    (listing) => listing.status === "available"
  ).length;

  const revenue = allOrders
    .filter((order) => order.status !== "cancelled")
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
            label="Available now"
            value={activeListings}
            icon={Package}
          />
          <StatCard
            label="Orders received"
            value={allOrders.length}
            icon={ClipboardList}
          />
          <StatCard
            label="Revenue"
            value={formatPrice(revenue)}
            icon={Wallet}
          />
        </div>
      )}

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
