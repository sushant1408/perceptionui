import { loader } from "fumadocs-core/source";
import { defineDocs } from "fumadocs-mdx/macro";
import { sidebarSections, unnamedRoot } from "@/lib/page-tree";

const docs = defineDocs({
  dir: "content/docs",
  // Keeps each page's Markdown, with components rendered to text, for the Copy page button.
  docs: { postprocess: { includeProcessedMarkdown: true } },
});

/** Every docs page under /docs, loaded from content/docs. */
export const source = loader({
  baseUrl: "/docs",
  source: docs.toFumadocsSource(),
  pageTree: { transformers: [unnamedRoot, sidebarSections] },
});
