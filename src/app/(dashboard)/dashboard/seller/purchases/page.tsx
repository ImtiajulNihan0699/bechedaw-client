"use client";

import Link from "next/link";
import { ShoppingBag } from "lucide-react";

import EmptyState from "@/components/shared/EmptyState";
import ErrorState from "@/components/shared/ErrorState";
import OrdersTable from "@/components/orders/OrdersTable";
import PageHeader from "@/components/shared/PageHeader";
import { Button } from "@/components/ui/button";
import { TableSkeleton } from "@/components/shared/Skeletons";
import { fetchMyOrders } from "@/lib/api/orders";
import { requireClientToken } from "@/lib/auth-client";
import { useAsyncData } from "@/lib/use-async-data";

/** Sellers buy from other sellers too; these are their own orders as a buyer. */
export default function SellerPurchasesPage() {
  const { data, error, loading, reload } = useAsyncData(
    "seller-purchases",
    async () => fetchMyOrders(await requireClientToken())
  );

  const orders = data ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Purchases"
        description="Items you have bought from other sellers."
        action={
          <Button variant="outline" render={<Link href="/listings" />}>
            Browse Listings
          </Button>
        }
      />

      {loading ? (
        <TableSkeleton rows={4} columns={5} />
      ) : error ? (
        <ErrorState
          title="Your purchases could not be loaded"
          message={error}
          onRetry={reload}
        />
      ) : orders.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title="No purchases yet"
          description="Anything you buy on Bechedaw shows up here."
          action={
            <Button render={<Link href="/listings" />}>Start Shopping</Button>
          }
        />
      ) : (
        <OrdersTable
          orders={orders}
          detailsHref={(order) => `/dashboard/user/orders/${order._id}`}
        />
      )}
    </div>
  );
}
