import { readFileSync } from "node:fs";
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

test("morphOrigin measures the trigger's offset from the viewport centre and its size", () => {
  expect(morphOrigin(trigger(), viewport)).toMatchObject({
    "--dialog-dx": "401px",
    "--dialog-dy": "-300.5px",
    "--dialog-tw": "110px",
    "--dialog-th": "40px",
    "--dialog-tr": "10px",
    "--dialog-from": "rgb(188, 246, 16)",
  });
});

test("morphOrigin starts a transparent trigger in the accent color", () => {
  expect(morphOrigin(trigger({ background: "rgba(0, 0, 0, 0)" }), viewport)?.["--dialog-from"]).toBe(
    "var(--accent)",
  );
  expect(morphOrigin(trigger({ background: "transparent" }), viewport)?.["--dialog-from"]).toBe(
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

const css = readFileSync("src/registry/perception/ui/dialog.css", "utf8");

test("dialog.css uses the decided motion values", () => {
  expect(css).toContain("--dialog-enter: 380ms");
  expect(css).toContain("--dialog-exit: 380ms");
  expect(css).toContain("cubic-bezier(0.32, 0.72, 0, 1)");
  expect(css).toContain("oklch(0 0 0 / 0.6)");
  expect(css).toContain("blur(4px)");
  expect(css).toMatch(/@media \(prefers-reduced-motion: reduce\)/);
});

test("dialog.css animates only clip-path, translate, scale and opacity", () => {
  const allowed = new Set(["clip-path", "translate", "scale", "opacity", "none"]);
  const values = [...css.matchAll(/transition(?:-property)?\s*:\s*([^;]+);/g)].map((m) => m[1]);
  expect(values.length).toBeGreaterThan(0);
  for (const value of values)
    for (const part of value.split(","))
      expect(allowed, `${part.trim()} in: ${value}`).toContain(part.trim().split(/\s+/)[0]);
});

test("dialog.tsx imports its stylesheet", () => {
  expect(readFileSync("src/registry/perception/ui/dialog.tsx", "utf8")).toMatch(/import "\.\/dialog\.css";/);
});

test("reduced motion overrides the Morph's states at their own specificity", () => {
  // The Morph's rules carry [data-morph]; overrides without it lose and the dialog still moves.
  const reduced = css.slice(css.indexOf("@media (prefers-reduced-motion: reduce)"));
  for (const state of ["data-starting-style", "data-ending-style"]) {
    expect(reduced).toContain(`.pui-dialog-popup[data-morph][${state}],`);
    expect(reduced).toContain(`.pui-dialog-popup[data-morph][${state}] .pui-dialog-shell`);
    expect(reduced).toContain(`.pui-dialog-popup[data-morph][${state}] :is(.pui-dialog-content, .pui-dialog-shadow)`);
  }
});
