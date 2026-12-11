"use client";

import { useState } from "react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/registry/perception/ui/dialog";

const button =
  "inline-flex h-10 items-center justify-center rounded-[10px] px-4 text-sm font-medium whitespace-nowrap select-none touch-manipulation transition-[background-color,scale] duration-150 ease-out active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring pointer-coarse:h-11";

const changes = [
  "Dialogs grow out of the button that opened them.",
  "Every component installs with one command.",
  "Light mode is here, and it remembers your choice.",
];

export default function DialogControlled() {
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* Not a DialogTrigger: the dialog is opened from code, so it fades in from the centre. */}
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
        className={`${button} text-foreground shadow-[0_0_0_1px_var(--border)] hover:bg-accent`}
      >
        What’s new
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent size="sm">
          <DialogHeader>
            <DialogTitle>What’s new</DialogTitle>
            <DialogDescription>Three things changed since you were last here.</DialogDescription>
          </DialogHeader>
          <ul className="mt-4 flex list-disc flex-col gap-2 pl-5 text-sm leading-relaxed marker:text-muted-foreground">
            {changes.map((change) => (
              <li key={change}>{change}</li>
            ))}
          </ul>
          <DialogFooter>
            <DialogClose className={`${button} bg-primary text-primary-foreground hover:bg-primary/90`}>
              Got it
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
