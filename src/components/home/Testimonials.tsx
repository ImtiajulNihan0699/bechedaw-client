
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
    <section className="bg-white py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="text-sm font-bold uppercase tracking-widest text-primary">
            Built around our community
          </p>

          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-brand-dark sm:text-4xl">
            A Marketplace for Everyone
          </h2>

          <p className="mx-auto mt-3 max-w-xl text-gray-600">
            We want to make buying and selling a more convenient experience
            for everyone.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
          {examples.map((example) => (
            <article
              key={example.name}
              className="rounded-2xl border border-gray-100 bg-brand-warm/40 p-7"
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

              <p className="mt-5 leading-8 text-gray-600">
                &ldquo;{example.quote}&rdquo;
              </p>

              <div className="mt-6 border-t border-gray-200 pt-5">
                <p className="font-bold text-brand-dark">
                  {example.name}
                </p>

                <p className="mt-1 text-xs text-gray-500">
                  {example.role}
                </p>
              </div>
            </article>
          ))}
        </div>

        <p className="mt-5 text-center text-xs text-gray-400">
          Illustrative placeholder content, not actual customer reviews.
        </p>
      </div>
    </section>
  );
}
