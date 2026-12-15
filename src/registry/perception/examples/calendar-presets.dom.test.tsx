// @vitest-environment happy-dom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, expect, test } from "vitest";
import CalendarPresets from "./calendar-presets";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const roots: Root[] = [];
afterEach(async () => {
  await act(async () => roots.splice(0).forEach((root) => root.unmount()));
  document.body.innerHTML = "";
});
const settle = () => act(() => new Promise((resolve) => setTimeout(resolve, 300)));

test("presets are a Select: picking one selects its date, and picking a day by hand clears it", async () => {
  const host = document.body.appendChild(document.createElement("div"));
  const root = createRoot(host);
  roots.push(root);
  await act(async () => root.render(<CalendarPresets />));

  const trigger = host.querySelector<HTMLElement>("[data-slot=select-trigger]")!;
  expect(trigger.getAttribute("aria-label")).toBe("Jump to a date");
  expect(host.querySelectorAll("[data-slot=card-footer] button:not([data-slot=select-trigger])")).toHaveLength(0);

  trigger.focus();
  await act(async () => trigger.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true })));
  await settle();
  const week = [...document.querySelectorAll<HTMLElement>("[data-slot=select-item]")].find((item) => item.textContent === "In a week")!;
  await act(async () => week.click());
  await settle();
  expect(trigger.textContent).toContain("In a week");
  expect(host.querySelector("[data-selected-single=true]")?.closest("td")?.getAttribute("data-day")).toBe("2026-06-19");

  await act(async () => host.querySelector<HTMLButtonElement>('td[data-day="2026-06-23"] button')!.click());
  expect(host.querySelector("[data-selected-single=true]")?.closest("td")?.getAttribute("data-day")).toBe("2026-06-23");
  expect(trigger.textContent).not.toContain("In a week");
});
