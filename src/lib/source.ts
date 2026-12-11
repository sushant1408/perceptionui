import { loader } from "fumadocs-core/source";
import { defineDocs } from "fumadocs-mdx/macro";
import { unnamedRoot } from "@/lib/page-tree";

const docs = defineDocs({ dir: "content/docs" });

/** Every docs page under /docs, loaded from content/docs. */
export const source = loader({
  baseUrl: "/docs",
  source: docs.toFumadocsSource(),
  pageTree: { transformers: [unnamedRoot] },
});
