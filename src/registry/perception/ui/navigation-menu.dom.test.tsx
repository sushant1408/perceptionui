// @vitest-environment happy-dom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, expect, test } from "vitest";
import { expectPopupLook } from "../../popup-look";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "./navigation-menu";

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

const wait = (ms: number) => act(() => new Promise((resolve) => setTimeout(resolve, ms)));

function Menu({ indicator, defaultValue }: { indicator?: boolean; defaultValue?: string }) {
  return (
    <NavigationMenu indicator={indicator} defaultValue={defaultValue}>
      <NavigationMenuList>
        <NavigationMenuItem value="guides">
          <NavigationMenuTrigger>Guides</NavigationMenuTrigger>
          <NavigationMenuContent>
            <NavigationMenuLink href="/docs/installation">Installation</NavigationMenuLink>
          </NavigationMenuContent>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  );
}

const popup = () => document.querySelector('[data-slot="navigation-menu-popup"]');

test("the popup has the shared popup look", async () => {
  await mount(<Menu defaultValue="guides" />);
  await wait(50);
  expect(popup()).not.toBeNull();
  expectPopupLook(popup()!, { padding: null, fade: false });
});

test("no indicator unless asked", async () => {
  await mount(<Menu defaultValue="guides" />);
  await wait(50);
  expect(document.querySelector('[data-slot="navigation-menu-indicator"]')).toBeNull();
  await act(async () => roots.splice(0).forEach((root) => root.unmount()));
  document.body.innerHTML = "";
  await mount(<Menu defaultValue="guides" indicator />);
  await wait(50);
  expect(document.querySelector('[data-slot="navigation-menu-indicator"]')).not.toBeNull();
});

test("Escape closes the panel and returns focus to its trigger", async () => {
  const host = await mount(<Menu />);
  const trigger = host.querySelector<HTMLButtonElement>('[data-slot="navigation-menu-trigger"]')!;
  await act(async () => {
    trigger.focus();
    trigger.click();
  });
  await wait(100);
  expect(popup()).not.toBeNull();
  await act(async () => {
    (document.activeElement ?? trigger).dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
  });
  await wait(300);
  expect(popup()).toBeNull();
  expect(document.activeElement).toBe(trigger);
});

test("the trigger carries the Bloom focus ring", async () => {
  const host = await mount(<Menu />);
  const names = (host.querySelector('[data-slot="navigation-menu-trigger"]')?.getAttribute("class") ?? "").split(/\s+/);
  for (const name of ["outline-1", "-outline-offset-1", "outline-transparent", "focus-visible:outline-ring", "focus-visible:ring-2", "focus-visible:ring-ring/20"]) {
    expect(names, name).toContain(name);
  }
});
