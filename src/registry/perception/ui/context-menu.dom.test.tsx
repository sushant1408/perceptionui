// @vitest-environment happy-dom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, expect, test } from "vitest";
import { expectPopupLook } from "../../popup-look";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from "./context-menu";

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

function Menu() {
  return (
    <ContextMenu>
      <ContextMenuTrigger>Right click here</ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuItem>Back</ContextMenuItem>
        <ContextMenuSub>
          <ContextMenuSubTrigger>More tools</ContextMenuSubTrigger>
          <ContextMenuSubContent>
            <ContextMenuItem>Save page as</ContextMenuItem>
          </ContextMenuSubContent>
        </ContextMenuSub>
        <ContextMenuItem variant="destructive">Delete</ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
}

test("a right click opens the menu, and it uses the popup look", async () => {
  const host = await mount(<Menu />);
  const trigger = host.querySelector('[data-slot="context-menu-trigger"]') as HTMLElement;
  await act(async () => {
    trigger.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true, clientX: 40, clientY: 40 }));
  });
  const menu = document.querySelector('[data-slot="context-menu-content"]') as Element;
  expect(menu).not.toBeNull();
  expectPopupLook(menu, { item: document.querySelector('[data-slot="context-menu-item"]') as Element });
});

test("Escape in a submenu closes only the submenu", async () => {
  const host = await mount(<Menu />);
  const trigger = host.querySelector('[data-slot="context-menu-trigger"]') as HTMLElement;
  await act(async () => {
    trigger.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true, clientX: 40, clientY: 40 }));
  });
  const sub = document.querySelector('[data-slot="context-menu-sub-trigger"]') as HTMLElement;
  await act(async () => {
    sub.focus();
    sub.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
  });
  await act(async () => new Promise((resolve) => setTimeout(resolve, 50)));
  expect(document.querySelector('[data-slot="context-menu-sub-content"]')).not.toBeNull();
  await act(async () => {
    const inner = document.querySelector('[data-slot="context-menu-sub-content"] [role="menuitem"]') as HTMLElement;
    inner.focus();
    inner.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
  });
  await act(async () => new Promise((resolve) => setTimeout(resolve, 50)));
  expect(document.querySelector('[data-slot="context-menu-sub-content"]')).toBeNull();
  expect(document.querySelector('[data-slot="context-menu-content"]')).not.toBeNull();
});
