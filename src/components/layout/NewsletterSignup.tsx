"use client";

import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { toast } from "sonner";

const SUPPORT_EMAIL = "support@bechedaw.com";

/**
 * Bechedaw has no mailing-list service behind it, so rather than swallow the
 * address and show a success message that means nothing, this opens the
 * visitor's email app with a subscribe request ready to send.
 */
export default function NewsletterSignup() {
  const [email, setEmail] = useState("");

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmed = email.trim();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      toast.error("Please enter a valid email address.");
      return;
    }

    const mailto = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(
      "Newsletter signup"
    )}&body=${encodeURIComponent(
      `Please add ${trimmed} to the Bechedaw updates list.`
    )}`;

    window.location.href = mailto;

    toast.info("Opening your email app to confirm the request.");
    setEmail("");
  }

  return (
    <form onSubmit={handleSubmit} className="mt-3 flex items-center gap-2">
      <label htmlFor="newsletter-email" className="sr-only">
        Your email address
      </label>

      <input
        id="newsletter-email"
        type="email"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        placeholder="Your email address"
        className="min-w-0 flex-1 rounded-md border border-input bg-card px-3 py-2.5 text-xs text-card-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-primary focus:ring-1 focus:ring-ring"
      />

      <button
        type="submit"
        aria-label="Subscribe to Bechedaw updates"
        className="flex size-10 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        <ArrowUpRight size={18} />
      </button>
    </form>
  );
}
