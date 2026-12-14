import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { Button, buttonVariants } from "./button";

const classes = (html: string) => (html.match(/class="([^"]*)"/)?.[1] ?? "").split(" ");

test("each variant carries its Hairline classes", () => {
  const expected: Record<string, string[]> = {
    default: ["bg-primary", "text-primary-foreground", "hover:bg-primary/90"],
    secondary: ["bg-secondary", "text-secondary-foreground", "hover:bg-secondary/80"],
    outline: ["border", "border-input", "hover:bg-accent", "hover:text-accent-foreground"],
    ghost: ["hover:bg-accent", "hover:text-accent-foreground"],
    destructive: ["bg-destructive/15", "text-destructive", "hover:bg-destructive/25"],
    link: ["text-foreground", "underline", "underline-offset-4", "decoration-foreground/30", "hover:decoration-foreground"],
  };
  for (const [variant, list] of Object.entries(expected)) {
    const got = buttonVariants({ variant: variant as never }).split(" ");
    for (const name of list) expect(got, `${variant}: ${name}`).toContain(name);
  }
});

test("each size has its height and the coarse-pointer rule", () => {
  const size = (s: string) => buttonVariants({ size: s as never }).split(" ");
  expect(size("default")).toEqual(expect.arrayContaining(["h-8", "px-3", "pointer-coarse:h-11"]));
  expect(size("lg")).toEqual(expect.arrayContaining(["h-10", "px-4", "pointer-coarse:h-11"]));
  expect(size("icon-lg")).toEqual(expect.arrayContaining(["size-10", "pointer-coarse:size-11"]));
  for (const s of ["sm", "icon", "icon-sm"]) {
    expect(size(s), s).toEqual(expect.arrayContaining(["pointer-coarse:before:absolute", "pointer-coarse:before:h-11"]));
    expect(size(s), s).not.toContain("pointer-coarse:h-11");
  }
  expect(size("sm")).toEqual(expect.arrayContaining(["h-7", "px-2.5", "text-[13px]"]));
  expect(size("icon")).toContain("size-8");
  expect(size("icon-sm")).toContain("size-7");
});

test("a className height and padding replace the size's", () => {
  const got = buttonVariants({ size: "sm", className: "h-10 px-6" }).split(" ");
  expect(got).toEqual(expect.arrayContaining(["h-10", "px-6"]));
  expect(got).not.toContain("h-7");
  expect(got).not.toContain("px-2.5");
  expect(classes(renderToStaticMarkup(<Button className="h-12">Save</Button>))).not.toContain("h-8");
});

test("press, focus and disabled states", () => {
  const got = buttonVariants().split(" ");
  for (const name of [
    "active:scale-[0.97]",
    "duration-150",
    "ease-out",
    "focus-visible:outline-1",
    "focus-visible:-outline-offset-1",
    "focus-visible:outline-ring",
    "data-disabled:pointer-events-none",
    "data-disabled:opacity-50",
  ])
    expect(got, name).toContain(name);
});

test("svgs get a default size only when they have none", () => {
  expect(buttonVariants()).toContain("[&_svg:not([class*='size-'])]:size-4");
});

test("the button names its slot, variant and size", () => {
  const html = renderToStaticMarkup(
    <Button variant="outline" size="lg">
      Save
    </Button>,
  );
  expect(html).toContain('data-slot="button"');
  expect(html).toContain('data-variant="outline"');
  expect(html).toContain('data-size="lg"');
});

test("no site-only tokens", () => {
  const source = readFileSync("src/registry/perception/ui/button.tsx", "utf8");
  expect(source).not.toMatch(/primary-hover|\bbrand\b|\bsubtle\b|logo-/);
});

test("button.tsx isn't a client module, so server components can call buttonVariants()", () => {
  const source = readFileSync("src/registry/perception/ui/button.tsx", "utf8");
  expect(source).not.toMatch(/^\s*["']use client["']/);
  // A function prop can't cross from a server component to Base UI's client Button.
  expect(source).toContain('typeof className === "function"');
});

test("xs is 24px with a 44px touch hit area", () => {
  const got = buttonVariants({ size: "xs" }).split(" ");
  expect(got).toEqual(expect.arrayContaining(["h-6", "px-2", "text-xs", "rounded-md", "pointer-coarse:before:h-11"]));
  expect(got).not.toContain("pointer-coarse:h-11");
});

test("icon-xs is a 24px square", () => {
  const got = buttonVariants({ size: "icon-xs" }).split(" ");
  expect(got).toEqual(expect.arrayContaining(["size-6", "rounded-md", "pointer-coarse:before:h-11"]));
});

test("an icon marked inline-start or inline-end trims that side's padding", () => {
  const expected = {
    xs: ["has-data-[icon=inline-start]:pl-1.5", "has-data-[icon=inline-end]:pr-1.5"],
    sm: ["has-data-[icon=inline-start]:pl-2", "has-data-[icon=inline-end]:pr-2"],
    default: ["has-data-[icon=inline-start]:pl-2.5", "has-data-[icon=inline-end]:pr-2.5"],
    lg: ["has-data-[icon=inline-start]:pl-3.5", "has-data-[icon=inline-end]:pr-3.5"],
  } as const;
  for (const [size, list] of Object.entries(expected)) {
    expect(buttonVariants({ size: size as never }).split(" "), size).toEqual(expect.arrayContaining([...list]));
  }
});
