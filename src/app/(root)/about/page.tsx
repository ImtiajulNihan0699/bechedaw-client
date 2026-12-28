import type { Metadata } from "next";
import Link from "next/link";
import {
  HeartHandshake,
  Recycle,
  ShieldCheck,
  Users,
} from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "About Us | Bechedaw",
  description:
    "Bechedaw is a community marketplace for buying and selling locally with confidence.",
};

const values = [
  {
    icon: ShieldCheck,
    title: "Trust first",
    description:
      "Sellers are reviewed before they can list, and every order and review is tied to a real account.",
  },
  {
    icon: Users,
    title: "Built on community",
    description:
      "Bechedaw connects neighbours trading in the same city, not anonymous warehouses.",
  },
  {
    icon: Recycle,
    title: "Second life for good things",
    description:
      "Reselling what you no longer need keeps useful items out of landfill and money in your pocket.",
  },
  {
    icon: HeartHandshake,
    title: "Fair for both sides",
    description:
      "Clear prices, honest listing conditions and a simple dispute path keep buying and selling balanced.",
  },
];

export default function AboutPage() {
  return (
    <div className="bg-background text-foreground">
      <section className="bg-brand-warm py-16 dark:bg-card">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <p className="text-sm font-semibold tracking-wide text-primary uppercase">
            Buy • Sell • Connect
          </p>

          <h1 className="mt-3 text-3xl font-bold text-foreground sm:text-4xl">
            About Bechedaw
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-base text-muted-foreground">
            Bechedaw is a community buy-and-sell marketplace. We make it easy to
            pass on what you no longer need and to find quality second-hand
            things near you, without the guesswork.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <h2 className="text-center text-2xl font-bold text-foreground">
          What we stand for
        </h2>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2">
          {values.map((value) => {
            const Icon = value.icon;

            return (
              <Card key={value.title}>
                <CardContent className="flex gap-4">
                  <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary dark:bg-primary/20">
                    <Icon className="size-5" />
                  </div>

                  <div className="min-w-0">
                    <h3 className="text-base font-semibold text-foreground">
                      {value.title}
                    </h3>

                    <p className="mt-1 text-sm text-muted-foreground">
                      {value.description}
                    </p>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      <section className="border-t border-border bg-card py-14">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-foreground">
            Ready to join in?
          </h2>

          <p className="mt-3 text-sm text-muted-foreground">
            Browse what the community is selling today, or apply to become a
            seller and list your first item.
          </p>

          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="/listings"
              className="inline-flex items-center justify-center rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Browse Listings
            </Link>

            <Link
              href="/dashboard/user/become-seller"
              className="inline-flex items-center justify-center rounded-lg border border-border px-5 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
            >
              Become a Seller
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
