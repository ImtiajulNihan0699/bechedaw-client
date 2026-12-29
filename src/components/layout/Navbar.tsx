
"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import ThemeToggle from "@/components/layout/ThemeToggle";
import CartLink from "@/components/layout/CartLink";
import { authClient } from "@/lib/auth-client";
import {
  getDashboardHref,
  getProfileHref,
} from "@/lib/dashboard-navigation";

import {
  Menu,
  Search,
  User,
  LayoutDashboard,
  Settings,
  LogOut,
  ChevronDown,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

const navLinks = [
  { name: "Home", href: "/" },
  { name: "Browse Listings", href: "/listings" },
  { name: "Categories", href: "/categories" },
  { name: "About Us", href: "/about" },
  { name: "Contact", href: "/contact" },
];

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const profileRef = useRef<HTMLDivElement>(null);

  const router = useRouter();

  // Close the profile dropdown on an outside click or the Escape key, the
  // behaviour people expect from a menu that is not a modal.
  useEffect(() => {
    if (!isProfileOpen) return;

    function handlePointerDown(event: MouseEvent) {
      if (!profileRef.current?.contains(event.target as Node)) {
        setIsProfileOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setIsProfileOpen(false);
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isProfileOpen]);

  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;

  const userRole = user?.role as string | null | undefined;

  const dashboardHref = getDashboardHref(user);
  const profileHref = getProfileHref(user);

  function getRoleLabel(role?: string | null) {
    if (role === "admin") return "Administrator";
    if (role === "seller") return "Seller";
    return "Buyer";
  }

  async function handleSignOut() {
    try {
      const result = await authClient.signOut();

      if (result.error) {
        throw new Error(result.error.message || "Sign out failed.");
      }

      setIsProfileOpen(false);
      setIsMenuOpen(false);

      toast.success("Signed out successfully!");

      router.replace("/");
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to sign out. Please try again."
      );
    }
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background text-foreground">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">

        {/* Logo */}
        <Link href="/" className="shrink-0">
          <Image
            src="/images/logo.png"
            alt="Bechedaw"
            width={240}
            height={80}
            preload
            className="h-auto w-40 object-contain"
          />
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-7 lg:flex">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
            >
              {link.name}
            </Link>
          ))}
        </div>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-2 lg:flex">
          <ThemeToggle />

          <Link
            href="/listings"
            aria-label="Search listings"
            className="inline-flex size-9 items-center justify-center rounded-md text-foreground transition-colors hover:bg-muted"
          >
            <Search className="size-5" />
          </Link>

          <CartLink />

          {!isPending &&
            (user ? (
              <>
                {/* Dashboard */}
                <Link
                  href={dashboardHref}
                  className="inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-primary transition-colors hover:bg-muted"
                >
                  <LayoutDashboard className="size-4" />
                  Dashboard
                </Link>

                {/* Profile Dropdown */}
                <div className="relative" ref={profileRef}>
                  <button
                    type="button"
                    onClick={() => setIsProfileOpen(!isProfileOpen)}
                    aria-haspopup="menu"
                    aria-expanded={isProfileOpen}
                    aria-label="Open your account menu"
                    className="flex items-center gap-2 rounded-full border border-border p-1.5 pr-3 transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  >
                    {user.image ? (
                      <div
                        role="img"
                        aria-label={`${user.name}'s profile picture`}
                        className="size-9 rounded-full bg-cover bg-center"
                        style={{
                          backgroundImage: `url("${user.image}")`,
                        }}
                      />
                    ) : (
                      <div className="flex size-9 items-center justify-center rounded-full bg-primary text-primary-foreground">
                        <User className="size-5" />
                      </div>
                    )}

                    <span className="max-w-28 truncate text-sm font-medium text-foreground">
                      {user.name}
                    </span>

                    <ChevronDown className="size-4 text-muted-foreground" />
                  </button>

                  {isProfileOpen && (
                    <div
                      role="menu"
                      className="absolute right-0 mt-2 w-64 rounded-xl border border-border bg-popover p-2 text-popover-foreground shadow-lg duration-150 animate-in fade-in-0 zoom-in-95 slide-in-from-top-1"
                    >

                      {/* User Information */}
                      <div className="border-b border-border px-3 py-3">
                        <p className="truncate text-sm font-semibold">
                          {user.name}
                        </p>

                        <p className="truncate text-xs text-muted-foreground">
                          {user.email}
                        </p>

                        <p className="mt-2 inline-block rounded-full bg-secondary px-2.5 py-1 text-xs font-medium text-secondary-foreground">
                          {getRoleLabel(userRole)}
                        </p>
                      </div>

                      {/* Profile Settings */}
                      <Link
                        href={profileHref}
                        onClick={() => setIsProfileOpen(false)}
                        className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-sm text-foreground transition-colors hover:bg-muted"
                      >
                        <Settings className="size-4" />
                        Profile Settings
                      </Link>

                      {/* Sign Out */}
                      <button
                        type="button"
                        onClick={handleSignOut}
                        className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-sm text-red-600 transition-colors hover:bg-red-500/10 dark:text-red-400"
                      >
                        <LogOut className="size-4" />
                        Sign Out
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                {/* Login */}
                <Link
                  href="/signin"
                  className="rounded-md px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted"
                >
                  Login
                </Link>

                {/* Start Selling */}
                <Link
                  href="/signup"
                  className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
                >
                  Start Selling
                </Link>
              </>
            ))}
        </div>

        {/* Mobile Navigation */}
        <div className="lg:hidden">
          <Sheet open={isMenuOpen} onOpenChange={setIsMenuOpen}>
            <SheetTrigger
              className="inline-flex size-10 items-center justify-center rounded-md text-foreground transition-colors hover:bg-muted"
              aria-label="Open menu"
            >
              <Menu className="size-6" />
            </SheetTrigger>

            <SheetContent
              side="right"
              className="w-75 border-border bg-background text-foreground sm:w-87.5"
            >
              <SheetHeader>
                <SheetTitle className="text-left">
                  <Image
                    src="/images/logo.png"
                    alt="Bechedaw"
                    width={150}
                    height={50}
                    className="h-10 w-auto object-contain"
                  />
                </SheetTitle>
              </SheetHeader>

              {/* Mobile User Information */}
              {!isPending && user && (
                <div className="mt-5 flex items-center gap-3 border-b border-border pb-5">
                  {user.image ? (
                    <div
                      role="img"
                      aria-label={`${user.name}'s profile picture`}
                      className="size-11 shrink-0 rounded-full bg-cover bg-center"
                      style={{
                        backgroundImage: `url("${user.image}")`,
                      }}
                    />
                  ) : (
                    <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                      <User className="size-5" />
                    </div>
                  )}

                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">
                      {user.name}
                    </p>

                    <p className="text-xs text-muted-foreground">
                      {getRoleLabel(userRole)}
                    </p>
                  </div>
                </div>
              )}

              {/* Mobile Links */}
              <div className="mt-6 flex flex-col gap-2">
                {navLinks.map((link) => (
                  <Link
                    key={link.name}
                    href={link.href}
                    onClick={() => setIsMenuOpen(false)}
                    className="rounded-md px-3 py-3 text-sm font-medium text-foreground transition-colors hover:bg-muted hover:text-primary"
                  >
                    {link.name}
                  </Link>
                ))}
              </div>

              {/* Mobile Cart */}
              <div className="mt-4 flex items-center justify-between border-b border-border pb-4">
                <span className="text-sm font-medium text-muted-foreground">
                  Your cart
                </span>
                <CartLink onNavigate={() => setIsMenuOpen(false)} />
              </div>

              {/* Mobile Theme Toggle */}
              <div className="mt-4 flex items-center justify-between border-b border-border pb-4">
                <span className="text-sm font-medium text-muted-foreground">
                  Appearance
                </span>
                <ThemeToggle />
              </div>

              {/* Mobile Actions */}
              <div className="mt-6 flex flex-col gap-3">
                {!isPending &&
                  (user ? (
                    <>
                      <Button
                        className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                        onClick={() => {
                          setIsMenuOpen(false);
                          router.push(dashboardHref);
                        }}
                      >
                        <LayoutDashboard className="mr-2 size-4" />
                        Dashboard
                      </Button>

                      <Button
                        variant="outline"
                        className="w-full border-border"
                        onClick={() => {
                          setIsMenuOpen(false);
                          router.push(profileHref);
                        }}
                      >
                        <Settings className="mr-2 size-4" />
                        Profile Settings
                      </Button>

                      <Button
                        variant="outline"
                        className="w-full border-border text-red-600 hover:bg-red-500/10 hover:text-red-600 dark:text-red-400"
                        onClick={handleSignOut}
                      >
                        <LogOut className="mr-2 size-4" />
                        Sign Out
                      </Button>
                    </>
                  ) : (
                    <>
                      <Button
                        variant="outline"
                        className="w-full border-border"
                        onClick={() => {
                          setIsMenuOpen(false);
                          router.push("/signin");
                        }}
                      >
                        Login
                      </Button>

                      <Button
                        className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                        onClick={() => {
                          setIsMenuOpen(false);
                          router.push("/signup");
                        }}
                      >
                        Start Selling
                      </Button>
                    </>
                  ))}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </nav>
    </header>
  );
}
