import type { Metadata } from "next";
import Link from "next/link";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Help Center | Bechedaw",
  description: "Answers to common questions about buying and selling on Bechedaw.",
};

const faqs = [
  {
    question: "How do I buy something?",
    answer:
      "Browse the listings, open the one you want and add it to your cart. When you are ready, open your cart, enter a delivery address and pay through Stripe. Your order then appears under Orders in your dashboard.",
  },
  {
    question: "How do I start selling?",
    answer:
      "Every account starts as a buyer. Open Become a Seller in your dashboard and submit the application form. An administrator reviews it, and once you are approved the seller dashboard unlocks so you can create listings.",
  },
  {
    question: "Why can I not create a listing yet?",
    answer:
      "Listing is only available to approved sellers. If your application is still pending you will see its status on the Become a Seller page.",
  },
  {
    question: "How are payments handled?",
    answer:
      "Payments go through Stripe Checkout. Bechedaw never sees your card details, and an order is only marked paid after our server confirms the payment directly with Stripe.",
  },
  {
    question: "Can I review something I bought?",
    answer:
      "Yes. Open the order in your dashboard and choose Review next to the item. Your reviews are listed under Reviews.",
  },
  {
    question: "Something looks wrong with a listing.",
    answer:
      "Please contact us with the listing link. Administrators can hide or remove listings and reviews that break the rules.",
  },
];

export default function HelpPage() {
  return (
    <div className="bg-background text-foreground">
      <section className="bg-brand-warm py-14 dark:bg-card">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold text-foreground sm:text-4xl">
            Help Center
          </h1>

          <p className="mx-auto mt-3 max-w-xl text-sm text-muted-foreground">
            The questions we are asked most often. If yours is not here,{" "}
            <Link
              href="/contact"
              className="font-medium text-primary hover:underline"
            >
              get in touch
            </Link>
            .
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-3xl space-y-4 px-4 py-14 sm:px-6 lg:px-8">
        {faqs.map((faq) => (
          <Card key={faq.question}>
            <CardHeader>
              <CardTitle className="text-base">{faq.question}</CardTitle>
              <CardDescription className="text-sm leading-6">
                {faq.answer}
              </CardDescription>
            </CardHeader>
          </Card>
        ))}

        <Card>
          <CardContent className="text-center">
            <p className="text-sm text-muted-foreground">
              Still stuck?{" "}
              <Link
                href="/contact"
                className="font-semibold text-primary hover:underline"
              >
                Contact support
              </Link>{" "}
              and we will get back to you within two working days.
            </p>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
