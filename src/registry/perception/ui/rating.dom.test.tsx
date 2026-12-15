// @vitest-environment happy-dom
import { Form } from "@base-ui/react/form";
import { act, useState } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, onTestFinished, test } from "vitest";
import { Field, FieldLabel } from "./field";
import { Rating } from "./rating";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

afterEach(() => {
  document.body.innerHTML = "";
});

async function render(node: React.ReactNode) {
  const host = document.body.appendChild(document.createElement("div"));
  await act(async () => createRoot(host).render(node));
  return host;
}

const radios = (host: HTMLElement) => [...host.querySelectorAll<HTMLElement>("[role=radio]")];
const checked = (host: HTMLElement) => radios(host).find((radio) => radio.getAttribute("aria-checked") === "true");
const key = (target: HTMLElement, name: string) =>
  act(async () => {
    target.dispatchEvent(new KeyboardEvent("keydown", { key: name, bubbles: true }));
  });

/** Lays the stars out 24px apart and 20px wide, since happy-dom has no layout. */
function layOutStars() {
  const original = Element.prototype.getBoundingClientRect;
  Element.prototype.getBoundingClientRect = function (this: Element) {
    const index = this.getAttribute("data-slot") === "rating-star" ? Number(this.getAttribute("data-index")) : -1;
    if (index < 0) return original.call(this);
    return { left: index * 24, right: index * 24 + 20, width: 20, top: 0, bottom: 20, height: 20, x: index * 24, y: 0, toJSON() {} } as DOMRect;
  };
  onTestFinished(() => {
    Element.prototype.getBoundingClientRect = original;
  });
}

const press = (row: HTMLElement, clientX: number) =>
  act(async () => {
    row.dispatchEvent(new PointerEvent("pointerdown", { clientX, clientY: 10, pointerId: 1, pointerType: "mouse", bubbles: true }));
    row.dispatchEvent(new PointerEvent("pointerup", { clientX, clientY: 10, pointerId: 1, pointerType: "mouse", bubbles: true }));
  });

test("it is a radio group with one radio per step", async () => {
  const host = await render(<Rating defaultValue={3} aria-label="Rate this template" />);
  expect(host.querySelector("[role=radiogroup]")?.getAttribute("aria-label")).toBe("Rate this template");
  expect(radios(host)).toHaveLength(5);
  expect(checked(host)?.getAttribute("aria-label")).toBe("3 stars");
  document.body.innerHTML = "";
  expect(radios(await render(<Rating defaultValue={3} precision={0.5} aria-label="Rate" />))).toHaveLength(10);
});

test("arrow keys change the value and onValueChange reports it", async () => {
  const seen: (number | null)[] = [];
  const host = await render(<Rating defaultValue={3} aria-label="Rate" onValueChange={(value) => seen.push(value)} />);
  checked(host)!.focus();
  await key(checked(host)!, "ArrowRight");
  expect(checked(host)?.getAttribute("aria-label")).toBe("4 stars");
  expect(seen.at(-1)).toBe(4);
});

test("clicking the current value clears it unless required", async () => {
  layOutStars();
  const seen: (number | null)[] = [];
  const host = await render(<Rating defaultValue={3} aria-label="Rate" onValueChange={(value) => seen.push(value)} />);
  const row = host.querySelector<HTMLElement>("[data-slot=rating-stars]")!;
  await press(row, 2 * 24 + 15);
  expect(seen.at(-1)).toBeNull();
  expect(checked(host)).toBeUndefined();

  document.body.innerHTML = "";
  const kept = await render(<Rating defaultValue={3} required aria-label="Rate" />);
  await press(kept.querySelector<HTMLElement>("[data-slot=rating-stars]")!, 2 * 24 + 15);
  expect(checked(kept)?.getAttribute("aria-label")).toBe("3 stars");
});

test("a value off the steps checks the nearest step", async () => {
  const host = await render(<Rating value={3.3} precision={0.5} aria-label="Rate" />);
  expect(checked(host)?.getAttribute("aria-label")).toBe("3.5 stars");
});

test("the left half of a star picks the half step", async () => {
  layOutStars();
  function Controlled() {
    const [value, setValue] = useState<number | null>(null);
    return <Rating value={value} onValueChange={setValue} precision={0.5} aria-label="Rate" />;
  }
  const host = await render(<Controlled />);
  await press(host.querySelector<HTMLElement>("[data-slot=rating-stars]")!, 2 * 24 + 5);
  expect(checked(host)?.getAttribute("aria-label")).toBe("2.5 stars");
  await press(host.querySelector<HTMLElement>("[data-slot=rating-stars]")!, 3 * 24 + 15);
  expect(checked(host)?.getAttribute("aria-label")).toBe("4 stars");
});

