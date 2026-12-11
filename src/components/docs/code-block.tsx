import { ServerCodeBlock } from "fumadocs-ui/components/codeblock.rsc";
import { cacheLife } from "next/cache";

/**
 * Highlighted code, rendered once at build time. The highlighter reads the clock while it works,
 * which a prerender must not do outside a cache scope.
 */
export async function CodeBlock({ code, lang, title }: { code: string; lang: string; title?: string }) {
  "use cache";
  cacheLife("max");
  return <ServerCodeBlock code={code} lang={lang} codeblock={title ? { title } : undefined} />;
}
