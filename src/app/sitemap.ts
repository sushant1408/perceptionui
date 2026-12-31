import type { MetadataRoute } from "next";
import { SITE } from "@/lib/share";
import { source } from "@/lib/source";

/** The home page, the galleries, the gradient generator and every docs page; new docs pages join on their own. */
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["", "/components", "/text-animations", "/charts", "/backgrounds", "/orbs", "/utilities", "/gradient-generator", ...source.getPages().map((page) => page.url)];
  return paths.map((path) => ({ url: `${SITE.url}${path}` }));
}
