// @vitest-environment happy-dom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test, vi } from "vitest";
import { Avatar, AvatarFallback, AvatarImage } from "./avatar";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

afterEach(() => {
  document.body.innerHTML = "";
  vi.useRealTimers();
});

async function render(node: React.ReactNode) {
  const host = document.body.appendChild(document.createElement("div"));
  await act(async () => createRoot(host).render(node));
  return host;
}

test("with no image the fallback shows", async () => {
  const host = await render(
    <Avatar>
      <AvatarFallback>AL</AvatarFallback>
    </Avatar>,
  );
  expect(host.querySelector('[data-slot="avatar-fallback"]')?.textContent).toBe("AL");
  expect(host.querySelector("img")).toBeNull();
});

test("an image that has not loaded shows the fallback, never an img", async () => {
  const host = await render(
    <Avatar>
      <AvatarImage src="https://example.invalid/missing.jpg" alt="Ana Lima" />
      <AvatarFallback>AL</AvatarFallback>
    </Avatar>,
  );
  expect(host.querySelector('[data-slot="avatar-fallback"]')?.textContent).toBe("AL");
  expect(host.querySelector("img")).toBeNull();
});

test("the fallback waits its delay before showing", async () => {
  vi.useFakeTimers();
  const host = await render(
    <Avatar>
      <AvatarImage src="https://example.invalid/slow.jpg" alt="Ana Lima" />
      <AvatarFallback delay={600}>AL</AvatarFallback>
    </Avatar>,
  );
  expect(host.querySelector('[data-slot="avatar-fallback"]')).toBeNull();
  await act(async () => vi.advanceTimersByTime(600));
  expect(host.querySelector('[data-slot="avatar-fallback"]')?.textContent).toBe("AL");
});
