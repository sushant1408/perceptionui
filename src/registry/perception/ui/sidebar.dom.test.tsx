// @vitest-environment happy-dom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, expect, onTestFinished, test } from "vitest";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "./collapsible";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "./dropdown-menu";
import {
  Sidebar,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSkeleton,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarPin,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "./sidebar";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const roots: Root[] = [];
const realMatchMedia = window.matchMedia;

afterEach(async () => {
  await act(async () => roots.splice(0).forEach((root) => root.unmount()));
  document.body.innerHTML = "";
  document.cookie = "sidebar_state=; max-age=0; path=/";
  window.matchMedia = realMatchMedia;
});

async function mount(node: React.ReactNode) {
  const host = document.body.appendChild(document.createElement("div"));
  const root = createRoot(host);
  roots.push(root);
  await act(async () => root.render(node));
  return host;
}

const wait = (ms: number) => act(() => new Promise((resolve) => setTimeout(resolve, ms)));
const sidebar = () => document.querySelector<HTMLElement>('[data-slot="sidebar"]')!;
const container = () => document.querySelector<HTMLElement>('[data-slot="sidebar-container"]')!;

function key(target: EventTarget, init: KeyboardEventInit) {
  return act(async () => {
    target.dispatchEvent(new KeyboardEvent("keydown", { bubbles: true, cancelable: true, ...init }));
  });
}

function pointer(target: Element, type: "pointerover" | "pointerout" | "pointermove" | "pointerdown", pointerType = "mouse", relatedTarget: Element | null = document.body) {
  return act(async () => {
    target.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerType, relatedTarget }));
  });
}

function App({ collapsible = "offcanvas" as const, children }: { collapsible?: "offcanvas" | "icon" | "peek" | "none"; children?: React.ReactNode }) {
  return (
    <SidebarProvider defaultOpen={collapsible !== "peek"}>
      <Sidebar collapsible={collapsible}>
        <SidebarPin />
        <button type="button">Inbox</button>
        {children}
      </Sidebar>
      <SidebarInset>
        <SidebarTrigger />
        <input aria-label="Search" />
      </SidebarInset>
    </SidebarProvider>
  );
}

test("Cmd+B toggles, but not inside a text field", async () => {
  await mount(<App />);
  expect(sidebar().dataset.state).toBe("expanded");
  await key(document.body, { key: "b", metaKey: true });
  expect(sidebar().dataset.state).toBe("collapsed");
  await key(document.body, { key: "b", ctrlKey: true });
  expect(sidebar().dataset.state).toBe("expanded");
  const input = document.querySelector("input")!;
  input.focus();
  await key(input, { key: "b", metaKey: true });
  expect(sidebar().dataset.state).toBe("expanded");
});

test("every change writes the sidebar_state cookie", async () => {
  const host = await mount(<App />);
  await act(async () => host.querySelector<HTMLButtonElement>('[data-slot="sidebar-trigger"]')!.click());
  expect(document.cookie).toContain("sidebar_state=false");
  await act(async () => host.querySelector<HTMLButtonElement>('[data-slot="sidebar-trigger"]')!.click());
  expect(document.cookie).toContain("sidebar_state=true");
});

test("the trigger shows a close icon while open and an open icon while closed, and swaps them with a fade", async () => {
  const host = await mount(<App />);
  const trigger = host.querySelector<HTMLButtonElement>('[data-slot="sidebar-trigger"]')!;
  const close = trigger.querySelector('[data-slot="sidebar-trigger-close"]')!;
  const open = trigger.querySelector('[data-slot="sidebar-trigger-open"]')!;
  expect(close).not.toBeNull();
  expect(open).not.toBeNull();
  // Both icons stay mounted, so the swap can transition both ways.
  expect(close.getAttribute("class")).toContain("group-aria-expanded/sidebar-trigger:opacity-100");
  expect(open.getAttribute("class")).toContain("group-aria-expanded/sidebar-trigger:opacity-0");
  for (const icon of [close, open]) {
    expect(icon.getAttribute("class")).toContain("transition-[opacity,scale,filter]");
    expect(icon.getAttribute("class")).toContain("motion-reduce:transition-none");
    expect(icon.getAttribute("aria-hidden")).toBe("true");
  }
});

