import { existsSync, readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { DialogFooter, DialogHeader, morphOrigin, type MorphTrigger } from "./dialog";

const viewport = { width: 962, height: 817 };
const trigger = (over: Partial<MorphTrigger> = {}): MorphTrigger => ({
  // A 110×40 button centred at (882, 108).
  rect: { left: 827, top: 88, width: 110, height: 40 },
  radius: "10px",
  background: "rgb(188, 246, 16)",
  connected: true,
  ...over,
});

test("morphOrigin speaks the morph variables", () => {
  const origin = morphOrigin(
    trigger({ rect: { left: 10, top: 20, width: 100, height: 40 } }),
    { width: 1000, height: 800 },
  );
  expect(origin).toEqual({
    "--morph-x": "-440px",
    "--morph-y": "-360px",
    "--morph-w": "100px",
    "--morph-h": "40px",
    "--morph-radius": "10px",
    "--morph-from": "rgb(188, 246, 16)",
  });
});

test("a zero-size trigger has nothing to grow from", () => {
  expect(morphOrigin(trigger({ rect: { left: 40, top: 40, width: 0, height: 0 } }), viewport)).toBeNull();
});

test("morphOrigin starts a transparent trigger in the accent color", () => {
  expect(morphOrigin(trigger({ background: "rgba(0, 0, 0, 0)" }), viewport)?.["--morph-from"]).toBe(
    "var(--accent)",
  );
  expect(morphOrigin(trigger({ background: "transparent" }), viewport)?.["--morph-from"]).toBe(
    "var(--accent)",
  );
});

test("morphOrigin falls back when there is no trigger or it has left the page", () => {
  expect(morphOrigin(null, viewport)).toBeNull();
  expect(morphOrigin(trigger({ connected: false }), viewport)).toBeNull();
});

test("header and footer carry their slots and merge classes", () => {
  const header = renderToStaticMarkup(<DialogHeader className="gap-4" />);
  expect(header).toContain('data-slot="dialog-header"');
  expect(header).toContain("gap-4");
  expect(header).not.toContain("gap-1.5");
  expect(renderToStaticMarkup(<DialogFooter />)).toContain('data-slot="dialog-footer"');
});

const source = readFileSync("src/registry/perception/ui/dialog.tsx", "utf8");
/** The JSX from an opening tag up to the next element, where its props and classes live. */
const element = (start: string, end: string) => source.slice(source.indexOf(start), source.indexOf(end, source.indexOf(start)));
const word = (name: string) => new RegExp(`["\\s]${name}["\\s]`);

test("the dialog ships no stylesheet", () => {
  expect(existsSync("src/registry/perception/ui/dialog.css")).toBe(false);
  expect(source).not.toMatch(/import\s+["'][^"']+\.css["']/);
  expect(source).not.toContain("pui-");
});

test("the popup, surface and content carry the Morph", () => {
  expect(element("<BaseDialog.Popup", "{/* Depth")).toMatch(word("morph"));
  expect(element("aria-hidden", "/>")).toMatch(word("morph-content"));
  expect(element("{/* A dialog with another", "{children}")).toMatch(word("morph-surface"));
  expect(source).toMatch(/className="[^"]*\bmorph-content\b[^"]*">\{children\}/);
  expect(source).toMatch(/<div className="morph-content[^"]*">\s*<BaseDialog\.Close/);
});

test("reduced motion keeps a nested parent still", () => {
  const popup = element("<BaseDialog.Popup", "{/* Depth");
  expect(popup).toMatch(/motion-reduce:[\w:-]*nested-dialog-open[\w:-]*:scale-100/);
  expect(popup).toMatch(/motion-reduce:[\w:-]*nested-dialog-open[\w:-]*:-translate-y-1\/2/);
});

test("reduced motion shortens the backdrop too", () => {
  const backdrop = element("<BaseDialog.Backdrop", "/>");
  expect(backdrop).toMatch(word("duration-380"));
  expect(backdrop).toMatch(word("motion-reduce:duration-150"));
});

test("the close button fades with the content but keeps its own hover transition", () => {
  const close = source.match(/data-slot="dialog-close-button"[\s\S]*?className="([^"]+)"/)?.[1] ?? "";
  // The fade lives on a wrapper; a fade rule on the button itself would replace its hover transition.
  expect(close).not.toContain("morph-content");
  expect(close).toContain("transition-[background-color,color,outline-color,box-shadow]");
});

test("the clip, the surface and its shadow share one corner radius", () => {
  const radius = "rounded-[var(--morph-surface-radius,16px)]";
  expect(element("aria-hidden", "/>")).toContain(radius);
  expect(element("{/* A dialog with another", "{children}")).toContain(radius);
  expect(source).not.toMatch(/rounded-2xl/);
});
