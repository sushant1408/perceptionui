import type * as PageTree from "fumadocs-core/page-tree";

export type DocsPage = { name: string; url: string; slug: string };
/** A part of the docs. The one without a name holds the first pages, which belong to no folder. */
export type DocsSection = { name: string; pages: DocsPage[] };

const toPage = ({ name, url }: PageTree.Item): DocsPage => ({ name: String(name), url, slug: url.split("/").pop() ?? "" });

const pagesIn = (nodes: PageTree.Node[]): DocsPage[] =>
  nodes.flatMap((node) => (node.type === "page" ? [toPage(node)] : node.type === "folder" ? [...(node.index ? [toPage(node.index)] : []), ...pagesIn(node.children)] : []));

/** The docs tree as the sidebar shows it: the first pages, then a section per folder, in the tree's own order. */
export function docsSections(tree: PageTree.Root): DocsSection[] {
  const loose = tree.children.filter((node) => node.type === "page");
  const folders = tree.children.filter((node) => node.type === "folder");
  return [{ name: "", pages: pagesIn(loose) }, ...folders.map((folder) => ({ name: String(folder.name), pages: pagesIn([folder]) }))];
}
