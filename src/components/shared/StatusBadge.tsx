import { Badge } from "@/components/ui/badge";
import { cn } from "cn";

/**
 * One pill for every status in the app. The colours are written with explicit
 * light and dark values so each stays readable in both themes.
 */
const styles: Record<string, string> = {
  // Listings
  available:
    "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300",
  sold: "bg-zinc-200 text-zinc-700 dark:bg-zinc-500/25 dark:text-zinc-200",
  removed:
    "bg-red-100 text-red-800 dark:bg-red-500/20 dark:text-red-300",

  // Orders and payments
  paid: "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300",
  succeeded:
    "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300",
  shipped:
    "bg-sky-100 text-sky-800 dark:bg-sky-500/20 dark:text-sky-300",
  completed:
    "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300",
  cancelled:
    "bg-red-100 text-red-800 dark:bg-red-500/20 dark:text-red-300",
  failed: "bg-red-100 text-red-800 dark:bg-red-500/20 dark:text-red-300",
  refunded:
    "bg-amber-100 text-amber-900 dark:bg-amber-500/20 dark:text-amber-300",
  unpaid:
    "bg-amber-100 text-amber-900 dark:bg-amber-500/20 dark:text-amber-300",

  // Applications and roles
  pending:
    "bg-amber-100 text-amber-900 dark:bg-amber-500/20 dark:text-amber-300",
  approved:
    "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300",
  rejected:
    "bg-red-100 text-red-800 dark:bg-red-500/20 dark:text-red-300",
  not_applicable:
    "bg-muted text-muted-foreground",
  admin:
    "bg-brand-teal/15 text-brand-teal dark:bg-brand-teal/25 dark:text-teal-200",
  seller:
    "bg-sky-100 text-sky-800 dark:bg-sky-500/20 dark:text-sky-300",
  user: "bg-muted text-muted-foreground",

  // Reviews
  visible:
    "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300",
  hidden: "bg-zinc-200 text-zinc-700 dark:bg-zinc-500/25 dark:text-zinc-200",
};

function toLabel(status: string) {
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
