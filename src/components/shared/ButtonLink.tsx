import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "cn";
import type { VariantProps } from "class-variance-authority";

/**
 * A link that looks like a button.
 *
 * The Base UI button expects to render a real <button>: giving it
 * `render={<Link />}` produces an <a> and Base UI warns that native button
 * semantics are lost. Navigation is a link, so this renders a Next.js Link
 * with the button's own styles instead of dressing a button up as one.
 *
 * Use Button for actions, ButtonLink for navigation.
 */
export default function ButtonLink({
  className,
  variant = "default",
  size = "default",
  ...props
}: React.ComponentProps<typeof Link> &
  VariantProps<typeof buttonVariants>) {
  return (
    <Link
      data-slot="button-link"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}
