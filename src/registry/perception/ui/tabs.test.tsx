import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { Tabs, TabsContent, TabsLabel, TabsList, TabsTrigger } from "./tabs";

const decode = (s: string) => s.replace(/&amp;/g, "&").replace(/&gt;/g, ">").replace(/&lt;/g, "<");
const slot = (html: string, name: string) => {
  const tag = html.match(new RegExp(`<[^>]*data-slot="${name}"[^>]*>`))?.[0] ?? "";
  return decode(tag.match(/class="([^"]*)"/)?.[1] ?? "").split(" ");
};

const render = (variant?: "default" | "line", orientation?: "horizontal" | "vertical") =>
  renderToStaticMarkup(
    <Tabs defaultValue="overview" orientation={orientation}>
      <TabsList variant={variant}>
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="usage">Usage</TabsTrigger>
      </TabsList>
      <TabsContent value="overview">Overview panel</TabsContent>
      <TabsContent value="usage">Usage panel</TabsContent>
    </Tabs>,
  );

test("the list is a muted 32px track, or a bare line", () => {
  const track = slot(render(), "tabs-list");
  expect(track).toEqual(expect.arrayContaining(["relative", "h-8", "rounded-lg", "bg-muted", "p-[3px]", "text-muted-foreground"]));
  const line = slot(render("line"), "tabs-list");
  expect(line).toEqual(expect.arrayContaining(["relative", "h-8", "rounded-none", "bg-transparent", "p-0"]));
  expect(line).not.toContain("bg-muted");
  expect(render("line")).toContain('data-variant="line"');
});

test("one indicator slides under the active tab and stands still with reduced motion", () => {
  for (const html of [render(), render("line"), render("default", "vertical"), render("line", "vertical")]) {
    const indicator = slot(html, "tabs-indicator");
    expect(indicator).toEqual(
      expect.arrayContaining([
        "absolute",
        "translate-x-(--active-tab-left)",
        "translate-y-(--active-tab-top)",
        "transition-[translate,width,height]",
        "duration-200",
        "ease-[cubic-bezier(0.23,1,0.32,1)]",
        "motion-reduce:transition-none",
      ]),
    );
  }
  expect(slot(render(), "tabs-indicator")).toEqual(
    expect.arrayContaining(["rounded-md", "bg-background", "w-(--active-tab-width)", "h-(--active-tab-height)"]),
  );
  expect(slot(render("line"), "tabs-indicator")).toEqual(expect.arrayContaining(["bg-foreground"]));
  // In dark mode the pill must differ from the track in any host theme; stock shadcn makes accent equal muted.
  const pill = slot(render(), "tabs-indicator");
  expect(pill).toContain("dark:bg-foreground/10");
  expect(pill.some((c) => c === "dark:bg-accent" || c === "dark:bg-muted")).toBe(false);
});

test("triggers share the track, show the active one, and are 44px on touch", () => {
  const trigger = slot(render(), "tabs-trigger");
  // 6px sides: four labels like Overview, Analytics, Reports, Settings fit a 375px screen's track.
  expect(trigger).toContain("px-1.5");
  expect(trigger).not.toContain("px-2");
  expect(trigger).toEqual(
    expect.arrayContaining(["relative", "z-10", "flex-1", "text-sm", "font-medium", "data-active:text-foreground", "hover:text-foreground", "pointer-coarse:h-11", "data-disabled:opacity-50", "data-disabled:cursor-not-allowed"]),
  );
  expect(trigger).toEqual(expect.arrayContaining(["outline-1", "-outline-offset-1", "focus-visible:outline-ring", "focus-visible:ring-2"]));
});

test("panels switch without a fade; only the focus ring transitions", () => {
  const panel = slot(render(), "tabs-content");
  expect(panel).toContain("transition-[outline-color,box-shadow]");
  expect(panel.filter((c) => c.startsWith("transition"))).toEqual(["transition-[outline-color,box-shadow]"]);
  expect(panel.some((c) => c.includes("starting-style") || c.includes("opacity"))).toBe(false);
});

test("no site-only tokens", () => {
  expect(readFileSync("src/registry/perception/ui/tabs.tsx", "utf8")).not.toMatch(/primary-hover|\bbrand\b|\bsubtle\b/);
});

const renderLabels = (labels?: "always" | "active") =>
  renderToStaticMarkup(
    <Tabs defaultValue="preview">
      <TabsList labels={labels}>
        <TabsTrigger value="preview">
          <svg aria-hidden />
          <TabsLabel>Preview</TabsLabel>
        </TabsTrigger>
        <TabsTrigger value="code">
          <svg aria-hidden />
          <TabsLabel>Code</TabsLabel>
        </TabsTrigger>
      </TabsList>
    </Tabs>,
  );

test('labels="active" folds every label but the active tab\'s, in step with the indicator', () => {
  const html = renderLabels("active");
  expect(html).toContain('data-labels="active"');
  expect(slot(html, "tabs-list")).toContain("group/tabs-list");
  expect(slot(html, "tabs-trigger")).toContain("group/tabs-trigger");
  // Tabs size to their content, so the active one has room for its label instead of an equal share.
  expect(slot(html, "tabs-trigger")).toContain("group-data-[labels=active]/tabs-list:flex-none");
  const label = slot(html, "tabs-label");
  for (const name of [
    "grid",
    "grid-cols-[1fr]",
    "group-data-[labels=active]/tabs-list:group-not-data-active/tabs-trigger:grid-cols-[0fr]",
    "group-data-[labels=active]/tabs-list:group-not-data-active/tabs-trigger:opacity-0",
    // Cancels the trigger's 6px gap, so an icon-only tab is as wide as its icon and padding.
    "group-data-[labels=active]/tabs-list:group-not-data-active/tabs-trigger:-ms-1.5",
    "transition-[grid-template-columns,opacity,margin-inline-start]",
    "duration-200",
    "ease-[cubic-bezier(0.23,1,0.32,1)]",
    "motion-reduce:transition-none",
  ]) {
    expect(label, name).toContain(name);
  }
  // The text clips inside the folding column instead of wrapping.
  expect(html).toMatch(/data-slot="tabs-label"[^>]*><span class="min-w-0 overflow-hidden">Preview<\/span>/);
});

test("labels show on every tab by default", () => {
  expect(renderLabels()).not.toContain('data-labels="active"');
  expect(renderLabels()).toContain('data-labels="always"');
});
