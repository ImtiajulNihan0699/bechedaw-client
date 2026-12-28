/** Shared formatting helpers so dates and labels read the same everywhere. */

export function formatDate(value?: string | null) {
  if (!value) return "—";

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
}

export function formatDateTime(value?: string | null) {
  if (!value) return "—";

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
}

const CONDITION_LABELS: Record<string, string> = {
  new: "New",
  like_new: "Like new",
  good: "Good",
  fair: "Fair",
  used: "Used",
};

export function formatCondition(value?: string | null) {
  if (!value) return "Not specified";

  return CONDITION_LABELS[value] ?? value;
}

/** Shortens a Mongo id for display in tables. */
export function shortId(value?: string | null) {
  if (!value) return "—";

  return value.length > 10 ? `${value.slice(0, 8)}...` : value;
}
