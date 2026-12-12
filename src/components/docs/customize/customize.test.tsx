import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import DialogDemo from "@/registry/perception/examples/dialog-demo";
import { registryIndex } from "../registry-index";
import { controlsIndex } from "./controls-index";
import { CustomizableStage } from "./customize-panel";
import { dialogControls } from "./dialog.controls";
import { defaults, snippet } from "./snippet";

const demoSource = readFileSync("src/registry/perception/examples/dialog-demo.tsx", "utf8");

test("at defaults, the snippet is the demo's own opening tags", () => {
  const code = snippet(dialogControls, defaults(dialogControls));
  expect(code).toBe("<Dialog>\n<DialogContent>");
  for (const line of code.split("\n")) expect(demoSource).toContain(line.slice(0, -1));
});

test("the snippet prints only the props that differ from their defaults", () => {
  // Each prop on its own line, as Prettier prints JSX, so the narrow panel never breaks a prop.
  expect(snippet(dialogControls, { size: "lg", showCloseButton: false, dismissible: false })).toBe(
    '<Dialog\n  disablePointerDismissal\n>\n<DialogContent\n  size="lg"\n  showCloseButton={false}\n>',
  );
  expect(snippet(dialogControls, { size: "sm", showCloseButton: true, dismissible: true })).toBe(
    '<Dialog>\n<DialogContent\n  size="sm"\n>',
  );
});

test("at defaults, the Customize preview renders exactly the demo", () => {
  expect(renderToStaticMarkup(dialogControls.render(defaults(dialogControls)))).toBe(
    renderToStaticMarkup(<DialogDemo />),
  );
});

test.each(Object.keys(controlsIndex))("at defaults, the %s playground renders exactly its demo", (name) => {
  const def = controlsIndex[name];
  const Demo = registryIndex[`${name}-demo`];
  expect(Demo, `${name}-demo`).toBeDefined();
  expect(renderToStaticMarkup(def.render(defaults(def)))).toBe(renderToStaticMarkup(<Demo />));
});

test("a control with more than three options wraps into two columns", () => {
  const html = renderToStaticMarkup(<CustomizableStage controls="button" />);
  const groups = [...html.matchAll(/role="radiogroup"[^>]*class="([^"]*)"|class="([^"]*)"[^>]*role="radiogroup"/g)].map(
    (m) => m[1] ?? m[2],
  );
  expect(groups).toHaveLength(2);
  expect(groups[0]).toContain("grid-cols-2");
  expect(groups[1]).toContain("grid-flow-col");
});
