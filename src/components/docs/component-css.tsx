import { readFile } from "node:fs/promises";
import { cacheLife } from "next/cache";
import { CodeBlock } from "./code-block";

async function readComponentCss(name: string) {
  "use cache";
  cacheLife("max");
  return readFile(`src/registry/perception/css/${name}.css`, "utf8");
}

/** A component's own animations, as the block to paste into a project's global CSS file. */
export async function ComponentCss({ name }: { name: string }) {
  return <CodeBlock code={await readComponentCss(name)} lang="css" title="globals.css" />;
}
