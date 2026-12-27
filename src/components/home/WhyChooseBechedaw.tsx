
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  ShieldCheck,
  CreditCard,
  Users,
} from "lucide-react";

const benefits = [
  {
    icon: BadgeCheck,
    title: "Verified Sellers",
    description:
      "Shop with greater confidence through our seller verification process.",
  },
  {
    icon: ShieldCheck,
    title: "Moderated Listings",
    description:
      "Listings are reviewed to help maintain a trustworthy marketplace.",
  },
  {
    icon: CreditCard,
    title: "Secure Payments",
    description:
      "A payment process designed to make your transactions more reliable.",
  },
  {
    icon: Users,
    title: "Community Driven",
    description:
      "Buy and sell with people while building stronger local connections.",
  },
];

export default function WhyChooseBechedaw() {
  return (
    <section className="bg-brand-warm/50 py-20 text-foreground dark:bg-background sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-primary">
              A better marketplace experience
            </p>

            <h2 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight text-foreground sm:text-4xl">
              More Than Just a Marketplace
            </h2>

            <p className="mt-5 max-w-xl leading-8 text-muted-foreground">
              Bechedaw brings buyers and sellers together in one convenient
              place. We focus on building a marketplace where people can
              discover products, connect with sellers, and shop with more
              confidence.
            </p>

            <Link
              href="/about"
              className="mt-7 inline-flex items-center gap-2 font-semibold text-primary hover:text-foreground focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              Learn more about us
              <ArrowRight className="size-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {benefits.map((benefit) => {
              const BenefitIcon = benefit.icon;

              return (
                <div
                  key={benefit.title}
                  className="rounded-2xl border border-border bg-card p-6 text-card-foreground shadow-sm transition-shadow hover:shadow-md dark:hover:shadow-black/20"
                >
                  <div className="flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <BenefitIcon className="size-6" />
                  </div>

                  <h3 className="mt-5 font-bold text-card-foreground">
                    {benefit.title}
                  </h3>

                  <p className="mt-2 text-sm leading-7 text-muted-foreground">
                    {benefit.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
