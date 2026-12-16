import { Star } from "lucide-react";
import { cacheLife } from "next/cache";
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

/** GitHub's mark. Lucide has no brand icons, so it's drawn from GitHub's own path. */
function GitHubMark({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 16 16" fill="currentColor" className={className}>
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
    </svg>
  );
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
      <GitHubMark className="size-4.5" />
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
