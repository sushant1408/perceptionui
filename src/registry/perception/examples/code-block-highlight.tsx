import { CodeBlock } from "@/registry/perception/ui/code-block";

const code = `import type { NextConfig } from "next";

const config: NextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
    ],
  },
};

export default config;`;

export default function CodeBlockHighlight() {
  return <CodeBlock code={code} lang="ts" filename="next.config.ts" lineNumbers highlightLines={[3, "6-8"]} className="w-full max-w-xl" />;
}
