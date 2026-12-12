// @vitest-environment happy-dom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test, vi } from "vitest";
import { Button } from "./button";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

afterEach(() => {
  document.body.innerHTML = "";
});

async function render(node: React.ReactNode) {
  const host = document.body.appendChild(document.createElement("div"));
  await act(async () => createRoot(host).render(node));
  return host;
}

test("renders as a link with nativeButton off", async () => {
  const host = await render(
    <Button render={<a href="https://example.com/docs" />} nativeButton={false}>
      Read the docs
    </Button>,
  );
  const link = host.querySelector("a");
  expect(link?.getAttribute("href")).toBe("https://example.com/docs");
  expect(link?.getAttribute("data-slot")).toBe("button");
  expect(link?.className).toContain("bg-primary");
});

test("a disabled button ignores clicks", async () => {
  const onClick = vi.fn();
  const host = await render(
    <Button disabled onClick={onClick}>
      Save
    </Button>,
  );
  const button = host.querySelector("button")!;
  await act(async () => button.click());
  expect(onClick).not.toHaveBeenCalled();
  expect(button.hasAttribute("data-disabled")).toBe(true);
});

test("the link example stays a link: no button role", async () => {
  const { default: ButtonLink } = await import("@/registry/perception/examples/button-link");
  const host = await render(<ButtonLink />);
  const link = host.querySelector("a")!;
  expect(link.getAttribute("role")).toBeNull();
  expect(link.className).toContain("border-input");
});
