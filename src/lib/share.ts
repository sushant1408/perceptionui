import type { Metadata } from "next";

export const SITE = { name: "PerceptionUI", url: "https://perceptionui.dev", locale: "en_US" } as const;

/** Every share image is this size: what LinkedIn, Facebook, X, WhatsApp and Slack expect. */
export const IMAGE = { width: 1200, height: 630 } as const;

/** Where a docs page's share image is served from: outside the docs catch-all, as Next requires. */
export function ogPath(slugs: string[]): string {
  return ["/og/docs", ...slugs].join("/");
}

/**
 * The share tags for one page. A page that sets its own openGraph replaces the layout's, so the
 * site name, type and locale are set again here. Leave out `image` when an opengraph-image file
 * in the route supplies it.
 */
export function shareMetadata({
  path,
  title,
  description,
  image,
}: {
  path: string;
  title: string;
  description?: string;
  image?: string;
}): Metadata {
  const images = image ? { images: [{ url: image, ...IMAGE, alt: `${title} · ${SITE.name}` }] } : {};
  return {
    alternates: { canonical: path },
    openGraph: { siteName: SITE.name, type: "website", locale: SITE.locale, url: path, title, description, ...images },
    twitter: { card: "summary_large_image", title, description, ...images },
  };
}
