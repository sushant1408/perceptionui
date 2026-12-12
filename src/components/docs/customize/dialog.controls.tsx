"use client";

import { useId, useRef, useState, type FormEvent } from "react";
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
import type { ControlsDef } from "./types";

const button =
  "inline-flex h-10 items-center justify-center rounded-[10px] px-4 text-sm font-medium whitespace-nowrap select-none touch-manipulation transition-[background-color,scale] duration-150 ease-out active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring pointer-coarse:h-11";

type PlaygroundProps = { size: "sm" | "default" | "lg"; showCloseButton: boolean; dismissible: boolean };

/**
 * The Dialog demo with the Customize panel's values applied. At defaults it renders exactly
 * `dialog-demo.tsx` (a test holds them together); the Code tab always shows that file.
 */
function DialogPlayground({ size, showCloseButton, dismissible }: PlaygroundProps) {
  const id = useId();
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
      <DialogTrigger className={`${button} bg-primary text-primary-foreground hover:bg-primary/90`}>
        Rename project
      </DialogTrigger>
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
            “{name}” is shared with 12 people. They’ll see the new name the next time they open it.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={save} noValidate className="mt-5">
          <label htmlFor={id} className="text-sm font-medium">
            Project name
          </label>
          <input
            ref={input}
            id={id}
            name="name"
            defaultValue={name}
            autoComplete="off"
            spellCheck={false}
            maxLength={80}
            aria-invalid={error || undefined}
            aria-describedby={error ? `${id}-error` : undefined}
            onChange={() => error && setError(false)}
            className="mt-2 h-10 w-full rounded-[10px] border border-input bg-transparent px-3 text-base transition-[border-color] duration-150 ease-out placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-invalid:border-destructive pointer-coarse:h-11 pointer-fine:text-sm"
          />
          {error && (
            <p id={`${id}-error`} className="mt-2 text-[13px] text-destructive">
              Give the project a name.
            </p>
          )}
          <DialogFooter>
            <DialogClose className={`${button} text-foreground hover:bg-accent`}>Cancel</DialogClose>
            <button type="submit" className={`${button} bg-primary text-primary-foreground hover:bg-primary/90`}>
              Save changes
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export const dialogControls: ControlsDef = {
  components: ["Dialog", "DialogContent"],
  controls: [
    { kind: "segmented", component: "DialogContent", prop: "size", label: "Size", options: ["sm", "default", "lg"], default: "default" },
    { kind: "toggle", component: "DialogContent", prop: "showCloseButton", label: "Close button", default: true },
    {
      kind: "toggle",
      component: "Dialog",
      prop: "dismissible",
      label: "Close on outside click",
      default: true,
      invert: "disablePointerDismissal",
    },
  ],
  render: (values) => (
    <DialogPlayground
      size={values.size as PlaygroundProps["size"]}
      showCloseButton={Boolean(values.showCloseButton)}
      dismissible={Boolean(values.dismissible)}
    />
  ),
};
