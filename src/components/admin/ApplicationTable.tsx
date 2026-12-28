"use client";

import { CheckCircle2, XCircle } from "lucide-react";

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
import { formatDate } from "@/lib/format";
import type { SellerApplication } from "@/types";

export default function ApplicationTable({
  rows,
  onDecide,
}: {
  rows: SellerApplication[];
  onDecide: (
    application: SellerApplication,
    status: "approved" | "rejected"
  ) => void;
}) {
  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Shop</TableHead>
            <TableHead>Applicant</TableHead>
            <TableHead>Contact</TableHead>
            <TableHead>Applied</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Decision</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {rows.map((application) => (
            <TableRow key={application._id}>
              <TableCell>
                <p className="text-sm font-medium text-foreground">
                  {application.shopName}
                </p>
                <p className="line-clamp-2 max-w-64 text-xs text-muted-foreground">
                  {application.description}
                </p>
              </TableCell>

              <TableCell>
                <p className="text-sm text-foreground">
                  {application.applicant?.name ?? "—"}
                </p>
                <p className="text-xs text-muted-foreground">
                  {application.applicant?.email ?? ""}
                </p>
              </TableCell>

              <TableCell className="text-sm text-muted-foreground">
                <p>{application.phone}</p>
                <p className="line-clamp-1 max-w-40">{application.address}</p>
              </TableCell>

              <TableCell className="whitespace-nowrap text-muted-foreground">
                {formatDate(application.createdAt)}
              </TableCell>

              <TableCell>
                <StatusBadge status={application.status} />
              </TableCell>

              <TableCell className="text-right">
                {application.status === "pending" ? (
                  <div className="flex items-center justify-end gap-2">
                    <Button
                      size="sm"
                      onClick={() => onDecide(application, "approved")}
                    >
                      <CheckCircle2 className="size-3.5" />
                      Approve
                    </Button>

                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => onDecide(application, "rejected")}
                    >
                      <XCircle className="size-3.5" />
                      Reject
                    </Button>
                  </div>
                ) : (
                  <span className="text-xs text-muted-foreground">
                    Reviewed {formatDate(application.reviewedAt)}
                  </span>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
