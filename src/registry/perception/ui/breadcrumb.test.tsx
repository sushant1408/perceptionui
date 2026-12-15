import { readFileSync } from "node:fs";
import type { ComponentProps } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "./breadcrumb";

const decode = (text: string) => text.replace(/&gt;/g, ">").replace(/&lt;/g, "<").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
const classesOf = (html: string, slot: string) =>
  decode(html.match(new RegExp(`<[^>]*data-slot="${slot}"[^>]*>`))?.[0].match(/class="([^"]*)"/)?.[1] ?? "").split(" ");
const tagOf = (html: string, slot: string) => html.match(new RegExp(`<([a-z]+)[^>]*data-slot="${slot}"`))?.[1];

function AppLink({ to, ...props }: { to?: string } & ComponentProps<"a">) {
  return <a data-app-link="" href={to} {...props} />;
}

const trail = renderToStaticMarkup(
  <Breadcrumb>
    <BreadcrumbList>
      <BreadcrumbItem>
        <BreadcrumbLink href="/">Home</BreadcrumbLink>
      </BreadcrumbItem>
      <BreadcrumbSeparator />
      <BreadcrumbItem>
        <BreadcrumbEllipsis />
      </BreadcrumbItem>
      <BreadcrumbSeparator />
      <BreadcrumbItem>
        <BreadcrumbPage>Breadcrumb</BreadcrumbPage>
      </BreadcrumbItem>
    </BreadcrumbList>
  </Breadcrumb>,
);

test("the trail is a labelled nav with an ordered list", () => {
  expect(trail).toMatch(/^<nav[^>]*aria-label="Breadcrumb"/);
  expect(tagOf(trail, "breadcrumb-list")).toBe("ol");
  expect(tagOf(trail, "breadcrumb-item")).toBe("li");
});

test("the current page is marked and not a link", () => {
  expect(tagOf(trail, "breadcrumb-page")).toBe("span");
  expect(trail).toMatch(/data-slot="breadcrumb-page"[^>]*aria-current="page"|aria-current="page"[^>]*data-slot="breadcrumb-page"/);
  expect(classesOf(trail, "breadcrumb-page")).toEqual(expect.arrayContaining(["font-normal", "text-foreground"]));
});

test("separators and the ellipsis are hidden from screen readers", () => {
  const separator = trail.match(/<li[^>]*data-slot="breadcrumb-separator"[^>]*>/)![0];
  expect(separator).toContain('role="presentation"');
  expect(separator).toContain('aria-hidden="true"');
  expect(trail).toMatch(/<span[^>]*data-slot="breadcrumb-ellipsis"[^>]*aria-hidden="true"|<span[^>]*aria-hidden="true"[^>]*data-slot="breadcrumb-ellipsis"/);
});

test("a custom separator replaces the chevron", () => {
  const html = renderToStaticMarkup(<BreadcrumbSeparator>/</BreadcrumbSeparator>);
  expect(html).not.toContain("<svg");
  expect(html).toContain(">/</li>");
});

test("a link renders through render", () => {
  const html = renderToStaticMarkup(<BreadcrumbLink render={<AppLink to="/docs" />}>Docs</BreadcrumbLink>);
  expect(html).toContain("data-app-link");
  expect(html).toContain('href="/docs"');
  expect(classesOf(html, "breadcrumb-link")).toContain("hover:text-foreground");
});

test("links get the Bloom ring and a 44px hit area", () => {
  expect(classesOf(trail, "breadcrumb-link")).toEqual(
    expect.arrayContaining([
      "relative",
      "outline-1",
      "-outline-offset-1",
      "outline-transparent",
      "focus-visible:outline-ring",
      "focus-visible:ring-2",
      "focus-visible:ring-ring/20",
      "pointer-coarse:before:absolute",
      "pointer-coarse:before:-inset-x-1",
      "pointer-coarse:before:-inset-y-3",
    ]),
  );
  // Only on touch: on a mouse the area would reach past the text and catch clicks meant for what's around it.
  expect(classesOf(trail, "breadcrumb-link")).not.toContain("before:-inset-y-3");
});

test("on touch, wrapped rows sit 44px apart so link tap areas never overlap", () => {
  expect(classesOf(trail, "breadcrumb-list")).toContain("pointer-coarse:gap-y-6");
});

test("the list wraps", () => {
  expect(classesOf(trail, "breadcrumb-list")).toEqual(expect.arrayContaining(["flex", "flex-wrap", "break-words"]));
});

test("no site-only tokens", () => {
  expect(readFileSync("src/registry/perception/ui/breadcrumb.tsx", "utf8")).not.toMatch(/primary-hover|\bbrand\b|\bsubtle\b/);
});
