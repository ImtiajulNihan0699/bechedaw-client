"use client";

import Link from "next/link";

import ErrorState from "@/components/shared/ErrorState";

export default function AuthError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-brand-warm px-4 py-10 dark:bg-background">
      <div className="w-full max-w-md space-y-4">
        <ErrorState
          title="Sign-in is unavailable"
          message={
            error.message ||
            "We could not load the sign-in form. Please try again."
          }
          onRetry={reset}
        />

        <p className="text-center text-sm text-muted-foreground">
          <Link href="/" className="font-semibold text-primary hover:underline">
            Return to Bechedaw
          </Link>
        </p>
      </div>
    </main>
  );
}
