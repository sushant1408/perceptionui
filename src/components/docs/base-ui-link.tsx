import { ArrowUpRight } from "lucide-react";

/**
 * "Built on Base UI", with an outward arrow, tucked under a component page's description:
 * the negative margin cancels the layout's gap after the description, so the two read together.
 */
export function BaseUiLink({ href }: { href: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="not-prose -mt-9! mb-8 flex w-fit items-center gap-0.5 rounded-md text-[13px] text-fd-muted-foreground no-underline transition-[color] duration-150 ease-out hover:text-fd-foreground"
    >
      Built on Base UI
      <ArrowUpRight aria-hidden className="size-3.5" strokeWidth={1.75} />
    </a>
  );
}
