// @vitest-environment happy-dom
import { act, useState } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test } from "vitest";
import { Dialog, DialogClose, DialogContent, DialogTitle, DialogTrigger } from "./dialog";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

afterEach(() => {
  document.body.innerHTML = "";
});

// Happy-dom has no layout, so every rect is 0x0; give the trigger a real size to grow from.
HTMLElement.prototype.getBoundingClientRect = function () {
  return { x: 40, y: 40, left: 40, top: 40, right: 140, bottom: 80, width: 100, height: 40, toJSON() {} } as DOMRect;
};

/** A card with its own Delete action inside the dialog; deleting removes the card, trigger and all. */
function DeletableCard() {
  const [deleted, setDeleted] = useState(false);
  return (
    <Dialog>
      {!deleted && <DialogTrigger>Card</DialogTrigger>}
      <DialogContent>
        <DialogTitle>Delete the card?</DialogTitle>
        <DialogClose onClick={() => setDeleted(true)}>Delete</DialogClose>
      </DialogContent>
    </Dialog>
  );
}

async function click(element: Element | null) {
  await act(async () => {
    (element as HTMLElement).click();
  });
}

test("a trigger deleted from inside the dialog makes it fade out, not shrink into the empty spot", async () => {
  const host = document.body.appendChild(document.createElement("div"));
  await act(async () => createRoot(host).render(<DeletableCard />));

  await click(host.querySelector("button"));
  const popup = document.querySelector('[data-slot="dialog-content"]');
  expect(popup?.getAttribute("data-morph")).toBe("trigger");

  // Happy-dom has no CSS animations, so Base UI unmounts the popup at once: watch how it leaves.
  const seen: (string | null)[] = [];
  const observer = new MutationObserver((records) =>
    records.forEach((record) => seen.push((record.target as Element).getAttribute("data-morph"))),
  );
  observer.observe(popup as Element, { attributeFilter: ["data-morph"] });
  await click([...document.querySelectorAll("button")].find((b) => b.textContent === "Delete") ?? null);
  seen.push(...observer.takeRecords().map((record) => (record.target as Element).getAttribute("data-morph")));
  observer.disconnect();

  expect(seen).toContain("none");
});

async function openWith(size: "sm" | "default" | "lg", className: string) {
  const host = document.createElement("div");
  document.body.append(host);
  await act(async () => {
    createRoot(host).render(
      <Dialog defaultOpen>
        <DialogContent size={size} className={className}>
          <DialogTitle>Sized</DialogTitle>
        </DialogContent>
      </Dialog>,
    );
  });
  const classes = document.querySelector('[data-slot="dialog-content"]')?.getAttribute("class") ?? "";
  return classes.split(/\s+/).filter((name) => /(^|:)w-/.test(name));
}

test("a width in className replaces the size's width, whatever the size", async () => {
  for (const size of ["sm", "default", "lg"] as const) {
    expect(await openWith(size, "w-[50rem]"), size).toEqual(["w-[50rem]"]);
    document.body.innerHTML = "";
  }
});

test("each size has its own width when className sets none", async () => {
  expect(await openWith("sm", "")).toEqual(["w-[min(24rem,calc(100vw-2rem))]"]);
  document.body.innerHTML = "";
  expect(await openWith("lg", "")).toEqual(["w-[min(36rem,calc(100vw-2rem))]"]);
});
