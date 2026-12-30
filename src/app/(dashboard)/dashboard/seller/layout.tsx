import { redirect } from "next/navigation";

import SessionUnavailable from "@/components/shared/SessionUnavailable";
import { loadServerUser } from "@/lib/auth-server";

export const instant = false;

export default async function SellerDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const result = await loadServerUser();

  if (result.status === "unavailable") return <SessionUnavailable />;

  if (result.status === "unauthenticated") {
    redirect("/signin?callbackURL=/dashboard/seller");
  }

  const user = result.user;

  if (user.role === "admin") return <>{children}</>;

  // Only an approved seller manages listings and sales. Anyone still waiting
  // on (or refused) approval is sent back to their application.
  if (user.role !== "seller" || user.sellerStatus !== "approved") {
    redirect("/dashboard/user/become-seller");
  }

  return <>{children}</>;
}
