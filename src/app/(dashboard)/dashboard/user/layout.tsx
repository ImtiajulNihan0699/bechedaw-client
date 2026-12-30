import { redirect } from "next/navigation";

import SessionUnavailable from "@/components/shared/SessionUnavailable";
import { loadServerUser } from "@/lib/auth-server";

export const instant = false;

export default async function UserDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const result = await loadServerUser();

  if (result.status === "unavailable") return <SessionUnavailable />;

  if (result.status === "unauthenticated") {
    redirect("/signin?callbackURL=/dashboard/user");
  }

  return <>{children}</>;
}
