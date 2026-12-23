import type { MetadataRoute } from "next";
import { SITE } from "@/lib/share";
import { source } from "@/lib/source";

/** The home page, the three galleries and every docs page; new docs pages join on their own. */
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["", "/components", "/text-animations", "/charts", "/backgrounds", "/orbs", "/utilities", ...source.getPages().map((page) => page.url)];
  return paths.map((path) => ({ url: `${SITE.url}${path}` }));
}
