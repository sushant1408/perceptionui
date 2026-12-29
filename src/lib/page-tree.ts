import { findNeighbour } from "fumadocs-core/page-tree";
import type * as PageTree from "fumadocs-core/page-tree";
import type { Shelf, ShelfGroup } from "@/lib/shelves";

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

/** The longest list that reads at a glance. Past it, a group that has parts is shown in them. */
const GLANCE = 16;

/** The pages with these slugs, from A to Z by the names the sidebar shows. */
const pick = (pages: PageTree.Node[], slugs: string[]) => pages.filter((page) => slugs.includes(slugOfPage(page))).toSorted((a, b) => String(a.name).localeCompare(String(b.name)));

function groupPages(pages: PageTree.Node[], { slugs, parts }: ShelfGroup): PageTree.Node[] {
  const own = pick(pages, slugs);
  if (!parts || own.length <= GLANCE) return own;
  return parts.flatMap((part) => {
    const inPart = pick(own, part.slugs);
    return inPart.length ? [{ type: "separator" as const, name: part.name }, ...inPart] : [];
  });
}

/**
 * Puts the component pages on a site's shelves, each group a folder, after the guides. Their URLs stay
 * under /docs/components.
 */
export const shelved = (library: Shelf[]) => ({
  root: (node: PageTree.Root): PageTree.Root => {
    const isComponents = (child: PageTree.Node) => child.type === "folder" && child.name === "Components";
    const pages = node.children.flatMap((child) => (isComponents(child) ? (child as PageTree.Folder).children : []));
    const shelves = library.map((shelf): PageTree.Folder => ({
      type: "folder",
      name: shelf.name,
      children: shelf.groups
        .map((group): PageTree.Folder => ({ type: "folder", name: group.name, children: groupPages(pages, group) }))
        .filter((group) => group.children.length),
    }));
    return { ...node, children: [...node.children.filter((child) => !isComponents(child)), ...shelves.filter((shelf) => shelf.children.length)] };
  },
});
