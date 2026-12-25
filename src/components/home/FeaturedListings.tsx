
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Car,
  Headphones,
  Heart,
  Home,
} from "lucide-react";

const sampleProducts = [
  {
    id: 1,
    title: "Wireless Headphones",
    category: "Electronics",
    price: "৳2,500",
    condition: "Like New",
    location: "Chattogram",
    icon: Headphones,
    imageStyle: "bg-sky-50 text-sky-600",
  },
  {
    id: 2,
    title: "Modern Wooden Chair",
    category: "Furniture",
    price: "৳3,800",
    condition: "Used",
    location: "Dhaka",
    icon: Home,
    imageStyle: "bg-orange-50 text-orange-600",
  },
  {
    id: 3,
    title: "Mountain Bicycle",
    category: "Vehicles",
    price: "৳8,500",
    condition: "Good Condition",
    location: "Chattogram",
    icon: Car,
    imageStyle: "bg-emerald-50 text-emerald-600",
  },
  {
    id: 4,
    title: "Study Books Collection",
    category: "Books",
    price: "৳1,200",
    condition: "Like New",
    location: "Dhaka",
    icon: BookOpen,
    imageStyle: "bg-violet-50 text-violet-600",
  },
];

export default function FeaturedListings() {
  return (
    <section className="bg-white py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-primary">
              Discover great deals
            </p>

            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-brand-dark sm:text-4xl">
              Featured Listings
            </h2>

            <p className="mt-3 max-w-xl text-gray-600">
              Explore interesting finds from our community marketplace.
            </p>
          </div>

          <Link
            href="/listings"
            className="inline-flex items-center gap-2 font-semibold text-primary transition-colors hover:text-brand-dark"
          >
            View all listings
            <ArrowRight className="size-4" />
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {sampleProducts.map((product) => {
            const ProductIcon = product.icon;

            return (
              <article
                key={product.id}
                className="group overflow-hidden rounded-2xl border border-gray-100 bg-white transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                <div
                  className={`relative flex aspect-[4/3] items-center justify-center ${product.imageStyle}`}
                >
                  <ProductIcon className="size-20 stroke-[1.3] transition-transform duration-300 group-hover:scale-110" />

                  <span className="absolute left-3 top-3 rounded-full bg-white px-3 py-1 text-xs font-semibold text-brand-dark shadow-sm">
                    {product.condition}
                  </span>

                  <button
                    type="button"
                    aria-label={`Add ${product.title} to wishlist`}
                    className="absolute right-3 top-3 flex size-9 items-center justify-center rounded-full bg-white text-gray-500 shadow-sm transition-colors hover:text-red-500"
                  >
                    <Heart className="size-4" />
                  </button>
                </div>

                <div className="p-5">
                  <p className="text-xs font-semibold uppercase tracking-wide text-primary">
                    {product.category}
                  </p>

                  <h3 className="mt-2 text-lg font-bold text-brand-dark">
                    {product.title}
                  </h3>

                  <p className="mt-2 text-sm text-gray-500">
                    {product.location}
                  </p>

                  <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-4">
                    <span className="text-xl font-extrabold text-primary">
                      {product.price}
                    </span>

                    <Link
                      href="/listings"
                      aria-label={`View ${product.title}`}
                      className="flex size-9 items-center justify-center rounded-full bg-teal-50 text-primary transition-colors hover:bg-primary hover:text-white"
                    >
                      <ArrowUpRight className="size-5" />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <p className="mt-5 text-center text-xs text-gray-400">
          Illustrative sample products. Actual listings will appear when the
          marketplace API is connected.
        </p>
      </div>
    </section>
  );
}
