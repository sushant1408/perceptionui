import { readdirSync, readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "./resizable";

/** The class list of the first element carrying this data-slot. */
function slot(html: string, name: string) {
  const tag = html.match(new RegExp(`<[^>]*data-slot="${name}"[^>]*>`))?.[0] ?? "";
  return (tag.match(/class="([^"]*)"/)?.[1] ?? "").split(" ");
}

const group = (withHandle?: boolean) =>
  renderToStaticMarkup(
    <ResizablePanelGroup orientation="horizontal">
      <ResizablePanel defaultSize="50%">One</ResizablePanel>
      <ResizableHandle withHandle={withHandle} />
      <ResizablePanel defaultSize="50%">Two</ResizablePanel>
    </ResizablePanelGroup>,
  );

test("the handle is a 1px line that lights on hover and drag", () => {
  expect(slot(group(), "resizable-handle")).toEqual(
    expect.arrayContaining([
      "bg-border",
      "aria-[orientation=vertical]:w-px",
      "aria-[orientation=horizontal]:h-px",
      "data-[separator=hover]:bg-ring/60",
      "data-[separator=active]:bg-ring",
    ]),
  );
});

test("touch gets a 44px hit area, the mouse 16px", () => {
  expect(readFileSync("src/registry/perception/ui/resizable.tsx", "utf8")).toMatch(
    /resizeTargetMinimumSize = \{ coarse: 44, fine: 16 \}/,
  );
});

test("with handle, a Lucide grip turns with the orientation", () => {
  expect(group()).not.toContain('data-slot="resizable-handle-grip"');
  const html = group(true);
  expect(html).toContain("lucide-grip-vertical");
  expect(slot(html, "resizable-handle-grip")).toEqual(
    expect.arrayContaining(["group-aria-[orientation=horizontal]/handle:rotate-90"]),
  );
});

test("parts carry their slots, and the server renders each panel at its size", () => {
  const html = group();
  expect(html.match(/flex-basis:50%/g)).toHaveLength(2);
  for (const name of ["resizable-panel-group", "resizable-panel", "resizable-handle"]) expect(html).toContain(`data-slot="${name}"`);
  expect(html).toContain('role="separator"');
});

// In react-resizable-panels 4 a number is pixels: defaultSize={50} would render a 50px sliver. A
// bare "50" is a percentage only after layout; the server writes flex-basis:50, which is invalid.
test("every example passes sizes with a unit", () => {
  const offenders = readdirSync("src/registry/perception/examples")
    .filter((file) => file.startsWith("resizable-"))
    .flatMap((file) => {
      const source = readFileSync(`src/registry/perception/examples/${file}`, "utf8");
      return /(?:default|min|max|collapsed)Size=(?:\{\s*\d|"\d+")/.test(source) ? [file] : [];
    });
  expect(offenders).toEqual([]);
});

test("no site-only tokens", () => {
  expect(readFileSync("src/registry/perception/ui/resizable.tsx", "utf8")).not.toMatch(/primary-hover|\bbrand\b|\bsubtle\b/);
});
