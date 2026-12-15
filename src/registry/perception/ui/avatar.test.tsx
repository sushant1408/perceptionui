import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { Avatar, AvatarBadge, AvatarFallback, AvatarGroup, AvatarGroupCount, AvatarImage } from "./avatar";

const classesOf = (html: string, slot: string) =>
  (html.match(new RegExp(`<[^>]*data-slot="${slot}"[^>]*>`))?.[0].match(/class="([^"]*)"/)?.[1] ?? "").split(" ");

test("sizes are 24, 32 and 40px", () => {
  const sizes = { sm: "size-6", default: "size-8", lg: "size-10" } as const;
  for (const [size, cls] of Object.entries(sizes)) {
    const html = renderToStaticMarkup(
      <Avatar size={size as keyof typeof sizes}>
        <AvatarFallback>AL</AvatarFallback>
      </Avatar>,
    );
    expect(html, size).toContain(`data-size="${size}"`);
    expect(classesOf(html, "avatar"), size).toContain(size === "default" ? "size-8" : `data-[size=${size}]:${cls}`);
  }
});

test("the image has a neutral 10% outline and hides while loading or failed", () => {
  const html = renderToStaticMarkup(
    <Avatar>
      <AvatarImage keepMounted src="https://example.com/ana.jpg" alt="Ana Lima" />
      <AvatarFallback>AL</AvatarFallback>
    </Avatar>,
  );
  const got = classesOf(html, "avatar-image");
  expect(got).toEqual(
    expect.arrayContaining(["outline-1", "-outline-offset-1", "outline-black/10", "dark:outline-white/10"]),
  );
  // Hidden, not removed: a removed image would never load lazily, and a failed one would paint a broken icon.
  expect(got).toEqual(expect.arrayContaining(["data-loading:invisible", "data-error:invisible"]));
  expect(got).not.toContain("data-error:hidden");
  // Image and fallback share one box, so whichever is showing fills the circle.
  expect(got).toEqual(expect.arrayContaining(["absolute", "inset-0"]));
  expect(classesOf(html, "avatar-fallback")).toEqual(expect.arrayContaining(["absolute", "inset-0", "bg-muted"]));
});

test("a group overlaps with a background ring", () => {
  const html = renderToStaticMarkup(
    <AvatarGroup>
      <Avatar>
        <AvatarFallback>AL</AvatarFallback>
      </Avatar>
      <AvatarGroupCount>+3</AvatarGroupCount>
    </AvatarGroup>,
  );
  expect(classesOf(html, "avatar-group")).toEqual(
    expect.arrayContaining(["-space-x-2", "*:data-[slot=avatar]:ring-2", "*:data-[slot=avatar]:ring-background"]),
  );
});

test("the count matches its siblings' size", () => {
  const html = renderToStaticMarkup(<AvatarGroupCount>+3</AvatarGroupCount>);
  expect(classesOf(html, "avatar-group-count")).toEqual(
    expect.arrayContaining([
      "size-8",
      "group-has-data-[size=sm]/avatar-group:size-6",
      "group-has-data-[size=lg]/avatar-group:size-10",
      "ring-2",
      "ring-background",
      "tabular-nums",
    ]),
  );
});

test("the badge sits bottom-end with a background ring", () => {
  const html = renderToStaticMarkup(
    <Avatar>
      <AvatarFallback>AL</AvatarFallback>
      <AvatarBadge />
    </Avatar>,
  );
  expect(classesOf(html, "avatar-badge")).toEqual(
    expect.arrayContaining(["absolute", "end-0", "bottom-0", "rounded-full", "ring-2", "ring-background"]),
  );
});

test("no site-only tokens", () => {
  expect(readFileSync("src/registry/perception/ui/avatar.tsx", "utf8")).not.toMatch(/primary-hover|\bbrand\b|\bsubtle\b/);
});
