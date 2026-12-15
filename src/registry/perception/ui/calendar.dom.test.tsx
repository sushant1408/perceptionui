// @vitest-environment happy-dom
import { act } from "react";
import { createRoot, hydrateRoot, type Root } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, expect, test, vi } from "vitest";
import { Calendar } from "./calendar";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const roots: Root[] = [];
afterEach(async () => {
  await act(async () => roots.splice(0).forEach((root) => root.unmount()));
  document.body.innerHTML = "";
  vi.restoreAllMocks();
});

const june = new Date(2026, 5, 1);
const wait = (ms: number) => act(async () => new Promise((resolve) => setTimeout(resolve, ms)));
const iso = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
const button = (host: Element, date: Date) => host.querySelector<HTMLButtonElement>(`td[data-day="${iso(date)}"] button`)!;

async function mount(node: React.ReactNode) {
  const host = document.body.appendChild(document.createElement("div"));
  const root = createRoot(host);
  roots.push(root);
  await act(async () => root.render(node));
  return host;
}

test("after hydration, today is marked, and hydrating logs nothing", async () => {
  const now = new Date();
  const node = <Calendar mode="single" defaultMonth={new Date(now.getFullYear(), now.getMonth(), 1)} />;
  const host = document.body.appendChild(document.createElement("div"));
  host.innerHTML = renderToString(node);
  expect(host.querySelector("[data-today]")).toBeNull();
  const errors = vi.spyOn(console, "error").mockImplementation(() => {});
  await act(async () => {
    roots.push(hydrateRoot(host, node));
  });
  expect(errors).not.toHaveBeenCalled();
  const today = button(host, now);
  expect(today.hasAttribute("data-today")).toBe(true);
  expect(today.getAttribute("aria-label")).toMatch(/^Today, /);
});

test("picking a day selects it", async () => {
  const onSelect = vi.fn();
  const host = await mount(<Calendar mode="single" defaultMonth={june} onSelect={onSelect} />);
  await act(async () => button(host, new Date(2026, 5, 15)).click());
  expect(onSelect).toHaveBeenCalledTimes(1);
  expect(iso(onSelect.mock.calls[0][0])).toBe("2026-06-15");
});

test("arrow keys move between days", async () => {
  const host = await mount(<Calendar mode="single" defaultMonth={june} selected={new Date(2026, 5, 12)} />);
  const start = button(host, new Date(2026, 5, 12));
  await act(async () => start.focus());
  await act(async () => {
    start.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true, cancelable: true }));
  });
  expect(document.activeElement).toBe(button(host, new Date(2026, 5, 13)));
  await act(async () => {
    document.activeElement!.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true, cancelable: true }));
  });
  expect(document.activeElement).toBe(button(host, new Date(2026, 5, 20)));
});

test("the year Select moves the grid", async () => {
  const host = await mount(
    <Calendar
      mode="single"
      captionLayout="dropdown"
      defaultMonth={june}
      startMonth={new Date(2020, 0, 1)}
      endMonth={new Date(2026, 11, 31)}
    />,
  );
  const year = host.querySelector<HTMLElement>('[data-slot=select-trigger][aria-label="Choose the Year"]')!;
  expect(year.textContent).toContain("2026");
  await act(async () => {
    year.focus();
    year.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true, cancelable: true }));
  });
  await wait(50);
  const option = [...document.querySelectorAll<HTMLElement>("[data-slot=select-item]")].find((item) => item.textContent === "2025")!;
  await act(async () => option.click());
  await wait(300);
  expect(host.querySelector("[role=grid]")!.getAttribute("aria-label")).toBe("June 2025");
});

test("a range selects start, middle and end", async () => {
  const host = await mount(<Calendar mode="range" defaultMonth={june} />);
  await act(async () => button(host, new Date(2026, 5, 9)).click());
  await act(async () => button(host, new Date(2026, 5, 12)).click());
  expect(button(host, new Date(2026, 5, 9)).getAttribute("data-range-start")).toBe("true");
  expect(button(host, new Date(2026, 5, 10)).getAttribute("data-range-middle")).toBe("true");
  expect(button(host, new Date(2026, 5, 12)).getAttribute("data-range-end")).toBe("true");
});
