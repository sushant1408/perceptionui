import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // Registry components and examples are copied into any React project, not only Next.js ones,
    // so they use plain <img> rather than next/image. Customize panels render that same code.
    files: ["src/registry/**", "src/components/docs/customize/**"],
    rules: { "@next/next/no-img-element": "off" },
  },
  {
    // Pulling props out of a rest spread so they don't reach the DOM is how a wrapper drops them.
    rules: { "@typescript-eslint/no-unused-vars": ["warn", { ignoreRestSiblings: true }] },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
