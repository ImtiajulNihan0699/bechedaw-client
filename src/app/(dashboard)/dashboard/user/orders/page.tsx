"use client";

import { useState } from "react";
import { ShoppingBag } from "lucide-react";
import { toast } from "sonner";

import ButtonLink from "@/components/shared/ButtonLink";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import EmptyState from "@/components/shared/EmptyState";
import ErrorState from "@/components/shared/ErrorState";
import OrdersTable from "@/components/orders/OrdersTable";
import PageHeader from "@/components/shared/PageHeader";
import { Button } from "@/components/ui/button";
import { TableSkeleton } from "@/components/shared/Skeletons";
import { fetchMyOrders, updateOrderStatus } from "@/lib/api/orders";
import { createCheckoutSession } from "@/lib/api/payments";
import { getErrorMessage } from "@/lib/api-client";
import { requireClientToken } from "@/lib/auth-client";
import { useAsyncData } from "@/lib/use-async-data";
import type { Order } from "@/types";

export default function UserOrdersPage() {
  const { data, error, loading, reload } = useAsyncData(
    "my-orders",
    async () => fetchMyOrders(await requireClientToken())
  );

  const [working, setWorking] = useState<string | null>(null);
  const [pendingCancel, setPendingCancel] = useState<Order | null>(null);
  const [cancelling, setCancelling] = useState(false);

  const orders = data ?? [];

  /** Starts a fresh Stripe Checkout Session for an order still unpaid. */
  async function handlePay(order: Order) {
    setWorking(order._id);

    try {
      const token = await requireClientToken();
      const session = await createCheckoutSession(order._id, token);

      if (!session?.url) {
        throw new Error(
          "The server did not return a Stripe Checkout URL for this order."
        );
      }

      window.location.assign(session.url);
    } catch (cause) {
      toast.error(getErrorMessage(cause));
      setWorking(null);
    }
  }

  /** The backend only lets a buyer confirm an order it has marked shipped. */
  async function handleReceived(order: Order) {
    setWorking(order._id);

    try {
      const token = await requireClientToken();

      await updateOrderStatus(order._id, "completed", token);

      toast.success("Thanks for confirming. You can review this item now.");
      reload();
    } catch (cause) {
      toast.error(getErrorMessage(cause));
    } finally {
      setWorking(null);
    }
  }

  async function handleCancel() {
    if (!pendingCancel) return;

    setCancelling(true);

    try {
      const token = await requireClientToken();

      await updateOrderStatus(pendingCancel._id, "cancelled", token);

      toast.success("Order cancelled.");
      setPendingCancel(null);
      reload();
    } catch (cause) {
      toast.error(getErrorMessage(cause));
    } finally {
      setCancelling(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Your Orders"
        description="Everything you have bought on Bechedaw."
        action={
          <ButtonLink variant="outline" href="/listings">
            Browse Listings
          </ButtonLink>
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
            <ButtonLink href="/listings">Start Shopping</ButtonLink>
          }
        />
      ) : (
        <OrdersTable
          orders={orders}
          detailsHref={(order) => `/dashboard/user/orders/${order._id}`}
          renderActions={(order) => {
            if (order.status === "pending_payment") {
              return (
                <>
                  <Button
                    size="sm"
                    disabled={working === order._id}
                    onClick={() => handlePay(order)}
                  >
                    {working === order._id ? "Opening..." : "Pay Now"}
                  </Button>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPendingCancel(order)}
                  >
                    Cancel
                  </Button>
                </>
              );
            }

            if (order.status === "shipped") {
              return (
                <Button
                  variant="outline"
                  size="sm"
                  disabled={working === order._id}
                  onClick={() => handleReceived(order)}
                >
                  Mark Received
                </Button>
              );
            }

            return null;
          }}
        />
      )}

      <ConfirmDialog
        open={pendingCancel !== null}
        onOpenChange={(open) => {
          if (!open) setPendingCancel(null);
        }}
        title="Cancel this order?"
        description={
          pendingCancel
            ? `"${pendingCancel.listingTitle}" will be cancelled. Nothing has been charged for it.`
            : undefined
        }
        confirmLabel="Cancel Order"
        destructive
        loading={cancelling}
        onConfirm={handleCancel}
      />
    </div>
  );
}
