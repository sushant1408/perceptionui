import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { glideChevronClasses, glideContentClasses, glidePanelClasses } from "../../glide-look";
import { Minus, Plus, Truck } from "lucide-react";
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

const one = (trigger: React.ReactNode) =>
  renderToStaticMarkup(
    <Accordion>
      <AccordionItem value="a">
        {trigger}
        <AccordionContent>Body</AccordionContent>
      </AccordionItem>
    </Accordion>,
  );

test("icon replaces the chevron and doesn't turn; null hides it", () => {
  const custom = one(<AccordionTrigger icon={<Plus />}>Shipping</AccordionTrigger>);
  expect(custom).toContain("lucide-plus");
  expect(custom).not.toContain("lucide-chevron-down");
  const box = slot(custom, "accordion-icon");
  expect(box).toEqual(expect.arrayContaining(["size-4", "shrink-0", "text-muted-foreground"]));
  expect(box.join(" ")).not.toContain("rotate-180");
  expect(custom.match(/<span[^>]*data-slot="accordion-icon"[^>]*>/)?.[0]).toContain('aria-hidden="true"');

  const none = one(<AccordionTrigger icon={null}>Shipping</AccordionTrigger>);
  expect(none).not.toContain("<svg");
  expect(none).not.toContain('data-slot="accordion-icon"');
});

test("openIcon swaps in as the panel opens: a quarter turn and a fade, still with reduced motion", () => {
  const html = one(
    <AccordionTrigger icon={<Plus />} openIcon={<Minus />}>
      Shipping
    </AccordionTrigger>,
  );
  const closed = slot(html, "accordion-icon-closed");
  const open = slot(html, "accordion-icon-open");
  expect(html.indexOf("lucide-plus")).toBeGreaterThan(html.indexOf('data-slot="accordion-icon-closed"'));
  expect(html.indexOf("lucide-minus")).toBeGreaterThan(html.indexOf('data-slot="accordion-icon-open"'));
  for (const name of ["group-data-panel-open/accordion-trigger:opacity-0", "group-data-panel-open/accordion-trigger:rotate-90", "motion-reduce:transition-none"]) {
    expect(closed, name).toContain(name);
  }
  for (const name of ["opacity-0", "-rotate-90", "group-data-panel-open/accordion-trigger:opacity-100", "group-data-panel-open/accordion-trigger:rotate-0", "motion-reduce:transition-none"]) {
    expect(open, name).toContain(name);
  }
});

test("the heading's own content sits in one row, so an icon before the text stays on the left", () => {
  const html = one(
    <AccordionTrigger>
      <Truck />
      Shipping
    </AccordionTrigger>,
  );
  const label = slot(html, "accordion-trigger-label");
  expect(label).toEqual(expect.arrayContaining(["flex", "flex-1", "gap-2.5", "[&>svg]:size-4", "[&>svg]:text-muted-foreground"]));
  expect(html.indexOf("lucide-truck")).toBeGreaterThan(html.indexOf('data-slot="accordion-trigger-label"'));
  expect(html.indexOf("lucide-chevron-down")).toBeGreaterThan(html.indexOf("Shipping"));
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
