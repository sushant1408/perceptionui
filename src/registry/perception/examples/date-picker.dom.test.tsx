// @vitest-environment happy-dom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, expect, test } from "vitest";
import DatePickerDemo from "./date-picker-demo";
import DatePickerInput from "./date-picker-input";
import DatePickerRange from "./date-picker-range";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

// Unmount each example, so an open popover can't hold on to focus in the next test.
const roots: Root[] = [];
afterEach(async () => {
  await act(async () => roots.splice(0).forEach((root) => root.unmount()));
  document.body.innerHTML = "";
});

const settle = () => act(() => new Promise((resolve) => setTimeout(resolve, 300)));

async function render(node: React.ReactNode) {
  const host = document.body.appendChild(document.createElement("div"));
  const root = createRoot(host);
  roots.push(root);
  await act(async () => root.render(node));
  return host;
}

const dayButton = (iso: string) => document.querySelector<HTMLButtonElement>(`td[data-day="${iso}"] button`);

test("the trigger shows the date, or the placeholder", async () => {
  const host = await render(<DatePickerDemo />);
  const trigger = host.querySelector<HTMLButtonElement>("button")!;
  expect(trigger.textContent).toBe("Pick a date");
  expect(trigger.querySelector("svg.lucide-calendar")).not.toBeNull();
  expect(trigger.getAttribute("data-empty")).toBe("true");
});

test("picking a date closes the popover and focus returns to the trigger", async () => {
  const host = await render(<DatePickerDemo />);
  const trigger = host.querySelector<HTMLButtonElement>("button")!;
  trigger.focus();
  await act(async () => trigger.click());
  await settle();
  expect(document.querySelector("[data-slot=calendar]")).not.toBeNull();

  await act(async () => dayButton("2026-06-12")!.click());
  await settle();
  expect(document.querySelector("[data-slot=calendar]")).toBeNull();
  expect(trigger.textContent).toBe("June 12, 2026");
  expect(document.activeElement).toBe(trigger);
});

test("the range trigger reads both ends", async () => {
  const host = await render(<DatePickerRange />);
  const trigger = host.querySelector<HTMLButtonElement>("button")!;
  expect(trigger.textContent).toBe("Jun 9, 2026 - Jun 20, 2026");
});

test("typing a date selects it; other text stays and selects nothing", async () => {
  const host = await render(<DatePickerInput />);
  const input = host.querySelector<HTMLInputElement>("input")!;
  const type = async (text: string) => {
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!;
    await act(async () => {
      setter.call(input, text);
      input.dispatchEvent(new Event("input", { bubbles: true }));
    });
  };
  const open = async () => {
    await act(async () => host.querySelector<HTMLButtonElement>("button[aria-label='Select date']")!.click());
    await settle();
  };

  await type("July 4, 2026");
  expect(input.value).toBe("July 4, 2026");
  await open();
  expect(document.querySelector("[role=grid]")?.getAttribute("aria-label")).toBe("July 2026");
  expect(dayButton("2026-07-04")?.getAttribute("data-selected-single")).toBe("true");
  await act(async () => document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })));
  await settle();

  await type("next tuesday");
  expect(input.value).toBe("next tuesday");
  await open();
  expect(document.querySelector("[data-selected-single=true]")).toBeNull();
});

test("opening the calendar focuses the selected day, so arrow keys work at once", async () => {
  const host = await render(<DatePickerInput />);
  await act(async () => host.querySelector<HTMLButtonElement>("button[aria-label='Select date']")!.click());
  await settle();
  expect(document.activeElement).toBe(dayButton("2026-06-12"));
});

test("with nothing selected, focus still lands in the grid", async () => {
  const host = await render(<DatePickerDemo />);
  await act(async () => host.querySelector<HTMLButtonElement>("button")!.click());
  await settle();
  expect(document.querySelector("[role=grid]")?.contains(document.activeElement)).toBe(true);
});

test("only a whole, real date selects anything; partial and impossible dates leave the calendar alone", async () => {
  const host = await render(<DatePickerInput />);
  const input = host.querySelector<HTMLInputElement>("input")!;
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!;
  const shown = async (text: string) => {
    await act(async () => {
      setter.call(input, text);
      input.dispatchEvent(new Event("input", { bubbles: true }));
    });
    await act(async () => host.querySelector<HTMLButtonElement>("button[aria-label='Select date']")!.click());
    await settle();
    const result = {
      month: document.querySelector("[role=grid]")?.getAttribute("aria-label"),
      day: document.querySelector("[data-selected-single=true]")?.closest("td")?.getAttribute("data-day") ?? null,
    };
    await act(async () => document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })));
    await settle();
    return result;
  };

  // Typed on the way to a full date, or impossible: nothing selected, the month stays put.
  for (const text of ["2026", "2026-0", "2026-07", "2026-02-31", "12345", "13/1/2026", "Feb 30, 2026"]) {
    expect(await shown(text), text).toEqual({ month: "June 2026", day: null });
  }
  // Whole dates in the forms the field accepts.
  expect(await shown("2026-07-04")).toEqual({ month: "July 2026", day: "2026-07-04" });
  expect(await shown("7/4/2026")).toEqual({ month: "July 2026", day: "2026-07-04" });
  expect(await shown("Sep 9, 2026")).toEqual({ month: "September 2026", day: "2026-09-09" });
  expect(await shown("4 July 2026")).toEqual({ month: "July 2026", day: "2026-07-04" });
}, 20_000);
