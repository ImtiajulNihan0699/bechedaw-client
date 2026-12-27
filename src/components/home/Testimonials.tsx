
import { Star } from "lucide-react";

const examples = [
  {
    name: "Example Buyer",
    role: "Illustrative sample",
    quote:
      "A marketplace should make it easy to discover products and connect with sellers in one place.",
  },
  {
    name: "Example Seller",
    role: "Illustrative sample",
    quote:
      "Selling online should be straightforward, with a simple way to showcase products to potential buyers.",
  },
  {
    name: "Example Community Member",
    role: "Illustrative sample",
    quote:
      "A strong community marketplace starts with trust, convenience, and good connections.",
  },
];

export default function Testimonials() {
  return (
    <section className="bg-background py-20 text-foreground sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="text-sm font-bold uppercase tracking-widest text-primary">
            Built around our community
          </p>

          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            A Marketplace for Everyone
          </h2>

          <p className="mx-auto mt-3 max-w-xl text-muted-foreground">
            We want to make buying and selling a more convenient experience
            for everyone.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
          {examples.map((example) => (
            <article
              key={example.name}
              className="rounded-2xl border border-border bg-brand-warm/40 p-7 text-foreground dark:bg-card"
            >
              <div className="flex gap-1 text-brand-orange">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className="size-4"
                    fill="currentColor"
                  />
                ))}
              </div>

              <p className="mt-5 leading-8 text-muted-foreground">
                &ldquo;{example.quote}&rdquo;
              </p>

              <div className="mt-6 border-t border-border pt-5">
                <p className="font-bold text-foreground">
                  {example.name}
                </p>

                <p className="mt-1 text-xs text-muted-foreground">
                  {example.role}
                </p>
              </div>
            </article>
          ))}
        </div>

        <p className="mt-5 text-center text-xs text-muted-foreground">
          Illustrative placeholder content, not actual customer reviews.
        </p>
      </div>
    </section>
  );
}
