"use client";

import Link from "next/link";

import StatusBadge from "@/components/shared/StatusBadge";
import { formatPrice } from "@/components/shared/Price";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDate, shortId } from "@/lib/format";
import type { Order } from "@/types";

/**
 * One table for buyer, seller and admin order lists. `detailsHref` decides
 * where a row links to, and is left out where that role has no detail page.
 */
export default function OrdersTable({
  orders,
  detailsHref,
  showBuyer = false,
  renderActions,
}: {
  orders: Order[];
  detailsHref?: (order: Order) => string;
  showBuyer?: boolean;
  renderActions?: (order: Order) => React.ReactNode;
}) {
  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Order</TableHead>
            {showBuyer ? <TableHead>Buyer</TableHead> : null}
            <TableHead>Items</TableHead>
            <TableHead>Placed</TableHead>
            <TableHead>Total</TableHead>
            <TableHead>Status</TableHead>
            {renderActions || detailsHref ? (
              <TableHead className="text-right">Actions</TableHead>
            ) : null}
          </TableRow>
        </TableHeader>

        <TableBody>
          {orders.map((order) => (
            <TableRow key={order._id}>
              <TableCell className="font-mono text-xs text-muted-foreground">
                {shortId(order._id)}
              </TableCell>

              {showBuyer ? (
                <TableCell className="text-foreground">
                  {order.buyerName ?? shortId(order.buyerId)}
                </TableCell>
              ) : null}

              <TableCell className="max-w-56">
                <span className="line-clamp-1 text-foreground">
                  {order.items
                    ?.map((item) => `${item.title} x${item.quantity}`)
                    .join(", ") || "—"}
                </span>
              </TableCell>

              <TableCell className="whitespace-nowrap text-muted-foreground">
                {formatDate(order.createdAt)}
              </TableCell>

              <TableCell className="font-semibold whitespace-nowrap text-foreground">
                {formatPrice(order.totalAmount)}
              </TableCell>

              <TableCell>
                <StatusBadge status={order.status} />
              </TableCell>

              {renderActions || detailsHref ? (
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-2">
                    {renderActions?.(order)}

                    {detailsHref ? (
                      <Link
                        href={detailsHref(order)}
                        prefetch
                        className="text-sm font-medium text-primary hover:underline"
                      >
                        View
                      </Link>
                    ) : null}
                  </div>
                </TableCell>
              ) : null}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
