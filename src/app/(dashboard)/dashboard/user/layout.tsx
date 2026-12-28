import { redirect } from "next/navigation";

import { getServerUser } from "@/lib/auth-server";

export const instant = false;

export default async function UserDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getServerUser();

  if (!user) redirect("/signin?callbackURL=/dashboard/user");

  return <>{children}</>;
}
