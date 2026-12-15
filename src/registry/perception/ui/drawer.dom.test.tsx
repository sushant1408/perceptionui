// @vitest-environment happy-dom
import { act, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, expect, test } from "vitest";
import { floatingBackdropClasses, floatingPanelClasses, recedeBackdropClasses, recedePanelClasses } from "../../overlay-look";
import {
  Drawer,
  DrawerContent,
  DrawerIndent,
  DrawerIndentBackground,
  DrawerProvider,
  DrawerTitle,
  DrawerTrigger,
  focusOnOpen,
} from "./drawer";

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

const classes = (selector: string) => (document.querySelector(selector)?.getAttribute("class") ?? "").split(/\s+/);

function Open({ variant, showSwipeHandle }: { variant?: "floating"; showSwipeHandle?: boolean }) {
  return (
    <Drawer defaultOpen>
      <DrawerContent variant={variant} showSwipeHandle={showSwipeHandle}>
        <DrawerTitle>Move goal</DrawerTitle>
        <input aria-label="Goal" />
      </DrawerContent>
    </Drawer>
  );
}

test("the panel recedes in with the shared timing", async () => {
  await render(<Open />);
  const panel = classes('[data-slot="drawer-content"]');
  for (const name of recedePanelClasses) expect(panel, name).toContain(name);
  const backdrop = classes('[data-slot="drawer-overlay"]');
  for (const name of recedeBackdropClasses) expect(backdrop, name).toContain(name);
  expect(document.querySelector('[data-slot="drawer-content"]')?.getAttribute("data-variant")).toBe("default");
});

test("floating is a card 8px from the edges that fades in, over a blurred backdrop", async () => {
  await render(<Open variant="floating" />);
  const panel = classes('[data-slot="drawer-content"]');
  for (const name of floatingPanelClasses) expect(panel, name).toContain(name);
  expect(classes('[data-slot="drawer-viewport"]')).toContain("p-2");
  const backdrop = classes('[data-slot="drawer-overlay"]');
  for (const name of floatingBackdropClasses) expect(backdrop, name).toContain(name);
  expect(backdrop).not.toContain("bg-black/35");
});

test("the handle hides for sideways drawers and can be turned off", async () => {
  await render(<Open />);
  const handle = classes('[data-slot="drawer-handle"]');
  expect(handle).toContain("group-data-[swipe-direction=left]/drawer:hidden");
  expect(handle).toContain("group-data-[swipe-direction=right]/drawer:hidden");
  expect(document.querySelector('[data-slot="drawer-handle"]')?.getAttribute("aria-hidden")).toBe("true");
  await reset();
  await render(<Open showSwipeHandle={false} />);
  expect(document.querySelector('[data-slot="drawer-handle"]')).toBeNull();
});

test("touch opens focus the panel, others focus the first field", () => {
  const panel = document.createElement("div");
  expect(focusOnOpen("touch", panel)).toBe(panel);
  // An Apple Pencil on an iPad would bring up the keyboard just the same.
  expect(focusOnOpen("pen", panel)).toBe(panel);
  expect(focusOnOpen("mouse", panel)).toBe(true);
  expect(focusOnOpen("keyboard", panel)).toBe(true);
});

test("the page recedes around the scroll position, and stands still with reduced motion", async () => {
  Object.defineProperty(window, "scrollY", { value: 1200, configurable: true });
  await render(
    <DrawerProvider>
      <DrawerIndentBackground />
      <DrawerIndent>
        <Open />
      </DrawerIndent>
    </DrawerProvider>,
  );
  const indent = document.querySelector('[data-slot="drawer-indent"]') as HTMLElement;
  expect(indent.hasAttribute("data-active")).toBe(true);
  expect(indent.style.transformOrigin).toContain("1200px");
  const names = classes('[data-slot="drawer-indent"]');
  for (const name of ["motion-reduce:transition-none", "motion-reduce:data-active:scale-100", "motion-reduce:data-active:translate-y-0"]) {
    expect(names, name).toContain(name);
  }
  expect(classes('[data-slot="drawer-indent-background"]')).toContain("bg-black");
  Object.defineProperty(window, "scrollY", { value: 0, configurable: true });
});

test("the page is its own stacking context, closes in 337ms, and drops its rounded corners with reduced motion", async () => {
  await render(
    <DrawerProvider>
      <DrawerIndent>page</DrawerIndent>
    </DrawerProvider>,
  );
  const names = classes('[data-slot="drawer-indent"]');
  // Negative z-index content inside the page would otherwise paint behind the page's own background.
  expect(names).toContain("isolate");
  expect(names).toContain("duration-[calc(337ms*var(--recede-follow))]");
  expect(names).toContain("data-active:duration-[calc(450ms*var(--recede-follow))]");
  expect(names).toContain("motion-reduce:[--recede-radius:0px]");
});

