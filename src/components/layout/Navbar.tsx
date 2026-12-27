
"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  Menu,
  Search,
  User,
  LayoutDashboard,
  Settings,
  LogOut,
  ChevronDown,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { authClient } from "@/lib/auth-client";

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

  const router = useRouter();

  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;

  // Allow recognition of the admin role assigned directly in MongoDB.
  const userRole = user?.role as string | null | undefined;

  const dashboardHref =
    userRole === "admin"
      ? "/admin/dashboard"
      : userRole === "seller"
        ? "/seller/dashboard"
        : "/user/dashboard";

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
    <header className="sticky top-0 z-50 w-full border-b border-gray-100 bg-white">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">

        {/* Logo */}
        <Link href="/" className="shrink-0">
          <Image
            src="/images/logo.png"
            alt="Bechedaw"
            width={240}
            height={80}
            priority
            className="h-auto w-40 object-contain"
          />
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-7 lg:flex">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              className="text-sm font-medium text-gray-600 transition-colors hover:text-[#087F70]"
            >
              {link.name}
            </Link>
          ))}
        </div>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-2 lg:flex">
          <Button variant="ghost" size="icon" aria-label="Search listings">
            <Search className="size-5" />
          </Button>

          {!isPending &&
            (user ? (
              <>
                {/* Dashboard */}
                <Link
                  href={dashboardHref}
                  className="inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-[#087F70] transition-colors hover:bg-gray-100"
                >
                  <LayoutDashboard className="size-4" />
                  Dashboard
                </Link>

                {/* Profile Dropdown */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setIsProfileOpen(!isProfileOpen)}
                    className="flex items-center gap-2 rounded-full border border-gray-200 p-1.5 pr-3 transition-colors hover:bg-gray-50"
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
                      <div className="flex size-9 items-center justify-center rounded-full bg-[#087F70] text-white">
                        <User className="size-5" />
                      </div>
                    )}

                    <span className="max-w-28 truncate text-sm font-medium text-gray-700">
                      {user.name}
                    </span>

                    <ChevronDown className="size-4 text-gray-500" />
                  </button>

                  {isProfileOpen && (
                    <div className="absolute right-0 mt-2 w-64 rounded-xl border border-gray-100 bg-white p-2 shadow-lg">

                      {/* User Information */}
                      <div className="border-b border-gray-100 px-3 py-3">
                        <p className="truncate text-sm font-semibold text-gray-800">
                          {user.name}
                        </p>

                        <p className="truncate text-xs text-gray-500">
                          {user.email}
                        </p>

                        <p className="mt-2 inline-block rounded-full bg-[#E6F4F1] px-2.5 py-1 text-xs font-medium text-[#087F70]">
                          {getRoleLabel(userRole)}
                        </p>
                      </div>

                      {/* Profile Settings */}
                      <button
                        type="button"
                        onClick={() => {
                          setIsProfileOpen(false);
                          toast.info("Profile settings coming soon!");
                        }}
                        className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-sm text-gray-700 hover:bg-gray-100"
                      >
                        <Settings className="size-4" />
                        Profile Settings
                      </button>

                      {/* Sign Out */}
                      <button
                        type="button"
                        onClick={handleSignOut}
                        className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-sm text-red-600 hover:bg-red-50"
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
                  className="rounded-md px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-100"
                >
                  Login
                </Link>

                {/* Start Selling */}
                <Link
                  href="/signup"
                  className="inline-flex items-center justify-center rounded-md bg-[#087F70] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#06685C]"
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
              className="inline-flex size-10 items-center justify-center rounded-md text-gray-700 transition-colors hover:bg-gray-100"
              aria-label="Open menu"
            >
              <Menu className="size-6" />
            </SheetTrigger>

            <SheetContent side="right" className="w-75 sm:w-87.5">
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
                <div className="mt-5 flex items-center gap-3 border-b border-gray-100 pb-5">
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
                    <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#087F70] text-white">
                      <User className="size-5" />
                    </div>
                  )}

                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-gray-800">
                      {user.name}
                    </p>

                    <p className="text-xs text-gray-500">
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
                    className="rounded-md px-3 py-3 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-100 hover:text-[#087F70]"
                  >
                    {link.name}
                  </Link>
                ))}
              </div>

              {/* Mobile Actions */}
              <div className="mt-6 flex flex-col gap-3 border-t border-gray-100 pt-5">
                {!isPending &&
                  (user ? (
                    <>
                      <Button
                        className="w-full bg-[#087F70] text-white hover:bg-[#06685C]"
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
                        className="w-full"
                        onClick={() => {
                          setIsMenuOpen(false);
                          toast.info("Profile settings coming soon!");
                        }}
                      >
                        <Settings className="mr-2 size-4" />
                        Profile Settings
                      </Button>

                      <Button
                        variant="outline"
                        className="w-full text-red-600 hover:text-red-700"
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
                        className="w-full"
                        onClick={() => {
                          setIsMenuOpen(false);
                          router.push("/signin");
                        }}
                      >
                        Login
                      </Button>

                      <Button
                        className="w-full bg-[#087F70] text-white hover:bg-[#06685C]"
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
