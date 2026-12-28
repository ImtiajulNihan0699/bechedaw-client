import type { Metadata } from "next";
import { Clock, Mail, MapPin } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import ContactForm from "@/components/contact/ContactForm";

export const metadata: Metadata = {
  title: "Contact | Bechedaw",
  description:
    "Get in touch with the Bechedaw team about your account, an order or a listing.",
};

const details = [
  {
    icon: Mail,
    label: "Email",
    value: "support@bechedaw.com",
    href: "mailto:support@bechedaw.com",
  },
  {
    icon: MapPin,
    label: "Where we are",
    value: "Dhaka, Bangladesh",
  },
  {
    icon: Clock,
    label: "Response time",
    value: "Within two working days",
  },
];

export default function ContactPage() {
  return (
    <div className="bg-background text-foreground">
      <section className="bg-brand-warm py-14 dark:bg-card">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold text-foreground sm:text-4xl">
            Contact Bechedaw
          </h1>

          <p className="mx-auto mt-3 max-w-xl text-sm text-muted-foreground">
            Questions about an order, a listing or your seller application? Send
            us the details and we will get back to you.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-5">
          <div className="space-y-4 lg:col-span-2">
            {details.map((detail) => {
              const Icon = detail.icon;

              return (
                <Card key={detail.label}>
                  <CardContent className="flex items-start gap-4">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary dark:bg-primary/20">
                      <Icon className="size-5" />
                    </div>

                    <div className="min-w-0">
                      <p className="text-xs font-medium text-muted-foreground">
                        {detail.label}
                      </p>

                      {detail.href ? (
                        <a
                          href={detail.href}
                          className="text-sm font-semibold text-primary hover:underline"
                        >
                          {detail.value}
                        </a>
                      ) : (
                        <p className="text-sm font-semibold text-foreground">
                          {detail.value}
                        </p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <div className="lg:col-span-3">
            <ContactForm />
          </div>
        </div>
      </section>
    </div>
  );
}
