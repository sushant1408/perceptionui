import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { families, groupEntries } from "@/lib/families";

const pages: string[] = JSON.parse(readFileSync("content/docs/components/meta.json", "utf8")).pages;

test("every component in the docs belongs to exactly one family", () => {
  const slugs = families.flatMap((family) => family.slugs);
  expect([...slugs].sort()).toEqual([...pages].sort());
  expect(new Set(slugs).size).toBe(slugs.length);
});

test("grouping keeps family order and skips slugs it wasn't given", () => {
  const groups = groupEntries([
    { title: "Tabs", description: "", url: "/docs/components/tabs" },
    { title: "Button", description: "", url: "/docs/components/button" },
  ]);
  expect(groups.map((group) => group.name)).toEqual(["Actions", "Navigation"]);
  expect(groups[0].entries.map((entry) => entry.title)).toEqual(["Button"]);
});
