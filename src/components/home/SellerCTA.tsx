
import Link from "next/link";
import { ArrowRight, ShoppingBag } from "lucide-react";

export default function SellerCTA() {
  return (
    <section className="bg-background px-4 py-20 sm:px-6 sm:py-24 lg:px-8">
      <div className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl bg-primary px-6 py-14 text-primary-foreground dark:bg-brand-teal sm:px-12 sm:py-16 lg:px-16">
        <div className="pointer-events-none absolute -right-20 -top-24 size-72 rounded-full border-[35px] border-white/10" />

        <div className="pointer-events-none absolute -bottom-28 right-48 size-64 rounded-full bg-brand-orange/20 blur-3xl" />

        <div className="relative flex flex-col items-start justify-between gap-9 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-sm font-semibold text-primary-foreground">
              <ShoppingBag className="size-4 text-brand-orange" />
              Your next opportunity starts here
            </span>

            <h2 className="mt-6 text-3xl font-extrabold leading-tight text-primary-foreground sm:text-4xl lg:text-5xl">
              Have Something to Sell?
              <br />
              Start with Bechedaw.
            </h2>

            <p className="mt-5 max-w-xl leading-8 text-primary-foreground/80">
              Create your seller account, showcase your products, and
              connect with potential buyers in our community marketplace.
            </p>
          </div>

          <Link
            href="/register"
            className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-brand-orange px-7 py-4 font-bold text-brand-dark shadow-sm transition-all hover:brightness-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-primary"
          >
            Become a Seller
            <ArrowRight className="size-5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
