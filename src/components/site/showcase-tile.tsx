import { ArrowRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/registry/perception/lib/utils";

/** A live component on the home page, with its name and a link to its docs underneath. */
export function ShowcaseTile({ title, href, className, children }: { title: string; href: string; className?: string; children: ReactNode }) {
  return (
    <figure
      className={cn(
        "flex flex-col overflow-hidden rounded-2xl bg-card shadow-[0_0_0_1px_oklch(0_0_0/0.06),0_1px_2px_oklch(0_0_0/0.04)] dark:shadow-[inset_0_0_0_1px_oklch(1_0_0/0.08)]",
        className,
      )}
    >
      <div className="flex min-h-56 flex-1 items-center justify-center p-6">{children}</div>
      <figcaption className="flex items-center justify-between gap-3 border-t border-border px-4 py-3 text-sm">
        <span className="font-medium">{title}</span>
        <Link
          href={href}
          className="group inline-flex items-center gap-1 rounded-sm text-muted-foreground outline-1 -outline-offset-1 outline-transparent transition-[color,outline-color,box-shadow] duration-150 ease-out hover:text-foreground focus-visible:outline-ring focus-visible:ring-2 focus-visible:ring-ring/20"
        >
          Docs<span className="sr-only"> for {title}</span>
          <ArrowRight aria-hidden className="size-3.5 transition-transform duration-150 ease-out group-hover:translate-x-0.5 motion-reduce:transition-none" />
        </Link>
      </figcaption>
    </figure>
  );
}
