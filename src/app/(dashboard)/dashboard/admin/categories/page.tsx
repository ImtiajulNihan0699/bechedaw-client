"use client";

import Image from "next/image";
import { useState } from "react";
import { Pencil, PlusCircle, Tag, Trash2 } from "lucide-react";
import { toast } from "sonner";

import CategoryDialog from "@/components/admin/CategoryDialog";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import EmptyState from "@/components/shared/EmptyState";
import ErrorState from "@/components/shared/ErrorState";
import PageHeader from "@/components/shared/PageHeader";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { TableSkeleton } from "@/components/shared/Skeletons";
import { deleteCategory, fetchCategories } from "@/lib/api/categories";
import { getErrorMessage } from "@/lib/api-client";
import { requireClientToken } from "@/lib/auth-client";
import { useAsyncData } from "@/lib/use-async-data";
import type { Category } from "@/types";

export default function AdminCategoriesPage() {
  const { data, error, loading, reload } = useAsyncData(
    "admin-categories",
    fetchCategories
  );

  const [editing, setEditing] = useState<Category | null>(null);
  const [creating, setCreating] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<Category | null>(null);
  const [deleting, setDeleting] = useState(false);

  const categories = data ?? [];

  async function handleDelete() {
    if (!pendingDelete) return;

    setDeleting(true);

    try {
      const token = await requireClientToken();

      await deleteCategory(pendingDelete._id, token);

      toast.success(`"${pendingDelete.name}" deleted.`);
      setPendingDelete(null);
      reload();
    } catch (cause) {
      toast.error(getErrorMessage(cause));
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Categories"
        description="Categories buyers use to browse listings."
        action={
          <Button onClick={() => setCreating(true)}>
            <PlusCircle className="size-4" />
            Add Category
          </Button>
        }
      />

      {loading ? (
        <TableSkeleton rows={5} columns={4} />
      ) : error ? (
        <ErrorState
          title="Categories could not be loaded"
          message={error}
          onRetry={reload}
        />
      ) : categories.length === 0 ? (
        <EmptyState
          icon={Tag}
          title="No categories yet"
          description="Add the first category so sellers can file their listings."
          action={
            <Button onClick={() => setCreating(true)}>
              <PlusCircle className="size-4" />
              Add Category
            </Button>
          }
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Category</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Listings</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {categories.map((category) => (
                <TableRow key={category._id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="relative size-10 shrink-0 overflow-hidden rounded-md bg-muted">
                        {category.image ? (
                          <Image
                            src={category.image}
                            alt=""
                            fill
                            sizes="40px"
                            className="object-cover"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-primary">
                            <Tag className="size-4" />
                          </div>
                        )}
                      </div>

                      <span className="text-sm font-medium text-foreground">
                        {category.name}
                      </span>
                    </div>
                  </TableCell>

                  <TableCell className="max-w-72">
                    <span className="line-clamp-2 text-sm text-muted-foreground">
                      {category.description || "—"}
                    </span>
                  </TableCell>

                  <TableCell className="text-muted-foreground">
                    {category.listingCount ?? "—"}
                  </TableCell>

                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        variant="outline"
                        size="icon-sm"
                        aria-label={`Edit ${category.name}`}
                        onClick={() => setEditing(category)}
                      >
                        <Pencil className="size-3.5" />
                      </Button>

                      <Button
                        variant="destructive"
                        size="icon-sm"
                        aria-label={`Delete ${category.name}`}
                        onClick={() => setPendingDelete(category)}
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <CategoryDialog
        open={creating || editing !== null}
        category={editing}
        onOpenChange={(open) => {
          if (!open) {
            setCreating(false);
            setEditing(null);
          }
        }}
        onSaved={reload}
      />

      <ConfirmDialog
        open={pendingDelete !== null}
        onOpenChange={(open) => {
          if (!open) setPendingDelete(null);
        }}
        title="Delete this category?"
        description={
          pendingDelete
            ? `"${pendingDelete.name}" will be removed. Listings filed under it may need a new category.`
            : undefined
        }
        confirmLabel="Delete Category"
        destructive
        loading={deleting}
        onConfirm={handleDelete}
      />
    </div>
  );
}
