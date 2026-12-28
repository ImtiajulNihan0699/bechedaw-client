"use client";

import { useState } from "react";
import { CheckCircle2, Store } from "lucide-react";
import { toast } from "sonner";

import ApplicationTable from "@/components/admin/ApplicationTable";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TableSkeleton } from "@/components/shared/Skeletons";
import {
  approveApplication,
  fetchAllApplications,
  rejectApplication,
} from "@/lib/api/seller-applications";
import { fetchUsers } from "@/lib/api/users";
import { getErrorMessage } from "@/lib/api-client";
import { requireClientToken } from "@/lib/auth-client";
import { formatDate } from "@/lib/format";
import { useAsyncData } from "@/lib/use-async-data";
import type { SellerApplication } from "@/types";

export default function AdminSellersPage() {
  const applications = useAsyncData("admin-applications", async () =>
    fetchAllApplications(await requireClientToken())
  );

  const sellers = useAsyncData("admin-sellers", async () =>
    fetchUsers(await requireClientToken(), {
      role: "seller",
      sellerStatus: "approved",
    })
  );

  const [decision, setDecision] = useState<{
    application: SellerApplication;
    status: "approved" | "rejected";
  } | null>(null);
  const [working, setWorking] = useState(false);

  const allApplications = applications.data ?? [];
  const pending = allApplications.filter((item) => item.status === "pending");
  const reviewed = allApplications.filter((item) => item.status !== "pending");

  async function handleDecision() {
    if (!decision) return;

    setWorking(true);

    try {
      const token = await requireClientToken();

      if (decision.status === "approved") {
        await approveApplication(decision.application._id, token);
      } else {
        await rejectApplication(decision.application._id, token);
      }

      toast.success(
        decision.status === "approved"
          ? `${decision.application.shopName} can now sell on Bechedaw.`
          : `${decision.application.shopName}'s application was rejected.`
      );

      setDecision(null);
      applications.reload();
      sellers.reload();
    } catch (cause) {
      toast.error(getErrorMessage(cause));
    } finally {
      setWorking(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Sellers"
        description="Review applications and see who is selling on Bechedaw."
        action={
          <Button
            variant="outline"
            onClick={() => {
              applications.reload();
              sellers.reload();
            }}
            disabled={applications.loading}
          >
            Refresh
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Awaiting review"
          value={applications.loading ? "—" : pending.length}
          icon={Store}
        />
        <StatCard
          label="Active sellers"
          value={sellers.loading ? "—" : (sellers.data ?? []).length}
          icon={Store}
        />
        <StatCard
          label="Applications total"
          value={applications.loading ? "—" : allApplications.length}
        />
      </div>

      <Tabs defaultValue="pending">
        <TabsList>
          <TabsTrigger value="pending">
            Pending ({applications.loading ? "…" : pending.length})
          </TabsTrigger>
          <TabsTrigger value="reviewed">Reviewed</TabsTrigger>
          <TabsTrigger value="sellers">Active sellers</TabsTrigger>
        </TabsList>

        <TabsContent value="pending" className="mt-4">
          {applications.loading ? (
            <TableSkeleton rows={4} columns={6} />
          ) : applications.error ? (
            <ErrorState
              title="Applications could not be loaded"
              message={applications.error}
              onRetry={applications.reload}
            />
          ) : pending.length === 0 ? (
            <EmptyState
              icon={CheckCircle2}
              title="Nothing waiting for review"
              description="New seller applications will appear here."
            />
          ) : (
            <ApplicationTable
              rows={pending}
              onDecide={(application, status) =>
                setDecision({ application, status })
              }
            />
          )}
        </TabsContent>

        <TabsContent value="reviewed" className="mt-4">
          {applications.loading ? (
            <TableSkeleton rows={3} columns={6} />
          ) : reviewed.length === 0 ? (
            <EmptyState
              icon={Store}
              title="No reviewed applications yet"
              description="Approved and rejected applications are kept here."
            />
          ) : (
            <ApplicationTable
              rows={reviewed}
              onDecide={(application, status) =>
                setDecision({ application, status })
              }
            />
          )}
        </TabsContent>

        <TabsContent value="sellers" className="mt-4">
          {sellers.loading ? (
            <TableSkeleton rows={4} columns={4} />
          ) : sellers.error ? (
            <ErrorState
              title="Sellers could not be loaded"
              message={sellers.error}
              onRetry={sellers.reload}
            />
          ) : (sellers.data ?? []).length === 0 ? (
            <EmptyState
              icon={Store}
              title="No active sellers yet"
              description="Approve an application and the seller will show up here."
            />
          ) : (
            <div className="overflow-x-auto rounded-xl border border-border bg-card">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Joined</TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {(sellers.data ?? []).map((seller) => (
                    <TableRow key={seller._id}>
                      <TableCell className="text-sm font-medium text-foreground">
                        {seller.name}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {seller.email}
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={seller.sellerStatus} />
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-muted-foreground">
                        {formatDate(seller.createdAt)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </TabsContent>
      </Tabs>

      <ConfirmDialog
        open={decision !== null}
        onOpenChange={(open) => {
          if (!open) setDecision(null);
        }}
        title={
          decision?.status === "approved"
            ? "Approve this seller?"
            : "Reject this application?"
        }
        description={
          decision
            ? decision.status === "approved"
              ? `${decision.application.shopName} will be able to create listings and receive orders.`
              : `${decision.application.shopName} will be told the application was not approved.`
            : undefined
        }
        confirmLabel={
          decision?.status === "approved" ? "Approve Seller" : "Reject"
        }
        destructive={decision?.status === "rejected"}
        loading={working}
        onConfirm={handleDecision}
      />
    </div>
  );
}
