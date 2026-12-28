import Link from "next/link";

export type LegalSection = {
  heading: string;
  paragraphs: string[];
};

/** Shared layout for the terms and privacy pages. */
export default function LegalPage({
  title,
  updated,
  intro,
  sections,
}: {
  title: string;
  updated: string;
  intro: string;
  sections: LegalSection[];
}) {
  return (
    <div className="bg-background text-foreground">
      <section className="bg-brand-warm py-14 dark:bg-card">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold text-foreground sm:text-4xl">
            {title}
          </h1>

          <p className="mt-2 text-xs text-muted-foreground">
            Last updated {updated}
          </p>

          <p className="mt-4 max-w-2xl text-sm text-muted-foreground">
            {intro}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="space-y-9">
          {sections.map((section) => (
            <div key={section.heading} className="space-y-3">
              <h2 className="text-lg font-bold text-foreground">
                {section.heading}
              </h2>

              {section.paragraphs.map((paragraph) => (
                <p
                  key={paragraph.slice(0, 40)}
                  className="text-sm leading-7 text-muted-foreground"
                >
                  {paragraph}
                </p>
              ))}
            </div>
          ))}
        </div>

        <p className="mt-12 border-t border-border pt-6 text-sm text-muted-foreground">
          Questions about this page?{" "}
          <Link
            href="/contact"
            className="font-semibold text-primary hover:underline"
          >
            Contact us
          </Link>
          .
        </p>
      </section>
    </div>
  );
}
