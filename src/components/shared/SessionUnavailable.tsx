"use client";

import { useRouter } from "next/navigation";

import ErrorState from "@/components/shared/ErrorState";

/**
 * Shown when the server could not reach the session store to confirm who is
 * signed in -- a temporary infrastructure failure, not a signed-out visitor.
 *
 * "Try Again" re-runs the server render (router.refresh) so a recovered
 * database is picked up without a full reload and without losing the route.
 */
export default function SessionUnavailable() {
  const router = useRouter();

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <ErrorState
        title="We couldn't load your dashboard just now"
        message="We had trouble confirming your session. This is usually temporary. Please try again in a moment."
        onRetry={() => router.refresh()}
      />
    </div>
  );
}
