// @vitest-environment happy-dom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test } from "vitest";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "./alert-dialog";
import { Dialog, DialogContent, DialogTitle } from "./dialog";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

afterEach(() => {
  document.body.innerHTML = "";
});

HTMLElement.prototype.getBoundingClientRect = function () {
  return { x: 40, y: 40, left: 40, top: 40, right: 140, bottom: 80, width: 100, height: 40, toJSON() {} } as DOMRect;
};

async function render(node: React.ReactNode) {
  const host = document.body.appendChild(document.createElement("div"));
  await act(async () => createRoot(host).render(node));
  return host;
}

function Confirm() {
  return (
    <AlertDialog>
      <AlertDialogTrigger>Delete project</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogTitle>Delete project?</AlertDialogTitle>
        <AlertDialogDescription>Its 214 files are removed for everyone.</AlertDialogDescription>
        <AlertDialogCancel>Cancel</AlertDialogCancel>
        <AlertDialogAction variant="destructive">Delete project</AlertDialogAction>
      </AlertDialogContent>
    </AlertDialog>
  );
}

const button = (text: string) => [...document.querySelectorAll("button")].find((b) => b.textContent === text);

test("the surface and motion match the Dialog's", async () => {
  await render(
    <Dialog defaultOpen>
      <DialogContent showCloseButton={false}>
        <DialogTitle>Rename</DialogTitle>
      </DialogContent>
    </Dialog>,
  );
  const dialog = {
    backdrop: document.querySelector('[data-slot="dialog-backdrop"]')?.className,
    surface: document.querySelector('[data-slot="dialog-content"] .morph-surface')?.className,
    depth: document.querySelector('[data-slot="dialog-content"] > [aria-hidden]')?.className,
  };
  document.body.innerHTML = "";
  await render(
    <AlertDialog defaultOpen>
      <AlertDialogContent>
        <AlertDialogTitle>Delete?</AlertDialogTitle>
      </AlertDialogContent>
    </AlertDialog>,
  );
  expect(document.querySelector('[data-slot="alert-dialog-backdrop"]')?.className).toBe(dialog.backdrop);
  expect(document.querySelector('[data-slot="alert-dialog-content"] .morph-surface')?.className).toBe(dialog.surface);
  expect(document.querySelector('[data-slot="alert-dialog-content"] > [aria-hidden]')?.className).toBe(dialog.depth);
  expect(document.querySelector('[data-slot="alert-dialog-content"]')?.className).toContain("morph");
});

test("it is an alertdialog named by its title and described by its description", async () => {
  await render(<Confirm />);
  await act(async () => button("Delete project")?.click());
  const popup = document.querySelector('[role="alertdialog"]');
  expect(popup).not.toBeNull();
  expect(document.getElementById(popup?.getAttribute("aria-labelledby") ?? "")?.textContent).toBe("Delete project?");
  expect(document.getElementById(popup?.getAttribute("aria-describedby") ?? "")?.textContent).toContain("214 files");
  expect(popup?.getAttribute("data-morph")).toBe("trigger");
});

test("an outside click leaves it open and Escape closes it", async () => {
  await render(<Confirm />);
  await act(async () => button("Delete project")?.click());
  const backdrop = document.querySelector('[data-slot="alert-dialog-backdrop"]') as HTMLElement;
  await act(async () => {
    backdrop.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
    backdrop.dispatchEvent(new MouseEvent("mousedown", { bubbles: true }));
    backdrop.click();
  });
  expect(document.querySelector('[role="alertdialog"]')).not.toBeNull();
  await act(async () => {
    document.activeElement?.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
  });
  expect(document.querySelector('[role="alertdialog"]')).toBeNull();
});

test("Cancel closes and focus returns to the trigger", async () => {
  await render(<Confirm />);
  const trigger = button("Delete project");
  await act(async () => trigger?.click());
  await act(async () => button("Cancel")?.click());
  expect(document.querySelector('[role="alertdialog"]')).toBeNull();
  expect(document.activeElement).toBe(trigger);
});

test("Action closes the dialog after its click", async () => {
  await render(<Confirm />);
  await act(async () => button("Delete project")?.click());
  const action = document.querySelector('[data-slot="alert-dialog-action"]') as HTMLElement;
  await act(async () => action.click());
  expect(document.querySelector('[role="alertdialog"]')).toBeNull();
});

test("Cancel is an outline Button and Action takes Button's variant", async () => {
  await render(<Confirm />);
  await act(async () => button("Delete project")?.click());
  expect(button("Cancel")?.getAttribute("data-variant")).toBe("outline");
  const actions = [...document.querySelectorAll('[data-slot="alert-dialog-action"]')];
  expect(actions[0]?.getAttribute("data-variant")).toBe("destructive");
});
