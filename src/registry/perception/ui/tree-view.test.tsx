import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { ArrowRight, Minus, Plus } from "lucide-react";
import type { ReactNode } from "react";
import { expect, test } from "vitest";
import { Tree, TreeItem } from "./tree-view";

const tags = (html: string, name: string) => html.match(new RegExp(`<[^>]*data-slot="${name}"[^>]*>`, "g")) ?? [];
const classes = (tag: string | undefined) => (tag?.match(/class="([^"]*)"/)?.[1] ?? "").split(" ");

const render = (lines?: boolean) =>
  renderToStaticMarkup(
    <Tree aria-label="Files" selectionMode="single" defaultExpanded={["src"]} lines={lines}>
      <TreeItem value="src" label="src">
        <TreeItem value="src/page.tsx" label="page.tsx" />
      </TreeItem>
      <TreeItem value="lib" label="lib">
        <TreeItem value="lib/a.ts" label="a.ts" />
      </TreeItem>
    </Tree>,
  );

test("the tree is a labelled tree of leveled items", () => {
  const html = render();
  expect(tags(html, "tree")[0]).toContain('role="tree"');
  const rows = tags(html, "tree-item");
  expect(rows[0]).toContain('aria-level="1"');
  expect(rows[0]).toContain('aria-expanded="true"');
  expect(rows[1]).toContain('aria-level="2"');
  expect(rows[1]).toContain('aria-posinset="1"');
  expect(rows[1]).toContain('aria-setsize="1"');
  expect(rows[2]).toContain('aria-expanded="false"');
});

test("rows are 32px, 44px on touch, indented 16px per level", () => {
  const html = render();
  const row = tags(html, "tree-item")[1];
  expect(classes(row)).toEqual(expect.arrayContaining(["h-8", "pointer-coarse:h-11", "ps-[calc((var(--level)-1)*16px+4px)]"]));
  expect(row).toContain("--level:2");
});

test("guide lines are 1px at 4% of the text color, and lines={false} hides them", () => {
  const inner = classes(tags(render(), "tree-group-content")[0]);
  expect(inner).toEqual(expect.arrayContaining(["before:w-px", "before:bg-foreground/4", "before:start-(--line-x)", "group-data-[lines=false]/tree:before:hidden"]));
  expect(tags(render(), "tree-group")[0]).toContain("--line-x:calc(0 * 16px + 12px)");
  expect(tags(render(false), "tree")[0]).toContain('data-lines="false"');
});

test("selected, hover and focus each read differently", () => {
  expect(classes(tags(render(), "tree-item")[0])).toEqual(
    expect.arrayContaining([
      "aria-selected:bg-accent",
      "aria-selected:text-foreground",
      "hover:bg-accent/60",
      "focus-visible:outline-ring",
      "focus-visible:ring-2",
      "focus-visible:ring-ring/20",
      "focus-visible:ring-inset",
    ]),
  );
});

test("the chevron and branches move with Glide, still with reduced motion", () => {
  const html = render();
  expect(classes(tags(html, "tree-group")[0])).toEqual(
    expect.arrayContaining(["grid", "transition-[grid-template-rows]", "duration-300", "ease-[cubic-bezier(0.32,0.72,0,1)]", "motion-reduce:transition-none"]),
  );
  expect(tags(html, "tree-group")[0]).toContain('data-state="open"');
  expect(tags(html, "tree-group")[1]).toContain("inert");
  const chevrons = tags(html, "tree-item-chevron").map(classes);
  expect(chevrons[0]).toEqual(expect.arrayContaining(["rotate-90", "duration-300", "motion-reduce:transition-none"]));
  expect(chevrons[1]).not.toContain("rotate-90");
});

test("no site-only tokens", () => {
  expect(readFileSync("src/registry/perception/ui/tree-view.tsx", "utf8")).not.toMatch(/primary-hover|\bbrand\b|\bsubtle\b/);
});

const withIcons = (tree: { expandIcon?: ReactNode; collapseIcon?: ReactNode }, lib: { expandIcon?: ReactNode } = {}) =>
  renderToStaticMarkup(
    <Tree aria-label="Files" defaultExpanded={["src"]} {...tree}>
      <TreeItem value="src" label="src">
        <TreeItem value="src/page.tsx" label="page.tsx" />
      </TreeItem>
      <TreeItem value="lib" label="lib" {...lib}>
        <TreeItem value="lib/a.ts" label="a.ts" />
      </TreeItem>
    </Tree>,
  );

test("expandIcon replaces the chevron on every branch and turns a quarter as it opens", () => {
  const html = withIcons({ expandIcon: <ArrowRight /> });
  expect(html).not.toContain("lucide-chevron-right");
  expect(html.match(/lucide-arrow-right/g)).toHaveLength(2);
  const [open, closed] = tags(html, "tree-item-chevron");
  expect(classes(open)).toContain("rotate-90");
  expect(classes(closed)).not.toContain("rotate-90");
});

test("with collapseIcon the two swap with a fade and a quarter turn instead", () => {
  const html = withIcons({ expandIcon: <Plus />, collapseIcon: <Minus /> });
  const [open, closed] = tags(html, "tree-item-chevron");
  expect(classes(open)).not.toContain("rotate-90");
  const expand = tags(html, "tree-item-expand-icon");
  const collapse = tags(html, "tree-item-collapse-icon");
  expect(classes(expand[0])).toEqual(expect.arrayContaining(["opacity-0", "rotate-90"]));
  expect(classes(collapse[0])).toEqual(expect.arrayContaining(["opacity-100", "rotate-0"]));
  expect(classes(expand[1])).toEqual(expect.arrayContaining(["opacity-100", "rotate-0"]));
  expect(classes(collapse[1])).toEqual(expect.arrayContaining(["opacity-0", "-rotate-90"]));
  for (const icon of [...expand, ...collapse]) expect(classes(icon)).toContain("motion-reduce:transition-none");
  expect(closed).toBeDefined();
});

test("expandIcon={null} on the tree removes the chevron and its space from every row", () => {
  const html = withIcons({ expandIcon: null });
  expect(tags(html, "tree-item-chevron")).toHaveLength(0);
  expect(tags(html, "tree-item-spacer")).toHaveLength(0);
  expect(html).not.toContain("lucide-chevron-right");
});

test("one item can override the tree, and hiding its icon keeps its row aligned", () => {
  const html = withIcons({}, { expandIcon: null });
  expect(tags(html, "tree-item-chevron")).toHaveLength(1);
  const rows = tags(html, "tree-item");
  const lib = html.slice(html.indexOf(rows[2]), html.indexOf(rows[3]));
  expect(tags(lib, "tree-item-spacer")).toHaveLength(1);

  const custom = withIcons({}, { expandIcon: <ArrowRight /> });
  expect(custom.match(/lucide-arrow-right/g)).toHaveLength(1);
  expect(custom.match(/lucide-chevron-right/g)).toHaveLength(1);
});
