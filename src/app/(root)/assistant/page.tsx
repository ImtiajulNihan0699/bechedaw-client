import type { Metadata } from "next";

import AssistantChat from "@/components/assistant/AssistantChat";

export const metadata: Metadata = {
  title: "Bechedaw Assistant",
  description:
    "Ask the Bechedaw assistant about listings, prices and categories.",
};

export default function AssistantPage() {
  return (
    <div className="bg-background text-foreground">
      <section className="border-b border-border bg-brand-warm py-10 dark:bg-card">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold text-foreground">
            Bechedaw Assistant
          </h1>

          <p className="mt-2 text-sm text-muted-foreground">
            Describe what you are after and the assistant will search the
            marketplace for you.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        <AssistantChat />
      </section>
    </div>
  );
}