test("the trigger names itself and says whether the sidebar is open", async () => {
  const host = await mount(<App />);
  const trigger = host.querySelector<HTMLButtonElement>('[data-slot="sidebar-trigger"]')!;
  expect(trigger.getAttribute("aria-label")).toBe("Toggle sidebar");
  expect(trigger.getAttribute("aria-expanded")).toBe("true");
  await act(async () => trigger.click());
  expect(trigger.getAttribute("aria-expanded")).toBe("false");
});

test("useSidebar throws outside a provider", () => {
  function Orphan() {
    useSidebar();
    return null;
  }
  expect(() => renderToStaticMarkup(<Orphan />)).toThrow(/SidebarProvider/);
});

test("peek opens after 120ms of pointer rest, at once on focus, and closes 300ms after leaving", async () => {
  await mount(<App collapsible="peek" />);
  expect(sidebar().dataset.state).toBe("collapsed");
  await pointer(container(), "pointerover");
  await wait(60);
  expect(sidebar().dataset.peeking).toBeUndefined();
  await wait(100);
  expect(sidebar().dataset.peeking).toBe("true");
  expect(sidebar().dataset.collapsible).toBe("");
  await pointer(container(), "pointerout");
  await wait(200);
  expect(sidebar().dataset.peeking).toBe("true");
  await wait(150);
  expect(sidebar().dataset.peeking).toBeUndefined();
  expect(sidebar().dataset.collapsible).toBe("icon");

  await act(async () => container().querySelector<HTMLButtonElement>("button:not([data-slot])")!.focus());
  expect(sidebar().dataset.peeking).toBe("true");
});

test("peek stays open while a menu inside is open, then Escape or an outside click closes it", async () => {
  await mount(
    <App collapsible="peek">
      <DropdownMenu>
        <DropdownMenuTrigger data-testid="more">More</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem>Rename</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </App>,
  );
  await pointer(container(), "pointerover");
  await wait(160);
  const more = document.querySelector<HTMLButtonElement>('[data-testid="more"]')!;
  await act(async () => {
    more.focus();
    more.click();
  });
  await wait(50);
  expect(more.hasAttribute("data-popup-open")).toBe(true);
  // The pointer goes into the menu, which lives outside the sidebar.
  await pointer(container(), "pointerout");
  await wait(400);
  expect(sidebar().dataset.peeking).toBe("true");
  // Escape closes the menu first; the sidebar stays.
  await key(document.activeElement ?? document.body, { key: "Escape" });
  await wait(300);
  expect(more.hasAttribute("data-popup-open")).toBe(false);
  expect(sidebar().dataset.peeking).toBe("true");
  // The next Escape closes the peek.
  await key(document.activeElement ?? document.body, { key: "Escape" });
  expect(sidebar().dataset.peeking).toBeUndefined();

  // A click outside closes it too.
  await act(async () => {
    more.blur();
    more.focus();
  });
  expect(sidebar().dataset.peeking).toBe("true");
  await pointer(document.querySelector("input")!, "pointerdown");
  expect(sidebar().dataset.peeking).toBeUndefined();
});

test("touch screens never peek", async () => {
  await mount(<App collapsible="peek" />);
  await pointer(container(), "pointerdown", "touch");
  await pointer(container(), "pointerover", "touch");
  await act(async () => container().querySelector<HTMLButtonElement>("button:not([data-slot])")!.focus());
  await wait(200);
  expect(sidebar().dataset.peeking).toBeUndefined();
});

