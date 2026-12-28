import { redirect } from "next/navigation";

import { getServerUser } from "@/lib/auth-server";

export const instant = false;

export default async function SellerDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getServerUser();

  if (!user) redirect("/signin?callbackURL=/dashboard/seller");

  if (user.role === "admin") return <>{children}</>;

  // Only an approved seller manages listings and sales. Anyone still waiting
  // on (or refused) approval is sent back to their application.
  if (user.role !== "seller" || user.sellerStatus !== "approved") {
    redirect("/dashboard/user/become-seller");
  }

  return <>{children}</>;
}
