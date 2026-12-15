// @vitest-environment happy-dom
import { act, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, expect, test } from "vitest";
import { floatingBackdropClasses, floatingPanelClasses, recedeBackdropClasses, recedePanelClasses } from "../../overlay-look";
import { focusOnOpen, Sheet, SheetContent, SheetTitle, SheetTrigger } from "./sheet";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const roots: Root[] = [];

async function reset() {
  await act(async () => roots.splice(0).forEach((root) => root.unmount()));
  document.body.innerHTML = "";
}

afterEach(reset);

async function render(node: ReactNode) {
  const host = document.body.appendChild(document.createElement("div"));
  const root = createRoot(host);
  roots.push(root);
  await act(async () => root.render(node));
  return host;
}

type Side = "top" | "right" | "bottom" | "left";
const classes = (selector: string) => (document.querySelector(selector)?.getAttribute("class") ?? "").split(/\s+/);

function Open({ side, variant, showCloseButton }: { side?: Side; variant?: "floating"; showCloseButton?: boolean }) {
  return (
    <Sheet defaultOpen>
      <SheetContent side={side} variant={variant} showCloseButton={showCloseButton}>
        <SheetTitle>Edit profile</SheetTitle>
        <input aria-label="Name" />
      </SheetContent>
    </Sheet>
  );
}

test("the panel shares the Drawer's Recede classes", async () => {
  await render(<Open />);
  const panel = classes('[data-slot="sheet-content"]');
  for (const name of recedePanelClasses) expect(panel, name).toContain(name);
  const backdrop = classes('[data-slot="sheet-overlay"]');
  for (const name of recedeBackdropClasses) expect(backdrop, name).toContain(name);
});

test("floating shares the Drawer's Floating classes", async () => {
  await render(<Open variant="floating" />);
  const panel = classes('[data-slot="sheet-content"]');
  for (const name of floatingPanelClasses) expect(panel, name).toContain(name);
  const backdrop = classes('[data-slot="sheet-overlay"]');
  for (const name of floatingBackdropClasses) expect(backdrop, name).toContain(name);
});

test("each side rounds only its inside corners", async () => {
  const corners: Record<Side, string> = {
    right: "rounded-l-2xl",
    left: "rounded-r-2xl",
    top: "rounded-b-2xl",
    bottom: "rounded-t-2xl",
  };
  for (const side of Object.keys(corners) as Side[]) {
    await render(<Open side={side} />);
    const panel = classes('[data-slot="sheet-content"]');
    expect(panel, side).toContain(corners[side]);
    expect(panel, side).not.toContain("rounded-2xl");
    await reset();
  }
});

test("a sheet swipes away toward its own side", async () => {
  const directions: Record<Side, string> = { right: "right", left: "left", top: "up", bottom: "down" };
  for (const side of Object.keys(directions) as Side[]) {
    await render(<Open side={side} />);
    expect(document.querySelector('[data-slot="sheet-content"]')?.getAttribute("data-swipe-direction"), side).toBe(
      directions[side],
    );
    await reset();
  }
});

test("touch opens focus the panel", () => {
  const panel = document.createElement("div");
  expect(focusOnOpen("touch", panel)).toBe(panel);
  expect(focusOnOpen("mouse", panel)).toBe(true);
});

test("the close button is labelled and can be hidden", async () => {
  await render(<Open />);
  const close = document.querySelector('[data-slot="sheet-close-button"]');
  expect(close?.getAttribute("aria-label")).toBe("Close");
  // 32px, with a 44px touch area on touch screens.
  expect(close?.getAttribute("class")).toContain("pointer-coarse:before:-inset-1.5");
  await reset();
  await render(<Open showCloseButton={false} />);
  expect(document.querySelector('[data-slot="sheet-close-button"]')).toBeNull();
});

test("Escape closes it and focus returns to the trigger", async () => {
  await render(
    <Sheet>
      <SheetTrigger>Edit profile</SheetTrigger>
      <SheetContent>
        <SheetTitle>Edit profile</SheetTitle>
        <input aria-label="Name" />
      </SheetContent>
    </Sheet>,
  );
  const trigger = document.querySelector('[data-slot="sheet-trigger"]') as HTMLElement;
  await act(async () => trigger.click());
  expect(document.querySelector('[data-slot="sheet-content"]')).not.toBeNull();
  await act(async () => {
    document.activeElement?.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
  });
  expect(document.querySelector('[data-slot="sheet-content"]')).toBeNull();
  expect(document.activeElement).toBe(trigger);
});
