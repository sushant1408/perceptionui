import { findNeighbour } from "fumadocs-core/page-tree";
import type * as PageTree from "fumadocs-core/page-tree";
import { createElement } from "react";
import { backgroundSlugs, chartSlugs, orbSlugs, textGroups, textSlugs } from "@/lib/families";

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

/** The pages in the order of `slugs`. */
const ordered = (pages: PageTree.Node[], slugs: string[]): PageTree.Node[] =>
  slugs.flatMap((slug) => pages.filter((page) => slugOfPage(page) === slug));

/** The text pages under a heading per group, in group order. A group with no pages gets no heading. */
const grouped = (pages: PageTree.Node[]): PageTree.Node[] =>
  textGroups.flatMap((group) => {
    const own = group.slugs.flatMap((slug) => pages.filter((page) => slugOfPage(page) === slug));
    return own.length ? [{ type: "separator" as const, name: group.name }, ...own] : [];
  });

/** The sidebar section a top-level node belongs to, for the sidebar tabs. */
export type SidebarSection = "general" | "components" | "text" | "charts" | "backgrounds" | "orbs";

/** An invisible marker, put where the sidebar shows the node's icon, that the tabs' CSS reads. */
const mark = (node: PageTree.Node, section: SidebarSection): PageTree.Node =>
  node.type === "separator" ? node : { ...node, icon: createElement("span", { hidden: true, "data-sidebar-section": section }) };

/**
 * Lifts the text animations, the charts, the backgrounds and the orbs out of Components into sections of their
 * own, right after it, and marks every top-level node with its section. Their URLs stay under /docs/components.
 */
export const sidebarSections = {
  root: (node: PageTree.Root): PageTree.Root => {
    const children = node.children.flatMap((child): PageTree.Node[] => {
      if (child.type !== "folder" || !child.children.some(isLifted)) return [mark(child, "general")];
      const text: PageTree.Folder = { type: "folder", $id: "text-animations", name: "Text animations", children: grouped(child.children.filter(isTextPage)) };
      const charts: PageTree.Folder = { type: "folder", $id: "charts", name: "Charts", children: ordered(child.children.filter(isChartPage), chartSlugs) };
      const backgrounds: PageTree.Folder = { type: "folder", $id: "backgrounds", name: "Backgrounds", children: ordered(child.children.filter(isBackgroundPage), backgroundSlugs) };
      const orbs: PageTree.Folder = { type: "folder", $id: "orbs", name: "Orbs", children: ordered(child.children.filter(isOrbPage), orbSlugs) };
      const components = child.children.filter((page) => !isLifted(page));
      const sections: [PageTree.Folder, SidebarSection][] = [
        [text, "text"],
        [charts, "charts"],
        [backgrounds, "backgrounds"],
        [orbs, "orbs"],
      ];
      const lifted = sections.filter(([folder]) => folder.children.length).map(([folder, section]) => mark(folder, section));
      return [mark({ ...child, children: components }, "components"), ...lifted];
    });
    return { ...node, children };
  },
};
