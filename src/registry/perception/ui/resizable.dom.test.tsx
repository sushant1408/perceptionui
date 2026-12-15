// @vitest-environment happy-dom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, expect, test } from "vitest";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "./resizable";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const roots: Root[] = [];
afterEach(async () => {
  await act(async () => roots.splice(0).forEach((root) => root.unmount()));
  document.body.innerHTML = "";
});

async function mount(node: React.ReactNode) {
  const host = document.body.appendChild(document.createElement("div"));
  const root = createRoot(host);
  roots.push(root);
  await act(async () => root.render(node));
  return host;
}

const demo = (
  <ResizablePanelGroup orientation="horizontal" style={{ width: 400, height: 200 }}>
    <ResizablePanel defaultSize="50">One</ResizablePanel>
    <ResizableHandle />
    <ResizablePanel defaultSize="50">Two</ResizablePanel>
  </ResizablePanelGroup>
);

test("the handle is a focusable separator", async () => {
  const host = await mount(demo);
  const handle = host.querySelector('[role="separator"]')!;
  expect(handle.getAttribute("tabindex")).toBe("0");
  // Between side-by-side panels the line itself stands upright.
  expect(handle.getAttribute("aria-orientation")).toBe("vertical");
});

