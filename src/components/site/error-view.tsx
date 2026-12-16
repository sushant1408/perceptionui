"use client";

import { RotateCw } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { Button, buttonVariants } from "@/registry/perception/ui/button";

/** What a visitor sees when a page throws: what happened, a retry, a way home, and the error's reference. */
export function ErrorView({ error, retry }: { error: unknown; retry: () => void }) {
  // Server errors carry a digest that matches the server's logs; a value thrown in the browser may not be an Error.
  const digest = error instanceof Error && "digest" in error && typeof error.digest === "string" ? error.digest : null;
  return (
    <div className="flex flex-1 flex-col">
      <header className="mx-auto flex w-full max-w-6xl items-center px-6 py-4">
        <Link href="/" className="-ms-1 rounded-md p-1 outline-1 -outline-offset-1 outline-transparent focus-visible:outline-ring focus-visible:ring-2 focus-visible:ring-ring/20">
          <Logo />
        </Link>
      </header>
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col items-start justify-center gap-6 px-6 pb-24">
        <p className="font-mono text-sm text-muted-foreground">Error</p>
        <h1 className="text-4xl font-semibold tracking-[-0.04em] text-balance sm:text-5xl">Something went wrong.</h1>
        <p className="max-w-[60ch] text-lg text-pretty text-muted-foreground">
          This page hit an error while loading. Trying again often fixes it. If it keeps happening, the reference below helps track it down.
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <Button onClick={() => retry()}>
            <RotateCw data-icon="inline-start" aria-hidden />
            Try again
          </Button>
          <Link href="/" className={buttonVariants({ variant: "outline" })}>
            Go home
          </Link>
        </div>
        {digest ? (
          <p className="font-mono text-xs text-muted-foreground">
            Reference: <span className="select-all text-foreground">{digest}</span>
          </p>
        ) : null}
      </main>
    </div>
  );
}
