// @vitest-environment happy-dom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

const prefetch = vi.fn();
let pending = false;
const preload = vi.fn();

vi.mock("next/navigation", () => ({ useRouter: () => ({ prefetch }) }));
vi.mock("next/link", () => ({
  default: ({ prefetch, ...props }: React.ComponentProps<"a"> & { prefetch?: unknown }) => <a data-prefetch={String(prefetch)} {...props} />,
  useLinkStatus: () => ({ pending }),
}));
vi.mock("./preload-page", () => ({ preloadPage: (href: string) => preload(href) }));

const { DocsLink } = await import("./docs-link");

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const roots: Root[] = [];
beforeEach(() => {
  prefetch.mockClear();
  preload.mockClear();
  pending = false;
});
afterEach(() => {
  for (const root of roots.splice(0)) act(() => root.unmount());
  document.body.innerHTML = "";
});

async function render(href: string) {
  const host = document.body.appendChild(document.createElement("div"));
  const root = createRoot(host);
  roots.push(root);
  await act(async () => root.render(<DocsLink href={href}>Checkbox</DocsLink>));
  return host.querySelector("a")!;
}

test("pointing at a docs link prefetches the whole page and its demos, once", async () => {
  const link = await render("/docs/components/checkbox");
  await act(async () => {
    link.dispatchEvent(new PointerEvent("pointerover", { bubbles: true }));
    link.dispatchEvent(new PointerEvent("pointerover", { bubbles: true }));
  });
  expect(prefetch).toHaveBeenCalledTimes(1);
  expect(prefetch).toHaveBeenCalledWith("/docs/components/checkbox", { kind: "full" });
  expect(preload).toHaveBeenCalledWith("/docs/components/checkbox");
});

test("focusing a docs link from the keyboard warms it too", async () => {
  const link = await render("/docs/components/switch#invalid");
  await act(async () => link.focus());
  expect(prefetch).toHaveBeenCalledWith("/docs/components/switch", { kind: "full" });
});

test("a same-page anchor link prefetches nothing", async () => {
  const link = await render("#usage");
  await act(async () => link.dispatchEvent(new PointerEvent("pointerover", { bubbles: true })));
  expect(prefetch).not.toHaveBeenCalled();
  expect(preload).not.toHaveBeenCalled();
});

test("a click that has to wait shows a spinner on the link, after a short delay", async () => {
  pending = true;
  const link = await render("/docs/components/slider");
  const hint = link.querySelector("[data-slot=link-pending]");
  expect(hint).not.toBeNull();
  expect(hint?.getAttribute("aria-hidden")).toBe("true");
  expect(hint?.getAttribute("class")).toMatch(/starting:opacity-0/);
  expect(hint?.getAttribute("class")).toMatch(/delay-150/);
});

test("an idle link renders only its children", async () => {
  const link = await render("/docs/components/slider");
  expect(link.innerHTML).toBe("Checkbox");
});
