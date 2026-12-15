import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { glideContentClasses, glidePanelClasses } from "../../glide-look";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "./collapsible";

const decode = (s: string) => s.replace(/&amp;/g, "&").replace(/&gt;/g, ">").replace(/&lt;/g, "<");
const slot = (html: string, name: string) => {
  const tag = html.match(new RegExp(`<[^>]*data-slot="${name}"[^>]*>`))?.[0] ?? "";
  return decode(tag.match(/class="([^"]*)"/)?.[1] ?? "").split(" ");
};

const html = renderToStaticMarkup(
  <Collapsible defaultOpen>
    <CollapsibleTrigger>Show details</CollapsibleTrigger>
    <CollapsibleContent>Shipping address</CollapsibleContent>
  </Collapsible>,
);

test("content opens and closes with Glide", () => {
  const panel = slot(html, "collapsible-content");
  for (const name of [...glidePanelClasses, "h-(--collapsible-panel-height)"]) expect(panel, name).toContain(name);
  const inner = slot(html, "collapsible-content-inner");
  for (const name of glideContentClasses) expect(inner, name).toContain(name);
  expect(html).toContain("Shipping address");
});

test("with reduced motion nothing moves and the content only fades", () => {
  const panel = slot(html, "collapsible-content");
  expect(panel).toContain("motion-reduce:transition-none");
  const inner = slot(html, "collapsible-content-inner");
  // The rise is motion-safe only; the fade has a reduced-motion timing of its own.
  expect(inner.filter((c) => c.includes("translate-y"))).toEqual(
    inner.filter((c) => c.startsWith("motion-safe:") && c.includes("translate-y")),
  );
  expect(inner).toContain("motion-reduce:[transition-duration:150ms]");
});

test("a className lands on the panel, after ours", () => {
  const custom = renderToStaticMarkup(
    <Collapsible defaultOpen>
      <CollapsibleContent className="overflow-visible">x</CollapsibleContent>
    </Collapsible>,
  );
  const panel = slot(custom, "collapsible-content");
  expect(panel).toContain("overflow-visible");
  expect(panel).not.toContain("overflow-hidden");
});

test("no site-only tokens", () => {
  expect(readFileSync("src/registry/perception/ui/collapsible.tsx", "utf8")).not.toMatch(/primary-hover|\bbrand\b|\bsubtle\b/);
});
