// @vitest-environment happy-dom
import { act, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, expect, test } from "vitest";
import { floatingBackdropClasses, floatingPanelClasses, recedeBackdropClasses, recedePanelClasses } from "../../overlay-look";
import { DrawerIndent, DrawerProvider } from "./drawer";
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
  // An Apple Pencil on an iPad would bring up the keyboard just the same.
  expect(focusOnOpen("pen", panel)).toBe(panel);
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

function Tapped() {
  return (
    <Sheet>
      <SheetTrigger>Edit profile</SheetTrigger>
      <SheetContent>
        <SheetTitle>Edit profile</SheetTitle>
        <input aria-label="Name" />
      </SheetContent>
    </Sheet>
  );
}

test("opened by a tap, the panel takes focus, not the first field", async () => {
  await render(<Tapped />);
  const trigger = document.querySelector('[data-slot="sheet-trigger"]') as HTMLElement;
  await act(async () => {
    trigger.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, pointerType: "touch", isPrimary: true }));
    trigger.dispatchEvent(new PointerEvent("pointerup", { bubbles: true, pointerType: "touch", isPrimary: true }));
    // A real tap's click is a PointerEvent; a bare click() reads as a keyboard press (detail 0).
    trigger.dispatchEvent(new PointerEvent("click", { bubbles: true, cancelable: true, pointerType: "touch", detail: 1 }));
  });
  await act(async () => new Promise((resolve) => setTimeout(resolve, 50)));
  expect(document.activeElement).toBe(document.querySelector('[data-slot="sheet-content"]'));
  await reset();
});

test("opened with a mouse, the first field takes focus", async () => {
  await render(<Tapped />);
  const trigger = document.querySelector('[data-slot="sheet-trigger"]') as HTMLElement;
  await act(async () => {
    trigger.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, pointerType: "mouse", isPrimary: true }));
    trigger.dispatchEvent(new PointerEvent("click", { bubbles: true, cancelable: true, pointerType: "mouse", detail: 1 }));
  });
  await act(async () => new Promise((resolve) => setTimeout(resolve, 50)));
  expect(document.activeElement?.getAttribute("aria-label")).toBe("Name");
});

test("a non-modal sheet has no backdrop and leaves the page where it is", async () => {
  await render(
    <DrawerProvider>
      <DrawerIndent>
        <Sheet defaultOpen modal={false}>
          <SheetContent>
            <SheetTitle>Filters</SheetTitle>
          </SheetContent>
        </Sheet>
      </DrawerIndent>
    </DrawerProvider>,
  );
  expect(document.querySelector('[data-slot="sheet-content"]')).not.toBeNull();
  expect(document.querySelector('[data-slot="sheet-overlay"]')).toBeNull();
  expect(document.querySelector('[data-slot="drawer-indent"]')?.hasAttribute("data-active")).toBe(false);
});
