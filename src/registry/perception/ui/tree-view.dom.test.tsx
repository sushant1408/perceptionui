// @vitest-environment happy-dom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, expect, test, vi } from "vitest";
import { Tree, TreeItem, type TreeProps } from "./tree-view";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const roots: Root[] = [];
afterEach(async () => {
  await act(async () => roots.splice(0).forEach((root) => root.unmount()));
  document.body.innerHTML = "";
});

/** src is open with app inside it; lib is closed with three files; layout.tsx is disabled; empty has no children. */
async function mount(props: Partial<TreeProps> = {}) {
  const host = document.body.appendChild(document.createElement("div"));
  const root = createRoot(host);
  roots.push(root);
  await act(async () =>
    root.render(
      <Tree aria-label="Files" defaultExpanded={["src", "src/app"]} {...(props as TreeProps)}>
        <TreeItem value="src" label="src">
          <TreeItem value="src/app" label="app">
            <TreeItem value="src/app/page.tsx" label="page.tsx" />
            <TreeItem value="src/app/layout.tsx" label="layout.tsx" disabled />
          </TreeItem>
          <TreeItem value="src/lib" label="lib">
            <TreeItem value="src/lib/a.ts" label="a.ts" />
            <TreeItem value="src/lib/b.ts" label="b.ts" />
            <TreeItem value="src/lib/c.ts" label="c.ts" />
          </TreeItem>
          <TreeItem value="src/empty" label="empty" branch />
        </TreeItem>
        <TreeItem value="package.json" label="package.json" />
        <TreeItem value="README.md" label="README.md" />
      </Tree>,
    ),
  );
  return host;
}

const row = (host: HTMLElement, value: string) => host.querySelector<HTMLElement>(`[role=treeitem][data-value="${value}"]`)!;
const focused = () => (document.activeElement as HTMLElement | null)?.getAttribute("data-value");
async function press(key: string) {
  await act(async () => void document.activeElement!.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true })));
}
async function focus(host: HTMLElement, value: string) {
  await act(async () => row(host, value).focus());
}

test("Up and Down skip closed branches and disabled rows", async () => {
  const host = await mount();
  await focus(host, "src/app/page.tsx");
  await press("ArrowDown");
  expect(focused()).toBe("src/lib");
  await press("ArrowDown");
  expect(focused()).toBe("src/empty");
  await press("ArrowUp");
  await press("ArrowUp");
  expect(focused()).toBe("src/app/page.tsx");
});

test("Home and End land on the first and last visible enabled rows", async () => {
  const host = await mount();
  await focus(host, "src/lib");
  await press("End");
  expect(focused()).toBe("README.md");
  await press("Home");
  expect(focused()).toBe("src");
});

test("Right opens, then moves in; Left closes, then moves out", async () => {
  const host = await mount();
  await focus(host, "src/lib");
  await press("ArrowRight");
  expect(row(host, "src/lib").getAttribute("aria-expanded")).toBe("true");
  expect(focused()).toBe("src/lib");
  await press("ArrowRight");
  expect(focused()).toBe("src/lib/a.ts");
  await press("ArrowLeft");
  expect(focused()).toBe("src/lib");
  await press("ArrowLeft");
  expect(row(host, "src/lib").getAttribute("aria-expanded")).toBe("false");
});

test("typing jumps to a matching label", async () => {
  const host = await mount();
  await focus(host, "src");
  await press("R");
  expect(focused()).toBe("README.md");
});

test("* opens every sibling branch", async () => {
  const host = await mount();
  await focus(host, "src/app");
  await press("*");
  expect(row(host, "src/lib").getAttribute("aria-expanded")).toBe("true");
  expect(row(host, "src/empty").getAttribute("aria-expanded")).toBe("true");
});

