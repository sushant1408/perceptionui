// @vitest-environment happy-dom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test } from "vitest";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "./accordion";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

afterEach(() => {
  document.body.innerHTML = "";
});

async function mount(multiple = false) {
  const host = document.body.appendChild(document.createElement("div"));
  await act(async () =>
    createRoot(host).render(
      <Accordion multiple={multiple}>
        <AccordionItem value="shipping">
          <AccordionTrigger>Shipping</AccordionTrigger>
          <AccordionContent>Orders ship within 2 business days.</AccordionContent>
        </AccordionItem>
        <AccordionItem value="premium" disabled>
          <AccordionTrigger>Premium</AccordionTrigger>
          <AccordionContent>Upgrade to see this.</AccordionContent>
        </AccordionItem>
        <AccordionItem value="returns">
          <AccordionTrigger>Returns</AccordionTrigger>
          <AccordionContent>Within 30 days.</AccordionContent>
        </AccordionItem>
      </Accordion>,
    ),
  );
  const triggers = [...host.querySelectorAll<HTMLButtonElement>('[data-slot="accordion-trigger"]')];
  const open = () => triggers.map((t) => t.getAttribute("aria-expanded") === "true");
  return { host, triggers, open };
}

test("triggers are buttons in headings, so Enter and Space toggle an item; only one is open unless multiple", async () => {
  const single = await mount();
  expect(single.triggers.every((t) => t.tagName === "BUTTON" && t.parentElement?.tagName === "H3")).toBe(true);
  await act(async () => single.triggers[0].click());
  await act(async () => single.triggers[2].click());
  expect(single.open()).toEqual([false, false, true]);
  document.body.innerHTML = "";
  const many = await mount(true);
  await act(async () => many.triggers[0].click());
  await act(async () => many.triggers[2].click());
  expect(many.open()).toEqual([true, false, true]);
});

test("a disabled item can't be opened", async () => {
  const { triggers, open } = await mount();
  await act(async () => triggers[1].click());
  expect(open()[1]).toBe(false);
});

test("a closed answer is hidden until found, so the browser's find can open it", async () => {
  const { host } = await mount();
  const panels = [...host.querySelectorAll('[data-slot="accordion-content"]')];
  expect(panels.map((p) => p.getAttribute("hidden"))).toEqual(["until-found", "until-found", "until-found"]);
  expect(panels[2].textContent).toBe("Within 30 days.");
});

test("the browser's find never opens a disabled item", async () => {
  const { host, triggers, open } = await mount();
  const panel = host.querySelectorAll('[data-slot="accordion-content"]')[1];
  await act(async () => {
    panel.dispatchEvent(new Event("beforematch", { bubbles: true }));
    await new Promise((r) => setTimeout(r, 50));
  });
  expect(open()[1]).toBe(false);
  expect(triggers[1].hasAttribute("disabled")).toBe(true);
});

test("the browser's find never opens an item when the whole accordion is disabled", async () => {
  const host = document.body.appendChild(document.createElement("div"));
  await act(async () =>
    createRoot(host).render(
      <Accordion disabled>
        <AccordionItem value="a">
          <AccordionTrigger>A</AccordionTrigger>
          <AccordionContent>Gated answer</AccordionContent>
        </AccordionItem>
      </Accordion>,
    ),
  );
  const panel = host.querySelector('[data-slot="accordion-content"]')!;
  await act(async () => {
    panel.dispatchEvent(new Event("beforematch", { bubbles: true }));
    await new Promise((r) => setTimeout(r, 50));
  });
  expect(host.querySelector('[data-slot="accordion-trigger"]')?.getAttribute("aria-expanded")).toBe("false");
});