test("the pin keeps a peeking sidebar open, and unpins it", async () => {
  await mount(<App collapsible="peek" />);
  expect(document.querySelector('[data-slot="sidebar-pin"]')).toBeNull();
  await pointer(container(), "pointerover");
  await wait(160);
  const pin = document.querySelector<HTMLButtonElement>('[data-slot="sidebar-pin"]')!;
  expect(pin.getAttribute("aria-label")).toBe("Keep open");
  await act(async () => pin.click());
  expect(sidebar().dataset.state).toBe("expanded");
  expect(document.querySelector('[data-slot="sidebar-pin"]')!.getAttribute("aria-label")).toBe("Unpin");
});

test("on phones it is a Sheet from its side titled Navigation", async () => {
  window.matchMedia = ((query: string) => ({
    matches: query === "(max-width: 767px)",
    media: query,
    onchange: null,
    addEventListener() {},
    removeEventListener() {},
    addListener() {},
    removeListener() {},
    dispatchEvent: () => false,
  })) as typeof window.matchMedia;
  const host = await mount(<App />);
  expect(document.querySelector('[data-slot="sheet-content"]')).toBeNull();
  await act(async () => host.querySelector<HTMLButtonElement>('[data-slot="sidebar-trigger"]')!.click());
  await wait(50);
  const sheet = document.querySelector('[data-slot="sheet-content"]')!;
  expect(sheet.getAttribute("data-side")).toBe("left");
  expect(sheet.querySelector('[data-slot="sheet-title"]')?.textContent).toBe("Navigation");
  expect(sheet.querySelector('[data-slot="sheet-close-button"]')).toBeNull();
});

function Rail({ open = false }: { open?: boolean }) {
  return (
    <SidebarProvider defaultOpen={open}>
      <Sidebar collapsible="icon">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton tooltip="Inbox">
              <span>Inbox</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </Sidebar>
    </SidebarProvider>
  );
}

async function focusMenuButton() {
  const button = document.querySelector<HTMLButtonElement>('[data-slot="sidebar-menu-button"]')!;
  await act(async () => {
    button.focus();
    button.dispatchEvent(new FocusEvent("focusin", { bubbles: true }));
  });
  await wait(50);
}

test("a collapsed row's tooltip shows on the far side, and only while collapsed", async () => {
  await mount(<Rail />);
  await focusMenuButton();
  const tip = document.querySelector('[data-slot="tooltip-content"]');
  expect(tip?.textContent).toBe("Inbox");
  expect(tip?.getAttribute("data-side")).toBe("right");
  await act(async () => roots.splice(0).forEach((root) => root.unmount()));
  document.body.innerHTML = "";
  await mount(<Rail open />);
  await focusMenuButton();
  expect(document.querySelector('[data-slot="tooltip-content"]')).toBeNull();
});

test("opening a sub-menu from the rail expands the sidebar first", async () => {
  await mount(
    <SidebarProvider defaultOpen={false}>
      <Sidebar collapsible="icon">
        <SidebarMenu>
          <Collapsible defaultOpen render={<SidebarMenuItem />}>
            <CollapsibleTrigger render={<SidebarMenuButton />}>
              <span>Projects</span>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <SidebarMenuSub>
                <SidebarMenuSubItem>
                  <SidebarMenuSubButton href="#">Atlas</SidebarMenuSubButton>
                </SidebarMenuSubItem>
              </SidebarMenuSub>
            </CollapsibleContent>
          </Collapsible>
        </SidebarMenu>
      </Sidebar>
    </SidebarProvider>,
  );
  const trigger = [...document.querySelectorAll("button")].find((button) => button.textContent === "Projects")!;
  expect(trigger.getAttribute("aria-expanded")).toBe("true");
  await act(async () => trigger.click());
  expect(sidebar().dataset.state).toBe("expanded");
  // It was already open behind the rail, so the click shows it rather than closing it.
  expect(trigger.getAttribute("aria-expanded")).toBe("true");
});

