// @vitest-environment happy-dom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test } from "vitest";
import InputGroupTooltip from "@/registry/perception/examples/input-group-tooltip";
import TooltipDisabled from "@/registry/perception/examples/tooltip-disabled";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

afterEach(() => {
  document.body.innerHTML = "";
});

async function render(node: React.ReactNode) {
  const host = document.body.appendChild(document.createElement("div"));
  await act(async () => createRoot(host).render(node));
  return host;
}

/** The text an element's aria-describedby points at. */
const description = (element: Element | null) =>
  (element?.getAttribute("aria-describedby") ?? "")
    .split(" ")
    .map((id) => (id ? document.getElementById(id)?.textContent ?? "" : ""))
    .join(" ")
    .trim();

// Tooltips are visual only (Base UI sets no aria-describedby), so a reason that matters must
// also be in the page as text that the focused element points to.
test("the disabled button's reason reaches screen readers", async () => {
  const host = await render(<TooltipDisabled />);
  expect(description(host.querySelector("span[tabindex='0']"))).toBe("Add a title before publishing");
});

test("the info tooltip's text describes the input it explains", async () => {
  const host = await render(<InputGroupTooltip />);
  expect(description(host.querySelector("input"))).toContain("Shown on your public profile");
});
