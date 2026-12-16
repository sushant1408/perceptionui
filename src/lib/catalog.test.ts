import { expect, test } from "vitest";
import { catalogEntries } from "./catalog";

const page = (url: string, title: string, description?: string) => ({ url, data: { title, description } });

test("a section lists its own pages, alphabetically, without the section's index", () => {
  const pages = [
    page("/docs/components/tabs", "Tabs", "Layered sections."),
    page("/docs/components", "Components"),
    page("/docs/utilities/morph", "Morph", "Grow out of the trigger."),
    page("/docs/components/accordion", "Accordion", "Stacked headings."),
    page("/docs/installation", "Installation"),
  ];
  expect(catalogEntries(pages, "components")).toEqual([
    { title: "Accordion", description: "Stacked headings.", url: "/docs/components/accordion" },
    { title: "Tabs", description: "Layered sections.", url: "/docs/components/tabs" },
  ]);
  expect(catalogEntries(pages, "utilities").map((entry) => entry.title)).toEqual(["Morph"]);
});

test("a page without a description still gets an entry", () => {
  expect(catalogEntries([page("/docs/components/kbd", "Kbd")], "components")).toEqual([{ title: "Kbd", description: "", url: "/docs/components/kbd" }]);
});
