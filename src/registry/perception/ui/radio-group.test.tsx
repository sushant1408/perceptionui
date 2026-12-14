import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { RadioGroup, RadioGroupItem } from "./radio-group";

const classOf = (html: string, slot: string) =>
  (html.match(new RegExp(`<[^>]*data-slot="${slot}"[^>]*>`))?.[0].match(/class="([^"]*)"/)?.[1] ?? "").split(" ");

test("an 18px circle with a 6px dot", () => {
  const html = renderToStaticMarkup(
    <RadioGroup defaultValue="a">
      <RadioGroupItem value="a" />
    </RadioGroup>,
  );
  expect(classOf(html, "radio-group-item")).toEqual(
    expect.arrayContaining(["size-[18px]", "rounded-full", "border", "border-input"]),
  );
  expect(classOf(html, "radio-group-indicator")).toEqual(
    expect.arrayContaining(["size-1.5", "rounded-full", "bg-primary-foreground"]),
  );
});

test("checked fills with primary; invalid, focus and disabled match the checkbox", () => {
  const got = classOf(renderToStaticMarkup(<RadioGroupItem value="a" />), "radio-group-item");
  expect(got).toEqual(
    expect.arrayContaining([
      "data-checked:bg-primary",
      "data-checked:border-primary",
      "data-invalid:border-destructive",
      "focus-visible:outline-1",
      "data-disabled:opacity-50",
    ]),
  );
});

test("vertical by default, a row when horizontal", () => {
  const vertical = renderToStaticMarkup(<RadioGroup />);
  expect(classOf(vertical, "radio-group")).toEqual(expect.arrayContaining(["flex", "flex-col", "gap-3"]));
  expect(vertical).toContain('aria-orientation="vertical"');
  const horizontal = renderToStaticMarkup(<RadioGroup orientation="horizontal" />);
  expect(classOf(horizontal, "radio-group")).toEqual(expect.arrayContaining(["flex-row", "flex-wrap"]));
  expect(horizontal).toContain('aria-orientation="horizontal"');
});

test("a className size wins", () => {
  const got = classOf(renderToStaticMarkup(<RadioGroupItem value="a" className="size-5" />), "radio-group-item");
  expect(got).toContain("size-5");
  expect(got).not.toContain("size-[18px]");
});

test("no site-only tokens", () => {
  expect(readFileSync("src/registry/perception/ui/radio-group.tsx", "utf8")).not.toMatch(/primary-hover|\bbrand\b|\bsubtle\b/);
});

test("orientation wins over a FieldSet's own layout when the FieldSet renders as the group", async () => {
  const { FieldSet } = await import("./field");
  const html = renderToStaticMarkup(<FieldSet render={<RadioGroup orientation="horizontal" />} />);
  const group = (html.match(/<[^>]*role="radiogroup"[^>]*>/)?.[0].match(/class="([^"]*)"/)?.[1] ?? "").split(" ");
  expect(group).toEqual(expect.arrayContaining(["flex-row", "flex-wrap"]));
  expect(group).not.toContain("flex-col");
});

test("in a row, the legend and description each take a full line above the options", () => {
  const html = renderToStaticMarkup(<RadioGroup orientation="horizontal" />);
  const group = classOf(html, "radio-group").map((name) => name.replaceAll("&amp;", "&").replaceAll("&gt;", ">"));
  expect(group).toEqual(
    expect.arrayContaining(["[&>[data-slot=field-legend]]:w-full", "[&>[data-slot=field-description]]:w-full"]),
  );
});

test("a user's gap wins in a horizontal group; only the direction is forced", () => {
  const got = classOf(
    renderToStaticMarkup(<RadioGroup orientation="horizontal" className="gap-x-2" aria-label="x" />),
    "radio-group",
  );
  expect(got).toContain("gap-x-2");
  expect(got).not.toContain("gap-x-6");
  expect(got).toContain("flex-row");
});
