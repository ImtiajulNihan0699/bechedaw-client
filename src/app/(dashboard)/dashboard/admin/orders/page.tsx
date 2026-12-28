"use client";

import { useState } from "react";
import { ShoppingBag } from "lucide-react";
import { toast } from "sonner";

import EmptyState from "@/components/shared/EmptyState";
import ErrorState from "@/components/shared/ErrorState";
import OrdersTable from "@/components/orders/OrdersTable";
import PageHeader from "@/components/shared/PageHeader";
import StatCard from "@/components/shared/StatCard";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { StatCardSkeleton, TableSkeleton } from "@/components/shared/Skeletons";
import { formatPrice } from "@/components/shared/Price";
import { fetchAllOrders, updateOrderStatus } from "@/lib/api/orders";
import { getErrorMessage } from "@/lib/api-client";
import { requireClientToken } from "@/lib/auth-client";
import { useAsyncData } from "@/lib/use-async-data";
import type { Order } from "@/types";

/** The order statuses the backend recognises. */
const STATUSES: { value: Order["status"]; label: string }[] = [
  { value: "pending_payment", label: "Awaiting Payment" },
  { value: "paid", label: "Paid" },
  { value: "processing", label: "Processing" },
  { value: "shipped", label: "Shipped" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
];

export default function AdminOrdersPage() {
  const { data, error, loading, reload } = useAsyncData(
    "admin-orders",
    async () => fetchAllOrders(await requireClientToken())
  );

  const [filter, setFilter] = useState<"all" | Order["status"]>("all");
  const [updating, setUpdating] = useState<string | null>(null);

  const allOrders = data ?? [];

  const orders =
    filter === "all"
      ? allOrders
      : allOrders.filter((order) => order.status === filter);

  // Only orders the server has confirmed as paid count as revenue.
  const revenue = allOrders
    .filter((order) => order.paymentStatus === "paid")
    .reduce((total, order) => total + (order.totalAmount ?? 0), 0);

  async function handleStatus(order: Order, status: Order["status"]) {
    setUpdating(order._id);

    try {
      const token = await requireClientToken();

      await updateOrderStatus(order._id, status, token);

      toast.success(`Order marked as ${status}.`);
      reload();
    } catch (cause) {
      toast.error(getErrorMessage(cause));
    } finally {
      setUpdating(null);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Orders"
        description="Every order placed on Bechedaw."
        action={
          <Button variant="outline" onClick={reload} disabled={loading}>
            Refresh
          </Button>
        }
      />

      {loading ? (
        <StatCardSkeleton count={3} />
      ) : error ? null : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard
            label="Total orders"
            value={allOrders.length}
            icon={ShoppingBag}
          />
          <StatCard label="Paid revenue" value={formatPrice(revenue)} />
          <StatCard
            label="Cancelled"
            value={
              allOrders.filter((order) => order.status === "cancelled").length
            }
          />
        </div>
      )}

      <div className="max-w-48">
        <Select
          value={filter}
          onValueChange={(value) =>
            setFilter(value as "all" | Order["status"])
          }
        >
          <SelectTrigger className="w-full" aria-label="Filter by status">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            {STATUSES.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {loading ? (
        <TableSkeleton rows={6} columns={6} />
      ) : error ? (
        <ErrorState
          title="Orders could not be loaded"
          message={error}
          onRetry={reload}
        />
      ) : orders.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title={
            filter === "all" ? "No orders yet" : "No orders with that status"
          }
          description={
            filter === "all"
              ? "Orders placed by buyers will appear here."
              : "Try a different status filter."
          }
        />
      ) : (
        <OrdersTable
          orders={orders}
          showBuyer
          renderActions={(order) => (
            <Select
              value={order.status}
              onValueChange={(value) =>
                handleStatus(order, value as Order["status"])
              }
            >
              <SelectTrigger
                className="h-8 w-32"
                aria-label={`Change status of order ${order._id}`}
                disabled={updating === order._id}
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {STATUSES.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
      )}
    </div>
  );
}
