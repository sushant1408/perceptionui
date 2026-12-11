/** "Built on Base UI ↗", under a component page's description. */
export function BaseUiLink({ href }: { href: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="not-prose -mt-2 mb-6 inline-flex items-center gap-1 rounded-md text-[13px] text-fd-muted-foreground no-underline transition-[color] duration-150 ease-out hover:text-fd-foreground"
    >
      Built on Base UI
      <span aria-hidden>↗</span>
    </a>
  );
}
