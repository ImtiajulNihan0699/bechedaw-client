"use client";

import { AlertTriangle } from "lucide-react";

import { Button } from "@/components/ui/button";

export default function ErrorState({
  title = "Something went wrong",
  message,
  onRetry,
}: {
  title?: string;
  message?: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center rounded-xl border border-destructive/30 bg-destructive/5 px-6 py-12 text-center dark:bg-destructive/10"
    >
      <div className="mb-4 flex size-12 items-center justify-center rounded-full bg-destructive/10 dark:bg-destructive/20">
        <AlertTriangle className="size-6 text-destructive" />
      </div>

      <h3 className="text-base font-semibold text-foreground">{title}</h3>

      {message ? (
        <p className="mt-1 max-w-md text-sm text-muted-foreground">{message}</p>
      ) : null}

      {onRetry ? (
        <Button variant="outline" className="mt-5" onClick={onRetry}>
          Try Again
        </Button>
      ) : null}
    </div>
  );
}
