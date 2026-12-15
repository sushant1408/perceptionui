import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { AspectRatio } from "./aspect-ratio";

const classes = (html: string) => (html.match(/class="([^"]*)"/)?.[1] ?? "").split(" ");

test("the ratio becomes CSS aspect-ratio", () => {
  const html = renderToStaticMarkup(<AspectRatio ratio={4 / 3} />);
  expect(html).toContain('data-slot="aspect-ratio"');
  expect(html).toMatch(/style="aspect-ratio:1\.333/);
});

test("a caller's style is kept beside the ratio", () => {
  const html = renderToStaticMarkup(<AspectRatio ratio={1} style={{ maxWidth: 200 }} />);
  expect(html).toContain("aspect-ratio:1");
  expect(html).toContain("max-width:200px");
});

test("it fills its width and clips its child", () => {
  expect(classes(renderToStaticMarkup(<AspectRatio ratio={1} className="rounded-lg" />))).toEqual(
    expect.arrayContaining(["relative", "w-full", "overflow-hidden", "rounded-lg"]),
  );
});

test("no site-only tokens", () => {
  expect(readFileSync("src/registry/perception/ui/aspect-ratio.tsx", "utf8")).not.toMatch(/primary-hover|\bbrand\b|\bsubtle\b/);
});
