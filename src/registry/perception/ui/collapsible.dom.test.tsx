// @vitest-environment happy-dom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test } from "vitest";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "./collapsible";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

afterEach(() => {
  document.body.innerHTML = "";
});

async function mount() {
  const host = document.body.appendChild(document.createElement("div"));
  await act(async () =>
    createRoot(host).render(
      <Collapsible>
        <CollapsibleTrigger>Show details</CollapsibleTrigger>
        <CollapsibleContent>Shipping address</CollapsibleContent>
      </Collapsible>,
    ),
  );
  const trigger = host.querySelector("button")!;
  const panel = () => host.querySelector('[data-slot="collapsible-content"]');
  return { trigger, panel };
}

test("the trigger toggles the panel and reports it", async () => {
  const { trigger, panel } = await mount();
  expect(trigger.getAttribute("aria-expanded")).toBe("false");
  await act(async () => trigger.click());
  expect(trigger.getAttribute("aria-expanded")).toBe("true");
  expect(trigger.getAttribute("aria-controls")).toBe(panel()?.id);
  expect(panel()?.textContent).toBe("Shipping address");
});

test("a closed panel is hidden until found, so the browser's find can open it", async () => {
  const { panel } = await mount();
  expect(panel()?.getAttribute("hidden")).toBe("until-found");
  expect(panel()?.textContent).toBe("Shipping address");
});

test("the trigger's own button has the Bloom ring", async () => {
  const { trigger } = await mount();
  const classes = (trigger.getAttribute("class") ?? "").split(" ");
  for (const name of ["outline-1", "-outline-offset-1", "outline-transparent", "focus-visible:outline-ring", "focus-visible:ring-2", "focus-visible:ring-ring/20"]) {
    expect(classes, name).toContain(name);
  }
});

test("the browser's find never opens a disabled collapsible", async () => {
  const host = document.body.appendChild(document.createElement("div"));
  await act(async () =>
    createRoot(host).render(
      <Collapsible disabled>
        <CollapsibleTrigger>Show details</CollapsibleTrigger>
        <CollapsibleContent>Gated details</CollapsibleContent>
      </Collapsible>,
    ),
  );
  const panel = host.querySelector('[data-slot="collapsible-content"]')!;
  await act(async () => {
    panel.dispatchEvent(new Event("beforematch", { bubbles: true }));
    await new Promise((r) => setTimeout(r, 50));
  });
  expect(host.querySelector("button")?.getAttribute("aria-expanded")).toBe("false");
});
