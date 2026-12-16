import { renderToStaticMarkup } from "react-dom/server";
import { expect, test, vi } from "vitest";
import Home from "@/app/page";
import { REPOSITORY_URL } from "@/components/site/github-stars";

// The docs source needs Next's MDX bundling, which tests don't have; the page only reads titles and URLs.
vi.mock("@/lib/source", () => ({
  source: {
    getPages: () => [
      { url: "/docs/components/dialog", data: { title: "Dialog", description: "A window over the page." } },
      { url: "/docs/components/tabs", data: { title: "Tabs", description: "Layered sections." } },
      { url: "/docs/utilities/morph", data: { title: "Morph", description: "Grow out of the trigger." } },
    ],
  },
}));

const html = () => renderToStaticMarkup(<Home />);

test("home page has no placeholder links", () => {
  expect(html()).not.toContain('href="#"');
});

test("the header leads to the components, utilities, docs and GitHub", () => {
  for (const href of ["/components", "/utilities", "/docs", REPOSITORY_URL]) expect(html()).toContain(`href="${href}"`);
});

test("the library is no longer coming soon", () => {
  expect(html()).not.toContain("Coming soon");
});

test("the hero sends people to browse the components and to install", () => {
  expect(html()).toMatch(/<a[^>]*href="\/components"[^>]*>[\s\S]*?Browse components/);
  expect(html()).toMatch(/<a[^>]*href="\/docs\/installation"[^>]*>[\s\S]*?Get started/);
});

test("the hero counts the components, and the collection links each one", () => {
  expect(html()).toContain("2 components, ready to copy");
  expect(html()).toContain('href="/docs/components/dialog"');
  expect(html()).not.toContain('href="/docs/utilities/morph"');
});

test("the page tells its story in seven chapters, each linked from the hero", () => {
  for (const id of ["detail", "motion", "color", "access", "install", "showcase", "collection"]) {
    expect(html()).toContain(`href="#${id}"`);
    expect(html()).toMatch(new RegExp(`<section[^>]*id="${id}"`));
  }
});

test("the visitor can pick the page's color, starting in Acid", () => {
  expect(html()).toMatch(/role="radio" aria-checked="true" aria-label="Acid"/);
});

test("the hero's lines move apart only when motion is welcome", () => {
  expect(html()).toContain("motion-reduce:translate-x-0");
});

test("before the closing, the page answers what people ask before installing", () => {
  const page = html();
  expect(page).toMatch(/<section[^>]*id="faq"/);
  expect(page).toContain("Before you install.");
  for (const question of [
    "Is it free to use?",
    "What does my project need?",
    "What happens when I install a component?",
    "Can my AI agent install them?",
    "Is it accessible?",
    "How do I make it match my brand?",
  ]) {
    expect(page).toContain(question);
  }
  expect(page.indexOf('id="faq"')).toBeGreaterThan(page.indexOf('id="collection"'));
  expect(page.indexOf('id="faq"')).toBeLessThan(page.indexOf('id="closing-title"'));
  // The FAQ is not a chapter, so it isn't numbered in the hero's chapter nav.
  expect(page).not.toContain('href="#faq"');
});

test("a chapter of live components sits between Install and Collection, each linking to its docs", () => {
  const page = html();
  expect(page).toContain("See them move.");
  expect(page.indexOf('id="showcase"')).toBeGreaterThan(page.indexOf('id="install"'));
  expect(page.indexOf('id="showcase"')).toBeLessThan(page.indexOf('id="collection"'));
  const showcase = page.slice(page.indexOf('id="showcase"'), page.indexOf('id="collection"'));
  for (const slug of ["tabs", "carousel", "tree-view", "marquee", "spinner", "skeleton"]) {
    expect(showcase).toContain(`href="/docs/components/${slug}"`);
  }
  // Ambient tiles start paused, with a Play toggle for touch and keyboard.
  expect(showcase.match(/data-paused=""/g)).toHaveLength(3);
  expect(showcase.match(/aria-pressed="false"/g)).toHaveLength(3);
});

test("the footer leaves the page color to the hero", () => {
  expect(html()).not.toContain("This page, in your color");
  const footer = html().slice(html().lastIndexOf("<footer"));
  expect(footer).not.toContain('aria-label="Acid"');
});
