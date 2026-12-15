"use client";

import { useRef, useState, type FormEvent } from "react";
import { Button } from "@/registry/perception/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/registry/perception/ui/dialog";
import { Field, FieldError, FieldLabel } from "@/registry/perception/ui/field";
import { Input } from "@/registry/perception/ui/input";
import { unless } from "./code";
import type { ControlsDef } from "./types";

type PlaygroundProps = { size: "sm" | "default" | "lg"; showCloseButton: boolean; dismissible: boolean };

/**
 * The Dialog demo with the Customize panel's values applied. At defaults it renders exactly
 * `dialog-demo.tsx` (a test holds them together); the Code tab always shows that file.
 */
function DialogPlayground({ size, showCloseButton, dismissible }: PlaygroundProps) {
  const input = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("Quarterly retention analysis");
  const [error, setError] = useState(false);

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = String(new FormData(event.currentTarget).get("name") ?? "").trim();
    setError(!next);
    if (!next) return input.current?.focus();
    setName(next);
    setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen} disablePointerDismissal={!dismissible || undefined}>
      <DialogTrigger render={<Button />}>Rename project</DialogTrigger>
      <DialogContent
        size={size === "default" ? undefined : size}
        showCloseButton={showCloseButton ? undefined : false}
        initialFocus={() => {
          // Select the current name so it can be retyped. On touch, focus the dialog itself
          // instead: focusing the field would pop the keyboard over it uninvited.
          if (!window.matchMedia("(pointer: fine)").matches) return input.current?.closest<HTMLElement>("[role=dialog]");
          input.current?.select();
          return input.current;
        }}
      >
        <DialogHeader>
          <DialogTitle>Rename project</DialogTitle>
          <DialogDescription>
            &quot;{name}&quot; is shared with 12 people. They&apos;ll see the new name the next time they open it.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={save} noValidate className="mt-5">
          <Field name="name" invalid={error}>
            <FieldLabel>Project name</FieldLabel>
            <Input
              ref={input}
              defaultValue={name}
              autoComplete="off"
              spellCheck={false}
              maxLength={80}
              onChange={() => error && setError(false)}
            />
            {error && <FieldError match>Give the project a name.</FieldError>}
          </Field>
          <DialogFooter>
            <DialogClose render={<Button variant="ghost" />}>Cancel</DialogClose>
            <Button type="submit">Save changes</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export const dialogControls: ControlsDef = {
  controls: [
    { kind: "select", prop: "size", label: "Size", options: ["sm", "default", "lg"], default: "default", code: [{ tag: "DialogContent", value: unless("default") }] },
    { kind: "toggle", prop: "showCloseButton", label: "Close button", default: true, code: [{ tag: "DialogContent" }] },
    { kind: "toggle", prop: "dismissible", label: "Close on outside click", default: true, code: [{ tag: "Dialog", prop: "disablePointerDismissal", value: (choice) => (choice ? null : true) }] },
  ],
  render: (values) => (
    <DialogPlayground
      size={values.size as PlaygroundProps["size"]}
      showCloseButton={Boolean(values.showCloseButton)}
      dismissible={Boolean(values.dismissible)}
    />
  ),
};
