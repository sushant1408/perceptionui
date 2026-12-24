import { createMDX } from "fumadocs-mdx/next";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // The docs ruler runs down the left edge, where the development badge would sit on its last ticks.
  devIndicators: { position: "bottom-right" },
  // The root layout reads the docs by path for the site search, which Next's file trace can't see.
  // Vercel's server gets only traced files, so without these even its 404 pages fail to render.
  outputFileTracingIncludes: { "/*": ["content/docs/**/*"] },
  async redirects() {
    return [{ source: "/docs/components/chart", destination: "/charts", permanent: true }];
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
