// @vitest-environment happy-dom
import { Clipboard } from "lucide-react";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { CopyButton } from "./copy-button";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let host: HTMLDivElement;
let root: Root;
let writeText: ReturnType<typeof vi.fn>;
beforeEach(() => {
  vi.useFakeTimers();
  writeText = vi.fn(() => Promise.resolve());
  Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
  vi.useRealTimers();
});

const button = () => host.querySelector<HTMLButtonElement>('[data-slot="copy-button"]')!;
const click = async () => {
  await act(async () => {
    button().click();
    await Promise.resolve();
    await Promise.resolve();
  });
};

test("an icon button named Copy, with both icons mounted so they can cross-fade", () => {
  act(() => root.render(<CopyButton value="npm i perceptionui" />));
  expect(button().getAttribute("aria-label")).toBe("Copy");
  expect(button().getAttribute("data-size")).toBe("icon");
  expect(button().querySelector('[data-slot="copy-button-copy"]')).not.toBeNull();
  expect(button().querySelector('[data-slot="copy-button-copied"]')).not.toBeNull();
  // Icon-swap classes: both stacked, the copied icon hidden until data-copied.
  expect(button().querySelector('[data-slot="copy-button-copied"]')?.getAttribute("class")).toContain("opacity-0");
  expect(button().querySelector('[data-slot="copy-button-copied"]')?.getAttribute("class")).toContain("motion-reduce:transition-none");
});

test("clicking copies the value, marks the button copied and says so, then resets after the timeout", async () => {
  const onCopy = vi.fn();
  act(() => root.render(<CopyButton value="npm i perceptionui" onCopy={onCopy} timeout={1000} />));
  await click();
  expect(writeText).toHaveBeenCalledWith("npm i perceptionui");
  expect(onCopy).toHaveBeenCalledWith("npm i perceptionui");
  expect(button().hasAttribute("data-copied")).toBe(true);
  expect(host.querySelector('[aria-live="polite"]')?.textContent).toBe("Copied");
  act(() => vi.advanceTimersByTime(1000));
  expect(button().hasAttribute("data-copied")).toBe(false);
  expect(host.querySelector('[aria-live="polite"]')?.textContent).toBe("");
});

test("a value function is read at click time", async () => {
  let n = 0;
  act(() => root.render(<CopyButton value={() => `call ${++n}`} />));
  await click();
  expect(writeText).toHaveBeenCalledWith("call 1");
});

test("with a label, the icon swaps and the label stays; its name is the label", () => {
  act(() => root.render(<CopyButton value="x">Copy link</CopyButton>));
  expect(button().getAttribute("aria-label")).toBeNull();
  expect(button().getAttribute("data-size")).toBe("default");
  expect(button().textContent).toContain("Copy link");
  expect(button().querySelector('[data-slot="copy-button-copy"]')).not.toBeNull();
});

test("icon={false} is a text button whose label cross-fades to the copied label", async () => {
  act(() => root.render(<CopyButton value="x" icon={false}>Copy</CopyButton>));
  expect(button().querySelector('[data-slot="copy-button-copy"]')).toBeNull();
  const copiedLabel = button().querySelector('[data-slot="copy-button-copied-label"]')!;
  expect(copiedLabel.textContent).toBe("Copied");
  expect(copiedLabel.getAttribute("aria-hidden")).toBe("true");
  await click();
  expect(copiedLabel.getAttribute("aria-hidden")).toBeNull();
  expect(button().querySelector('[data-slot="copy-button-label"]')?.getAttribute("aria-hidden")).toBe("true");
});

test("custom icons replace the defaults", () => {
  act(() => root.render(<CopyButton value="x" icon={<Clipboard data-testid="mine" />} />));
  expect(button().querySelector('[data-testid="mine"]')).not.toBeNull();
});

test("a refused clipboard claims nothing and reports the error", async () => {
  writeText.mockImplementation(() => Promise.reject(new Error("denied")));
  const onCopyError = vi.fn();
  act(() => root.render(<CopyButton value="x" onCopyError={onCopyError} />));
  await click();
  expect(button().hasAttribute("data-copied")).toBe(false);
  expect(onCopyError).toHaveBeenCalled();
});

test("variant and size pass through to Button", () => {
  act(() => root.render(<CopyButton value="x" variant="outline" size="icon-xs" />));
  expect(button().getAttribute("data-variant")).toBe("outline");
  expect(button().getAttribute("data-size")).toBe("icon-xs");
});

test('iconPosition="end" puts the icon after the label', () => {
  act(() => root.render(<CopyButton value="x" iconPosition="end">Copy</CopyButton>));
  const kids = [...button().childNodes];
  const icon = kids.findIndex((node) => (node as Element).querySelector?.('[data-slot="copy-button-copy"]'));
  const label = kids.findIndex((node) => node.textContent === "Copy");
  expect(icon).toBeGreaterThan(label);
});