test("skeleton widths match between server and client renders", async () => {
  const tree = (
    <SidebarProvider>
      <Sidebar>
        <SidebarMenu>
          {Array.from({ length: 5 }, (_, index) => (
            <SidebarMenuItem key={index}>
              <SidebarMenuSkeleton showIcon />
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </Sidebar>
    </SidebarProvider>
  );
  const host = document.body.appendChild(document.createElement("div"));
  host.innerHTML = renderToString(tree);
  const widths = () =>
    [...host.querySelectorAll<HTMLElement>('[data-slot="sidebar-menu-skeleton-text"]')].map((element) => element.style.maxWidth);
  const server = widths();
  const mismatches: unknown[] = [];
  await act(async () => {
    roots.push(hydrateRoot(host, tree, { onRecoverableError: (error) => mismatches.push(error) }));
  });
  expect(mismatches).toEqual([]);
  expect(widths()).toEqual(server);
  for (const width of server) {
    const percent = Number.parseInt(width, 10);
    expect(percent).toBeGreaterThanOrEqual(50);
    expect(percent).toBeLessThanOrEqual(90);
  }
  expect(new Set(server).size).toBeGreaterThan(1);
});

test("a menu opened from the rail leaves the sidebar collapsed", async () => {
  await mount(
    <SidebarProvider defaultOpen={false}>
      <Sidebar collapsible="icon">
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger render={<SidebarMenuButton />}>
                <span>Account</span>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem>Log out</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </Sidebar>
    </SidebarProvider>,
  );
  const trigger = [...document.querySelectorAll("button")].find((button) => button.textContent === "Account")!;
  await act(async () => trigger.click());
  await wait(50);
  expect(trigger.hasAttribute("data-popup-open")).toBe(true);
  expect(sidebar().dataset.state).toBe("collapsed");
  expect(document.cookie).not.toContain("sidebar_state=true");
});

test("a collapsed offcanvas sidebar is out of the tab order", async () => {
  await mount(<App />);
  expect(container().hasAttribute("inert")).toBe(false);
  await act(async () => document.querySelector<HTMLButtonElement>('[data-slot="sidebar-trigger"]')!.click());
  expect(sidebar().dataset.state).toBe("collapsed");
  expect(container().hasAttribute("inert")).toBe(true);
});

test("a peek closes once its menu closes with the pointer gone", async () => {
  await mount(
    <App collapsible="peek">
      <DropdownMenu>
        <DropdownMenuTrigger data-testid="more">More</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem data-testid="rename">Rename</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </App>,
  );
  await pointer(container(), "pointerover");
  await wait(160);
  const more = document.querySelector<HTMLButtonElement>('[data-testid="more"]')!;
  await act(async () => {
    more.focus();
    more.click();
  });
  await wait(50);
  expect(more.hasAttribute("data-popup-open")).toBe(true);
  await pointer(container(), "pointerout");
  await wait(400);
  expect(sidebar().dataset.peeking).toBe("true");
  // A mouse pick closes the menu and focus returns to the trigger without :focus-visible, as a
  // browser does after a mouse pick. happy-dom calls every scripted focus visible, so say so here.
  const matches = Element.prototype.matches;
  Element.prototype.matches = function (this: Element, selector: string) {
    return selector === ":focus-visible" ? false : matches.call(this, selector);
  };
  onTestFinished(() => {
    Element.prototype.matches = matches;
  });
  await act(async () => document.querySelector<HTMLElement>('[data-testid="rename"]')!.click());
  await wait(100);
  expect(more.hasAttribute("data-popup-open")).toBe(false);
  await wait(400);
  expect(sidebar().dataset.peeking).toBeUndefined();
});

test("a Sidebar's own handlers run alongside the peek's", async () => {
  let focused = 0;
  await mount(
    <SidebarProvider defaultOpen={false}>
      <Sidebar collapsible="peek" onFocus={() => focused++}>
        <button type="button">Inbox</button>
      </Sidebar>
    </SidebarProvider>,
  );
  await act(async () => container().querySelector("button")!.focus());
  expect(focused).toBe(1);
  expect(sidebar().dataset.peeking).toBe("true");
});