test("one row is in the tab order", async () => {
  const host = await mount();
  expect(host.querySelectorAll('[role=treeitem][tabindex="0"]')).toHaveLength(1);
  await focus(host, "src/lib");
  await press("ArrowDown");
  const stops = host.querySelectorAll('[role=treeitem][tabindex="0"]');
  expect(stops).toHaveLength(1);
  expect(stops[0].getAttribute("data-value")).toBe("src/empty");
});

test("single: a row click selects and toggles; the chevron only toggles", async () => {
  const onValueChange = vi.fn();
  const host = await mount({ selectionMode: "single", onValueChange });
  await act(async () => row(host, "src/lib").click());
  expect(row(host, "src/lib").getAttribute("aria-selected")).toBe("true");
  expect(row(host, "src/lib").getAttribute("aria-expanded")).toBe("true");
  expect(onValueChange).toHaveBeenLastCalledWith("src/lib");
  await act(async () => row(host, "src/lib").querySelector<HTMLElement>("[data-slot=tree-item-chevron]")!.click());
  expect(row(host, "src/lib").getAttribute("aria-expanded")).toBe("false");
  expect(row(host, "src/lib").getAttribute("aria-selected")).toBe("true");
  await focus(host, "README.md");
  await press("Enter");
  expect(row(host, "README.md").getAttribute("aria-selected")).toBe("true");
  expect(row(host, "src/lib").getAttribute("aria-selected")).toBe("false");
});

test("multiple: checking a branch checks every descendant, closed ones included, and value lists branches too", async () => {
  const onValueChange = vi.fn();
  const host = await mount({ selectionMode: "multiple", onValueChange });
  await act(async () => row(host, "src/lib").querySelector<HTMLElement>("[data-slot=checkbox]")!.click());
  for (const value of ["src/lib", "src/lib/a.ts", "src/lib/b.ts", "src/lib/c.ts"]) {
    expect(row(host, value).getAttribute("aria-checked"), value).toBe("true");
  }
  expect([...onValueChange.mock.lastCall![0]].sort()).toEqual(["src/lib", "src/lib/a.ts", "src/lib/b.ts", "src/lib/c.ts"]);
  // The branch is closed, so checking it left it closed.
  expect(row(host, "src/lib").getAttribute("aria-expanded")).toBe("false");
});

test("unchecking one child makes its branch mixed", async () => {
  const host = await mount({ selectionMode: "multiple", defaultValue: ["src/lib", "src/lib/a.ts", "src/lib/b.ts", "src/lib/c.ts"] });
  await focus(host, "src/lib");
  await press("ArrowRight");
  await press("ArrowRight");
  await press("ArrowDown");
  expect(focused()).toBe("src/lib/b.ts");
  await press(" ");
  expect(row(host, "src/lib/b.ts").getAttribute("aria-checked")).toBe("false");
  expect(row(host, "src/lib").getAttribute("aria-checked")).toBe("mixed");
  expect(row(host, "src").getAttribute("aria-checked")).toBe("mixed");
});

test("a lazy branch fires onExpandedChange when opened", async () => {
  const onExpandedChange = vi.fn();
  const host = await mount({ onExpandedChange });
  await act(async () => row(host, "src/empty").click());
  expect(onExpandedChange).toHaveBeenLastCalledWith(expect.arrayContaining(["src", "src/app", "src/empty"]));
});

test("an empty branch says so", async () => {
  const host = await mount();
  await act(async () => row(host, "src/empty").click());
  expect(host.querySelector('[data-slot=tree-group][data-state="open"] [data-slot=tree-empty]')?.textContent).toBe("Empty");
});

test("a selection inside a closed branch still leaves one reachable tab stop", async () => {
  const host = await mount({ selectionMode: "single", defaultValue: "src/lib/b.ts" });
  const stops = host.querySelectorAll<HTMLElement>('[role=treeitem][tabindex="0"]');
  expect(stops).toHaveLength(1);
  expect(stops[0].closest("[inert]")).toBeNull();
  expect(stops[0].getAttribute("data-value")).toBe("src");
});
