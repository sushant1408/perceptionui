// @vitest-environment happy-dom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test } from "vitest";
import { AccentProvider, AccentSwatches } from "@/components/home/accent";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

afterEach(() => {
  document.body.innerHTML = "";
});

async function mount() {
  const host = document.createElement("div");
  document.body.append(host);
  await act(async () =>
    createRoot(host).render(
      <AccentProvider>
        <AccentSwatches />
      </AccentProvider>,
    ),
  );
  return host;
}

const checked = (host: HTMLElement) => host.querySelector('[role=radio][aria-checked="true"]')?.getAttribute("aria-label");

test("the page starts in Acid and changes nothing until a color is picked", async () => {
  const host = await mount();
  expect(host.querySelectorAll("[role=radio]")).toHaveLength(5);
  expect(checked(host)).toBe("Acid");
  expect(host.querySelector("style")).toBeNull();
});

test("picking a color recolors the page", async () => {
  const host = await mount();
  const vermilion = host.querySelector<HTMLButtonElement>('[aria-label="Vermilion"]')!;
  await act(async () => vermilion.click());
  expect(checked(host)).toBe("Vermilion");
  expect(host.querySelector("style")?.textContent).toContain("--primary:oklch(0.72 0.19 33)");
});

test("arrow keys move the choice, and focus with it", async () => {
  const host = await mount();
  const group = host.querySelector("[role=radiogroup]")!;
  await act(async () => group.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true })));
  expect(checked(host)).toBe("Mint");
  expect(document.activeElement?.getAttribute("aria-label")).toBe("Mint");
});
