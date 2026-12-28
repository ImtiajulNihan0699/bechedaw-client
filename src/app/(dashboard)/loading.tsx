import { StatCardSkeleton, TableSkeleton } from "@/components/shared/Skeletons";

export default function DashboardLoading() {
  return (
    <div className="space-y-6">
      <div className="h-8 w-48 animate-pulse rounded-md bg-muted" />
      <StatCardSkeleton />
      <TableSkeleton />
    </div>
  );
}
