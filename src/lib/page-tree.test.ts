import { loader } from "fumadocs-core/source";
import { createFromSource } from "fumadocs-core/search/server";
import { expect, test } from "vitest";
import { unnamedRoot } from "@/lib/page-tree";

function docsWith(transformers: (typeof unnamedRoot)[]) {
  return loader({
    baseUrl: "/docs",
    pageTree: { transformers },
    source: {
      files: [
        { type: "page", path: "index.mdx", data: { title: "Introduction" } },
        { type: "page", path: "components/dialog.mdx", data: { title: "Dialog" } },
        { type: "meta", path: "components/meta.json", data: { title: "Components" } },
      ],
    },
  });
}

async function breadcrumbsFor(source: ReturnType<typeof docsWith>, query: string) {
  const search = createFromSource(source, {
    buildIndex: (page) => ({
      id: page.url,
      url: page.url,
      title: page.data.title ?? "",
      structuredData: { headings: [], contents: [] },
    }),
  });
  const results = await search.search(query);
  return results.find((r) => r.type === "page")?.breadcrumbs;
}

test("without it, every result carries the tree's default name", async () => {
  expect(await breadcrumbsFor(docsWith([]), "introduction")).toEqual(["Docs"]);
});

test("search results skip the docs root but keep real sections", async () => {
  const source = docsWith([unnamedRoot]);
  expect(await breadcrumbsFor(source, "introduction") ?? []).toEqual([]);
  expect(await breadcrumbsFor(source, "dialog")).toEqual(["Components"]);
});
