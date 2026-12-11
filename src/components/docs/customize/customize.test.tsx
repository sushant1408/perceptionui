import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import DialogDemo from "@/registry/perception/examples/dialog-demo";
import { dialogControls } from "./dialog.controls";
import { defaults, snippet } from "./snippet";

const demoSource = readFileSync("src/registry/perception/examples/dialog-demo.tsx", "utf8");

test("at defaults, the snippet is the demo's own opening tags", () => {
  const code = snippet(dialogControls, defaults(dialogControls));
  expect(code).toBe("<Dialog>\n<DialogContent>");
  for (const line of code.split("\n")) expect(demoSource).toContain(line.slice(0, -1));
});

test("the snippet prints only the props that differ from their defaults", () => {
  expect(snippet(dialogControls, { size: "lg", showCloseButton: false, dismissible: false })).toBe(
    '<Dialog disablePointerDismissal>\n<DialogContent size="lg" showCloseButton={false}>',
  );
  expect(snippet(dialogControls, { size: "sm", showCloseButton: true, dismissible: true })).toBe(
    '<Dialog>\n<DialogContent size="sm">',
  );
});

test("at defaults, the Customize preview renders exactly the demo", () => {
  expect(renderToStaticMarkup(dialogControls.render(defaults(dialogControls)))).toBe(
    renderToStaticMarkup(<DialogDemo />),
  );
});
