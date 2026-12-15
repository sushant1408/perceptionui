import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "./card";

const classesOf = (html: string, slot: string) =>
  (html.match(new RegExp(`<[^>]*data-slot="${slot}"[^>]*>`))?.[0].match(/class="([^"]*)"/)?.[1] ?? "").split(" ");

const card = (props: { size?: "default" | "sm"; className?: string } = {}) =>
  renderToStaticMarkup(
    <Card {...props}>
      <CardHeader>
        <CardTitle>Log in to your account</CardTitle>
        <CardDescription>Enter your email below to log in.</CardDescription>
        <CardAction>Sign up</CardAction>
      </CardHeader>
      <CardContent>Fields</CardContent>
      <CardFooter>Buttons</CardFooter>
    </Card>,
  );

test("the card is a 12px container with a translucent ring", () => {
  const got = classesOf(card(), "card");
  expect(got).toEqual(
    expect.arrayContaining(["rounded-xl", "bg-card", "text-card-foreground", "ring-1", "ring-foreground/10", "overflow-hidden"]),
  );
  expect(card()).toContain('data-size="default"');
});

test("sm tightens the spacing variable", () => {
  const html = card({ size: "sm" });
  expect(html).toContain('data-size="sm"');
  const got = classesOf(html, "card");
  expect(got).toEqual(expect.arrayContaining(["[--card-spacing:--spacing(4)]", "data-[size=sm]:[--card-spacing:--spacing(3)]"]));
  expect(got).toEqual(expect.arrayContaining(["gap-(--card-spacing)", "py-(--card-spacing)"]));
});

test("the header makes room for an action", () => {
  const html = card();
  expect(classesOf(html, "card-header")).toEqual(
    expect.arrayContaining(["grid", "px-(--card-spacing)", "has-data-[slot=card-action]:grid-cols-[1fr_auto]"]),
  );
  expect(classesOf(html, "card-action")).toEqual(expect.arrayContaining(["col-start-2", "row-span-2", "row-start-1"]));
  expect(classesOf(html, "card-content")).toContain("px-(--card-spacing)");
});

test("a footer sits on a muted band with a top border", () => {
  const html = card();
  expect(classesOf(html, "card-footer")).toEqual(expect.arrayContaining(["border-t", "bg-muted/50", "p-(--card-spacing)"]));
  // The card drops its bottom padding so the band meets the edge.
  expect(classesOf(html, "card")).toContain("has-data-[slot=card-footer]:pb-0");
});

test("a className width and radius win", () => {
  const got = classesOf(card({ className: "w-full max-w-sm rounded-2xl" }), "card");
  expect(got).toEqual(expect.arrayContaining(["w-full", "max-w-sm", "rounded-2xl"]));
  expect(got).not.toContain("rounded-xl");
});

test("no site-only tokens", () => {
  expect(readFileSync("src/registry/perception/ui/card.tsx", "utf8")).not.toMatch(/primary-hover|\bbrand\b|\bsubtle\b/);
});
