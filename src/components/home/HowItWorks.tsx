
import {
  ArrowRight,
  Search,
  ShoppingCart,
  Truck,
  Star,
} from "lucide-react";

const steps = [
  {
    number: "01",
    icon: Search,
    title: "Find What You Need",
    description:
      "Explore listings and discover products that match your needs.",
  },
  {
    number: "02",
    icon: ShoppingCart,
    title: "Place Your Order",
    description:
      "Choose your product and provide the information needed for delivery.",
  },
  {
    number: "03",
    icon: Truck,
    title: "Receive Your Product",
    description:
      "Follow your order as the seller prepares and ships your purchase.",
  },
  {
    number: "04",
    icon: Star,
    title: "Share Your Experience",
    description:
      "Complete your purchase and leave a review for the seller.",
  },
];

export default function HowItWorks() {
  return (
    <section className="bg-background py-20 text-foreground sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="text-sm font-bold uppercase tracking-widest text-primary">
            Simple and convenient
          </p>

          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            How Bechedaw Works
          </h2>

          <p className="mx-auto mt-3 max-w-xl text-muted-foreground">
            Getting started is simple. Follow these four steps to enjoy
            your marketplace experience.
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => {
            const StepIcon = step.icon;

            return (
              <div key={step.number} className="relative text-center">
                <div className="relative mx-auto flex size-20 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  <StepIcon className="size-9" />

                  <span className="absolute -right-2 -top-2 flex size-8 items-center justify-center rounded-full bg-brand-orange text-xs font-extrabold text-brand-dark">
                    {step.number}
                  </span>
                </div>

                <h3 className="mt-6 text-lg font-bold text-foreground">
                  {step.title}
                </h3>

                <p className="mx-auto mt-3 max-w-xs text-sm leading-7 text-muted-foreground">
                  {step.description}
                </p>

                {index !== steps.length - 1 && (
                  <ArrowRight className="absolute -right-5 top-8 hidden size-6 text-brand-orange lg:block" />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
