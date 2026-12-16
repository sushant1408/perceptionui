import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import * as marquee from "./marquee";
import { Marquee, MarqueeContent, MarqueeFade, MarqueeItem, type MarqueeOwnProps } from "./marquee";

/** Every opening tag carrying this data-slot, in order. */
const tags = (html: string, name: string) => html.match(new RegExp(`<[^>]*data-slot="${name}"[^>]*>`, "g")) ?? [];
const classes = (tag: string | undefined) => (tag?.match(/class="([^"]*)"/)?.[1] ?? "").split(" ");

const render = (props: MarqueeOwnProps = {}, fade = false) =>
  renderToStaticMarkup(
    <Marquee aria-label="Customer logos" {...props}>
      {fade && <MarqueeFade />}
      <MarqueeContent>
        <MarqueeItem>Northwind</MarqueeItem>
        <MarqueeItem>Lumen</MarqueeItem>
      </MarqueeContent>
    </Marquee>,
  );

test("the marquee is a labelled region", () => {
  const [root] = tags(render(), "marquee");
  expect(root).toContain('role="region"');
  expect(root).toContain('aria-label="Customer logos"');
});

test("copies after the first are hidden from screen readers and Tab", () => {
  const copies = tags(render(), "marquee-copy");
  expect(copies.length).toBeGreaterThanOrEqual(2);
  expect(copies[0]).not.toContain("aria-hidden");
  expect(copies[0]).not.toContain("inert");
  for (const copy of copies.slice(1)) {
    expect(copy).toContain('aria-hidden="true"');
    expect(copy).toContain('inert=""');
  }
});

test("left and right run across, up and down run down the page", () => {
  const copy = (direction: MarqueeOwnProps["direction"]) => classes(tags(render({ direction }), "marquee-copy")[0]);
  expect(copy("left")).toContain("animate-marquee-x");
  expect(copy("left")).not.toContain("[animation-direction:reverse]");
  expect(copy("right")).toEqual(expect.arrayContaining(["animate-marquee-x", "[animation-direction:reverse]"]));
  expect(copy("up")).toContain("animate-marquee-y");
  expect(copy("up")).not.toContain("[animation-direction:reverse]");
  expect(copy("down")).toEqual(expect.arrayContaining(["animate-marquee-y", "[animation-direction:reverse]"]));
});

test("with reduced motion nothing moves and the row scrolls by hand", () => {
  const html = render();
  const copies = tags(html, "marquee-copy");
  for (const copy of copies) expect(classes(copy)).toContain("motion-reduce:animate-none");
  for (const copy of copies.slice(1)) expect(classes(copy)).toContain("motion-reduce:hidden");
  expect(classes(tags(html, "marquee-content")[0])).toContain("motion-reduce:overflow-auto");
});

// Removed at the user's request: hover and keyboard focus stop it, and reduced motion holds it still.
test("there is no pause button", () => {
  expect(Object.keys(marquee)).not.toContain("MarqueePause");
  expect(render()).not.toContain("marquee-pause");
  expect(readFileSync("src/registry/perception/ui/marquee.tsx", "utf8")).not.toMatch(/lucide-react|\/ui\/button/);
});

test("a fade masks the edges at its size", () => {
  const html = render({}, true);
  expect(tags(html, "marquee")[0]).toContain("--marquee-fade:48px");
  expect(html).toContain('data-slot="marquee-fade"');
  expect(classes(tags(html, "marquee-content")[0]).join(" ")).toContain(
    "group-has-[[data-slot=marquee-fade]]/marquee:[mask-image:linear-gradient(to_right,transparent,black_var(--marquee-fade),black_calc(100%-var(--marquee-fade)),transparent)]",
  );
  expect(classes(tags(render({ direction: "up" }, true), "marquee-content")[0]).join(" ")).toContain("linear-gradient(to_bottom,");
});

test("the clip leaves 4px for rings", () => {
  expect(classes(tags(render(), "marquee-content")[0])).toEqual(expect.arrayContaining(["overflow-hidden", "py-1", "-my-1"]));
  expect(classes(tags(render({ direction: "up" }), "marquee-content")[0])).toEqual(expect.arrayContaining(["overflow-hidden", "px-1", "-mx-1"]));
});

test("the gap sits between items and between copies", () => {
  const html = render({ gap: 24 });
  expect(tags(html, "marquee-content")[0]).toContain("--marquee-gap:24px");
  expect(classes(tags(html, "marquee-copy")[0])).toContain("gap-(--marquee-gap)");
  expect(classes(tags(html, "marquee-content")[0])).toContain("gap-(--marquee-gap)");
});

test("no site-only tokens", () => {
  expect(readFileSync("src/registry/perception/ui/marquee.tsx", "utf8")).not.toMatch(/primary-hover|\bbrand\b|\bsubtle\b/);
});
