import { findNeighbour } from "fumadocs-core/page-tree";
import type * as PageTree from "fumadocs-core/page-tree";
import { createElement } from "react";
import { families } from "@/lib/families";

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

const textSlugs = new Set(families.find((family) => family.name === "Text")?.slugs);
const isTextPage = (node: PageTree.Node) => node.type === "page" && textSlugs.has(node.url.replace("/docs/components/", ""));

/** The sidebar section a top-level node belongs to, for the sidebar tabs. */
export type SidebarSection = "general" | "components" | "text";

/** An invisible marker, put where the sidebar shows the node's icon, that the tabs' CSS reads. */
const mark = (node: PageTree.Node, section: SidebarSection): PageTree.Node =>
  node.type === "separator" ? node : { ...node, icon: createElement("span", { hidden: true, "data-sidebar-section": section }) };

/**
 * Lifts the text animations out of Components into a section of their own, right after it, and
 * marks every top-level node with its section. Their URLs stay under /docs/components.
 */
export const sidebarSections = {
  root: (node: PageTree.Root): PageTree.Root => {
    const children = node.children.flatMap((child): PageTree.Node[] => {
      if (child.type !== "folder" || !child.children.some(isTextPage)) return [mark(child, "general")];
      const text: PageTree.Folder = { type: "folder", $id: "text-animations", name: "Text animations", children: child.children.filter(isTextPage) };
      return [mark({ ...child, children: child.children.filter((page) => !isTextPage(page)) }, "components"), mark(text, "text")];
    });
    return { ...node, children };
  },
};
