import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { buttonVariants } from "@/registry/perception/ui/button";

export const metadata: Metadata = { title: "Page not found" };

/** Shown for any URL the site doesn't have, and wherever a page calls notFound(). */
export default function NotFound() {
  return (
    <div className="flex flex-1 flex-col">
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col items-start justify-center gap-6 px-6 pt-12 pb-24">
        <p className="font-mono text-sm text-muted-foreground">404</p>
        <h1 className="text-4xl font-semibold tracking-[-0.04em] text-balance sm:text-5xl">This page doesn&apos;t exist.</h1>
        <p className="max-w-[60ch] text-lg text-pretty text-muted-foreground">
          It may have moved, or the link has a typo. Everything in the library is a click away from here.
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <Link href="/components" className={buttonVariants()}>
            Browse components
          </Link>
          <Link href="/docs" className={buttonVariants({ variant: "outline" })}>
            Read the docs
          </Link>
          <Link href="/" className={buttonVariants({ variant: "ghost" })}>
            Go home
          </Link>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
