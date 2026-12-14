import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { Checkbox, CheckboxGroup } from "./checkbox";

const classOf = (html: string, slot: string) =>
  (html.match(new RegExp(`<[^>]*data-slot="${slot}"[^>]*>`))?.[0].match(/class="([^"]*)"/)?.[1] ?? "").split(" ");

test("18px box with 4px corners and a hairline border", () => {
  const got = classOf(renderToStaticMarkup(<Checkbox />), "checkbox");
  expect(got).toEqual(expect.arrayContaining(["size-[18px]", "rounded-[4px]", "border", "border-input", "bg-transparent"]));
});

test("checked and indeterminate fill with primary", () => {
  const got = classOf(renderToStaticMarkup(<Checkbox />), "checkbox");
  expect(got).toEqual(
    expect.arrayContaining([
      "data-checked:bg-primary",
      "data-checked:border-primary",
      "data-indeterminate:bg-primary",
      "data-indeterminate:border-primary",
      "text-primary-foreground",
    ]),
  );
});

test("invalid border, focus ring, disabled dim", () => {
  const got = classOf(renderToStaticMarkup(<Checkbox />), "checkbox");
  expect(got).toEqual(
    expect.arrayContaining([
      "data-invalid:border-destructive",
      "aria-invalid:border-destructive",
      "focus-visible:outline-2",
      "focus-visible:outline-ring",
      "data-disabled:opacity-50",
    ]),
  );
});

test("a checked box shows its check from the first render", () => {
  const html = renderToStaticMarkup(<Checkbox defaultChecked />);
  expect(html).toContain('data-slot="checkbox-indicator"');
  expect(html).toContain("lucide-check");
});

test("a className size wins", () => {
  const got = classOf(renderToStaticMarkup(<Checkbox className="size-5" />), "checkbox");
  expect(got).toContain("size-5");
  expect(got).not.toContain("size-[18px]");
});

test("a group stacks its items", () => {
  const got = classOf(renderToStaticMarkup(<CheckboxGroup />), "checkbox-group");
  expect(got).toEqual(expect.arrayContaining(["flex", "flex-col", "gap-3"]));
});

test("no site-only tokens", () => {
  expect(readFileSync("src/registry/perception/ui/checkbox.tsx", "utf8")).not.toMatch(/primary-hover|\bbrand\b|\bsubtle\b/);
});
