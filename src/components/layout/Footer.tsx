
import Image from "next/image";
import Link from "next/link";
import {
  Mail,
  MapPin,
  Phone,
  ArrowUpRight,
} from "lucide-react";

const quickLinks = [
  { name: "Home", href: "/" },
  { name: "Browse Listings", href: "/listings" },
  { name: "Categories", href: "/categories" },
  { name: "About Us", href: "/about" },
  { name: "Contact Us", href: "/contact" },
];

const supportLinks = [
  { name: "Help Center", href: "/help" },
  { name: "Terms & Conditions", href: "/terms" },
  { name: "Privacy Policy", href: "/privacy" },
];

const currentYear = new Date().getFullYear();

export default function Footer() {
  return (
    <footer className="border-t border-gray-100 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">

          {/* Brand Information */}
          <div>
            <Link href="/" className="inline-block">
              <Image
                src="/images/logo.png"
                alt="Bechedaw"
                width={240}
                height={80}
                className="h-auto w-40 object-contain"
              />
            </Link>

            <p className="mt-4 max-w-xs text-sm leading-7 text-gray-500">
              Your community marketplace to discover great deals, buy
              quality products, and sell items with confidence.
            </p>

            {/* Social Links */}
            <div className="mt-5 flex items-center gap-3">
              <a
                href="#"
                aria-label="Facebook"
                className="flex size-9 items-center justify-center rounded-full bg-gray-100 font-bold text-gray-600 transition-colors hover:bg-[#087F70] hover:text-white"
              >
                f
              </a>

              <a
                href="#"
                aria-label="Instagram"
                className="flex size-9 items-center justify-center rounded-full bg-gray-100 font-bold text-gray-600 transition-colors hover:bg-[#087F70] hover:text-white"
              >
                ◎
              </a>

              <a
                href="#"
                aria-label="LinkedIn"
                className="flex size-9 items-center justify-center rounded-full bg-gray-100 text-xs font-bold text-gray-600 transition-colors hover:bg-[#087F70] hover:text-white"
              >
                in
              </a>

              <a
                href="#"
                aria-label="X"
                className="flex size-9 items-center justify-center rounded-full bg-gray-100 text-sm font-bold text-gray-600 transition-colors hover:bg-[#087F70] hover:text-white"
              >
                X
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-base font-semibold text-gray-900">
              Quick Links
            </h3>

            <ul className="mt-5 space-y-3">
              {quickLinks.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-sm text-gray-500 transition-colors hover:text-[#087F70]"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="text-base font-semibold text-gray-900">
              Support
            </h3>

            <ul className="mt-5 space-y-3">
              {supportLinks.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-sm text-gray-500 transition-colors hover:text-[#087F70]"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Newsletter */}
          <div>
            <h3 className="text-base font-semibold text-gray-900">
              Get in Touch
            </h3>

            <div className="mt-5 space-y-4">
              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 size-4 shrink-0 text-[#087F70]" />
                <span className="text-sm text-gray-500">
                  support@bechedaw.com
                </span>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="mt-0.5 size-4 shrink-0 text-[#087F70]" />
                <span className="text-sm text-gray-500">
                  +880 1XXX-XXXXXX
                </span>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 size-4 shrink-0 text-[#087F70]" />
                <span className="text-sm text-gray-500">
                  Bangladesh
                </span>
              </div>
            </div>

            {/* Newsletter UI */}
            <div className="mt-7">
              <h4 className="text-sm font-semibold text-gray-900">
                Stay Updated
              </h4>

              <p className="mt-2 text-xs leading-5 text-gray-500">
                Get updates about new products and marketplace news.
              </p>

              <div className="mt-3 flex items-center gap-2">
                <input
                  type="email"
                  placeholder="Your email address"
                  className="min-w-0 flex-1 rounded-md border border-gray-200 px-3 py-2.5 text-xs outline-none transition-colors focus:border-[#087F70]"
                />

                <button
                  type="button"
                  aria-label="Subscribe"
                  className="flex size-10 shrink-0 items-center justify-center rounded-md bg-[#087F70] text-white transition-colors hover:bg-[#06685C]"
                >
                  <ArrowUpRight size={18} />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-gray-100 pt-6 text-center sm:flex-row sm:text-left">
          <p className="text-xs text-gray-500">
            © {currentYear} Bechedaw. All rights reserved.
          </p>

          <p className="text-xs text-gray-500">
            Buy <span className="text-[#FF9F43]">•</span> Sell{" "}
            <span className="text-[#FF9F43]">•</span> Connect
          </p>
        </div>
      </div>
    </footer>
  );
}
