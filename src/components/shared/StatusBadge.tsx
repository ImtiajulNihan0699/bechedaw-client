import { Badge } from "@/components/ui/badge";
import { cn } from "cn";

/**
 * One pill for every status the backend uses. Colours are written with
 * explicit light and dark values so each stays readable in both themes.
 */
const styles: Record<string, string> = {
  // Listing availability
  active:
    "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300",
  inactive: "bg-zinc-200 text-zinc-700 dark:bg-zinc-500/25 dark:text-zinc-200",
  sold: "bg-sky-100 text-sky-800 dark:bg-sky-500/20 dark:text-sky-300",

  // Stock, worked out from quantity rather than read from a single field.
  sold_out: "bg-sky-100 text-sky-800 dark:bg-sky-500/20 dark:text-sky-300",
  unavailable:
    "bg-zinc-200 text-zinc-700 dark:bg-zinc-500/25 dark:text-zinc-200",

  // Moderation and applications
  pending:
    "bg-amber-100 text-amber-900 dark:bg-amber-500/20 dark:text-amber-300",
  approved:
    "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300",
  rejected: "bg-red-100 text-red-800 dark:bg-red-500/20 dark:text-red-300",

  // Orders
  pending_payment:
    "bg-amber-100 text-amber-900 dark:bg-amber-500/20 dark:text-amber-300",
  paid: "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300",
  processing:
    "bg-sky-100 text-sky-800 dark:bg-sky-500/20 dark:text-sky-300",
  shipped: "bg-indigo-100 text-indigo-800 dark:bg-indigo-500/20 dark:text-indigo-300",
  completed:
    "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300",
  cancelled: "bg-red-100 text-red-800 dark:bg-red-500/20 dark:text-red-300",

  // Payments
  created:
    "bg-amber-100 text-amber-900 dark:bg-amber-500/20 dark:text-amber-300",
  failed: "bg-red-100 text-red-800 dark:bg-red-500/20 dark:text-red-300",
  refunded:
    "bg-amber-100 text-amber-900 dark:bg-amber-500/20 dark:text-amber-300",
  unpaid:
    "bg-amber-100 text-amber-900 dark:bg-amber-500/20 dark:text-amber-300",

  // Roles and accounts
  admin:
    "bg-brand-teal/15 text-brand-teal dark:bg-brand-teal/25 dark:text-teal-200",
  seller: "bg-sky-100 text-sky-800 dark:bg-sky-500/20 dark:text-sky-300",
  user: "bg-muted text-muted-foreground",
  not_applicable: "bg-muted text-muted-foreground",
  suspended: "bg-red-100 text-red-800 dark:bg-red-500/20 dark:text-red-300",

  // Reviews
  visible:
    "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300",
  hidden: "bg-zinc-200 text-zinc-700 dark:bg-zinc-500/25 dark:text-zinc-200",
};

/** Labels that read better than a plain capitalisation of the raw value. */
const labels: Record<string, string> = {
  pending_payment: "Awaiting Payment",
  not_applicable: "Not Applicable",
  created: "Started",
  active: "Available",
  inactive: "Hidden",
};

function toLabel(status: string) {
  if (labels[status]) return labels[status];

  return status
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export default function StatusBadge({
  status,
  className,
}: {
  status?: string | null;
  className?: string;
}) {
  if (!status) return null;

  const key = status.toLowerCase();

  return (
    <Badge
      variant="secondary"
      className={cn(
        "border-transparent font-medium",
        styles[key] ?? "bg-muted text-muted-foreground",
        className
      )}
    >
      {toLabel(key)}
    </Badge>
  );
}
