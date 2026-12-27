"use client";

import { authClient } from "@/lib/auth-client";

export default function BecomeSellerPage() {
  const { data: session, isPending } = authClient.useSession();
  const sellerStatus = (
    session?.user as { sellerStatus?: string | null } | undefined
  )?.sellerStatus;

  if (isPending) {
    return (
      <p className="text-sm text-muted-foreground">
        Loading application status...
      </p>
    );
  }

  if (sellerStatus === "pending") {
    return (
      <section className="space-y-3">
        <h2 className="text-2xl font-bold text-foreground">
          Seller Application Under Review
        </h2>
        <p className="text-sm text-muted-foreground">
          Your application is pending approval. Seller dashboard access will
          unlock once an administrator approves it.
        </p>
      </section>
    );
  }

  if (sellerStatus === "rejected") {
    return (
      <section className="space-y-3">
        <h2 className="text-2xl font-bold text-foreground">
          Seller Application Not Approved
        </h2>
        <p className="text-sm text-muted-foreground">
          Your seller application was not approved. Please contact support for
          more information.
        </p>
      </section>
    );
  }

  return (
    <section className="space-y-3">
      <h2 className="text-2xl font-bold text-foreground">Become a Seller</h2>
      <p className="text-sm text-muted-foreground">
        The seller application form will appear here soon.
      </p>
    </section>
  );
}
