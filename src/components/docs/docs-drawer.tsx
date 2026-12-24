"use client";

import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/registry/perception/lib/utils";
import type { DocsPage, DocsSection } from "./sidebar-sections";

const ring = "outline-1 -outline-offset-1 outline-transparent focus-visible:outline-ring focus-visible:ring-2 focus-visible:ring-ring/20";

/** Every docs page by name, for phones, where there's no pointer to read a ruler with. Each opening starts at the page's own row, its section unfolded. */
export function DocsDrawer({ sections, open }: { sections: DocsSection[]; open: boolean }) {
  const pathname = usePathname();
  const own = sections.find((section) => section.pages.some((page) => page.url === pathname))?.name;
  const [unfolded, setUnfolded] = useState<string[]>([]);
  const box = useRef<HTMLElement>(null);

  // The drawer stays mounted while it's closed, so each opening catches up with the page.
  const [wasOpen, setWasOpen] = useState(false);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open && own && !unfolded.includes(own)) setUnfolded([...unfolded, own]);
  }
  useEffect(() => {
    if (!open || !box.current) return;
    const row = box.current.querySelector<HTMLElement>("[aria-current=page]");
    if (row) box.current.scrollTop += row.getBoundingClientRect().top - box.current.getBoundingClientRect().top - box.current.clientHeight / 3;
  }, [open]);

  const row = (page: DocsPage) => {
    const active = page.url === pathname;
    return (
      <li key={page.url}>
        <Link
          href={page.url}
          aria-current={active ? "page" : undefined}
          className={cn("flex h-11 items-center gap-2.5 rounded-lg px-3 transition-colors duration-150 ease-out hover:text-foreground", ring, active ? "font-medium text-foreground" : "text-muted-foreground")}
        >
          <span aria-hidden className={cn("size-1.5 shrink-0 rounded-[2px]", active && "bg-brand")} />
          {page.name}
        </Link>
      </li>
    );
  };

  return (
    <nav ref={box} aria-label="Docs" className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 pt-2 pb-10">
      {sections.map((section) => {
        const shown = !section.name || unfolded.includes(section.name);
        return (
          <section key={section.name} className="mb-2">
            {section.name && (
              <button
                type="button"
                aria-expanded={shown}
                onClick={() => setUnfolded(shown ? unfolded.filter((name) => name !== section.name) : [...unfolded, section.name])}
                className={cn("sticky -top-2 z-10 flex h-11 w-full items-center rounded-lg bg-card px-3 font-medium", ring)}
              >
                {section.name}
                <ChevronRight aria-hidden className={cn("ms-auto size-4 text-muted-foreground transition-transform duration-150 ease-out motion-reduce:transition-none", shown && "rotate-90")} />
              </button>
            )}
            {shown && <ul>{section.pages.map(row)}</ul>}
          </section>
        );
      })}
    </nav>
  );
}
