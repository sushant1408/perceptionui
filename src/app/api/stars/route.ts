import { readStars } from "@/lib/github-stars";

/** The live star count. Vercel's CDN shares one answer for an hour, and a miss for a minute, so GitHub is rarely asked. */
export async function GET() {
  const stars = await readStars();
  const keep = stars === null ? "public, s-maxage=60" : "public, s-maxage=3600, stale-while-revalidate=86400";
  return Response.json({ stars }, { headers: { "Cache-Control": keep } });
}
