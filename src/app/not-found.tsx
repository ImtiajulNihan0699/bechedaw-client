import Link from "next/link";
import { Compass, Home } from "lucide-react";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-16 text-center text-foreground">
      <div className="mb-6 flex size-16 items-center justify-center rounded-2xl bg-primary/10 text-primary dark:bg-primary/20">
        <Compass className="size-8" />
      </div>

      <p className="text-sm font-semibold tracking-wide text-primary uppercase">
        404
      </p>

      <h1 className="mt-2 text-3xl font-bold text-foreground sm:text-4xl">
        We could not find that page
      </h1>

      <p className="mt-3 max-w-md text-sm text-muted-foreground">
        The link may be out of date, or the listing it pointed to might have
        been sold or removed.
      </p>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Link
          href="/"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
        >
          <Home className="size-4" />
          Back to Home
        </Link>

        <Link
          href="/listings"
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-border px-5 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
        >
          Browse Listings
        </Link>
      </div>
    </main>
  );
}
