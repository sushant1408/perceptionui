import { loader } from "fumadocs-core/source";
import { defineDocs } from "fumadocs-mdx/macro";
import { shelved, unnamedRoot } from "@/lib/page-tree";
import { SHELVES } from "@/site/shelves";

const docs = defineDocs({
  dir: "content/docs",
  // Keeps each page's Markdown, with components rendered to text, for the Copy page button.
  docs: { postprocess: { includeProcessedMarkdown: true } },
});

/** Every docs page under /docs, loaded from content/docs. */
export const source = loader({
  baseUrl: "/docs",
  source: docs.toFumadocsSource(),
  pageTree: { transformers: [unnamedRoot, shelved(SHELVES)] },
});
