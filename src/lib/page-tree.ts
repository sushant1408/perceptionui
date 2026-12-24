import { findNeighbour } from "fumadocs-core/page-tree";
import type * as PageTree from "fumadocs-core/page-tree";
import { backgroundSlugs, chartSlugs, orbSlugs, textSlugs } from "@/lib/families";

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

const slugOfPage = (node: PageTree.Node) => (node.type === "page" ? node.url.replace("/docs/components/", "") : "");
const isTextPage = (node: PageTree.Node) => textSlugs.includes(slugOfPage(node));
const isChartPage = (node: PageTree.Node) => chartSlugs.includes(slugOfPage(node));
const isBackgroundPage = (node: PageTree.Node) => backgroundSlugs.includes(slugOfPage(node));
const isOrbPage = (node: PageTree.Node) => orbSlugs.includes(slugOfPage(node));
const isLifted = (node: PageTree.Node) => isTextPage(node) || isChartPage(node) || isBackgroundPage(node) || isOrbPage(node);

/** The pages from A to Z, by the names the sidebar shows. */
const sorted = (pages: PageTree.Node[]): PageTree.Node[] => pages.toSorted((a, b) => String(a.name).localeCompare(String(b.name)));

/**
 * Lifts the text animations, the charts, the backgrounds and the orbs out of Components into sections of their
 * own, right after it, each from A to Z. Their URLs stay under /docs/components.
 */
export const sidebarSections = {
  root: (node: PageTree.Root): PageTree.Root => {
    const children = node.children.flatMap((child): PageTree.Node[] => {
      if (child.type !== "folder" || !child.children.some(isLifted)) return [child];
      const text: PageTree.Folder = { type: "folder", $id: "text-animations", name: "Text animations", children: sorted(child.children.filter(isTextPage)) };
      const charts: PageTree.Folder = { type: "folder", $id: "charts", name: "Charts", children: sorted(child.children.filter(isChartPage)) };
      const backgrounds: PageTree.Folder = { type: "folder", $id: "backgrounds", name: "Backgrounds", children: sorted(child.children.filter(isBackgroundPage)) };
      const orbs: PageTree.Folder = { type: "folder", $id: "orbs", name: "Orbs", children: sorted(child.children.filter(isOrbPage)) };
      const components = sorted(child.children.filter((page) => !isLifted(page)));
      const lifted = [text, charts, backgrounds, orbs].filter((folder) => folder.children.length);
      return components.length ? [{ ...child, children: components }, ...lifted] : lifted;
    });
    return { ...node, children };
  },
};
