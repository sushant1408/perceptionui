// @vitest-environment happy-dom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, expect, test } from "vitest";
import { Dialog, DialogContent, DialogTitle } from "@/registry/perception/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/registry/perception/ui/select";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const roots: Root[] = [];
afterEach(async () => {
  await act(async () => roots.splice(0).forEach((root) => root.unmount()));
  document.body.innerHTML = "";
});

const wait = (ms: number) => act(async () => new Promise((resolve) => setTimeout(resolve, ms)));
const roles = [{ value: "editor", label: "Editor" }, { value: "viewer", label: "Viewer" }];

test("Escape in a Select inside a Dialog closes only the Select", async () => {
  const host = document.body.appendChild(document.createElement("div"));
  const root = createRoot(host);
  roots.push(root);
  await act(async () =>
    root.render(
      <Dialog defaultOpen>
        <DialogContent>
          <DialogTitle>Invite</DialogTitle>
          <Select items={roles} defaultValue="editor">
            <SelectTrigger aria-label="Role">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {roles.map((role) => (
                <SelectItem key={role.value} value={role.value}>
                  {role.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </DialogContent>
      </Dialog>,
    ),
  );
  await wait(50);
  const trigger = document.querySelector<HTMLElement>("[data-slot=select-trigger]")!;
  await act(async () => {
    trigger.focus();
    trigger.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }));
    trigger.dispatchEvent(new MouseEvent("click", { bubbles: true, detail: 0 }));
  });
  await wait(50);
  expect(trigger.getAttribute("aria-expanded")).toBe("true");
  const active = document.activeElement ?? document.body;
  await act(async () => {
    active.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
  });
  await wait(50);
  expect(trigger.getAttribute("aria-expanded")).toBe("false");
  expect(document.querySelector("[role=dialog]")).not.toBeNull();
});