test("the page keeps its clip until it has settled back, so the top strip doesn't fill in as the close starts", async () => {
  Object.defineProperty(window, "scrollY", { value: 800, configurable: true });
  await render(
    <DrawerProvider>
      <DrawerIndentBackground />
      <DrawerIndent>
        <Drawer>
          <DrawerTrigger>Open</DrawerTrigger>
          <DrawerContent>
            <DrawerTitle>Move goal</DrawerTitle>
            <button type="button">Save</button>
          </DrawerContent>
        </Drawer>
      </DrawerIndent>
    </DrawerProvider>,
  );
  const indent = document.querySelector('[data-slot="drawer-indent"]') as HTMLElement;
  const trigger = document.querySelector('[data-slot="drawer-trigger"]') as HTMLElement;
  await act(async () => trigger.click());
  expect(indent.style.clipPath).toContain("800px");
  expect(indent.style.clipPath).toContain("var(--recede-radius)");
  await act(async () => {
    document.activeElement?.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
  });
  expect(indent.hasAttribute("data-active")).toBe(false);
  expect(indent.style.clipPath, "still settling").toContain("800px");
  await act(async () => {
    indent.dispatchEvent(new Event("transitionend", { bubbles: true }));
  });
  expect(indent.style.clipPath, "settled").toBe("");
  Object.defineProperty(window, "scrollY", { value: 0, configurable: true });
});

test("a non-modal drawer leaves the page where it is", async () => {
  await render(
    <DrawerProvider>
      <DrawerIndentBackground />
      <DrawerIndent>
        <Drawer defaultOpen modal={false}>
          <DrawerContent>
            <DrawerTitle>Filters</DrawerTitle>
          </DrawerContent>
        </Drawer>
      </DrawerIndent>
    </DrawerProvider>,
  );
  expect(document.querySelector('[data-slot="drawer-content"]')).not.toBeNull();
  expect(document.querySelector('[data-slot="drawer-indent"]')?.hasAttribute("data-active")).toBe(false);
});

test("Escape in a nested drawer closes only the top one", async () => {
  await render(
    <Drawer defaultOpen>
      <DrawerContent>
        <DrawerTitle>Parent</DrawerTitle>
        <Drawer defaultOpen>
          <DrawerContent>
            <DrawerTitle>Child</DrawerTitle>
            <button type="button">Inside child</button>
          </DrawerContent>
        </Drawer>
      </DrawerContent>
    </Drawer>,
  );
  expect(document.querySelectorAll('[data-slot="drawer-content"]').length).toBe(2);
  await act(async () => {
    const child = [...document.querySelectorAll("button")].find((b) => b.textContent === "Inside child") as HTMLElement;
    child.focus();
    child.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
  });
  const titles = [...document.querySelectorAll('[data-slot="drawer-title"]')].map((t) => t.textContent);
  expect(titles).toEqual(["Parent"]);
});

test("a non-modal drawer has no backdrop and leaves the page to screen readers", async () => {
  const page = (modal: boolean) => (
    <>
      <input aria-label="Search the page" />
      <Drawer defaultOpen modal={modal}>
        <DrawerContent>
          <DrawerTitle>Filters</DrawerTitle>
        </DrawerContent>
      </Drawer>
    </>
  );
  await render(page(true));
  expect(document.querySelector('[data-slot="drawer-overlay"]')).not.toBeNull();
  expect(document.querySelector('input[aria-label="Search the page"]')?.closest('[aria-hidden="true"]')).not.toBeNull();
  await reset();

  await render(page(false));
  expect(document.querySelector('[data-slot="drawer-content"]')).not.toBeNull();
  expect(document.querySelector('[data-slot="drawer-overlay"]')).toBeNull();
  expect(document.querySelector('input[aria-label="Search the page"]')?.closest('[aria-hidden="true"]')).toBeNull();
});

test("the trigger opens it", async () => {
  await render(
    <Drawer>
      <DrawerTrigger>Move goal</DrawerTrigger>
      <DrawerContent>
        <DrawerTitle>Move goal</DrawerTitle>
      </DrawerContent>
    </Drawer>,
  );
  await act(async () => (document.querySelector('[data-slot="drawer-trigger"]') as HTMLElement).click());
  expect(document.querySelector('[data-slot="drawer-content"]')).not.toBeNull();
});

function Tapped() {
  return (
    <Drawer>
      <DrawerTrigger>Move goal</DrawerTrigger>
      <DrawerContent>
        <DrawerTitle>Move goal</DrawerTitle>
        <input aria-label="Calories" />
      </DrawerContent>
    </Drawer>
  );
}

test("opened by a tap, the panel takes focus, not the first field", async () => {
  await render(<Tapped />);
  const trigger = document.querySelector('[data-slot="drawer-trigger"]') as HTMLElement;
  await act(async () => {
    trigger.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, pointerType: "touch", isPrimary: true }));
    trigger.dispatchEvent(new PointerEvent("pointerup", { bubbles: true, pointerType: "touch", isPrimary: true }));
    // A real tap's click is a PointerEvent; a bare click() reads as a keyboard press (detail 0).
    trigger.dispatchEvent(new PointerEvent("click", { bubbles: true, cancelable: true, pointerType: "touch", detail: 1 }));
  });
  await act(async () => new Promise((resolve) => setTimeout(resolve, 50)));
  expect(document.activeElement).toBe(document.querySelector('[data-slot="drawer-content"]'));
  await reset();
});

test("opened with a mouse, the first field takes focus", async () => {
  await render(<Tapped />);
  const trigger = document.querySelector('[data-slot="drawer-trigger"]') as HTMLElement;
  await act(async () => {
    trigger.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, pointerType: "mouse", isPrimary: true }));
    trigger.dispatchEvent(new PointerEvent("click", { bubbles: true, cancelable: true, pointerType: "mouse", detail: 1 }));
  });
  await act(async () => new Promise((resolve) => setTimeout(resolve, 50)));
  expect(document.activeElement?.getAttribute("aria-label")).toBe("Calories");
});
