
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
    <section className="relative overflow-hidden bg-white">
      {/* Decorative background elements */}
      <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-brand-warm opacity-70 blur-3xl" />

      <div className="pointer-events-none absolute -bottom-32 -left-32 h-80 w-80 rounded-full bg-teal-50 blur-3xl" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-4 py-20 sm:px-6 md:py-28 lg:grid-cols-2 lg:px-8">
        {/* Left content */}
        <div>
          <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-brand-warm px-4 py-2 text-sm font-semibold text-brand-dark">
            <Sparkles className="size-4 text-brand-orange" />
            Your community marketplace
          </div>

          <h1 className="max-w-xl text-4xl font-extrabold leading-tight tracking-tight text-brand-dark sm:text-5xl lg:text-6xl">
            Buy Smart.
            <br />
            Sell Easy.
            <br />
            <span className="text-primary">
              Connect Locally.
            </span>
          </h1>

          <p className="mt-6 max-w-lg text-base leading-8 text-gray-600 sm:text-lg">
            Discover great deals, find products you love, and
            sell your items to people in your community.
            Everything you need, all in one marketplace.
          </p>

          {/* Action buttons */}
          <div className="mt-9 flex flex-wrap items-center gap-4">
            <Link
              href="/listings"
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3.5 font-semibold text-primary-foreground shadow-sm transition-all hover:bg-primary/90"
            >
              Explore Listings
              <ArrowRight className="size-5" />
            </Link>

            <Link
              href="/register"
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3.5 font-semibold text-primary-foreground shadow-sm transition-all hover:bg-primary/90"
            >
              Start Selling
              <ShoppingBag className="size-5" />
            </Link>
          </div>

          {/* Trust indicators */}
          <div className="mt-12 flex flex-wrap gap-x-7 gap-y-4">
            <div className="flex items-center gap-2 text-sm font-medium text-gray-600">
              <ShieldCheck className="size-5 text-primary" />
              Trusted Marketplace
            </div>

            <div className="flex items-center gap-2 text-sm font-medium text-gray-600">
              <Users className="size-5 text-primary" />
              Community Driven
            </div>
          </div>
        </div>

        {/* Right visual - Hero image */}
        <div className="relative mx-auto w-full max-w-lg">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] bg-brand-warm shadow-xl">
            <Image
              src="/images/hero.jpg"
              alt="People buying and selling products in a community marketplace"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />

            {/* Image overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-brand-dark/30 via-transparent to-transparent" />
          </div>

          {/* Floating information card */}
          <div className="absolute -left-3 top-12 flex items-center gap-3 rounded-xl bg-white p-3 shadow-lg sm:-left-6">
            <div className="flex size-10 items-center justify-center rounded-lg bg-teal-50">
              <ShieldCheck className="size-5 text-primary" />
            </div>

            <div>
              <p className="text-sm font-bold text-brand-dark">
                Safe & Secure
              </p>
              <p className="text-xs text-gray-500">
                Shop with confidence
              </p>
            </div>
          </div>

          {/* Floating bottom card */}
          <div className="absolute -bottom-4 right-2 flex items-center gap-3 rounded-xl bg-white p-3 shadow-lg sm:-right-6">
            <div className="flex size-10 items-center justify-center rounded-lg bg-brand-warm">
              <ShoppingBag className="size-5 text-brand-orange" />
            </div>

            <div>
              <p className="text-sm font-bold text-brand-dark">
                Discover More
              </p>
              <p className="text-xs text-gray-500">
                Find your next favorite
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
