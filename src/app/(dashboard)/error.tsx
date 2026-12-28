"use client";

import ErrorState from "@/components/shared/ErrorState";

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <ErrorState
      title="This dashboard page could not load"
      message={
        error.message ||
        "Something went wrong while loading your dashboard. Please try again."
      }
      onRetry={reset}
    />
  );
}
