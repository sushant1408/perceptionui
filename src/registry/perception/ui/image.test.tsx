import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { Image } from "./image";

const unescape = (text: string) => text.replace(/&amp;/g, "&").replace(/&gt;/g, ">").replace(/&lt;/g, "<");
const slot = (html: string, name: string) => {
  const tag = html.match(new RegExp(`<[^>]*data-slot="${name}"[^>]*>`))?.[0] ?? "";
  return { tag, classes: unescape(tag.match(/class="([^"]*)"/)?.[1] ?? "").split(" ") };
};
const img = (html: string) => {
  const tag = html.match(/<img[^>]*>/)?.[0] ?? "";
  return { tag, classes: unescape(tag.match(/class="([^"]*)"/)?.[1] ?? "").split(" ") };
};

test("it reserves its box from the ratio, or from width and height", () => {
  expect(slot(renderToStaticMarkup(<Image src="/a.jpg" alt="A" ratio={3 / 2} />), "image").tag).toMatch(/aspect-ratio:1\.5/);
  const sized = slot(renderToStaticMarkup(<Image src="/a.jpg" alt="A" width={800} height={400} />), "image").tag;
  expect(sized).toMatch(/aspect-ratio:2/);
  expect(sized).toMatch(/--image-width:800px/);
  expect(slot(renderToStaticMarkup(<Image src="/a.jpg" alt="A" width={800} height={400} />), "image").classes).toContain("max-w-(--image-width)");
});

test("the image starts transparent and the wrapper pulses", () => {
  const html = renderToStaticMarkup(<Image src="/a.jpg" alt="A" ratio={1} />);
  expect(slot(html, "image").tag).toContain('data-status="loading"');
  expect(slot(html, "image").classes).toEqual(expect.arrayContaining(["bg-muted", "data-[status=loading]:motion-safe:animate-pulse"]));
  expect(img(html).classes).toEqual(
    expect.arrayContaining(["opacity-0", "transition-opacity", "duration-150", "ease-out", "motion-reduce:transition-none"]),
  );
});

test("the outline is pure black or white at 10%", () => {
  const { classes } = slot(renderToStaticMarkup(<Image src="/a.jpg" alt="A" ratio={1} />), "image");
  expect(classes).toEqual(expect.arrayContaining(["outline-1", "-outline-offset-1", "outline-black/10", "dark:outline-white/10"]));
});

test("fit and rounded set the crop and the corners", () => {
  const html = renderToStaticMarkup(<Image src="/a.jpg" alt="A" ratio={1} fit="contain" rounded="full" />);
  expect(img(html).classes).toContain("object-contain");
  expect(slot(html, "image").classes).toContain("rounded-full");
  const plain = renderToStaticMarkup(<Image src="/a.jpg" alt="A" ratio={1} />);
  expect(img(plain).classes).toContain("object-cover");
  expect(slot(plain, "image").classes).toContain("rounded-lg");
});

test("no site-only tokens", () => {
  expect(readFileSync("src/registry/perception/ui/image.tsx", "utf8")).not.toMatch(/primary-hover|\bbrand\b|\bsubtle\b/);
});

test("a className max-width wins over the width cap", () => {
  const { tag, classes } = slot(renderToStaticMarkup(<Image src="/a.jpg" alt="A" width={1200} height={800} className="max-w-md" />), "image");
  expect(tag).not.toMatch(/max-width:/);
  expect(classes).toContain("max-w-md");
  expect(classes).not.toContain("max-w-(--image-width)");
});
