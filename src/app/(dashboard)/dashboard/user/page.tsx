"use client";

import Link from "next/link";
import {
  ShoppingBag,
  Star,
  Store,
  Wallet,
} from "lucide-react";

import ErrorState from "@/components/shared/ErrorState";
import OrdersTable from "@/components/orders/OrdersTable";
import PageHeader from "@/components/shared/PageHeader";
import StatCard from "@/components/shared/StatCard";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/components/shared/Price";
import { StatCardSkeleton, TableSkeleton } from "@/components/shared/Skeletons";
import { fetchMyOrders } from "@/lib/api/orders";
import { requireClientToken } from "@/lib/auth-client";
import { authClient } from "@/lib/auth-client";
import { useAsyncData } from "@/lib/use-async-data";

export default function UserDashboardPage() {
  const { data: session } = authClient.useSession();

  const { data, error, loading, reload } = useAsyncData(
    "my-orders-overview",
    async () => fetchMyOrders(await requireClientToken())
  );

  const orders = data ?? [];

  // Only what the server has confirmed as paid counts as spending.
  const totalSpent = orders
    .filter((order) => order.paymentStatus === "paid")
    .reduce((total, order) => total + (order.totalAmount ?? 0), 0);

  const activeOrders = orders.filter(
    (order) =>
      order.status === "pending_payment" ||
      order.status === "paid" ||
      order.status === "processing" ||
      order.status === "shipped"
  ).length;

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome back, ${session?.user?.name?.split(" ")[0] ?? "friend"}`}
        description="A quick look at your buying activity on Bechedaw."
        action={
          <Button render={<Link href="/listings" />}>Browse Listings</Button>
        }
      />

      {loading ? (
        <StatCardSkeleton />
      ) : error ? (
        <ErrorState
          title="Your dashboard could not be loaded"
          message={error}
          onRetry={reload}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="Total orders"
            value={orders.length}
            icon={ShoppingBag}
          />
          <StatCard
            label="In progress"
            value={activeOrders}
            icon={ShoppingBag}
            hint="Awaiting payment, shipping or delivery"
          />
          <StatCard
            label="Total spent"
            value={formatPrice(totalSpent)}
            icon={Wallet}
          />
          <StatCard
            label="Reviews written"
            value="—"
            icon={Star}
            hint="See the Reviews page"
          />
        </div>
      )}

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-foreground">
            Recent orders
          </h3>

          {orders.length > 0 ? (
            <Link
              href="/dashboard/user/orders"
              className="text-sm font-medium text-primary hover:underline"
            >
              View all
            </Link>
          ) : null}
        </div>

        {loading ? (
          <TableSkeleton rows={3} columns={5} />
        ) : error ? null : orders.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-card p-8 text-center">
            <p className="text-sm text-muted-foreground">
              You have not bought anything yet.
            </p>

            <Button className="mt-4" render={<Link href="/listings" />}>
              Find something to buy
            </Button>
          </div>
        ) : (
          <OrdersTable
            orders={orders.slice(0, 5)}
            detailsHref={(order) => `/dashboard/user/orders/${order._id}`}
          />
        )}
      </section>

      <section className="rounded-xl border border-border bg-card p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-accent/15 text-accent-foreground dark:bg-accent/25">
              <Store className="size-5 text-accent" />
            </div>

            <div>
              <h3 className="text-sm font-semibold text-foreground">
                Have things to sell?
              </h3>
              <p className="text-sm text-muted-foreground">
                Apply to become a seller and list your first item.
              </p>
            </div>
          </div>

          <Button
            variant="outline"
            render={<Link href="/dashboard/user/become-seller" />}
          >
            Become a Seller
          </Button>
        </div>
      </section>
    </div>
  );
}
