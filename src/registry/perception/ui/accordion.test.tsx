import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { glideChevronClasses, glideContentClasses, glidePanelClasses } from "../../glide-look";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "./accordion";

const decode = (s: string) => s.replace(/&amp;/g, "&").replace(/&gt;/g, ">").replace(/&lt;/g, "<");
const classesOf = (tag: string) => decode(tag.match(/class="([^"]*)"/)?.[1] ?? "").split(" ");
const slot = (html: string, name: string) => classesOf(html.match(new RegExp(`<[^>]*data-slot="${name}"[^>]*>`))?.[0] ?? "");

const html = renderToStaticMarkup(
  <Accordion defaultValue={["shipping"]}>
    <AccordionItem value="shipping">
      <AccordionTrigger>How long does shipping take?</AccordionTrigger>
      <AccordionContent>Orders ship within 2 business days.</AccordionContent>
    </AccordionItem>
    <AccordionItem value="returns">
      <AccordionTrigger>Can I return an item?</AccordionTrigger>
      <AccordionContent>Yes, within 30 days.</AccordionContent>
    </AccordionItem>
  </Accordion>,
);

test("panels open and close with Glide, the same as Collapsible", () => {
  const panel = slot(html, "accordion-content");
  for (const name of [...glidePanelClasses, "h-(--accordion-panel-height)"]) expect(panel, name).toContain(name);
  const inner = slot(html, "accordion-content-inner");
  for (const name of [...glideContentClasses, "pb-4", "text-sm"]) expect(inner, name).toContain(name);
});

test("the chevron turns 180 degrees with the panel and stands still with reduced motion", () => {
  const chevron = classesOf(html.match(/<svg[^>]*>/)?.[0] ?? "");
  for (const name of [...glideChevronClasses, "group-data-panel-open/accordion-trigger:rotate-180", "size-4", "shrink-0", "text-muted-foreground"]) {
    expect(chevron, name).toContain(name);
  }
  expect(html.match(/<svg[^>]*>/)?.[0]).toContain('aria-hidden="true"');
});

test("items are divided by a hairline, the last without one", () => {
  expect(slot(html, "accordion-item")).toEqual(expect.arrayContaining(["border-b", "last:border-b-0"]));
});

test("the trigger underlines on hover and has the Bloom ring", () => {
  const trigger = slot(html, "accordion-trigger");
  for (const name of ["group/accordion-trigger", "flex-1", "py-4", "text-start", "text-sm", "font-medium", "hover:underline", "outline-1", "-outline-offset-1", "outline-transparent", "focus-visible:outline-ring", "focus-visible:ring-2", "focus-visible:ring-ring/20"]) {
    expect(trigger, name).toContain(name);
  }
  expect(trigger).toContain("data-disabled:opacity-50");
  expect(trigger).toContain("data-disabled:no-underline");
});

test("no site-only tokens", () => {
  expect(readFileSync("src/registry/perception/ui/accordion.tsx", "utf8")).not.toMatch(/primary-hover|\bbrand\b|\bsubtle\b/);
});
