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

export default function UserOrdersPage() {
  const { data, error, loading, reload } = useAsyncData(
    "my-orders",
    async () => fetchMyOrders(await requireClientToken())
  );

  const orders = data ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Your Orders"
        description="Everything you have bought on Bechedaw."
        action={
          <Button variant="outline" render={<Link href="/listings" />}>
            Browse Listings
          </Button>
        }
      />

      {loading ? (
        <TableSkeleton rows={5} columns={5} />
      ) : error ? (
        <ErrorState
          title="Your orders could not be loaded"
          message={error}
          onRetry={reload}
        />
      ) : orders.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title="No orders yet"
          description="When you buy something on Bechedaw it will show up here."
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
