import { readFile } from "node:fs/promises";
import { readItemSource, type SourceFile } from "./registry-source";

const fileName = (path: string) => path.split("/").pop() ?? path;
const fence = ({ path, code }: SourceFile) =>
  `\`\`\`${path.endsWith(".css") ? "css" : "tsx"} title="${fileName(path)}"\n${code.replace(/\n$/, "")}\n\`\`\``;

/** The first install command in a page's MDX source: the one the header's Copy button copies. */
export function primaryInstallCommand(mdx: string): string | null {
  return /<InstallCommand\s+command="([^"]+)"/.exec(mdx)?.[1] ?? null;
}

const attr = (tag: string, name: string) => new RegExp(`${name}="([^"]+)"`).exec(tag)?.[1];

/**
 * A docs page as Markdown someone can paste into an AI tool or an issue: the docs components are
 * replaced by what they show (the example's code, the item's files, where the props live).
 */
export async function toCopyMarkdown(mdx: string, page: { title: string; description?: string }) {
  let body = mdx
    .replace(/<BaseUiLink\s+href="([^"]+)"\s*\/>/g, "Built on Base UI: $1")
    .replace(/^<\/?Tabs?\b[^>]*>\n?/gm, "")
    .replace(/<InstallCommand\s+command="([^"]+)"\s*\/>/g, "```bash\n$1\n```")
    .replace(/<PropsTable\b[\s\S]*?\/>/g, (tag) => {
      const own = `\`${attr(tag, "name")}\` in \`${fileName(attr(tag, "path") ?? "")}\``;
      const part = /"?part"?:\s*"([^"]+)"/.exec(tag)?.[1];
      return part ? `Props: ${own}, plus every prop of Base UI's \`${part}\`.` : `Props: ${own}.`;
    });

  for (const [tag, kind, name] of body.matchAll(/<Component(Preview|Source)\s+name="([^"]+)"[^>]*\/>/g)) {
    const files = await readItemSource(name);
    body = body.replace(tag, (kind === "Preview" ? files.slice(0, 1) : files).map(fence).join("\n\n"));
  }

  for (const [tag, name] of body.matchAll(/<ComponentCss\s+name="([^"]+)"\s*\/>/g)) {
    const code = await readFile(`src/registry/perception/css/${name}.css`, "utf8");
    body = body.replace(tag, `\`\`\`css title="globals.css"\n${code.replace(/\n$/, "")}\n\`\`\``);
  }

  const header = [`# ${page.title}`, page.description].filter(Boolean).join("\n\n");
  return `${header}\n\n${body.replace(/\n{3,}/g, "\n\n").trim()}\n`;
}
