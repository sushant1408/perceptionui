"use client";

import { TOCScrollArea, useItems, useTOCItems } from "fumadocs-ui/components/toc";
import { TOCEmpty, TOCItem, TOCItems } from "fumadocs-ui/components/toc/default";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "fumadocs-ui/components/ui/collapsible";
import { useTreePath } from "fumadocs-ui/contexts/tree";
import { useDocsLayout } from "fumadocs-ui/layouts/docs";
import type { TOCPopoverProps } from "fumadocs-ui/layouts/docs/page/slots/toc";
import { ChevronDown, ChevronRight } from "lucide-react";
import { Fragment, useEffect, useRef, useState } from "react";
import { cn } from "@/registry/perception/lib/utils";
import { tocTrail } from "./toc-trail";

/**
 * The bar above the page on narrow screens: a reading-progress ring and a breadcrumb trail
 * ("Components > Aspect Ratio > Installation"), opening the page's sections on tap. It replaces
 * Fumadocs' popover, which shows only the page name or the section.
 */
export function TOCPopover({ container }: TOCPopoverProps) {
  const toc = useTOCItems();
  const items = useItems();
  const path = useTreePath();
  const { isNavTransparent } = useDocsLayout();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLElement>(null);

  // A tap anywhere else closes it, as Fumadocs' popover does.
  useEffect(() => {
    if (!open) return;
    const close = (event: MouseEvent) => {
      if (ref.current && event.target instanceof Node && !ref.current.contains(event.target)) setOpen(false);
    };
    window.addEventListener("click", close);
    return () => window.removeEventListener("click", close);
  }, [open]);

  const active = items.findIndex((item) => item.active);
  const trail = tocTrail(path, active === -1 ? undefined : items[active].original.title);
  const progress = (items.findLastIndex((item) => item.active) + 1) / Math.max(1, items.length);

  return (
    <Collapsible
      open={open}
      onOpenChange={setOpen}
      data-toc-popover=""
      {...container}
      className={cn(
        "sticky top-(--fd-docs-row-2) z-10 [grid-area:toc-popover] h-(--fd-toc-popover-height) xl:hidden max-xl:layout:[--fd-toc-popover-height:--spacing(10)]",
        container?.className,
      )}
    >
      <header
        ref={ref}
        role="none"
        className={cn(
          "border-b backdrop-blur-sm transition-colors",
          (!isNavTransparent || open) && "bg-fd-background/80",
          open && "shadow-lg",
        )}
      >
        <CollapsibleTrigger
          data-toc-popover-trigger=""
          className="flex h-10 w-full items-center gap-2.5 px-4 text-start text-sm text-fd-muted-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-fd-ring focus-visible:ring-inset md:px-6"
        >
          <ProgressRing value={progress} className={cn("size-4.5 shrink-0", open && "text-fd-primary")} />
          {/* Earlier crumbs give up their room first, so the section being read stays legible. */}
          <span className="flex min-w-0 flex-1 items-center gap-1.5">
            {trail.map((crumb, index) => {
              const last = index === trail.length - 1;
              return (
                <Fragment key={index}>
                  {index > 0 && <ChevronRight aria-hidden className="size-3.5 shrink-0 opacity-60" />}
                  <span
                    className={cn("min-w-0 truncate", last ? "shrink text-fd-foreground" : "shrink-[3]")}
                  >
                    {crumb}
                  </span>
                </Fragment>
              );
            })}
          </span>
          <ChevronDown aria-hidden className={cn("size-4 shrink-0 transition-transform", open && "rotate-180")} />
        </CollapsibleTrigger>
        <CollapsibleContent data-toc-popover-content="">
          <div className="flex max-h-[50vh] flex-col px-4 md:px-6">
            <TOCScrollArea className="ms-px">
              <TOCItems>
                {toc.length === 0 && <TOCEmpty />}
                {toc.map((item) => (
                  <TOCItem key={item.url} item={item} onClick={() => setOpen(false)} />
                ))}
              </TOCItems>
            </TOCScrollArea>
          </div>
        </CollapsibleContent>
      </header>
    </Collapsible>
  );
}

/** How far down the page's sections the reader is, as a ring. */
function ProgressRing({ value, className }: { value: number; className?: string }) {
  const size = 18;
  const stroke = 1.5;
  const radius = size / 2 - stroke;
  const circumference = 2 * Math.PI * radius;
  const shown = Math.min(1, Math.max(0, value));
  return (
    <svg
      role="progressbar"
      aria-label="Reading progress"
      aria-valuenow={Math.round(shown * 100)}
      aria-valuemin={0}
      aria-valuemax={100}
      viewBox={`0 0 ${size} ${size}`}
      className={className}
    >
      <circle cx={size / 2} cy={size / 2} r={radius} fill="none" strokeWidth={stroke} className="stroke-current/25" />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke="currentColor"
        strokeWidth={stroke}
        strokeDasharray={circumference}
        strokeDashoffset={circumference * (1 - shown)}
        strokeLinecap="round"
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
        className="transition-[stroke-dashoffset] duration-150 ease-out motion-reduce:transition-none"
      />
    </svg>
  );
}
