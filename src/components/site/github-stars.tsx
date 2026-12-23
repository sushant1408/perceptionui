"use client";

import { Star } from "lucide-react";
import { useEffect, useState } from "react";
import { BrandLogo } from "@/components/brand-logo";
import { formatStars } from "@/lib/github-stars-format";
import { REPOSITORY_URL } from "@/lib/repository";
import { cn } from "@/registry/perception/lib/utils";

export function GitHubStarsLink({ stars, className }: { stars: number | null; className?: string }) {
  const count = stars === null ? null : formatStars(stars);
  return (
    <a
      href={REPOSITORY_URL}
      aria-label={count === null ? "PerceptionUI on GitHub" : `PerceptionUI on GitHub, ${count} stars`}
      className={cn(
        "inline-flex h-10 touch-manipulation items-center gap-1.5 rounded-full px-3 text-sm font-medium text-muted-foreground",
        "outline-1 -outline-offset-1 outline-transparent transition-[color,background-color,outline-color,box-shadow,scale] duration-150 ease-out hover:bg-accent hover:text-foreground active:scale-[0.97] focus-visible:outline-ring focus-visible:ring-2 focus-visible:ring-ring/20",
        count === null && "w-10 justify-center px-0",
        className,
      )}
    >
      <BrandLogo name="github" className="size-4.5" />
      {count === null ? null : (
        <>
          <Star aria-hidden strokeWidth={1.75} className="ms-0.5 size-3.5" />
          <span aria-hidden className="tabular-nums">
            {count}
          </span>
        </>
      )}
    </a>
  );
}

let fresh: Promise<number | null> | null = null;

/** Asks once per visit, however many pages or headers show the count. */
const freshStars = () =>
  (fresh ??= fetch("/api/stars")
    .then((response) => response.json())
    .then(({ stars }: { stars: number | null }) => stars)
    .catch(() => null));

/** The repository link, with the count from the build until the fresh one arrives. */
export function LiveGitHubStars({ built }: { built: number | null }) {
  const [stars, setStars] = useState(built);
  useEffect(() => {
    let gone = false;
    freshStars().then((count) => {
      if (count !== null && !gone) setStars(count);
    });
    return () => {
      gone = true;
    };
  }, []);
  return <GitHubStarsLink stars={stars} />;
}
