import { cacheLife } from "next/cache";
import { REPOSITORY } from "@/lib/repository";

/** The repository's star count, or null when GitHub refuses or can't be reached. */
export async function readStars(): Promise<number | null> {
  // Logged in, the token gets its own 5,000 requests an hour; without it, the build and server machines share 60 an hour per address.
  const token = process.env.GITHUB_TOKEN;
  try {
    const response = await fetch(`https://api.github.com/repos/${REPOSITORY}`, {
      headers: {
        Accept: "application/vnd.github+json",
        "User-Agent": "perceptionui.dev",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });
    if (!response.ok) return null;
    const { stargazers_count: stars } = (await response.json()) as { stargazers_count?: unknown };
    return typeof stars === "number" ? stars : null;
  } catch {
    return null;
  }
}

/**
 * The star count built into each page. It never expires: a shorter life would make every page that
 * shows it render again on the server, which the docs pages can't do. The browser asks for a fresh one.
 */
export async function builtStars(): Promise<number | null> {
  "use cache";
  cacheLife("max");
  return readStars();
}
