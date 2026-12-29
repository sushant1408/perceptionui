import type { Metadata } from "next";
import Link from "next/link";
import { Address, Drift } from "@/components/site/drift";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { cn } from "@/registry/perception/lib/utils";
import { buttonVariants } from "@/registry/perception/ui/button";
import { waysBack } from "@/site/config";

export const metadata: Metadata = { title: "Page not found" };

/** Shown for any URL the site doesn't have, and wherever a page calls notFound(). */
export default function NotFound() {
  return (
    <div className="flex flex-1 flex-col">
      <SiteHeader over />
      <Drift>
        <div className="flex max-w-md flex-col gap-5 rounded-3xl border bg-background p-7 sm:p-8">
          <p className="sr-only">Error 404</p>
          <h1 className="text-4xl leading-none font-semibold tracking-[-0.04em] text-balance sm:text-5xl">This page drifted off.</h1>
          <p className="text-pretty text-muted-foreground">It may have moved, or the link has a typo. What is left of it is floating around: grab a piece and throw it.</p>
          <Address />
          <div className="mt-1 flex flex-wrap items-center gap-3">
            {waysBack.map(({ label, href }, i) => (
              <Link key={href} href={href} className={cn(buttonVariants({ variant: i ? "outline" : "default" }), "touch-manipulation")}>
                {label}
              </Link>
            ))}
            <Link href="/" className={cn(buttonVariants({ variant: "ghost" }), "touch-manipulation")}>
              Go home
            </Link>
          </div>
        </div>
      </Drift>
      <SiteFooter />
    </div>
  );
}
