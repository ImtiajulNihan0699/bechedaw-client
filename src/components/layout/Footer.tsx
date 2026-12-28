
import Image from "next/image";
import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";

import NewsletterSignup from "@/components/layout/NewsletterSignup";
import ShareLinks from "@/components/layout/ShareLinks";

const quickLinks = [
  { name: "Home", href: "/" },
  { name: "Browse Listings", href: "/listings" },
  { name: "Categories", href: "/categories" },
  { name: "About Us", href: "/about" },
  { name: "Assistant", href: "/assistant" },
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
    <footer className="border-t border-border bg-background text-foreground">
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

            <p className="mt-4 max-w-xs text-sm leading-7 text-muted-foreground">
              Your community marketplace to discover great deals, buy
              quality products, and sell items with confidence.
            </p>

            {/* Share buttons, in place of accounts that do not exist yet */}
            <ShareLinks />
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-base font-semibold text-foreground">
              Quick Links
            </h3>

            <ul className="mt-5 space-y-3">
              {quickLinks.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground transition-colors hover:text-primary"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="text-base font-semibold text-foreground">
              Support
            </h3>

            <ul className="mt-5 space-y-3">
              {supportLinks.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground transition-colors hover:text-primary"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Newsletter */}
          <div>
            <h3 className="text-base font-semibold text-foreground">
              Get in Touch
            </h3>

            <div className="mt-5 space-y-4">
              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 size-4 shrink-0 text-primary" />
                <a
                  href="mailto:support@bechedaw.com"
                  className="text-sm text-muted-foreground hover:text-primary hover:underline"
                >
                  support@bechedaw.com
                </a>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="mt-0.5 size-4 shrink-0 text-primary" />
                <span className="text-sm text-muted-foreground">
                  +880 1XXX-XXXXXX
                </span>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
                <span className="text-sm text-muted-foreground">
                  Bangladesh
                </span>
              </div>
            </div>

            {/* Newsletter UI */}
            <div className="mt-7">
              <h4 className="text-sm font-semibold text-foreground">
                Stay Updated
              </h4>

              <p className="mt-2 text-xs leading-5 text-muted-foreground">
                Get updates about new products and marketplace news.
              </p>

              <NewsletterSignup />
            </div>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-border pt-6 text-center sm:flex-row sm:text-left">
          <p className="text-xs text-muted-foreground">
            © {currentYear} Bechedaw. All rights reserved.
          </p>

          <p className="text-xs text-muted-foreground">
            Buy <span className="text-accent">•</span> Sell{" "}
            <span className="text-accent">•</span> Connect
          </p>
        </div>
      </div>
    </footer>
  );
}
