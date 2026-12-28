"use client";

import ErrorState from "@/components/shared/ErrorState";

export default function RootSegmentError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      <ErrorState
        title="This page could not load"
        message={
          error.message ||
          "Something went wrong while loading this page. Please try again."
        }
        onRetry={reset}
      />
    </main>
  );
}
