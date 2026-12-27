
import Image from "next/image";
import Link from "next/link";

import {
  ArrowRight,
  ShoppingBag,
  ShieldCheck,
  Users,
  Sparkles,
} from "lucide-react";

export default function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-background text-foreground">

      {/* Decorative Background Elements */}
      <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-brand-warm opacity-70 blur-3xl dark:bg-primary/10 dark:opacity-60" />

      <div className="pointer-events-none absolute -bottom-32 -left-32 h-80 w-80 rounded-full bg-teal-50 blur-3xl dark:bg-primary/10" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-4 py-20 sm:px-6 md:py-28 lg:grid-cols-2 lg:px-8">

        {/* Left Content */}
        <div>
          <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-secondary px-4 py-2 text-sm font-semibold text-secondary-foreground">
            <Sparkles className="size-4 text-accent" />
            Your community marketplace
          </div>

          <h1 className="max-w-xl text-4xl font-extrabold leading-tight tracking-tight text-foreground sm:text-5xl lg:text-6xl">
            Buy Smart.
            <br />
            Sell Easy.
            <br />
            <span className="text-primary">
              Connect Locally.
            </span>
          </h1>

          <p className="mt-6 max-w-lg text-base leading-8 text-muted-foreground sm:text-lg">
            Discover great deals, find products you love, and
            sell your items to people in your community.
            Everything you need, all in one marketplace.
          </p>

          {/* Action Buttons */}
          <div className="mt-9 flex flex-wrap items-center gap-4">
            <Link
              href="/listings"
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3.5 font-semibold text-primary-foreground shadow-sm transition-all hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background dark:bg-brand-teal dark:hover:bg-brand-teal/90"
            >
              Explore Listings
              <ArrowRight className="size-5" />
            </Link>

            <Link
              href="/signup"
              className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-6 py-3.5 font-semibold text-card-foreground shadow-sm transition-all hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              Start Selling
              <ShoppingBag className="size-5" />
            </Link>
          </div>

          {/* Trust Indicators */}
          <div className="mt-12 flex flex-wrap gap-x-7 gap-y-4">
            <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <ShieldCheck className="size-5 text-primary" />
              Trusted Marketplace
            </div>

            <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <Users className="size-5 text-primary" />
              Community Driven
            </div>
          </div>
        </div>

        {/* Right Visual - Hero Image */}
        <div className="relative mx-auto w-full max-w-lg">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] bg-muted shadow-xl ring-1 ring-border/50 dark:shadow-black/20">
            <Image
              src="/images/hero.jpg"
              alt="People buying and selling products in a community marketplace"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />

            {/* Image Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-brand-dark/30 via-transparent to-transparent dark:from-background/40" />
          </div>

          {/* Floating Information Card */}
          <div className="absolute -left-3 top-12 flex items-center gap-3 rounded-xl border border-border/50 bg-card p-3 text-card-foreground shadow-lg dark:shadow-black/20 sm:-left-6">
            <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10">
              <ShieldCheck className="size-5 text-primary" />
            </div>

            <div>
              <p className="text-sm font-bold">
                Safe & Secure
              </p>

              <p className="text-xs text-muted-foreground">
                Shop with confidence
              </p>
            </div>
          </div>

          {/* Floating Bottom Card */}
          <div className="absolute -bottom-4 right-2 flex items-center gap-3 rounded-xl border border-border/50 bg-card p-3 text-card-foreground shadow-lg dark:shadow-black/20 sm:-right-6">
            <div className="flex size-10 items-center justify-center rounded-lg bg-secondary">
              <ShoppingBag className="size-5 text-accent" />
            </div>

            <div>
              <p className="text-sm font-bold">
                Discover More
              </p>

              <p className="text-xs text-muted-foreground">
                Find your next favorite
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
