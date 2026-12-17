import { findNeighbour } from "fumadocs-core/page-tree";
import type * as PageTree from "fumadocs-core/page-tree";

/**
 * Clears the docs tree's own name. Fumadocs names the root "Docs" and search shows that
 * name above every result, which says nothing on a docs-only site. An empty name drops
 * it from breadcrumbs, while real sections such as "Components" still show.
 */
export const unnamedRoot = {
  // Typed on the root alone, so it fits any loader's PageTreeTransformer, whatever its source.
  root: (node: PageTree.Root): PageTree.Root => ({ ...node, name: "" }),
};

/** Keeps only nodes inside the docs, so sidebar links such as Favorites aren't Previous or Next. */
function docsOnly(nodes: PageTree.Node[]): PageTree.Node[] {
  return nodes.flatMap((node): PageTree.Node[] => {
    if (node.type === "page") return node.url.startsWith("/docs") ? [node] : [];
    if (node.type === "folder") return [{ ...node, children: docsOnly(node.children) }];
    return [node];
  });
}

/** The docs pages before and after `url`, for the page footer. */
export function docsNeighbours(tree: PageTree.Root, url: string) {
  return findNeighbour({ ...tree, children: docsOnly(tree.children) }, url);
}
