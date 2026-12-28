import type * as PageTree from "fumadocs-core/page-tree";

/** `name` is the title without the word its group already says: "Silk" under Backgrounds. */
export type DocsPage = { name: string; url: string; slug: string };
/** A group's pages. A long group comes in named parts, a short one in a single part without a name. A group with no name has no heading. */
export type DocsGroup = { name: string; parts: { name: string; pages: DocsPage[] }[] };
export type DocsShelf = { name: string; groups: DocsGroup[] };

const short = (title: string) => title.replace(/(?<=.) (Background|Text|Orb|Chart)$/, "");

function toGroup(name: string, nodes: PageTree.Node[]): DocsGroup {
  const parts: DocsGroup["parts"] = [];
  for (const node of nodes) {
    if (node.type === "separator") parts.push({ name: String(node.name), pages: [] });
    if (node.type !== "page") continue;
    if (!parts.length) parts.push({ name: "", pages: [] });
    parts.at(-1)!.pages.push({ name: short(String(node.name)), url: node.url, slug: node.url.split("/").pop() ?? "" });
  }
  return { name, parts };
}

const folderGroup = ({ name, index, children }: PageTree.Folder) => toGroup(String(name), index ? [index, ...children] : children);

/** The docs as the sidebar stacks them: the guides, then each of the site's shelves that has pages, and those in `soon` with none yet. */
export function docsShelves(tree: PageTree.Root, library: { name: string }[], soon: string[] = []): DocsShelf[] {
  const folders = tree.children.filter((node) => node.type === "folder");
  const isShelf = ({ name }: PageTree.Folder) => library.some((shelf) => shelf.name === name);
  const more = folders.filter((folder) => !isShelf(folder)).map(folderGroup);
  // By themselves the first pages need no name: Guides already says what they are.
  const guides: DocsShelf = { name: "Guides", groups: [toGroup(more.length ? "Get Started" : "", tree.children.filter((node) => node.type === "page")), ...more] };
  const shelves = library.flatMap(({ name }): DocsShelf[] => {
    const folder = folders.find((one) => one.name === name);
    if (folder) return [{ name, groups: folder.children.filter((node) => node.type === "folder").map(folderGroup) }];
    return soon.includes(name) ? [{ name, groups: [] }] : [];
  });
  return [guides, ...shelves];
}
