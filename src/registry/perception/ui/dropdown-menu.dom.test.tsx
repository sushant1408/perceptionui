// @vitest-environment happy-dom
import { act, type ReactNode, useState } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, expect, test } from "vitest";
import { expectPopupLook } from "../../popup-look";
import { Button } from "./button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuLinkItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "./dropdown-menu";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const roots: Root[] = [];
afterEach(async () => {
  await act(async () => roots.splice(0).forEach((root) => root.unmount()));
  document.body.innerHTML = "";
});

const wait = (ms: number) => act(async () => new Promise((resolve) => setTimeout(resolve, ms)));
const menus = () => [...document.querySelectorAll<HTMLElement>("[data-slot=dropdown-menu-content], [data-slot=dropdown-menu-sub-content]")];
const openMenus = () => menus().filter((menu) => menu.hasAttribute("data-open"));
const highlighted = () => document.querySelector<HTMLElement>("[role^=menuitem][data-highlighted]");

async function mount(node: ReactNode) {
  const host = document.body.appendChild(document.createElement("div"));
  const root = createRoot(host);
  roots.push(root);
  await act(async () => root.render(node));
  return host.querySelector<HTMLElement>("[data-slot=dropdown-menu-trigger]")!;
}

async function key(target: Element, name: string) {
  await act(async () => {
    target.dispatchEvent(new KeyboardEvent("keydown", { key: name, bubbles: true, cancelable: true }));
    target.dispatchEvent(new KeyboardEvent("keyup", { key: name, bubbles: true, cancelable: true }));
  });
  await wait(40);
}

let picked = "";

function Account() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="outline" />}>Open</DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuGroup>
          <DropdownMenuLabel>My account</DropdownMenuLabel>
          <DropdownMenuItem onClick={() => (picked = "profile")}>Profile</DropdownMenuItem>
          <DropdownMenuItem onClick={() => (picked = "billing")}>Billing</DropdownMenuItem>
          <DropdownMenuItem onClick={() => (picked = "settings")}>Settings</DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>Invite users</DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            <DropdownMenuItem>Email</DropdownMenuItem>
            <DropdownMenuItem>Message</DropdownMenuItem>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuItem variant="destructive">Log out</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function View() {
  const [statusBar, setStatusBar] = useState(true);
  const [position, setPosition] = useState("bottom");
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="outline" />}>View</DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuCheckboxItem checked={statusBar} onCheckedChange={setStatusBar}>
          Status bar
        </DropdownMenuCheckboxItem>
        <DropdownMenuSeparator />
        <DropdownMenuRadioGroup value={position} onValueChange={setPosition}>
          <DropdownMenuRadioItem value="top">Top</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="bottom">Bottom</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

async function openWithKeyboard(node: ReactNode) {
  const trigger = await mount(node);
  await act(async () => trigger.focus());
  // A browser turns Enter on a button into a click with no pointer (detail 0); happy-dom doesn't.
  await act(async () => {
    trigger.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }));
    trigger.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, detail: 0 }));
  });
  await wait(60);
  return trigger;
}

test("Enter opens it with the first item highlighted", async () => {
  await openWithKeyboard(<Account />);
  expect(openMenus()).toHaveLength(1);
  expect(highlighted()?.textContent).toBe("Profile");
});

test("arrows move, Enter activates and closes, focus returns to the trigger", async () => {
  picked = "";
  const trigger = await openWithKeyboard(<Account />);
  await key(document.activeElement!, "ArrowDown");
  expect(highlighted()?.textContent).toBe("Billing");
  await key(document.activeElement!, "Enter");
  await wait(300);
  expect(picked).toBe("billing");
  expect(openMenus()).toHaveLength(0);
  expect(document.activeElement).toBe(trigger);
});

test("typeahead jumps to an item", async () => {
  await openWithKeyboard(<Account />);
  await key(document.activeElement!, "s");
  expect(highlighted()?.textContent).toBe("Settings");
});

test("ArrowRight opens a submenu and ArrowLeft closes it", async () => {
  await openWithKeyboard(<Account />);
  await key(document.activeElement!, "i");
  expect(highlighted()?.textContent).toContain("Invite users");
  await key(document.activeElement!, "ArrowRight");
  await wait(60);
  expect(openMenus()).toHaveLength(2);
  expect(highlighted()?.textContent).toBe("Email");
  await key(document.activeElement!, "ArrowLeft");
  await wait(300);
  expect(openMenus()).toHaveLength(1);
});

test("a checkbox item toggles and the menu stays open", async () => {
  await openWithKeyboard(<View />);
  const item = document.querySelector<HTMLElement>("[role=menuitemcheckbox]")!;
  expect(item.getAttribute("aria-checked")).toBe("true");
  await act(async () => item.click());
  await wait(60);
  expect(item.getAttribute("aria-checked")).toBe("false");
  expect(openMenus()).toHaveLength(1);
});

test("a radio item checks one at a time", async () => {
  await openWithKeyboard(<View />);
  const [top, bottom] = [...document.querySelectorAll<HTMLElement>("[role=menuitemradio]")];
  expect(bottom.getAttribute("aria-checked")).toBe("true");
  await act(async () => top.click());
  await wait(60);
  expect(top.getAttribute("aria-checked")).toBe("true");
  expect(bottom.getAttribute("aria-checked")).toBe("false");
});

test("the open popup has the popup look", async () => {
  await openWithKeyboard(<Account />);
  expectPopupLook(openMenus()[0], { item: document.querySelector("[data-slot=dropdown-menu-item]")! });
});

test("a link item is a menu item anchor with the item look", async () => {
  const trigger = await mount(
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="outline" />}>Open</DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuLinkItem href="/docs/components">Components</DropdownMenuLinkItem>
      </DropdownMenuContent>
    </DropdownMenu>,
  );
  await act(async () => trigger.click());
  await wait(50);
  const link = document.querySelector<HTMLAnchorElement>("[data-slot=dropdown-menu-link-item]")!;
  expect(link.tagName).toBe("A");
  expect(link.getAttribute("href")).toBe("/docs/components");
  expect(link.getAttribute("role")).toBe("menuitem");
  expect(link.className).toContain("h-8");
});

test("choosing a link item closes the menu, so it doesn't stay open after an in-app navigation", async () => {
  const trigger = await mount(
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="outline" />}>Open</DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuLinkItem href="#components" onClick={(event) => event.preventDefault()}>
          Components
        </DropdownMenuLinkItem>
      </DropdownMenuContent>
    </DropdownMenu>,
  );
  await act(async () => trigger.click());
  await wait(50);
  expect(openMenus()).toHaveLength(1);
  await act(async () => document.querySelector<HTMLElement>("[data-slot=dropdown-menu-link-item]")!.click());
  await wait(300);
  expect(openMenus()).toHaveLength(0);
});
