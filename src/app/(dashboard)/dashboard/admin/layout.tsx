import { redirect } from "next/navigation";

import SessionUnavailable from "@/components/shared/SessionUnavailable";
import { loadServerUser } from "@/lib/auth-server";

// The guard below reads the session, which is a request-time read. Blocking
// here is deliberate: an unauthorised visitor must be redirected before any
// admin markup is produced, so this segment opts out of instant navigation.
export const instant = false;

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const result = await loadServerUser();

  // The session store was unreachable: show a temporary error instead of
  // treating the visitor as signed out or crashing the server render.
  if (result.status === "unavailable") return <SessionUnavailable />;

  if (result.status === "unauthenticated") {
    redirect("/signin?callbackURL=/dashboard/admin");
  }

  if (result.user.role !== "admin") redirect("/dashboard/user");

  return <>{children}</>;
}
