import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "./empty";

const decode = (text: string) => text.replace(/&gt;/g, ">").replace(/&lt;/g, "<").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
const classesOf = (html: string, slot: string) =>
  decode(html.match(new RegExp(`<[^>]*data-slot="${slot}"[^>]*>`))?.[0].match(/class="([^"]*)"/)?.[1] ?? "").split(" ");

const empty = (media?: "default" | "icon") =>
  renderToStaticMarkup(
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant={media}>
          <svg />
        </EmptyMedia>
        <EmptyTitle>No projects yet</EmptyTitle>
        <EmptyDescription>
          Create one to get started, or <a href="#">read the guide</a>.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>Actions</EmptyContent>
    </Empty>,
  );

test("the container centers everything and leaves its border to you", () => {
  const got = classesOf(empty(), "empty");
  expect(got).toEqual(
    expect.arrayContaining(["flex", "flex-col", "items-center", "justify-center", "gap-6", "rounded-xl", "border-dashed", "text-center", "text-balance", "p-6", "md:p-12"]),
  );
  expect(got).not.toContain("border");
});

test("icon media is a 40px muted tile", () => {
  const html = empty("icon");
  expect(html).toContain('data-variant="icon"');
  expect(classesOf(html, "empty-media")).toEqual(
    expect.arrayContaining(["size-10", "rounded-lg", "bg-muted", "text-foreground", "[&_svg]:size-6"]),
  );
  expect(classesOf(empty(), "empty-media")).not.toContain("bg-muted");
});

test("the title is a heading-weight line, the description muted and pretty-wrapped", () => {
  const html = empty();
  expect(classesOf(html, "empty-title")).toEqual(expect.arrayContaining(["text-lg", "font-medium", "tracking-tight"]));
  expect(classesOf(html, "empty-description")).toEqual(
    expect.arrayContaining(["text-sm", "text-muted-foreground", "text-pretty", "[&>a]:underline", "[&>a:hover]:text-foreground"]),
  );
});

test("content is capped at max-w-sm", () => {
  expect(classesOf(empty(), "empty-content")).toEqual(expect.arrayContaining(["w-full", "max-w-sm", "min-w-0", "items-center", "gap-4"]));
  expect(classesOf(empty(), "empty-header")).toContain("max-w-sm");
});

test("no site-only tokens", () => {
  expect(readFileSync("src/registry/perception/ui/empty.tsx", "utf8")).not.toMatch(/primary-hover|\bbrand\b|\bsubtle\b/);
});
