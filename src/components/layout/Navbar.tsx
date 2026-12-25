"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Menu, Search } from "lucide-react";
import { useRouter } from "next/navigation";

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
  const router = useRouter();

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

          <Link
            href="/login"
            className="rounded-md px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-100"
          >
            Login
          </Link>

          <Link
            href="/register"
            className="inline-flex items-center justify-center rounded-md bg-[#087F70] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#06685C]"
          >
            Start Selling
          </Link>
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
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => {
                    setIsMenuOpen(false);
                    router.push("/login");
                  }}
                >
                  Login
                </Button>

                <Button
                  className="w-full bg-[#087F70] text-white hover:bg-[#06685C]"
                  onClick={() => {
                    setIsMenuOpen(false);
                    router.push("/register");
                  }}
                >
                  Start Selling
                </Button>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </nav>
    </header>
  );
}
