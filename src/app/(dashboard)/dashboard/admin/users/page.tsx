"use client";

import Image from "next/image";
import { useState } from "react";
import { Search, User, Users } from "lucide-react";
import { toast } from "sonner";

import ConfirmDialog from "@/components/shared/ConfirmDialog";
import EmptyState from "@/components/shared/EmptyState";
import ErrorState from "@/components/shared/ErrorState";
import PageHeader from "@/components/shared/PageHeader";
import StatusBadge from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { TableSkeleton } from "@/components/shared/Skeletons";
import {
  fetchUsers,
  updateUserAccountStatus,
  updateUserRole,
} from "@/lib/api/users";
import { getErrorMessage } from "@/lib/api-client";
import { authClient, requireClientToken } from "@/lib/auth-client";
import { formatDate } from "@/lib/format";
import { useAsyncData } from "@/lib/use-async-data";
import type { AccountStatus, ManagedUser, UserRole } from "@/types";

export default function AdminUsersPage() {
  const { data: session } = authClient.useSession();
  const currentUserId = session?.user?.id;

  const { data, error, loading, reload } = useAsyncData("admin-users", async () =>
    fetchUsers(await requireClientToken())
  );

  const [search, setSearch] = useState("");
  const [promoting, setPromoting] = useState<{
    user: ManagedUser;
    role: UserRole;
  } | null>(null);
  const [working, setWorking] = useState(false);
  const [suspending, setSuspending] = useState<string | null>(null);

  const users = (data ?? []).filter((user) => {
    const term = search.trim().toLowerCase();

    if (!term) return true;

    return (
      user.name?.toLowerCase().includes(term) ||
      user.email?.toLowerCase().includes(term)
    );
  });

  async function handleRoleChange() {
    if (!promoting) return;

    setWorking(true);

    try {
      const token = await requireClientToken();

      await updateUserRole(promoting.user._id, promoting.role, token);

      toast.success(
        `${promoting.user.name} is now ${
          promoting.role === "admin" ? "an administrator" : `a ${promoting.role}`
        }.`
      );

      setPromoting(null);
      reload();
    } catch (cause) {
      toast.error(getErrorMessage(cause));
    } finally {
      setWorking(false);
    }
  }

  /** Suspends or reactivates an account; the backend enforces the rest. */
  async function handleAccountStatus(
    user: ManagedUser,
    accountStatus: AccountStatus
  ) {
    setSuspending(user._id);

    try {
      const token = await requireClientToken();

      await updateUserAccountStatus(user._id, accountStatus, token);

      toast.success(
        accountStatus === "suspended"
          ? `${user.name}'s account is suspended.`
          : `${user.name}'s account is active again.`
      );

      reload();
    } catch (cause) {
      toast.error(getErrorMessage(cause));
    } finally {
      setSuspending(null);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Users"
        description="Everyone registered on Bechedaw."
        action={
          <Button variant="outline" onClick={reload} disabled={loading}>
            Refresh
          </Button>
        }
      />

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-3 size-4 text-muted-foreground" />
        <Input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search by name or email"
          aria-label="Search users"
          className="pl-10 text-foreground"
        />
      </div>

      {loading ? (
        <TableSkeleton rows={6} columns={6} />
      ) : error ? (
        <ErrorState
          title="Users could not be loaded"
          message={error}
          onRetry={reload}
        />
      ) : users.length === 0 ? (
        <EmptyState
          icon={Users}
          title={search ? "No users match that search" : "No users yet"}
          description={
            search
              ? "Try a different name or email address."
              : "Registered users will appear here."
          }
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Seller status</TableHead>
                <TableHead>Account</TableHead>
                <TableHead>Joined</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {users.map((user) => (
                <TableRow key={user._id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      {user.image ? (
                        <Image
                          src={user.image}
                          alt=""
                          width={36}
                          height={36}
                          className="size-9 rounded-full object-cover"
                        />
                      ) : (
                        <div className="flex size-9 items-center justify-center rounded-full bg-primary/10 text-primary dark:bg-primary/20">
                          <User className="size-4" />
                        </div>
                      )}

                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-foreground">
                          {user.name}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {user.email}
                        </p>
                      </div>
                    </div>
                  </TableCell>

                  <TableCell>
                    <StatusBadge status={user.role} />
                  </TableCell>

                  <TableCell>
                    <StatusBadge status={user.sellerStatus} />
                  </TableCell>

                  <TableCell>
                    <StatusBadge status={user.accountStatus ?? "active"} />
                  </TableCell>

                  <TableCell className="whitespace-nowrap text-muted-foreground">
                    {formatDate(user.createdAt)}
                  </TableCell>

                  <TableCell className="text-right">
                    {user._id === currentUserId ? (
                      <span className="text-xs text-muted-foreground">
                        That&apos;s you
                      </span>
                    ) : (
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={suspending === user._id}
                          onClick={() =>
                            handleAccountStatus(
                              user,
                              user.accountStatus === "suspended"
                                ? "active"
                                : "suspended"
                            )
                          }
                        >
                          {user.accountStatus === "suspended"
                            ? "Reactivate"
                            : "Suspend"}
                        </Button>

                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            setPromoting({
                              user,
                              role: user.role === "admin" ? "user" : "admin",
                            })
                          }
                        >
                          {user.role === "admin" ? "Remove Admin" : "Make Admin"}
                        </Button>
                      </div>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <ConfirmDialog
        open={promoting !== null}
        onOpenChange={(open) => {
          if (!open) setPromoting(null);
        }}
        title={
          promoting?.role === "admin"
            ? "Make this person an administrator?"
            : "Remove administrator access?"
        }
        description={
          promoting
            ? promoting.role === "admin"
              ? `${promoting.user.name} will be able to manage every user, listing and order on Bechedaw.`
              : `${promoting.user.name} will lose access to the admin dashboard.`
            : undefined
        }
        confirmLabel={
          promoting?.role === "admin" ? "Make Administrator" : "Remove Access"
        }
        destructive={promoting?.role !== "admin"}
        loading={working}
        onConfirm={handleRoleChange}
      />
    </div>
  );
}
