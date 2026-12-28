"use client";

import Link from "next/link";
import {
  CreditCard,
  Package,
  ShoppingBag,
  Store,
  Users,
  Wallet,
} from "lucide-react";

import ButtonLink from "@/components/shared/ButtonLink";
import ErrorState from "@/components/shared/ErrorState";
import OrdersTable from "@/components/orders/OrdersTable";
import PageHeader from "@/components/shared/PageHeader";
import StatCard from "@/components/shared/StatCard";
import { Button } from "@/components/ui/button";
import { StatCardSkeleton, TableSkeleton } from "@/components/shared/Skeletons";
import { formatPrice } from "@/components/shared/Price";
import { fetchAllListings } from "@/lib/api/listings";
import { fetchAllOrders } from "@/lib/api/orders";
import { fetchAllApplications } from "@/lib/api/seller-applications";
import { fetchUsers } from "@/lib/api/users";
import { requireClientToken } from "@/lib/auth-client";
import { useAsyncData } from "@/lib/use-async-data";

export default function AdminDashboardPage() {
  const users = useAsyncData("admin-overview-users", async () =>
    fetchUsers(await requireClientToken())
  );

  const listings = useAsyncData("admin-overview-listings", async () =>
    fetchAllListings(await requireClientToken())
  );

  const orders = useAsyncData("admin-overview-orders", async () =>
    fetchAllOrders(await requireClientToken())
  );

  const applications = useAsyncData("admin-overview-applications", async () =>
    fetchAllApplications(await requireClientToken())
  );

  const loading =
    users.loading || listings.loading || orders.loading || applications.loading;

  const allUsers = users.data ?? [];
  const allOrders = orders.data ?? [];

  // Only orders the server has confirmed as paid count as revenue.
  const revenue = allOrders
    .filter((order) => order.paymentStatus === "paid")
    .reduce((total, order) => total + (order.totalAmount ?? 0), 0);

  const pendingApplications = (applications.data ?? []).filter(
    (application) => application.status === "pending"
  ).length;

  const everythingFailed =
    Boolean(users.error) &&
    Boolean(listings.error) &&
    Boolean(orders.error) &&
    Boolean(applications.error);

  function reloadAll() {
    users.reload();
    listings.reload();
    orders.reload();
    applications.reload();
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Admin Dashboard"
        description="How Bechedaw is doing across users, listings and orders."
        action={
          <Button variant="outline" onClick={reloadAll} disabled={loading}>
            Refresh
          </Button>
        }
      />

      {loading ? (
        <StatCardSkeleton count={6} />
      ) : everythingFailed ? (
        <ErrorState
          title="The dashboard could not be loaded"
          message={users.error ?? "The Bechedaw server did not respond."}
          onRetry={reloadAll}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <StatCard label="Users" value={allUsers.length} icon={Users} />

          <StatCard
            label="Sellers"
            value={allUsers.filter((user) => user.role === "seller").length}
            icon={Store}
          />

          <StatCard
            label="Awaiting approval"
            value={pendingApplications}
            icon={Store}
            hint="Seller applications to review"
          />

          <StatCard
            label="Listings"
            value={listings.data?.pagination.total ?? 0}
            icon={Package}
          />

          <StatCard
            label="Orders"
            value={allOrders.length}
            icon={ShoppingBag}
          />

          <StatCard
            label="Paid revenue"
            value={formatPrice(revenue)}
            icon={Wallet}
            hint="Orders Stripe has confirmed"
          />
        </div>
      )}

      {pendingApplications > 0 ? (
        <section className="rounded-xl border border-amber-300 bg-amber-50 p-5 dark:border-amber-500/40 dark:bg-amber-500/10">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-sm font-semibold text-foreground">
                {pendingApplications}{" "}
                {pendingApplications === 1 ? "application" : "applications"}{" "}
                waiting for review
              </h3>
              <p className="text-sm text-muted-foreground">
                Sellers cannot list anything until you approve them.
              </p>
            </div>

            <ButtonLink href="/dashboard/admin/sellers">
              Review Applications
            </ButtonLink>
          </div>
        </section>
      ) : null}

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-foreground">
            Recent orders
          </h3>

          {allOrders.length > 0 ? (
            <Link
              href="/dashboard/admin/orders"
              className="text-sm font-medium text-primary hover:underline"
            >
              View all
            </Link>
          ) : null}
        </div>

        {orders.loading ? (
          <TableSkeleton rows={4} columns={6} />
        ) : orders.error ? (
          <ErrorState
            title="Orders could not be loaded"
            message={orders.error}
            onRetry={orders.reload}
          />
        ) : allOrders.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-card p-8 text-center">
            <p className="text-sm text-muted-foreground">
              No orders have been placed yet.
            </p>
          </div>
        ) : (
          <OrdersTable orders={allOrders.slice(0, 5)} showBuyer />
        )}
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <ButtonLink
          variant="outline"
          className="h-auto justify-start py-3"
          href="/dashboard/admin/categories"
        >
          <Package className="size-4" />
          Manage Categories
        </ButtonLink>

        <ButtonLink
          variant="outline"
          className="h-auto justify-start py-3"
          href="/dashboard/admin/listings"
        >
          <Package className="size-4" />
          Moderate Listings
        </ButtonLink>

        <ButtonLink
          variant="outline"
          className="h-auto justify-start py-3"
          href="/dashboard/admin/transactions"
        >
          <CreditCard className="size-4" />
          View Transactions
        </ButtonLink>
      </section>
    </div>
  );
}