test("inside a Field it is labelled by the FieldLabel and required blocks submit", async () => {
  let submitted = false;
  const host = await render(
    <Form onFormSubmit={() => (submitted = true)}>
      <Field name="score">
        <FieldLabel>How was onboarding?</FieldLabel>
        <Rating required name="score" />
      </Field>
      <button type="submit">Send</button>
    </Form>,
  );
  const group = host.querySelector("[role=radiogroup]")!;
  const label = host.querySelector("label")!;
  expect(group.getAttribute("aria-labelledby")).toBe(label.id);
  await act(async () => host.querySelector("button")!.click());
  expect(submitted).toBe(false);
});

test("inside a Field every hidden radio has its own id, and clicking the label picks nothing", async () => {
  const seen: (number | null)[] = [];
  const host = await render(
    <Field name="score">
      <FieldLabel>How was onboarding?</FieldLabel>
      <Rating name="score" onValueChange={(value) => seen.push(value)} />
    </Field>,
  );
  const ids = [...host.querySelectorAll("input[type=radio]")].map((input) => input.id);
  expect(ids).toHaveLength(5);
  expect(new Set(ids).size).toBe(5);
  await act(async () => host.querySelector("label")!.click());
  expect(seen).toEqual([]);
  expect(checked(host)).toBeUndefined();
});

test("a pointer pick moves focus to the picked radio, so arrow keys carry on from it", async () => {
  layOutStars();
  const host = await render(<Rating defaultValue={1} aria-label="Rate" />);
  await press(host.querySelector<HTMLElement>("[data-slot=rating-stars]")!, 2 * 24 + 15);
  expect(document.activeElement?.getAttribute("aria-label")).toBe("3 stars");
  await key(document.activeElement as HTMLElement, "ArrowRight");
  expect(checked(host)?.getAttribute("aria-label")).toBe("4 stars");

  // Clearing keeps focus in the group without checking anything again.
  await press(host.querySelector<HTMLElement>("[data-slot=rating-stars]")!, 3 * 24 + 15);
  expect(checked(host)).toBeUndefined();
  expect(host.querySelector("[role=radiogroup]")!.contains(document.activeElement)).toBe(true);
});

test("a press still reaches the browser as a mouse press, so a click shows no focus ring", async () => {
  layOutStars();
  const host = await render(<Rating defaultValue={1} aria-label="Rate" />);
  const row = host.querySelector<HTMLElement>("[data-slot=rating-stars]")!;
  const down = new PointerEvent("pointerdown", { clientX: 15, clientY: 10, pointerId: 1, pointerType: "mouse", bubbles: true, cancelable: true });
  const mouse = new MouseEvent("mousedown", { clientX: 15, clientY: 10, bubbles: true, cancelable: true });
  await act(async () => {
    row.dispatchEvent(down);
    row.dispatchEvent(mouse);
  });
  // Cancelling pointerdown would swallow the mousedown that tells the browser this was a pointer.
  expect(down.defaultPrevented).toBe(false);
  // Cancelling mousedown keeps it from pulling focus off the radio just picked.
  expect(mouse.defaultPrevented).toBe(true);
});

test("a tap that clears stays cleared when the finger moves a little, and a drag reports each step once", async () => {
  layOutStars();
  const seen: (number | null)[] = [];
  const host = await render(<Rating defaultValue={3} aria-label="Rate" onValueChange={(value) => seen.push(value)} />);
  const row = host.querySelector<HTMLElement>("[data-slot=rating-stars]")!;
  const event = (type: string, clientX: number) =>
    new PointerEvent(type, { clientX, clientY: 10, pointerId: 1, pointerType: "touch", bubbles: true });
  await act(async () => {
    row.dispatchEvent(event("pointerdown", 2 * 24 + 10));
    row.dispatchEvent(event("pointermove", 2 * 24 + 12));
    row.dispatchEvent(event("pointermove", 2 * 24 + 14));
    row.dispatchEvent(event("pointerup", 2 * 24 + 14));
  });
  expect(checked(host)).toBeUndefined();
  expect(seen).toEqual([null]);

  await act(async () => {
    row.dispatchEvent(event("pointerdown", 10));
    row.dispatchEvent(event("pointermove", 24 + 10));
    row.dispatchEvent(event("pointermove", 24 + 12));
    row.dispatchEvent(event("pointerup", 24 + 12));
  });
  expect(seen).toEqual([null, 1, 2]);
});
