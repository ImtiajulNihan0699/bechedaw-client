"use client";

import { CreditCard } from "lucide-react";

import EmptyState from "@/components/shared/EmptyState";
import ErrorState from "@/components/shared/ErrorState";
import PageHeader from "@/components/shared/PageHeader";
import StatCard from "@/components/shared/StatCard";
import StatusBadge from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { StatCardSkeleton, TableSkeleton } from "@/components/shared/Skeletons";
import { formatPrice } from "@/components/shared/Price";
import { fetchPayments } from "@/lib/api/payments";
import { requireClientToken } from "@/lib/auth-client";
import { formatDateTime, shortId } from "@/lib/format";
import { useAsyncData } from "@/lib/use-async-data";

export default function AdminTransactionsPage() {
  const { data, error, loading, reload } = useAsyncData(
    "admin-payments",
    async () => fetchPayments(await requireClientToken())
  );

  const payments = data ?? [];

  const succeeded = payments.filter(
    (payment) => payment.status === "succeeded"
  );

  const collected = succeeded.reduce(
    (total, payment) => total + (payment.amount ?? 0),
    0
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Transactions"
        description="Stripe payments recorded against Bechedaw orders."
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
            label="Payments"
            value={payments.length}
            icon={CreditCard}
          />
          <StatCard label="Collected" value={formatPrice(collected)} />
          <StatCard
            label="Failed or refunded"
            value={
              payments.filter(
                (payment) =>
                  payment.status === "failed" || payment.status === "refunded"
              ).length
            }
          />
        </div>
      )}

      {loading ? (
        <TableSkeleton rows={5} columns={5} />
      ) : error ? (
        <ErrorState
          title="Transactions could not be loaded"
          message={error}
          onRetry={reload}
        />
      ) : payments.length === 0 ? (
        <EmptyState
          icon={CreditCard}
          title="No transactions yet"
          description="Payments appear here once buyers complete Stripe Checkout."
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Payment</TableHead>
                <TableHead>Order</TableHead>
                <TableHead>Buyer</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>When</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {payments.map((payment) => (
                <TableRow key={payment._id}>
                  <TableCell className="font-mono text-xs text-muted-foreground">
                    {shortId(payment._id)}
                  </TableCell>

                  <TableCell className="font-mono text-xs text-muted-foreground">
                    {shortId(payment.orderId)}
                  </TableCell>

                  <TableCell className="text-sm text-foreground">
                    {payment.buyerName ?? shortId(payment.buyerId)}
                  </TableCell>

                  <TableCell className="font-semibold whitespace-nowrap text-foreground">
                    {formatPrice(payment.amount)}
                  </TableCell>

                  <TableCell className="whitespace-nowrap text-muted-foreground">
                    {formatDateTime(payment.createdAt)}
                  </TableCell>

                  <TableCell>
                    <StatusBadge status={payment.status} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
