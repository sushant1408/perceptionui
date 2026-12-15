// @vitest-environment happy-dom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, expect, test } from "vitest";
import { expectPopupLook } from "../../popup-look";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "./hover-card";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const roots: Root[] = [];

afterEach(async () => {
  await act(async () => roots.splice(0).forEach((root) => root.unmount()));
  document.body.innerHTML = "";
});

async function mount(node: React.ReactNode) {
  const host = document.body.appendChild(document.createElement("div"));
  const root = createRoot(host);
  roots.push(root);
  await act(async () => root.render(node));
  return host;
}

test("the card uses the popup look, 16rem wide with 16px padding", async () => {
  await mount(
    <HoverCard defaultOpen>
      <HoverCardTrigger href="https://perceptionui.dev">@perception-labs</HoverCardTrigger>
      <HoverCardContent>Components that refuse to be boring.</HoverCardContent>
    </HoverCard>,
  );
  const card = document.querySelector('[data-slot="hover-card-content"]') as Element;
  expectPopupLook(card, { padding: "p-4" });
  expect(card.getAttribute("class")).toContain("w-64");
});

test("the trigger is a link that works without hover", async () => {
  const host = await mount(
    <HoverCard>
      <HoverCardTrigger href="https://perceptionui.dev">@perception-labs</HoverCardTrigger>
      <HoverCardContent>Components that refuse to be boring.</HoverCardContent>
    </HoverCard>,
  );
  const trigger = host.querySelector('[data-slot="hover-card-trigger"]');
  expect(trigger?.tagName).toBe("A");
  expect(trigger?.getAttribute("href")).toBe("https://perceptionui.dev");
});
