import { Star } from "lucide-react";
import { cacheLife } from "next/cache";
import { BrandLogo } from "@/components/brand-logo";
import { cn } from "@/registry/perception/lib/utils";

export const REPOSITORY = "sushant1408/perceptionui";
export const REPOSITORY_URL = `https://github.com/${REPOSITORY}`;

/** A star count as GitHub shows it: 999, 1.2k, 12.3k, 1.3m. */
export function formatStars(stars: number): string {
  const short = (n: number, unit: string) => `${n.toFixed(1).replace(/\.0$/, "")}${unit}`;
  if (stars < 1000) return String(stars);
  if (stars < 1_000_000) return short(stars / 1000, "k");
  return short(stars / 1_000_000, "m");
}

/** The repository's star count, read at most once an hour. Null while the repository is private or GitHub can't be reached. */
async function fetchStars(): Promise<number | null> {
  "use cache";
  cacheLife("hours");
  try {
    const response = await fetch(`https://api.github.com/repos/${REPOSITORY}`, {
      headers: { Accept: "application/vnd.github+json", "User-Agent": "perceptionui.dev" },
    });
    if (!response.ok) return null;
    const { stargazers_count: stars } = (await response.json()) as { stargazers_count?: unknown };
    return typeof stars === "number" ? stars : null;
  } catch {
    return null;
  }
}


/** A link to the repository, with its star count when there is one. */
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

/** The repository link with its live star count, refreshed hourly. */
export async function GitHubStars({ className }: { className?: string }) {
  return <GitHubStarsLink stars={await fetchStars()} className={className} />;
}
