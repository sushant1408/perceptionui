import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { Sidebar, SidebarInset, SidebarProvider } from "./sidebar";

const source = readFileSync("src/registry/perception/ui/sidebar.tsx", "utf8");

function markup(node: React.ReactNode) {
  return renderToStaticMarkup(node);
}

function classesOf(html: string, slot: string) {
  const match = html.match(new RegExp(`<[^>]*data-slot="${slot}"[^>]*>`))?.[0] ?? "";
  return (match.match(/class="([^"]*)"/)?.[1] ?? "").split(/\s+/);
}

test("no site-only tokens", () => {
  expect(source).not.toMatch(/\b(brand|primary-hover|logo-)/);
});

test("a collapsed provider renders collapsed on the server", () => {
  const html = markup(
    <SidebarProvider defaultOpen={false}>
      <Sidebar collapsible="icon">Menu</Sidebar>
    </SidebarProvider>,
  );
  const sidebar = html.match(/<div[^>]*data-slot="sidebar"[^>]*>/)?.[0] ?? "";
  expect(sidebar).toContain('data-state="collapsed"');
  expect(sidebar).toContain('data-collapsible="icon"');
});

test("the provider sets the width variables, overridable through style", () => {
  const html = markup(
    <SidebarProvider style={{ "--sidebar-width": "20rem" } as React.CSSProperties}>
      <Sidebar>Menu</Sidebar>
    </SidebarProvider>,
  );
  const wrapper = html.match(/<div[^>]*data-slot="sidebar-wrapper"[^>]*>/)?.[0] ?? "";
  expect(wrapper).toContain("--sidebar-width:20rem");
  expect(wrapper).toContain("--sidebar-width-icon:3rem");
});

test("every change writes the sidebar_state cookie, and nothing reads it", () => {
  expect(source.match(/document\.cookie/g)).toHaveLength(1);
  expect(source).toMatch(/document\.cookie = `\$\{SIDEBAR_COOKIE_NAME\}=\$\{[^}]+\}; path=\/; max-age=\$\{SIDEBAR_COOKIE_MAX_AGE\}`/);
  expect(source).toMatch(/SIDEBAR_COOKIE_MAX_AGE = 60 \* 60 \* 24 \* 7/);
});

test("icon mode narrows to 3rem and offcanvas slides fully off", () => {
  const icon = markup(
    <SidebarProvider defaultOpen={false}>
      <Sidebar collapsible="icon">Menu</Sidebar>
    </SidebarProvider>,
  );
  expect(classesOf(icon, "sidebar-gap")).toContain("w-(--sidebar-width-icon)");
  expect(classesOf(icon, "sidebar-container")).toContain("w-(--sidebar-width-icon)");
  const offcanvas = markup(
    <SidebarProvider defaultOpen={false}>
      <Sidebar collapsible="offcanvas">Menu</Sidebar>
    </SidebarProvider>,
  );
  expect(classesOf(offcanvas, "sidebar-gap")).toContain("w-0");
  expect(classesOf(offcanvas, "sidebar-container")).toContain("left-[calc(var(--sidebar-width)*-1)]");
  const right = markup(
    <SidebarProvider defaultOpen={false}>
      <Sidebar side="right">Menu</Sidebar>
    </SidebarProvider>,
  );
  expect(classesOf(right, "sidebar-container")).toContain("right-[calc(var(--sidebar-width)*-1)]");
});

test("each look has its surface", () => {
  const flush = (side: "left" | "right") =>
    classesOf(markup(<SidebarProvider><Sidebar side={side}>Menu</Sidebar></SidebarProvider>), "sidebar-container");
  expect(flush("left")).toContain("border-r");
  expect(flush("right")).toContain("border-l");
  const floating = markup(
    <SidebarProvider>
      <Sidebar variant="floating">Menu</Sidebar>
    </SidebarProvider>,
  );
  expect(classesOf(floating, "sidebar-container")).toContain("p-2");
  for (const name of ["rounded-xl", "ring-1", "ring-sidebar-border"]) expect(classesOf(floating, "sidebar-inner"), name).toContain(name);
  const inset = markup(
    <SidebarProvider>
      <Sidebar variant="inset">Menu</Sidebar>
      <SidebarInset>Page</SidebarInset>
    </SidebarProvider>,
  );
  const card = classesOf(inset, "sidebar-inset");
  for (const name of [
    "peer-data-[variant=inset]:m-2",
    "peer-data-[variant=inset]:rounded-xl",
    "peer-data-[variant=inset]:ring-1",
    "peer-data-[variant=inset]:bg-[color-mix(in_oklch,var(--background),var(--card)_75%)]",
    "peer-data-[variant=inset]:peer-data-[state=expanded]:peer-data-[side=left]:ml-0",
    "peer-data-[variant=inset]:peer-data-[state=expanded]:peer-data-[side=right]:mr-0",
  ]) {
    expect(card, name).toContain(name);
  }
});

test("reduced motion stops width, position and fade transitions", () => {
  const html = markup(
    <SidebarProvider>
      <Sidebar>Menu</Sidebar>
      <SidebarInset>Page</SidebarInset>
    </SidebarProvider>,
  );
  for (const slot of ["sidebar-gap", "sidebar-container", "sidebar-inset"]) {
    const names = classesOf(html, slot);
    expect(names, slot).toContain("duration-220");
    expect(names, slot).toContain("ease-[cubic-bezier(0.32,0.72,0,1)]");
    expect(names, slot).toContain("motion-reduce:transition-none");
  }
});

const parts = (name: string) => source.match(new RegExp(`function ${name}\\b[\\s\\S]*?\\n}\\n`))?.[0] ?? "";

test("collapsed rows are 32px squares", () => {
  const button = source.match(/const menuButtonBase =[\s\S]*?;\n/)?.[0] ?? "";
  for (const name of ["group-data-[collapsible=icon]:size-8!", "group-data-[collapsible=icon]:p-2!", "h-8", "pointer-coarse:h-11"]) {
    expect(button, name).toContain(name);
  }
});

test("menu actions show on hover with a fine pointer and always on touch", () => {
  const action = parts("SidebarMenuAction");
  for (const name of [
    "pointer-fine:opacity-0",
    "pointer-fine:group-hover/menu-item:opacity-100",
    "pointer-fine:group-focus-within/menu-item:opacity-100",
    "pointer-fine:data-popup-open:opacity-100",
  ]) {
    expect(action, name).toContain(name);
  }
  expect(action).not.toMatch(/pointer-coarse:opacity-0/);
});

test("group labels, badges and actions leave in icon modes", () => {
  expect(parts("SidebarGroupLabel")).toContain("group-data-[collapsible=icon]:opacity-0");
  expect(parts("SidebarGroupLabel")).toContain("group-data-[collapsible=icon]:-mt-8");
  for (const name of ["SidebarGroupAction", "SidebarMenuAction", "SidebarMenuBadge", "SidebarMenuSub"]) {
    expect(parts(name), name).toContain("group-data-[collapsible=icon]:hidden");
  }
});

test("badges keep their digits steady", () => {
  expect(parts("SidebarMenuBadge")).toContain("tabular-nums");
});
