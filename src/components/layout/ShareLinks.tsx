"use client";

/**
 * Bechedaw has no social accounts to link to, so rather than leaving dead
 * links in the footer these buttons share whatever page the visitor is on,
 * using each network's real share URL and the site's own address.
 */
const NETWORKS = [
  {
    key: "facebook",
    label: "Share on Facebook",
    glyph: "f",
    className: "font-bold",
    url: (link: string) =>
      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(link)}`,
  },
  {
    key: "x",
    label: "Share on X",
    glyph: "X",
    className: "text-sm font-bold",
    url: (link: string) =>
      `https://x.com/intent/post?url=${encodeURIComponent(
        link
      )}&text=${encodeURIComponent("Buy, sell and connect on Bechedaw")}`,
  },
  {
    key: "linkedin",
    label: "Share on LinkedIn",
    glyph: "in",
    className: "text-xs font-bold",
    url: (link: string) =>
      `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
        link
      )}`,
  },
  {
    key: "email",
    label: "Share by email",
    glyph: "@",
    className: "font-bold",
    url: (link: string) =>
      `mailto:?subject=${encodeURIComponent(
        "Have a look at Bechedaw"
      )}&body=${encodeURIComponent(link)}`,
  },
];

export default function ShareLinks() {
  function share(build: (link: string) => string) {
    const link = window.location.href;
    const target = build(link);

    if (target.startsWith("mailto:")) {
      window.location.assign(target);
      return;
    }

    window.open(target, "_blank", "noopener,noreferrer");
  }

  return (
    <div className="mt-5 flex items-center gap-3">
      {NETWORKS.map((network) => (
        <button
          key={network.key}
          type="button"
          aria-label={network.label}
          title={network.label}
          onClick={() => share(network.url)}
          className={`flex size-9 items-center justify-center rounded-full bg-muted text-muted-foreground transition-colors hover:bg-primary hover:text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background ${network.className}`}
        >
          {network.glyph}
        </button>
      ))}
    </div>
  );
}
