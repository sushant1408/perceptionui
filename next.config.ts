import { createMDX } from "fumadocs-mdx/next";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // The docs sidebar fills the left edge, where the development badge would sit on its last shelf.
  devIndicators: { position: "bottom-right" },
  // The root layout reads the docs by path for the site search, which Next's file trace can't see.
  // Vercel's server gets only traced files, so without these even its 404 pages fail to render.
  outputFileTracingIncludes: { "/*": ["content/docs/**/*"] },
  async redirects() {
    return [
      { source: "/docs/components/chart", destination: "/charts", permanent: true },
      // These text animations moved to PerceptionUI Pro, and their pages went with them.
      {
        source: "/docs/components/:name(dust-text|mosaic-text|halftone-text|grain-text|liquid-text|morph-swap|flap-swap|anagram-swap|flashlight-text|lens-text|assemble-text)",
        destination: "https://pro.perceptionui.dev/docs/components/:name",
        permanent: true,
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

const withMDX = createMDX();

export default withMDX(nextConfig);
