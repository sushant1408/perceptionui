"use client";

import { getBreadcrumbItemsFromPath } from "fumadocs-core/breadcrumb";
import { useTreeContext, useTreePath } from "fumadocs-ui/contexts/tree";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { type ComponentProps, Fragment, useMemo } from "react";
import { cn } from "@/registry/perception/lib/utils";
import { linkSections } from "./section-crumb-links";

/** The section label above a docs title, as Fumadocs draws it, but linking each section to its gallery. */
export function SectionCrumb({ className, ...props }: ComponentProps<"div">) {
  const path = useTreePath();
  const { root } = useTreeContext();
  const items = useMemo(() => linkSections(getBreadcrumbItemsFromPath(root, path, {})), [root, path]);
  if (!items.length) return null;

  return (
    <div {...props} className={cn("flex items-center gap-1.5 text-sm text-fd-muted-foreground", className)}>
      {items.map((item, i) => {
        const last = i === items.length - 1;
        const look = cn("truncate", last && "font-medium text-fd-primary");
        return (
          <Fragment key={i}>
            {i > 0 ? <ChevronRight aria-hidden className="size-3.5 shrink-0" /> : null}
            {item.url ? (
              <Link
                href={item.url}
                className={cn(
                  look,
                  "rounded-sm outline-1 -outline-offset-1 outline-transparent transition-[opacity,outline-color] duration-150 ease-out hover:opacity-80 focus-visible:outline-ring",
                )}
              >
                {item.name}
              </Link>
            ) : (
              <span className={look}>{item.name}</span>
            )}
          </Fragment>
        );
      })}
    </div>
  );
}
