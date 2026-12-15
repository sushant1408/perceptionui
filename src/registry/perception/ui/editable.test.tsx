import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { Editable, EditableInput, EditablePreview } from "./editable";

const preview = (html: string) => html.match(/<(button|span)[^>]*data-slot="editable-preview"[^>]*>/)?.[0] ?? "";
const classes = (tag: string) => tag.match(/class="([^"]*)"/)?.[1].split(" ") ?? [];

const title = (props: Partial<React.ComponentProps<typeof Editable>> = {}) =>
  renderToStaticMarkup(
    <Editable defaultValue="Q3 launch plan" aria-label="Project name" {...props}>
      <EditablePreview />
      <EditableInput />
    </Editable>,
  );

test("the preview is a button named by its text, or a span when it can't be activated", () => {
  const html = title();
  expect(preview(html)).toMatch(/^<button/);
  expect(preview(html)).toContain('type="button"');
  expect(html).toContain(">Q3 launch plan</button>");
  for (const props of [{ activationMode: "none" as const }, { disabled: true }, { readOnly: true }]) {
    expect(preview(title(props)), JSON.stringify(props)).toMatch(/^<span/);
  }
});

test("the field is not in the page until editing starts", () => {
  expect(title()).not.toContain("<input");
});

test("an empty value shows the placeholder, muted", () => {
  const html = title({ defaultValue: "", placeholder: "Untitled project" });
  expect(html).toContain("Untitled project");
  expect(preview(html)).toContain("data-placeholder");
  expect(classes(preview(html))).toContain("data-placeholder:text-muted-foreground");
});

test("the root reports its state", () => {
  const html = title({ disabled: true });
  expect(html).toMatch(/<div[^>]*data-slot="editable"[^>]*data-disabled/);
});

test("focus blooms on the preview", () => {
  const list = classes(preview(title()));
  for (const name of ["outline-1", "-outline-offset-1", "outline-transparent", "focus-visible:outline-ring", "focus-visible:ring-2", "focus-visible:ring-ring/20"]) {
    expect(list).toContain(name);
  }
});

test("the preview takes the text's font and adds no height, so starting to edit moves nothing", () => {
  const list = classes(preview(title()));
  for (const name of ["rounded-md", "px-1.5", "-ms-1.5", "-me-1.5", "text-left"]) expect(list).toContain(name);
  expect(list.some((name) => /^(py|my|h)-/.test(name))).toBe(false);
});

test("on touch, the preview's text is at least 16px, as the field's is", () => {
  const unescape = (text: string) => text.replaceAll("&amp;", "&").replaceAll("&gt;", ">");
  expect(classes(unescape(preview(title())))).toContain("pointer-coarse:text-[max(1em,1rem)]");
});

test("no site-only tokens", () => {
  expect(readFileSync("src/registry/perception/ui/editable.tsx", "utf8")).not.toMatch(/primary-hover|\bbrand\b|\bsubtle\b/);
});
