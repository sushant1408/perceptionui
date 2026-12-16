import { llms } from "fumadocs-core/source/llms";
import { toCopyMarkdown } from "@/components/docs/copy-markdown";
import { withPageUrl } from "@/lib/llms-text";
import { SITE } from "@/lib/share";
import { source } from "@/lib/source";

const INTRO = `# PerceptionUI

> Copy-paste React components built on Base UI and Tailwind CSS. Add one with the shadcn CLI, for example \`npx shadcn@latest add ${SITE.url}/r/dialog.json\`, and the source lands in your project to read and change.
`;

const docs = llms(source, {
  renderUrl: (item) => `${SITE.url}${item.url}`,
  // The same Markdown as the Copy page button: examples and files inlined, props pointed at.
  renderPage: async (page) =>
    withPageUrl(await toCopyMarkdown(await page.data.getText("processed"), page.data), `${SITE.url}${page.url}`),
});

/** llms.txt: what the site is, then every docs page with its description. */
export async function llmsIndex(): Promise<string> {
  // The docs root has no name, so the index would open with an empty heading.
  const index = (await docs.index()).replace(/^#\s*\n+/, "");
  return `${INTRO}\n${index}\n`;
}

/** llms-full.txt: every docs page in full. */
export async function llmsFull(): Promise<string> {
  return `${INTRO}\n${await docs.full()}\n`;
}

export function textResponse(text: string): Response {
  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
