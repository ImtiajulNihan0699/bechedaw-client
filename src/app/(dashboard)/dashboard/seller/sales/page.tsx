"use client";

import { useState } from "react";
import { ClipboardList } from "lucide-react";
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
import { fetchSellerOrders, updateOrderStatus } from "@/lib/api/orders";
import { getErrorMessage } from "@/lib/api-client";
import { requireClientToken } from "@/lib/auth-client";
import { useAsyncData } from "@/lib/use-async-data";
import {
  orderStatusLabel,
  sellerNextStatuses,
} from "@/lib/order-transitions";
import type { Order, OrderStatus } from "@/types";

export default function SellerSalesPage() {
  const { data, error, loading, reload } = useAsyncData(
    "seller-orders",
    async () => fetchSellerOrders(await requireClientToken())
  );

  const [updating, setUpdating] = useState<string | null>(null);

  const orders = data ?? [];

  // Only orders the server has confirmed as paid count as earnings.
  const earnings = orders
    .filter((order) => order.paymentStatus === "paid")
    .reduce((total, order) => total + (order.totalAmount ?? 0), 0);

  const awaiting = orders.filter(
    (order) => order.status === "paid" || order.status === "processing"
  ).length;

  async function handleStatusChange(order: Order, status: Order["status"]) {
    setUpdating(order._id);

    try {
      const token = await requireClientToken();

      await updateOrderStatus(order._id, status, token);

      toast.success(`Order marked as ${orderStatusLabel(status)}.`);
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
        title="Sales"
        description="Orders placed for the items you sell."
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
            label="Total sales"
            value={orders.length}
            icon={ClipboardList}
          />
          <StatCard label="Paid earnings" value={formatPrice(earnings)} />
          <StatCard
            label="Needs action"
            value={awaiting}
            hint="Paid or being prepared"
          />
        </div>
      )}

      {loading ? (
        <TableSkeleton rows={5} columns={6} />
      ) : error ? (
        <ErrorState
          title="Your sales could not be loaded"
          message={error}
          onRetry={reload}
        />
      ) : orders.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No sales yet"
          description="When someone buys one of your listings, the order appears here."
        />
      ) : (
        <OrdersTable
          orders={orders}
          showBuyer
          renderActions={(order) => {
            const next = sellerNextStatuses(order.status);

            if (next.length === 0) return null;

            return (
              <Select
                value=""
                onValueChange={(value) =>
                  handleStatusChange(order, value as OrderStatus)
                }
              >
                <SelectTrigger
                  className="h-8 w-36"
                  aria-label={`Move order ${order._id} forward`}
                  disabled={updating === order._id}
                >
                  <SelectValue placeholder="Move to..." />
                </SelectTrigger>
                <SelectContent>
                  {next.map((status) => (
                    <SelectItem key={status} value={status}>
                      {orderStatusLabel(status)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            );
          }}
        />
      )}
    </div>
  );
}
