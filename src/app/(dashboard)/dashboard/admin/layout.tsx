import { redirect } from "next/navigation";

import { getServerUser } from "@/lib/auth-server";

// The guard below reads the session, which is a request-time read. Blocking
// here is deliberate: an unauthorised visitor must be redirected before any
// admin markup is produced, so this segment opts out of instant navigation.
export const instant = false;

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getServerUser();

  if (!user) redirect("/signin?callbackURL=/dashboard/admin");

  if (user.role !== "admin") redirect("/dashboard/user");

  return <>{children}</>;
}
