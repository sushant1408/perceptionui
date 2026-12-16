import type { MetadataRoute } from "next";
import { SITE } from "@/lib/share";

/**
 * Everything is open to crawlers, share images included: LinkedIn, Facebook and X check this
 * file before fetching one. Only the bare pages behind screenshots and framed demos stay out.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/og/stage/", "/preview/"] },
    sitemap: `${SITE.url}/sitemap.xml`,
  };
}
