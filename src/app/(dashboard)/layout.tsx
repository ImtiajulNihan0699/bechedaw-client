"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Suspense, useState } from "react";
import { toast } from "sonner";
import { LogOut, Menu } from "lucide-react";

import ChatWidget from "@/components/chat/ChatWidget";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { authClient } from "@/lib/auth-client";
import {
  getDashboardRoutes,
  type DashboardNavItem,
} from "@/lib/dashboard-navigation";

function getRoleLabel(role?: string | null, sellerStatus?: string | null) {
  if (role === "admin") return "Administrator";
  if (role === "seller" && sellerStatus === "approved") return "Seller";
  if (role === "seller" && sellerStatus === "pending")
    return "Seller (Pending Approval)";
  if (role === "seller") return "Seller (Application Rejected)";
  return "Buyer";
}

function findActiveRoute(
  routes: DashboardNavItem[],
  pathname: string
): DashboardNavItem | undefined {
  return routes
    .filter(
      (route) =>
        pathname === route.href || pathname.startsWith(`${route.href}/`)
    )
    .sort((a, b) => b.href.length - a.href.length)[0];
}

// These two small components read the URL at runtime, so they sit inside Suspense.
function ActiveRouteMarker({
  href,
  routes,
}: {
  href: string;
  routes: DashboardNavItem[];
}) {
  const pathname = usePathname();
  const activeRoute = findActiveRoute(routes, pathname);

  return activeRoute?.href === href ? <span data-active="" hidden /> : null;
}

function DashboardHeaderTitle({ routes }: { routes: DashboardNavItem[] }) {
  const pathname = usePathname();
  const activeRoute = findActiveRoute(routes, pathname);

  return (
    <h1 className="text-lg font-bold text-foreground">
      {activeRoute?.title ?? "Dashboard"}
    </h1>
  );
}

type SidebarContentProps = {
  routes: DashboardNavItem[];
  userName: string;
  roleLabel: string;
  onSignOut: () => void;
  isSigningOut: boolean;
  onNavigate?: () => void;
};

function SidebarContent({
  routes,
  userName,
  roleLabel,
  onSignOut,
  isSigningOut,
  onNavigate,
}: SidebarContentProps) {
  return (
    <div className="flex h-full flex-col bg-card text-card-foreground">
      {/* Sidebar top: logo and name */}
      <div className="border-b border-border px-5 py-4">
        <Link href="/" onClick={onNavigate} className="flex items-center gap-3">
          <Image
            src="/images/logo.png"
            alt="Bechedaw"
            width={40}
            height={40}
            className="size-10 rounded-lg object-contain"
          />
          <span className="text-lg font-bold text-foreground">Bechedaw</span>
        </Link>
      </div>

      {/* Sidebar middle: role-specific navigation */}
      <nav
        aria-label="Dashboard navigation"
        className="flex-1 overflow-y-auto px-3 py-4"
      >
        <ul className="space-y-1">
          {routes.map((route) => {
            const Icon = route.icon;

            return (
              <li key={route.href}>
                <Link
                  href={route.href}
                  onClick={onNavigate}
                  className="group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground has-data-active:bg-primary has-data-active:text-primary-foreground has-data-active:hover:bg-primary"
                >
                  <Suspense fallback={null}>
                    <ActiveRouteMarker href={route.href} routes={routes} />
                  </Suspense>
                  <Icon className="size-4 shrink-0 group-has-data-active:text-accent" />
                  <span>{route.title}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Sidebar bottom: profile and sign out */}
      <div className="border-t border-border p-4">
        <div className="mb-3 min-w-0">
          <p className="truncate text-sm font-semibold text-foreground">
            {userName}
          </p>
          <p className="truncate text-xs text-muted-foreground">{roleLabel}</p>
        </div>

        <button
          type="button"
          onClick={onSignOut}
          disabled={isSigningOut}
          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-red-600 transition-colors hover:bg-red-500/10 disabled:opacity-50 dark:text-red-400"
        >
          <LogOut className="size-4" />
          Sign Out
        </button>
      </div>
    </div>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);

  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;

  const role = (user?.role as string | undefined) ?? "user";
  const sellerStatus = (user as { sellerStatus?: string | null } | undefined)
    ?.sellerStatus;

  const routes = getDashboardRoutes(role, sellerStatus);

  async function handleSignOut() {
    setIsSigningOut(true);

    try {
      const result = await authClient.signOut();

      if (result.error) {
        throw new Error(result.error.message || "Sign out failed.");
      }

      setIsMobileOpen(false);
      toast.success("Signed out successfully!");

      router.replace("/");
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to sign out. Please try again."
      );
    } finally {
      setIsSigningOut(false);
    }
  }

  const sidebarProps = {
    routes,
    userName: user?.name ?? "Guest",
    roleLabel: getRoleLabel(role, sellerStatus),
    onSignOut: handleSignOut,
    isSigningOut,
  };

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-border lg:block">
        <div className="sticky top-0 h-screen">
          <SidebarContent {...sidebarProps} />
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Header: current page title and mobile sidebar toggle */}
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border bg-card px-4 sm:px-6">
          <Sheet open={isMobileOpen} onOpenChange={setIsMobileOpen}>
            <SheetTrigger
              aria-label="Open dashboard menu"
              className="inline-flex size-9 items-center justify-center rounded-md text-foreground transition-colors hover:bg-muted lg:hidden"
            >
              <Menu className="size-5" />
            </SheetTrigger>

            <SheetContent
              side="left"
              className="w-72 gap-0 border-border bg-card p-0"
            >
              <SidebarContent
                {...sidebarProps}
                onNavigate={() => setIsMobileOpen(false)}
              />
            </SheetContent>
          </Sheet>

          <Suspense
            fallback={
              <h1 className="text-lg font-bold text-foreground">Dashboard</h1>
            }
          >
            <DashboardHeaderTitle routes={routes} />
          </Suspense>
        </header>

        {/* Main area */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          {isPending ? (
            <p className="text-sm text-muted-foreground">
              Loading your dashboard...
            </p>
          ) : !user ? (
            <section className="space-y-3">
              <h2 className="text-2xl font-bold text-foreground">
                Sign in to view your dashboard
              </h2>
              <p className="text-sm text-muted-foreground">
                Please sign in to access your Bechedaw dashboard.
              </p>
              <Link
                href="/signin"
                className="inline-flex rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
              >
                Sign In
              </Link>
            </section>
          ) : (
            children
          )}
        </main>
      </div>

      {/* The dashboard group has its own layout, so the assistant is mounted
          here as well as in (root). A page is only ever in one group, so the
          launcher is never rendered twice. */}
      <ChatWidget />
    </div>
  );
}
